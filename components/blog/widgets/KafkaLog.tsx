'use client';

import { cn } from '@/utils/cn';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import { BookOpen, Minus, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useReducer, useRef, useState } from 'react';
import { SiApachekafka } from 'react-icons/si';
import { Control, Frame, Label } from './Frame';
import { customers } from './events';

// The Kafka chapter of the Tiffin story. Topic `orders` is a diary: every
// order is appended to a partition and kept. Two consumer groups read the
// same pages, each with its own bookmark (offset), and analytics can turn
// back to the first page while billing carries on.

type Customer = (typeof customers)[number];

/** Cell colour means customer. Same hues as the event colours, used quietly. */
const customerStyle: Record<Customer, { dot: string; cell: string }> = {
  Asha: {
    dot: 'bg-[#6FA55A]',
    cell: 'bg-[#6FA55A]/20 ring-[#6FA55A]/50 text-[#3F6B2E] dark:bg-[#6FA55A]/25 dark:text-[#CFE3BA]',
  },
  Ben: {
    dot: 'bg-[#3B82C4]',
    cell: 'bg-[#3B82C4]/20 ring-[#3B82C4]/50 text-[#1F5A91] dark:bg-[#3B82C4]/25 dark:text-[#B9D8F3]',
  },
  Chen: {
    dot: 'bg-[#D49A1F]',
    cell: 'bg-[#D49A1F]/20 ring-[#D49A1F]/50 text-[#7A560E] dark:bg-[#D49A1F]/25 dark:text-[#F0D69A]',
  },
};

/** A stand-in for hash(key) % 3: fixed, so the same key always lands in the same place. */
const partitionOf: Record<Customer, number> = { Asha: 0, Ben: 1, Chen: 2 };

/** Marker colours per consumer group. */
const groupStyle = {
  billing: {
    fill: 'text-zinc-800 dark:text-zinc-200',
    dot: 'bg-zinc-800 dark:bg-zinc-200',
  },
  analytics: {
    fill: 'text-[#0F8A85] dark:text-[#5CCFC7]',
    dot: 'bg-[#0F8A85] dark:bg-[#5CCFC7]',
  },
} as const;

const PARTITIONS = [0, 1, 2] as const;
const MAX_STORED = 200;
const MAX_CONSUMERS = 4;
const LANE = 14; // marker lane height above and below each row
const LABEL_W = 28;
const EDGE_W = 14;

type Partition = { base: number; cells: Customer[] };
type State = {
  parts: Partition[];
  billing: number[];
  analytics: number[];
  consumers: number;
  rebalancing: boolean;
};

type Action =
  | { type: 'produce'; customer: Customer; billingKeepsUp: boolean }
  | { type: 'billingTick' }
  | { type: 'analyticsTick' }
  | { type: 'consumers'; n: number; rebalancing: boolean }
  | { type: 'rebalanced' }
  | { type: 'replay' };

const endOf = (p: Partition) => p.base + p.cells.length;

const fill = (c: Customer, n: number) => Array.from({ length: n }, () => c);

// Deterministic opening frame (also the reduced-motion still): some history
// in every partition, billing caught up, analytics behind.
const initialState: State = {
  parts: [
    { base: 0, cells: fill('Asha', 14) },
    { base: 0, cells: fill('Ben', 11) },
    { base: 0, cells: fill('Chen', 12) },
  ],
  billing: [14, 11, 12],
  analytics: [3, 6, 8],
  consumers: 2,
  rebalancing: false,
};

