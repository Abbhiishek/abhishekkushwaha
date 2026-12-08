'use client';

import { cn } from '@/utils/cn';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import { FilePlus2, HardDrive, Lock, Play, Trash2 } from 'lucide-react';
import { useEffect, useReducer, useRef, useState } from 'react';
import { SiDocker } from 'react-icons/si';
import { Control, Frame, Label } from '../Frame';
import { AUTOPLAY_HINT, DOCKER, DOCKER_TEXT } from './docker';

// One read-only image, up to four containers. Each container writes into
// its own thin writable layer, which is thrown away when the container is
// removed. A volume lives outside every container, so what is written
// there survives.

const MAX = 4;
const NAMES = [
  'brave_turing',
  'calm_hopper',
  'eager_lovelace',
  'jolly_shannon',
  'keen_ritchie',
  'quiet_babbage',
  'sharp_noether',
  'tender_curie',
];
const IMAGE_LAYERS = [
  'node:24-slim',
  'package files',
  'node_modules',
  'app code',
];

const nameOf = (id: number) =>
  NAMES[id % NAMES.length] +
  (id >= NAMES.length ? `_${Math.floor(id / NAMES.length) + 1}` : '');

type Container = { id: number; name: string; volume: boolean; files: string[] };
type VolumeFile = { file: string; by: string };
type State = {
  containers: Container[];
  nextId: number;
  nextFile: number;
  volumeOn: boolean;
  volume: VolumeFile[];
  note: string;
};

type Action =
  | { type: 'run' }
  | { type: 'write'; id: number }
  | { type: 'remove'; id: number }
  | { type: 'volume' }
  | { type: 'reset' };

const initialState: State = {
  containers: [{ id: 0, name: nameOf(0), volume: false, files: [] }],
  nextId: 1,
  nextFile: 1,
  volumeOn: false,
  volume: [],
  note: 'One image, one container, nothing written yet.',
};

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'run': {
      if (s.containers.length >= MAX) return s;
      const c: Container = {
        id: s.nextId,
        name: nameOf(s.nextId),
        volume: s.volumeOn,
        files: [],
      };
      return {
        ...s,
        containers: [...s.containers, c],
        nextId: s.nextId + 1,
        note: `Started ${c.name} from tiffin:1.0 with an empty writable layer${c.volume ? ' and the volume at /data' : ''}.`,
      };
    }
    case 'write': {
      const c = s.containers.find((x) => x.id === a.id);
      if (!c) return s;
      const file = `order-${s.nextFile}.json`;
      if (c.volume) {
        return {
          ...s,
          nextFile: s.nextFile + 1,
          volume: [...s.volume, { file, by: c.name }],
          note: `${c.name} wrote /data/${file}. /data is the volume, so it went there.`,
        };
      }
      return {
        ...s,
        nextFile: s.nextFile + 1,
        containers: s.containers.map((x) =>
          x.id === a.id ? { ...x, files: [...x.files, file] } : x
        ),
        note: `${c.name} wrote /data/${file} into its own writable layer. No other container can see it.`,
      };
    }
    case 'remove': {
      const c = s.containers.find((x) => x.id === a.id);
      if (!c) return s;
      const lost = c.files.length;
      const kept = s.volume.filter((v) => v.by === c.name).length;
      return {
        ...s,
        containers: s.containers.filter((x) => x.id !== a.id),
        note:
          `Removed ${c.name}. Its writable layer went with it` +
          (lost ? `, and ${plural(lost, 'file')} with that` : '') +
          `. The image is unchanged.` +
          (kept
            ? ` The ${plural(kept, 'file')} it wrote to the volume stay.`
            : ''),
      };
    }
    case 'volume':
      return {
        ...s,
        volumeOn: !s.volumeOn,
        note: s.volumeOn
          ? 'New containers start without the volume.'
          : 'New containers will mount volume tiffin-data at /data. Running ones keep what they started with.',
      };
    case 'reset':
      return initialState;
  }
}

// The demo, as functions of the current state.
const SCRIPT: ((s: State) => Action | null)[] = [
  (s) => (s.containers[0] ? { type: 'write', id: s.containers[0].id } : null),
  () => ({ type: 'run' }),
  (s) => {
    const last = s.containers[s.containers.length - 1];
    return last ? { type: 'write', id: last.id } : null;
  },
  (s) => (s.containers[0] ? { type: 'remove', id: s.containers[0].id } : null),
  () => ({ type: 'volume' }),
  () => ({ type: 'run' }),
  (s) => {
    const last = s.containers[s.containers.length - 1];
    return last ? { type: 'write', id: last.id } : null;
  },
  (s) => {
    const last = s.containers[s.containers.length - 1];
    return last ? { type: 'remove', id: last.id } : null;
  },
  () => ({ type: 'reset' }),
];

