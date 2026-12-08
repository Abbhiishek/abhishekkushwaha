'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  Archive,
  Clock,
  Layers,
  ListCollapse,
  Plus,
  RotateCcw,
  Scissors,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { Control, Frame, Label } from '../Frame';
import { AutoplayHint, tone } from './parts';

// Chapter three of "Ask Tiffin": the context window is a budget. Every turn
// adds conversation and tool results until it nearly fills; the fixes, in
// order, are dropping stale results, offloading big ones to references, and
// summarizing last. A stable prefix keeps the prompt cache warm, and one
// timestamp at the top is enough to break it.

/** Illustrative window size, in thousands of tokens. */
const WINDOW = 100;
const SYSTEM = 3;
const TOOLS = 7;
const MEMORY = 1.5;
const CONV_PER_TURN = 1.5;
const STUB = 0.1;
const REF = 0.3;
const SUMMARY = 1.5;
/** Turns kept verbatim by every strategy. */
const KEEP = 2;

/** Anthropic's published multipliers on the base input price. */
const READ = 0.1;
const WRITE = 1.25;

const TOOL_RESULTS: { label: string; size: number }[] = [
  { label: 'menu: Biryani House', size: 8 },
  { label: 'order history', size: 5 },
  { label: 'search: lunch under ₹300', size: 12 },
  { label: 'menu: Green Bowl', size: 6 },
  { label: 'reviews: 40 newest', size: 10 },
  { label: 'delivery zones', size: 4 },
  { label: 'menu: Dosa Point', size: 9 },
  { label: 'past refunds', size: 7 },
];

type Kind = 'conv' | 'summary' | 'tool' | 'stub' | 'ref';
type Block = { turn: number; kind: Kind; size: number; label: string };

type Sim = {
  turns: number;
  blocks: Block[];
  /** History was rewritten since the last turn, so the cache must be rewritten. */
  rewrote: boolean;
  timestamp: boolean;
};

type Strategy = 'drop' | 'offload' | 'summarize';

const STRATEGIES: {
  id: Strategy;
  n: number;
  name: string;
  icon: LucideIcon;
  note: string;
}[] = [
  {
    id: 'drop',
    n: 1,
    name: 'Drop stale tool results',
    icon: Scissors,
    note: 'Old results become one-line stubs. The agent can call the tool again.',
  },
  {
    id: 'offload',
    n: 2,
    name: 'Offload to a reference',
    icon: Archive,
    note: 'Big results move to storage; a short ref stays that the agent can reopen.',
  },
  {
    id: 'summarize',
    n: 3,
    name: 'Summarize old turns',
    icon: ListCollapse,
    note: 'Lossy, so it goes last. Keep goals, decisions and open tasks.',
  },
];

const EMPTY: Sim = { turns: 0, blocks: [], rewrote: false, timestamp: false };

function total(sim: Sim) {
  const ts = sim.timestamp ? 0.05 : 0;
  return SYSTEM + TOOLS + MEMORY + ts + sum(sim.blocks);
}

function sum(blocks: Block[]) {
  return blocks.reduce((n, b) => n + b.size, 0);
}

function addTurn(sim: Sim): Sim {
  const turn = sim.turns + 1;
  const r = TOOL_RESULTS[(turn - 1) % TOOL_RESULTS.length];
  return {
    ...sim,
    turns: turn,
    rewrote: false,
    blocks: [
      ...sim.blocks,
      { turn, kind: 'conv', size: CONV_PER_TURN, label: `turn ${turn}` },
      { turn, kind: 'tool', size: r.size, label: r.label },
    ],
  };
}

function nextTurnSize(sim: Sim) {
  const r = TOOL_RESULTS[sim.turns % TOOL_RESULTS.length];
  return CONV_PER_TURN + r.size;
}

function apply(sim: Sim, s: Strategy): Sim {
  const recent = (b: Block) => b.turn > sim.turns - KEEP;
  let blocks = sim.blocks;
  if (s === 'drop') {
    blocks = blocks.map((b) =>
      b.kind === 'tool' && !recent(b) ? { ...b, kind: 'stub', size: STUB } : b
    );
  } else if (s === 'offload') {
    blocks = blocks.map((b) =>
      b.kind === 'tool' && b.turn < sim.turns && b.size > 3
        ? { ...b, kind: 'ref', size: REF }
        : b
    );
  } else {
    const old = blocks.filter(
      (b) => (b.kind === 'conv' || b.kind === 'summary') && !recent(b)
    );
    if (old.length < 2) return sim;
    const rest = blocks.filter((b) => !old.includes(b));
    blocks = [
      {
        turn: 0,
        kind: 'summary',
        size: SUMMARY,
        label: `summary of turns 1 to ${sim.turns - KEEP}`,
      },
      ...rest,
    ];
  }
  const saved = sum(sim.blocks) - sum(blocks);
  if (saved < 0.05) return sim;
  return { ...sim, blocks, rewrote: true };
}

