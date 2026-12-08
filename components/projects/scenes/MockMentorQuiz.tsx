'use client';

import { Window } from '@/components/projects/frames';
import { cn } from '@/utils/cn';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Check } from 'lucide-react';
import Image from 'next/image';
import { useLoop } from './useLoop';

const BLUE = '#1166F1';

// One question per lap, from a different exam each time. Every answer and
// explanation here is correct; keep it that way if you edit them.
const mocks = [
  {
    ask: '5-question JEE Main physics mock on kinematics',
    exam: 'JEE Main · Physics',
    of: [5, 5],
    q: 'A ball is thrown straight up at 20 m/s. Taking g = 10 m/s², how high does it rise?',
    options: ['10 m', '20 m', '40 m', '80 m'],
    correct: 1,
    why: 'At the top the speed is zero, so v² = 2gh gives h = 20² ÷ (2 × 10) = 20 m.',
    score: '4 / 5',
    next: 'projectile motion',
  },
  {
    ask: 'quick CAT quant drill on percentages',
    exam: 'CAT · Quant',
    of: [5, 5],
    q: 'A price rises by 20% and then falls by 20%. What is the net change?',
    options: ['No change', '4% lower', '4% higher', '2% lower'],
    correct: 1,
    why: '1.2 × 0.8 = 0.96, so the final price is 4% below where it started.',
    score: '5 / 5',
    next: 'profit and loss',
  },
  {
    ask: 'NEET biology mock on cell structure',
    exam: 'NEET UG · Biology',
    of: [5, 5],
    q: 'Which organelle is the main site of aerobic respiration?',
    options: ['Ribosome', 'Mitochondrion', 'Golgi body', 'Lysosome'],
    correct: 1,
    why: 'The Krebs cycle and the electron transport chain run in the mitochondria, which make most of the cell’s ATP.',
    score: '3 / 5',
    next: 'cell division',
  },
  {
    ask: 'UPSC Prelims polity, 10 questions',
    exam: 'UPSC Prelims · Polity',
    of: [10, 10],
    q: 'Which Article of the Constitution of India abolishes untouchability?',
    options: ['Article 14', 'Article 15', 'Article 17', 'Article 21'],
    correct: 2,
    why: 'Article 17 abolishes untouchability and forbids its practice in any form.',
    score: '8 / 10',
    next: 'Fundamental Duties',
  },
];

const LAP = 9.5;

/**
 * A student asks for a mock in a chat, answers, and the same card grades it.
 * Loops through four exams. Beats per lap: ask, card, pick, submit, graded,
 * hold, clear.
 */
export function MockMentorQuiz() {
  const { ref, t, cycle } = useLoop(LAP, 6);
  const m = mocks[cycle % mocks.length];
  const asked = t >= 0.3;
  const card = t >= 1.5;
  const picked = t >= 3.0;
  const submitted = t >= 3.8;
  const graded = t >= 4.3;
  const leaving = t >= LAP - 0.6;

  return (
    <div ref={ref} className="w-full">
      <Window
        tone="light"
        title="New chat"
        bodyClassName="flex min-h-[27rem] flex-col gap-5 bg-white px-4 pb-4 pt-6 sm:px-8"
      >
        <motion.div
          className="flex flex-1 flex-col gap-5"
          animate={{ opacity: leaving ? 0 : 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* the student's message */}
          <div className="flex justify-end">
            <motion.p
              key={`ask-${cycle}`}
              className="max-w-[85%] rounded-3xl bg-zinc-100 px-4 py-2.5 text-[15px] text-zinc-900"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: asked ? 1 : 0, y: asked ? 0 : 6 }}
              transition={{ duration: 0.3 }}
            >
              <span className="font-medium" style={{ color: BLUE }}>
                @MockMentor
              </span>{' '}
              {m.ask}
            </motion.p>
          </div>

          {/* the app's reply: an interactive quiz card */}
          <motion.div
            key={`card-${cycle}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: card ? 1 : 0, y: card ? 0 : 10 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center gap-2 text-sm text-zinc-600">
              <Image
                src="/projects/mockmentor-logo.png"
                alt=""
                width={20}
                height={20}
                className="rounded-[5px]"
              />
              <span className="font-medium text-zinc-900">MockMentor</span>
              <span>· {m.exam}</span>
            </div>

            <div className="rounded-2xl border border-zinc-200 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3 text-xs text-zinc-500">
                <span>
                  Question {m.of[0]} of {m.of[1]}
                </span>
                <span className="flex gap-1" aria-hidden>
                  {Array.from({ length: m.of[1] }, (_, i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1.5 rounded-full',
                        m.of[1] > 5 ? 'w-2.5' : 'w-5'
                      )}
                      style={{
                        background:
                          i < m.of[1] - 1 || submitted
                            ? BLUE
                            : 'rgb(228 228 231)',
                      }}
                    />
                  ))}
                </span>
              </div>
              <p className="text-[15px] font-medium leading-snug text-zinc-900">
                {m.q}
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-2">
                {m.options.map((o, i) => {
                  const chosen = picked && i === m.correct;
                  const right = graded && i === m.correct;
                  return (
                    <li
                      key={o}
                      className={cn(
                        'flex items-center gap-2 rounded-xl border px-3 py-2 text-sm text-zinc-800 transition-colors duration-300',
                        right
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : chosen
                            ? 'bg-blue-50 text-zinc-900'
                            : 'border-zinc-200'
                      )}
                      style={
                        chosen && !right ? { borderColor: BLUE } : undefined
                      }
                    >
                      <span
                        className={cn(
                          'grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[11px] font-semibold',
                          right
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-zinc-300 text-zinc-500'
                        )}
                        style={
                          chosen && !right
                            ? { borderColor: BLUE, background: BLUE, color: '#fff' }
                            : undefined
                        }
                      >
                        {right ? (
                          <Check size={12} strokeWidth={3} />
                        ) : (
                          'ABCD'[i]
                        )}
                      </span>
                      {o}
                    </li>
                  );
                })}
              </ul>

              <AnimatePresence initial={false} mode="wait">
                {graded ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 flex flex-col gap-2 border-t border-zinc-100 pt-4 text-sm">
                      <p className="text-zinc-700">
                        <span className="font-medium text-zinc-900">Why: </span>
                        {m.why}
                      </p>
                      <p className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-full px-2.5 py-1 text-xs font-semibold text-white"
                          style={{ background: BLUE }}
                        >
                          Score {m.score}
                        </span>
                        <span className="text-zinc-600">
                          Revise next: {m.next}
                        </span>
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="submit"
                    exit={{ opacity: 0 }}
                    className="mt-4 flex justify-end"
                  >
                    <motion.span
                      className="rounded-full px-4 py-1.5 text-sm font-medium text-white"
                      style={{ background: BLUE }}
                      animate={{
                        opacity: picked ? 1 : 0.4,
                        scale: submitted ? 0.94 : 1,
                      }}
                      transition={{ duration: 0.15 }}
                    >
                      Submit
                    </motion.span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>

        {/* composer */}
        <div className="flex items-center justify-between rounded-3xl border border-zinc-200 py-2 pl-4 pr-2 text-sm text-zinc-500">
          Ask anything
          <span className="grid h-7 w-7 place-items-center rounded-full bg-zinc-900 text-white">
            <ArrowUp size={14} />
          </span>
        </div>
      </Window>
    </div>
  );
}
