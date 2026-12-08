'use client';

import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import {
  Bug,
  CircleCheck,
  CircleX,
  KeyRound,
  OctagonX,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  StepForward,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { Control, Frame } from '../Frame';
import { AutoplayHint, Meter, tone } from './parts';

// Chapter two of "Ask Tiffin": one request, "Refund my late biryani", run
// through the agent loop. Think, call a tool, observe, repeat, inside a
// harness that caps steps, spots loops and pauses before moving money.

type Mode = 'normal' | 'broken';
type Decision = 'approve' | 'cancel' | null;

type Ev =
  | { k: 'user'; text: string }
  | { k: 'think'; text: string; tokens: number }
  | {
      k: 'call';
      tool: string;
      args: string;
      write?: boolean;
      blocked?: boolean;
      tokens: number;
    }
  | { k: 'obs'; text: string; error?: boolean; tokens: number }
  | { k: 'approval' }
  | { k: 'stop'; text: string }
  | { k: 'answer'; text: string; partial?: boolean; tokens: number };

const ORDER = 'TF-4821';
const KEY = `refund:${ORDER}:late_delivery`;
const REFUND_ARGS = `{"order_id":"${ORDER}","amount_inr":320,"reason":"late_delivery"}`;

const OPENING: Ev[] = [
  { k: 'user', text: 'Refund my late biryani' },
  { k: 'think', text: "Find Ben's recent biryani order.", tokens: 60 },
  {
    k: 'call',
    tool: 'search_orders',
    args: '{"customer":"ben","query":"biryani","days":7}',
    tokens: 50,
  },
  {
    k: 'obs',
    text: '1 match: TF-4821, chicken biryani, ₹320, Tuesday',
    tokens: 180,
  },
];

const NORMAL_TO_GATE: Ev[] = [
  ...OPENING,
  { k: 'call', tool: 'get_order', args: `{"order_id":"${ORDER}"}`, tokens: 40 },
  {
    k: 'obs',
    text: 'Promised 19:15, delivered 19:52 (37 min late). Paid ₹320. No refunds yet.',
    tokens: 420,
  },
  {
    k: 'call',
    tool: 'check_refund_policy',
    args: `{"order_id":"${ORDER}","reason":"late_delivery"}`,
    tokens: 50,
  },
  {
    k: 'obs',
    text: 'Eligible: full refund when more than 30 min late.',
    tokens: 160,
  },
  {
    k: 'think',
    text: 'Refund ₹320. This moves money, so ask Ben first.',
    tokens: 60,
  },
  {
    k: 'call',
    tool: 'refund_order',
    args: REFUND_ARGS,
    write: true,
    tokens: 60,
  },
  { k: 'approval' },
];

const AFTER_APPROVE: Ev[] = [
  { k: 'obs', text: 'Refunded ₹320. Reference RF-1093.', tokens: 80 },
  {
    k: 'answer',
    text: 'Done. ₹320 is on its way back to your card (ref RF-1093). Sorry the biryani was 37 minutes late.',
    tokens: 70,
  },
];

const AFTER_CANCEL: Ev[] = [
  {
    k: 'obs',
    text: 'Ben said no. Nothing was refunded.',
    tokens: 40,
  },
  {
    k: 'answer',
    text: "No problem, I haven't refunded anything. Say the word if you change your mind.",
    tokens: 50,
  },
];

const BROKEN: Ev[] = [
  ...OPENING,
  {
    k: 'call',
    tool: 'get_order',
    args: `{"order_id":"#${ORDER}"}`,
    tokens: 40,
  },
  { k: 'obs', text: '{"error":"not_found"}', error: true, tokens: 30 },
  { k: 'think', text: 'That failed. Try again.', tokens: 30 },
  {
    k: 'call',
    tool: 'get_order',
    args: `{"order_id":"#${ORDER}"}`,
    tokens: 40,
  },
  { k: 'obs', text: '{"error":"not_found"}', error: true, tokens: 30 },
  {
    k: 'call',
    tool: 'get_order',
    args: `{"order_id":"#${ORDER}"}`,
    blocked: true,
    tokens: 40,
  },
  {
    k: 'stop',
    text: 'Loop detected: the same get_order call three times. Stopping early.',
  },
  {
    k: 'answer',
    partial: true,
    text: "I found your biryani order (TF-4821, Tuesday) but couldn't load its delivery details. I've passed it to the support team with what I have; they'll reply here.",
    tokens: 80,
  },
];

const GATE = NORMAL_TO_GATE.length - 1;
const MAX_STEPS = 8;
const BUDGET = 30_000;
/** System prompt and tool definitions, sent with every model call. */
const PREFIX_TOKENS = 3_200;

function script(mode: Mode, decision: Decision): Ev[] {
  if (mode === 'broken') return BROKEN;
  if (decision === 'approve') return [...NORMAL_TO_GATE, ...AFTER_APPROVE];
  if (decision === 'cancel') return [...NORMAL_TO_GATE, ...AFTER_CANCEL];
  return NORMAL_TO_GATE;
}

/** A model call happens for every tool call it asks for, and for the answer. */
function isStep(e: Ev) {
  return e.k === 'call' || e.k === 'answer';
}

/**
 * Illustrative token accounting: every model call re-reads the whole context
 * so far (prefix plus everything appended), then writes a little output.
 */
function meters(shown: Ev[]) {
  let context = PREFIX_TOKENS;
  let spent = 0;
  let steps = 0;
  let calls = 0;
  for (const e of shown) {
    if (isStep(e)) {
      steps += 1;
      spent += context + ('tokens' in e ? e.tokens : 0);
      if (e.k === 'call' && !e.blocked) calls += 1;
    }
    if ('tokens' in e) context += e.tokens;
    if (e.k === 'user') context += 20;
  }
  return { steps, calls, spent };
}

function describe(e: Ev): string {
  switch (e.k) {
    case 'user':
      return `Ben: ${e.text}`;
    case 'think':
      return `The agent thinks: ${e.text}`;
    case 'call':
      return e.blocked
        ? `Blocked call to ${e.tool}.`
        : `Tool call: ${e.tool} with ${e.args}.`;
    case 'obs':
      return `Observation: ${e.text}`;
    case 'approval':
      return `Waiting for approval to run refund_order. Idempotency key ${KEY}.`;
    case 'stop':
      return e.text;
    case 'answer':
      return `${e.partial ? 'Partial answer' : 'Answer'}: ${e.text}`;
  }
}

export function AgentLoop() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();

  const [mode, setMode] = useState<Mode>('normal');
  const [decision, setDecision] = useState<Decision>(null);
  const [shown, setShown] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  // Reduced motion: before the reader touches anything, show a still frame
  // that carries the whole idea at once, the loop paused at the approval card.
  const still = !!reduce && !interacted;
  const at = still ? GATE + 1 : shown;

  const events = script(mode, decision);
  const visible = events.slice(0, at);
  const atGate = mode === 'normal' && decision === null && at === GATE + 1;
  const done = at >= events.length && !atGate;
  const canAdvance = at < events.length;
  const autoplay = !interacted && !reduce;
  const isPlaying = playing && !done;

  // One clock for both the reader's Play and the ambient demo. It only runs
  // while the widget is on screen.
  useEffect(() => {
    if (!inView || !(isPlaying || autoplay)) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    if (canAdvance) {
      t = setTimeout(() => setShown((n) => n + 1), 950);
    } else if (atGate && autoplay) {
      t = setTimeout(() => setDecision('approve'), 1900);
    } else if (done && autoplay) {
      t = setTimeout(() => {
        setMode((m) => (m === 'normal' ? 'broken' : 'normal'));
        setDecision(null);
        setShown(1);
      }, 3200);
    }
    return () => {
      if (t) clearTimeout(t);
    };
  }, [inView, isPlaying, autoplay, canAdvance, atGate, done, at, mode]);

  const takeOver = () => {
    // Keep the still frame in place when the reader takes over.
    if (!interacted) setShown(at);
    setInteracted(true);
  };

  const reset = (nextMode: Mode = mode) => {
    setMode(nextMode);
    setDecision(null);
    setShown(1);
  };

  const onPlay = () => {
    takeOver();
    if (isPlaying) {
      setPlaying(false);
      setAnnouncement('Paused.');
      return;
    }
    if (done) reset();
    setPlaying(true);
    setAnnouncement('Playing.');
  };

  const onStep = () => {
    takeOver();
    setPlaying(false);
    if (done) {
      reset();
      setAnnouncement('Starting over.');
      return;
    }
    if (!canAdvance) return;
    setShown(at + 1);
    setAnnouncement(describe(events[at]));
  };

  const onReset = () => {
    takeOver();
    setPlaying(false);
    reset();
    setAnnouncement('Reset to the first message.');
  };

  const onBreak = () => {
    takeOver();
    setPlaying(false);
    const next: Mode = mode === 'broken' ? 'normal' : 'broken';
    reset(next);
    setAnnouncement(
      next === 'broken'
        ? 'Break it is on. get_order now returns an error with no hint, and the agent sends a bad order ID.'
        : 'Break it is off. The tools behave again.'
    );
  };

  const decide = (d: Exclude<Decision, null>) => {
    takeOver();
    setDecision(d);
    setAnnouncement(
      d === 'approve'
        ? `Approved. refund_order runs once with key ${KEY}.`
        : 'Cancelled. The tool returns the refusal to the agent, and nothing is refunded.'
    );
  };

  const m = meters(visible);

  return (
    <Frame
      title="Ask Tiffin: the agent loop"
      icon={<Repeat aria-hidden className="h-4 w-4 text-zinc-500" />}
      caption="Let it think, but keep a hand on the leash: caps, loop checks, and a pause before money moves."
    >
      <div ref={ref} className="mx-auto flex max-w-3xl flex-col gap-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Control
            on={isPlaying}
            onClick={onPlay}
            label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause aria-hidden className="h-3.5 w-3.5" />
            ) : (
              <Play aria-hidden className="h-3.5 w-3.5" />
            )}
            {isPlaying ? 'Pause' : 'Play'}
          </Control>
          <Control onClick={onStep} label="Step forward one event">
            <StepForward aria-hidden className="h-3.5 w-3.5" />
            Step
          </Control>
          <Control onClick={onReset} label="Reset">
            <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            Reset
          </Control>
          <Control
            on={mode === 'broken'}
            onClick={onBreak}
            label="Break it: give get_order an unhelpful error"
            className="ml-auto"
          >
            <Bug aria-hidden className="h-3.5 w-3.5" />
            Break it
          </Control>
        </div>

        {/* Meters */}
        <div className="grid grid-cols-1 gap-3 rounded-xl bg-zinc-50 p-3 ring-1 ring-zinc-900/10 dark:bg-white/[0.03] dark:ring-white/10 sm:grid-cols-3">
          <Meter
            label="Steps (cap 8)"
            value={m.steps}
            max={MAX_STEPS}
            display={`${m.steps} / ${MAX_STEPS}`}
            danger={m.steps >= MAX_STEPS - 1}
            reduce={!!reduce}
          />
          <Meter
            label="Tool calls run"
            value={m.calls}
            max={MAX_STEPS}
            display={`${m.calls}`}
            reduce={!!reduce}
          />
          <Meter
            label="Token budget (illustrative)"
            value={m.spent}
            max={BUDGET}
            display={`${(m.spent / 1000).toFixed(1)}k / ${BUDGET / 1000}k`}
            danger={m.spent > BUDGET * 0.8}
            reduce={!!reduce}
          />
        </div>

        {/* Transcript */}
        <ol
          aria-label="Agent transcript"
          className="flex min-h-[18rem] flex-col gap-1.5"
        >
          <AnimatePresence initial={false}>
            {visible.map((e, i) => (
              <motion.li
                key={`${mode}-${i}-${e.k}`}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0 } }}
                transition={{ duration: 0.25 }}
              >
                <Row
                  e={e}
                  decision={decision}
                  waiting={atGate && i === GATE}
                  onDecide={decide}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>

        {mode === 'broken' && done && (
          <p className="rounded-xl p-3 text-xs leading-snug text-zinc-700 ring-1 ring-zinc-900/10 dark:text-zinc-300 dark:ring-white/10">
            <span className="font-medium">The real fix is the error.</span> If
            get_order said{' '}
            <code className="font-mono text-[11px]">
              order_id looks like TF-4821, without the #; you sent #TF-4821
            </code>
            , the agent would correct itself on the next step. Loop detection is
            the seatbelt, not the steering.
          </p>
        )}

        <AutoplayHint show={autoplay} />

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </Frame>
  );
}

