'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { Minus, Network, Plus, RotateCcw, Server } from 'lucide-react';
import { useRef, useState } from 'react';
import { SiKubernetes } from 'react-icons/si';
import { cn } from '@/utils/cn';
import { Control, Frame, Label } from '../Frame';
import { DemoHint, K8S, tone, useTicker, type Tone } from './shared';

// Chapter 3 of the Tiffin story: three servers, one checkout Deployment, and a
// controller that keeps comparing what you asked for with what is running.
// Delete a pod or take a node down; the ReplicaSet notices and makes more.

type Phase =
  | 'Pending'
  | 'ContainerCreating'
  | 'Running'
  | 'Terminating'
  | 'Lost';

type Pod = { id: number; node: number | null; phase: Phase; t: number };
type LogLine = { id: number; text: string };

type Sim = {
  nodes: boolean[];
  pods: Pod[];
  desired: number;
  next: number;
  log: LogLine[];
  logId: number;
  /** Ticks spent settled since the last change (drives the demo script). */
  idle: number;
  /** Next scripted step, or null once the reader has taken over. */
  script: number | null;
};

const NODES = ['node-1', 'node-2', 'node-3'];
const TICK_MS = 450;
const MIN = 1;
const MAX = 6;

// Fixed pod-name suffixes so the server and client render the same names.
const SUFFIX = [
  'x7k2p',
  'm4q9d',
  'r8t3w',
  'b6n5z',
  'h2c8v',
  'p9w4k',
  'd3f7s',
  'q5j2m',
  'z8r6t',
  'k4v9b',
  'w2m7c',
  'g6p3x',
  't9d5h',
  'n3s8q',
  'c7b2r',
  'f5x9j',
];
const podName = (id: number) => `checkout-${SUFFIX[id % SUFFIX.length]}`;

const PHASE: Record<Phase, { label: string; tone: Tone }> = {
  Pending: { label: 'Pending', tone: 'wait' },
  ContainerCreating: { label: 'Creating', tone: 'new' },
  Running: { label: 'Running', tone: 'ok' },
  Terminating: { label: 'Terminating', tone: 'off' },
  Lost: { label: 'Unknown', tone: 'bad' },
};

const say = (s: Sim, text: string): Sim => ({
  ...s,
  log: [...s.log, { id: s.logId, text }].slice(-4),
  logId: s.logId + 1,
});

const initial = (): Sim => ({
  nodes: [true, true, true],
  pods: [0, 1, 2].map((i) => ({ id: i, node: i, phase: 'Running', t: 0 })),
  desired: 3,
  next: 3,
  log: [{ id: 0, text: 'deployment/checkout: 3 of 3 ready.' }],
  logId: 1,
  idle: 0,
  script: null,
});

/** Pods the ReplicaSet still counts: everything not being deleted. */
const counted = (p: Pod) => p.phase !== 'Terminating';
const ready = (s: Sim) => s.pods.filter((p) => p.phase === 'Running').length;

function settled(s: Sim) {
  return (
    s.pods.every((p) => p.phase === 'Running') && s.pods.length === s.desired
  );
}

/** The scheduler: the healthy node with the fewest checkout pods. */
function pickNode(s: Sim): number | null {
  let best: number | null = null;
  let bestLoad = Infinity;
  s.nodes.forEach((up, n) => {
    if (!up) return;
    const load = s.pods.filter((p) => p.node === n && counted(p)).length;
    if (load < bestLoad) {
      best = n;
      bestLoad = load;
    }
  });
  return best;
}

/** One pass of the world: kubelets, scheduler, then the ReplicaSet. */
function step(prev: Sim): Sim {
  let s: Sim = { ...prev, pods: prev.pods.map((p) => ({ ...p, t: p.t + 1 })) };

  // Kubelets and the node controller move each pod along.
  const pods: Pod[] = [];
  for (const [i, p] of s.pods.entries()) {
    if (p.phase === 'Terminating' && p.t >= 2) continue;
    if (p.phase === 'Lost' && p.t >= 3) {
      s = say(
        s,
        `Evicted ${podName(p.id)}: ${NODES[p.node ?? 0]} is not ready.`
      );
      continue;
    }
    if (p.phase === 'Pending' && p.node === null && p.t >= 1) {
      // Count pods placed earlier in this same pass too.
      const n = pickNode({ ...s, pods: [...pods, ...s.pods.slice(i + 1)] });
      if (n === null) {
        pods.push(p);
        continue;
      }
      s = say(s, `Scheduler: ${podName(p.id)} → ${NODES[n]}.`);
      pods.push({ ...p, node: n, phase: 'ContainerCreating', t: 0 });
      continue;
    }
    if (p.phase === 'ContainerCreating' && p.t >= 3) {
      s = say(s, `${podName(p.id)} is running and ready.`);
      pods.push({ ...p, phase: 'Running', t: 0 });
      continue;
    }
    pods.push(p);
  }
  s = { ...s, pods };

  return reconcile(s);
}

