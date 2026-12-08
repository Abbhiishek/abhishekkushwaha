'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Database,
  Globe,
  KeyRound,
  Route,
  Send,
  Server,
  ServerCrash,
  ShieldCheck,
  Smartphone,
  Split,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { Control, Frame } from '../Frame';
import { DemoHint } from './Segmented';

// Chapter 4 of the Tiffin story: one request during the Diwali sale, followed
// hop by hop from Asha's phone to the database and back. Each hop says what
// it did and roughly how long it took. Two switches break the happy path: an
// expired token (the gateway answers 401 itself) and a dead server (the load
// balancer quietly routes around it).

type HopId = 'client' | 'dns' | 'lb' | 'gateway' | 'service' | 'db';
type Opts = { authFail: boolean; serverDown: boolean };
type Step = { hop: HopId; dir: 'out' | 'back' };

type Hop = {
  id: HopId;
  name: string;
  icon: LucideIcon;
  /** Rough, illustrative cost of this hop on the way in, in ms. */
  ms: number;
  working: string;
  role: string;
  duties: string[];
};

const HOPS: Hop[] = [
  {
    id: 'client',
    name: "Asha's phone",
    icon: Smartphone,
    ms: 0,
    working: 'Sends POST /v2/orders with her sign-in token.',
    role: 'The client. It knows a name, api.tiffin.app, and nothing about servers.',
    duties: [
      'Sends the request over HTTPS with a sign-in token',
      'Caches the DNS answer so the next request skips that hop',
      'Backs off and retries when told 429 or 503',
    ],
  },
  {
    id: 'dns',
    name: 'DNS',
    icon: Globe,
    ms: 20,
    working: 'Looking up api.tiffin.app…',
    role: "The internet's phone book. It turns a name into an address.",
    duties: [
      "Resolves api.tiffin.app to the load balancer's IP address",
      "Answers are cached for the record's TTL, so most requests skip this hop",
      'Can hand out different addresses by region or for failover',
    ],
  },
  {
    id: 'lb',
    name: 'Load balancer',
    icon: Split,
    ms: 3,
    working: 'Finishing the TLS handshake and picking a server…',
    role: 'The doorman. It spreads connections across a pool of identical servers.',
    duties: [
      'Terminates TLS, so the servers behind it do not have to',
      'Picks a server: round-robin, least connections or a hash',
      'Health-checks every server and stops sending to sick ones',
      'Knows nothing about users, coupons or API versions',
    ],
  },
  {
    id: 'gateway',
    name: 'API gateway',
    icon: ShieldCheck,
    ms: 4,
    working: 'Checking the token and the rate limit…',
    role: 'The receptionist. It reads every request and applies the house rules.',
    duties: [
      'Checks who is calling: a bad or expired token gets 401',
      'Rate limits each client: too many requests get 429',
      'Routes by path and version: /v2/orders goes to the orders service',
      'Shapes the request: adds a request ID and the caller’s user ID',
      'Logs, metrics and traces for every call, in one place',
    ],
  },
  {
    id: 'service',
    name: 'Orders service',
    icon: Server,
    ms: 38,
    working: 'Pricing the order and applying DIWALI20…',
    role: 'Where the business logic lives.',
    duties: [
      'Prices the order, checks the coupon, reserves the slot',
      'Trusts the caller identity the gateway passed on',
      'Still validates its own input',
      'Runs as several copies, balanced the same way one layer down',
    ],
  },
  {
    id: 'db',
    name: 'Database',
    icon: Database,
    ms: 9,
    working: 'Saving the order…',
    role: 'Where the order is kept.',
    duties: [
      'Stores the order durably',
      'Only reachable from inside the network, never from the internet',
    ],
  },
];

const HOP = Object.fromEntries(HOPS.map((h) => [h.id, h])) as Record<
  HopId,
  Hop
>;
const GATEWAY_FAIL_MS = 2;

function pathOf(o: Opts): Step[] {
  const out: HopId[] = o.authFail
    ? ['client', 'dns', 'lb', 'gateway']
    : ['client', 'dns', 'lb', 'gateway', 'service', 'db'];
  // DNS is a lookup before the connection, so the answer never passes it.
  const back: HopId[] = o.authFail
    ? ['lb', 'client']
    : ['service', 'gateway', 'lb', 'client'];
  return [
    ...out.map((hop) => ({ hop, dir: 'out' as const })),
    ...back.map((hop) => ({ hop, dir: 'back' as const })),
  ];
}

