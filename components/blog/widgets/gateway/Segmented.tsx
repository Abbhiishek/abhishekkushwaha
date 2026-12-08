'use client';

import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/utils/cn';

/** A segmented control with radio semantics and arrow-key movement. */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  size = 'md',
  className,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
  className?: string;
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
    const n = (i + delta + options.length) % options.length;
    onChange(options[n].value);
    refs.current[n]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'inline-flex max-w-full shrink-0 flex-wrap rounded-full p-0.5 ring-1 ring-zinc-900/15 dark:ring-white/15',
        className
      )}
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
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'rounded-full font-medium transition-colors',
              size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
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

/** The "playing by itself" hint every widget shows during its demo. */
export function DemoHint({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
      Playing by itself. Press any button to take over.
    </p>
  );
}