/** The ReplicaSet controller: compare desired with what exists, then act. */
function reconcile(prev: Sim): Sim {
  let s = prev;
  const live = s.pods.filter(counted);
  if (live.length < s.desired) {
    const missing = s.desired - live.length;
    const fresh: Pod[] = [];
    for (let i = 0; i < missing; i++) {
      fresh.push({ id: s.next + i, node: null, phase: 'Pending', t: 0 });
    }
    s = say(
      { ...s, pods: [...s.pods, ...fresh], next: s.next + missing },
      `ReplicaSet: want ${s.desired}, have ${live.length}. Creating ${missing}.`
    );
  } else if (live.length > s.desired) {
    // Delete the least useful first: unscheduled, then starting, then newest.
    const rank = (p: Pod) =>
      p.phase === 'Lost'
        ? 0
        : p.phase === 'Pending'
          ? 1
          : p.phase === 'ContainerCreating'
            ? 2
            : 3;
    const victims = [...live]
      .sort((a, b) => rank(a) - rank(b) || b.id - a.id)
      .slice(0, live.length - s.desired)
      .map((p) => p.id);
    s = say(
      {
        ...s,
        pods: s.pods.map((p) =>
          victims.includes(p.id) ? { ...p, phase: 'Terminating', t: 0 } : p
        ),
      },
      `ReplicaSet: want ${s.desired}, have ${live.length}. Deleting ${victims.length}.`
    );
  }
  return s;
}

function deletePod(s: Sim, id: number): Sim {
  const pod = s.pods.find((p) => p.id === id);
  if (!pod || pod.phase === 'Terminating') return s;
  return reconcile(
    say(
      {
        ...s,
        idle: 0,
        pods: s.pods.map((p) =>
          p.id === id ? { ...p, phase: 'Terminating', t: 0 } : p
        ),
      },
      `You deleted ${podName(id)}.`
    )
  );
}

function setNode(s: Sim, n: number, up: boolean): Sim {
  if (s.nodes[n] === up) return s;
  const nodes = s.nodes.map((u, i) => (i === n ? up : u));
  if (up) {
    // Pods not yet evicted simply report in again.
    return say(
      {
        ...s,
        nodes,
        idle: 0,
        pods: s.pods.map((p) =>
          p.node === n && p.phase === 'Lost'
            ? { ...p, phase: 'Running', t: 0 }
            : p
        ),
      },
      `${NODES[n]} is back and ready.`
    );
  }
  return say(
    {
      ...s,
      nodes,
      idle: 0,
      pods: s.pods.map((p) =>
        p.node === n && p.phase !== 'Terminating'
          ? { ...p, phase: 'Lost', t: 0 }
          : p
      ),
    },
    `${NODES[n]} stopped answering. Its pods are no longer ready.`
  );
}

function scale(s: Sim, desired: number): Sim {
  const d = Math.max(MIN, Math.min(MAX, desired));
  if (d === s.desired) return s;
  return reconcile(
    say({ ...s, desired: d, idle: 0 }, `You set replicas: ${d}.`)
  );
}

/** Run the loop until nothing changes: used for reduced motion. */
function settle(s: Sim): Sim {
  let next = s;
  for (let i = 0; i < 40 && !settled(next); i++) next = step(next);
  return next;
}

// The demo: delete a pod, lose a node, bring it back, scale up and down.
const SCRIPT: { wait: number; run: (s: Sim) => Sim }[] = [
  {
    wait: 3,
    run: (s) => deletePod(s, s.pods.find((p) => p.node === 0)?.id ?? 0),
  },
  { wait: 4, run: (s) => setNode(s, 1, false) },
  { wait: 4, run: (s) => setNode(s, 1, true) },
  { wait: 2, run: (s) => scale(s, 5) },
  { wait: 4, run: (s) => scale(s, 3) },
  { wait: 5, run: () => ({ ...initial(), script: 0 }) },
];