const hopMs = (id: HopId, o: Opts) =>
  id === 'gateway' && o.authFail ? GATEWAY_FAIL_MS : HOP[id].ms;

function totalMs(o: Opts) {
  return pathOf(o)
    .filter((s) => s.dir === 'out')
    .reduce((n, s) => n + hopMs(s.hop, o), 0);
}

function doneText(id: HopId, o: Opts, finished: boolean): string {
  switch (id) {
    case 'client':
      if (!finished) return 'Waiting for an answer…';
      return o.authFail
        ? 'Got 401. The app asks her to sign in again.'
        : 'Got 201 Created. Order confirmed.';
    case 'dns':
      return 'api.tiffin.app is 203.0.113.10.';
    case 'lb':
      return o.serverDown
        ? 'Decrypted TLS. Server 1 failed its health checks, so it went to server 2.'
        : "Decrypted TLS. Server 1's turn, so it went there.";
    case 'gateway':
      return o.authFail
        ? 'Token expired. Answered 401 itself.'
        : 'Token valid, under the limit. Routed to orders.';
    case 'service':
      return 'Order priced, coupon applied.';
    case 'db':
      return '1 row written.';
  }
}

const STEP_MS = 650;
const PAUSE_MS = 2200;

const SCENARIOS: Opts[] = [
  { authFail: false, serverDown: false },
  { authFail: false, serverDown: true },
  { authFail: true, serverDown: false },
];

type State = {
  opts: Opts;
  pos: number;
  scenario: number;
  touched: boolean;
  selected: HopId;
  note: string;
};

const STILL: State = {
  opts: SCENARIOS[0],
  pos: pathOf(SCENARIOS[0]).length,
  scenario: SCENARIOS.length - 1,
  touched: false,
  selected: 'gateway',
  note: '',
};

function resultNote(o: Opts) {
  return o.authFail
    ? `401 Unauthorized from the gateway in about ${totalMs(o)} ms. The orders service never saw it.`
    : `201 Created in about ${totalMs(o)} ms${o.serverDown ? ', routed around the dead server' : ''}.`;
}

/**
 * One request's trip through Tiffin, drawn as a trace: each hop lights up as
 * the request reaches it, then the response climbs back up. Tap a hop for its
 * job description; break auth or a server to see who answers.
 */
