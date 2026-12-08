'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { Server, Snail, Split } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SiNginx } from 'react-icons/si';
import { cn } from '@/utils/cn';
import { Control, Frame, Label } from '../Frame';
import { DemoHint, Segmented } from './Segmented';

// The Diwali sale at 7 pm: requests stream into three servers and the reader
// picks how the load balancer chooses. Round-robin keeps feeding a slow server
// its fair share, so its queue grows; least connections steers around it.
// Hashing by customer keeps everyone on "their" server, and removing a server
// only moves the customers that lived on it.

type Algo = 'rr' | 'lc' | 'hash';

const ALGOS: { value: Algo; label: string }[] = [
  { value: 'rr', label: 'Round-robin' },
  { value: 'lc', label: 'Least connections' },
  { value: 'hash', label: 'Hash by customer' },
];

const ALGO_NOTE: Record<Algo, string> = {
  rr: 'Round-robin: each new request goes to the next server in turn.',
  lc: 'Least connections: each new request goes to the server with the fewest open connections.',
  hash: 'Hash by customer: each customer always goes to the same server.',
};

const NGINX_LINE: Record<Algo, string> = {
  rr: '# round-robin is the default',
  lc: 'least_conn;',
  hash: 'hash $customer_id consistent;',
};

/** Each server's colour, used for its slice of the hash ring. */
const SERVER_STYLE = [
  { dot: '#6FA55A', ink: 'text-[#3F6B2E] dark:text-[#BCD6A0]' },
  { dot: '#3B82C4', ink: 'text-[#1F5A91] dark:text-[#9CC7EE]' },
  { dot: '#2A9D8F', ink: 'text-[#1E6F66] dark:text-[#8FD3CA]' },
];
/** Where each server sits on the hash ring, in degrees. */
const RING_POS = [100, 220, 340];

/**
 * Customers, where their ID hashes to on the ring (degrees), and a made-up
 * numeric hash for comparing with plain `hash mod N`.
 */
const CUSTOMERS = [
  { name: 'Asha', h: 41, id: 1005 },
  { name: 'Dia', h: 83, id: 2005 },
  { name: 'Ben', h: 131, id: 3011 },
  { name: 'Eli', h: 197, id: 4003 },
  { name: 'Chen', h: 263, id: 5006 },
  { name: 'Femi', h: 307, id: 6000 },
];

const WORKERS = 2; // requests a server works on at once
const FAST = 0.8; // seconds per request
const SLOW = 4; // seconds per request on a slow server
const EVERY = 0.3; // a new request every 0.3 s
const MAX_OPEN = 30; // beyond this the server refuses new connections
const DT = 0.1;

type Job = { at: number; done: number };
type Srv = { working: Job[]; queue: number[]; recent: number[] };
type Sim = {
  t: number;
  next: number;
  seed: number;
  rr: number;
  servers: Srv[];
  lat: number[];
  last: { who: number; server: number } | null;
  refused: number;
};
type Settings = { algo: Algo; slow: boolean[]; removed: boolean[] };

const freshSim = (): Sim => ({
  t: 0,
  next: 0.2,
  seed: 7,
  rr: 0,
  servers: [0, 1, 2].map(() => ({ working: [], queue: [], recent: [] })),
  lat: [],
  last: null,
  refused: 0,
});

const lcg = (x: number) => (x * 1103515245 + 12345) % 2147483648;

