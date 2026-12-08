'use client';

import { cn } from '@/utils/cn';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  GitBranchPlus,
  GitCommitHorizontal,
  GitMerge,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SiGit } from 'react-icons/si';
import { Control, Frame, Label } from '../Frame';
import {
  AutoplayHint,
  CommandLine,
  FEATURE,
  GIT,
  Segmented,
  fakeHash,
} from './shared';

// Branches are labels, not copies. Each commit points at its parent; a
// branch is a name pointing at one commit; HEAD says which branch you are
// on. Commit moves the current label forward, `git branch` adds a label
// without moving HEAD, and merge either slides a label forward or makes a
// commit with two parents.

type Branch = 'main' | 'fix-coupon';
type Commit = { id: number; parents: number[]; lane: 0 | 1 };
type Line = { cmd?: string; out?: string; tone?: 'ok' | 'warn' };
type State = {
  commits: Commit[];
  branches: { main: number; 'fix-coupon'?: number };
  head: Branch;
  lines: Line[];
};

const SALT = 11;
const hash = (id: number) => fakeHash(id, SALT);
const MAX_COMMITS = 24;

const MESSAGES: Record<Branch, string[]> = {
  main: ['Add mango lassi', 'Tidy the menu', 'Update README', 'Add samosa'],
  'fix-coupon': [
    'Cap the coupon at 100',
    'Test the coupon cap',
    'Handle expired coupons',
  ],
};

const START: State = {
  commits: [
    { id: 0, parents: [], lane: 0 },
    { id: 1, parents: [0], lane: 0 },
  ],
  branches: { main: 1 },
  head: 'main',
  lines: [],
};

const other = (b: Branch): Branch => (b === 'main' ? 'fix-coupon' : 'main');

/** Is commit `a` reachable by walking parents back from `b`? */
function isAncestor(commits: Commit[], a: number, b: number) {
  const seen = new Set<number>();
  const stack = [b];
  while (stack.length) {
    const c = stack.pop() as number;
    if (c === a) return true;
    if (seen.has(c)) continue;
    seen.add(c);
    stack.push(...commits[c].parents);
  }
  return false;
}

function commit(s: State): State {
  if (s.commits.length >= MAX_COMMITS) {
    return {
      ...s,
      lines: [{ out: 'The demo is full. Reset to keep going.', tone: 'warn' }],
    };
  }
  const id = s.commits.length;
  const tip = s.branches[s.head] as number;
  const lane = s.head === 'main' ? 0 : 1;
  const list = MESSAGES[s.head];
  const message = list[id % list.length];
  return {
    ...s,
    commits: [...s.commits, { id, parents: [tip], lane }],
    branches: { ...s.branches, [s.head]: id },
    lines: [
      { cmd: `git commit -m "${message}"` },
      {
        out: `New snapshot ${hash(id)}. Its parent is ${hash(tip)}, and ${s.head} moved forward to it.`,
      },
    ],
  };
}

function branch(s: State): State {
  if (s.branches['fix-coupon'] !== undefined) return s;
  const at = s.branches[s.head] as number;
  return {
    ...s,
    branches: { ...s.branches, 'fix-coupon': at },
    lines: [
      { cmd: 'git branch fix-coupon' },
      {
        out: `A new label on ${hash(at)}. No files were copied, and HEAD is still on ${s.head}.`,
      },
    ],
  };
}

function switchTo(s: State, b: Branch): State {
  if (s.branches[b] === undefined || s.head === b) return s;
  return {
    ...s,
    head: b,
    lines: [
      { cmd: `git switch ${b}` },
      {
        out: `HEAD now points at ${b}. Your files now match ${hash(s.branches[b] as number)}.`,
      },
    ],
  };
}

function merge(s: State): State {
  const from = other(s.head);
  const theirs = s.branches[from];
  if (theirs === undefined) return s;
  const ours = s.branches[s.head] as number;
  const cmd = { cmd: `git merge ${from}` };
  if (isAncestor(s.commits, theirs, ours)) {
    return { ...s, lines: [cmd, { out: 'Already up to date.' }] };
  }
  if (isAncestor(s.commits, ours, theirs)) {
    return {
      ...s,
      branches: { ...s.branches, [s.head]: theirs },
      lines: [
        cmd,
        {
          out: `Fast-forward. ${s.head} slid forward to ${hash(theirs)}. No new commit was needed.`,
        },
      ],
    };
  }
  if (s.commits.length >= MAX_COMMITS) return commit(s);
  const id = s.commits.length;
  return {
    ...s,
    commits: [
      ...s.commits,
      { id, parents: [ours, theirs], lane: s.head === 'main' ? 0 : 1 },
    ],
    branches: { ...s.branches, [s.head]: id },
    lines: [
      cmd,
      {
        out: `Merge commit ${hash(id)} has two parents: ${hash(ours)} and ${hash(theirs)}.`,
      },
    ],
  };
}