function advance(s: Sim): Sim {
  const stepped = step(s);
  const calm = settled(stepped);
  let next = { ...stepped, idle: calm ? s.idle + 1 : 0 };
  if (next.script !== null && calm) {
    const cue = SCRIPT[next.script];
    if (next.idle >= cue.wait) {
      const at = next.script;
      next = { ...cue.run(next), idle: 0, script: (at + 1) % SCRIPT.length };
    }
  }
  return next;
}

/** Still frame: node-2 lost, its pod evicted and replaced elsewhere. */
const STILL: Sim = settle(setNode(initial(), 1, false));

export function K8sSelfHealing() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, setSim] = useState<Sim>(initial);
  const [touched, setTouched] = useState(false);
  const [note, setNote] = useState('');

  const autoplay = !touched && !reduce;
  const sim = reduce && !touched ? STILL : state;
  const busy = !settled(sim);

  useTicker(inView && !reduce && (autoplay || busy), TICK_MS, () =>
    setSim((s) =>
      autoplay && s.script === null ? { ...s, script: 0 } : advance(s)
    )
  );

  const act = (fn: (s: Sim) => Sim, message: (s: Sim) => string) => {
    const base = reduce && !touched ? STILL : state;
    let next = fn({ ...base, script: null });
    if (reduce) next = settle(next);
    setTouched(true);
    setSim(next);
    setNote(message(next));
  };

  const summary = (s: Sim) => `Desired ${s.desired}, ready ${ready(s)}.`;

  const actual = ready(sim);
  const healed = actual === sim.desired;
  const endpoints = sim.pods.filter((p) => p.phase === 'Running');

  return (
    <Frame
      title="The night-shift manager"
      icon={<SiKubernetes size={15} aria-hidden style={{ color: K8S }} />}
      caption="Break whatever you like. It's 3:07 am and nobody has to wake up."
    >
      <div ref={ref} className="flex flex-col gap-4">
        {/* Deployment header: desired vs actual */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-50 px-3 py-2.5 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
              deployment/checkout
            </span>
            <div className="flex items-center gap-2">
              <Label>replicas</Label>
              <div className="inline-flex items-center gap-1">
                <Control
                  onClick={() =>
                    act(
                      (s) => scale(s, s.desired - 1),
                      (s) => `Scaled to ${s.desired}. ${summary(s)}`
                    )
                  }
                  disabled={sim.desired <= MIN}
                  label="One fewer replica"
                  className="h-7 w-7 px-0"
                >
                  <Minus size={13} aria-hidden />
                </Control>
                <span className="w-5 text-center font-mono text-sm font-semibold tabular-nums">
                  {sim.desired}
                </span>
                <Control
                  onClick={() =>
                    act(
                      (s) => scale(s, s.desired + 1),
                      (s) => `Scaled to ${s.desired}. ${summary(s)}`
                    )
                  }
                  disabled={sim.desired >= MAX}
                  label="One more replica"
                  className="h-7 w-7 px-0"
                >
                  <Plus size={13} aria-hidden />
                </Control>
              </div>
            </div>
          </div>
          <div className="flex items-end gap-4">
            <Count label="Desired" value={sim.desired} />
            <Count
              label="Actual"
              value={actual}
              className={healed ? tone.ok.text : tone.wait.text}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <Label>Tap a pod to delete it, or take a node down</Label>
          {autoplay && <DemoHint />}
        </div>

        {/* Nodes */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {NODES.map((name, n) => {
            const up = sim.nodes[n];
            const pods = sim.pods.filter((p) => p.node === n);
            return (
              <div
                key={name}
                className={cn(
                  'flex flex-col gap-2 rounded-xl p-2.5 ring-1',
                  up
                    ? 'ring-black/10 dark:ring-white/10'
                    : 'bg-[#E8553D]/[0.06] ring-[#E8553D]/40'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Server size={14} aria-hidden className="text-zinc-500" />
                    {name}
                  </span>
                  <span
                    className={cn(
                      'flex items-center gap-1 text-[11px]',
                      up ? tone.ok.text : tone.bad.text
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        up ? tone.ok.dot : tone.bad.dot
                      )}
                    />
                    {up ? 'Ready' : 'NotReady'}
                  </span>
                </div>
                <ul className="flex min-h-[2rem] flex-col gap-1">
                  {pods.map((p) => (
                    <li key={p.id}>
                      <PodChip
                        pod={p}
                        onDelete={() =>
                          act(
                            (s) => deletePod(s, p.id),
                            (s) =>
                              `Deleted ${podName(p.id)}. The ReplicaSet is replacing it. ${summary(s)}`
                          )
                        }
                      />
                    </li>
                  ))}
                  {!pods.length && (
                    <li className="py-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                      {up ? 'No checkout pods here.' : 'Nothing can run here.'}
                    </li>
                  )}
                </ul>
                <Control
                  onClick={() =>
                    act(
                      (s) => setNode(s, n, !up),
                      (s) =>
                        up
                          ? `${name} is down. ${summary(s)}`
                          : `${name} is back. Running pods stay where they are.`
                    )
                  }
                  className="self-start"
                  label={up ? `Take ${name} down` : `Bring ${name} back`}
                >
                  {up ? 'Take node down' : 'Bring it back'}
                </Control>
              </div>
            );
          })}
        </div>

        {/* Unscheduled pods */}
        {sim.pods.some((p) => p.node === null) && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-[#D49A1F]/60 px-3 py-2">
            <span className="text-xs text-zinc-600 dark:text-zinc-400">
              Waiting for a node:
            </span>
            {sim.pods
              .filter((p) => p.node === null)
              .map((p) => (
                <span
                  key={p.id}
                  className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300"
                >
                  {podName(p.id)}
                </span>
              ))}
            {sim.nodes.every((u) => !u) && (
              <span className={cn('text-xs', tone.bad.text)}>
                0/3 nodes are available.
              </span>
            )}
          </div>
        )}

        {/* Service */}
        <div className="flex flex-col gap-2 rounded-xl bg-zinc-50 px-3 py-2.5 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-sm font-medium">
              <Network size={14} aria-hidden className="text-zinc-500" />
              <span className="font-mono text-xs">service/checkout</span>
            </span>
            <span
              className={cn(
                'text-xs',
                endpoints.length
                  ? 'text-zinc-600 dark:text-zinc-400'
                  : tone.bad.text
              )}
            >
              {endpoints.length
                ? `Sends traffic to ${endpoints.length} ready ${endpoints.length === 1 ? 'pod' : 'pods'}`
                : 'No ready pods. Requests fail.'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {endpoints.map((p) => (
              <span
                key={p.id}
                className={cn(
                  'rounded-md px-1.5 py-0.5 font-mono text-[11px] ring-1',
                  tone.ok.soft,
                  tone.ok.ring,
                  tone.ok.text
                )}
              >
                {podName(p.id)}
              </span>
            ))}
          </div>
        </div>

        {/* Controller log */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <Label>What the control plane just did</Label>
            <Control
              onClick={() =>
                act(
                  () => initial(),
                  () => 'Reset to three running pods.'
                )
              }
              label="Reset the cluster"
            >
              <RotateCcw size={12} aria-hidden />
              Reset
            </Control>
          </div>
          <ol className="flex min-h-[5.5rem] flex-col gap-0.5 font-mono text-[11px] leading-relaxed text-zinc-700 dark:text-zinc-300">
            {sim.log.map((l) => (
              <li key={l.id} className="break-words">
                {l.text}
              </li>
            ))}
          </ol>
        </div>

        <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          Time is sped up. A real cluster waits five minutes by default before
          evicting pods from a node that stopped answering.
        </p>

        <p aria-live="polite" className="sr-only">
          {note}
        </p>
      </div>
    </Frame>
  );
}

function Count({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <div className="flex flex-col items-end">
      <span className="text-xs text-zinc-600 dark:text-zinc-400">{label}</span>
      <span
        className={cn(
          'font-mono text-2xl font-semibold tabular-nums leading-none',
          className
        )}
      >
        {value}
      </span>
    </div>
  );
}

function PodChip({ pod, onDelete }: { pod: Pod; onDelete: () => void }) {
  const ph = PHASE[pod.phase];
  const t = tone[ph.tone];
  const gone = pod.phase === 'Terminating';
  return (
    <button
      type="button"
      onClick={onDelete}
      disabled={gone || pod.phase === 'Lost'}
      aria-label={`Delete pod ${podName(pod.id)} (${ph.label})`}
      className={cn(
        'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left ring-1 transition-colors disabled:cursor-default',
        t.ring,
        t.soft,
        !gone &&
          pod.phase !== 'Lost' &&
          'hover:bg-[#E8553D]/10 hover:ring-[#E8553D]/50',
        gone && 'opacity-60'
      )}
    >
      <span
        className={cn('truncate font-mono text-[11px]', gone && 'line-through')}
      >
        {podName(pod.id)}
      </span>
      <span
        className={cn('flex shrink-0 items-center gap-1 text-[11px]', t.text)}
      >
        <span className={cn('h-1.5 w-1.5 rounded-full', t.dot)} />
        {ph.label}
      </span>
    </button>
  );
}
