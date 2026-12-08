'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { cn } from '@/utils/cn';

// Shared parts for the Kubernetes 101 widgets: brand colours, the status
// palette, a segmented radio group and a ticker that only runs on screen.

/** Kubernetes brand blue, and darker / lighter shades for small text. */
export const K8S = '#326CE5';
export const K8S_INK = 'text-[#1F4FB8] dark:text-[#9DB9F5]';

/** Status colours shared by all three widgets. */
export const tone = {
  ok: {
    dot: 'bg-[#6FA55A]',
    text: 'text-[#3F6B2E] dark:text-[#BCD6A0]',
    ring: 'ring-[#6FA55A]/50',
    soft: 'bg-[#6FA55A]/10',
  },
  wait: {
    dot: 'bg-[#D49A1F]',
    text: 'text-[#8A6110] dark:text-[#EBC877]',
    ring: 'ring-[#D49A1F]/50',
    soft: 'bg-[#D49A1F]/10',
  },
  bad: {
    dot: 'bg-[#E8553D]',
    text: 'text-[#B93D25] dark:text-[#F4A898]',
    ring: 'ring-[#E8553D]/50',
    soft: 'bg-[#E8553D]/10',
  },
  new: {
    dot: 'bg-[#326CE5]',
    text: 'text-[#1F4FB8] dark:text-[#9DB9F5]',
    ring: 'ring-[#326CE5]/50',
    soft: 'bg-[#326CE5]/10',
  },
  off: {
    dot: 'bg-zinc-400 dark:bg-zinc-500',
    text: 'text-zinc-600 dark:text-zinc-400',
    ring: 'ring-zinc-400/40',
    soft: 'bg-zinc-100 dark:bg-white/5',
  },
} as const;

export type Tone = keyof typeof tone;

/** Runs `fn` every `ms` while `active`; nothing runs otherwise. */
export function useTicker(active: boolean, ms: number, fn: () => void) {
  const saved = useRef(fn);
  useEffect(() => {
    saved.current = fn;
  });
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => saved.current(), ms);
    return () => clearInterval(id);
  }, [active, ms]);
}

/** The small hint shown while a widget plays its own demo. */
export function DemoHint() {
  return (
    <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
      Playing by itself. Press any button to take over.
    </span>
  );
}

/** A segmented control with radio semantics and arrow-key movement. */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; disabled?: boolean }[];
  onChange: (v: T) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const delta =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    e.preventDefault();
    let n = i;
    for (let k = 0; k < options.length; k++) {
      n = (n + delta + options.length) % options.length;
      if (!options[n].disabled) break;
    }
    onChange(options[n].value);
    refs.current[n]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex w-fit shrink-0 rounded-full p-0.5 ring-1 ring-zinc-900/15 dark:ring-white/15"
    >
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={o.disabled}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'min-w-[2rem] rounded-full px-2.5 py-1 text-xs font-medium tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-35',
              on
                ? 'bg-zinc-900 text-white dark:bg-scene-cloud dark:text-zinc-900'
                : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/10'
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
