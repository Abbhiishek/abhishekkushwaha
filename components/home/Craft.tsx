'use client';

import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { InkIn } from '@/components/ui/ink';
import { SectionHeading } from '@/components/ui/section-heading';
import { cn } from '@/utils/cn';
import { adlam_display } from '@/utils/font';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';
import type { IconType } from 'react-icons';
import { SiClaude, SiNextdotjs, SiOpenai } from 'react-icons/si';
import { VscAzure } from 'react-icons/vsc';

type CraftItem = {
  id: string;
  name: string;
  icon: IconType;
  /** The tool's own brand colour, used as its badge background. */
  color: string;
  statement: string;
  detail: string;
  techniques: string[];
};

// The same four things the hero rotates through, each with the proof behind it.
const craft: CraftItem[] = [
  {
    id: 'voice',
    name: 'Voice agents',
    icon: SiOpenai,
    color: '#0D0D0D',
    statement: 'Conversations that feel instant.',
    detail:
      'Sub-second turn-taking, interruptions handled, and graceful recovery.',
    techniques: ['WebRTC', 'Barge-in', 'Streaming TTS'],
  },
  {
    id: 'evals',
    name: 'LLM evaluation',
    icon: SiClaude,
    color: '#D97757',
    statement: 'Quality you can measure.',
    detail: 'Versioned datasets and calibrated graders behind every release.',
    techniques: ['Rubrics', 'Graders', 'Release gates'],
  },
  {
    id: 'search',
    name: 'Search and retrieval',
    icon: VscAzure,
    color: '#0078D4',
    statement: 'Results that stay honest.',
    detail: 'Hybrid retrieval and ranking, checked by evals that catch drift.',
    techniques: ['BM25 + vectors', 'Re-ranking', 'Offline evals'],
  },
  {
    id: 'saas',
    name: 'Multi-tenant SaaS',
    icon: SiNextdotjs,
    color: '#0D0D0D',
    statement: 'Products that hold under load.',
    detail: 'Tenant isolation, quotas and usage billing that stay correct.',
    techniques: ['Row-level security', 'Quotas', 'Usage metering'],
  },
];

export default function Craft() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const item = craft[active];

  // Arrow keys move between tabs, as in any tab list.
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step =
      event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + craft.length) % craft.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <BuildInView quiet className="w-full max-w-3xl">
      <section
        className="flex w-full flex-col items-center gap-10"
        aria-label="Craft"
      >
        <InkIn>
          <SectionHeading title="What I build" />
        </InkIn>

        <BuildReveal start={0.12} radius={999}>
          <div
            role="tablist"
            aria-label="What I build"
            onKeyDown={onKeyDown}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {craft.map((c, i) => {
              const Icon = c.icon;
              const selected = i === active;
              return (
                <button
                  key={c.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`craft-tab-${c.id}`}
                  aria-selected={selected}
                  aria-controls="craft-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  data-cuelume-hover="tick"
                  className={cn(
                    'relative inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:pl-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-marker-ink/60 dark:focus-visible:ring-marker/70',
                    selected
                      ? 'text-marker-ink dark:text-marker'
                      : 'text-zinc-700 ring-1 ring-zinc-900/10 hover:bg-marker/30 dark:text-zinc-300 dark:ring-white/10 dark:hover:bg-marker/10'
                  )}
                >
                  {/* The highlight slides between tabs rather than blinking on and off. */}
                  {selected && (
                    <motion.span
                      layoutId={reduceMotion ? undefined : 'craft-highlight'}
                      className="absolute inset-0 rounded-full bg-marker/60 dark:bg-marker/15"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                  <span
                    className="relative grid h-6 w-6 place-items-center rounded-full text-white"
                    style={{ backgroundColor: c.color }}
                  >
                    <Icon aria-hidden className="h-3.5 w-3.5" />
                  </span>
                  <span className="relative">{c.name}</span>
                </button>
              );
            })}
          </div>
        </BuildReveal>

        <BuildReveal start={0.24} radius={12} className="w-full">
          <div
            id="craft-panel"
            role="tabpanel"
            aria-labelledby={`craft-tab-${item.id}`}
            className="grid min-h-[10.5rem] w-full place-items-start justify-items-center sm:min-h-[9rem]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.id}
                className="flex flex-col items-center gap-4"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 10, filter: 'blur(4px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={
                  reduceMotion
                    ? undefined
                    : { opacity: 0, y: -8, filter: 'blur(4px)' }
                }
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <p
                  className={cn(
                    'text-balance text-[1.65rem] leading-tight tracking-tight text-zinc-900 sm:text-4xl dark:text-white',
                    adlam_display.className
                  )}
                >
                  {item.statement}
                </p>
                <p className="max-w-md text-balance text-zinc-700 dark:text-zinc-300">
                  {item.detail}
                </p>
                <ul
                  className="flex flex-wrap justify-center gap-2"
                  aria-label="Techniques"
                >
                  {item.techniques.map((t, i) => (
                    <motion.li
                      key={t}
                      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 + i * 0.06, duration: 0.25 }}
                      className="rounded-full px-3 py-1 text-xs font-medium text-zinc-700 ring-1 ring-zinc-900/15 dark:text-zinc-300 dark:ring-white/15"
                    >
                      {t}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </BuildReveal>
      </section>
    </BuildInView>
  );
}