/** Range-free round robin: partition p goes to consumer p % n. */
const ownerOf = (p: number, n: number) => p % n;

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'produce': {
      const i = partitionOf[a.customer];
      const parts = s.parts.slice();
      let { base, cells } = parts[i];
      cells = [...cells, a.customer];
      if (cells.length > MAX_STORED) {
        const drop = cells.length - MAX_STORED;
        cells = cells.slice(drop);
        base += drop;
      }
      parts[i] = { base, cells };
      const clamp = (o: number[]) =>
        o.map((v, p) => Math.max(v, parts[p].base));
      const billing = clamp(s.billing);
      if (a.billingKeepsUp) billing[i] = endOf(parts[i]);
      return { ...s, parts, billing, analytics: clamp(s.analytics) };
    }
    case 'billingTick': {
      if (s.rebalancing) return s;
      const billing = s.billing.slice();
      let moved = false;
      const active = Math.min(s.consumers, PARTITIONS.length);
      for (let c = 0; c < active; c++) {
        // Each consumer reads one event per tick from its most-behind partition.
        let pick = -1;
        let most = 0;
        for (const p of PARTITIONS) {
          if (ownerOf(p, s.consumers) !== c) continue;
          const lag = endOf(s.parts[p]) - billing[p];
          if (lag > most) {
            most = lag;
            pick = p;
          }
        }
        if (pick >= 0) {
          billing[pick] += 1;
          moved = true;
        }
      }
      return moved ? { ...s, billing } : s;
    }
    case 'analyticsTick': {
      let pick = -1;
      let most = 0;
      for (const p of PARTITIONS) {
        const lag = endOf(s.parts[p]) - s.analytics[p];
        if (lag > most) {
          most = lag;
          pick = p;
        }
      }
      if (pick < 0) return s;
      const analytics = s.analytics.slice();
      analytics[pick] += 1;
      return { ...s, analytics };
    }
    case 'consumers':
      return { ...s, consumers: a.n, rebalancing: a.rebalancing };
    case 'rebalanced':
      return { ...s, rebalancing: false };
    case 'replay':
      return { ...s, analytics: s.parts.map((p) => p.base) };
  }
}

function totalLag(parts: Partition[], offsets: number[]) {
  return parts.reduce((sum, p, i) => sum + (endOf(p) - offsets[i]), 0);
}

/** Visible cells and their spacing, from the measured width of the log. */
function useWindowSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ visible: 9, pitch: 28 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = (w: number) => {
      const pitch = w >= 420 ? 32 : 28;
      const room = w - LABEL_W - EDGE_W - 6;
      const visible = Math.max(4, Math.min(9, Math.floor(room / pitch)));
      setSize((prev) =>
        prev.visible === visible && prev.pitch === pitch
          ? prev
          : { visible, pitch }
      );
    };
    const ro = new ResizeObserver(([entry]) =>
      measure(entry.contentRect.width)
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, ...size };
}

