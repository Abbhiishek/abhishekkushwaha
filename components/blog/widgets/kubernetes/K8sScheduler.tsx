'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { CalendarClock, RotateCcw, Server, StepForward } from 'lucide-react';
import { useRef, useState } from 'react';
import { SiKubernetes } from 'react-icons/si';
import { cn } from '@/utils/cn';
import { Control, Frame, Label } from '../Frame';
import { DemoHint, K8S, tone, useTicker } from './shared';

// The scheduler places pods by their requests, not by what they actually use.
// Three nodes, a queue of Tiffin's pods, and a running explanation of every
// decision: which nodes fit, which won, or why the pod stays Pending.

type NodeSpec = { name: string; cpu: number; mem: number };
type PodSpec = {
  id: number;
  name: string;
  cpu: number; // millicores requested
  mem: number; // MiB requested
  useCpu: number; // what it actually uses
  useMem: number;
};

const NODES: NodeSpec[] = [
  { name: 'node-1', cpu: 4000, mem: 8192 },
  { name: 'node-2', cpu: 4000, mem: 8192 },
  { name: 'node-3', cpu: 2000, mem: 4096 },
];

const PODS: PodSpec[] = [
  { id: 0, name: 'checkout', cpu: 500, mem: 512, useCpu: 120, useMem: 180 },
  { id: 1, name: 'checkout', cpu: 500, mem: 512, useCpu: 110, useMem: 170 },
  { id: 2, name: 'analytics', cpu: 2000, mem: 4096, useCpu: 300, useMem: 1200 },
  { id: 3, name: 'kitchen', cpu: 1000, mem: 1024, useCpu: 200, useMem: 400 },
  { id: 4, name: 'checkout', cpu: 500, mem: 512, useCpu: 130, useMem: 190 },
  { id: 5, name: 'search', cpu: 1500, mem: 2048, useCpu: 250, useMem: 900 },
  { id: 6, name: 'email', cpu: 250, mem: 256, useCpu: 40, useMem: 90 },
  { id: 7, name: 'ml-train', cpu: 2000, mem: 2048, useCpu: 0, useMem: 0 },
];

type Where =
  | { at: 'queue' }
  | { at: 'pending'; reason: string }
  | { at: 'node'; node: number };

type Check = { node: number; fits: boolean; why: string; score: number };
type Decision = { pod: number; checks: Check[]; chosen: number | null };

type Sim = {
  where: Where[];
  last: Decision | null;
  /** Ticks since the queue emptied (drives the demo loop). */
  idle: number;
};

const cpuText = (m: number) =>
  m >= 1000 ? `${+(m / 1000).toFixed(2)} CPU` : `${m}m`;
const memText = (mi: number) =>
  mi >= 1024 ? `${+(mi / 1024).toFixed(1)}Gi` : `${mi}Mi`;
/** checkout-a, checkout-b, …; a pod whose name is unique keeps it plain. */
const label = (p: PodSpec) => {
  const same = PODS.filter((q) => q.name === p.name);
  return same.length > 1
    ? `${p.name}-${'abcdef'[same.indexOf(p)]}`
    : p.name;
};

const fresh = (): Sim => ({
  where: PODS.map(() => ({ at: 'queue' })),
  last: null,
  idle: 0,
});

function onNode(s: Sim, n: number) {
  return PODS.filter((_, i) => {
    const w = s.where[i];
    return w.at === 'node' && w.node === n;
  });
}

function used(s: Sim, n: number) {
  const pods = onNode(s, n);
  return {
    cpu: pods.reduce((a, p) => a + p.cpu, 0),
    mem: pods.reduce((a, p) => a + p.mem, 0),
    useCpu: pods.reduce((a, p) => a + p.useCpu, 0),
    useMem: pods.reduce((a, p) => a + p.useMem, 0),
  };
}

