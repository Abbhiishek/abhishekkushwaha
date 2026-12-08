'use client';

import { cn } from '@/utils/cn';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Play, RotateCcw, TriangleAlert } from 'lucide-react';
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

// Two ways to bring fix-coupon and main back together. Merge ties the two
// lines with a commit that has two parents and changes nothing that already
// exists. Rebase replays A and B on top of main as new commits A' and B',
// giving a straight line at the cost of rewriting history. With the
// conflict switch on, both sides changed the same line of checkout.js and
// Git stops to ask a human.

type Mode = 'merge' | 'rebase';
type Phase = 'start' | 'playing' | 'conflict' | 'done';
type Choice = 'ours' | 'theirs' | 'both';
type Line = { cmd?: string; out?: string; tone?: 'ok' | 'warn' };
type State = {
  mode: Mode;
  conflict: boolean;
  phase: Phase;
  /** merge: 1 once M exists. rebase: 1 once A' exists, 2 once B' exists. */
  step: number;
  choice: Choice | null;
  lines: Line[];
};

type NodeId = 'C' | 'D' | 'E' | 'A' | 'B' | 'M' | "A'" | "B'";
const SALT = 23;
const HASH: Record<NodeId, string> = {
  C: fakeHash(0, SALT),
  D: fakeHash(1, SALT),
  E: fakeHash(2, SALT),
  A: fakeHash(3, SALT),
  B: fakeHash(4, SALT),
  M: fakeHash(5, SALT),
  "A'": fakeHash(6, SALT),
  "B'": fakeHash(7, SALT),
};

const MESSAGE: Record<NodeId, string> = {
  C: 'Start checkout',
  D: 'Round the discount',
  E: 'Add mango lassi',
  A: 'Cap the coupon at 100',
  B: 'Test the coupon cap',
  M: "Merge branch 'fix-coupon'",
  "A'": 'Cap the coupon at 100',
  "B'": 'Test the coupon cap',
};

const OURS = 'const discount = Math.round(total * 0.1);';
const THEIRS = 'const discount = Math.min(total * 0.1, 100);';
const BOTH = 'const discount = Math.round(Math.min(total * 0.1, 100));';
const RESOLVED: Record<Choice, string> = {
  ours: OURS,
  theirs: THEIRS,
  both: BOTH,
};

const fresh = (mode: Mode, conflict: boolean): State => ({
  mode,
  conflict,
  phase: 'start',
  step: 0,
  choice: null,
  lines: [],
});

function play(s: State): State {
  const cmds: Line[] =
    s.mode === 'merge'
      ? [{ cmd: 'git switch main' }, { cmd: 'git merge fix-coupon' }]
      : [{ cmd: 'git switch fix-coupon' }, { cmd: 'git rebase main' }];
  return { ...fresh(s.mode, s.conflict), phase: 'playing', lines: cmds };
}

const stopped = (s: State) => s.conflict && !s.choice;

/** One beat of the animation. */
function advance(s: State): State {
  if (s.phase !== 'playing') return s;
  if (s.mode === 'merge') {
    if (stopped(s)) {
      return {
        ...s,
        phase: 'conflict',
        lines: [
          ...s.lines,
          { out: 'Auto-merging checkout.js' },
          {
            out: 'CONFLICT (content): Merge conflict in checkout.js',
            tone: 'warn',
          },
          {
            out: 'Automatic merge failed; fix conflicts and then commit the result.',
            tone: 'warn',
          },
        ],
      };
    }
    return {
      ...s,
      step: 1,
      phase: 'done',
      lines: [
        ...s.lines,
        {
          out: s.choice
            ? `[main ${HASH.M}] Merge branch 'fix-coupon'`
            : "Merge made by the 'ort' strategy.",
        },
      ],
    };
  }
  if (s.step === 0) {
    if (stopped(s)) {
      return {
        ...s,
        phase: 'conflict',
        lines: [
          ...s.lines,
          {
            out: 'CONFLICT (content): Merge conflict in checkout.js',
            tone: 'warn',
          },
          {
            out: `error: could not apply ${HASH.A}... ${MESSAGE.A}`,
            tone: 'warn',
          },
        ],
      };
    }
    return { ...s, step: 1 };
  }
  return {
    ...s,
    step: 2,
    phase: 'done',
    lines: [
      ...s.lines,
      { out: 'Successfully rebased and updated refs/heads/fix-coupon.' },
    ],
  };
}

