'use client';

import { cn } from '@/utils/cn';
import { useRef, type KeyboardEvent } from 'react';
import { SiGit } from 'react-icons/si';

// Shared bits for the Git 101 widgets: the brand colour, a deterministic
// fake hash, the command line every widget prints, and a segmented control.

/** Git brand orange, and a darker shade for small text on light surfaces. */
export const GIT = '#F05032';
export const GIT_INK = '#B83A22';

/** Lane colours: main is quiet ink, the fix-coupon branch is blue. */
export const FEATURE = '#3B82C4';

/**
 * A stable, hash-looking string for commit number `n`. Pure arithmetic, so
 * the server and the browser always agree. Real hashes come from content.
 */
export function fakeHash(n: number, salt = 0, len = 7) {
  let x = Math.imul(n + 1 + salt * 977, 0x9e3779b1) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return (x >>> 0).toString(16).padStart(8, '0').slice(0, len);
}

/** The last command a widget ran, printed like a terminal line. */
export function CommandLine({
  lines,
  idle,
}: {
  lines: { cmd?: string; out?: string; tone?: 'ok' | 'warn' }[];
  idle: string;
}) {
  return (
    <div className="flex min-h-[2.75rem] items-start gap-2.5 rounded-xl bg-zinc-50 px-3 py-2.5 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10">
      <SiGit
        aria-hidden
        className="mt-0.5 h-3.5 w-3.5 shrink-0"
        style={{ color: GIT }}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 font-mono text-[11px] leading-relaxed">
        {lines.length === 0 && (
          <span className="text-zinc-600 dark:text-zinc-400">{idle}</span>
        )}
        {lines.map((l, i) =>
          l.cmd ? (
            <span
              key={i}
              className="break-words text-zinc-900 dark:text-zinc-100"
            >
              <span aria-hidden className="select-none text-zinc-500">
                ${' '}
              </span>
              {l.cmd}
            </span>
          ) : (
            <span
              key={i}
              className={cn(
                'break-words',
                l.tone === 'warn'
                  ? 'text-[#B93D25] dark:text-[#F4A898]'
                  : 'text-zinc-600 dark:text-zinc-400'
              )}
            >
              {l.out}
            </span>
          )
        )}
      </div>
    </div>
  );
}

/** A segmented control with radio semantics and arrow-key movement. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: React.ReactNode; disabled?: boolean }[];
  onChange: (v: T) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options
    .map((o, i) => (o.disabled ? -1 : i))
    .filter((i) => i >= 0);

  const onKey = (e: KeyboardEvent, i: number) => {
    const delta =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta || enabled.length < 2) return;
    e.preventDefault();
    const at = Math.max(0, enabled.indexOf(i));
    const n = enabled[(at + delta + enabled.length) % enabled.length];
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
            key={o.value}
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
              'rounded-full px-3 py-1.5 font-mono text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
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

/** The small "playing by itself" hint every widget shows during its demo. */
export function AutoplayHint() {
  return (
    <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
      Playing by itself. Press any button to take over.
    </span>
  );
}
