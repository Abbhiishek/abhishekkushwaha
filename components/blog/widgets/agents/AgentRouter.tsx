'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  FileText,
  Repeat,
  Split,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { cn } from '@/utils/cn';
import { Frame, Label } from '../Frame';
import { AutoplayHint, tone, type Tone } from './parts';

// Chapter one of "Ask Tiffin": before anything reaches the agent, a router
// decides how much machinery a message deserves. Most messages need a
// template or a fixed workflow; only open-ended ones earn the agent loop.

type PathId = 'template' | 'workflow' | 'agent';

const PATH_IDS: PathId[] = ['template', 'workflow', 'agent'];

const PATHS: Record<
  PathId,
  {
    name: string;
    icon: LucideIcon;
    tone: Tone;
    steps: string[];
    calls: string;
    latency: string;
    /** Relative cost, the template path being 1. */
    cost: number;
    costLabel: string;
  }
> = {
  template: {
    name: 'Template',
    icon: FileText,
    tone: 'ok',
    steps: ['Look up the order in code', 'Fill in a fixed reply'],
    calls: '1',
    latency: '~0.5 s',
    cost: 1,
    costLabel: '1×',
  },
  workflow: {
    name: 'Fixed workflow',
    icon: Workflow,
    tone: 'info',
    steps: ['Filter the menu in code', 'One model call writes the answer'],
    calls: '2',
    latency: '~2 s',
    cost: 4,
    costLabel: '~4×',
  },
  agent: {
    name: 'Agent loop',
    icon: Repeat,
    tone: 'warn',
    steps: ['Think, call a tool, observe', 'Repeat until done or capped'],
    calls: '4 to 10',
    latency: '~5 to 20 s',
    cost: 25,
    costLabel: '~25×',
  },
};

const MAX_COST = 25;

type Route = { path: PathId; intent: string; reason: string };

type Preset = { id: string; text: string; route: Route };

const PRESETS: Preset[] = [
  {
    id: 'where',
    text: 'Where is my order?',
    route: {
      path: 'template',
      intent: 'track_order',
      reason:
        'One lookup and a reply with a fixed shape. There is nothing to reason about.',
    },
  },
  {
    id: 'vegan',
    text: "What's vegan on the menu?",
    route: {
      path: 'workflow',
      intent: 'menu_question',
      reason:
        'The steps are known: filter the menu by tag, then one call to write it up.',
    },
  },
  {
    id: 'refund',
    text: 'Refund my late biryani',
    route: {
      path: 'agent',
      intent: 'refund_request',
      reason:
        'It has to find which order, check how late it was against policy, and ask before refunding. The steps depend on what it finds.',
    },
  },
  {
    id: 'plan',
    text: 'Plan my week of lunches under ₹1500',
    route: {
      path: 'agent',
      intent: 'meal_plan',
      reason:
        'Open-ended: search menus, juggle prices and tastes, revise. Nobody can script these steps in advance.',
    },
  },
];

/**
 * A stand-in for the real router, which would be a small classifier or a
 * cheap model call. Keyword rules are enough to show the idea.
 */
function classify(raw: string): Route {
  const t = raw.toLowerCase();
  // Whole words only, so "chocolate" does not read as "late".
  const has = (...words: string[]) =>
    words.some((w) => new RegExp(`\\b${w}`).test(t));
  if (has('where', 'track', 'status', 'eta\\b', 'how long', 'arriv')) {
    return {
      path: 'template',
      intent: 'track_order',
      reason: 'Reads like an order-status question: one lookup, fixed reply.',
    };
  }
  if (has('hi\\b', 'hello', 'hey\\b', 'thank') && t.length < 24) {
    return {
      path: 'template',
      intent: 'small_talk',
      reason: 'A greeting needs a friendly canned reply, not a model loop.',
    };
  }
  if (has('refund', 'late\\b', 'cold\\b', 'missing', 'wrong', 'cancel')) {
    return {
      path: 'agent',
      intent: 'refund_request',
      reason:
        'A complaint: it must find the order and check policy, and the steps depend on the answers.',
    };
  }
  if (
    has('menu', 'vegan', 'veg', 'spicy', 'gluten', 'allerg', 'price', 'open\\b')
  ) {
    return {
      path: 'workflow',
      intent: 'menu_question',
      reason: 'A menu question: filter in code, then one call to phrase it.',
    };
  }
  return {
    path: 'agent',
    intent: 'open_ended',
    reason:
      'No cheap path matched, so it goes to the agent, with its step and budget caps.',
  };
}