function resolve(s: State, choice: Choice): State {
  if (s.phase !== 'conflict') return s;
  return {
    ...s,
    choice,
    phase: 'playing',
    lines: [
      ...s.lines,
      { cmd: 'git add checkout.js' },
      { cmd: s.mode === 'merge' ? 'git commit' : 'git rebase --continue' },
    ],
  };
}

function abort(s: State): State {
  if (s.phase !== 'conflict') return s;
  return {
    ...fresh(s.mode, s.conflict),
    lines: [
      ...s.lines,
      { cmd: s.mode === 'merge' ? 'git merge --abort' : 'git rebase --abort' },
      { out: 'Back where you started. Nothing was lost.' },
    ],
  };
}

/** Run to the next stop at once, for reduced motion. */
function settle(s: State): State {
  let next = s;
  while (next.phase === 'playing') next = advance(next);
  return next;
}

// Geometry: columns for C, D, E, then M or A', then B'. Two lanes.
const PAD_L = 34;
const PAD_R = 52;
const R = 13;
const LANE_Y = [58, 120] as const;
const H = 180;
const TOP_LABEL = 16;
const BOTTOM_LABEL = H - 15;
const CHAR = 6.1;

const COL: Record<NodeId, number> = {
  C: 0,
  D: 1,
  E: 2,
  A: 1,
  B: 2,
  M: 3,
  "A'": 3,
  "B'": 4,
};
const LANE: Record<NodeId, 0 | 1> = {
  C: 0,
  D: 0,
  E: 0,
  A: 1,
  B: 1,
  M: 0,
  "A'": 0,
  "B'": 0,
};

