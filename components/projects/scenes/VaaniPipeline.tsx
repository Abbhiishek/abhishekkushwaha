'use client';

import { display } from '@/components/projects/frames';
import { cn } from '@/utils/cn';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useScene } from './useScene';

// One dictated sentence as it moves through VaaniFlow's clean-up, in the
// order the real pipeline runs. `mark` is what this step produced (or, for
// the raw input, what the next step removes).
const steps = [
  {
    label: 'Whisper hears',
    note: 'Raw recognition, a stray caption tag and all.',
    text: '[music] the launch moved to friday scratch that monday new paragraph ping the q a team my signature',
    mark: '[music]',
  },
  {
    label: 'Drop the noise',
    note: 'Known non-speech tags and hallucinated captions go first.',
    text: 'the launch moved to friday scratch that monday new paragraph ping the q a team my signature',
    mark: '',
  },
  {
    label: 'Run commands',
    note: '“Scratch that” takes back the last phrase.',
    text: 'the launch moved to monday new paragraph ping the q a team my signature',
    mark: 'monday',
  },
  {
    label: 'Spoken layout',
    note: '“New paragraph” becomes an actual paragraph.',
    text: 'the launch moved to monday\nping the q a team my signature',
    mark: '',
  },
  {
    label: 'Protect snippets',
    note: 'A saved snippet is swapped for a marker the AI must not touch.',
    text: 'the launch moved to monday\nping the q a team [[SNIPPET_0]]',
    mark: '[[SNIPPET_0]]',
  },
  {
    label: 'AI clean-up',
    note: 'Optional. Capitals and punctuation, meaning untouched.',
    text: 'The launch moved to Monday.\nPing the q a team. [[SNIPPET_0]]',
    mark: 'Monday.',
  },
  {
    label: 'Your dictionary',
    note: 'Deterministic replacements run after the model, so it can’t undo them.',
    text: 'The launch moved to Monday.\nPing the QA team. [[SNIPPET_0]]',
    mark: 'QA',
  },
  {
    label: 'Restore snippets',
    note: 'If any marker went missing, VaaniFlow pastes the unpolished text instead.',
    text: 'The launch moved to Monday.\nPing the QA team.\n— Abhishek',
    mark: '— Abhishek',
  },
];

/**
 * Plays through the clean-up once when it comes into view, then lets the
 * reader step through it themselves.
 */
export function VaaniPipeline() {
  const { ref, step } = useScene(steps.slice(1).map((_, i) => 0.6 + i * 1.1));
  const [picked, setPicked] = useState<number | null>(null);
  const auto = Math.min(step, steps.length - 1);
  const current = picked ?? auto;
  const s = steps[current];

  return (
    <div ref={ref} className="flex w-full max-w-3xl flex-col items-center gap-6">
      <ol className="flex flex-wrap justify-center gap-2" aria-label="Clean-up steps">
        {steps.map((st, i) => (
          <li key={st.label}>
            <button
              type="button"
              onClick={() => setPicked(i)}
              aria-pressed={i === current}
              className={cn(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                i === current
                  ? 'bg-marker-ink text-white dark:bg-marker dark:text-scene-dusk'
                  : i < current
                    ? 'text-marker-ink ring-1 ring-marker-ink/40 dark:text-marker dark:ring-marker/40'
                    : 'text-zinc-700 ring-1 ring-zinc-900/15 hover:ring-zinc-900/40 dark:text-zinc-300 dark:ring-white/15 dark:hover:ring-white/40'
              )}
            >
              {st.label}
            </button>
          </li>
        ))}
      </ol>

      <div className="relative w-full overflow-hidden rounded-2xl bg-zinc-950 px-5 py-6 text-left shadow-[0_30px_70px_-25px_rgb(20_34_26/0.6)] ring-1 ring-white/10 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex min-h-[9.5rem] flex-col gap-4"
          >
            <p className="whitespace-pre-line font-mono text-[15px] leading-relaxed text-zinc-100">
              <Highlight text={s.text} mark={s.mark} />
            </p>
            <p className="mt-auto text-sm text-zinc-400">
              <span className="font-medium text-white">{s.label}.</span>{' '}
              {s.note}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <p
        className={cn(
          'max-w-xl text-balance text-2xl leading-snug tracking-tight text-zinc-900 sm:text-3xl dark:text-white',
          display
        )}
      >
        The AI step is allowed to fail. When it does, it fails back to plain,
        predictable text.
      </p>
    </div>
  );
}

function Highlight({ text, mark }: { text: string; mark: string }) {
  const at = mark ? text.indexOf(mark) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded bg-sky-400/25 px-0.5 text-sky-200">{mark}</mark>
      {text.slice(at + mark.length)}
    </>
  );
}
