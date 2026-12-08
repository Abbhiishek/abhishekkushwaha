'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * Steps a product scene through its beats once it scrolls into view.
 * `beats` are the delays (seconds, from entering view) at which each step
 * starts. With reduced motion the scene jumps straight to its last step,
 * which is always the finished result.
 */
export function useScene<T extends HTMLElement = HTMLDivElement>(
  beats: number[],
  { once = true, amount = 0.4 }: { once?: boolean; amount?: number } = {}
) {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once, amount });
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const timers = beats.map((at, i) =>
      window.setTimeout(() => setStep(i + 1), at * 1000)
    );
    return () => timers.forEach(window.clearTimeout);
    // beats are constant per scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduceMotion]);

  return { ref, step: reduceMotion ? beats.length : step, reduceMotion };
}