export function GitMergeRebase() {
  const ref = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, setState] = useState<State>(fresh('merge', false));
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

  // The animation advances one beat at a time, only while on screen.
  useEffect(() => {
    if (!inView || state.phase !== 'playing') return;
    const id = setTimeout(
      () => setState((s) => (reduce ? settle(s) : advance(s))),
      reduce ? 0 : 950
    );
    return () => clearTimeout(id);
  }, [inView, reduce, state.phase, state.step]);

  // The demo: play merge, rest, then play rebase, and round again.
  useEffect(() => {
    if (!autoplay) return;
    if (state.phase === 'start') {
      const id = setTimeout(() => setState((s) => play(s)), 1100);
      return () => clearTimeout(id);
    }
    if (state.phase === 'done') {
      const id = setTimeout(
        () =>
          setState((s) =>
            fresh(s.mode === 'merge' ? 'rebase' : 'merge', false)
          ),
        3200
      );
      return () => clearTimeout(id);
    }
  }, [autoplay, state.phase]);

  const say = (s: State) => {
    if (s.phase === 'conflict') {
      setNote(
        'Git stopped with a conflict in checkout.js. Choose which line to keep.'
      );
    } else if (s.phase === 'done') {
      setNote(
        s.mode === 'merge'
          ? 'Merged. Commit M has two parents; A and B are unchanged.'
          : "Rebased. A and B were replayed as new commits A' and B' with new hashes."
      );
    }
  };

  const act = (fn: (s: State) => State) => {
    setTouched(true);
    let next = fn(state);
    if (reduce) next = settle(next);
    setState(next);
    say(next);
    return next;
  };

  const setMode = (mode: Mode) => {
    act((s) => fresh(mode, s.conflict));
    setNote(
      mode === 'merge'
        ? 'Merge selected. Press play.'
        : 'Rebase selected. Press play.'
    );
  };

  const toggleConflict = () => {
    const on = !state.conflict;
    act((s) => fresh(s.mode, on));
    setNote(
      on
        ? 'Conflict on: both branches now change the same line of checkout.js.'
        : 'Conflict off: the branches change different lines.'
    );
  };

  const onPlay = () => {
    const next = act(play);
    if (!reduce) setNote(`Playing ${next.mode}.`);
  };

  const { mode, phase, step } = state;
  const pitch = Math.min(80, (width - PAD_L - PAD_R) / 4);
  const xOf = (n: NodeId) => PAD_L + COL[n] * pitch;
  const yOf = (n: NodeId) => LANE_Y[LANE[n]];

  const merged = mode === 'merge' && step >= 1;
  const replayedA = mode === 'rebase' && step >= 1;
  const replayedB = mode === 'rebase' && step >= 2;
  const abandoned = replayedB;

  const spring = reduce
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 200, damping: 26 };

  const edges: [NodeId, NodeId, boolean][] = [
    ['C', 'D', true],
    ['D', 'E', true],
    ['C', 'A', true],
    ['A', 'B', true],
    ['E', 'M', merged],
    ['B', 'M', merged],
    ['E', "A'", replayedA],
    ["A'", "B'", replayedB],
  ];

  const nodes: { id: NodeId; show: boolean; ghost?: boolean; from?: NodeId }[] =
    [
      { id: 'C', show: true },
      { id: 'D', show: true },
      { id: 'E', show: true },
      { id: 'A', show: true, ghost: abandoned },
      { id: 'B', show: true, ghost: abandoned },
      { id: 'M', show: merged },
      { id: "A'", show: replayedA, from: 'A' },
      { id: "B'", show: replayedB, from: 'B' },
    ];

  const mainAt: NodeId = merged ? 'M' : 'E';
  const fixAt: NodeId = replayedB ? "B'" : 'B';
  const headOn = mode === 'merge' ? 'main' : 'fix-coupon';
  const labels = [
    { b: 'main', at: mainAt, top: true },
    { b: 'fix-coupon', at: fixAt, top: false },
  ].map((l) => {
    const text = l.b === headOn ? `HEAD → ${l.b}` : l.b;
    const w = text.length * CHAR + 14;
    const x = Math.min(Math.max(xOf(l.at), w / 2 + 2), width - w / 2 - 2);
    return { ...l, text, w, x, on: l.b === headOn };
  });

  const story =
    phase === 'conflict'
      ? 'Git stopped. It combined everything it could and left one line of checkout.js for you.'
      : mode === 'merge'
        ? merged
          ? 'M has two parents. A and B keep their hashes, and the history shows both lines as they really happened.'
          : 'main and fix-coupon have each moved on by two commits since C.'
        : replayedB
          ? "A' and B' are new commits with new hashes. The line is straight, but A and B were rewritten: anyone who had them now has a different history."
          : replayedA
            ? "Replaying A on top of E. Same change, new parent, so a new commit: A'."
            : 'main and fix-coupon have each moved on by two commits since C.';

  return (
    <Frame
      icon={<SiGit aria-hidden className="h-4 w-4" style={{ color: GIT }} />}
      title="Merge or rebase"
      caption="Merge tells the truth. Rebase tells a tidier story. Never retell a shared one."
    >
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="How to combine the branches"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'merge', label: 'merge' },
              { value: 'rebase', label: 'rebase' },
            ]}
          />
          <Control
            onClick={onPlay}
            disabled={phase === 'playing' || phase === 'conflict'}
            label={`Play ${mode}`}
            className="px-4"
          >
            {phase === 'done' ? (
              <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            ) : (
              <Play aria-hidden className="h-3.5 w-3.5" />
            )}
            {phase === 'done' ? 'Play again' : 'Play'}
          </Control>
          <Control
            on={state.conflict}
            onClick={toggleConflict}
            label="Both branches change the same line of checkout.js"
          >
            <TriangleAlert aria-hidden className="h-3.5 w-3.5" />
            Conflict on checkout.js
          </Control>
        </div>
        {autoplay && <AutoplayHint />}

        <div
          ref={boxRef}
          className="overflow-hidden rounded-xl ring-1 ring-black/10 dark:ring-white/10"
        >
          <svg
            width="100%"
            height={H}
            role="img"
            aria-label={`Commit graph. ${story}`}
            className="block"
          >
            {/* Earlier history */}
            <line
              x1={6}
              y1={LANE_Y[0]}
              x2={xOf('C') - R}
              y2={LANE_Y[0]}
              strokeWidth={2}
              strokeDasharray="3 4"
              className="stroke-zinc-300 dark:stroke-zinc-600"
            />

            {edges.map(([a, b, show]) => {
              if (!show) return null;
              const x1 = xOf(a);
              const y1 = yOf(a);
              const x2 = xOf(b);
              const y2 = yOf(b);
              const mx = (x1 + x2) / 2;
              const d =
                y1 === y2
                  ? `M${x1} ${y1}L${x2} ${y2}`
                  : `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
              const feature = LANE[a] === 1 || LANE[b] === 1;
              const ghost = abandoned && (a === 'A' || b === 'A' || b === 'B');
              return (
                <motion.path
                  key={`${a}-${b}`}
                  d={d}
                  fill="none"
                  strokeWidth={2}
                  strokeDasharray={ghost ? '3 4' : undefined}
                  stroke={feature ? FEATURE : 'currentColor'}
                  className="text-zinc-400 dark:text-zinc-500"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1, opacity: ghost ? 0.4 : 1 }}
                  transition={{ duration: reduce ? 0 : 0.45 }}
                />
              );
            })}

            {labels.map((l) => {
              const ly = l.top ? TOP_LABEL : BOTTOM_LABEL;
              const cx = xOf(l.at);
              const y1 = l.top ? ly + 9 : ly - 9;
              const y2 = l.top ? yOf(l.at) - R - 2 : yOf(l.at) + R + 16;
              return (
                <g key={l.b}>
                  <motion.line
                    initial={false}
                    animate={{ x1: cx, x2: cx, y1, y2 }}
                    transition={spring}
                    strokeWidth={1}
                    strokeDasharray="2 3"
                    className={
                      l.on
                        ? 'stroke-[#F05032]'
                        : 'stroke-zinc-400 dark:stroke-zinc-500'
                    }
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
                      strokeWidth={1}
                      className={
                        l.on
                          ? 'fill-[#C2381B]'
                          : 'fill-white stroke-zinc-300 dark:fill-[#0d1410] dark:stroke-zinc-600'
                      }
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

            {nodes.map((n) => {
              if (!n.show) return null;
              const x = xOf(n.id);
              const y = yOf(n.id);
              const feature = n.id === 'A' || n.id === 'B';
              const isNew = n.id === "A'" || n.id === "B'";
              const conflicted =
                phase === 'conflict' &&
                ((mode === 'merge' && (n.id === 'B' || n.id === 'E')) ||
                  (mode === 'rebase' && n.id === 'A'));
              const dx = n.from ? xOf(n.from) - x : 0;
              const dy = n.from ? yOf(n.from) - y : 0;
              return (
                <motion.g
                  key={n.id}
                  initial={
                    reduce
                      ? false
                      : n.from
                        ? { x: dx, y: dy, opacity: 0.2 }
                        : n.id === 'M'
                          ? { opacity: 0, scale: 0.4 }
                          : false
                  }
                  animate={{
                    x: 0,
                    y: 0,
                    scale: 1,
                    opacity: n.ghost ? 0.35 : 1,
                  }}
                  transition={spring}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={R}
                    strokeWidth={2}
                    strokeDasharray={n.ghost ? '3 3' : undefined}
                    stroke={
                      conflicted
                        ? '#E8553D'
                        : feature || isNew
                          ? FEATURE
                          : 'currentColor'
                    }
                    className={cn(
                      'text-zinc-700 dark:text-zinc-300',
                      isNew
                        ? 'fill-[#3B82C4]/15'
                        : 'fill-white dark:fill-[#0d1410]'
                    )}
                  />
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-zinc-800 font-mono text-[10px] font-semibold dark:fill-zinc-200"
                  >
                    {n.id}
                  </text>
                  <text
                    x={x}
                    y={y + R + 10}
                    textAnchor="middle"
                    className={cn(
                      'font-mono text-[9px]',
                      isNew
                        ? 'fill-[#1F5A91] dark:fill-[#9CC7EE]'
                        : 'fill-zinc-600 dark:fill-zinc-400'
                    )}
                  >
                    {HASH[n.id].slice(0, 5)}
                  </text>
                </motion.g>
              );
            })}
          </svg>
        </div>

        <p
          className={cn(
            'text-sm',
            phase === 'conflict'
              ? 'text-[#B93D25] dark:text-[#F4A898]'
              : 'text-zinc-800 dark:text-zinc-200'
          )}
        >
          {story}
        </p>

        {phase === 'conflict' && (
          <ConflictPanel
            mode={mode}
            onAbort={() => {
              act(abort);
              setNote('Aborted. The branches are back as they were.');
            }}
            onChoose={(c) => {
              const next = act((s) => resolve(s, c));
              if (!reduce) setNote(`Resolved. Kept: ${RESOLVED[c]}`);
              else say(next);
            }}
          />
        )}

        <CommandLine
          lines={state.lines.slice(-6)}
          idle="Pick merge or rebase and press play."
        />

        <dl className="grid gap-2 text-xs sm:grid-cols-2">
          <div
            className={cn(
              'flex flex-col gap-0.5 rounded-xl p-3 ring-1',
              mode === 'merge'
                ? 'ring-zinc-900/20 dark:ring-white/25'
                : 'ring-black/5 dark:ring-white/10'
            )}
          >
            <dt className="font-medium text-zinc-800 dark:text-zinc-200">
              Merge
            </dt>
            <dd className="text-zinc-600 dark:text-zinc-400">
              Keeps every commit as it was and adds one that joins the lines.
              Safe on shared branches. History can get busy.
            </dd>
          </div>
          <div
            className={cn(
              'flex flex-col gap-0.5 rounded-xl p-3 ring-1',
              mode === 'rebase'
                ? 'ring-zinc-900/20 dark:ring-white/25'
                : 'ring-black/5 dark:ring-white/10'
            )}
          >
            <dt className="font-medium text-zinc-800 dark:text-zinc-200">
              Rebase
            </dt>
            <dd className="text-zinc-600 dark:text-zinc-400">
              Replays your commits as new ones for a straight line. Fine on your
              own branch; never on commits others already pulled.
            </dd>
          </div>
        </dl>

        <div className="flex items-center gap-1.5">
          <Label>Hashes are made up here; real ones come from content.</Label>
        </div>

        <p aria-live="polite" className="sr-only">
          {note}
        </p>
      </div>
    </Frame>
  );
}

function ConflictPanel({
  mode,
  onChoose,
  onAbort,
}: {
  mode: Mode;
  onChoose: (c: Choice) => void;
  onAbort: () => void;
}) {
  const theirs = mode === 'merge' ? 'fix-coupon' : `${HASH.A} (${MESSAGE.A})`;
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-[#E8553D]/[0.06] p-3 ring-1 ring-[#E8553D]/40">
      <span className="flex items-center gap-1.5 text-xs font-medium text-[#B93D25] dark:text-[#F4A898]">
        <TriangleAlert aria-hidden className="h-3.5 w-3.5" />
        checkout.js, as Git left it
      </span>
      <pre className="whitespace-pre-wrap break-all rounded-lg bg-white p-2.5 font-mono text-[11px] leading-relaxed text-zinc-800 ring-1 ring-black/10 dark:bg-black/30 dark:text-zinc-200 dark:ring-white/10">
        <span className="text-[#B93D25] dark:text-[#F4A898]">
          {'<<<<<<< HEAD'}
        </span>
        {'\n'}
        {OURS}
        {'\n'}
        <span className="text-[#B93D25] dark:text-[#F4A898]">{'======='}</span>
        {'\n'}
        {THEIRS}
        {'\n'}
        <span className="text-[#B93D25] dark:text-[#F4A898]">
          {`>>>>>>> ${theirs}`}
        </span>
      </pre>
      <div className="flex flex-col gap-2">
        <Label>
          {mode === 'merge'
            ? 'HEAD is main. Which line should checkout.js keep?'
            : 'HEAD is main plus what has been replayed so far. Which line should stay?'}
        </Label>
        <div className="flex flex-wrap gap-2">
          <Control onClick={() => onChoose('ours')}>
            Keep main&apos;s line
          </Control>
          <Control onClick={() => onChoose('theirs')}>
            <span
              aria-hidden
              className="h-2 w-2 rounded-full"
              style={{ background: FEATURE }}
            />
            Keep fix-coupon&apos;s line
          </Control>
          <Control onClick={() => onChoose('both')}>Combine both</Control>
          <Control onClick={onAbort} label={`git ${mode} --abort`}>
            <span className="font-mono">--abort</span>
          </Control>
        </div>
      </div>
    </div>
  );
}
