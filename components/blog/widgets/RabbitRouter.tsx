'use client';

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import { ArrowDown, ArrowRight, Ban, Check, Mailbox } from 'lucide-react';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { SiRabbitmq } from 'react-icons/si';
import { cn } from '@/utils/cn';
import { Control, Frame, Label } from './Frame';
import { eventStyle, RABBIT, type EventType } from './events';

// The RabbitMQ chapter of the Tiffin story: a post office. The exchange reads
// each letter's routing key, drops a copy into every mailbox whose binding
// matches, and a consumer picks each copy up once. After the ack it is gone.

type ExchangeType = 'direct' | 'topic' | 'fanout';
type QueueId = 'email' | 'kitchen' | 'audit';
type Msg = { id: number; type: EventType };

const EXCHANGE_TYPES: ExchangeType[] = ['direct', 'topic', 'fanout'];
const EVENT_TYPES: EventType[] = [
  'order.placed',
  'order.delivered',
  'payment.failed',
  'user.signup',
];
const QUEUE_IDS: QueueId[] = ['email', 'kitchen', 'audit'];

const QUEUES: Record<
  QueueId,
  {
    consumer: string;
    /** Binding key per exchange type. Fanout ignores keys. */
    binding: { direct: string; topic: string };
    /** How long the consumer holds a message before it acks, in ms. */
    hold: number;
  }
> = {
  email: {
    consumer: 'Mailer',
    binding: { direct: 'order.placed', topic: 'order.*' },
    hold: 900,
  },
  kitchen: {
    consumer: 'Kitchen',
    binding: { direct: 'order.placed', topic: 'order.placed' },
    hold: 2300,
  },
  audit: {
    consumer: 'Auditor',
    binding: { direct: 'payment.failed', topic: '#' },
    hold: 1400,
  },
};

/** Pause between an ack and picking up the next message. */
const GAP = 250;
const VISIBLE_CHIPS = 6;

/**
 * AMQP topic matching: words are split on dots, `*` matches exactly one word
 * and `#` matches zero or more words.
 */
function topicMatches(pattern: string, key: string) {
  const p = pattern.split('.');
  const k = key.split('.');
  const walk = (i: number, j: number): boolean => {
    if (i === p.length) return j === k.length;
    if (p[i] === '#') {
      for (let skip = j; skip <= k.length; skip++) {
        if (walk(i + 1, skip)) return true;
      }
      return false;
    }
    if (j === k.length) return false;
    if (p[i] === '*' || p[i] === k[j]) return walk(i + 1, j + 1);
    return false;
  };
  return walk(0, 0);
}

function bindingLabel(queue: QueueId, exchange: ExchangeType) {
  return exchange === 'fanout' ? 'all' : QUEUES[queue].binding[exchange];
}

function routes(exchange: ExchangeType, key: EventType): QueueId[] {
  return QUEUE_IDS.filter((q) => {
    if (exchange === 'fanout') return true;
    const binding = QUEUES[q].binding[exchange];
    return exchange === 'direct' ? binding === key : topicMatches(binding, key);
  });
}

function listQueues(qs: QueueId[]) {
  if (qs.length <= 1) return qs.join('');
  return `${qs.slice(0, -1).join(', ')} and ${qs[qs.length - 1]}`;
}

// ---------------------------------------------------------------------------
// Broker state

type Working = { msg: Msg; doneAt: number } | null;

type State = {
  queues: Record<QueueId, Msg[]>;
  working: Record<QueueId, Working>;
  idleUntil: Record<QueueId, number>;
  acked: Record<QueueId, number>;
  paused: Record<QueueId, boolean>;
  nextId: number;
};

type Action =
  | { kind: 'deliver'; type: EventType; to: QueueId[] }
  | { kind: 'tick'; now: number }
  | { kind: 'toggle'; queue: QueueId };

/** A readable still frame: a few letters waiting in every mailbox. */
const SEED: Record<QueueId, EventType[]> = {
  email: ['order.placed', 'order.delivered'],
  kitchen: ['order.placed', 'order.placed', 'order.placed'],
  audit: ['payment.failed', 'user.signup', 'order.placed'],
};

