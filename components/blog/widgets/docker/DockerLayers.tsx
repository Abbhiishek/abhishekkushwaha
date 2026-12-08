'use client';

import { cn } from '@/utils/cn';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Hammer } from 'lucide-react';
import { useEffect, useReducer, useRef, useState } from 'react';
import { SiDocker } from 'react-icons/si';
import { Control, Frame, Label } from '../Frame';
import { Segmented } from './Segmented';
import {
  AMBER_CHIP,
  AUTOPLAY_HINT,
  BUILT_CHIP,
  CACHED_CHIP,
  DOCKER,
} from './docker';

// Tiffin's Dockerfile, built layer by layer. Each instruction is a layer;
// a rebuild reuses layers until it meets the first one whose inputs
// changed, and from there everything is rebuilt. Swap the order to see a
// one-line code change pay for a full `npm ci`.

type Change = 'code' | 'deps';
type Order = 'deps-first' | 'code-first';
type Status = 'idle' | 'pending' | 'cached' | 'built';

type Step = {
  line: string;
  short: string;
  size: string;
  /** Block height in the stack, roughly by size. */
  h: number;
  /** Simulated seconds when the step has to run. */
  cost: number;
  /** Which edits invalidate this step's own inputs. */
  inputs: Change[];
};

const S = {
  from: {
    line: 'FROM node:24-slim',
    short: 'node:24-slim base',
    size: '~220 MB',
    h: 38,
    cost: 6,
    inputs: [],
  },
  workdir: {
    line: 'WORKDIR /app',
    short: '/app folder',
    size: '0 B',
    h: 24,
    cost: 0.1,
    inputs: [],
  },
  pkg: {
    line: 'COPY package*.json ./',
    short: 'package files',
    size: '120 kB',
    h: 24,
    cost: 0.2,
    inputs: ['deps'],
  },
  install: {
    line: 'RUN npm ci',
    short: 'node_modules',
    size: '~180 MB',
    h: 38,
    cost: 38,
    inputs: [],
  },
  code: {
    line: 'COPY . .',
    short: 'app code',
    size: '4 MB',
    h: 28,
    cost: 0.6,
    inputs: ['code', 'deps'],
  },
  cmd: {
    line: 'CMD ["node", "server.js"]',
    short: 'start command',
    size: 'metadata',
    h: 24,
    cost: 0.1,
    inputs: [],
  },
} satisfies Record<string, Step>;

const ORDERS: Record<Order, Step[]> = {
  'deps-first': [S.from, S.workdir, S.pkg, S.install, S.code, S.cmd],
  'code-first': [S.from, S.workdir, S.code, S.install, S.cmd],
};

const ORDER_OPTIONS = [
  { value: 'deps-first', label: 'Dependencies first' },
  { value: 'code-first', label: 'Code first' },
] as const;

type State = {
  order: Order;
  changes: Record<Change, boolean>;
  statuses: Status[];
  plan: boolean[];
  /** Index of the step being run, or null when idle. */
  cursor: number | null;
  seconds: number;
  total: number;
  builds: number;
  /** Bumped at the start of each build, so chips flash once per build. */
  run: number;
};

type Action =
  | { type: 'toggle'; change: Change }
  | { type: 'order'; order: Order }
  | { type: 'start'; instant: boolean }
  | { type: 'tick' };

const freshState = (order: Order): State => ({
  order,
  changes: { code: false, deps: false },
  statuses: ORDERS[order].map(() => 'idle'),
  plan: ORDERS[order].map(() => false),
  cursor: null,
  seconds: 0,
  total: 0,
  builds: 0,
  run: 0,
});

/** Which steps must run: everything from the first one whose inputs changed. */
function planFor(order: Order, changes: Record<Change, boolean>) {
  const steps = ORDERS[order];
  const first = steps.findIndex((s) => s.inputs.some((c) => changes[c]));
  return steps.map((_, i) => first >= 0 && i >= first);
}

