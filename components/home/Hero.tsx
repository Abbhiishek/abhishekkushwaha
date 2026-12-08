'use client';

import { profileImagePath } from '@/lib/site';
import { cn } from '@/utils/cn';
import { adlam_display } from '@/utils/font';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { IconType } from 'react-icons';
import {
  SiClaude,
  SiNextdotjs,
  SiOpenai,
  SiPostgresql,
  SiPython,
  SiTypescript,
} from 'react-icons/si';
import { VscAzure } from 'react-icons/vsc';
import {
  Blueprint,
  BuildReveal,
  INK,
  RENDER_AT,
} from '@/components/ui/blueprint';

// Each phrase carries the real tool most tied to that work.
const phrases: {
  what: string;
  tool: string;
  icon: IconType;
  /** The tool's own brand colour, used as its badge background. */
  color: string;
  quality: string;
}[] = [
  {
    what: 'voice agents',
    tool: 'OpenAI Realtime',
    icon: SiOpenai,
    color: '#0D0D0D',
    quality: 'feel instant',
  },
  {
    what: 'LLM evals',
    tool: 'Claude',
    icon: SiClaude,
    color: '#D97757',
    quality: 'catch regressions',
  },
  {
    what: 'search',
    tool: 'Azure AI Search',
    icon: VscAzure,
    color: '#0078D4',
    quality: 'finds what matters',
  },
  {
    what: 'AI products',
    tool: 'Next.js',
    icon: SiNextdotjs,
    color: '#0D0D0D',
    quality: 'stay reliable',
  },
];

// The second phrase follows the first, so the sentence changes in two beats.
const CYCLE_MS = 3400;
const SECOND_BEAT_MS = 650;
// After a click, let the reader keep their pick for a while.
const PAUSE_AFTER_CLICK_MS = 9000;

type Tile = { name: string; icon: IconType; bg: string; fg?: string };

// Listed from the portrait outwards: languages on one side, models on the
// other, the platform pieces at both ends.
const leftTiles: Tile[] = [
  { name: 'TypeScript', icon: SiTypescript, bg: '#3178C6' },
  { name: 'Python', icon: SiPython, bg: '#2F6A9E', fg: '#FFD43B' },
  { name: 'PostgreSQL', icon: SiPostgresql, bg: '#336791' },
];
const rightTiles: Tile[] = [
  { name: 'Claude', icon: SiClaude, bg: '#D97757' },
  { name: 'OpenAI', icon: SiOpenai, bg: '#111111' },
  { name: 'Azure', icon: VscAzure, bg: '#0078D4' },
];