/** Which server a customer's key lands on: the next server clockwise. */
function ringOwner(h: number, removed: boolean[]) {
  let best = -1;
  let bestGap = 999;
  RING_POS.forEach((p, i) => {
    if (removed[i]) return;
    const gap = (p - h + 360) % 360;
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return best;
}

/** Plain `hash mod N` over the servers still in the pool. */
function modOwner(id: number, removed: boolean[]) {
  const live = [0, 1, 2].filter((i) => !removed[i]);
  return live[id % live.length];
}

const open = (s: Srv) => s.working.length + s.queue.length;

function pick(sim: Sim, set: Settings, who: number): number {
  const live = [0, 1, 2].filter((i) => !set.removed[i]);
  if (set.algo === 'hash') return ringOwner(CUSTOMERS[who].h, set.removed);
  // Start from the round-robin pointer, so ties are broken in turn.
  const order = [0, 1, 2]
    .map((k) => (sim.rr + k) % 3)
    .filter((i) => live.includes(i));
  if (set.algo === 'rr') return order[0];
  let best = order[0];
  for (const i of order) {
    if (open(sim.servers[i]) < open(sim.servers[best])) best = i;
  }
  return best;
}

function step(sim: Sim, set: Settings): Sim {
  const t = sim.t + DT;
  let seed = sim.seed;
  let rr = sim.rr;
  let refused = sim.refused;
  let last = sim.last;
  const lat = [...sim.lat];
  const servers: Srv[] = sim.servers.map((s) => ({
    working: [...s.working],
    queue: [...s.queue],
    recent: [...s.recent],
  }));

  const duration = (i: number) => {
    seed = lcg(seed);
    const jitter = 0.8 + (seed / 2147483648) * 0.4;
    return (set.slow[i] ? SLOW : FAST) * jitter;
  };

  // Finish work, then pull from each queue.
  servers.forEach((s, i) => {
    const still: Job[] = [];
    for (const j of s.working) {
      if (j.done <= t) {
        const l = j.done - j.at;
        lat.push(l);
        s.recent.push(l);
      } else still.push(j);
    }
    s.working = still;
    while (s.working.length < WORKERS && s.queue.length) {
      const at = s.queue.shift() as number;
      s.working.push({ at, done: t + duration(i) });
    }
    s.recent = s.recent.slice(-8);
  });

  // New arrivals.
  let next = sim.next;
  while (next <= t) {
    seed = lcg(seed);
    const who = Math.floor((seed / 2147483648) * CUSTOMERS.length);
    const i = pick({ ...sim, rr, servers }, set, who);
    rr = (i + 1) % 3;
    const s = servers[i];
    if (open(s) >= MAX_OPEN) refused += 1;
    else if (s.working.length < WORKERS)
      s.working.push({ at: next, done: next + duration(i) });
    else s.queue.push(next);
    last = { who, server: i };
    next += EVERY;
  }

  return {
    t,
    next,
    seed,
    rr,
    servers,
    lat: lat.slice(-40),
    last,
    refused,
  };
}

/** Run a fresh simulation for a while: the still frame for reduced motion. */
function settle(set: Settings, seconds = 20): Sim {
  let sim = freshSim();
  for (let k = 0; k < seconds / DT; k++) sim = step(sim, set);
  return sim;
}

function mean(xs: number[]) {
  if (!xs.length) return null;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

const secs = (n: number | null) => (n === null ? '–' : `${n.toFixed(1)} s`);

const NONE = [false, false, false];
const START: Settings = { algo: 'rr', slow: NONE, removed: NONE };
const STILL_SETTINGS: Settings = {
  algo: 'rr',
  slow: [false, true, false],
  removed: NONE,
};

// The demo, on the simulation clock: slow down server 2 under round-robin,
// switch to least connections, then hash by customer and pull server 2 out.
const SCRIPT: [number, (s: Settings) => Settings][] = [
  [1.5, (s) => ({ ...s, slow: [false, true, false] })],
  [10, (s) => ({ ...s, algo: 'lc' })],
  [18, (s) => ({ ...s, algo: 'hash' })],
  [22, (s) => ({ ...s, removed: [false, true, false] })],
  [27, (s) => ({ ...s, slow: NONE, removed: NONE })],
];
const LAP = 30;

type World = {
  sim: Sim;
  set: Settings;
  script: number | null;
  note: string;
};

const STILL_WORLD: World = {
  sim: settle(STILL_SETTINGS),
  set: STILL_SETTINGS,
  script: null,
  note: '',
};

function movedKeys(removed: boolean[]) {
  return CUSTOMERS.map((c, k) => ({
    k,
    from: ringOwner(c.h, NONE),
    to: ringOwner(c.h, removed),
  })).filter((m) => m.from !== m.to);
}

function modMoved(removed: boolean[]) {
  return CUSTOMERS.filter(
    (c) => modOwner(c.id, NONE) !== modOwner(c.id, removed)
  ).length;
}

const listNames = (ns: string[]) =>
  ns.length <= 1
    ? (ns[0] ?? '')
    : `${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}`;

function movedSentence(removed: boolean[]) {
  const moved = movedKeys(removed);
  if (!moved.length) return '';
  const groups = new Map<string, string[]>();
  for (const m of moved) {
    const key = `${m.from}>${m.to}`;
    groups.set(key, [...(groups.get(key) ?? []), CUSTOMERS[m.k].name]);
  }
  const parts = [...groups.entries()].map(([key, names]) => {
    const [from, to] = key.split('>').map(Number);
    return `${listNames(names)} moved from server ${from + 1} to server ${to + 1}`;
  });
  return `${parts.join('; ')}. The other ${CUSTOMERS.length - moved.length} stayed put.`;
}

/**
 * Three servers behind one load balancer. Pick the algorithm, make a server
 * slow, and in hash mode take a server out of the ring.
 */
export function LbAlgorithms() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [world, setWorld] = useState<World>(STILL_WORLD);
  const [touched, setTouched] = useState(false);
  const autoplay = !touched && !reduce;

  // Under reduced motion nothing ticks: show where these settings settle.
  const settled = useMemo(
    () => (reduce ? settle(world.set) : null),
    [reduce, world.set]
  );
  const sim = settled ?? world.sim;
  const set = world.set;

  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => {
      setWorld((w) => {
        if (w.script === null && autoplay) {
          return { ...w, sim: freshSim(), set: START, script: 0 };
        }
        if (w.script === null) return { ...w, sim: step(w.sim, w.set) };
        const from = w.script;
        const to = from + DT;
        if (to >= LAP) return { ...w, sim: freshSim(), set: START, script: 0 };
        let next = w.set;
        for (const [at, fn] of SCRIPT)
          if (at > from && at <= to) next = fn(next);
        const sim = next.algo !== w.set.algo ? resetStats(w.sim) : w.sim;
        return { ...w, set: next, sim: step(sim, next), script: to };
      });
    }, DT * 1000);
    return () => clearInterval(id);
  }, [inView, reduce, autoplay]);

  const change = (
    fn: (s: Settings) => Settings,
    note: (s: Settings) => string
  ) => {
    setTouched(true);
    setWorld((w) => {
      const next = fn(w.set);
      const sim = next.algo !== w.set.algo ? resetStats(w.sim) : w.sim;
      return { ...w, set: next, sim, script: null, note: note(next) };
    });
  };

  const live = set.removed.filter((r) => !r).length;
  const overall = mean(sim.lat);
  const anySlow = set.slow.some((x, i) => x && !set.removed[i]);
  const moved = movedKeys(set.removed);

  let lesson = 'Three healthy servers, each taking a fair share.';
  if (set.algo === 'rr' && anySlow)
    lesson =
      'Round-robin keeps feeding the slow server its turn, so its line grows.';
  else if (set.algo === 'lc' && anySlow)
    lesson =
      'Least connections notices the long line and sends new work elsewhere.';
  else if (set.algo === 'hash' && moved.length)
    lesson = movedSentence(set.removed);
  else if (set.algo === 'hash' && anySlow)
    lesson = 'Hashing ignores load: whoever lives on the slow server waits.';
  else if (set.algo === 'hash')
    lesson =
      'Same customer, same server, every time. Take one out to see who moves.';

  return (
    <Frame
      title="Three servers, one doorway"
      icon={<Split size={15} aria-hidden className="text-zinc-500" />}
      caption="Slow one server down and watch who keeps feeding it."
    >
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label>How the load balancer picks</Label>
          <Segmented
            label="Load balancing algorithm"
            value={set.algo}
            options={ALGOS}
            onChange={(algo) =>
              change(
                // Removing servers is a hashing lesson; other modes get all three.
                (s) => ({
                  ...s,
                  algo,
                  removed: algo === 'hash' ? s.removed : NONE,
                }),
                () => ALGO_NOTE[algo]
              )
            }
          />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl bg-zinc-50 px-3 py-2.5 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10">
          <div className="flex flex-col">
            <span className="text-xs text-zinc-600 dark:text-zinc-400">
              Latest request
            </span>
            <span className="text-sm font-medium">
              {sim.last ? (
                <>
                  {CUSTOMERS[sim.last.who].name}{' '}
                  <span className="text-zinc-500">→</span>{' '}
                  <span className={SERVER_STYLE[sim.last.server].ink}>
                    server {sim.last.server + 1}
                  </span>
                </>
              ) : (
                'Waiting for the rush'
              )}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs text-zinc-600 dark:text-zinc-400">
              Average response, last 40
            </span>
            <span
              className={cn(
                'font-mono text-lg font-semibold tabular-nums leading-tight',
                overall !== null && overall > 1.5
                  ? 'text-[#B93D25] dark:text-[#F4A898]'
                  : 'text-zinc-900 dark:text-zinc-100'
              )}
            >
              {secs(overall)}
            </span>
          </div>
        </div>

        <ul className="grid gap-2 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <ServerCard
              key={i}
              i={i}
              srv={sim.servers[i]}
              slow={set.slow[i]}
              removed={set.removed[i]}
              hash={set.algo === 'hash'}
              canRemove={live > 1}
              onSlow={() =>
                change(
                  (s) => ({
                    ...s,
                    slow: s.slow.map((x, k) => (k === i ? !x : x)),
                  }),
                  (s) =>
                    s.slow[i]
                      ? `Server ${i + 1} is slow now: each request takes about 4 seconds.`
                      : `Server ${i + 1} is back to normal speed.`
                )
              }
              onRemove={() =>
                change(
                  (s) => ({
                    ...s,
                    removed: s.removed.map((x, k) => (k === i ? !x : x)),
                  }),
                  (s) =>
                    s.removed[i]
                      ? `Server ${i + 1} removed. ${movedSentence(s.removed)}`
                      : `Server ${i + 1} is back. Its customers return to it.`
                )
              }
            />
          ))}
        </ul>

        {set.algo === 'hash' && <HashRing removed={set.removed} />}

        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          {lesson}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <SiNginx size={13} aria-hidden style={{ color: '#009639' }} />
            <span>In nginx:</span>
            <code className="font-mono text-[11px] text-zinc-800 dark:text-zinc-200">
              {NGINX_LINE[set.algo]}
            </code>
          </p>
          {reduce && (
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              Showing the state after 20 seconds of traffic.
            </span>
          )}
        </div>

        <DemoHint show={autoplay} />

        <p aria-live="polite" className="sr-only">
          {world.note}
        </p>
      </div>
    </Frame>
  );
}