function Row({
  e,
  decision,
  waiting,
  onDecide,
}: {
  e: Ev;
  decision: Decision;
  waiting: boolean;
  onDecide: (d: 'approve' | 'cancel') => void;
}) {
  switch (e.k) {
    case 'user':
      return (
        <div className="flex justify-end">
          <p className="max-w-[85%] rounded-xl rounded-br-sm bg-zinc-900 px-3 py-1.5 text-xs text-white dark:bg-scene-cloud dark:text-zinc-900">
            {e.text}
          </p>
        </div>
      );
    case 'think':
      return (
        <p className="flex gap-2 px-1 text-xs italic leading-snug text-zinc-600 dark:text-zinc-400">
          <Tag>thinks</Tag>
          <span className="min-w-0">{e.text}</span>
        </p>
      );
    case 'call':
      return (
        <div
          className={cn(
            'flex flex-col gap-1 rounded-xl px-2.5 py-1.5 ring-1',
            e.blocked
              ? 'ring-[#E8553D]/40'
              : 'ring-zinc-900/10 dark:ring-white/10'
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag>calls</Tag>
            <span
              className={cn(
                'font-mono text-xs font-medium',
                e.blocked && 'line-through decoration-1'
              )}
            >
              {e.tool}
            </span>
            <span
              className={cn(
                'rounded-md px-1.5 py-px text-[10px] font-medium ring-1',
                e.blocked
                  ? tone.bad.chip
                  : e.write
                    ? tone.warn.chip
                    : 'text-zinc-600 ring-zinc-900/15 dark:text-zinc-400 dark:ring-white/15'
              )}
            >
              {e.blocked ? 'blocked' : e.write ? 'write' : 'read'}
            </span>
          </div>
          <code
            className={cn(
              'break-all font-mono text-[11px] leading-snug text-zinc-700 dark:text-zinc-300',
              e.blocked && 'line-through decoration-1 opacity-70'
            )}
          >
            {e.args}
          </code>
          {e.write && (
            <span className="flex items-center gap-1 font-mono text-[10px] text-zinc-600 dark:text-zinc-400">
              <KeyRound aria-hidden className="h-3 w-3 shrink-0" />
              Idempotency-Key: {KEY}
            </span>
          )}
        </div>
      );
    case 'obs':
      return (
        <div className="flex flex-wrap items-start gap-x-2 gap-y-0.5 px-1 text-xs leading-snug">
          <Tag>sees</Tag>
          <span
            className={cn(
              'min-w-0 flex-1',
              e.error
                ? cn('font-mono text-[11px]', tone.bad.text)
                : 'text-zinc-800 dark:text-zinc-200'
            )}
          >
            {e.text}
          </span>
          {!e.error && (
            <span className="ml-auto text-[10px] text-zinc-600 dark:text-zinc-400">
              checkpoint saved
            </span>
          )}
        </div>
      );
    case 'approval':
      return (
        <div
          className={cn(
            'flex flex-col gap-2 rounded-xl p-3 ring-1',
            decision === 'cancel'
              ? 'ring-zinc-900/15 dark:ring-white/15'
              : decision === 'approve'
                ? tone.ok.ring
                : cn('bg-[#D49A1F]/[0.06]', tone.warn.ring)
          )}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="text-xs font-medium">
              Refund ₹320 to Ben for order TF-4821?
            </span>
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              {decision === null
                ? 'paused, state saved'
                : decision === 'approve'
                  ? 'approved by Ben'
                  : 'cancelled by Ben'}
            </span>
          </div>
          <p className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
            The write waits here. If it times out and retries, the same key
            returns the first result instead of refunding twice.
          </p>
          {decision === null ? (
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => onDecide('approve')}
                disabled={!waiting}
                className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-40 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white"
              >
                <CircleCheck aria-hidden className="h-3.5 w-3.5" />
                Approve
              </button>
              <button
                type="button"
                onClick={() => onDecide('cancel')}
                disabled={!waiting}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-700 ring-1 ring-zinc-900/15 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:ring-white/15 dark:hover:bg-white/10"
              >
                <CircleX aria-hidden className="h-3.5 w-3.5" />
                Cancel
              </button>
            </div>
          ) : null}
        </div>
      );
    case 'stop':
      return (
        <p
          className={cn(
            'flex items-start gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium ring-1',
            tone.bad.chip
          )}
        >
          <OctagonX aria-hidden className="mt-px h-3.5 w-3.5 shrink-0" />
          {e.text}
        </p>
      );
    case 'answer':
      return (
        <div className="flex flex-col gap-1">
          <span
            className={cn(
              'px-1 text-[11px] font-medium',
              e.partial ? tone.warn.text : tone.ok.text
            )}
          >
            {e.partial ? 'Partial answer, handed to a person' : 'Final answer'}
          </span>
          <p
            className={cn(
              'max-w-[92%] rounded-xl rounded-bl-sm px-3 py-1.5 text-xs leading-snug ring-1',
              e.partial ? tone.warn.chip : tone.ok.chip
            )}
          >
            {e.text}
          </p>
        </div>
      );
  }
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="w-11 shrink-0 font-sans text-[11px] not-italic text-zinc-600 dark:text-zinc-400">
      {children}
    </span>
  );
}