export function AgentRouter() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();

  const [selected, setSelected] = useState<string>(PRESETS[0].id);
  const [custom, setCustom] = useState<{ text: string; route: Route } | null>(
    null
  );
  const [draft, setDraft] = useState('');
  const [interacted, setInteracted] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [pulse, setPulse] = useState(0);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const active =
    selected === 'custom' && custom
      ? { text: custom.text, route: custom.route }
      : (PRESETS.find((p) => p.id === selected) ?? PRESETS[0]);
  const route = active.route;
  const path = PATHS[route.path];

  // Autoplay: cycle through Ben's messages while on screen.
  useEffect(() => {
    if (!inView || interacted || reduce) return;
    const id = setInterval(() => {
      setSelected((s) => {
        const i = PRESETS.findIndex((p) => p.id === s);
        return PRESETS[(i + 1) % PRESETS.length].id;
      });
      setPulse((n) => n + 1);
    }, 2800);
    return () => clearInterval(id);
  }, [inView, interacted, reduce]);

  const announce = (text: string, r: Route) =>
    setAnnouncement(
      `"${text}" goes to the ${PATHS[r.path].name.toLowerCase()}. ${r.reason}`
    );

  const pick = (p: Preset) => {
    setInteracted(true);
    setSelected(p.id);
    setPulse((n) => n + 1);
    announce(p.text, p.route);
  };

  const onChipKey = (e: KeyboardEvent, i: number) => {
    const delta =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    e.preventDefault();
    const n = (i + delta + PRESETS.length) % PRESETS.length;
    pick(PRESETS[n]);
    chipRefs.current[n]?.focus();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim().slice(0, 120);
    setInteracted(true);
    if (!text) return;
    const r = classify(text);
    setCustom({ text, route: r });
    setSelected('custom');
    setPulse((n) => n + 1);
    announce(text, r);
  };

  const checkedIndex = PRESETS.findIndex((p) => p.id === selected);

  return (
    <Frame
      title="Ask Tiffin: the router"
      icon={<Split aria-hidden className="h-4 w-4 text-zinc-500" />}
      caption="Most messages never need the agent. Send each one down the cheapest road that works."
    >
      <div ref={ref} className="mx-auto flex max-w-3xl flex-col gap-4">
        {/* Messages */}
        <section aria-label="Messages" className="flex flex-col gap-2">
          <Label>Ben types</Label>
          <div
            role="radiogroup"
            aria-label="Example messages"
            className="flex flex-wrap gap-1.5"
          >
            {PRESETS.map((p, i) => {
              const on = p.id === selected;
              return (
                <button
                  key={p.id}
                  ref={(el) => {
                    chipRefs.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on || (checkedIndex === -1 && i === 0) ? 0 : -1}
                  onClick={() => pick(p)}
                  onKeyDown={(e) => onChipKey(e, i)}
                  className={cn(
                    'rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors',
                    on
                      ? 'bg-zinc-900 text-white dark:bg-scene-cloud dark:text-zinc-900'
                      : 'text-zinc-700 ring-1 ring-zinc-900/15 hover:bg-zinc-100 dark:text-zinc-300 dark:ring-white/15 dark:hover:bg-white/10'
                  )}
                >
                  {p.text}
                </button>
              );
            })}
          </div>
          <form onSubmit={submit} className="flex min-w-0 gap-1.5">
            <label htmlFor="agent-router-input" className="sr-only">
              Type your own message
            </label>
            <input
              id="agent-router-input"
              value={draft}
              maxLength={120}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={() => setInteracted(true)}
              placeholder="Or type your own…"
              className="min-w-0 flex-1 rounded-xl bg-transparent px-3 py-1.5 text-xs text-zinc-800 outline-none ring-1 ring-zinc-900/15 placeholder:text-zinc-500 focus:ring-zinc-900/40 dark:text-zinc-200 dark:ring-white/15 dark:placeholder:text-zinc-500 dark:focus:ring-white/40"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-700 ring-1 ring-zinc-900/15 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:ring-white/15 dark:hover:bg-white/10"
            >
              Route it
            </button>
          </form>
        </section>

        {/* Router */}
        <section
          aria-label="Router decision"
          className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-3 ring-1 ring-zinc-900/10 dark:bg-white/[0.03] dark:ring-white/10"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-sm font-medium">Router</span>
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
              a small classifier, before any big model
            </span>
          </div>
          <motion.div
            key={pulse + selected}
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-1.5"
          >
            <p className="break-words text-xs text-zinc-800 dark:text-zinc-200">
              &ldquo;{active.text}&rdquo;
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                intent
              </span>
              <span className="rounded-md px-1.5 py-0.5 font-mono text-[11px] text-zinc-800 ring-1 ring-zinc-900/15 dark:text-zinc-200 dark:ring-white/15">
                {route.intent}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1',
                  tone[path.tone].chip
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    tone[path.tone].dot
                  )}
                />
                {path.name}
              </span>
            </div>
            <p className="text-xs leading-snug text-zinc-600 dark:text-zinc-400">
              {route.reason}
            </p>
          </motion.div>
        </section>

        <div
          aria-hidden
          className="-my-2 flex justify-center text-zinc-400 dark:text-zinc-500"
        >
          <ArrowDown className="h-4 w-4" />
        </div>

        {/* Lanes */}
        <section
          aria-label="Paths"
          className="grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {PATH_IDS.map((id) => (
            <Lane key={id} id={id} on={route.path === id} reduce={!!reduce} />
          ))}
        </section>

        <p className="text-center text-[11px] text-zinc-600 dark:text-zinc-400">
          Calls, latency and cost are illustrative, for a typical setup. Cost is
          relative to the template path.
        </p>

        <AutoplayHint show={!interacted && !reduce} />

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </Frame>
  );
}

