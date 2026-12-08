'use client';

import { cn } from '@/utils/cn';
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import {
  FileCode2,
  FileJson,
  FileText,
  FolderOpen,
  GitCommitHorizontal,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SiGit } from 'react-icons/si';
import { Control, Frame, Label } from '../Frame';
import { AutoplayHint, CommandLine, GIT, fakeHash } from './shared';

// The first lesson of the Tiffin Git story: a change lives in three places.
// You edit files in the working tree, `git add` copies chosen versions into
// the staging area, and `git commit` turns exactly what is staged into a
// snapshot in the repository. Anything you did not stage stays behind.

type FileName = 'checkout.js' | 'menu.json' | 'README.md';
const FILES: FileName[] = ['checkout.js', 'menu.json', 'README.md'];

const ICON: Record<FileName, LucideIcon> = {
  'checkout.js': FileCode2,
  'menu.json': FileJson,
  'README.md': FileText,
};

/** What each file's edit means in the story, used for commit messages. */
const PHRASE: Record<FileName, string> = {
  'checkout.js': 'fix coupon rounding',
  'menu.json': 'add mango lassi',
  'README.md': 'document local setup',
};

/**
 * Version numbers of one file in each area. `work` is what is on disk,
 * `index` what is staged, `head` what the last commit holds. `rev` counts
 * edits so each new version gets its own identity.
 */
type FileState = { work: number; index: number; head: number; rev: number };
type Commit = {
  n: number;
  hash: string;
  message: string;
  files: { name: FileName; v: number }[];
};
type Line = { cmd?: string; out?: string; tone?: 'ok' | 'warn' };
type State = {
  files: Record<FileName, FileState>;
  commits: Commit[];
  lines: Line[];
};

const clean: FileState = { work: 0, index: 0, head: 0, rev: 0 };

const START: State = {
  files: {
    'checkout.js': clean,
    'menu.json': clean,
    'README.md': clean,
  },
  commits: [
    {
      n: 0,
      hash: fakeHash(0, 3),
      message: 'Start Tiffin',
      files: FILES.map((name) => ({ name, v: 0 })),
    },
  ],
  lines: [],
};

const modified = (f: FileState) => f.work !== f.index;
const staged = (f: FileState) => f.index !== f.head;

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function messageFor(names: FileName[]) {
  return capital(names.map((n) => PHRASE[n]).join(', '));
}

function update(s: State, name: FileName, f: Partial<FileState>): State {
  return { ...s, files: { ...s.files, [name]: { ...s.files[name], ...f } } };
}

const MAX_COMMITS = 30;

function edit(s: State, name: FileName): State {
  const f = s.files[name];
  if (modified(f)) return s;
  return {
    ...update(s, name, { work: f.rev + 1, rev: f.rev + 1 }),
    lines: [
      {
        out: `# You change ${name} in your editor. Git notices; nothing is saved yet.`,
      },
    ],
  };
}

function add(s: State, name: FileName): State {
  const f = s.files[name];
  if (!modified(f)) return s;
  return {
    ...update(s, name, { index: f.work }),
    lines: [
      { cmd: `git add ${name}` },
      { out: `This version of ${name} is now staged for the next commit.` },
    ],
  };
}

function restore(s: State, name: FileName): State {
  const f = s.files[name];
  if (!modified(f)) return s;
  return {
    ...update(s, name, { work: f.index }),
    lines: [
      { cmd: `git restore ${name}` },
      {
        out: `Unstaged edits to ${name} are thrown away. There is no undo for this one.`,
        tone: 'warn',
      },
    ],
  };
}

function unstage(s: State, name: FileName): State {
  const f = s.files[name];
  if (!staged(f)) return s;
  return {
    ...update(s, name, { index: f.head }),
    lines: [
      { cmd: `git restore --staged ${name}` },
      {
        out: `${name} leaves the staging area. Your edits stay in the working tree. (Older guides say git reset ${name}.)`,
      },
    ],
  };
}

function commit(s: State): State {
  const names = FILES.filter((n) => staged(s.files[n]));
  if (!names.length || s.commits.length >= MAX_COMMITS) return s;
  const n = s.commits[s.commits.length - 1].n + 1;
  const message = messageFor(names);
  let next: State = {
    ...s,
    commits: [
      ...s.commits,
      {
        n,
        hash: fakeHash(n, 3),
        message,
        files: names.map((name) => ({ name, v: s.files[name].index })),
      },
    ],
  };
  for (const name of names) {
    next = update(next, name, { head: s.files[name].index });
  }
  const left = FILES.filter((x) => modified(s.files[x]));
  return {
    ...next,
    lines: [
      { cmd: `git commit -m "${message}"` },
      {
        out:
          `[main ${fakeHash(n, 3)}] ${names.length} file${names.length === 1 ? '' : 's'} changed.` +
          (left.length ? ` ${left.join(', ')} stayed behind.` : ''),
      },
    ],
  };
}