function resetStats(sim: Sim): Sim {
  return {
    ...sim,
    lat: [],
    servers: sim.servers.map((s) => ({ ...s, recent: [] })),
  };
}

function ServerCard({
  i,
  srv,
  slow,
  removed,
  hash,
  canRemove,
  onSlow,
  onRemove,
}: {
  i: number;
  srv: Srv;
  slow: boolean;
  removed: boolean;
  hash: boolean;
  canRemove: boolean;
  onSlow: () => void;
  onRemove: () => void;
}) {
  const busy = srv.working.length;
  const waiting = srv.queue.length;
  const total = busy + waiting;
  const shown = Math.min(waiting, 12);
  const slowest = srv.recent.length ? Math.max(...srv.recent) : null;

  return (
    <li
      className={cn(
        'flex flex-col gap-2 rounded-xl p-3 ring-1',
        slow && !removed
          ? 'ring-[#D49A1F]/60'
          : 'ring-black/10 dark:ring-white/10',
        removed && 'bg-zinc-50 dark:bg-white/[0.02]'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <Server
            size={14}
            aria-hidden
            style={{ color: removed ? undefined : SERVER_STYLE[i].dot }}
            className={removed ? 'text-zinc-400' : undefined}
          />
          <span className={cn(removed && 'text-zinc-500 line-through')}>
            Server {i + 1}
          </span>
        </span>
        <span
          className={cn(
            'text-[11px]',
            removed
              ? 'text-zinc-600 dark:text-zinc-400'
              : slow
                ? 'text-[#8A6110] dark:text-[#EBC877]'
                : 'text-zinc-600 dark:text-zinc-400'
          )}
        >
          {removed ? 'removed' : slow ? 'slow' : 'healthy'}
        </span>
      </div>

      {/* Open connections: in progress, then waiting in line */}
      <div
        className="flex min-h-[1.25rem] flex-wrap items-center gap-1"
        aria-hidden
      >
        {Array.from({ length: busy }, (_, k) => (
          <span
            key={`b${k}`}
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: SERVER_STYLE[i].dot }}
          />
        ))}
        {Array.from({ length: shown }, (_, k) => (
          <span
            key={`q${k}`}
            className="h-2.5 w-2.5 rounded-full ring-1 ring-inset ring-zinc-400 dark:ring-zinc-500"
          />
        ))}
        {waiting > shown && (
          <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
            +{waiting - shown}
          </span>
        )}
        {!total && (
          <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
            idle
          </span>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-1 text-[11px]">
        <dt className="text-zinc-600 dark:text-zinc-400">Open</dt>
        <dd className="text-right font-mono tabular-nums">{total}</dd>
        <dt className="text-zinc-600 dark:text-zinc-400">Slowest recent</dt>
        <dd
          className={cn(
            'text-right font-mono tabular-nums',
            slowest !== null &&
              slowest > 2 &&
              'text-[#B93D25] dark:text-[#F4A898]'
          )}
        >
          {secs(slowest)}
        </dd>
      </dl>

      <div className="flex flex-wrap gap-1.5">
        <Control
          on={slow}
          onClick={onSlow}
          disabled={removed}
          label={`Make server ${i + 1} slow`}
          className="px-2.5 py-1"
        >
          <Snail size={12} aria-hidden />
          Slow
        </Control>
        {hash && (
          <Control
            on={removed}
            onClick={onRemove}
            disabled={!removed && !canRemove}
            label={
              removed ? `Put server ${i + 1} back` : `Remove server ${i + 1}`
            }
            className="px-2.5 py-1"
          >
            {removed ? 'Add back' : 'Remove'}
          </Control>
        )}
      </div>
    </li>
  );
}

const R = 52;
const C = 80;
const pt = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return {
    x: +(C + r * Math.sin(a)).toFixed(2),
    y: +(C - r * Math.cos(a)).toFixed(2),
  };
};

function arc(from: number, to: number) {
  const span = (to - from + 360) % 360 || 360;
  const a = pt(from);
  const b = pt(from + Math.min(span, 359.9));
  return `M ${a.x} ${a.y} A ${R} ${R} 0 ${span > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

/** The hash ring: servers own the arc behind them, customers sit on it. */
function HashRing({ removed }: { removed: boolean[] }) {
  const live = [0, 1, 2].filter((i) => !removed[i]);
  const moved = new Set(movedKeys(removed).map((m) => m.k));
  const modCount = modMoved(removed);
  const anyRemoved = removed.some(Boolean);

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl p-3 ring-1 ring-black/10 dark:ring-white/10 sm:flex-row sm:items-center">
      <svg
        viewBox="0 0 160 160"
        className="h-40 w-40 shrink-0"
        role="img"
        aria-label={`Hash ring. ${CUSTOMERS.map((c) => `${c.name} on server ${ringOwner(c.h, removed) + 1}`).join(', ')}.`}
      >
        <circle
          cx={C}
          cy={C}
          r={R}
          fill="none"
          strokeWidth={1}
          className="stroke-zinc-200 dark:stroke-white/10"
        />
        {live.map((i, k) => {
          const prev = live[(k - 1 + live.length) % live.length];
          return (
            <path
              key={i}
              d={arc(
                live.length === 1 ? RING_POS[i] : RING_POS[prev],
                RING_POS[i]
              )}
              fill="none"
              stroke={SERVER_STYLE[i].dot}
              strokeOpacity={0.45}
              strokeWidth={4}
            />
          );
        })}
        {CUSTOMERS.map((c, k) => {
          const p = pt(c.h);
          const l = pt(c.h, R + 15);
          const owner = ringOwner(c.h, removed);
          return (
            <g key={c.name}>
              {moved.has(k) && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={7}
                  fill="none"
                  strokeWidth={1.5}
                  className="stroke-zinc-900 dark:stroke-zinc-100"
                />
              )}
              <circle cx={p.x} cy={p.y} r={4} fill={SERVER_STYLE[owner].dot} />
              <text
                x={l.x}
                y={l.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-zinc-700 text-[9px] dark:fill-zinc-300"
              >
                {c.name}
              </text>
            </g>
          );
        })}
        {RING_POS.map((pos, i) => {
          const p = pt(pos);
          return (
            <g key={i}>
              <rect
                x={p.x - 7}
                y={p.y - 7}
                width={14}
                height={14}
                rx={3}
                fill={removed[i] ? 'none' : SERVER_STYLE[i].dot}
                strokeDasharray={removed[i] ? '2 2' : undefined}
                strokeWidth={1}
                className={
                  removed[i] ? 'stroke-zinc-400' : 'stroke-transparent'
                }
              />
              <text
                x={p.x}
                y={p.y + 0.5}
                textAnchor="middle"
                dominantBaseline="middle"
                className={cn(
                  'text-[8px] font-semibold',
                  removed[i] ? 'fill-zinc-500' : 'fill-white'
                )}
              >
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex min-w-0 flex-col gap-1.5 text-xs leading-snug text-zinc-700 dark:text-zinc-300">
        <p>
          Each customer&apos;s ID hashes to a point on the ring. They belong to
          the next server clockwise.
        </p>
        {anyRemoved ? (
          <p>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              Consistent hashing moved {moved.size} of {CUSTOMERS.length}.
            </span>{' '}
            Plain <code className="font-mono text-[11px]">hash mod N</code>{' '}
            would have moved {modCount} of {CUSTOMERS.length}.
          </p>
        ) : (
          <p className="text-zinc-600 dark:text-zinc-400">
            Remove a server: only the customers on its arc should move.
          </p>
        )}
      </div>
    </div>
  );
}