function Lane({
  id,
  on,
  reduce,
}: {
  id: PathId;
  on: boolean;
  reduce: boolean;
}) {
  const p = PATHS[id];
  const Icon = p.icon;
  const t = tone[p.tone];
  return (
    <motion.div
      initial={false}
      animate={{ opacity: on ? 1 : 0.55 }}
      transition={{ duration: reduce ? 0 : 0.25 }}
      aria-current={on ? 'true' : undefined}
      className={cn(
        'flex flex-col gap-2.5 rounded-xl p-3 transition-shadow',
        on ? cn('ring-2', t.ring) : 'ring-1 ring-zinc-900/10 dark:ring-white/10'
      )}
    >
      <div className="flex items-center gap-1.5">
        <Icon
          aria-hidden
          className={cn(
            'h-3.5 w-3.5 shrink-0',
            on ? t.text : 'text-zinc-500 dark:text-zinc-400'
          )}
        />
        <span className="text-xs font-medium">{p.name}</span>
        {on && (
          <span className={cn('ml-auto text-[11px] font-medium', t.text)}>
            chosen
          </span>
        )}
      </div>
      <ol className="flex flex-col gap-1">
        {p.steps.map((s, i) => (
          <li
            key={s}
            className="flex gap-1.5 text-[11px] leading-snug text-zinc-700 dark:text-zinc-300"
          >
            <span className="font-mono text-zinc-500 dark:text-zinc-400">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <dl className="mt-auto grid grid-cols-3 gap-1 border-t border-zinc-900/5 pt-2 dark:border-white/5">
        <Stat label="LLM calls" value={p.calls} />
        <Stat label="Latency" value={p.latency} />
        <Stat label="Cost" value={p.costLabel} />
      </dl>
      <div
        aria-hidden
        className="h-1 overflow-hidden rounded-full bg-zinc-900/[0.07] dark:bg-white/10"
      >
        <div
          className={cn('h-full rounded-full', on ? t.dot : 'bg-zinc-400')}
          style={{ width: `${Math.max(4, (p.cost / MAX_COST) * 100)}%` }}
        />
      </div>
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-[10px] text-zinc-600 dark:text-zinc-400">{label}</dt>
      <dd className="font-mono text-[11px] tabular-nums text-zinc-800 dark:text-zinc-200">
        {value}
      </dd>
    </div>
  );
}
