'use client';

import {
  BuildInView,
  BuildReveal,
  RENDER_AT,
  useBuild,
} from '@/components/ui/blueprint';
import { SectionHeading } from '@/components/ui/section-heading';
import { stack, type TechItem } from '@/lib/tech';
import { cn } from '@/utils/cn';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState, type SyntheticEvent } from 'react';

/**
 * Each tool's own brand colours (tile background and glyph). Only tools listed
 * here appear on the home page; the full list lives on /tech.
 */
const brand: Record<string, { bg: string; fg?: string; label?: string }> = {
  TypeScript: { bg: '#3178C6' },
  Python: { bg: '#3776AB', fg: '#FFD43B' },
  Rust: { bg: '#B7410E' },
  'Next.js': { bg: '#000000' },
  Tauri: { bg: '#24C8DB', fg: '#0F172A' },
  'React Native': { bg: '#20232A', fg: '#61DAFB' },
  'Tailwind CSS': { bg: '#0EA5E9' },
  'Node.js': { bg: '#5FA04E' },
  Redis: { bg: '#FF4438' },
  PostgreSQL: { bg: '#4169E1', label: 'Postgres' },
  Azure: { bg: '#0078D4' },
  'Docker + Compose': { bg: '#2496ED', label: 'Docker' },
  Cloudflare: { bg: '#F38020' },
  Kubernetes: { bg: '#326CE5' },
};

// Straight from the /tech page data, grouped by layer, so the two never drift.
const groups = stack
  .map((section) => ({
    id: section.id,
    title: section.title,
    items: section.items.filter((t) => t.icon && brand[t.name]),
  }))
  .filter((g) => g.items.length > 0);

const NOTE_WIDTH = 224;

type Note = {
  name: string;
  left: number;
  top: number;
  width: number;
  arrowX: number;
};

/** Where the note sits, measured from the tile against its group. */
function placeNote(name: string, tile: HTMLElement): Note | null {
  const group = tile.closest<HTMLElement>('[data-tool-group]');
  if (!group) return null;
  const c = group.getBoundingClientRect();
  const a = tile.getBoundingClientRect();
  const width = Math.min(NOTE_WIDTH, c.width);
  const center = a.left + a.width / 2 - c.left;
  const left = Math.max(0, Math.min(center - width / 2, c.width - width));
  return {
    name,
    left,
    top: a.bottom - c.top + 2,
    width,
    arrowX: center - left,
  };
}

export default function Tools() {
  const [focused, setFocused] = useState<Note | null>(null);

  return (
    <section
      className="flex w-full max-w-3xl flex-col items-center gap-10"
      aria-label="Tools"
    >
      <BuildInView>
        <BuildReveal start={0} radius={6}>
          <SectionHeading title="Tools I reach for" />
        </BuildReveal>
      </BuildInView>

      <div
        className="flex w-full flex-col items-center gap-[4.75rem] pb-16"
        onMouseLeave={() => setFocused(null)}
      >
        {groups.map((group) => (
          <ToolGroup
            key={group.id}
            title={group.title}
            items={group.items}
            focused={focused}
            setFocused={setFocused}
          />
        ))}
      </div>
    </section>
  );
}

function ToolGroup({
  title,
  items,
  focused,
  setFocused,
}: {
  title: string;
  items: TechItem[];
  focused: Note | null;
  setFocused: (note: Note | null) => void;
}) {
  const active = items.find((t) => t.name === focused?.name) ?? null;

  return (
    <BuildInView className="w-full">
      <div
        data-tool-group
        className="relative flex w-full flex-col items-center gap-3"
      >
        <BuildReveal start={0} radius={4}>
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {title}
          </h3>
        </BuildReveal>
        <ul className="flex flex-wrap justify-center gap-x-3 gap-y-4">
          {items.map((tool, i) => (
            <ToolTile
              key={tool.name}
              start={0.1 + i * 0.07}
              tool={tool}
              active={focused?.name === tool.name}
              onFocus={(e) => setFocused(placeNote(tool.name, e.currentTarget))}
              onBlur={() => setFocused(null)}
            />
          ))}
        </ul>
        <AnimatePresence>
          {active && focused && (
            <Scribble
              key={active.name}
              text={active.purpose ?? ''}
              note={focused}
            />
          )}
        </AnimatePresence>
      </div>
    </BuildInView>
  );
}

/**
 * A handwritten note under the hovered tool: a pen arrow draws up to the tile,
 * then the words are written in left to right.
 */
function Scribble({ text, note: pos }: { text: string; note: Note }) {
  const reduceMotion = useReducedMotion();

  // The arrow's tail leans towards the middle of the note so it stays on the words.
  const x = pos.arrowX;
  const lean = x < pos.width / 2 ? 1 : -1;
  const shaft = `M${x + 11 * lean} 27 C${x + 13 * lean} 17 ${x + 4 * lean} 9 ${x} 3`;
  const head = `M${x - 5} 8.5 L${x} 3 L${x + 5} 8`;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute z-10 flex flex-col"
      style={{ left: pos.left, top: pos.top, width: pos.width }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
    >
      <svg
        width={pos.width}
        height="28"
        className="overflow-visible text-marker-ink dark:text-marker"
      >
        <motion.path
          d={shaft}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.26, ease: 'easeOut' }}
        />
        <motion.path
          d={head}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: 0.22, duration: 0.14 }}
        />
      </svg>
      <motion.p
        className="-rotate-2 text-balance text-center font-hand text-[1.35rem] leading-[1.05] text-marker-ink dark:text-marker"
        initial={reduceMotion ? false : { clipPath: 'inset(0 100% 0 0)' }}
        animate={{ clipPath: 'inset(0 0% 0 0)' }}
        transition={{ delay: 0.3, duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      >
        {text}
      </motion.p>
    </motion.div>
  );
}

function ToolTile({
  start,
  tool,
  active,
  onFocus,
  onBlur,
}: {
  start: number;
  tool: TechItem;
  active: boolean;
  onFocus: (e: SyntheticEvent<HTMLButtonElement>) => void;
  onBlur: () => void;
}) {
  const Icon = tool.icon!;
  const colors = brand[tool.name];
  const reduceMotion = useReducedMotion();
  const { play, pace } = useBuild();
  return (
    <li>
      <button
        type="button"
        aria-label={`${colors.label ?? tool.name}: ${tool.purpose}`}
        onMouseEnter={onFocus}
        onFocus={onFocus}
        onBlur={onBlur}
        data-cuelume-hover="whisper"
        className="group flex w-[4.5rem] flex-col items-center gap-2 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-marker-ink/60 dark:focus-visible:ring-marker/70"
      >
        <BuildReveal start={start} radius={13}>
          <span
            className={cn(
              'grid h-11 w-11 place-items-center rounded-[0.8rem] ring-1 ring-black/5 transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:-rotate-6 dark:ring-white/15',
              active && '-translate-y-1 -rotate-6'
            )}
            style={{ backgroundColor: colors.bg, color: colors.fg ?? '#fff' }}
          >
            <Icon aria-hidden className="h-[1.35rem] w-[1.35rem]" />
          </span>
        </BuildReveal>
        {/* The name appears with its tile, once the frame has rendered. */}
        <motion.span
          className="text-xs text-zinc-800 dark:text-zinc-200"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: reduceMotion || play ? 1 : 0 }}
          transition={{ delay: start + RENDER_AT * pace, duration: 0.25 }}
        >
          {colors.label ?? tool.name}
        </motion.span>
      </button>
    </li>
  );
}
