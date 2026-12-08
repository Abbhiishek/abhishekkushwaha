'use client';

import { cn } from '@/utils/cn';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { FileText, Play, RotateCcw, Server } from 'lucide-react';
import { useEffect, useReducer, useRef, useState } from 'react';
import { SiDocker } from 'react-icons/si';
import { Control, Frame, Label } from '../Frame';
import {
  AUTOPLAY_HINT,
  CACHED_CHIP,
  DOCKER,
  DOCKER_TEXT,
  WARN_CHIP,
} from './docker';

// "A container is just a process." Tiffin's server is an ordinary process
// on the host. Namespaces change what it can see; a cgroup caps what it can
// use, and the kernel kills it when it goes over the memory limit.

type Ns = 'pid' | 'net' | 'mnt' | 'uts';
const NS: { id: Ns; label: string; long: string }[] = [
  { id: 'pid', label: 'PID', long: 'PID namespace' },
  { id: 'net', label: 'Network', long: 'Network namespace' },
  { id: 'mnt', label: 'Mount', long: 'Mount namespace' },
  { id: 'uts', label: 'UTS', long: 'UTS namespace' },
];

type Proc = { pid: number; cmd: string; inner?: number };
const HOST_PROCS: Proc[] = [
  { pid: 1, cmd: 'systemd' },
  { pid: 402, cmd: 'journald' },
  { pid: 612, cmd: 'sshd' },
  { pid: 733, cmd: 'containerd' },
  { pid: 741, cmd: 'dockerd' },
  { pid: 48213, cmd: 'node server.js', inner: 1 },
  { pid: 48231, cmd: 'node pdf-worker.js', inner: 2 },
];

/** What the process sees for each namespace, shared with the host or its own. */
const VIEW: Record<Ns, { title: string; shared: string; own: string }> = {
  pid: {
    title: 'Processes',
    shared: 'Every process on the host: systemd, sshd, dockerd and the rest',
    own: 'Only its own: node server.js is PID 1, the worker is PID 2',
  },
  net: {
    title: 'Network',
    shared: "The host's interfaces, its IP address and every port in use",
    own: 'Its own eth0 at 172.17.0.2 and its own set of ports',
  },
  mnt: {
    title: 'Filesystem',
    shared: "/ is the host's disk: /home, /var/lib/docker, the host's /etc",
    own: "/ is the image: /app, /usr/local/bin/node, the image's /etc",
  },
  uts: {
    title: 'Hostname',
    shared: 'tiffin-prod-1, the same as the host',
    own: '3f9a1c2e7b4d, its own',
  },
};

const MEM_MIN = 320;
const MEM_MAX = 1024;
const SCALE = 1024;
/** Normal memory use, cycling. Always under the smallest limit. */
const PATTERN = [210, 228, 252, 240, 274, 296, 268, 236];
/** A big receipt: memory climbs, peaks, then falls back. */
const SPIKE = [360, 470, 560, 430];
const PEAK = Math.max(...SPIKE);

type State = {
  ns: Record<Ns, boolean>;
  limit: number;
  usage: number;
  phase: number;
  spike: number[];
  up: boolean;
  /** Bumped on each OOM kill, so it can be announced once. */
  kills: number;
};

type Action =
  | { type: 'ns'; id: Ns }
  | { type: 'limit'; value: number }
  | { type: 'tick' }
  | { type: 'render'; instant: boolean }
  | { type: 'restart' }
  | { type: 'reset' };

const noNs: Record<Ns, boolean> = {
  pid: false,
  net: false,
  mnt: false,
  uts: false,
};

const initialState: State = {
  ns: noNs,
  limit: 512,
  usage: PATTERN[0],
  phase: 0,
  spike: [],
  up: true,
  kills: 0,
};

const kill = (s: State, usage: number): State => ({
  ...s,
  usage,
  spike: [],
  up: false,
  kills: s.kills + 1,
});

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'ns':
      return { ...s, ns: { ...s.ns, [a.id]: !s.ns[a.id] } };
    case 'limit':
      return { ...s, limit: a.value };
    case 'tick': {
      if (!s.up) return s;
      if (s.spike.length) {
        const usage = s.spike[0];
        if (usage > s.limit) return kill(s, usage);
        return { ...s, usage, spike: s.spike.slice(1) };
      }
      const phase = s.phase + 1;
      return { ...s, phase, usage: PATTERN[phase % PATTERN.length] };
    }
    case 'render':
      if (!s.up || s.spike.length) return s;
      if (a.instant) return PEAK > s.limit ? kill(s, PEAK) : s;
      return { ...s, spike: SPIKE };
    case 'restart':
      return { ...s, up: true, usage: PATTERN[0], phase: 0, spike: [] };
    case 'reset':
      return { ...initialState, kills: s.kills };
  }
}

const SCRIPT: (Action | null)[] = [
  { type: 'ns', id: 'pid' },
  { type: 'ns', id: 'net' },
  { type: 'ns', id: 'mnt' },
  { type: 'ns', id: 'uts' },
  { type: 'limit', value: 448 },
  { type: 'render', instant: false },
  null,
  null,
  { type: 'restart' },
  { type: 'limit', value: 640 },
  { type: 'render', instant: false },
  null,
  null,
  { type: 'reset' },
];