/** Filter, then score: the default favours the node with the most room left. */
function decide(s: Sim, podIdx: number): Decision {
  const pod = PODS[podIdx];
  const checks = NODES.map((node, n): Check => {
    const u = used(s, n);
    const freeCpu = node.cpu - u.cpu;
    const freeMem = node.mem - u.mem;
    const cpuOk = pod.cpu <= freeCpu;
    const memOk = pod.mem <= freeMem;
    const fits = cpuOk && memOk;
    const score = fits
      ? Math.round(
          (((freeCpu - pod.cpu) / node.cpu + (freeMem - pod.mem) / node.mem) /
            2) *
            100
        )
      : 0;
    const why = fits
      ? `fits, ${score}% left after`
      : !cpuOk
        ? `Insufficient cpu (${cpuText(freeCpu)} free)`
        : `Insufficient memory (${memText(freeMem)} free)`;
    return { node: n, fits, why, score };
  });
  let chosen: number | null = null;
  for (const c of checks) {
    if (c.fits && (chosen === null || c.score > checks[chosen].score))
      chosen = c.node;
  }
  return { pod: podIdx, checks, chosen };
}

function pendingReason(d: Decision) {
  const cpu = d.checks.filter((c) =>
    c.why.startsWith('Insufficient cpu')
  ).length;
  const mem = d.checks.filter((c) =>
    c.why.startsWith('Insufficient memory')
  ).length;
  const parts = [
    cpu ? `${cpu} Insufficient cpu` : '',
    mem ? `${mem} Insufficient memory` : '',
  ].filter(Boolean);
  return `0/${NODES.length} nodes are available: ${parts.join(', ')}.`;
}

function schedule(s: Sim, podIdx: number): Sim {
  const d = decide(s, podIdx);
  const where = [...s.where];
  where[podIdx] =
    d.chosen === null
      ? { at: 'pending', reason: pendingReason(d) }
      : { at: 'node', node: d.chosen };
  return { ...s, where, last: d, idle: 0 };
}

const nextInQueue = (s: Sim) => s.where.findIndex((w) => w.at === 'queue');

function scheduleNext(s: Sim): Sim {
  const i = nextInQueue(s);
  return i === -1 ? s : schedule(s, i);
}

/** Delete a pod: its requests are freed and Pending pods are retried. */
function evict(s: Sim, podIdx: number): Sim {
  const where = [...s.where];
  where[podIdx] = { at: 'queue' };
  let next: Sim = { ...s, where, idle: 0 };
  next.where.forEach((w, i) => {
    if (w.at === 'pending') {
      const d = decide(next, i);
      if (d.chosen !== null) next = schedule(next, i);
    }
  });
  return next;
}

const scheduleAll = (s: Sim): Sim => {
  let next = s;
  while (nextInQueue(next) !== -1) next = scheduleNext(next);
  return next;
};

/** Still frame: everything tried, ml-train left Pending. */
const STILL: Sim = scheduleAll(fresh());
const TICK_MS = 1500;