function initialState(): State {
  let id = 1;
  const queues = {} as Record<QueueId, Msg[]>;
  for (const q of QUEUE_IDS) {
    queues[q] = SEED[q].map((type) => ({ id: id++, type }));
  }
  return {
    queues,
    working: { email: null, kitchen: null, audit: null },
    idleUntil: { email: 0, kitchen: 0, audit: 0 },
    acked: { email: 0, kitchen: 0, audit: 0 },
    paused: { email: false, kitchen: false, audit: false },
    nextId: id,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.kind) {
    case 'deliver': {
      let nextId = state.nextId;
      const queues = { ...state.queues };
      for (const q of action.to) {
        queues[q] = [...queues[q], { id: nextId++, type: action.type }];
      }
      return { ...state, queues, nextId };
    }
    case 'toggle':
      return {
        ...state,
        paused: {
          ...state.paused,
          [action.queue]: !state.paused[action.queue],
        },
      };
    case 'tick': {
      const { now } = action;
      let changed = false;
      const queues = { ...state.queues };
      const working = { ...state.working };
      const idleUntil = { ...state.idleUntil };
      const acked = { ...state.acked };
      for (const q of QUEUE_IDS) {
        const job = working[q];
        if (job && now >= job.doneAt) {
          // Ack: the broker deletes the message for good.
          working[q] = null;
          acked[q] += 1;
          idleUntil[q] = now + GAP;
          changed = true;
        }
        if (
          !working[q] &&
          !state.paused[q] &&
          queues[q].length > 0 &&
          now >= idleUntil[q]
        ) {
          const [head, ...rest] = queues[q];
          queues[q] = rest;
          working[q] = { msg: head, doneAt: now + QUEUES[q].hold };
          changed = true;
        }
      }
      return changed ? { ...state, queues, working, idleUntil, acked } : state;
    }
  }
}

// ---------------------------------------------------------------------------

type Arrival = { key: number; type: EventType; matched: QueueId[] };

