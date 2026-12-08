'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  ChefHat,
  CircleCheck,
  CircleX,
  Inbox,
  LoaderCircle,
  Mail,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/utils/cn';
import { Control, Frame } from './Frame';
import { eventStyle } from './events';

// The opening of the Tiffin story: the moment a customer taps "Place order".
// With direct calls, checkout waits on every service in turn, so a slow email
// or a dead analytics box lands on the customer. With a broker in the middle,
// checkout drops one message and answers at once; services catch up later.

type Mode = 'direct' | 'broker';
type Svc = 'email' | 'kitchen' | 'analytics';
type Health = 'ok' | 'slow' | 'down';

const SVCS: Svc[] = ['email', 'kitchen', 'analytics'];
const HEALTHS: Health[] = ['ok', 'slow', 'down'];
const HEALTH_LABEL: Record<Health, string> = {
  ok: 'Fine',
  slow: 'Slow',
  down: 'Down',
};

const SERVICE: Record<Svc, { name: string; icon: LucideIcon }> = {
  email: { name: 'Email', icon: Mail },
  kitchen: { name: 'Kitchen', icon: ChefHat },
  analytics: { name: 'Analytics', icon: BarChart3 },
};

/** Seconds each service takes to answer one order. Fine: 0.9 s in total. */
const LATENCY: Record<Svc, { ok: number; slow: number }> = {
  email: { ok: 0.3, slow: 3.4 },
  kitchen: { ok: 0.4, slow: 3.0 },
  analytics: { ok: 0.2, slow: 2.5 },
};
/** How long checkout waits on a service that never answers. */
const TIMEOUT = 2.5;
/** How long it takes checkout to hand one message to the broker. */
const BROKER_ACK = 0.1;

type Customer = {
  waited: number;
  outcome: 'waiting' | 'served' | 'failed';
  failedOn?: Svc;
};

type Sim = {
  mode: Mode;
  health: Record<Svc, Health>;
  nextId: number;
  customer: Customer | null;
  // Direct calls: which service checkout is waiting on, and for how long.
  call: { idx: number; elapsed: number } | null;
  /** Direct calls: seconds each service took, or 'timeout'. */
  results: (number | 'timeout' | null)[];
  // Through a broker: each service's own queue and the message in hand.
  queues: Record<Svc, number[]>;
  working: Record<Svc, { id: number; elapsed: number } | null>;
  handled: Record<Svc, number>;
  accepted: number;
  /** Scripted demo clock, or null once the reader has taken over. */
  script: number | null;
  /** What the live region says, for orders the reader placed. */
  note: string;
};

const fresh = (mode: Mode, health: Record<Svc, Health>): Sim => ({
  mode,
  health,
  nextId: 1,
  customer: null,
  call: null,
  results: [null, null, null],
  queues: { email: [], kitchen: [], analytics: [] },
  working: { email: null, kitchen: null, analytics: null },
  handled: { email: 0, kitchen: 0, analytics: 0 },
  accepted: 0,
  script: null,
  note: '',
});

const ALL_FINE: Record<Svc, Health> = {
  email: 'ok',
  kitchen: 'ok',
  analytics: 'ok',
};

/** The still frame: direct calls, email slow, one order that took 4 s. */
const STILL: Sim = {
  ...fresh('direct', { ...ALL_FINE, email: 'slow' }),
  nextId: 2,
  customer: { waited: 4.0, outcome: 'served' },
  results: [LATENCY.email.slow, LATENCY.kitchen.ok, LATENCY.analytics.ok],
};

function duration(svc: Svc, h: Health) {
  return h === 'down' ? TIMEOUT : LATENCY[svc][h];
}

const secs = (n: number) => `${n.toFixed(1)} s`;

function place(s: Sim): Sim {
  const id = s.nextId;
  if (s.mode === 'direct') {
    if (s.customer?.outcome === 'waiting') return s;
    return {
      ...s,
      nextId: id + 1,
      customer: { waited: 0, outcome: 'waiting' },
      call: { idx: 0, elapsed: 0 },
      results: [null, null, null],
      note: '',
    };
  }
  return {
    ...s,
    nextId: id + 1,
    customer: { waited: 0, outcome: 'waiting' },
    queues: {
      email: [...s.queues.email, id],
      kitchen: [...s.queues.kitchen, id],
      analytics: [...s.queues.analytics, id],
    },
    accepted: s.accepted + 1,
    note: '',
  };
}

function setMode(s: Sim, mode: Mode): Sim {
  if (s.mode === mode) return s;
  return { ...fresh(mode, s.health), script: s.script };
}