export function DockerIsolation() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const [state, dispatch] = useReducer(reducer, initialState);
  const [interacted, setInteracted] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const scriptAt = useRef(0);
  const watchingRender = useRef(false);
  const lastKills = useRef(0);

  // Memory use moves while the widget is on screen.
  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => dispatch({ type: 'tick' }), 650);
    return () => clearInterval(id);
  }, [inView, reduce]);

  // Scripted demo until the reader takes over.
  useEffect(() => {
    if (!inView || reduce || interacted) return;
    const id = setInterval(() => {
      const action = SCRIPT[scriptAt.current % SCRIPT.length];
      scriptAt.current += 1;
      if (action) dispatch(action);
    }, 1500);
    return () => clearInterval(id);
  }, [inView, reduce, interacted]);

  // Announce how a reader's render ended: killed, or survived.
  useEffect(() => {
    if (state.kills !== lastKills.current) {
      lastKills.current = state.kills;
      if (watchingRender.current) {
        watchingRender.current = false;
        setAnnouncement(
          `Killed. The process needed ${state.usage} MB with a ${state.limit} MB limit. Exited with code 137, OOMKilled true.`
        );
      }
      return;
    }
    if (watchingRender.current && state.up && state.spike.length === 0) {
      watchingRender.current = false;
      setAnnouncement(
        `The receipt rendered. Memory peaked at ${PEAK} MB, under the ${state.limit} MB limit.`
      );
    }
  }, [state.kills, state.up, state.spike.length, state.usage, state.limit]);

  const take = () => setInteracted(true);

  const toggleNs = (id: Ns) => {
    take();
    const on = !state.ns[id];
    dispatch({ type: 'ns', id });
    const n = NS.find((x) => x.id === id)!;
    setAnnouncement(
      `${n.long} ${on ? 'on' : 'off'}. ${VIEW[id].title}: ${on ? VIEW[id].own : VIEW[id].shared}.`
    );
  };

  const setLimit = (value: number) => {
    take();
    dispatch({ type: 'limit', value });
  };

  const render = () => {
    take();
    if (reduce && PEAK <= state.limit) {
      // Nothing changes on screen, so say what happened.
      setAnnouncement(
        `The receipt rendered. Memory peaked at ${PEAK} MB, under the ${state.limit} MB limit.`
      );
      return;
    }
    watchingRender.current = true;
    dispatch({ type: 'render', instant: reduce });
  };

  const restart = () => {
    take();
    dispatch({ type: 'restart' });
    setAnnouncement('Started again. Memory back to normal.');
  };

  const isolated = NS.filter((n) => state.ns[n.id]).length;
  const nearLimit = state.up && state.usage > state.limit * 0.8;
  const rendering = state.spike.length > 0;
  const motionOk = !reduce;

  return (
    <Frame
      icon={
        <SiDocker aria-hidden className="h-4 w-4" style={{ color: DOCKER }} />
      }
      title="A container is just a process"
      caption="Namespaces decide what it sees. Cgroups decide how much it gets."
    >
      <div ref={rootRef} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <Label>Namespaces</Label>
            {!interacted && !reduce && (
              <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                {AUTOPLAY_HINT}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {NS.map((n) => (
              <Control
                key={n.id}
                on={state.ns[n.id]}
                onClick={() => toggleNs(n.id)}
                label={`${n.long}`}
              >
                {n.label}
              </Control>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
          {/* The host's process list */}
          <section
            aria-label="Host process list"
            className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-3 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10"
          >
            <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
              <Server aria-hidden className="h-3.5 w-3.5 text-zinc-500" />
              Host <span className="font-mono">tiffin-prod-1</span>
            </span>
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              What <span className="font-mono">ps</span> shows on the host
            </span>
            <ul className="flex flex-col gap-0.5 font-mono text-[11px]">
              {HOST_PROCS.map((p) => {
                const inside = p.inner !== undefined;
                return (
                  <li
                    key={p.pid}
                    className={cn(
                      'flex items-center gap-2 rounded-md px-1.5 py-0.5',
                      inside &&
                        'bg-[#2496ED]/10 ring-1 ring-inset ring-[#2496ED]/30',
                      inside && !state.up && 'opacity-60'
                    )}
                  >
                    <span className="w-10 shrink-0 text-right tabular-nums text-zinc-600 dark:text-zinc-400">
                      {p.pid}
                    </span>
                    <span className="min-w-0 truncate text-zinc-800 dark:text-zinc-200">
                      {p.cmd}
                    </span>
                    {inside && (
                      <span
                        className={cn(
                          'ml-auto shrink-0 font-sans text-[10px]',
                          DOCKER_TEXT
                        )}
                      >
                        {!state.up
                          ? 'exited'
                          : state.ns.pid
                            ? `PID ${p.inner} inside`
                            : 'container'}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* The view from inside */}
          <section
            aria-label="What the container's process can see"
            className="flex flex-col gap-2 rounded-xl p-3 ring-1 ring-[#2496ED]/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                What <span className="font-mono">node server.js</span> can see
              </span>
              <span className="text-[11px] tabular-nums text-zinc-600 dark:text-zinc-400">
                {isolated} of 4 isolated
              </span>
            </div>
            <dl className="flex flex-col gap-1.5">
              {NS.map((n) => {
                const own = state.ns[n.id];
                return (
                  <div
                    key={n.id}
                    className="flex flex-col gap-0.5 rounded-lg px-2 py-1.5 ring-1 ring-inset ring-black/5 dark:ring-white/10"
                  >
                    <dt className="flex items-center justify-between gap-2 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                      {VIEW[n.id].title}
                      <span
                        className={cn(
                          'rounded px-1 text-[10px] font-normal ring-1 ring-inset',
                          own
                            ? CACHED_CHIP
                            : 'text-zinc-600 ring-zinc-900/15 dark:text-zinc-400 dark:ring-white/15'
                        )}
                      >
                        {own ? 'its own' : "the host's"}
                      </span>
                    </dt>
                    <motion.dd
                      key={`${n.id}-${own}`}
                      initial={motionOk ? { opacity: 0, y: 2 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        'text-[11px] leading-snug',
                        own
                          ? 'text-zinc-800 dark:text-zinc-200'
                          : 'text-zinc-600 dark:text-zinc-400'
                      )}
                    >
                      {own ? VIEW[n.id].own : VIEW[n.id].shared}
                    </motion.dd>
                  </div>
                );
              })}
            </dl>
          </section>
        </div>

        {/* The cgroup */}
        <section
          aria-label="Memory limit"
          className="flex flex-col gap-3 rounded-xl p-3 ring-1 ring-black/5 dark:ring-white/10"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <label
              htmlFor="docker-mem-limit"
              className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Memory limit{' '}
              <span className="font-mono text-zinc-600 dark:text-zinc-400">
                --memory={state.limit}m
              </span>
            </label>
            <span className="text-[11px] tabular-nums text-zinc-600 dark:text-zinc-400">
              {MEM_MIN} to {MEM_MAX} MB
            </span>
          </div>
          <input
            id="docker-mem-limit"
            type="range"
            min={MEM_MIN}
            max={MEM_MAX}
            step={32}
            value={state.limit}
            aria-valuetext={`${state.limit} megabytes`}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="w-full accent-[#2496ED]"
          />

          {/* Usage against the limit, on a fixed 0 to 1 GB scale */}
          <div className="flex flex-col gap-1.5">
            <div
              role="img"
              aria-label={`Memory use ${state.usage} MB of a ${state.limit} MB limit`}
              className="relative h-4 rounded-full bg-zinc-100 ring-1 ring-inset ring-black/5 dark:bg-white/5 dark:ring-white/10"
            >
              <motion.span
                className={cn(
                  'absolute inset-y-0 left-0 rounded-full',
                  !state.up
                    ? 'bg-[#E8553D]'
                    : nearLimit
                      ? 'bg-[#D49A1F]'
                      : 'bg-[#2496ED]'
                )}
                initial={false}
                animate={{
                  width: `${(Math.min(state.usage, SCALE) / SCALE) * 100}%`,
                }}
                transition={reduce ? { duration: 0 } : { duration: 0.4 }}
              />
              <span
                aria-hidden
                className="absolute -inset-y-1 w-0.5 rounded-full bg-zinc-900 dark:bg-zinc-100"
                style={{ left: `${(state.limit / SCALE) * 100}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-zinc-600 dark:text-zinc-400">
              <span className="tabular-nums">
                Using{' '}
                <span className="font-mono text-zinc-900 dark:text-zinc-100">
                  {state.usage} MB
                </span>
                {rendering && ' · rendering a big receipt…'}
              </span>
              <span>The dark line is the limit</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {state.up ? (
              <Control onClick={render} disabled={rendering}>
                <FileText aria-hidden className="h-3.5 w-3.5" />
                Render a big PDF
              </Control>
            ) : (
              <Control onClick={restart}>
                <Play aria-hidden className="h-3.5 w-3.5" />
                Start it again
              </Control>
            )}
            <Control
              onClick={() => {
                take();
                dispatch({ type: 'reset' });
                setAnnouncement('Reset: no namespaces, 512 MB limit.');
              }}
            >
              <RotateCcw aria-hidden className="h-3.5 w-3.5" />
              Reset
            </Control>
            {!state.up && (
              <span
                className={cn(
                  'rounded px-1.5 py-0.5 text-[11px] ring-1 ring-inset',
                  WARN_CHIP
                )}
              >
                OOM killed · exit 137
              </span>
            )}
          </div>

          <p className="text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            A big receipt needs about {PEAK} MB. Over the limit, the kernel
            kills the process. A CPU limit works differently: the process is
            slowed down, not killed.
          </p>
        </section>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </Frame>
  );
}
