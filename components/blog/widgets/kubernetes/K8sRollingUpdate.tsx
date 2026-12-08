'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { Check, LoaderCircle, RotateCcw, Undo2, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { SiKubernetes } from 'react-icons/si';
import { cn } from '@/utils/cn';
import { Control, Frame, Label } from '../Frame';
import { DemoHint, K8S, Segmented, tone, useTicker } from './shared';

// A rolling update of Tiffin's checkout, from v1 to v2. New pods must pass
// their readiness probe before old ones go. maxSurge says how many extra pods
// may exist; maxUnavailable says how many may be missing. A broken v2 stalls
// the rollout with v1 still serving, and "Roll back" points the Deployment at
// v1 again.

type Version = 1 | 2;
type Phase = 'Creating' | 'Ready' | 'NotReady' | 'Terminating';
type Pod = { id: number; v: Version; phase: Phase; t: number };

type Sim = {
  template: Version;
  pods: Pod[];
  next: number;
  surge: number;
  unavailable: number;
  broken: boolean;
  idle: number;
  script: number | null;
};

const DESIRED = 4;
const TICK_MS = 500;
const CREATE_TICKS = 3;
const TERM_TICKS = 2;

const SUFFIX = [
  'k2x8p',
  'q7m3d',
  'w4r9t',
  'z6b2n',
  'c8h5v',
  'j3p7k',
  's9d4f',
  'm2q8j',
  't5z3r',
  'b9k6v',
  'r3w2m',
  'x8g6p',
  'h5t9d',
  'q8n3s',
  'r2c7b',
  'j9f5x',
];
const RS: Record<Version, string> = { 1: '7d4b9', 2: '5f8c6' };
const short = (p: Pod) => SUFFIX[p.id % SUFFIX.length];

const fresh = (surge = 1, unavailable = 1, broken = false): Sim => ({
  template: 1,
  pods: Array.from({ length: DESIRED }, (_, i) => ({
    id: i,
    v: 1 as Version,
    phase: 'Ready' as Phase,
    t: 0,
  })),
  next: DESIRED,
  surge,
  unavailable,
  broken,
  idle: 0,
  script: null,
});

const live = (s: Sim) => s.pods.filter((p) => p.phase !== 'Terminating');
const isReady = (p: Pod) => p.phase === 'Ready';

/** The Deployment controller's rolling-update logic, one pass. */
function reconcile(prev: Sim): Sim {
  let s = prev;
  const minAvailable = DESIRED - s.unavailable;

  // Scale the new ReplicaSet up, within desired + maxSurge.
  {
    const all = live(s);
    const updated = all.filter((p) => p.v === s.template);
    const room = Math.min(
      DESIRED + s.surge - all.length,
      DESIRED - updated.length
    );
    if (room > 0) {
      const add: Pod[] = Array.from({ length: room }, (_, i) => ({
        id: s.next + i,
        v: s.template,
        phase: 'Creating',
        t: 0,
      }));
      s = { ...s, pods: [...s.pods, ...add], next: s.next + room };
    }
  }

  // Scale old ReplicaSets down without dropping below desired - maxUnavailable.
  {
    const all = live(s);
    const updated = all.filter((p) => p.v === s.template);
    const old = all.filter((p) => p.v !== s.template);
    if (old.length) {
      const newUnavailable = updated.filter((p) => !isReady(p)).length;
      let budget = all.length - minAvailable - newUnavailable;
      const kill: number[] = [];
      // Unhealthy old pods go first: removing them costs no availability.
      for (const p of old.filter((p) => !isReady(p))) {
        if (budget <= 0) break;
        kill.push(p.id);
        budget -= 1;
      }
      const available = all.filter(isReady).length;
      let healthy = Math.min(budget, available - minAvailable);
      for (const p of old.filter(isReady)) {
        if (healthy <= 0) break;
        kill.push(p.id);
        healthy -= 1;
      }
      if (kill.length) {
        s = {
          ...s,
          pods: s.pods.map((p) =>
            kill.includes(p.id) ? { ...p, phase: 'Terminating', t: 0 } : p
          ),
        };
      }
    }
  }
  return s;
}

