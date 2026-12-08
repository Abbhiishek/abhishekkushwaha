'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { RotateCcw, Scale } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { SiApachekafka, SiRabbitmq } from 'react-icons/si';
import { cn } from '@/utils/cn';
import { Control, Frame } from './Frame';
import { RABBIT } from './events';

// The close of the Tiffin story: six honest questions about your system, a
// tug of war between the two, and a verdict with the reasons behind it.

type Side = 'kafka' | 'rabbit';
type Answer = 'yes' | 'no' | 'unsure';

const QUESTIONS: { q: string; side: Side; reason: string }[] = [
  {
    q: 'Do you need to re-read old events, e.g. replay last week into a new service?',
    side: 'kafka',
    reason:
      'Kafka keeps the log, so a new service can start from last week and read forward.',
  },
  {
    q: 'Is each message a job that exactly one worker should do?',
    side: 'rabbit',
    reason:
      'RabbitMQ hands each job to one worker and forgets it once the worker acks.',
  },
  {
    q: 'Do you route messages by patterns, headers or priority?',
    side: 'rabbit',
    reason:
      'RabbitMQ exchanges route by topic patterns and headers, and queues can take priorities.',
  },
  {
    q: 'Will several teams read the same stream, each at their own pace?',
    side: 'kafka',
    reason:
      'Kafka gives every consumer group its own bookmark on the same log.',
  },
  {
    q: 'Do you need per-message retries, delays or dead-lettering out of the box?',
    side: 'rabbit',
    reason:
      'RabbitMQ has per-message acks, requeues, TTLs and dead-letter exchanges built in.',
  },
  {
    q: 'Is it a firehose: very high sustained event rates you want to keep for days?',
    side: 'kafka',
    reason:
      'Kafka is built for heavy sustained writes and keeps them on disk as long as you set.',
  },
];

const ANSWERS: { value: Answer; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unsure', label: 'Not sure' },
];

const START: Answer[] = QUESTIONS.map(() => 'unsure');
const PER_SIDE = QUESTIONS.filter((q) => q.side === 'kafka').length;

const NAME: Record<Side, string> = { kafka: 'Kafka', rabbit: 'RabbitMQ' };

function verdictOf(kafka: number, rabbit: number) {
  if (kafka === 0 && rabbit === 0) {
    return {
      lean: null,
      title: 'Either will do. Pick the one your team can run.',
      body: 'Nothing here pulls hard either way. The broker you can operate, monitor and debug at 2 a.m. is the right one.',
    };
  }
  if (kafka === rabbit || (kafka >= 2 && rabbit >= 2)) {
    return {
      lean: null,
      title: 'A real case for both',
      body: 'You have jobs to hand out and events to keep. Many teams run RabbitMQ for the jobs and Kafka for the event history, side by side.',
    };
  }
  const lean: Side = kafka > rabbit ? 'kafka' : 'rabbit';
  return {
    lean,
    title: `Lean ${NAME[lean]}`,
    body:
      lean === 'kafka'
        ? 'Your system wants a diary: write everything down and let each reader keep their own bookmark.'
        : 'Your system wants a post office: get each letter to the right mailbox, picked up once, then gone.',
  };
}

/**
 * Six questions about the reader's system. Each Yes pulls a balance bar
 * toward Kafka or RabbitMQ; the verdict lists the reasons behind the pull.
 */
