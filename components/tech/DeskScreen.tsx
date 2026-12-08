'use client';

import type { App } from '@/lib/tech';
import { cn } from '@/utils/cn';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useId } from 'react';
import { SCREEN } from './desk-art';

/*
 * The BenQ's screen: a calm desktop with an editor, a terminal and a dock of
 * the daily apps. Everything is sized in cqw (container width), so the screen
 * scales with the monitor at every size.
 */

// Dock geometry in cqw. Keep in step with the literal classes below.
const TILE = 7;
const GAP = 1;
const PAD = 0.9;

const CODE: { indent: number; width: number; tone: string }[] = [
  { indent: 0, width: 9, tone: 'bg-marker-ink/80 dark:bg-marker-badge/70' },
  { indent: 0, width: 17, tone: 'bg-[#D97757]/80' },
  { indent: 2, width: 13, tone: 'bg-[#5E6AD2]/70' },
  { indent: 2, width: 21, tone: 'bg-zinc-300 dark:bg-zinc-600' },
  { indent: 4, width: 11, tone: 'bg-[#D97757]/70' },
  { indent: 2, width: 7, tone: 'bg-marker-ink/80 dark:bg-marker-badge/70' },
  { indent: 0, width: 4, tone: 'bg-zinc-300 dark:bg-zinc-600' },
];

const POPOVER_W = 'max(44cqw, 180px)';