export function RabbitRouter() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  const reduce = useReducedMotion();

  const [exchange, setExchange] = useState<ExchangeType>('topic');
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [arrival, setArrival] = useState<Arrival | null>(null);
  const [interacted, setInteracted] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const arrivalKey = useRef(0);
  const lastAnnounce = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  const publish = useCallback(
    (type: EventType, byUser: boolean) => {
      const matched = routes(exchange, type);
      const key = ++arrivalKey.current;
      setArrival({ key, type, matched });

      // Unroutable messages are simply dropped by the exchange; the note
      // stays up as long as the arrival does.
      if (matched.length > 0) {
        // Give the reader a beat to see the key at the exchange first.
        if (reduce) dispatch({ kind: 'deliver', type, to: matched });
        else later(() => dispatch({ kind: 'deliver', type, to: matched }), 550);
      }
      later(
        () => setArrival((a) => (a?.key === key ? null : a)),
        matched.length ? 1100 : 1500
      );

      if (byUser) {
        const now = performance.now();
        if (now - lastAnnounce.current > 1000) {
          lastAnnounce.current = now;
          setAnnouncement(
            matched.length
              ? `${type} routed to ${listQueues(matched)}.`
              : `No queue bound for ${type}, so the message is dropped.`
          );
        }
      }
    },
    [exchange, reduce, later]
  );

  // Autoplay until the reader takes over. Only while on screen.
  useEffect(() => {
    if (!inView || interacted || reduce) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(
        () => {
          const r = Math.random();
          // Dinner rush: mostly new orders.
          const type: EventType =
            r < 0.4
              ? 'order.placed'
              : r < 0.65
                ? 'order.delivered'
                : r < 0.85
                  ? 'payment.failed'
                  : 'user.signup';
          publish(type, false);
          next();
        },
        1600 + Math.random() * 400
      );
    };
    next();
    return () => clearTimeout(t);
  }, [inView, interacted, reduce, publish]);

  // Consumers. Under reduced motion they wait for the reader, so the still
  // frame stays readable until something is pressed.
  const consumersOn = inView && (!reduce || interacted);
  useEffect(() => {
    if (!consumersOn) return;
    const id = setInterval(
      () => dispatch({ kind: 'tick', now: performance.now() }),
      120
    );
    return () => clearInterval(id);
  }, [consumersOn]);

  const takeOver = () => setInteracted(true);

  const totalAcked = QUEUE_IDS.reduce((n, q) => n + state.acked[q], 0);
  const highlighted = arrival?.matched ?? [];

  return (
    <Frame
      title="RabbitMQ: the post office"
      icon={
        <SiRabbitmq aria-hidden className="h-4 w-4" style={{ color: RABBIT }} />
      }
      caption="Switch the exchange type and watch the same message land in different mailboxes."
    >
      <div ref={ref} className="mx-auto flex max-w-3xl flex-col gap-4">
        <LayoutGroup>
          <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
            {/* Producer */}
            <section
              aria-label="Producer"
              className="flex flex-col gap-2 md:w-36 md:shrink-0 md:justify-center"
            >
              <div className="flex items-baseline justify-between gap-2 md:flex-col md:items-start md:gap-0.5">
                <span className="text-sm font-medium">Tiffin checkout</span>
                <Label>publishes</Label>
              </div>
              <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
                {EVENT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-label={`Publish ${type}`}
                    onClick={() => {
                      takeOver();
                      publish(type, true);
                    }}
                    className="inline-flex min-w-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-left font-mono text-[11px] text-zinc-700 ring-1 ring-zinc-900/10 transition-colors hover:bg-zinc-100 active:bg-zinc-200 dark:text-zinc-300 dark:ring-white/10 dark:hover:bg-white/5 dark:active:bg-white/10"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'h-2 w-2 shrink-0 rounded-full',
                        eventStyle[type].dot
                      )}
                    />
                    <span className="truncate">{type}</span>
                  </button>
                ))}
              </div>
            </section>

            <Connector />

            {/* Exchange */}
            <section
              aria-label="Exchange"
              className="flex flex-col gap-2.5 rounded-xl bg-zinc-50 p-3 ring-1 ring-zinc-900/10 dark:bg-white/[0.03] dark:ring-white/10 md:w-48 md:shrink-0"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium">Exchange</span>
                <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                  tiffin.events
                </span>
              </div>
              <div
                role="group"
                aria-label="Exchange type"
                className="flex rounded-full bg-white p-0.5 ring-1 ring-zinc-900/10 dark:bg-black/20 dark:ring-white/10"
              >
                {EXCHANGE_TYPES.map((t) => (
                  <Control
                    key={t}
                    on={exchange === t}
                    label={`${t} exchange`}
                    onClick={() => {
                      takeOver();
                      setExchange(t);
                    }}
                    className={cn(
                      'flex-1 px-2 py-1',
                      exchange !== t && 'ring-0 dark:ring-0'
                    )}
                  >
                    {t}
                  </Control>
                ))}
              </div>
              <div className="flex min-h-[5.5rem] flex-col justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  {arrival ? (
                    <motion.div
                      key={arrival.key}
                      initial={reduce ? false : { opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        reduce
                          ? { opacity: 0, transition: { duration: 0 } }
                          : { opacity: 0 }
                      }
                      transition={{ duration: 0.25 }}
                      className="flex flex-col gap-1.5"
                    >
                      <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        Routing key
                      </span>
                      <span
                        className={cn(
                          'self-start rounded-lg px-2 py-0.5 font-mono text-[11px] ring-1',
                          eventStyle[arrival.type].chip,
                          !arrival.matched.length && 'line-through decoration-1'
                        )}
                      >
                        {arrival.type}
                      </span>
                      {arrival.matched.length > 0 ? (
                        <span className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
                          Copies to {listQueues(arrival.matched)}
                        </span>
                      ) : (
                        <span className="flex items-start gap-1 text-[11px] leading-snug text-zinc-700 dark:text-zinc-300">
                          <Ban
                            aria-hidden
                            className="mt-px h-3 w-3 shrink-0 text-[#B93D25] dark:text-[#F4A898]"
                          />
                          No queue bound for {arrival.type}, so the message is
                          dropped.
                        </span>
                      )}
                    </motion.div>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{
                        opacity: 0,
                        transition: { duration: reduce ? 0 : 0.15 },
                      }}
                      className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400"
                    >
                      Reads the routing key, then sorts a copy into each
                      matching mailbox.
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </section>

            <Connector />

            {/* Queues and consumers */}
            <section
              aria-label="Queues"
              className="flex min-w-0 flex-1 flex-col gap-2"
            >
              {QUEUE_IDS.map((q) => (
                <QueueRow
                  key={q}
                  id={q}
                  exchange={exchange}
                  messages={state.queues[q]}
                  working={state.working[q]}
                  acked={state.acked[q]}
                  paused={state.paused[q]}
                  lit={highlighted.includes(q)}
                  reduce={!!reduce}
                  onToggle={() => {
                    takeOver();
                    dispatch({ kind: 'toggle', queue: q });
                  }}
                />
              ))}
            </section>
          </div>
        </LayoutGroup>

        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {totalAcked} acked
            </span>{' '}
            and deleted. Nobody can read them again.
          </p>
          <AnimatePresence initial={false}>
            {!interacted && !reduce && (
              <motion.p
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[11px] text-zinc-600 dark:text-zinc-400"
              >
                Playing by itself. Press any button to take over.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </Frame>
  );
}

function Connector() {
  return (
    <div
      aria-hidden
      className="flex justify-center text-zinc-400 dark:text-zinc-500 md:items-center"
    >
      <ArrowDown className="h-4 w-4 md:hidden" />
      <ArrowRight className="hidden h-4 w-4 md:block" />
    </div>
  );
}