function setHealth(s: Sim, svc: Svc, h: Health): Sim {
  return { ...s, health: { ...s.health, [svc]: h } };
}

/** Advance the simulation by `dt` seconds. */
function step(s: Sim, dt: number): Sim {
  const user = s.script === null;
  let next = s;

  if (s.mode === 'direct' && s.call && s.customer?.outcome === 'waiting') {
    let waited = s.customer.waited + dt;
    let { idx, elapsed } = s.call;
    elapsed += dt;
    const results = [...s.results];
    let customer: Customer = { ...s.customer, waited };
    let call: Sim['call'] = { idx, elapsed };
    let note = s.note;
    for (;;) {
      const svc = SVCS[idx];
      const h = s.health[svc];
      const dur = duration(svc, h);
      if (elapsed < dur) {
        call = { idx, elapsed };
        break;
      }
      const over = elapsed - dur;
      if (h === 'down') {
        waited -= over;
        results[idx] = 'timeout';
        customer = { waited, outcome: 'failed', failedOn: svc };
        call = null;
        if (user)
          note = `Order failed: ${SERVICE[svc].name.toLowerCase()} didn't answer.`;
        break;
      }
      results[idx] = dur;
      idx += 1;
      elapsed = over;
      if (idx === SVCS.length) {
        waited -= over;
        customer = { waited, outcome: 'served' };
        call = null;
        if (user)
          note = `Order placed. The customer waited ${waited.toFixed(1)} seconds.`;
        break;
      }
      customer = { ...customer, waited };
    }
    next = { ...next, customer, call, results, note };
  }

  if (s.mode === 'broker') {
    if (s.customer?.outcome === 'waiting') {
      const waited = s.customer.waited + dt;
      next =
        waited >= BROKER_ACK
          ? {
              ...next,
              customer: { waited: BROKER_ACK, outcome: 'served' },
              note: user
                ? 'Order placed. The customer waited 0.1 seconds.'
                : next.note,
            }
          : { ...next, customer: { ...s.customer, waited } };
    }
    let changed = false;
    const queues = { ...s.queues };
    const working = { ...s.working };
    const handled = { ...s.handled };
    for (const svc of SVCS) {
      const h = s.health[svc];
      if (h === 'down') continue; // messages wait in the queue
      let budget = dt;
      for (;;) {
        let job = working[svc];
        if (!job) {
          if (!queues[svc].length) break;
          const [id, ...rest] = queues[svc];
          queues[svc] = rest;
          job = { id, elapsed: 0 };
        }
        const dur = duration(svc, h);
        const elapsed = job.elapsed + budget;
        changed = true;
        if (elapsed < dur) {
          working[svc] = { id: job.id, elapsed };
          break;
        }
        budget = elapsed - dur;
        handled[svc] += 1;
        working[svc] = null;
      }
    }
    if (changed) next = { ...next, queues, working, handled };
  }

  return next;
}

// The scripted demo: two orders by direct call (one with email slow), then
// the same slow email behind a broker, and analytics going down for a bit.
const SCRIPT: [number, (s: Sim) => Sim][] = [
  [0.5, place],
  [2.4, (s) => setHealth(s, 'email', 'slow')],
  [3.2, place],
  [8.6, (s) => setMode(s, 'broker')],
  [9.2, place],
  [10.2, place],
  [10.6, (s) => setHealth(s, 'analytics', 'down')],
  [11.2, place],
  [12.2, place],
  [14.4, (s) => setHealth(setHealth(s, 'email', 'ok'), 'analytics', 'ok')],
];
const LAP = 18;

const startScript = (): Sim => ({ ...fresh('direct', ALL_FINE), script: 0 });

function advance(s: Sim, dt: number): Sim {
  if (s.script === null) return step(s, dt);
  const from = s.script;
  const to = from + dt;
  if (to >= LAP) return startScript();
  let next = s;
  for (const [at, action] of SCRIPT) {
    if (at > from && at <= to) next = action(next);
  }
  return step({ ...next, script: to }, dt);
}

function busy(s: Sim) {
  if (s.script !== null) return true;
  if (s.customer?.outcome === 'waiting') return true;
  if (s.mode === 'broker') {
    return SVCS.some(
      (svc) =>
        s.health[svc] !== 'down' && (s.working[svc] || s.queues[svc].length)
    );
  }
  return false;
}

/**
 * Tiffin's checkout at dinner rush. Direct calls make the customer wait for
 * every service; a broker lets checkout answer at once and the services
 * catch up. Each service can be made slow or taken down.
 */