function saving(sim: Sim, s: Strategy) {
  return sum(sim.blocks) - sum(apply(sim, s).blocks);
}

/**
 * Illustrative input cost of the next call, in units of 1k uncached input
 * tokens. With a stable prefix, everything before the newest turn is a cache
 * read and the newest turn is a cache write. A timestamp at the top changes
 * the prefix every request, so the whole prompt is written and never read.
 */
function cost(sim: Sim) {
  const all = total(sim);
  if (sim.turns === 0) return { units: 0, uncached: 0 };
  if (sim.timestamp) return { units: all * WRITE, uncached: all };
  const stable = SYSTEM + TOOLS + MEMORY;
  const newest = sum(sim.blocks.filter((b) => b.turn === sim.turns));
  const written = sim.rewrote ? all - stable : newest;
  return { units: (all - written) * READ + written * WRITE, uncached: all };
}

function build(turns: number): Sim {
  let s = EMPTY;
  for (let i = 0; i < turns; i++) s = addTurn(s);
  return s;
}

/** A readable still frame: nine turns in, close to the limit. */
const STILL = build(9);

const fmt = (k: number) => (k >= 10 ? k.toFixed(0) : k.toFixed(1));

export function ContextBudget() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();

  const [state, setState] = useState<Sim>(() => build(2));
  const [interacted, setInteracted] = useState(false);
  const [demo, setDemo] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const still = !!reduce && !interacted;
  const sim = still ? STILL : state;
  const autoplay = !interacted && !reduce;

  const used = total(sim);
  const canAdd = used + nextTurnSize(sim) <= WINDOW;
  const pct = used / WINDOW;
  const c = cost(sim);

  // The ambient demo: fill up, apply the three strategies in order, then
  // break the cache with a timestamp, and start again.
  useEffect(() => {
    if (!inView || !autoplay) return;
    const t = setTimeout(
      () => {
        setState((s) => {
          if (demo === 0) {
            return total(s) + nextTurnSize(s) <= WINDOW * 0.95 ? addTurn(s) : s;
          }
          if (demo === 1) return apply(s, 'drop');
          if (demo === 2) return apply(s, 'offload');
          if (demo === 3) return apply(s, 'summarize');
          if (demo === 4 || demo === 5) return addTurn(s);
          if (demo === 6) return { ...s, timestamp: true };
          if (demo === 7) return { ...s, timestamp: false };
          return build(2);
        });
        setDemo((d) => {
          if (d === 0) {
            return total(state) + nextTurnSize(state) <= WINDOW * 0.95 ? 0 : 1;
          }
          return d >= 8 ? 0 : d + 1;
        });
      },
      demo === 0 ? 900 : demo === 6 ? 1400 : 2000
    );
    return () => clearTimeout(t);
  }, [inView, autoplay, demo, state]);

  const takeOver = () => {
    if (!interacted) setState(sim);
    setInteracted(true);
  };

  const onAdd = () => {
    takeOver();
    if (!canAdd) {
      setAnnouncement('The window is nearly full. Apply a strategy first.');
      return;
    }
    const next = addTurn(sim);
    setState(next);
    setAnnouncement(
      `Turn ${next.turns} added. ${fmt(total(next))}k of ${WINDOW}k tokens used.`
    );
  };

  const onStrategy = (s: Strategy) => {
    takeOver();
    const saved = saving(sim, s);
    const next = apply(sim, s);
    setState(next);
    setAnnouncement(
      saved > 0
        ? `Saved ${fmt(saved)}k tokens. ${fmt(total(next))}k used.`
        : 'Nothing left for this strategy to shrink.'
    );
  };

  const onTimestamp = () => {
    takeOver();
    const next = { ...sim, timestamp: !sim.timestamp };
    setState(next);
    setAnnouncement(
      next.timestamp
        ? 'Timestamp at the top. The prefix changes every request, so the cache never hits.'
        : 'Timestamp moved to the end. The prefix is stable and the cache hits again.'
    );
  };

  const onReset = () => {
    takeOver();
    setState(build(2));
    setAnnouncement('Reset to two turns.');
  };

  const conv = sum(
    sim.blocks.filter((b) => b.kind === 'conv' || b.kind === 'summary')
  );
  const results = sum(
    sim.blocks.filter(
      (b) => b.kind === 'tool' || b.kind === 'stub' || b.kind === 'ref'
    )
  );

  const segments: {
    id: string;
    label: string;
    size: number;
    className: string;
  }[] = [
    ...(sim.timestamp
      ? [
          {
            id: 'ts',
            label: 'Timestamp',
            size: 0.05,
            className: tone.bad.dot,
          },
        ]
      : []),
    {
      id: 'system',
      label: 'System prompt',
      size: SYSTEM,
      className: 'bg-zinc-700 dark:bg-zinc-300',
    },
    {
      id: 'tools',
      label: 'Tool definitions',
      size: TOOLS,
      className: 'bg-zinc-500 dark:bg-zinc-400',
    },
    {
      id: 'memory',
      label: 'Memory',
      size: MEMORY,
      className: tone.ok.dot,
    },
    {
      id: 'conv',
      label: 'Conversation',
      size: conv,
      className: tone.info.dot,
    },
    {
      id: 'results',
      label: 'Tool results',
      size: results,
      className: tone.warn.dot,
    },
  ];

  const hit = !sim.timestamp;
  const prefixPct =
    ((SYSTEM + TOOLS + (sim.timestamp ? 0.05 : 0)) / WINDOW) * 100;
  const resultBlocks = sim.blocks.filter(
    (b) => b.kind === 'tool' || b.kind === 'stub' || b.kind === 'ref'
  );
  const summary = sim.blocks.find((b) => b.kind === 'summary');

  return (
    <Frame
      title="Ask Tiffin: the context budget"
      icon={<Layers aria-hidden className="h-4 w-4 text-zinc-500" />}
      caption="Every token is paid for on every call. Keep the top still and the bottom tidy."
    >
      <div ref={ref} className="mx-auto flex max-w-3xl flex-col gap-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Control onClick={onAdd} label="Add a turn">
            <Plus aria-hidden className="h-3.5 w-3.5" />
            Add turn
          </Control>
          <Control
            on={sim.timestamp}
            onClick={onTimestamp}
            label="Put a timestamp at the top of the prompt"
          >
            <Clock aria-hidden className="h-3.5 w-3.5" />
            Put timestamp at top
          </Control>
          <Control onClick={onReset} label="Reset" className="ml-auto">
            <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            Reset
          </Control>
        </div>

        {/* The window */}
        <section aria-label="Context window" className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-sm font-medium">Turn {sim.turns}</span>
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                pct > 0.85 ? tone.bad.text : 'text-zinc-700 dark:text-zinc-300'
              )}
            >
              {fmt(used)}k / {WINDOW}k tokens
            </span>
          </div>

          {/* Cache bracket over the stable prefix */}
          <div className="relative h-5">
            <motion.div
              initial={false}
              animate={{ width: `${Math.max(prefixPct, 1)}%` }}
              transition={{ duration: reduce ? 0 : 0.35 }}
              className={cn(
                'absolute bottom-0 left-0 h-2 rounded-t-md border-x border-t',
                hit ? 'border-[#6FA55A]' : 'border-[#E8553D]'
              )}
            />
            <span
              className={cn(
                'absolute -top-0.5 left-0 whitespace-nowrap text-[11px] font-medium',
                hit ? tone.ok.text : tone.bad.text
              )}
            >
              {hit ? 'Stable prefix: cache hit' : 'Prefix changed: cache miss'}
            </span>
          </div>

          <div
            role="img"
            aria-label={`Context window: ${segments
              .map((s) => `${s.label} ${fmt(s.size)}k`)
              .join(', ')}; ${fmt(WINDOW - used)}k free.`}
            className="relative flex h-7 overflow-hidden rounded-lg bg-zinc-900/[0.05] ring-1 ring-zinc-900/10 dark:bg-white/[0.05] dark:ring-white/10"
          >
            {segments.map((s) => (
              <motion.div
                key={s.id}
                initial={false}
                animate={{ width: `${(s.size / WINDOW) * 100}%` }}
                transition={{ duration: reduce ? 0 : 0.4 }}
                className={cn(
                  'h-full shrink-0 border-r border-white/60 dark:border-black/40',
                  s.className,
                  s.id === 'ts' && 'min-w-[4px]'
                )}
              />
            ))}
            {/* 85% line */}
            <div
              aria-hidden
              className="absolute inset-y-0 left-[85%] border-l border-dashed border-zinc-900/30 dark:border-white/30"
            />
          </div>

          <ul className="flex flex-wrap gap-x-3 gap-y-1">
            {segments.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400"
              >
                <span
                  aria-hidden
                  className={cn('h-2 w-2 rounded-sm', s.className)}
                />
                {s.label}
                <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                  {fmt(s.size)}k
                </span>
              </li>
            ))}
          </ul>
          <p
            className={cn(
              'text-[11px]',
              canAdd ? 'text-zinc-600 dark:text-zinc-400' : tone.bad.text
            )}
          >
            {canAdd
              ? 'Quality fades gradually as the window fills, so Ask Tiffin starts tidying at the dashed line, 85%.'
              : 'Nearly full: the next turn will not fit. Apply a strategy.'}
          </p>
        </section>

        {/* Strategies */}
        <section aria-label="Strategies" className="flex flex-col gap-2">
          <Label>When it fills up, in this order</Label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {STRATEGIES.map((s) => {
              const save = saving(sim, s.id);
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onStrategy(s.id)}
                  disabled={save <= 0.05}
                  className="flex flex-col gap-1 rounded-xl p-2.5 text-left ring-1 ring-zinc-900/10 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:ring-white/10 dark:hover:bg-white/5"
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] ring-1 ring-zinc-900/20 dark:ring-white/20">
                      {s.n}
                    </span>
                    <Icon
                      aria-hidden
                      className="h-3.5 w-3.5 shrink-0 text-zinc-500"
                    />
                    {s.name}
                  </span>
                  <span className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                    {s.note}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-zinc-800 dark:text-zinc-200">
                    {save > 0.05 ? `frees ${fmt(save)}k` : 'nothing to free'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* What is in the window */}
        <section
          aria-label="Tool results in context"
          className="flex flex-col gap-1.5"
        >
          <Label>Tool results in the window</Label>
          <ul className="flex flex-wrap gap-1">
            {summary && (
              <li
                className={cn(
                  'rounded-md px-1.5 py-0.5 text-[11px] ring-1',
                  tone.info.chip
                )}
              >
                {summary.label}
              </li>
            )}
            {resultBlocks.length === 0 && (
              <li className="text-[11px] text-zinc-600 dark:text-zinc-400">
                none yet
              </li>
            )}
            {resultBlocks.map((b) => (
              <li
                key={`${b.turn}-${b.kind}`}
                className={cn(
                  'rounded-md px-1.5 py-0.5 font-mono text-[11px] ring-1',
                  b.kind === 'tool'
                    ? tone.warn.chip
                    : 'text-zinc-600 ring-zinc-900/10 dark:text-zinc-400 dark:ring-white/10'
                )}
              >
                {b.kind === 'stub'
                  ? `cleared: ${b.label}`
                  : b.kind === 'ref'
                    ? `ref://t${b.turn} ${b.label}`
                    : `${b.label} ${fmt(b.size)}k`}
              </li>
            ))}
          </ul>
        </section>

        {/* Cost */}
        <section
          aria-label="Illustrative cost of the next call"
          className="grid grid-cols-2 gap-2 rounded-xl bg-zinc-50 p-3 ring-1 ring-zinc-900/10 dark:bg-white/[0.03] dark:ring-white/10"
        >
          <div className="flex flex-col">
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              Input cost of the next call
            </span>
            <span
              className={cn(
                'font-mono text-lg tabular-nums',
                sim.timestamp
                  ? tone.bad.text
                  : 'text-zinc-900 dark:text-zinc-100'
              )}
            >
              {c.units.toFixed(1)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              With no caching at all
            </span>
            <span className="font-mono text-lg tabular-nums text-zinc-700 dark:text-zinc-300">
              {c.uncached.toFixed(1)}
            </span>
          </div>
          <p className="col-span-2 text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
            Illustrative units: 1 = a thousand uncached input tokens. Uses
            Anthropic&rsquo;s published multipliers, cache reads at 0.1× and
            five-minute cache writes at 1.25×.
            {sim.rewrote && !sim.timestamp
              ? ' A strategy just rewrote history, so the next call writes everything after the prefix to the cache again.'
              : ''}
          </p>
        </section>

        <AutoplayHint show={autoplay} />

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </Frame>
  );
}