/** Kubelets: containers start, probes report, terminated pods leave. */
function step(prev: Sim): Sim {
  const pods: Pod[] = [];
  for (const p0 of prev.pods) {
    const p = { ...p0, t: p0.t + 1 };
    if (p.phase === 'Terminating' && p.t >= TERM_TICKS) continue;
    if (p.phase === 'Creating' && p.t >= CREATE_TICKS) {
      const fails = p.v === 2 && prev.broken;
      pods.push({ ...p, phase: fails ? 'NotReady' : 'Ready', t: 0 });
      continue;
    }
    pods.push(p);
  }
  return reconcile({ ...prev, pods });
}

function status(s: Sim) {
  const all = live(s);
  const moving = s.pods.some(
    (p) => p.phase === 'Creating' || p.phase === 'Terminating'
  );
  const updated = all.filter((p) => p.v === s.template);
  const done =
    !moving &&
    all.length === DESIRED &&
    updated.length === DESIRED &&
    updated.every(isReady);
  const stalled = !moving && !done;
  return {
    moving,
    done,
    stalled,
    updated: updated.filter(isReady).length,
    available: all.filter(isReady).length,
  };
}

function settle(s: Sim): Sim {
  let next = s;
  for (let i = 0; i < 60 && status(next).moving; i++) next = step(next);
  return next;
}

const deploy = (s: Sim, v: Version): Sim =>
  s.template === v ? s : reconcile({ ...s, template: v, idle: 0 });

// Demo: a healthy rollout, then a broken one that stalls and is rolled back.
const SCRIPT: { wait: number; run: (s: Sim) => Sim }[] = [
  { wait: 3, run: (s) => deploy(s, 2) },
  { wait: 5, run: () => fresh(1, 1, true) },
  { wait: 3, run: (s) => deploy(s, 2) },
  { wait: 6, run: (s) => deploy(s, 1) },
  { wait: 5, run: () => fresh() },
];

function advance(s: Sim): Sim {
  const stepped = step(s);
  const calm = !status(stepped).moving;
  let next = { ...stepped, idle: calm ? s.idle + 1 : 0 };
  if (next.script !== null && calm && next.idle >= SCRIPT[next.script].wait) {
    const at = next.script;
    next = {
      ...SCRIPT[at].run(next),
      idle: 0,
      script: (at + 1) % SCRIPT.length,
    };
  }
  return next;
}

/** Still frame: broken v2 deployed and stalled, v1 still serving. */
const STILL: Sim = settle(deploy(fresh(1, 1, true), 2));