export function TangledCheckout() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduceMotion = useReducedMotion();
  const [state, setSim] = useState<Sim>(STILL);
  const [touched, setTouched] = useState(false);
  // The demo plays until the reader touches anything, never with reduced motion.
  const autoplay = !touched && !reduceMotion;
  const sim = reduceMotion && state.script !== null ? STILL : state;
  const running = autoplay || busy(sim);

  // The clock only runs while on screen and while something is happening.
  useEffect(() => {
    if (!inView || !running) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      acc += Math.min(now - last, 100) / 1000; // no jump after a background tab
      last = now;
      if (acc >= 0.04) {
        const dt = acc;
        acc = 0;
        setSim((s) =>
          s.script === null && autoplay ? startScript() : advance(s, dt)
        );
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, running, autoplay]);

  const act = (fn: (s: Sim) => Sim) => {
    setTouched(true);
    setSim((s) => fn({ ...s, script: null }));
  };

  const { mode, customer } = sim;
  const waiting = customer?.outcome === 'waiting';
  const failed = customer?.outcome === 'failed';
  const demo = sim.script !== null;

  const lesson =
    mode === 'broker'
      ? 'The customer is gone in 100 ms. The services catch up on their own.'
      : failed
        ? `${SERVICE[customer?.failedOn ?? 'analytics'].name} broke checkout. The customer never even sees it.`
        : "Every slow service is now the customer's problem.";

  return (
    <Frame
      title="Tiffin checkout"
      icon={<ShoppingBag size={15} aria-hidden className="text-zinc-500" />}
      caption="Break a service and watch who pays for it."
    >
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="How checkout talks to services"
            value={mode}
            options={[
              { value: 'direct', label: 'Direct calls' },
              { value: 'broker', label: 'Through a broker' },
            ]}
            onChange={(m) => act((s) => setMode(s, m))}
          />
          <Control
            onClick={() => act(place)}
            disabled={mode === 'direct' && waiting && !demo}
            className="px-4"
          >
            <ShoppingBag size={13} aria-hidden />
            Place order
          </Control>
        </div>

        <CustomerPanel
          customer={customer}
          mode={mode}
          waitingOn={
            sim.call ? SERVICE[SVCS[sim.call.idx]].name.toLowerCase() : null
          }
          reduceMotion={!!reduceMotion}
        />

        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            {mode === 'direct' ? (
              <>
                <ShoppingBag size={13} aria-hidden className="shrink-0" />
                Checkout calls each service in turn and waits for every answer.
              </>
            ) : (
              <>
                <Inbox size={13} aria-hidden className="shrink-0" />
                Checkout hands one message to the broker. Each service has its
                own queue.
              </>
            )}
          </p>

          {mode === 'broker' && <BrokerBox accepted={sim.accepted} />}

          <ul className="flex flex-col divide-y divide-black/5 rounded-xl ring-1 ring-black/10 dark:divide-white/5 dark:ring-white/10">
            {SVCS.map((svc, i) => (
              <ServiceRow
                key={svc}
                svc={svc}
                sim={sim}
                index={i}
                reduceMotion={!!reduceMotion}
                onHealth={(h) => act((s) => setHealth(s, svc, h))}
              />
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p
            className={cn(
              'text-sm font-medium',
              failed && mode === 'direct'
                ? 'text-[#B93D25] dark:text-[#F4A898]'
                : 'text-zinc-800 dark:text-zinc-200'
            )}
          >
            {lesson}
          </p>
          {demo && (
            <span className="text-xs text-zinc-600 dark:text-zinc-400">
              Playing a demo. Tap anything to take over.
            </span>
          )}
        </div>

        <p aria-live="polite" className="sr-only">
          {sim.note}
        </p>
      </div>
    </Frame>
  );
}

function CustomerPanel({
  customer,
  mode,
  waitingOn,
  reduceMotion,
}: {
  customer: Customer | null;
  mode: Mode;
  waitingOn: string | null;
  reduceMotion: boolean;
}) {
  const outcome = customer?.outcome;
  const failed = outcome === 'failed';
  const slow = !!customer && customer.waited >= 2;

  let status: React.ReactNode = 'Tap Place order to start.';
  let icon: React.ReactNode = (
    <ShoppingBag size={18} aria-hidden className="text-zinc-400" />
  );
  if (outcome === 'waiting') {
    status =
      mode === 'broker'
        ? 'Handing it to the broker…'
        : `Waiting on ${waitingOn ?? 'checkout'}…`;
    icon = (
      <LoaderCircle
        size={18}
        aria-hidden
        className={cn('text-zinc-500', !reduceMotion && 'animate-spin')}
      />
    );
  } else if (outcome === 'served') {
    status = 'Order placed. Dinner is on its way.';
    icon = <CircleCheck size={18} aria-hidden className="text-[#4F8A3C]" />;
  } else if (failed) {
    status = `Order failed: ${customer?.failedOn ?? 'a service'} didn't answer.`;
    icon = <CircleX size={18} aria-hidden className="text-[#E8553D]" />;
  }

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1',
        failed
          ? 'bg-[#E8553D]/10 ring-[#E8553D]/40'
          : 'bg-zinc-50 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10'
      )}
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white ring-1 ring-black/10 dark:bg-white/5 dark:ring-white/10">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-zinc-600 dark:text-zinc-400">Customer</p>
        <p
          className={cn(
            'text-sm font-medium',
            failed
              ? 'text-[#B93D25] dark:text-[#F4A898]'
              : 'text-zinc-900 dark:text-zinc-100'
          )}
        >
          {status}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Customer waits
        </p>
        <p
          className={cn(
            'font-mono text-lg font-semibold tabular-nums leading-tight',
            failed
              ? 'text-[#B93D25] dark:text-[#F4A898]'
              : slow
                ? 'text-[#8A6110] dark:text-[#EBC877]'
                : 'text-zinc-900 dark:text-zinc-100'
          )}
        >
          {customer ? secs(customer.waited) : '–'}
        </p>
      </div>
    </div>
  );
}

