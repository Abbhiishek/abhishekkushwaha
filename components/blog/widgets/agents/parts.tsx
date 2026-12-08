'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/utils/cn';

// Small pieces shared by the "Ask Tiffin" widgets: the colours that carry
// meaning, the autoplay hint, and a small meter.

/** Colours that mean something. Everything else stays grey. */
export const tone = {
  ok: {
    dot: 'bg-[#6FA55A]',
    text: 'text-[#3F6B2E] dark:text-[#BCD6A0]',
    chip: 'bg-[#6FA55A]/15 text-[#3F6B2E] ring-[#6FA55A]/40 dark:text-[#BCD6A0]',
    ring: 'ring-[#6FA55A]/60',
    hex: '#6FA55A',
  },
  info: {
    dot: 'bg-[#3B82C4]',
    text: 'text-[#1F5A91] dark:text-[#9CC7EE]',
    chip: 'bg-[#3B82C4]/15 text-[#1F5A91] ring-[#3B82C4]/40 dark:text-[#9CC7EE]',
    ring: 'ring-[#3B82C4]/60',
    hex: '#3B82C4',
  },
  warn: {
    dot: 'bg-[#D49A1F]',
    text: 'text-[#8A6110] dark:text-[#EBC877]',
    chip: 'bg-[#D49A1F]/15 text-[#8A6110] ring-[#D49A1F]/40 dark:text-[#EBC877]',
    ring: 'ring-[#D49A1F]/60',
    hex: '#D49A1F',
  },
  bad: {
    dot: 'bg-[#E8553D]',
    text: 'text-[#B93D25] dark:text-[#F4A898]',
    chip: 'bg-[#E8553D]/15 text-[#B93D25] ring-[#E8553D]/40 dark:text-[#F4A898]',
    ring: 'ring-[#E8553D]/60',
    hex: '#E8553D',
  },
} as const;

export type Tone = keyof typeof tone;

/** "Playing by itself" line, shown until the reader takes over. */
export function AutoplayHint({ show }: { show: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.p
          key="hint"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="text-center text-[11px] text-zinc-600 dark:text-zinc-400"
        >
          Playing by itself. Press any button to take over.
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** A thin horizontal meter with a label and a value. */
export function Meter({
  label,
  value,
  max,
  display,
  danger,
  reduce,
}: {
  label: string;
  value: number;
  max: number;
  display: string;
  danger?: boolean;
  reduce: boolean;
}) {
  const pct = Math.max(0, Math.min(1, value / max)) * 100;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
          {label}
        </span>
        <span
          className={cn(
            'font-mono text-[11px] tabular-nums',
            danger ? tone.bad.text : 'text-zinc-700 dark:text-zinc-300'
          )}
        >
          {display}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(value, max)}
        aria-valuetext={display}
        className="h-1.5 overflow-hidden rounded-full bg-zinc-900/[0.07] dark:bg-white/10"
      >
        <motion.div
          className={cn(
            'h-full rounded-full',
            danger ? tone.bad.dot : 'bg-zinc-700 dark:bg-zinc-300'
          )}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={reduce ? { duration: 0 } : { duration: 0.35 }}
        />
      </div>
    </div>
  );
}