export function RequestJourney() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [s, setS] = useState<State>(STILL);

  const path = pathOf(s.opts);
  const finished = s.pos >= path.length;
  const autoplay = !s.touched && !reduce;

  // The clock: one hop per beat, then a pause and the next demo scenario.
  useEffect(() => {
    if (!inView || reduce) return;
    if (!finished) {
      const t = setTimeout(
        () =>
          setS((p) => {
            const pos = p.pos + 1;
            const done = pos >= pathOf(p.opts).length;
            return {
              ...p,
              pos,
              note: done && p.touched ? resultNote(p.opts) : p.note,
            };
          }),
        STEP_MS
      );
      return () => clearTimeout(t);
    }
    if (!autoplay) return;
    const t = setTimeout(
      () =>
        setS((p) => {
          const scenario = (p.scenario + 1) % SCENARIOS.length;
          return { ...p, scenario, opts: SCENARIOS[scenario], pos: 0 };
        }),
      PAUSE_MS
    );
    return () => clearTimeout(t);
  }, [inView, reduce, finished, autoplay, s.pos]);

  const send = (opts: Opts) =>
    setS((p) => ({
      ...p,
      opts,
      touched: true,
      pos: reduce ? pathOf(opts).length : 0,
      note: reduce ? resultNote(opts) : '',
    }));

  const step = path[Math.min(s.pos, path.length - 1)];
  const current = finished ? null : step;
  const outIndex = (id: HopId) =>
    path.findIndex((x) => x.hop === id && x.dir === 'out');
  const backIndex = (id: HopId) =>
    path.findIndex((x) => x.hop === id && x.dir === 'back');
  const gatewayPassed = s.pos > outIndex('gateway');

  const selected = HOP[s.selected];
  const failed = s.opts.authFail;

  return (
    <Frame
      title="One request, door to database"
      icon={<Route size={15} aria-hidden className="text-zinc-500" />}
      caption="Every hop does one job. Break one and see who notices."
    >
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Control onClick={() => send(s.opts)} className="px-4">
            <Send size={13} aria-hidden />
            Send request
          </Control>
          <Control
            on={s.opts.authFail}
            onClick={() => send({ ...s.opts, authFail: !s.opts.authFail })}
          >
            <KeyRound size={13} aria-hidden />
            Add auth failure
          </Control>
          <Control
            on={s.opts.serverDown}
            onClick={() => send({ ...s.opts, serverDown: !s.opts.serverDown })}
          >
            <ServerCrash size={13} aria-hidden />
            Server down
          </Control>
        </div>

        <ol className="flex flex-col rounded-xl ring-1 ring-black/10 dark:ring-white/10">
          {HOPS.map((hop, i) => {
            const oi = outIndex(hop.id);
            const bi = backIndex(hop.id);
            const skipped = oi === -1;
            const reached = !skipped && s.pos >= oi;
            const active = current?.hop === hop.id;
            const passed = !skipped && s.pos > oi;
            const isSel = s.selected === hop.id;
            const Icon = hop.icon;
            const stoppedHere = failed && hop.id === 'gateway' && passed;
            const responseBack = bi !== -1 && s.pos > bi;

            let text = 'Waiting for the request.';
            if (skipped) text = gatewayPassed ? 'Never reached.' : 'Waiting.';
            else if (active && current?.dir === 'out') text = hop.working;
            else if (passed)
              text = doneText(hop.id, s.opts, hop.id === 'client' && finished);

            return (
              <li
                key={hop.id}
                className={cn(
                  'border-black/5 dark:border-white/5',
                  i > 0 && 'border-t'
                )}
              >
                <button
                  type="button"
                  aria-pressed={isSel}
                  aria-label={`${hop.name}: ${text} Show what it is responsible for.`}
                  onClick={() =>
                    setS((p) => ({ ...p, selected: hop.id, touched: true }))
                  }
                  className={cn(
                    'grid w-full grid-cols-[1.25rem_auto_1fr_auto] items-start gap-x-2.5 px-3 py-2.5 text-left transition-colors',
                    'hover:bg-zinc-50 dark:hover:bg-white/[0.03]',
                    isSel && 'bg-zinc-50 dark:bg-white/[0.04]',
                    i === 0 && 'rounded-t-xl',
                    i === HOPS.length - 1 && 'rounded-b-xl'
                  )}
                >
                  {/* The rail the request travels along */}
                  <span className="relative flex min-h-[2rem] justify-center self-stretch">
                    <span
                      aria-hidden
                      className={cn(
                        'absolute w-px bg-zinc-200 dark:bg-white/10',
                        i === 0
                          ? '-bottom-2.5 top-3'
                          : i === HOPS.length - 1
                            ? '-top-2.5 h-6'
                            : '-bottom-2.5 -top-2.5'
                      )}
                    />
                    {active ? (
                      <motion.span
                        layoutId="journey-packet"
                        transition={
                          reduce ? { duration: 0 } : { duration: 0.35 }
                        }
                        className={cn(
                          'relative z-10 mt-1 grid h-5 w-5 place-items-center rounded-full text-white',
                          current?.dir === 'back' && failed
                            ? 'bg-[#C8432C]'
                            : 'bg-zinc-900 dark:bg-scene-cloud dark:text-zinc-900'
                        )}
                      >
                        {current?.dir === 'out' ? (
                          <ArrowDown size={11} aria-hidden />
                        ) : (
                          <ArrowUp size={11} aria-hidden />
                        )}
                      </motion.span>
                    ) : (
                      <span
                        aria-hidden
                        className={cn(
                          'relative z-10 mt-2.5 h-2 w-2 rounded-full ring-1',
                          skipped
                            ? 'bg-white ring-zinc-300 dark:bg-[#0d1410] dark:ring-white/20'
                            : stoppedHere
                              ? 'bg-[#C8432C] ring-[#C8432C]'
                              : reached
                                ? 'bg-[#6FA55A] ring-[#6FA55A]'
                                : 'bg-white ring-zinc-300 dark:bg-[#0d1410] dark:ring-white/20'
                        )}
                      />
                    )}
                  </span>

                  <span
                    className={cn(
                      'mt-0.5 grid h-7 w-7 place-items-center rounded-lg ring-1 transition-colors',
                      active
                        ? 'bg-white ring-zinc-900/30 dark:bg-white/10 dark:ring-white/30'
                        : 'bg-white ring-black/10 dark:bg-white/5 dark:ring-white/10',
                      skipped && gatewayPassed && 'opacity-50'
                    )}
                  >
                    <Icon
                      size={15}
                      aria-hidden
                      className={cn(
                        stoppedHere
                          ? 'text-[#C8432C] dark:text-[#F4A898]'
                          : 'text-zinc-600 dark:text-zinc-300'
                      )}
                    />
                  </span>

                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-sm font-medium">{hop.name}</span>
                    <span
                      className={cn(
                        'text-xs leading-snug',
                        stoppedHere ||
                          (hop.id === 'client' && finished && failed)
                          ? 'text-[#B93D25] dark:text-[#F4A898]'
                          : active
                            ? 'text-zinc-800 dark:text-zinc-200'
                            : 'text-zinc-600 dark:text-zinc-400'
                      )}
                    >
                      {text}
                    </span>
                    {hop.id === 'lb' && (
                      <ServerPool
                        down={s.opts.serverDown}
                        chosen={passed ? (s.opts.serverDown ? 2 : 1) : null}
                      />
                    )}
                  </span>

                  <span className="mt-0.5 flex flex-col items-end gap-0.5 text-right">
                    <span className="font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
                      {passed && hop.id !== 'client'
                        ? `${hopMs(hop.id, s.opts)} ms`
                        : ''}
                    </span>
                    {responseBack && hop.id !== 'client' && (
                      <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        {failed ? '401 ↑' : '201 ↑'}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* The verdict for this trip */}
        <div
          className={cn(
            'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-xl px-3 py-2.5 ring-1',
            finished && failed
              ? 'bg-[#E8553D]/10 ring-[#E8553D]/40'
              : 'bg-zinc-50 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10'
          )}
        >
          <span
            className={cn(
              'text-sm font-medium',
              finished && failed
                ? 'text-[#B93D25] dark:text-[#F4A898]'
                : 'text-zinc-900 dark:text-zinc-100'
            )}
          >
            {finished
              ? failed
                ? '401 Unauthorized. Stopped at the gateway.'
                : '201 Created. Dinner is on its way.'
              : current?.dir === 'back'
                ? 'The response is on its way back…'
                : 'The request is on its way in…'}
          </span>
          <span className="font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
            {finished ? `about ${totalMs(s.opts)} ms in total` : ''}
          </span>
        </div>

        {/* What the selected hop is for */}
        <div className="flex flex-col gap-2 rounded-xl p-3 ring-1 ring-black/10 dark:ring-white/10">
          <p className="text-sm">
            <span className="font-medium">{selected.name}.</span>{' '}
            <span className="text-zinc-700 dark:text-zinc-300">
              {selected.role}
            </span>
          </p>
          <ul className="flex flex-col gap-1">
            {selected.duties.map((d) => (
              <li
                key={d}
                className="flex gap-2 text-xs leading-snug text-zinc-700 dark:text-zinc-300"
              >
                <span
                  aria-hidden
                  className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400"
                />
                {d}
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
            Tap any hop to read its job. Timings are rough and only for scale.
          </p>
        </div>

        <DemoHint show={autoplay} />

        <p aria-live="polite" className="sr-only">
          {s.note}
        </p>
      </div>
    </Frame>
  );
}

/** Three small server chips under the load balancer: who is up, who got it. */
function ServerPool({
  down,
  chosen,
}: {
  down: boolean;
  chosen: number | null;
}) {
  return (
    <span className="flex flex-wrap gap-1.5" aria-hidden>
      {[1, 2, 3].map((n) => {
        const dead = down && n === 1;
        const picked = chosen === n;
        return (
          <span
            key={n}
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] ring-1',
              dead
                ? 'text-[#B93D25] ring-[#E8553D]/40 line-through decoration-1 dark:text-[#F4A898]'
                : picked
                  ? 'bg-zinc-900 text-white ring-zinc-900 dark:bg-scene-cloud dark:text-zinc-900 dark:ring-scene-cloud'
                  : 'text-zinc-600 ring-black/10 dark:text-zinc-400 dark:ring-white/10'
            )}
          >
            <Server size={10} />
            Server {n}
          </span>
        );
      })}
    </span>
  );
}
