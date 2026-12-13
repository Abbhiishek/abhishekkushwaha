'use client';

import { cn } from '@/utils/cn';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';

export type PostHeading = { id: string; title: string };

/**
 * Finding your place in a long post: a thin bar at the top of the window that
 * fills as the article is read, and, on screens wide enough for a margin, the
 * section list beside it with the current section marked.
 */
export function PostProgress({ headings }: { headings: PostHeading[] }) {
  const { scrollY } = useScroll();
  const progress = useMotionValue(0);
  const [active, setActive] = useState(-1);
  const [reading, setReading] = useState(false);

  const measure = useCallback(() => {
    const article = document.querySelector('article');
    if (!article) return;
    const box = article.getBoundingClientRect();
    const span = Math.max(1, box.height - window.innerHeight);
    const p = Math.min(1, Math.max(0, -box.top / span));
    progress.set(p);
    // The rail only makes sense while the article is what's on screen.
    setReading(box.top < window.innerHeight * 0.4 && box.bottom > window.innerHeight * 0.6);

    // The current section is the last heading that has passed the top third.
    let current = -1;
    headings.forEach((h, i) => {
      const el = document.getElementById(h.id);
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.33) current = i;
    });
    setActive(current);
  }, [headings, progress]);

  useMotionValueEvent(scrollY, 'change', measure);
  useEffect(() => {
    // A reload can start part-way down the post, before any scroll event.
    const frame = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[3px] origin-left bg-marker-ink dark:bg-marker"
        style={{ scaleX: progress }}
      />

      {headings.length > 1 && (
        <nav
          aria-label="In this note"
          data-sound-density="dense"
          className={cn(
            'fixed right-6 top-1/2 z-30 hidden w-52 -translate-y-1/2 text-left transition-opacity duration-300 min-[1400px]:block',
            reading ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
        >
          <p className="mb-3 font-hand text-2xl leading-none text-marker-ink dark:text-marker">
            in this note
          </p>
          <ol className="flex flex-col border-l border-zinc-900/15 dark:border-white/15">
            {headings.map((h, i) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  aria-current={i === active ? 'location' : undefined}
                  tabIndex={reading ? undefined : -1}
                  className={cn(
                    '-ml-px block border-l-2 py-1.5 pl-3 text-sm leading-snug transition-colors',
                    i === active
                      ? 'border-marker-ink font-medium text-zinc-900 dark:border-marker dark:text-white'
                      : 'border-transparent text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white'
                  )}
                >
                  {h.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </>
  );
}

/** The same section list, folded at the top of the article on narrower screens. */
export function PostContents({ headings }: { headings: PostHeading[] }) {
  if (headings.length < 2) return null;
  return (
    <details
      data-sound-density="dense"
      className="group mx-auto mb-8 w-full max-w-[68ch] rounded-2xl text-left ring-1 ring-zinc-900/10 min-[1400px]:hidden dark:ring-white/10"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2.5 font-medium text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-marker-ink/60 dark:text-white dark:focus-visible:ring-marker/70 [&::-webkit-details-marker]:hidden">
        In this note
        <span className="font-hand text-xl leading-none text-marker-ink dark:text-marker">
          {headings.length} sections
          <span
            aria-hidden
            className="ml-2 inline-block transition-transform group-open:rotate-90"
          >
            ›
          </span>
        </span>
      </summary>
      <ol className="flex flex-col px-2 pb-2">
        {headings.map((h, i) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-zinc-800 hover:bg-zinc-900/5 dark:text-zinc-200 dark:hover:bg-white/5"
            >
              <span className="w-5 shrink-0 font-hand text-xl leading-none text-marker-ink dark:text-marker">
                {i + 1}
              </span>
              {h.title}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
