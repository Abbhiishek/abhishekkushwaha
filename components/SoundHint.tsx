'use client';

import { useSound } from '@/components/SoundProvider';
import { cn } from '@/utils/cn';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

const showAfterMs = 1400;
const hideAfterMs = 20000;

/** True while the "turn the sound on" note should be on screen. */
export function useSoundHint() {
  const { enabled } = useSound();
  const [phase, setPhase] = useState<'waiting' | 'shown' | 'done'>('waiting');

  useEffect(() => {
    const show = window.setTimeout(() => setPhase('shown'), showAfterMs);
    const hide = window.setTimeout(() => setPhase('done'), hideAfterMs);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  return phase === 'shown' && !enabled;
}

/**
 * A handwritten note with a pen arrow, in the style of the contact note on the
 * home page. Sound is off on load; clicking the note turns it on.
 * `side` is where the arrow points: left at the desktop dock's sound button,
 * down at the mobile dock.
 */
export default function SoundHint({
  visible,
  side,
  className,
}: {
  visible: boolean;
  side: 'left' | 'down';
  className?: string;
}) {
  const { toggleSound } = useSound();
  const reduceMotion = useReducedMotion();
  const pen = {
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    initial: reduceMotion ? false : { pathLength: 0 },
    animate: { pathLength: 1 },
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={toggleSound}
          data-cuelume-silent="true"
          aria-label="Turn sound on"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          className={cn(
            'pointer-events-auto flex cursor-pointer text-scene-moss outline-none focus-visible:underline dark:text-marker',
            side === 'left' ? 'items-start gap-1' : 'flex-col items-center',
            className
          )}
        >
          {side === 'left' && (
            <svg
              aria-hidden
              width="44"
              height="30"
              viewBox="0 0 44 30"
              fill="none"
              className="shrink-0"
            >
              <motion.path
                d="M42 24C30 27 14 23 4 8M4 8l1 7.4M4 8l7 2"
                {...pen}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </svg>
          )}

          <span
            className={cn(
              'relative -rotate-3 whitespace-nowrap font-hand text-[1.35rem] leading-[1.05]',
              side === 'left' ? 'mt-3 text-left' : 'text-center'
            )}
          >
            <motion.span
              className="block"
              initial={reduceMotion ? false : { clipPath: 'inset(0 100% 0 0)' }}
              animate={{ clipPath: 'inset(0 0% 0 0)' }}
              transition={{ delay: 0.35, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
              better with sound,
              <br />
              turn it on
            </motion.span>
            {/* pen underline under "turn it on" */}
            <svg
              aria-hidden
              viewBox="0 0 80 8"
              fill="none"
              preserveAspectRatio="none"
              className={cn(
                'absolute -bottom-1.5 h-2 w-[4.6rem]',
                side === 'left' ? 'left-0' : 'left-1/2 -translate-x-1/2'
              )}
            >
              <motion.path
                d="M2 5C14 1 24 7 38 4S64 2 78 5"
                {...pen}
                transition={{ delay: 0.95, duration: 0.35, ease: 'easeOut' }}
              />
            </svg>
          </span>

          {side === 'down' && (
            <svg
              aria-hidden
              width="26"
              height="24"
              viewBox="0 0 26 24"
              fill="none"
              className="mt-2"
            >
              <motion.path
                d="M6 2C5 10 9 17 20 21M20 21l-7.2-.6M20 21l-3.4-6"
                {...pen}
                transition={{ delay: 1.2, duration: 0.4, ease: 'easeOut' }}
              />
            </svg>
          )}
        </motion.button>
      )}
    </AnimatePresence>
  );
}