function BrokerBox({ accepted }: { accepted: number }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-zinc-50 px-3 py-2 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white ring-1 ring-black/10 dark:bg-white/5 dark:ring-white/10">
        <Inbox
          size={16}
          aria-hidden
          className="text-zinc-600 dark:text-zinc-300"
        />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">Message broker</p>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Keeps every order until each service has taken it.
        </p>
      </div>
      <span className="shrink-0 text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
        {accepted} {accepted === 1 ? 'order' : 'orders'} in
      </span>
    </div>
  );
}

function ServiceRow({
  svc,
  sim,
  index,
  reduceMotion,
  onHealth,
}: {
  svc: Svc;
  sim: Sim;
  index: number;
  reduceMotion: boolean;
  onHealth: (h: Health) => void;
}) {
  const { name, icon: Icon } = SERVICE[svc];
  const h = sim.health[svc];

  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:grid-cols-[6.5rem_1fr_auto]">
      <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
        <Icon size={15} aria-hidden className="shrink-0 text-zinc-500" />
        {name}
      </span>
      <div className="order-last col-span-2 min-w-0 sm:order-none sm:col-span-1">
        {sim.mode === 'direct' ? (
          <Waterfall sim={sim} index={index} reduceMotion={reduceMotion} />
        ) : (
          <Backlog sim={sim} svc={svc} />
        )}
      </div>
      <Segmented
        label={`${name} health`}
        size="sm"
        value={h}
        options={HEALTHS.map((v) => ({ value: v, label: HEALTH_LABEL[v] }))}
        onChange={onHealth}
        tone={(v) => (v === 'slow' ? 'slow' : v === 'down' ? 'down' : 'ok')}
      />
    </li>
  );
}

