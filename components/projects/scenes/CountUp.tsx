'use client';

import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/** A number that counts up from `from` once it scrolls into view. */
export function CountUp({
  to,
  from = 0,
  suffix = '',
  duration = 1.2,
  delay = 0,
}: {
  to: number;
  from?: number;
  suffix?: string;
  duration?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(from);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const controls = animate(from, to, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduceMotion, from, to, duration, delay]);

  return (
    <span ref={ref} className="tabular-nums">
      {reduceMotion ? to : value}
      {suffix}
    </span>
  );
}