export function K8sScheduler() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, setSim] = useState<Sim>(fresh);
  const [touched, setTouched] = useState(false);
  const [note, setNote] = useState('');

  const autoplay = !touched && !reduce;
  const sim = reduce && !touched ? STILL : state;

  useTicker(inView && autoplay, TICK_MS, () =>
    setSim((s) => {
      if (nextInQueue(s) !== -1) return scheduleNext(s);
      return s.idle >= 3 ? fresh() : { ...s, idle: s.idle + 1 };
    })
  );

  const act = (fn: (s: Sim) => Sim) => {
    const base = reduce && !touched ? STILL : state;
    const next = fn(base);
    setTouched(true);
    setSim(next);
    return next;
  };

  const announce = (s: Sim, podIdx: number) => {
    const w = s.where[podIdx];
    const name = label(PODS[podIdx]);
    if (w.at === 'node') setNote(`${name} scheduled on ${NODES[w.node].name}.`);
    else if (w.at === 'pending') setNote(`${name} is Pending. ${w.reason}`);
  };

  const place = (podIdx: number) => {
    const next = act((s) => schedule(s, podIdx));
    announce(next, podIdx);
  };

  const placeNext = () => {
    const i = nextInQueue(sim);
    if (i === -1) return;
    place(i);
  };

  const remove = (podIdx: number) => {
    const before = sim.where.map((w) => w.at);
    const next = act((s) => evict(s, podIdx));
    const rescued = next.where.findIndex(
      (w, i) => before[i] === 'pending' && w.at === 'node'
    );
    setNote(
      `Deleted ${label(PODS[podIdx])}; it is back in the queue.` +
        (rescued !== -1
          ? ` ${label(PODS[rescued])} was Pending and now fits on ${NODES[(next.where[rescued] as { node: number }).node].name}.`
          : '')
    );
  };

  const waiting = PODS.map((p, i) => ({ p, i, w: sim.where[i] })).filter(
    ({ w }) => w.at !== 'node'
  );

  const totals = NODES.reduce(
    (a, _, n) => {
      const u = used(sim, n);
      return { req: a.req + u.cpu, use: a.use + u.useCpu };
    },
    { req: 0, use: 0 }
  );
  const capacity = NODES.reduce((a, n) => a + n.cpu, 0);

  return (
    <Frame
      title="kube-scheduler"
      icon={<SiKubernetes size={15} aria-hidden style={{ color: K8S }} />}
      caption="It books seats by what you reserved, not by who showed up."
    >
      <div ref={ref} className="flex flex-col gap-4">
        {/* Queue */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label>Waiting to be scheduled (tap one to place it)</Label>
            {autoplay && <DemoHint />}
          </div>
          <ul className="flex min-h-[3.25rem] flex-wrap gap-1.5">
            {waiting.map(({ p, i, w }) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => place(i)}
                  aria-label={`Schedule ${label(p)}, requests ${cpuText(p.cpu)} and ${memText(p.mem)}`}
                  className={cn(
                    'flex flex-col items-start rounded-lg px-2 py-1 text-left ring-1 transition-colors hover:bg-zinc-100 dark:hover:bg-white/10',
                    w.at === 'pending'
                      ? cn(tone.wait.ring, tone.wait.soft)
                      : 'ring-black/10 dark:ring-white/15'
                  )}
                >
                  <span className="font-mono text-[11px] font-medium">
                    {label(p)}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-600 dark:text-zinc-400">
                    {cpuText(p.cpu)} · {memText(p.mem)}
                  </span>
                  {w.at === 'pending' && (
                    <span className={cn('text-[10px]', tone.wait.text)}>
                      Pending
                    </span>
                  )}
                </button>
              </li>
            ))}
            {!waiting.length && (
              <li className="self-center text-xs text-zinc-600 dark:text-zinc-400">
                Every pod has a node. Tap one on a node to delete it.
              </li>
            )}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Control
              onClick={placeNext}
              disabled={nextInQueue(sim) === -1}
              className="px-4"
            >
              <StepForward size={13} aria-hidden />
              Schedule next
            </Control>
            <Control
              onClick={() => {
                act(() => fresh());
                setNote('Reset. All pods are back in the queue.');
              }}
            >
              <RotateCcw size={12} aria-hidden />
              Reset
            </Control>
          </div>
        </div>

        {/* Nodes */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {NODES.map((node, n) => {
            const u = used(sim, n);
            const chosen = sim.last?.chosen === n;
            return (
              <div
                key={node.name}
                className={cn(
                  'flex flex-col gap-2 rounded-xl p-2.5 ring-1 transition-shadow',
                  chosen
                    ? 'ring-2 ring-[#326CE5]/60'
                    : 'ring-black/10 dark:ring-white/10'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Server size={14} aria-hidden className="text-zinc-500" />
                    {node.name}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-600 dark:text-zinc-400">
                    {cpuText(node.cpu)} · {memText(node.mem)}
                  </span>
                </div>
                <Meter
                  name="CPU"
                  req={u.cpu}
                  use={u.useCpu}
                  cap={node.cpu}
                  fmt={cpuText}
                />
                <Meter
                  name="Memory"
                  req={u.mem}
                  use={u.useMem}
                  cap={node.mem}
                  fmt={memText}
                />
                <ul className="flex flex-wrap gap-1">
                  {onNode(sim, n).map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => remove(p.id)}
                        aria-label={`Delete ${label(p)} from ${node.name}`}
                        className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 ring-1 ring-black/5 transition-colors hover:bg-[#E8553D]/10 hover:ring-[#E8553D]/50 dark:bg-white/5 dark:text-zinc-300 dark:ring-white/10"
                      >
                        {label(p)}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Last decision */}
        <div className="flex flex-col gap-1.5 rounded-xl bg-zinc-50 px-3 py-2.5 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10">
          <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <CalendarClock size={13} aria-hidden className="text-zinc-500" />
            {sim.last
              ? `Placing ${label(PODS[sim.last.pod])} (requests ${cpuText(PODS[sim.last.pod].cpu)}, ${memText(PODS[sim.last.pod].mem)})`
              : 'The scheduler explains each decision here.'}
          </span>
          {sim.last && (
            <>
              <ul className="flex flex-col gap-0.5 font-mono text-[11px]">
                {sim.last.checks.map((c) => (
                  <li
                    key={c.node}
                    className={cn(
                      c.fits
                        ? 'text-zinc-700 dark:text-zinc-300'
                        : tone.bad.text,
                      sim.last?.chosen === c.node && 'font-semibold'
                    )}
                  >
                    {NODES[c.node].name}: {c.why}
                    {sim.last?.chosen === c.node && ' ← chosen'}
                  </li>
                ))}
              </ul>
              {sim.last.chosen === null && (
                <p className={cn('text-xs font-medium', tone.wait.text)}>
                  Pending. {pendingReason(sim.last)}
                </p>
              )}
            </>
          )}
        </div>

        <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          Cluster CPU: {cpuText(totals.req)} of {cpuText(capacity)} requested,
          only {cpuText(totals.use)} actually in use. The scheduler only looks
          at the first number.
        </p>

        <p aria-live="polite" className="sr-only">
          {note}
        </p>
      </div>
    </Frame>
  );
}

function Meter({
  name,
  req,
  use,
  cap,
  fmt,
}: {
  name: string;
  req: number;
  use: number;
  cap: number;
  fmt: (n: number) => string;
}) {
  const full = req / cap;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2 text-[11px]">
        <span className="text-zinc-600 dark:text-zinc-400">{name}</span>
        <span
          className={cn(
            'font-mono tabular-nums',
            full >= 0.9 ? tone.wait.text : 'text-zinc-700 dark:text-zinc-300'
          )}
        >
          {fmt(req)} requested
        </span>
      </div>
      <div
        role="img"
        aria-label={`${name}: ${fmt(req)} of ${fmt(cap)} requested, ${fmt(use)} actually used`}
        className="relative h-2.5 overflow-hidden rounded-full bg-zinc-100 ring-1 ring-inset ring-black/5 dark:bg-white/5 dark:ring-white/10"
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full motion-safe:transition-[width] motion-safe:duration-500"
          style={{ width: `${full * 100}%`, backgroundColor: `${K8S}59` }}
        />
        <span
          className="absolute inset-y-0 left-0 rounded-full motion-safe:transition-[width] motion-safe:duration-500"
          style={{ width: `${(use / cap) * 100}%`, backgroundColor: K8S }}
        />
      </div>
      <span className="text-[10px] text-zinc-600 dark:text-zinc-400">
        {fmt(use)} used of {fmt(cap)}
      </span>
    </div>
  );
}