function usePhraseCycle(reduceMotion: boolean | null) {
  const [whatIndex, setWhatIndex] = useState(0);
  // Always the partner of whatIndex, just one beat later, so pairs never drift.
  const [qualityIndex, setQualityIndex] = useState(0);
  const pausedUntil = useRef(0);

  useEffect(() => {
    if (qualityIndex === whatIndex) return;
    const id = window.setTimeout(
      () => setQualityIndex(whatIndex),
      reduceMotion ? 0 : SECOND_BEAT_MS
    );
    return () => window.clearTimeout(id);
  }, [whatIndex, qualityIndex, reduceMotion]);

  const advance = useCallback(
    () => setWhatIndex((i) => (i + 1) % phrases.length),
    []
  );

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      // Skip turns while the tab is hidden or the reader just picked a phrase.
      if (document.hidden || Date.now() < pausedUntil.current) return;
      advance();
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [advance, reduceMotion]);

  const onPick = useCallback(() => {
    pausedUntil.current = Date.now() + PAUSE_AFTER_CLICK_MS;
    advance();
  }, [advance]);

  return { whatIndex, qualityIndex, onPick };
}

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const { whatIndex, qualityIndex, onPick } = usePhraseCycle(reduceMotion);
  const what = phrases[whatIndex];
  const quality = phrases[qualityIndex];
  const WhatIcon = what.icon;

  return (
    <section className="flex min-h-[calc(100svh-5rem)] w-full max-w-4xl flex-col items-center justify-center gap-7 py-12 text-center">
      <ToolRow reduceMotion={reduceMotion} />

      <BuildReveal start={TEXT_START} radius={10}>
        <h1
          className={cn(
            'text-[clamp(1.55rem,7.2vw,4.25rem)] leading-[1.1] tracking-tight text-zinc-900 dark:text-white',
            adlam_display.className
          )}
        >
          <span className="sr-only">
            I build voice agents that feel instant, LLM evals that catch
            regressions, search that finds what matters, and AI products that
            stay reliable.
          </span>
          {/* Two fixed lines, so swapping a phrase never reflows the page. */}
          <span aria-hidden className="flex flex-col items-center gap-[0.32em]">
            <span className="whitespace-nowrap">
              I build{' '}
              <Marker
                id={`what-${whatIndex}`}
                reduceMotion={reduceMotion}
                onPick={onPick}
              >
                <span
                  title={what.tool}
                  className="mr-[0.3em] inline-grid h-[0.92em] w-[0.92em] shrink-0 place-items-center rounded-[0.26em] text-white shadow-sm"
                  style={{ backgroundColor: what.color }}
                >
                  <WhatIcon className="h-[0.56em] w-[0.56em]" />
                </span>
                {what.what}
              </Marker>
            </span>
            <span className="whitespace-nowrap">
              that{' '}
              <Marker
                id={`quality-${qualityIndex}`}
                reduceMotion={reduceMotion}
                onPick={onPick}
              >
                {quality.quality}
              </Marker>
              .
            </span>
          </span>
        </h1>
      </BuildReveal>

      <BuildReveal start={TEXT_START + 0.22} radius={6} className="max-w-md">
        <p className="mx-auto max-w-md text-lg leading-relaxed text-zinc-800 dark:text-zinc-200">
          I&apos;m Abhishek, an engineer who takes AI from a promising demo to
          something people rely on.
        </p>
      </BuildReveal>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <BuildReveal start={TEXT_START + 0.42} radius={999}>
          <Link
            href="/project"
            data-cuelume-hover="chime"
            className="group inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            See what I&apos;ve built
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </BuildReveal>
        <BuildReveal start={TEXT_START + 0.52} radius={999}>
          <a
            href="mailto:abhishekkushwaha1479@gmail.com"
            data-cuelume-hover="chime"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-zinc-900 ring-1 ring-zinc-900/25 transition-colors hover:ring-zinc-900 dark:text-white dark:ring-white/30 dark:hover:ring-white"
          >
            <Mail size={15} />
            Email me
          </a>
        </BuildReveal>
      </div>

      <BuildReveal start={TEXT_START + 0.7} radius={4}>
        <p className="text-sm text-zinc-800 dark:text-zinc-200">
          Based in Kolkata. Open to senior AI and product engineering roles.
        </p>
      </BuildReveal>
    </section>
  );
}

const swap: Transition = { duration: 0.22, ease: [0.22, 1, 0.36, 1] };

/** A marker pill: click to switch the phrase; the new words slide in. */
function Marker({
  id,
  reduceMotion,
  onPick,
  children,
}: {
  id: string;
  reduceMotion: boolean | null;
  onPick: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.span
      layout={!reduceMotion}
      transition={swap}
      onClick={onPick}
      whileHover={reduceMotion ? undefined : { rotate: 0, scale: 1.03 }}
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      data-cuelume-press="press"
      title="Click to switch"
      className="relative inline-flex -rotate-1 cursor-pointer select-none items-center whitespace-nowrap rounded-[0.35em] bg-marker/50 px-[0.3em] py-[0.04em] align-baseline leading-none text-marker-ink dark:bg-marker/15 dark:text-marker"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={id}
          initial={reduceMotion ? false : { opacity: 0, y: '0.4em' }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: '-0.4em' }}
          transition={swap}
          className="inline-flex items-center"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

/*
 * Intro timeline: the hero is "designed" in front of the reader. Each tool
 * gets a blueprint first (a dashed selection box, corner handles and its size),
 * its corners round off to the final radius, then the real tile renders and
 * settles into its tilt. It ripples out from the portrait; the portrait is
 * built last, then my photo appears and "me" points at it.
 */
const BUILD_START = 0.15;
const BUILD_STAGGER = 0.18; // per step away from the portrait
const PORTRAIT_START = BUILD_START + 2 * BUILD_STAGGER + 0.45;
// The copy below is built after the portrait, top to bottom.
const TEXT_START = PORTRAIT_START + 0.35;

function ToolRow({ reduceMotion }: { reduceMotion: boolean | null }) {
  return (
    <div className="flex items-center justify-center gap-2 pb-6 pt-12 sm:gap-3">
      {[...leftTiles].reverse().map((tile, i) => {
        const distance = leftTiles.length - i;
        return (
          <ToolTile
            key={tile.name}
            tile={tile}
            side={-1}
            distance={distance}
            reduceMotion={reduceMotion}
            className={distance === leftTiles.length ? 'hidden sm:block' : ''}
          />
        );
      })}
      <Portrait reduceMotion={reduceMotion} />
      {rightTiles.map((tile, i) => (
        <ToolTile
          key={tile.name}
          tile={tile}
          side={1}
          distance={i + 1}
          reduceMotion={reduceMotion}
          className={i === rightTiles.length - 1 ? 'hidden sm:block' : ''}
        />
      ))}
    </div>
  );
}

// Each step away from the portrait drops a little and tilts a little more,
// so the tiles fan out in an arc around me.
const arc = [
  { y: -6, rotate: 7 },
  { y: 6, rotate: 13 },
  { y: 22, rotate: 19 },
];

function ToolTile({
  tile,
  side,
  distance,
  reduceMotion,
  className,
}: {
  tile: Tile;
  side: -1 | 1;
  distance: number;
  reduceMotion: boolean | null;
  className?: string;
}) {
  const Icon = tile.icon;
  const pose = arc[distance - 1];
  const rest = { y: pose.y, rotate: side * pose.rotate };
  const start = BUILD_START + (distance - 1) * BUILD_STAGGER;
  const renderAt = start + RENDER_AT;

  return (
    // Built upright, then it settles into its tilt once rendered.
    <motion.span
      title={tile.name}
      className={cn('relative h-10 w-10 sm:h-11 sm:w-11', className)}
      initial={reduceMotion ? rest : { y: pose.y, rotate: 0 }}
      animate={rest}
      whileHover={reduceMotion ? undefined : { y: pose.y - 5, rotate: 0 }}
      transition={{
        type: 'spring',
        stiffness: 180,
        damping: 14,
        delay: renderAt + 0.1,
      }}
    >
      {!reduceMotion && (
        <Blueprint
          start={start}
          radius={12}
          size={
            <>
              <span className="sm:hidden">40 × 40</span>
              <span className="hidden sm:inline">44 × 44</span>
            </>
          }
        />
      )}
      <motion.span
        className="absolute inset-0 grid place-items-center rounded-[12px] shadow-sm"
        style={{ backgroundColor: tile.bg, color: tile.fg ?? '#fff' }}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: renderAt, duration: 0.25, ease: 'easeOut' }}
      >
        <Icon
          aria-label={tile.name}
          className="h-5 w-5 sm:h-[1.35rem] sm:w-[1.35rem]"
        />
      </motion.span>
    </motion.span>
  );
}