// The demo: branch off, work on the fix, main moves on, then merge.
const SCRIPT: ((s: State) => State)[] = [
  commit,
  branch,
  (s) => switchTo(s, 'fix-coupon'),
  commit,
  commit,
  (s) => switchTo(s, 'main'),
  commit,
  merge,
];

/** The still frame: the whole demo, finished. */
const STILL: State = {
  ...SCRIPT.reduce((s, step) => step(s), START),
  lines: [],
};

// Geometry. Every commit gets its own column; lanes are rows.
const PITCH = 52;
const PAD_L = 30;
const PAD_R = 66;
const R = 10;
const LANE_Y = [56, 110] as const;
const TOP_LABEL = 16;
const H = 168;
const BOTTOM_LABEL = H - 16;
const CHAR = 6.1; // width of one 10px mono character, near enough

export function GitGraph() {
  const ref = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, setState] = useState<State>(STILL);
  const [touched, setTouched] = useState(false);
  const [note, setNote] = useState('');
  const [width, setWidth] = useState(560);
  const autoplay = inView && !touched && !reduce;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      setWidth((prev) => (prev === w ? prev : w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    // Step -1 rewinds to a clean start, then the script plays and loops.
    let step = -1;
    const id = setInterval(() => {
      if (step === -1) {
        setState(START);
        step = 0;
      } else if (step < SCRIPT.length) {
        const fn = SCRIPT[step];
        setState((s) => fn(s));
        step += 1;
      } else if (step < SCRIPT.length + 2) {
        step += 1; // a short pause on the finished history
      } else {
        step = -1;
      }
    }, 1400);
    return () => clearInterval(id);
  }, [autoplay]);

  const act = (fn: (s: State) => State) => {
    const next = fn(state);
    setTouched(true);
    setState(next);
    setNote(next.lines.map((l) => l.cmd ?? l.out).join('. '));
  };

  const reset = () => {
    setTouched(true);
    setState(START);
    setNote('Back to two commits on main.');
  };

  const { commits, branches, head } = state;
  const hasFix = branches['fix-coupon'] !== undefined;
  const mergeFrom = other(head);

  // Show as many columns as fit; older commits slide off to the left.
  const visible = Math.max(3, Math.floor((width - PAD_L - PAD_R) / PITCH) + 1);
  const offset = Math.max(0, commits.length - visible);
  const shift = -offset * PITCH;
  const xOf = (id: number) => PAD_L + id * PITCH;
  const yOf = (c: Commit) => LANE_Y[c.lane];
  const headId = branches[head] as number;

  const spring = reduce
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 260, damping: 30 };

  const labels = (['main', 'fix-coupon'] as Branch[])
    .filter((b) => branches[b] !== undefined)
    .map((b) => {
      const id = branches[b] as number;
      const text = head === b ? `HEAD → ${b}` : b;
      const w = text.length * CHAR + 14;
      // Keep the label on screen even when its commit is near an edge.
      const screen = xOf(id) + shift;
      const cx = Math.min(Math.max(screen, w / 2 + 2), width - w / 2 - 2);
      return { b, id, text, w, x: cx - shift, on: head === b };
    });

  return (
    <Frame
      icon={<SiGit aria-hidden className="h-4 w-4" style={{ color: GIT }} />}
      title="Commits, branches and HEAD"
      caption="A branch is a sticky note on a commit. HEAD says which note you're holding."
    >
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label>Run a command</Label>
            {autoplay && <AutoplayHint />}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Control onClick={() => act(commit)} label="git commit">
              <GitCommitHorizontal aria-hidden className="h-3.5 w-3.5" />
              <span className="font-mono">commit</span>
            </Control>
            <Control
              onClick={() => act(branch)}
              disabled={hasFix}
              label="git branch fix-coupon"
            >
              <GitBranchPlus aria-hidden className="h-3.5 w-3.5" />
              <span className="font-mono">branch fix-coupon</span>
            </Control>
            <Control
              onClick={() => act(merge)}
              disabled={!hasFix}
              label={`git merge ${mergeFrom} into ${head}`}
            >
              <GitMerge aria-hidden className="h-3.5 w-3.5" />
              <span className="font-mono">merge {mergeFrom}</span>
            </Control>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
              switch
            </span>
            <Segmented
              label="Switch branch (git switch)"
              value={head}
              onChange={(b) => act((s) => switchTo(s, b))}
              options={[
                { value: 'main', label: 'main' },
                { value: 'fix-coupon', label: 'fix-coupon', disabled: !hasFix },
              ]}
            />
            <Control
              onClick={reset}
              label="Reset the graph"
              className="ml-auto"
            >
              <RotateCcw aria-hidden className="h-3 w-3" />
              Reset
            </Control>
          </div>
        </div>

        <div
          ref={boxRef}
          className="relative overflow-hidden rounded-xl ring-1 ring-black/10 dark:ring-white/10"
        >
          <svg
            width="100%"
            height={H}
            role="img"
            aria-label={`Commit graph: ${commits.length} commits. main at ${hash(branches.main)}${
              hasFix
                ? `, fix-coupon at ${hash(branches['fix-coupon'] as number)}`
                : ''
            }. HEAD is on ${head}.`}
            className="block"
          >
            <motion.g
              initial={false}
              animate={{ x: shift }}
              transition={spring}
            >
              {/* Parent links */}
              {commits.flatMap((c) =>
                c.parents.map((p) => {
                  const pc = commits[p];
                  const x1 = xOf(p);
                  const y1 = yOf(pc);
                  const x2 = xOf(c.id);
                  const y2 = yOf(c);
                  const mx = (x1 + x2) / 2;
                  const d =
                    y1 === y2
                      ? `M${x1} ${y1}L${x2} ${y2}`
                      : `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
                  return (
                    <motion.path
                      key={`${p}-${c.id}`}
                      d={d}
                      fill="none"
                      strokeWidth={2}
                      stroke={
                        c.lane === 1 || pc.lane === 1 ? FEATURE : 'currentColor'
                      }
                      className="text-zinc-300 dark:text-zinc-600"
                      initial={reduce ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: reduce ? 0 : 0.35 }}
                    />
                  );
                })
              )}

              {/* Labels, tied to their commit by a thin line */}
              {labels.map((l) => {
                const c = commits[l.id];
                const top = l.b === 'main';
                const ly = top ? TOP_LABEL : BOTTOM_LABEL;
                const y1 = top ? ly + 9 : ly - 9;
                const y2 = top ? yOf(c) - R - 2 : yOf(c) + R + 18;
                return (
                  <g key={l.b}>
                    <motion.line
                      initial={false}
                      animate={{ x1: xOf(l.id), x2: xOf(l.id), y1, y2 }}
                      transition={spring}
                      strokeWidth={1}
                      strokeDasharray="2 3"
                      className={cn(
                        l.on
                          ? 'stroke-[#F05032]'
                          : 'stroke-zinc-400 dark:stroke-zinc-500'
                      )}
                    />
                    <motion.g
                      initial={false}
                      animate={{ x: l.x, y: ly }}
                      transition={spring}
                    >
                      <rect
                        x={-l.w / 2}
                        y={-9}
                        width={l.w}
                        height={18}
                        rx={9}
                        className={cn(
                          l.on
                            ? 'fill-[#C2381B]'
                            : 'fill-white stroke-zinc-300 dark:fill-[#0d1410] dark:stroke-zinc-600'
                        )}
                        strokeWidth={1}
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        className={cn(
                          'font-mono text-[10px]',
                          l.on
                            ? 'fill-white'
                            : l.b === 'fix-coupon'
                              ? 'fill-[#1F5A91] dark:fill-[#9CC7EE]'
                              : 'fill-zinc-700 dark:fill-zinc-300'
                        )}
                      >
                        {l.text}
                      </text>
                    </motion.g>
                  </g>
                );
              })}

              {/* Commits */}
              {commits.map((c) => {
                const x = xOf(c.id);
                const y = yOf(c);
                const isHead = c.id === headId;
                const isMerge = c.parents.length > 1;
                return (
                  <motion.g
                    key={c.id}
                    initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={spring}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={R}
                      strokeWidth={2}
                      stroke={c.lane === 1 ? FEATURE : 'currentColor'}
                      className={cn(
                        'text-zinc-700 dark:text-zinc-300',
                        isHead
                          ? c.lane === 1
                            ? 'fill-[#3B82C4]'
                            : 'fill-zinc-700 dark:fill-zinc-300'
                          : 'fill-white dark:fill-[#0d1410]'
                      )}
                    />
                    {isMerge && (
                      <circle
                        cx={x}
                        cy={y}
                        r={3.5}
                        className={
                          isHead
                            ? 'fill-white dark:fill-[#0d1410]'
                            : 'fill-zinc-700 dark:fill-zinc-300'
                        }
                      />
                    )}
                    <text
                      x={x}
                      y={y + R + 10}
                      textAnchor="middle"
                      className="fill-zinc-600 font-mono text-[9px] dark:fill-zinc-400"
                    >
                      {hash(c.id)}
                    </text>
                  </motion.g>
                );
              })}
            </motion.g>
          </svg>
          {offset > 0 && (
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
              …
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-600 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700 dark:bg-zinc-300" />
            filled: the commit HEAD is on
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ boxShadow: `inset 0 0 0 2px ${FEATURE}` }}
            />
            made on fix-coupon
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C2381B]" />
            HEAD
          </span>
        </div>

        <CommandLine
          lines={state.lines}
          idle="Each button runs one command. Watch which label moves."
        />

        <p aria-live="polite" className="sr-only">
          {note}
        </p>
      </div>
    </Frame>
  );
}
