'use client';

import { Window } from '@/components/projects/frames';
import { cn } from '@/utils/cn';
import { AnimatePresence, motion } from 'framer-motion';
import { useScene } from './useScene';

const GREEN = '#22C55E';

// Where a turn's silence goes, stage by stage. Widths are illustrative
// proportions, not measurements.
const budget = [
  { stage: 'end of speech', w: 18 },
  { stage: 'final transcript', w: 14 },
  { stage: 'model, first clause', w: 32 },
  { stage: 'voice, first audio', w: 20 },
  { stage: 'playback', w: 16 },
];

/**
 * One turn of a voice interview. Beats: candidate speaks, the transcript
 * revises itself, the turn ends, each latency stage fills, the agent answers.
 */
export function InterviewTurn() {
  const { ref, step } = useScene([0.2, 1.2, 2.2, 2.6, 2.9, 3.2, 3.5, 3.8, 4.2]);
  const speaking = step >= 1 && step < 3;
  const revised = step >= 2;
  const ended = step >= 3;
  const filled = Math.max(0, step - 3); // 0..5 stages
  const answered = step >= 9;

  return (
    <div ref={ref} className="w-full">
      <Window
        tone="dark"
        title="Interview · Backend engineer"
        bodyClassName="flex flex-col gap-5 bg-[#0b120e] p-5 sm:p-7"
      >
        {/* the candidate */}
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-700 text-xs font-semibold text-white">
            C
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span aria-hidden className="flex h-6 items-center gap-[3px]">
              {Array.from({ length: 28 }, (_, i) => (
                <motion.span
                  key={i}
                  className="w-[3px] rounded-full bg-zinc-400"
                  animate={
                    speaking
                      ? {
                          height: ['20%', `${30 + ((i * 37) % 70)}%`, '20%'],
                        }
                      : { height: '15%' }
                  }
                  transition={
                    speaking
                      ? { duration: 0.7, repeat: Infinity, delay: i * 0.03 }
                      : { duration: 0.3 }
                  }
                />
              ))}
            </span>
            <p className="text-[15px] text-zinc-200">
              I led the move of our{' '}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={revised ? 'b' : 'a'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={cn(
                    revised && 'rounded bg-emerald-400/15 px-1 text-emerald-200'
                  )}
                >
                  {revised ? 'payment service' : 'payments surface'}
                </motion.span>
              </AnimatePresence>{' '}
              to queues, so retries stopped double-charging people.
            </p>
            <p className="text-xs text-zinc-400">
              {revised
                ? 'transcript revised as more audio arrived'
                : 'partial transcript'}
            </p>
          </div>
        </div>

        {/* the latency budget for this turn */}
        <div className="flex flex-col gap-2">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/5">
            {budget.map((b, i) => (
              <motion.span
                key={b.stage}
                className="h-full border-r border-[#0b120e] last:border-r-0"
                style={{
                  width: `${b.w}%`,
                  background: GREEN,
                  opacity: 0.35 + i * 0.14,
                  transformOrigin: 'left',
                }}
                initial={false}
                animate={{ scaleX: filled > i ? 1 : 0 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              />
            ))}
          </div>
          <div className="flex w-full text-[11px] leading-tight text-zinc-400">
            {budget.map((b) => (
              <span key={b.stage} className="pr-1" style={{ width: `${b.w}%` }}>
                {b.stage}
              </span>
            ))}
          </div>
          <p className="text-xs text-zinc-400">
            {ended
              ? 'Every stage of the silence is measured on its own.'
              : 'Listening for the end of the answer…'}
          </p>
        </div>

        {/* the agent */}
        <motion.div
          className="flex items-start gap-3"
          initial={false}
          animate={{ opacity: answered ? 1 : 0, y: answered ? 0 : 6 }}
          transition={{ duration: 0.35 }}
        >
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-zinc-950"
            style={{ background: GREEN }}
          >
            AI
          </span>
          <p className="text-[15px] text-zinc-100">
            Nice. How did you make sure a retried message couldn’t charge twice?
          </p>
        </motion.div>
      </Window>
    </div>
  );
}