function Portrait({ reduceMotion }: { reduceMotion: boolean | null }) {
  const photoAt = PORTRAIT_START + RENDER_AT;
  const meAt = photoAt + 0.5;

  return (
    <div className="relative z-10 mx-3 sm:mx-5">
      {/* "me", up and to the right, with an arrow curving down onto the photo. */}
      <motion.span
        aria-hidden
        className="absolute -right-12 -top-12 font-hand text-[1.7rem] leading-none text-zinc-800 dark:text-zinc-100"
        initial={reduceMotion ? false : { opacity: 0, rotate: -12, y: -4 }}
        animate={{ opacity: 1, rotate: -8, y: 0 }}
        transition={{ delay: meAt, duration: 0.4 }}
      >
        me
      </motion.span>
      <motion.svg
        aria-hidden
        width="40"
        height="34"
        viewBox="0 0 40 34"
        fill="none"
        className="absolute -right-7 -top-8 text-zinc-800 dark:text-zinc-100"
        animate={reduceMotion ? undefined : { x: [0, -2, 0], y: [0, 2, 0] }}
        transition={{
          delay: meAt + 1,
          duration: 1.4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <motion.path
          d="M30 4C23 6 13 11 8 26M8 26l5.4-4.5M8 26l-1.2-6.9"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: meAt + 0.2, duration: 0.6, ease: 'easeInOut' }}
        />
      </motion.svg>

      <motion.div
        className="relative h-24 w-24 sm:h-28 sm:w-28"
        initial={reduceMotion ? { rotate: -3 } : { rotate: 0 }}
        animate={{ rotate: -3 }}
        transition={{
          type: 'spring',
          stiffness: 160,
          damping: 14,
          delay: photoAt + 0.15,
        }}
      >
        {!reduceMotion && (
          <Blueprint
            start={PORTRAIT_START}
            radius={22}
            radiusLabel="r 22"
            size={
              <>
                <span className="sm:hidden">96 × 96</span>
                <span className="hidden sm:inline">112 × 112</span>
              </>
            }
          />
        )}
        <motion.div
          className="absolute inset-0 overflow-hidden rounded-[22px] ring-4 ring-marker"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: photoAt, duration: 0.4, ease: 'easeOut' }}
        >
          <Image
            src={profileImagePath}
            alt="Portrait of Abhishek Kushwaha"
            fill
            priority
            sizes="112px"
            className="object-cover object-[center_30%]"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