function QueueRow({
  id,
  exchange,
  messages,
  working,
  acked,
  paused,
  lit,
  reduce,
  onToggle,
}: {
  id: QueueId;
  exchange: ExchangeType;
  messages: Msg[];
  working: Working;
  acked: number;
  paused: boolean;
  lit: boolean;
  reduce: boolean;
  onToggle: () => void;
}) {
  const { consumer } = QUEUES[id];
  const shown = messages.slice(0, VISIBLE_CHIPS);
  const extra = messages.length - shown.length;
  const status = paused ? 'paused' : working ? 'processing' : 'waiting';

  return (
    <div className="flex flex-col gap-2 rounded-xl p-2.5 ring-1 ring-zinc-900/10 dark:ring-white/10">
      <div className="flex items-center gap-1.5">
        <Mailbox
          aria-hidden
          className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400"
        />
        <span className="text-xs font-medium">{id}</span>
        <span
          className={cn(
            'ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] ring-1 transition-colors duration-200',
            lit
              ? 'bg-[#FF6600]/10 text-[#B84A00] ring-[#FF6600]/50 dark:bg-[#FF6600]/15 dark:text-[#FFB27A] dark:ring-[#FF6600]/50'
              : 'text-zinc-600 ring-zinc-900/10 dark:text-zinc-400 dark:ring-white/10'
          )}
        >
          <span className="font-sans text-zinc-500 dark:text-zinc-500">
            {exchange === 'fanout' ? 'gets' : 'binds'}
          </span>
          {bindingLabel(id, exchange)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <ul
          aria-label={`${messages.length} waiting in ${id}`}
          className="flex min-h-[1.25rem] min-w-0 flex-1 flex-wrap items-center gap-1"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((m) => (
              <motion.li
                key={m.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, x: -8, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, x: 8, scale: 0.8 }
                }
                transition={{ duration: 0.25 }}
                title={m.type}
                className={cn(
                  'h-4 w-4 shrink-0 rounded-[5px] ring-1 ring-black/10 dark:ring-white/10',
                  eventStyle[m.type].dot
                )}
              >
                <span className="sr-only">{m.type}</span>
              </motion.li>
            ))}
            {extra > 0 && (
              <motion.li
                key="more"
                layout={!reduce}
                className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400"
              >
                +{extra}
              </motion.li>
            )}
          </AnimatePresence>
          {messages.length === 0 && (
            <li className="text-[11px] text-zinc-600 dark:text-zinc-400">
              empty
            </li>
          )}
        </ul>

        <button
          type="button"
          aria-pressed={paused}
          aria-label={`Pause ${consumer}, the ${id} consumer`}
          onClick={onToggle}
          className={cn(
            'relative flex w-32 shrink-0 items-center gap-2 rounded-xl px-2 py-1.5 text-left ring-1 transition-colors',
            paused
              ? 'bg-zinc-100 ring-zinc-900/20 dark:bg-white/10 dark:ring-white/20'
              : 'ring-zinc-900/10 hover:bg-zinc-50 dark:ring-white/10 dark:hover:bg-white/5'
          )}
        >
          <span className="relative flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border border-dashed border-zinc-900/20 dark:border-white/20">
            <AnimatePresence initial={false}>
              {working && (
                <motion.span
                  key={working.msg.id}
                  initial={reduce ? false : { opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reduce
                      ? { opacity: 0, transition: { duration: 0 } }
                      : { opacity: 0, scale: 0.4, y: -6 }
                  }
                  transition={{ duration: 0.3 }}
                  className={cn(
                    'absolute inset-0 rounded-[5px]',
                    eventStyle[working.msg.type].dot
                  )}
                />
              )}
            </AnimatePresence>
          </span>
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-xs font-medium">{consumer}</span>
            <span className="truncate text-[11px] text-zinc-600 dark:text-zinc-400">
              {status}
            </span>
          </span>
          <span className="shrink-0 text-right leading-tight">
            <span className="block font-mono text-xs tabular-nums">
              {acked}
            </span>
            <span className="block text-[10px] text-zinc-600 dark:text-zinc-400">
              acked
            </span>
          </span>
          {acked > 0 && !reduce && (
            <motion.span
              key={acked}
              aria-hidden
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="pointer-events-none absolute -top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-white px-1.5 text-[10px] font-medium text-marker-ink ring-1 ring-marker-ink/30 dark:bg-[#0d1410] dark:text-marker-badge dark:ring-marker-badge/30"
            >
              ack
              <Check className="h-2.5 w-2.5" />
            </motion.span>
          )}
        </button>
      </div>
    </div>
  );
}