/** One row of the direct-call timeline: each call starts when the last ends. */
function Waterfall({
  sim,
  index,
  reduceMotion,
}: {
  sim: Sim;
  index: number;
  reduceMotion: boolean;
}) {
  // Stop the plan at the first call that times out: nothing runs after it.
  const failedAt = sim.results.indexOf('timeout');
  const plan = SVCS.map((svc, i) => {
    const r = sim.results[i];
    if (typeof r === 'number') return r;
    if (failedAt !== -1 && i > failedAt) return 0;
    return duration(svc, sim.health[svc]);
  });
  const total = plan.reduce((a, b) => a + b, 0);
  const scale = Math.max(5, total);
  const start = plan.slice(0, index).reduce((a, b) => a + b, 0);
  const dur = plan[index];
  const h = sim.health[SVCS[index]];
  const r = sim.results[index];

  let fill = 0;
  if (typeof r === 'number' || r === 'timeout') fill = 1;
  else if (sim.call?.idx === index) fill = Math.min(1, sim.call.elapsed / dur);
  if (reduceMotion && fill < 1) fill = 0;

  const skipped = failedAt !== -1 && index > failedAt;
  const timedOut = r === 'timeout';
  const label = timedOut
    ? 'no answer'
    : typeof r === 'number'
      ? secs(r)
      : skipped
        ? 'never called'
        : sim.call?.idx === index
          ? h === 'down'
            ? 'waiting…'
            : 'answering…'
          : '';

  const color =
    h === 'down' || timedOut
      ? 'bg-[#E8553D]'
      : h === 'slow'
        ? 'bg-[#D49A1F]'
        : 'bg-[#6FA55A]';

  return (
    <div className="flex items-center gap-2">
      <div className="relative h-3 flex-1 rounded-full bg-zinc-100 dark:bg-white/5">
        {!skipped && (
          <div
            className={cn(
              'absolute inset-y-0 rounded-full ring-1 ring-inset motion-safe:transition-[left,width] motion-safe:duration-300',
              h === 'down' || timedOut
                ? 'ring-[#E8553D]/50'
                : h === 'slow'
                  ? 'ring-[#D49A1F]/50'
                  : 'ring-[#6FA55A]/50'
            )}
            style={{
              left: `${(start / scale) * 100}%`,
              width: `${(dur / scale) * 100}%`,
            }}
          >
            <div
              className={cn('h-full rounded-full', color)}
              style={{ width: `${fill * 100}%` }}
            />
          </div>
        )}
      </div>
      <span
        className={cn(
          'w-[4.5rem] shrink-0 text-right font-mono text-xs tabular-nums',
          timedOut
            ? 'text-[#B93D25] dark:text-[#F4A898]'
            : 'text-zinc-600 dark:text-zinc-400'
        )}
      >
        {label}
      </span>
    </div>
  );
}

/** A service's own queue behind the broker: waiting orders and the one in hand. */
function Backlog({ sim, svc }: { sim: Sim; svc: Svc }) {
  const h = sim.health[svc];
  const queue = sim.queues[svc];
  const job = sim.working[svc];
  const waiting = queue.length + (job ? 1 : 0);
  const shown = queue.slice(0, 8);
  const dot = eventStyle['order.placed'].dot;
  const progress = job ? Math.min(1, job.elapsed / duration(svc, h)) : 0;

  const label =
    h === 'down'
      ? waiting
        ? `down, holding ${waiting}`
        : 'down, nothing waiting'
      : waiting
        ? `${waiting} waiting`
        : `${sim.handled[svc]} done`;

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-5 min-w-0 flex-1 items-center gap-1 overflow-hidden">
        {job && (
          <span
            className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full bg-zinc-100 ring-1 ring-[#6FA55A]/50 dark:bg-white/5"
            title="Being handled"
          >
            <span
              className={cn('absolute inset-y-0 left-0', dot)}
              style={{ width: `${progress * 100}%` }}
            />
          </span>
        )}
        {shown.map((id) => (
          <span
            key={id}
            className={cn(
              'h-2.5 w-2.5 shrink-0 rounded-full',
              h === 'down' ? 'bg-zinc-400 dark:bg-zinc-500' : dot
            )}
          />
        ))}
        {queue.length > shown.length && (
          <span className="text-xs text-zinc-600 dark:text-zinc-400">
            +{queue.length - shown.length}
          </span>
        )}
        {!job && !queue.length && (
          <span className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
        )}
      </div>
      <span
        className={cn(
          'w-[8.5rem] shrink-0 text-right text-xs tabular-nums',
          h === 'down'
            ? 'text-[#B93D25] dark:text-[#F4A898]'
            : h === 'slow' && waiting > 1
              ? 'text-[#8A6110] dark:text-[#EBC877]'
              : 'text-zinc-600 dark:text-zinc-400'
        )}
      >
        {label}
      </span>
    </div>
  );
}

type Tone = 'ok' | 'slow' | 'down';

/** A segmented control with radio semantics and arrow-key movement. */
function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = 'md',
  tone,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
  tone?: (v: T) => Tone;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const delta =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    e.preventDefault();
    const n = (i + delta + options.length) % options.length;
    onChange(options[n].value);
    refs.current[n]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex shrink-0 rounded-full p-0.5 ring-1 ring-zinc-900/15 dark:ring-white/15"
    >
      {options.map((o, i) => {
        const on = o.value === value;
        const t = tone?.(o.value) ?? 'ok';
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'rounded-full font-medium transition-colors',
              size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
              !on &&
                'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/10',
              on &&
                t === 'ok' &&
                'bg-zinc-900 text-white dark:bg-scene-cloud dark:text-zinc-900',
              on && t === 'slow' && 'bg-[#D49A1F] text-zinc-900',
              on && t === 'down' && 'bg-[#C8432C] text-white'
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