export function DeskScreen({
  apps,
  open,
  onToggle,
  ambient,
  reduce,
}: {
  apps: App[];
  /** Index of the app whose popover is showing. */
  open: number | null;
  onToggle: (index: number) => void;
  ambient: boolean;
  reduce: boolean;
}) {
  const popId = useId();
  const n = apps.length;
  const dockW = n * TILE + (n - 1) * GAP + 2 * PAD;
  const dockLeft = 50 - dockW / 2;

  return (
    <div
      className="pointer-events-none absolute flex flex-col overflow-hidden rounded-[0.4cqw] [container-type:inline-size]"
      style={{
        left: `${(SCREEN.x / 660) * 100}%`,
        top: `${(SCREEN.y / 565) * 100}%`,
        width: `${(SCREEN.w / 660) * 100}%`,
        height: `${(SCREEN.h / 565) * 100}%`,
      }}
    >
      <Wallpaper />

      {/* menu bar */}
      <div
        aria-hidden
        className="relative flex h-[3cqw] shrink-0 items-center gap-[1.8cqw] bg-white/55 px-[1.6cqw] text-[length:1.45cqw] font-medium text-zinc-800 dark:bg-black/35 dark:text-zinc-200"
      >
        <span className="h-[1.3cqw] w-[1.3cqw] rounded-full bg-zinc-800 dark:bg-zinc-200" />
        <span className="font-semibold">Code</span>
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <span className="ml-auto">Mon 9:41</span>
      </div>

      {/* editor */}
      <div
        aria-hidden
        className="absolute left-[5cqw] top-[6.5cqw] h-[30cqw] w-[50cqw] overflow-hidden rounded-[1cqw] bg-white/90 shadow-[0_1cqw_3cqw_rgba(20,34,26,0.18)] ring-1 ring-black/5 dark:bg-zinc-900/90 dark:ring-white/10"
      >
        <div className="flex h-[3cqw] items-center gap-[0.7cqw] border-b border-black/5 px-[1.2cqw] dark:border-white/10">
          <span className="h-[1cqw] w-[1cqw] rounded-full bg-[#FF5F57]" />
          <span className="h-[1cqw] w-[1cqw] rounded-full bg-[#FEBC2E]" />
          <span className="h-[1cqw] w-[1cqw] rounded-full bg-[#28C840]" />
          <span className="ml-[1.2cqw] text-[length:1.35cqw] text-zinc-500 dark:text-zinc-400">
            desk.tsx
          </span>
        </div>
        <div className="flex flex-col gap-[1.3cqw] px-[2cqw] py-[1.8cqw]">
          {CODE.map((line, i) => (
            <div key={i} className="flex items-center gap-[1.4cqw]">
              <span className="h-[0.9cqw] w-[1.4cqw] rounded-full bg-zinc-200 dark:bg-zinc-700" />
              <span
                className={cn('h-[1cqw] rounded-full', line.tone)}
                style={{ marginLeft: `${line.indent}cqw`, width: `${line.width}cqw` }}
              />
              {i === CODE.length - 1 && (
                <motion.span
                  className="-ml-[0.8cqw] h-[1.9cqw] w-[0.35cqw] bg-zinc-800 dark:bg-zinc-100"
                  animate={ambient ? { opacity: [1, 1, 0, 0] } : undefined}
                  transition={
                    ambient
                      ? {
                          duration: 1.1,
                          repeat: Infinity,
                          times: [0, 0.5, 0.5, 1],
                          ease: 'linear',
                        }
                      : undefined
                  }
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* terminal */}
      <div
        aria-hidden
        className="absolute right-[5cqw] top-[11cqw] w-[33cqw] rounded-[1cqw] bg-zinc-900/90 p-[1.4cqw] font-mono text-[length:1.45cqw] leading-[1.6] text-zinc-300 shadow-[0_1cqw_3cqw_rgba(20,34,26,0.2)] ring-1 ring-white/10"
      >
        <p>
          <span className="text-marker-badge">$</span> pnpm dev
        </p>
        <p className="text-zinc-500">ready on :3000</p>
        <p>
          <span className="text-marker-badge">$</span> claude
        </p>
      </div>

      {/* dock: static children, so the popover positions against it */}
      <div className="relative z-10 mx-auto mb-[1.4cqw] mt-auto flex w-max items-start gap-[1cqw] rounded-[2.2cqw] bg-white/60 p-[0.9cqw] pb-[0.5cqw] shadow-[0_0.6cqw_2cqw_rgba(20,34,26,0.18)] ring-1 ring-white/70 dark:bg-zinc-900/60 dark:ring-white/10">
        {apps.map((app, i) => {
          const Icon = app.icon;
          const isOpen = open === i;
          const center = dockLeft + PAD + TILE / 2 + i * (TILE + GAP);
          return (
            <div key={app.name} className="flex flex-col items-center">
              <button
                type="button"
                aria-label={app.name}
                aria-expanded={isOpen}
                aria-controls={isOpen ? popId : undefined}
                data-desk-item
                onClick={() => onToggle(i)}
                className={cn(
                  'group/tile pointer-events-auto grid h-[7cqw] w-[7cqw] cursor-pointer place-items-center rounded-[1.7cqw] shadow-[0_0.4cqw_0.8cqw_rgba(0,0,0,0.18)] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker-ink dark:focus-visible:outline-marker',
                  !reduce &&
                    'transition-transform duration-200 ease-out hover:-translate-y-[0.8cqw] hover:scale-110'
                )}
                style={{ backgroundColor: app.bg, color: app.fg ?? '#fff' }}
              >
                <Icon aria-hidden className="h-[4cqw] w-[4cqw]" />
              </button>
              <span
                aria-hidden
                className={cn(
                  'mt-[0.35cqw] h-[0.6cqw] w-[0.6cqw] rounded-full',
                  isOpen ? 'bg-zinc-800 dark:bg-zinc-100' : 'bg-transparent'
                )}
              />
              {isOpen && (
                <motion.div
                  id={popId}
                  role="group"
                  aria-label={app.name}
                  data-desk-item
                  initial={reduce ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="pointer-events-auto absolute bottom-[calc(100%+1.6cqw)] hidden rounded-[1.6cqw] bg-white/95 p-[clamp(8px,1.8cqw,12px)] text-left shadow-[0_1.2cqw_3cqw_rgba(20,34,26,0.25)] ring-1 ring-black/10 sm:block dark:bg-zinc-900/95 dark:ring-white/10"
                  style={{
                    width: POPOVER_W,
                    left: `calc(clamp(2cqw, calc(${center}cqw - ${POPOVER_W} / 2), calc(98cqw - ${POPOVER_W})) - ${dockLeft}cqw)`,
                  }}
                >
                  <p className="text-[length:clamp(11px,2.3cqw,14px)] font-semibold leading-tight text-zinc-900 dark:text-zinc-100">
                    {app.name}
                  </p>
                  <p className="mt-[0.4em] text-[length:clamp(10px,1.9cqw,12.5px)] leading-snug text-zinc-600 dark:text-zinc-400">
                    {app.use}
                  </p>
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-[0.6em] inline-flex items-center gap-[0.25em] text-[length:clamp(10px,1.9cqw,12.5px)] font-medium text-marker-ink underline decoration-marker-badge underline-offset-2 hover:decoration-current dark:text-marker dark:decoration-marker-ink"
                  >
                    Visit {app.name}
                    <ArrowUpRight aria-hidden className="h-[1.1em] w-[1.1em]" />
                  </a>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The site's painted landscape, in miniature. */
function Wallpaper() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 640 360"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      <rect width={640} height={360} fill="var(--sky)" />
      <circle cx={478} cy={84} r={30} fill="var(--sun)" />
      <g fill="var(--cloud)">
        <circle cx={112} cy={70} r={14} />
        <circle cx={132} cy={61} r={19} />
        <circle cx={156} cy={70} r={14} />
        <rect x={100} y={68} width={70} height={16} rx={8} />
        <circle cx={540} cy={142} r={10} />
        <circle cx={556} cy={135} r={14} />
        <circle cx={574} cy={142} r={10} />
        <rect x={532} y={140} width={50} height={12} rx={6} />
      </g>
      <path d="M0 250 C110 200 220 214 330 238 C430 260 540 214 640 226 V360 H0 Z" fill="var(--hill-1)" />
      <path d="M0 292 C140 258 260 270 380 292 C480 310 570 280 640 284 V360 H0 Z" fill="var(--hill-2)" />
      <path d="M0 330 C160 310 300 318 420 334 C520 346 590 330 640 332 V360 H0 Z" fill="var(--hill-3)" />
    </svg>
  );
}
