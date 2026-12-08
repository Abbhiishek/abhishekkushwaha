'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * A looping clock for product scenes. `t` runs from 0 to `duration` seconds,
 * then wraps and `cycle` counts up, so a scene can show a different example
 * each time round. It only ticks while the scene is on screen. With reduced
 * motion it stops at `still`, which should be a finished, readable frame.
 */
export function useLoop<T extends HTMLElement = HTMLDivElement>(
  duration: number,
  still: number
) {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { amount: 0.25 });
  const reduceMotion = useReducedMotion();
  const elapsed = useRef(0);
  const [clock, setClock] = useState({ t: 0, cycle: 0 });

  useEffect(() => {
    if (!inView || reduceMotion) return;
    let raf = 0;
    let last = performance.now();
    let shown = -1;
    const tick = (now: number) => {
      elapsed.current += Math.min(now - last, 100) / 1000; // no jump after a background tab
      last = now;
      // ~30 updates a second is plenty for these scenes
      const frame = Math.floor(elapsed.current * 30);
      if (frame !== shown) {
        shown = frame;
        setClock({
          t: elapsed.current % duration,
          cycle: Math.floor(elapsed.current / duration),
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduceMotion, duration]);

  return {
    ref,
    t: reduceMotion ? still : clock.t,
    cycle: reduceMotion ? 0 : clock.cycle,
  };
}

/** 0 before `from`, 1 after `to`, linear between. */
export function progress(t: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (t - from) / (to - from)));
}