// The demo: two edits, only one of them committed, then the other.
const SCRIPT: ((s: State) => State)[] = [
  (s) => edit(s, 'checkout.js'),
  (s) => edit(s, 'menu.json'),
  (s) => add(s, 'checkout.js'),
  (s) => commit(s),
  (s) => edit(s, 'README.md'),
  (s) => restore(s, 'README.md'),
  (s) => add(s, 'menu.json'),
  (s) => commit(s),
];

/** The still frame: checkout.js staged, menu.json edited but left out. */
const STILL: State = {
  ...SCRIPT.slice(0, 3).reduce((s, step) => step(s), START),
  lines: [],
};

export function GitThreeAreas() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, setState] = useState<State>(STILL);
  const [touched, setTouched] = useState(false);
  const [note, setNote] = useState('');
  const autoplay = inView && !touched && !reduce;

  // The demo plays while on screen, from a clean start, and loops.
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
    }, 1500);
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
    setNote('Back to a clean working tree with one commit.');
  };

  const { files, commits } = state;
  const stagedNames = FILES.filter((n) => staged(files[n]));
  const leftOut = FILES.filter((n) => modified(files[n]));
  const recent = commits.slice(-3).reverse();
  const earlier = commits.length - recent.length;
  const full = commits.length >= MAX_COMMITS;

  const summary = stagedNames.length
    ? `Next commit takes ${stagedNames.join(' and ')}` +
      (leftOut.length
        ? `. Still only on your disk: ${leftOut.join(', ')}.`
        : '.')
    : leftOut.length
      ? `${leftOut.join(', ')} changed, but nothing is staged, so there is nothing to commit.`
      : 'Everything matches the last commit. Edit a file to begin.';

  return (
    <Frame
      icon={<SiGit aria-hidden className="h-4 w-4" style={{ color: GIT }} />}
      title="Three places a change can live"
      caption="Stage what belongs together. The rest can wait its turn."
    >
      <MotionConfig
        reducedMotion="user"
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      >
        <LayoutGroup id="git-three-areas">
          <div ref={ref} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {autoplay ? <AutoplayHint /> : <span />}
              <Control onClick={reset} label="Reset to a clean start">
                <RotateCcw aria-hidden className="h-3 w-3" />
                Reset
              </Control>
            </div>

            <div className="grid gap-3 md:grid-cols-[1.25fr_1fr_1fr]">
              {/* Working tree */}
              <Area
                icon={FolderOpen}
                title="Working tree"
                hint="The files on your disk"
              >
                <ul className="flex flex-col gap-2">
                  {FILES.map((name) => {
                    const f = files[name];
                    const mod = modified(f);
                    return (
                      <li
                        key={name}
                        className="flex flex-col gap-1.5 rounded-lg p-2 ring-1 ring-black/5 dark:ring-white/10"
                      >
                        <div className="flex min-h-[1.5rem] items-center justify-between gap-2">
                          {mod ? (
                            <Chip
                              id={`${name}@${f.work}`}
                              name={name}
                              tone="modified"
                            />
                          ) : (
                            <span className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                              <FileIcon name={name} />
                              {name}
                            </span>
                          )}
                          <span
                            className={cn(
                              'text-[11px]',
                              mod
                                ? 'text-[#8A6110] dark:text-[#EBC877]'
                                : 'text-zinc-600 dark:text-zinc-400'
                            )}
                          >
                            {mod ? 'modified' : 'unchanged'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <Mini
                            onClick={() => act((s) => edit(s, name))}
                            disabled={mod}
                            label={`Edit ${name}`}
                          >
                            <Pencil aria-hidden className="h-3 w-3" />
                            edit
                          </Mini>
                          <Mini
                            onClick={() => act((s) => add(s, name))}
                            disabled={!mod}
                            label={`git add ${name}`}
                          >
                            <Plus aria-hidden className="h-3 w-3" />
                            add
                          </Mini>
                          <Mini
                            onClick={() => act((s) => restore(s, name))}
                            disabled={!mod}
                            label={`git restore ${name}: discard unstaged edits`}
                          >
                            <Undo2 aria-hidden className="h-3 w-3" />
                            restore
                          </Mini>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Area>

              {/* Staging area */}
              <Area
                icon={Layers}
                title="Staging area"
                hint="The next snapshot, being packed"
              >
                <ul className="flex min-h-[2.5rem] flex-col gap-2">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {stagedNames.map((name) => (
                      <motion.li
                        key={`${name}@${files[name].index}`}
                        layout
                        className="flex items-center justify-between gap-2"
                      >
                        <Chip
                          id={`${name}@${files[name].index}`}
                          name={name}
                          tone="staged"
                        />
                        <Mini
                          onClick={() => act((s) => unstage(s, name))}
                          label={`git restore --staged ${name}: unstage`}
                        >
                          unstage
                        </Mini>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                  {!stagedNames.length && (
                    <li className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                      Empty. Run <span className="font-mono">add</span> on a file to
                      put it in the next commit.
                    </li>
                  )}
                </ul>
                <Control
                  onClick={() => act(commit)}
                  disabled={!stagedNames.length || full}
                  label="git commit: save the staged snapshot"
                  className="mt-auto self-start"
                >
                  <GitCommitHorizontal aria-hidden className="h-3.5 w-3.5" />
                  <span className="font-mono">commit</span>
                </Control>
              </Area>

              {/* Repository */}
              <Area
                icon={SiGit}
                title="Repository"
                hint="Snapshots, newest first"
              >
                <ol className="flex flex-col gap-2">
                  <AnimatePresence initial={false}>
                    {recent.map((c, i) => (
                      <motion.li
                        key={c.n}
                        layout
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col gap-1 rounded-lg p-2 ring-1 ring-black/5 dark:ring-white/10"
                      >
                        <span className="flex items-baseline gap-1.5 text-[11px]">
                          <span
                            className={cn(
                              'font-mono',
                              i === 0
                                ? 'text-[#B83A22] dark:text-[#F7967F]'
                                : 'text-zinc-600 dark:text-zinc-400'
                            )}
                          >
                            {c.hash}
                          </span>
                          <span className="min-w-0 truncate text-zinc-800 dark:text-zinc-200">
                            {c.message}
                          </span>
                        </span>
                        <span className="flex flex-wrap gap-1">
                          {c.n === 0 ? (
                            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                              all three files
                            </span>
                          ) : (
                            c.files.map((f) => (
                              <Chip
                                key={f.name}
                                id={`${f.name}@${f.v}`}
                                name={f.name}
                                tone="committed"
                              />
                            ))
                          )}
                        </span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                  {earlier > 0 && (
                    <li className="text-[11px] text-zinc-600 dark:text-zinc-400">
                      + {earlier} earlier commit{earlier === 1 ? '' : 's'}
                    </li>
                  )}
                </ol>
              </Area>
            </div>

            <CommandLine
              lines={state.lines}
              idle="Edit a file, then add and commit it. Each button runs one real command."
            />

            <p className="text-sm text-zinc-800 dark:text-zinc-200">
              {full
                ? 'That is a lot of commits. Reset to keep going.'
                : summary}
            </p>

            <p aria-live="polite" className="sr-only">
              {note}
            </p>
          </div>
        </LayoutGroup>
      </MotionConfig>
    </Frame>
  );
}

function Area({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="flex min-w-0 flex-col gap-2.5 rounded-xl bg-zinc-50/60 p-3 ring-1 ring-black/10 dark:bg-white/[0.02] dark:ring-white/10"
    >
      <header className="flex flex-col">
        <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
          <Icon aria-hidden className="h-3.5 w-3.5 text-zinc-500" />
          {title}
        </span>
        <Label>{hint}</Label>
      </header>
      {children}
    </section>
  );
}

function FileIcon({ name }: { name: FileName }) {
  const Icon = ICON[name];
  return <Icon aria-hidden className="h-3 w-3 shrink-0 text-zinc-500" />;
}

/** One version of one file. The same id in two areas makes it fly between them. */
function Chip({
  id,
  name,
  tone,
}: {
  id: string;
  name: FileName;
  tone: 'modified' | 'staged' | 'committed';
}) {
  return (
    <motion.span
      layoutId={id}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={cn(
        'inline-flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-0.5 font-mono text-[11px] ring-1 ring-inset',
        tone === 'modified' &&
          'bg-[#D49A1F]/15 text-[#7A560E] ring-[#D49A1F]/45 dark:text-[#F0D69A]',
        tone === 'staged' &&
          'bg-[#6FA55A]/15 text-[#3F6B2E] ring-[#6FA55A]/45 dark:text-[#CFE3BA]',
        tone === 'committed' &&
          'bg-white text-zinc-700 ring-black/10 dark:bg-white/5 dark:text-zinc-300 dark:ring-white/10'
      )}
    >
      <FileIcon name={name} />
      <span className="truncate">{name}</span>
    </motion.span>
  );
}

/** A compact control for per-file actions. */
function Mini({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] text-zinc-700 ring-1 ring-zinc-900/15 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-35 dark:text-zinc-300 dark:ring-white/15 dark:hover:bg-white/10"
    >
      {children}
    </button>
  );
}
