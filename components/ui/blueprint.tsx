'use client';

import { cn } from '@/utils/cn';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { createContext, useContext, useEffect, useRef, useState } from 'react';

/*
 * The "designed by code" construction pass: a dashed selection box with corner
 * handles and its measured size, corners rounding to the final radius, then
 * the real content renders in place. The hero plays it on load; the other home
 * sections play a quicker version as they scroll into view.
 */

export const BOX_IN = 0.25;
export const ROUND_AT = 0.35; // after a box starts
export const ROUND_FOR = 0.3;
export const RENDER_AT = 0.75; // after a box starts

export const INK = 'text-[#2563EB] dark:text-[#8AB4FF]';

/**
 * Shared by everything inside a <BuildInView>: whether to play, how fast, and
 * whether to draw blueprints at all. `quiet` sections skip the construction
 * pass and just rise into place, so the blueprint stays a hero-only moment.
 */
const BuildContext = createContext<{
  play: boolean;
  pace: number;
  quiet: boolean;
}>({
  play: true,
  pace: 1,
  quiet: false,
});

/**
 * Holds its blueprints until the block scrolls into view, then plays them once.
 * `pace` scales every duration (below 1 is faster).
 */
export function BuildInView({
  pace = 0.6,
  quiet = false,
  className,
  children,
}: {
  pace?: number;
  /** Skip the blueprints: content rises softly into place instead. */
  quiet?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: quiet ? 0.2 : 0.35 });
  return (
    <BuildContext.Provider value={{ play: inView, pace, quiet }}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </BuildContext.Provider>
  );
}

/** Whether the surrounding <BuildInView> has started, and its pace. */
export function useBuild() {
  return useContext(BuildContext);
}

export function Blueprint({
  start,
  radius,
  size,
  radiusLabel,
}: {
  start: number;
  radius: number;
  size: React.ReactNode;
  radiusLabel?: string;
}) {
  const { pace } = useContext(BuildContext);
  const t = (s: number) => s * pace;
  const fadeAt = start + t(RENDER_AT + 0.2);
  return (
    <motion.span
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 z-20', INK)}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{
        delay: start,
        duration: fadeAt + t(0.3) - start,
        times: [0, 0.12, 0.8, 1],
      }}
    >
      {/* selection box: square corners first, then rounded to the final radius */}
      <motion.span
        className="absolute inset-0 border border-dashed border-current"
        initial={{ borderRadius: 2, scale: 0.7 }}
        animate={{ borderRadius: radius, scale: 1 }}
        transition={{
          scale: { delay: start, duration: t(BOX_IN), ease: 'easeOut' },
          borderRadius: {
            delay: start + t(ROUND_AT),
            duration: t(ROUND_FOR),
            ease: 'easeInOut',
          },
        }}
      />
      {/* radius arc on the top-left corner, drawn while the corners round */}
      {radius <= 40 && (
        <svg
          className="absolute left-0 top-0 overflow-visible"
          width={radius}
          height={radius}
          viewBox={`0 0 ${radius} ${radius}`}
          fill="none"
        >
          <motion.path
            d={`M0 ${radius}A${radius} ${radius} 0 0 1 ${radius} 0`}
            stroke="currentColor"
            strokeWidth="1.5"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: start + t(ROUND_AT), duration: t(ROUND_FOR) }}
          />
        </svg>
      )}
      {/* handles */}
      {[
        '-left-[3px] -top-[3px]',
        '-right-[3px] -top-[3px]',
        '-left-[3px] -bottom-[3px]',
        '-right-[3px] -bottom-[3px]',
      ].map((pos) => (
        <motion.span
          key={pos}
          className={cn(
            'absolute h-[6px] w-[6px] border border-current bg-white',
            pos
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: start + t(0.1), duration: t(0.18) }}
        />
      ))}
      {/* size label under the box */}
      {size && (
        <motion.span
          className="absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-[#2563EB] px-1 py-px font-mono text-[9px] leading-none text-white dark:bg-[#8AB4FF] dark:text-zinc-900"
          initial={{ opacity: 0, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: start + t(0.15), duration: t(0.2) }}
        >
          {size}
        </motion.span>
      )}
      {radiusLabel && (
        <motion.span
          className="absolute -left-1 -top-1 -translate-x-full -translate-y-full whitespace-nowrap rounded-[4px] bg-[#2563EB] px-1 py-px font-mono text-[9px] leading-none text-white dark:bg-[#8AB4FF] dark:text-zinc-900"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: start + t(ROUND_AT), duration: t(0.2) }}
        >
          {radiusLabel}
        </motion.span>
      )}
    </motion.span>
  );
}

/**
 * Wraps a block in the construction pass: a selection box sized to the element
 * (with its measured size), then the real content renders in place. Inside a
 * <BuildInView> it waits for the block to scroll into view.
 */
export function BuildReveal({
  start,
  radius,
  className,
  children,
}: {
  start: number;
  radius: number;
  className?: string;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const { play, pace, quiet } = useContext(BuildContext);
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState('');

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion || quiet) return;
    const observer = new ResizeObserver(() =>
      setSize(`${Math.round(el.offsetWidth)} × ${Math.round(el.offsetHeight)}`)
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduceMotion, quiet]);

  if (reduceMotion) return <div className={className}>{children}</div>;

  // Quiet sections: a small rise and fade, staggered by `start`.
  if (quiet)
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 10 }}
        animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{
          delay: start * 0.6,
          duration: 0.5,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    );

  return (
    <div ref={ref} className={cn('relative', className)}>
      {play && <Blueprint start={start} radius={radius} size={size} />}
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
        transition={{
          delay: start + RENDER_AT * pace,
          duration: 0.3 * pace,
          ease: 'easeOut',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