function finish(s: State, statuses: Status[], seconds: number): State {
  return {
    ...s,
    statuses,
    seconds,
    cursor: null,
    total: s.total + seconds,
    builds: s.builds + 1,
  };
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'toggle':
      if (s.cursor !== null) return s;
      return {
        ...s,
        changes: { ...s.changes, [a.change]: !s.changes[a.change] },
      };
    case 'order':
      return a.order === s.order ? s : freshState(a.order);
    case 'start': {
      if (s.cursor !== null) return s;
      const plan = planFor(s.order, s.changes);
      const next: State = {
        ...s,
        plan,
        changes: { code: false, deps: false },
        statuses: plan.map(() => 'pending'),
        cursor: 0,
        seconds: 0,
        run: s.run + 1,
      };
      if (!a.instant) return next;
      const steps = ORDERS[s.order];
      const seconds = plan.reduce((t, r, i) => t + (r ? steps[i].cost : 0), 0);
      return finish(
        next,
        plan.map((r) => (r ? 'built' : 'cached')),
        seconds
      );
    }
    case 'tick': {
      if (s.cursor === null) return s;
      const i = s.cursor;
      const step = ORDERS[s.order][i];
      const statuses = s.statuses.slice();
      statuses[i] = s.plan[i] ? 'built' : 'cached';
      const seconds = s.seconds + (s.plan[i] ? step.cost : 0);
      if (i + 1 >= statuses.length) return finish(s, statuses, seconds);
      return { ...s, statuses, seconds, cursor: i + 1 };
    }
  }
}

// The demo: a code change, a dependency change, then the bad order.
const SCRIPT: Action[] = [
  { type: 'toggle', change: 'code' },
  { type: 'start', instant: false },
  { type: 'toggle', change: 'deps' },
  { type: 'start', instant: false },
  { type: 'order', order: 'code-first' },
  { type: 'toggle', change: 'code' },
  { type: 'start', instant: false },
  { type: 'order', order: 'deps-first' },
];

const fmt = (n: number) => `${n.toFixed(1)} s`;

