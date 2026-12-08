'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';

/**
 * Writes a heading in from left to right, like ink drawn across the page: a
 * soft-edged mask sweeps over the text once it scrolls into view. Used for
 * section headings, so they move differently from the hero's blueprint and
 * the quiet rise of body content.
 */
export function InkIn({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return <div className={className}>{children}</div>;

  // A gradient mask wider than the element; sliding it reveals the text with
  // a feathered leading edge instead of a hard wipe.
  const mask =
    'linear-gradient(90deg, #000 0%, #000 45%, transparent 55%, transparent 100%)';

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskSize: '220% 100%',
        maskSize: '220% 100%',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
      }}
      initial={{ WebkitMaskPosition: '100% 0', maskPosition: '100% 0' }}
      animate={
        inView
          ? { WebkitMaskPosition: '0% 0', maskPosition: '0% 0' }
          : { WebkitMaskPosition: '100% 0', maskPosition: '100% 0' }
      }
      transition={{ delay, duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
    >
      {children}
    </motion.div>
  );
}