export function KafkaLog() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.25 });
  const reduce = useReducedMotion() ?? false;
  const [state, dispatch] = useReducer(reducer, initialState);
  const [interacted, setInteracted] = useState(false);
  const [route, setRoute] = useState<{ customer: Customer; n: number } | null>(
    null
  );
  const [announcement, setAnnouncement] = useState('');
  const rebalanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { ref: logRef, visible, pitch } = useWindowSize();
  const cell = pitch - 4;

  // Consumers read whenever the widget is on screen.
  useEffect(() => {
    if (!inView || reduce) return;
    const billing = setInterval(() => dispatch({ type: 'billingTick' }), 520);
    const analytics = setInterval(
      () => dispatch({ type: 'analyticsTick' }),
      760
    );
    return () => {
      clearInterval(billing);
      clearInterval(analytics);
    };
  }, [inView, reduce]);

  // Orders arrive by themselves until the reader takes over.
  useEffect(() => {
    if (!inView || reduce || interacted) return;
    const id = setInterval(() => {
      const customer = customers[Math.floor(Math.random() * customers.length)];
      dispatch({ type: 'produce', customer, billingKeepsUp: false });
      setRoute((r) => ({ customer, n: (r?.n ?? 0) + 1 }));
    }, 1300);
    return () => clearInterval(id);
  }, [inView, reduce, interacted]);

  useEffect(
    () => () => {
      if (rebalanceTimer.current) clearTimeout(rebalanceTimer.current);
    },
    []
  );

  const produce = (customer: Customer) => {
    setInteracted(true);
    const p = partitionOf[customer];
    const offset = endOf(state.parts[p]);
    dispatch({ type: 'produce', customer, billingKeepsUp: reduce });
    setRoute((r) => ({ customer, n: (r?.n ?? 0) + 1 }));
    setAnnouncement(
      `${customer}'s order appended to partition ${p} at offset ${offset}.`
    );
  };

  const setConsumers = (n: number) => {
    setInteracted(true);
    if (rebalanceTimer.current) clearTimeout(rebalanceTimer.current);
    dispatch({ type: 'consumers', n, rebalancing: !reduce });
    if (!reduce) {
      rebalanceTimer.current = setTimeout(
        () => dispatch({ type: 'rebalanced' }),
        1000
      );
    }
    const idle = n > PARTITIONS.length ? ` Consumer ${n} is idle.` : '';
    setAnnouncement(
      `Billing rebalanced to ${n} consumer${n === 1 ? '' : 's'}.${idle}`
    );
  };

  const replay = () => {
    setInteracted(true);
    dispatch({ type: 'replay' });
    setAnnouncement(
      'Analytics bookmark moved back to the first stored event on every partition. Billing is unchanged.'
    );
  };

  const billingLag = totalLag(state.parts, state.billing);
  const analyticsLag = totalLag(state.parts, state.analytics);
  const routed = route ? partitionOf[route.customer] : -1;

  return (
    <Frame
      icon={<SiApachekafka aria-hidden className="h-4 w-4" />}
      title="Kafka: the diary"
      caption="Each group keeps its own bookmark. Replay analytics and billing never notices."
    >
      <div ref={rootRef} className="flex flex-col gap-4">
        {/* Producer */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <Label>Producer</Label>
            {!interacted && !reduce && (
              <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                Playing by itself. Press any button to take over.
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {customers.map((c) => (
              <Control
                key={c}
                onClick={() => produce(c)}
                label={`${c} places an order`}
              >
                <span
                  aria-hidden
                  className={cn('h-2 w-2 rounded-full', customerStyle[c].dot)}
                />
                {c} orders
              </Control>
            ))}
          </div>
          <div className="flex h-5 items-center gap-1.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
            {route ? (
              <motion.span
                key={route.n}
                initial={reduce ? false : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-1.5"
              >
                <span>
                  key{' '}
                  <span className="text-zinc-900 dark:text-zinc-100">
                    {route.customer}
                  </span>
                </span>
                <span aria-hidden>→</span>
                <span>hash</span>
                <span aria-hidden>→</span>
                <span className="rounded bg-zinc-100 px-1 text-zinc-900 dark:bg-white/10 dark:text-zinc-100">
                  P{partitionOf[route.customer]}
                </span>
              </motion.span>
            ) : (
              <span>
                The key is hashed to pick a partition. Same key, same partition.
              </span>
            )}
          </div>
        </div>

        {/* Topic */}
        <div className="flex flex-col gap-2 rounded-xl p-3 ring-1 ring-black/5 dark:ring-white/10">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <BookOpen aria-hidden className="h-3.5 w-3.5 text-zinc-500" />
              Topic <span className="font-mono">orders</span>
            </span>
            <span className="flex items-center gap-2 text-[11px] text-zinc-600 dark:text-zinc-400">
              Colour is the customer
              {customers.map((c) => (
                <span key={c} className="flex items-center gap-1">
                  <span
                    aria-hidden
                    className={cn('h-2 w-2 rounded-sm', customerStyle[c].dot)}
                  />
                  {c}
                </span>
              ))}
            </span>
          </div>

          <div ref={logRef} className="flex flex-col">
            {PARTITIONS.map((p) => (
              <PartitionRow
                key={p}
                index={p}
                part={state.parts[p]}
                billing={state.billing[p]}
                analytics={state.analytics[p]}
                visible={visible}
                pitch={pitch}
                cell={cell}
                reduce={reduce}
                highlight={routed === p}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-600 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <Pointer className={groupStyle.analytics.fill} down />
              analytics bookmark
            </span>
            <span className="flex items-center gap-1">
              <Pointer className={groupStyle.billing.fill} />
              billing bookmark
            </span>
            <span className="flex items-center gap-1">
              <span aria-hidden className="font-mono">
                …
              </span>
              earlier events, still stored
            </span>
          </div>
        </div>

        {/* Consumer groups */}
        <div className="grid gap-3 sm:grid-cols-2">
          <GroupPanel
            name="billing"
            lag={billingLag}
            offsets={state.billing}
            status={state.rebalancing ? 'rebalancing…' : null}
          >
            <div className="flex items-center gap-2">
              <Control
                label="Remove a billing consumer"
                disabled={state.consumers <= 1}
                onClick={() => setConsumers(state.consumers - 1)}
                className="h-7 w-7 px-0"
              >
                <Minus aria-hidden className="h-3.5 w-3.5" />
              </Control>
              <span className="text-xs tabular-nums text-zinc-700 dark:text-zinc-300">
                {state.consumers} consumer{state.consumers === 1 ? '' : 's'}
              </span>
              <Control
                label="Add a billing consumer"
                disabled={state.consumers >= MAX_CONSUMERS}
                onClick={() => setConsumers(state.consumers + 1)}
                className="h-7 w-7 px-0"
              >
                <Plus aria-hidden className="h-3.5 w-3.5" />
              </Control>
            </div>
            <ul className="flex flex-wrap gap-1.5">
              {Array.from({ length: state.consumers }, (_, c) => {
                const owned = PARTITIONS.filter(
                  (p) => ownerOf(p, state.consumers) === c
                );
                return (
                  <ConsumerChip
                    key={c}
                    name={`C${c + 1}`}
                    owned={owned}
                    dim={state.rebalancing}
                  />
                );
              })}
            </ul>
          </GroupPanel>

          <GroupPanel
            name="analytics"
            lag={analyticsLag}
            offsets={state.analytics}
          >
            <ul className="flex flex-wrap gap-1.5">
              <ConsumerChip name="A1" owned={[...PARTITIONS]} />
            </ul>
            <div>
              <Control label="Replay analytics from the start" onClick={replay}>
                <RotateCcw aria-hidden className="h-3.5 w-3.5" />
                Replay from the start
              </Control>
            </div>
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              Reads slower. Feeds the new recommendation model.
            </span>
          </GroupPanel>
        </div>

        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          Reading doesn&apos;t delete anything. Each group keeps its own
          bookmark.
        </p>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </Frame>
  );
}

function PartitionRow({
  index,
  part,
  billing,
  analytics,
  visible,
  pitch,
  cell,
  reduce,
  highlight,
}: {
  index: number;
  part: Partition;
  billing: number;
  analytics: number;
  visible: number;
  pitch: number;
  cell: number;
  reduce: boolean;
  highlight: boolean;
}) {
  const end = endOf(part);
  const from = Math.max(part.base, end - visible);
  const earlier = from > part.base;
  const shown = part.cells.slice(from - part.base);
  const width = visible * pitch;
  const slide = reduce
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 320, damping: 32 };

  return (
    <div
      role="group"
      aria-label={`Partition ${index}: ${end} events, offsets ${part.base} to ${end - 1}. Billing at ${billing}, analytics at ${analytics}.`}
      className="flex items-center"
    >
      <span
        className={cn(
          'shrink-0 font-mono text-[11px] transition-colors',
          highlight
            ? 'font-semibold text-zinc-900 dark:text-zinc-100'
            : 'text-zinc-600 dark:text-zinc-400'
        )}
        style={{ width: LABEL_W }}
      >
        P{index}
      </span>
      <span
        aria-hidden
        title={earlier ? 'Earlier events still stored' : undefined}
        className="shrink-0 text-center font-mono text-[11px] text-zinc-600 dark:text-zinc-400"
        style={{ width: EDGE_W }}
      >
        {earlier ? '…' : ''}
      </span>
      <div
        className="relative shrink-0"
        style={{ width: width + 4, height: LANE * 2 + cell }}
      >
        {/* analytics bookmark, above the row */}
        <Bookmark
          offset={analytics}
          from={from}
          end={end}
          pitch={pitch}
          top={0}
          down
          className={groupStyle.analytics.fill}
          transition={slide}
        />
        <div
          aria-hidden
          className={cn(
            'absolute left-0 overflow-hidden',
            earlier &&
              'border-l border-dashed border-zinc-400 dark:border-zinc-600'
          )}
          style={{ top: LANE, height: cell, width }}
        >
          <AnimatePresence initial={false}>
            {shown.map((c, i) => {
              const offset = from + i;
              return (
                <motion.div
                  key={offset}
                  initial={
                    reduce
                      ? false
                      : { x: (i + 1) * pitch, opacity: 0, scale: 0.6 }
                  }
                  animate={{ x: i * pitch, opacity: 1, scale: 1 }}
                  exit={
                    reduce
                      ? { opacity: 0, transition: { duration: 0 } }
                      : { x: -pitch, opacity: 0 }
                  }
                  transition={slide}
                  className={cn(
                    'absolute left-0 top-0 grid place-items-center rounded-md font-mono text-[9px] tabular-nums ring-1 ring-inset',
                    customerStyle[c].cell
                  )}
                  style={{ width: cell, height: cell }}
                >
                  {offset}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        {/* billing bookmark, below the row */}
        <Bookmark
          offset={billing}
          from={from}
          end={end}
          pitch={pitch}
          top={LANE + cell}
          className={groupStyle.billing.fill}
          transition={slide}
        />
      </div>
    </div>
  );
}

/** A group's committed offset: sits on the boundary before the next unread event. */
function Bookmark({
  offset,
  from,
  end,
  pitch,
  top,
  down,
  className,
  transition,
}: {
  offset: number;
  from: number;
  end: number;
  pitch: number;
  top: number;
  down?: boolean;
  className: string;
  transition: object;
}) {
  const pinned = offset < from;
  const x = pinned ? 0 : Math.max(0, (offset - from) * pitch - 2);
  return (
    <motion.div
      aria-hidden
      className={cn('absolute left-0 flex items-center gap-1', className)}
      style={{ top, height: LANE }}
      initial={false}
      animate={{ x: x - 4 }}
      transition={transition}
    >
      <Pointer down={down} />
      {pinned && (
        <span className="whitespace-nowrap font-mono text-[10px] leading-none">
          lag {end - offset}
        </span>
      )}
    </motion.div>
  );
}

function Pointer({ down, className }: { down?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 8 7"
      className={cn('h-[7px] w-2 shrink-0', className)}
      fill="currentColor"
    >
      <path d={down ? 'M0 0h8L4 7z' : 'M4 0l4 7H0z'} />
    </svg>
  );
}

function GroupPanel({
  name,
  lag,
  offsets,
  status,
  children,
}: {
  name: keyof typeof groupStyle;
  lag: number;
  offsets: number[];
  status?: string | null;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={`Consumer group ${name}`}
      className="flex flex-col gap-2.5 rounded-xl p-3 ring-1 ring-black/5 dark:ring-white/10"
    >
      <header className="flex items-center gap-2">
        <span
          aria-hidden
          className={cn('h-2 w-2 rounded-full', groupStyle[name].dot)}
        />
        <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
          Group <span className="font-mono">{name}</span>
        </span>
        {status && (
          <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
            {status}
          </span>
        )}
        <span className="ml-auto text-[11px] tabular-nums text-zinc-600 dark:text-zinc-400">
          lag {lag}
        </span>
      </header>
      <span className="font-mono text-[11px] tabular-nums text-zinc-600 dark:text-zinc-400">
        at {offsets.map((o, p) => `P${p} ${o}`).join(' · ')}
      </span>
      {children}
    </section>
  );
}

function ConsumerChip({
  name,
  owned,
  dim,
}: {
  name: string;
  owned: readonly number[];
  dim?: boolean;
}) {
  const idle = owned.length === 0;
  return (
    <li
      className={cn(
        'rounded-md px-2 py-1 font-mono text-[11px] ring-1 ring-zinc-900/10 transition-opacity dark:ring-white/15',
        idle
          ? 'text-zinc-600 dark:text-zinc-400'
          : 'text-zinc-800 dark:text-zinc-200',
        dim && 'opacity-50'
      )}
    >
      {name} · {idle ? 'idle' : owned.map((p) => `P${p}`).join(', ')}
    </li>
  );
}
