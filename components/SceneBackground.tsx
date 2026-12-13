'use client';

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * The painted countryside behind every page.
 *
 * Two copies of the painting are stacked: a sharp one, and one smeared with a
 * static vertical motion blur (SVG filter, painted once). Scrolling only
 * cross-fades and drifts them (opacity + transform), so the effect stays on
 * the compositor instead of re-blurring every frame.
 */
const scenes = {
  day: '/scenes/meadow-day.webp',
  // The writing pages get their own morning valley.
  morning: '/scenes/valley-morning.webp',
  dusk: '/scenes/meadow-dusk.webp',
};

export function SceneBackground() {
  const reduceMotion = useReducedMotion();
  const path = usePathname();
  const light = path.startsWith('/blog') ? scenes.morning : scenes.day;
  const dark = scenes.dusk;
  const { scrollY } = useScroll();

  // Sharp at the top of the page, softly streaked one screen down. Capped below
  // full strength so the painting stays recognisable behind the content.
  const blurOpacity = useTransform(scrollY, [40, 700], [0, 0.6]);
  // The scene drifts up slower than the page: a gentle parallax.
  const drift = useTransform(scrollY, [0, 3000], [0, reduceMotion ? 0 : -90]);
  // There are no content panels: once the reader is past the hero, a haze over
  // the painting is what keeps body text readable on top of it.
  const washOpacity = useTransform(scrollY, [120, 760], [0, 1]);
  // Text halos (.scene-halo) cover the gap before the haze arrives, then leave.
  const setHalo = (wash: number) =>
    document.documentElement.style.setProperty('--scene-halo', String(1 - wash));
  useMotionValueEvent(washOpacity, 'change', setHalo);
  // A reload can start part-way down the page, before any scroll event.
  useEffect(() => setHalo(washOpacity.get()), [washOpacity]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <svg className="absolute h-0 w-0" focusable="false">
        <filter id="scene-motion-blur" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="1.5 8" edgeMode="duplicate" />
        </filter>
      </svg>

      <motion.div className="absolute inset-x-0 top-0 h-[calc(100%+96px)]" style={{ y: drift }}>
        <SceneLayer src={light} className="dark:hidden" />
        <SceneLayer src={dark} className="hidden dark:block" />

        <motion.div className="absolute inset-0" style={{ opacity: blurOpacity }}>
          <SceneLayer src={light} className="dark:hidden" blurred />
          <SceneLayer src={dark} className="hidden dark:block" blurred />
        </motion.div>
      </motion.div>

      {/* Morning fog over the sky: the hero copy reads on it, the meadow stays clear below. */}
      <div className="absolute inset-x-0 top-0 h-[92vh] sm:h-[78vh] bg-gradient-to-b from-scene-cloud/[0.8] via-scene-cloud/[0.6] to-transparent dark:from-scene-dusk/[0.78] dark:via-scene-dusk/[0.55]" />
      {/* A feathered halo behind the centred hero copy; fades out before the cottage. */}
      <div className="absolute inset-x-0 top-0 h-screen bg-[radial-gradient(ellipse_36%_30%_at_50%_58%,rgb(251_248_239/0.78),transparent)] dark:bg-[radial-gradient(ellipse_36%_30%_at_50%_58%,rgb(20_34_26/0.7),transparent)]" />

      <motion.div
        className="absolute inset-0 bg-scene-cloud/[0.74] dark:bg-scene-dusk/[0.7]"
        style={{ opacity: washOpacity }}
      />
    </div>
  );
}

function SceneLayer({
  src,
  className = '',
  blurred = false,
}: {
  src: string;
  className?: string;
  blurred?: boolean;
}) {
  return (
    <div
      className={`absolute inset-0 bg-cover bg-[center_40%] ${className}`}
      style={{
        backgroundImage: `url(${src})`,
        filter: blurred ? 'url(#scene-motion-blur)' : undefined,
      }}
    />
  );
}