export function BrokerPicker() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [answers, setAnswers] = useState<Answer[]>(START);
  const [note, setNote] = useState('');

  const score = (side: Side) =>
    QUESTIONS.filter((q, i) => q.side === side && answers[i] === 'yes').length;
  const kafka = score('kafka');
  const rabbit = score('rabbit');
  // -1 is all the way to RabbitMQ, 1 all the way to Kafka.
  const balance = (kafka - rabbit) / PER_SIDE;
  const verdict = verdictOf(kafka, rabbit);
  const reasons = QUESTIONS.filter((_, i) => answers[i] === 'yes');
  const touched = answers.some((a) => a !== 'unsure');

  const answer = (i: number, a: Answer) => {
    const next = answers.map((x, j) => (j === i ? a : x));
    setAnswers(next);
    const k = QUESTIONS.filter(
      (q, j) => q.side === 'kafka' && next[j] === 'yes'
    ).length;
    const r = QUESTIONS.filter(
      (q, j) => q.side === 'rabbit' && next[j] === 'yes'
    ).length;
    setNote(`${verdictOf(k, r).title}. RabbitMQ ${r}, Kafka ${k}.`);
  };

  const reset = () => {
    setAnswers(START);
    setNote('Answers cleared. Either will do.');
  };

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 140, damping: 20 };

  return (
    <Frame
      title="So which one?"
      icon={<Scale size={15} aria-hidden className="text-zinc-500" />}
      caption="Answer honestly. The bar doesn't care which one is cooler."
    >
      <div ref={ref} className="flex flex-col gap-5">
        <ol className="flex flex-col divide-y divide-black/5 dark:divide-white/5">
          {QUESTIONS.map((item, i) => (
            <li
              key={item.q}
              className="grid gap-2 py-3 first:pt-0 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4"
            >
              <p
                id={`broker-q-${i}`}
                className="text-sm leading-snug text-zinc-800 dark:text-zinc-200"
              >
                {item.q}
              </p>
              <Choice
                labelledBy={`broker-q-${i}`}
                value={answers[i]}
                onChange={(a) => answer(i, a)}
              />
            </li>
          ))}
        </ol>

        {/* The tug of war */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-200">
              <SiRabbitmq size={16} aria-hidden style={{ color: RABBIT }} />
              RabbitMQ
              <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
                {rabbit}
              </span>
            </span>
            <span className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-200">
              <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
                {kafka}
              </span>
              Kafka
              <SiApachekafka
                size={15}
                aria-hidden
                className="text-zinc-900 dark:text-zinc-100"
              />
            </span>
          </div>
          <div
            className="relative h-3 rounded-full bg-zinc-100 ring-1 ring-inset ring-black/5 dark:bg-white/5 dark:ring-white/10"
            role="img"
            aria-label={`Balance: RabbitMQ ${rabbit}, Kafka ${kafka}`}
          >
            <span className="absolute inset-y-[-3px] left-1/2 w-px bg-zinc-300 dark:bg-white/20" />
            {/* Fill from the centre toward the side that is winning */}
            <motion.span
              className={cn(
                'absolute inset-y-0 rounded-full',
                balance < 0 ? 'bg-[#FF6600]' : 'bg-zinc-900 dark:bg-zinc-100'
              )}
              initial={false}
              animate={{
                left: `${50 + Math.min(0, balance) * 50}%`,
                width: `${Math.abs(balance) * 50}%`,
              }}
              transition={spring}
            />
            <motion.span
              className="absolute top-1/2 -ml-2.5 -mt-2.5 h-5 w-5 rounded-full bg-white shadow-sm ring-1 ring-black/15 dark:bg-zinc-900 dark:ring-white/25"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{
                left: `${50 + balance * 50}%`,
                scale: inView || reduceMotion ? 1 : 0.4,
                opacity: inView || reduceMotion ? 1 : 0,
              }}
              transition={spring}
            />
          </div>
        </div>

        {/* The verdict */}
        <div className="flex flex-col gap-3 rounded-xl bg-zinc-50 p-4 ring-1 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <p
                className={cn(
                  'flex items-center gap-2 text-base font-semibold',
                  verdict.lean === 'rabbit'
                    ? 'text-[#B84A00] dark:text-[#FF9A57]'
                    : 'text-zinc-900 dark:text-zinc-100'
                )}
              >
                {verdict.lean === 'rabbit' && (
                  <SiRabbitmq size={16} aria-hidden style={{ color: RABBIT }} />
                )}
                {verdict.lean === 'kafka' && (
                  <SiApachekafka size={15} aria-hidden />
                )}
                {verdict.title}
              </p>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                {verdict.body}
              </p>
            </div>
            <Control onClick={reset} disabled={!touched} className="shrink-0">
              <RotateCcw size={12} aria-hidden />
              Reset
            </Control>
          </div>

          {reasons.length > 0 && (
            <ul className="flex flex-col gap-1.5 border-t border-black/5 pt-3 dark:border-white/5">
              {reasons.map((r) => (
                <li
                  key={r.q}
                  className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  <span className="mt-0.5 shrink-0">
                    {r.side === 'rabbit' ? (
                      <SiRabbitmq
                        size={14}
                        aria-label="RabbitMQ"
                        style={{ color: RABBIT }}
                      />
                    ) : (
                      <SiApachekafka
                        size={13}
                        aria-label="Kafka"
                        className="text-zinc-900 dark:text-zinc-100"
                      />
                    )}
                  </span>
                  {r.reason}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          <p>
            The gap is narrowing: RabbitMQ streams add a replayable log, and
            Kafka is adding queue-style share groups.
          </p>
          <p>
            A managed service, or the one your team already runs, often matters
            more than any of this.
          </p>
        </div>

        <p aria-live="polite" className="sr-only">
          {note}
        </p>
      </div>
    </Frame>
  );
}

/** Yes / No / Not sure, as a radio group with arrow-key movement. */
function Choice({
  labelledBy,
  value,
  onChange,
}: {
  labelledBy: string;
  value: Answer;
  onChange: (a: Answer) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const delta =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    e.preventDefault();
    const n = (i + delta + ANSWERS.length) % ANSWERS.length;
    onChange(ANSWERS[n].value);
    refs.current[n]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="inline-flex w-fit shrink-0 rounded-full p-0.5 ring-1 ring-zinc-900/15 dark:ring-white/15"
    >
      {ANSWERS.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-colors',
              on
                ? 'bg-zinc-900 text-white dark:bg-scene-cloud dark:text-zinc-900'
                : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/10'
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
