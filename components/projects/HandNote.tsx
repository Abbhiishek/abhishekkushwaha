'use client';

import { RENDER_AT, useBuild } from '@/components/ui/blueprint';
import { cn } from '@/utils/cn';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * A handwritten aside with a pen arrow curling down-left towards what it
 * describes. Position it with `className` (it is absolutely placed); it draws
 * itself once the surrounding <BuildInView> plays, after the box at `start`.
 */
export function HandNote({
  text,
  start = 0,
  className,
}: {
  text: string;
  start?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const { play, pace } = useBuild();
  const on = reduceMotion || play;
  const at = start + (RENDER_AT + 0.2) * pace;

  return (
    <motion.div
      aria-hidden
      className={cn(
        'pointer-events-none absolute z-10 flex items-start text-marker-ink dark:text-marker',
        className
      )}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: on ? 1 : 0 }}
      transition={{ delay: at, duration: 0.2 }}
    >
      <svg width="34" height="40" viewBox="0 0 34 40" fill="none" className="mt-2 shrink-0">
        <motion.path
          d="M30 6C20 6 9 12 7 32M7 32l-3.6-6M7 32l5.2-4.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: on ? 1 : 0 }}
          transition={{ delay: at, duration: 0.4, ease: 'easeOut' }}
        />
      </svg>
      <motion.span
        className="-rotate-3 whitespace-nowrap font-hand text-[1.35rem] leading-none"
        initial={reduceMotion ? false : { clipPath: 'inset(0 100% 0 0)' }}
        animate={{ clipPath: on ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
        transition={{ delay: at + 0.3, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      >
        {text}
      </motion.span>
    </motion.div>
  );
}