export function DockerLayers() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, dispatch] = useReducer(reducer, 'deps-first', freshState);
  const [interacted, setInteracted] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const announceNext = useRef(false);
  const scriptAt = useRef(0);

  const steps = ORDERS[state.order];
  const building = state.cursor !== null;

  // Run the build one instruction at a time, only while on screen.
  useEffect(() => {
    if (state.cursor === null || !inView) return;
    const i = state.cursor;
    const ms = state.plan[i]
      ? Math.min(1500, 380 + ORDERS[state.order][i].cost * 30)
      : 300;
    const t = setTimeout(() => dispatch({ type: 'tick' }), ms);
    return () => clearTimeout(t);
  }, [state.cursor, state.plan, state.order, inView]);

  // Scripted demo until the reader takes over.
  useEffect(() => {
    if (!inView || reduce || interacted || building) return;
    const t = setTimeout(() => {
      dispatch(SCRIPT[scriptAt.current % SCRIPT.length]);
      scriptAt.current += 1;
    }, 1500);
    return () => clearTimeout(t);
  }, [inView, reduce, interacted, building, state]);

  // Announce a reader's build once it finishes.
  useEffect(() => {
    if (!announceNext.current || state.cursor !== null || state.builds === 0)
      return;
    announceNext.current = false;
    const rebuilt = state.plan.filter(Boolean).length;
    const cached = state.plan.length - rebuilt;
    const first = state.plan.indexOf(true);
    setAnnouncement(
      rebuilt === 0
        ? `Nothing changed. All ${cached} layers came from the cache in ${fmt(state.seconds)}.`
        : `Cache broken at line ${first + 1}, ${ORDERS[state.order][first].line}. ${cached} layers cached, ${rebuilt} rebuilt, ${fmt(state.seconds)}.`
    );
  }, [state.cursor, state.builds, state.plan, state.order, state.seconds]);

  const take = () => setInteracted(true);

  const toggle = (change: Change) => {
    take();
    dispatch({ type: 'toggle', change });
  };

  const setOrder = (order: Order) => {
    take();
    dispatch({ type: 'order', order });
    setAnnouncement(
      order === 'deps-first'
        ? 'Dependencies first: package files are copied and installed before the code.'
        : 'Code first: all the code is copied before npm ci runs.'
    );
  };

  const rebuild = () => {
    take();
    announceNext.current = true;
    dispatch({ type: 'start', instant: reduce });
  };

  const dirtyLine = (s: Step) => s.inputs.some((c) => state.changes[c]);
  const shownTotal = state.total + (building ? state.seconds : 0);

  return (
    <Frame
      icon={
        <SiDocker aria-hidden className="h-4 w-4" style={{ color: DOCKER }} />
      }
      title="Layers and the build cache"
      caption="Put the slow thing that rarely changes above the quick thing that always does."
    >
      <div ref={rootRef} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Label>Order</Label>
            <Segmented
              label="Dockerfile order"
              options={ORDER_OPTIONS}
              value={state.order}
              onChange={setOrder}
              disabled={building}
            />
          </div>
          {!interacted && !reduce && (
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              {AUTOPLAY_HINT}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,15rem)]">
          {/* The Dockerfile */}
          <div className="flex flex-col gap-2 rounded-xl p-3 ring-1 ring-black/5 dark:ring-white/10">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Dockerfile
            </span>
            <ol className="flex flex-col gap-0.5 font-mono text-[11px] leading-5">
              {steps.map((s, i) => {
                const running = state.cursor === i;
                const dirty = !building && dirtyLine(s);
                return (
                  <li
                    key={s.line}
                    className={cn(
                      'flex flex-wrap items-center gap-x-2 rounded-md px-1.5 transition-colors',
                      running && 'bg-[#2496ED]/10'
                    )}
                  >
                    <span
                      aria-hidden
                      className="w-3 shrink-0 text-right tabular-nums text-zinc-500 dark:text-zinc-500"
                    >
                      {i + 1}
                    </span>
                    <span
                      className={cn(
                        'min-w-0 break-all',
                        running
                          ? 'text-zinc-950 dark:text-white'
                          : 'text-zinc-800 dark:text-zinc-200'
                      )}
                    >
                      {s.line}
                    </span>
                    {dirty && (
                      <span
                        className={cn(
                          'ml-auto rounded px-1 font-sans text-[10px] ring-1 ring-inset',
                          AMBER_CHIP
                        )}
                      >
                        input changed
                      </span>
                    )}
                    {running && (
                      <span className="ml-auto font-sans text-[10px] text-[#0B5FA5] dark:text-[#7CC4FA]">
                        {state.plan[i] ? 'running…' : 'checking cache…'}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* The image: a stack of layers, first instruction at the bottom */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Image <span className="font-mono">tiffin</span>, bottom layer
              first
            </span>
            <ol
              className="flex flex-col-reverse gap-1"
              aria-label="Image layers"
            >
              {steps.map((s, i) => (
                <LayerBlock
                  key={`${state.order}-${s.line}`}
                  step={s}
                  status={state.statuses[i]}
                  build={state.run}
                  reduce={reduce}
                />
              ))}
            </ol>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Edit the project, then rebuild</Label>
          <div className="flex flex-wrap gap-2">
            <Control
              on={state.changes.code}
              disabled={building}
              onClick={() => toggle('code')}
            >
              Change app code
            </Control>
            <Control
              on={state.changes.deps}
              disabled={building}
              onClick={() => toggle('deps')}
            >
              Change dependencies
            </Control>
            <Control
              disabled={building}
              onClick={rebuild}
              className="ring-[#2496ED]/50 dark:ring-[#2496ED]/50"
            >
              <Hammer aria-hidden className="h-3.5 w-3.5" />
              Rebuild
            </Control>
          </div>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[11px] text-zinc-600 dark:text-zinc-400">
          <span>
            This build{' '}
            <span className="font-mono text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
              {fmt(state.seconds)}
            </span>
          </span>
          <span>
            All builds{' '}
            <span className="font-mono text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
              {fmt(shownTotal)}
            </span>{' '}
            over {state.builds} {state.builds === 1 ? 'build' : 'builds'}
          </span>
          <span>Sizes and times are illustrative.</span>
        </div>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </Frame>
  );
}

function LayerBlock({
  step,
  status,
  build,
  reduce,
}: {
  step: Step;
  status: Status;
  build: number;
  reduce: boolean;
}) {
  const pending = status === 'pending';
  return (
    <li
      className={cn(
        'relative flex items-center justify-between gap-2 rounded-lg px-2.5 text-[11px] transition-colors',
        pending
          ? 'border border-dashed border-zinc-300 text-zinc-500 dark:border-white/15 dark:text-zinc-500'
          : status === 'built'
            ? 'bg-[#2496ED]/10 text-zinc-800 ring-1 ring-inset ring-[#2496ED]/40 dark:bg-[#2496ED]/15 dark:text-zinc-100'
            : 'bg-zinc-50 text-zinc-800 ring-1 ring-inset ring-black/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:ring-white/10'
      )}
      style={{ height: step.h }}
    >
      <span className="min-w-0 truncate font-mono">{step.short}</span>
      <span className="flex shrink-0 items-center gap-1.5">
        <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
          {step.size}
        </span>
        {(status === 'cached' || status === 'built') && (
          <motion.span
            key={`${build}-${status}`}
            initial={reduce ? false : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className={cn(
              'rounded px-1 text-[10px] ring-1 ring-inset',
              status === 'cached' ? CACHED_CHIP : BUILT_CHIP
            )}
          >
            {status === 'cached' ? 'cached' : 'rebuilt'}
          </motion.span>
        )}
      </span>
    </li>
  );
}