export function K8sRollingUpdate() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, setSim] = useState<Sim>(() => fresh());
  const [touched, setTouched] = useState(false);
  const [note, setNote] = useState('');

  const autoplay = !touched && !reduce;
  const sim = reduce && !touched ? STILL : state;
  const st = status(sim);

  useTicker(inView && !reduce && (autoplay || st.moving), TICK_MS, () =>
    setSim((s) =>
      autoplay && s.script === null ? { ...s, script: 0 } : advance(s)
    )
  );

  const act = (fn: (s: Sim) => Sim, message?: (s: Sim) => string) => {
    const base = reduce && !touched ? STILL : state;
    let next = fn({ ...base, script: null });
    if (reduce) next = settle(next);
    setTouched(true);
    setSim(next);
    if (message) setNote(message(next));
  };

  const describe = (s: Sim) => {
    const r = status(s);
    if (r.moving) return `Rolling out v${s.template}.`;
    if (r.done) return `v${s.template} is serving all ${DESIRED} pods.`;
    return `Rollout stalled: v${s.template} pods fail readiness. ${r.available} older pods still serve traffic.`;
  };

  const readyBy = (v: Version) =>
    sim.pods.filter((p) => p.v === v && isReady(p)).length;
  const r1 = readyBy(1);
  const r2 = readyBy(2);
  const total = r1 + r2;

  const headline = st.moving
    ? `Rolling out v${sim.template}: ${st.updated} of ${DESIRED} updated, ${st.available} ready`
    : st.done
      ? sim.template === 2
        ? 'Rollout complete. Nobody saw an error page.'
        : `All ${DESIRED} pods on v1.`
      : `Stalled. v${sim.template} never passes readiness, so v${sim.template === 2 ? 1 : 2} keeps serving.`;

  return (
    <Frame
      title="Rolling update: checkout v1 → v2"
      icon={<SiKubernetes size={15} aria-hidden style={{ color: K8S }} />}
      caption="New pods prove they're ready before old ones are let go."
    >
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
          <div className="flex flex-col gap-1">
            <Label>maxSurge (extra pods)</Label>
            <Segmented
              label="maxSurge"
              value={sim.surge}
              options={[0, 1, 2].map((n) => ({
                value: n,
                label: String(n),
                disabled: n === 0 && sim.unavailable === 0,
              }))}
              onChange={(n) =>
                act(
                  (s) => reconcile({ ...s, surge: n }),
                  (s) => `maxSurge ${s.surge}. ${describe(s)}`
                )
              }
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label>maxUnavailable (missing pods)</Label>
            <Segmented
              label="maxUnavailable"
              value={sim.unavailable}
              options={[0, 1, 2].map((n) => ({
                value: n,
                label: String(n),
                disabled: n === 0 && sim.surge === 0,
              }))}
              onChange={(n) =>
                act(
                  (s) => reconcile({ ...s, unavailable: n }),
                  (s) => `maxUnavailable ${s.unavailable}. ${describe(s)}`
                )
              }
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sim.template === 1 ? (
            <Control
              onClick={() =>
                act(
                  (s) => deploy(s, 2),
                  (s) => `Deploying v2. ${describe(s)}`
                )
              }
              className="px-4"
            >
              <Upload size={13} aria-hidden />
              Deploy v2
            </Control>
          ) : (
            <Control
              onClick={() =>
                act(
                  (s) => deploy(s, 1),
                  (s) => `Rolling back to v1. ${describe(s)}`
                )
              }
              className="px-4"
            >
              <Undo2 size={13} aria-hidden />
              Roll back
            </Control>
          )}
          <Control
            on={sim.broken}
            onClick={() =>
              act(
                (s) => ({ ...s, broken: !s.broken }),
                (s) =>
                  s.broken
                    ? 'v2 now fails its readiness probe.'
                    : 'v2 is healthy again.'
              )
            }
            disabled={sim.template === 2}
            label={sim.broken ? 'v2 is broken (on)' : 'v2 is broken (off)'}
          >
            {sim.broken ? <X size={13} aria-hidden /> : null}
            v2 is broken
          </Control>
          <Control
            onClick={() =>
              act(
                (s) => fresh(s.surge, s.unavailable, s.broken),
                () => 'Reset to four v1 pods.'
              )
            }
            label="Reset"
          >
            <RotateCcw size={12} aria-hidden />
            Reset
          </Control>
          {autoplay && <DemoHint />}
        </div>

        {/* ReplicaSets */}
        <div className="flex flex-col gap-2">
          {([1, 2] as Version[]).map((v) => {
            const pods = sim.pods.filter((p) => p.v === v);
            const count = pods.filter((p) => p.phase !== 'Terminating').length;
            return (
              <div
                key={v}
                className="flex flex-col gap-2 rounded-xl p-2.5 ring-1 ring-black/10 dark:ring-white/10 sm:flex-row sm:items-center"
              >
                <div className="flex shrink-0 items-baseline justify-between gap-2 sm:w-40 sm:flex-col sm:items-start sm:gap-0">
                  <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
                    checkout-{RS[v]}
                  </span>
                  <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                    ReplicaSet v{v} · {count} {count === 1 ? 'pod' : 'pods'}
                  </span>
                </div>
                <ul className="grid min-h-[2.75rem] flex-1 grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {pods.map((p) => (
                    <PodTile key={p.id} pod={p} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Traffic split through the Service */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono text-zinc-700 dark:text-zinc-300">
              service/checkout
            </span>
            <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
              {total
                ? `v1 ${Math.round((r1 / total) * 100)}% · v2 ${Math.round((r2 / total) * 100)}%`
                : 'no ready pods'}
            </span>
          </div>
          <div
            role="img"
            aria-label={`Traffic: ${r1} ready v1 pods, ${r2} ready v2 pods`}
            className="flex h-3 overflow-hidden rounded-full bg-zinc-100 ring-1 ring-inset ring-black/5 dark:bg-white/5 dark:ring-white/10"
          >
            <span
              className="h-full bg-zinc-500 motion-safe:transition-[width] motion-safe:duration-500 dark:bg-zinc-400"
              style={{ width: `${total ? (r1 / total) * 100 : 0}%` }}
            />
            <span
              className="h-full motion-safe:transition-[width] motion-safe:duration-500"
              style={{
                width: `${total ? (r2 / total) * 100 : 0}%`,
                backgroundColor: K8S,
              }}
            />
          </div>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
            The Service only sends requests to pods that pass readiness, split
            evenly across them.
          </p>
        </div>

        <div
          className={cn(
            'rounded-xl px-3 py-2.5 ring-1',
            st.stalled
              ? cn(tone.bad.soft, tone.bad.ring)
              : 'bg-zinc-50 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10'
          )}
        >
          <p
            className={cn(
              'text-sm font-medium',
              st.stalled ? tone.bad.text : 'text-zinc-800 dark:text-zinc-200'
            )}
          >
            {headline}
          </p>
          {st.stalled && (
            <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              Kubernetes won&apos;t roll back by itself. After{' '}
              <span className="font-mono">progressDeadlineSeconds</span> (600 by
              default) it reports{' '}
              <span className="font-mono">ProgressDeadlineExceeded</span>. The
              fix is yours: press Roll back.
            </p>
          )}
        </div>

        <p aria-live="polite" className="sr-only">
          {note}
        </p>
      </div>
    </Frame>
  );
}

function PodTile({ pod }: { pod: Pod }) {
  const v2 = pod.v === 2;
  const meta = {
    Creating: { label: 'starting', tone: tone.new },
    Ready: { label: 'ready', tone: tone.ok },
    NotReady: { label: 'not ready', tone: tone.bad },
    Terminating: { label: 'stopping', tone: tone.off },
  }[pod.phase];
  return (
    <li
      className={cn(
        'flex flex-col gap-0.5 rounded-lg px-1.5 py-1 ring-1',
        meta.tone.ring,
        pod.phase === 'Terminating' && 'opacity-50',
        meta.tone.soft
      )}
    >
      <span className="flex items-center justify-between gap-1">
        <span
          className={cn(
            'rounded px-1 font-mono text-[10px] font-semibold leading-4',
            v2
              ? 'bg-[#326CE5] text-white'
              : 'bg-zinc-600 text-white dark:bg-zinc-400 dark:text-zinc-900'
          )}
        >
          v{pod.v}
        </span>
        {pod.phase === 'Ready' && (
          <Check size={11} aria-hidden className={meta.tone.text} />
        )}
        {pod.phase === 'NotReady' && (
          <X size={11} aria-hidden className={meta.tone.text} />
        )}
        {pod.phase === 'Creating' && (
          <LoaderCircle size={11} aria-hidden className={meta.tone.text} />
        )}
      </span>
      <span className="truncate font-mono text-[10px] text-zinc-600 dark:text-zinc-400">
        {short(pod)}
      </span>
      <span className={cn('text-[10px] leading-none', meta.tone.text)}>
        {meta.label}
      </span>
    </li>
  );
}