export function DockerContainers() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, dispatch] = useReducer(reducer, initialState);
  const [interacted, setInteracted] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const scriptAt = useRef(0);

  useEffect(() => {
    if (!inView || reduce || interacted) return;
    const id = setInterval(() => {
      const step = SCRIPT[scriptAt.current % SCRIPT.length];
      scriptAt.current += 1;
      const action = step(stateRef.current);
      if (action) dispatch(action);
    }, 1600);
    return () => clearInterval(id);
  }, [inView, reduce, interacted]);

  // Apply a reader's action and announce the note it produces.
  const act = (action: Action) => {
    setInteracted(true);
    const next = reducer(stateRef.current, action);
    dispatch(action);
    setAnnouncement(next.note);
  };

  const full = state.containers.length >= MAX;

  return (
    <Frame
      icon={
        <SiDocker aria-hidden className="h-4 w-4" style={{ color: DOCKER }} />
      }
      title="One image, many containers"
      caption="The image never changes. Containers come and go, and so does anything they kept inside."
    >
      <div ref={rootRef} className="flex flex-col gap-4">
        {/* The image */}
        <section
          aria-label="Image tiffin:1.0, read-only"
          className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-3 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <SiDocker
              aria-hidden
              className="h-4 w-4"
              style={{ color: DOCKER }}
            />
            <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              Image <span className="font-mono">tiffin:1.0</span>
            </span>
            <span className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-400">
              <Lock aria-hidden className="h-3 w-3" />
              read-only
            </span>
            <span className="ml-auto font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
              sha256:4f1c9e… unchanged
            </span>
          </div>
          <ol className="grid grid-cols-2 gap-1 sm:grid-cols-4">
            {IMAGE_LAYERS.map((l) => (
              <li
                key={l}
                className="truncate rounded-md bg-white px-2 py-1 font-mono text-[10px] text-zinc-700 ring-1 ring-inset ring-black/10 dark:bg-white/5 dark:text-zinc-300 dark:ring-white/10"
              >
                {l}
              </li>
            ))}
          </ol>
        </section>

        {/* Controls */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <Label>docker run</Label>
            {!interacted && !reduce && (
              <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                {AUTOPLAY_HINT}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Control
              disabled={full}
              onClick={() => act({ type: 'run' })}
              label={
                full ? 'Run a container (four is the limit here)' : undefined
              }
            >
              <Play aria-hidden className="h-3.5 w-3.5" />
              Run a container
            </Control>
            <Control
              on={state.volumeOn}
              onClick={() => act({ type: 'volume' })}
            >
              <HardDrive aria-hidden className="h-3.5 w-3.5" />
              Mount a volume on new containers
            </Control>
          </div>
        </div>

        {/* Containers */}
        <ul className="grid gap-2 sm:grid-cols-2" aria-label="Containers">
          <AnimatePresence initial={false} mode="popLayout">
            {state.containers.map((c) => (
              <motion.li
                key={c.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
                }
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-2 rounded-xl p-3 ring-1 ring-black/10 dark:ring-white/10"
              >
                <ContainerCard
                  c={c}
                  onWrite={() => act({ type: 'write', id: c.id })}
                  onRemove={() => act({ type: 'remove', id: c.id })}
                />
              </motion.li>
            ))}
          </AnimatePresence>
          {state.containers.length === 0 && (
            <li className="rounded-xl border border-dashed border-zinc-300 p-3 text-xs text-zinc-600 dark:border-white/15 dark:text-zinc-400 sm:col-span-2">
              No containers running. The image is still there, ready for the
              next one.
            </li>
          )}
        </ul>

        {/* The volume */}
        <section
          aria-label="Volume tiffin-data"
          className={cn(
            'flex flex-col gap-2 rounded-xl p-3 ring-1 transition-colors',
            state.volumeOn || state.volume.length
              ? 'ring-[#2496ED]/40'
              : 'ring-black/5 dark:ring-white/10'
          )}
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <HardDrive aria-hidden className={cn('h-3.5 w-3.5', DOCKER_TEXT)} />
            <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              Volume <span className="font-mono">tiffin-data</span>
            </span>
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              outside every container
            </span>
          </div>
          {state.volume.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {state.volume.map((v) => (
                <li
                  key={v.file}
                  className="rounded-md bg-[#2496ED]/10 px-2 py-0.5 font-mono text-[10px] text-zinc-800 ring-1 ring-inset ring-[#2496ED]/30 dark:text-zinc-200"
                >
                  {v.file}{' '}
                  <span className="text-zinc-600 dark:text-zinc-400">
                    by {v.by}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              Empty. Mount it on a new container and write to /data.
            </span>
          )}
        </section>

        <p className="min-h-[2.5rem] text-sm text-zinc-700 dark:text-zinc-300">
          {state.note}
        </p>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </Frame>
  );
}

function ContainerCard({
  c,
  onWrite,
  onRemove,
}: {
  c: Container;
  onWrite: () => void;
  onRemove: () => void;
}) {
  const shown = c.files.slice(-3);
  const more = c.files.length - shown.length;
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span aria-hidden className="h-2 w-2 rounded-full bg-[#6FA55A]" />
        <span className="font-mono text-xs text-zinc-900 dark:text-zinc-100">
          {c.name}
        </span>
        <span className="text-[11px] text-zinc-600 dark:text-zinc-400">up</span>
        {c.volume && (
          <span className={cn('ml-auto font-mono text-[10px]', DOCKER_TEXT)}>
            /data → tiffin-data
          </span>
        )}
      </div>

      {/* Writable layer on top of the shared image layers */}
      <div className="flex flex-col gap-1">
        <div className="flex min-h-[2.25rem] flex-col justify-center gap-1 rounded-md border border-dashed border-zinc-400 px-2 py-1 dark:border-zinc-600">
          <span className="text-[10px] text-zinc-600 dark:text-zinc-400">
            Writable layer · {c.files.length * 2} kB
          </span>
          {c.files.length > 0 && (
            <span className="font-mono text-[10px] leading-snug text-zinc-800 dark:text-zinc-200">
              {more > 0 && `+${more} more, `}
              {shown.join(', ')}
            </span>
          )}
        </div>
        <div className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-600 dark:bg-white/5 dark:text-zinc-400">
          tiffin:1.0 layers, shared
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Control onClick={onWrite} label={`Write a file in ${c.name}`}>
          <FilePlus2 aria-hidden className="h-3.5 w-3.5" />
          Write a file
        </Control>
        <Control onClick={onRemove} label={`Remove ${c.name}`}>
          <Trash2 aria-hidden className="h-3.5 w-3.5" />
          Remove
        </Control>
      </div>
    </>
  );
}
