'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { Bot, Coins, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { Control, Frame, Label } from '../Frame';
import { DemoHint, Segmented } from './Segmented';

// The coupon endpoint during the Diwali sale. The gateway keeps a token bucket
// for each client: tokens drip in at a steady rate up to a capacity, every
// request spends one, and an empty bucket means 429 Too Many Requests. A
// person tapping now and then never notices; a bot's burst drains it at once.

type Line = {
  n: number;
  burst: boolean;
  ok: boolean;
  left: number;
  retry: number;
};

type W = {
  tokens: number;
  /** Clock time (s) the bucket was last topped up. */
  last: number;
  cap: number;
  rate: number;
  log: Line[];
  n: number;
  allowed: number;
  rejected: number;
  burstLeft: number;
  burstByUser: boolean;
  burstOk: number;
  burstNo: number;
  script: number | null;
  note: string;
};

const BURST = 10;
const TICK = 0.05;
const LOG = 7;

const CAPS = [3, 5, 10].map((v) => ({ value: v, label: String(v) }));
const RATES = [1, 2, 5].map((v) => ({ value: v, label: `${v} per s` }));

function fresh(cap = 5, rate = 1, now = 0): W {
  return {
    tokens: cap,
    last: now,
    cap,
    rate,
    log: [],
    n: 0,
    allowed: 0,
    rejected: 0,
    burstLeft: 0,
    burstByUser: false,
    burstOk: 0,
    burstNo: 0,
    script: null,
    note: '',
  };
}

/** Top the bucket up for the time that has passed. */
function refill(w: W, now: number): W {
  const dt = Math.max(0, now - w.last);
  return { ...w, tokens: Math.min(w.cap, w.tokens + dt * w.rate), last: now };
}

/** One request arrives: spend a token or turn it away with a 429. */
function request(w0: W, now: number, burst: boolean): W {
  const w = refill(w0, now);
  const ok = w.tokens >= 1;
  const tokens = ok ? w.tokens - 1 : w.tokens;
  const line: Line = {
    n: w.n + 1,
    burst,
    ok,
    left: Math.floor(tokens),
    retry: ok ? 0 : (1 - tokens) / w.rate,
  };
  return {
    ...w,
    tokens,
    n: w.n + 1,
    allowed: w.allowed + (ok ? 1 : 0),
    rejected: w.rejected + (ok ? 0 : 1),
    burstOk: w.burstOk + (burst && ok ? 1 : 0),
    burstNo: w.burstNo + (burst && !ok ? 1 : 0),
    log: [line, ...w.log].slice(0, LOG),
  };
}

function startBurst(w: W, byUser: boolean): W {
  return {
    ...w,
    burstLeft: BURST,
    burstByUser: byUser,
    burstOk: 0,
    burstNo: 0,
  };
}

const burstNote = (w: W) =>
  `Burst of ${BURST}: ${w.burstOk} allowed, ${w.burstNo} rejected with 429.`;

function singleNote(w: W) {
  const l = w.log[0];
  if (!l) return '';
  return l.ok
    ? `Allowed. ${l.left} ${l.left === 1 ? 'token' : 'tokens'} left.`
    : `429 Too Many Requests. The bucket is empty; the next token arrives in ${l.retry.toFixed(1)} seconds.`;
}

/** Seconds since this widget first needed a clock. Read only in effects and handlers. */
function clockOf(t0: { current: number | null }) {
  if (t0.current === null) t0.current = performance.now();
  return (performance.now() - t0.current) / 1000;
}

/** The still frame: two taps, then a bot's burst drains the bucket. */
const STILL: W = (() => {
  let w = fresh(5, 1, 0);
  w = request(w, 0, false);
  w = request(w, 0, false);
  for (let k = 0; k < BURST; k++) w = request(w, 0, true);
  return w;
})();

// The demo, on its own clock: a customer taps now and then, a bot bursts.
const SCRIPT: [number, 'tap' | 'burst'][] = [
  [0.8, 'tap'],
  [2.2, 'tap'],
  [3.6, 'tap'],
  [5.0, 'burst'],
  [7.4, 'tap'],
  [8.6, 'tap'],
  [10.4, 'tap'],
  [12.2, 'tap'],
];
const LAP = 14.5;

/**
 * A token bucket guarding POST /coupons/apply. Set its size and refill rate,
 * then send requests one at a time or let a bot fire a burst.
 */
export function RateLimitBucket() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [w, setW] = useState<W>(STILL);
  const [touched, setTouched] = useState(false);
  const autoplay = !touched && !reduce;
  const t0 = useRef<number | null>(null);

  const ticking =
    inView && !reduce && (autoplay || w.burstLeft > 0 || w.tokens < w.cap);

  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => {
      const now = clockOf(t0);
      setW((p) => {
        let s = p;
        if (autoplay && s.script === null) {
          s = { ...fresh(5, 1, now), script: 0 };
        }
        if (s.script !== null) {
          const from = s.script;
          const to = from + TICK;
          if (to >= LAP) return { ...fresh(5, 1, now), script: 0 };
          for (const [at, what] of SCRIPT) {
            if (at > from && at <= to) {
              s =
                what === 'tap' ? request(s, now, false) : startBurst(s, false);
            }
          }
          s = { ...s, script: to };
        }
        s = refill(s, now);
        if (s.burstLeft > 0) {
          s = request(s, now, true);
          s = { ...s, burstLeft: s.burstLeft - 1 };
          if (s.burstLeft === 0 && s.burstByUser)
            s = { ...s, note: burstNote(s) };
        }
        return s;
      });
    }, TICK * 1000);
    return () => clearInterval(id);
  }, [ticking, autoplay]);

  // Every control takes over from the demo and leaves the demo's clock behind.
  const act = (fn: (s: W, now: number) => W) => {
    setTouched(true);
    const now = clockOf(t0);
    setW((p) => {
      // Arriving from the still frame or the demo: start from a full bucket.
      const base =
        p.script !== null || p === STILL
          ? { ...fresh(p.cap, p.rate, now), script: null }
          : p;
      return fn(base, now);
    });
  };

  const send = () =>
    act((s, now) => {
      const next = request(s, now, false);
      return { ...next, note: singleNote(next) };
    });

  const burst = () =>
    act((s, now) => {
      if (!reduce) return startBurst(s, true);
      let x = startBurst(s, true);
      for (let k = 0; k < BURST; k++) x = request(x, now, true);
      return { ...x, burstLeft: 0, note: burstNote(x) };
    });

  const setCap = (cap: number) =>
    act((s, now) => {
      const r = refill(s, now);
      return {
        ...r,
        cap,
        tokens: Math.min(cap, r.tokens),
        note: `Bucket holds ${cap} tokens.`,
      };
    });

  const setRate = (rate: number) =>
    act((s, now) => ({
      ...refill(s, now),
      rate,
      note: `Refills ${rate} ${rate === 1 ? 'token' : 'tokens'} per second.`,
    }));

  const whole = Math.floor(w.tokens + 1e-9);
  const partial = w.tokens - whole;
  const empty = whole === 0;

  return (
    <Frame
      title="Token bucket on POST /coupons/apply"
      icon={<Coins size={15} aria-hidden className="text-zinc-500" />}
      caption="Bursts are fine. Floods are not."
    >
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-x-5 gap-y-3">
          <div className="flex flex-col gap-1.5">
            <Label>Capacity</Label>
            <Segmented
              label="Bucket capacity"
              size="sm"
              value={w.cap}
              options={CAPS}
              onChange={setCap}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Refill rate</Label>
            <Segmented
              label="Refill rate"
              size="sm"
              value={w.rate}
              options={RATES}
              onChange={setRate}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,13rem)_1fr]">
          {/* The bucket */}
          <div
            className={cn(
              'flex flex-col gap-3 rounded-xl p-3 ring-1',
              empty
                ? 'bg-[#E8553D]/5 ring-[#E8553D]/40'
                : 'bg-zinc-50 ring-black/10 dark:bg-white/[0.03] dark:ring-white/10'
            )}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium">Bucket</span>
              <span
                className={cn(
                  'font-mono text-xs tabular-nums',
                  empty
                    ? 'text-[#B93D25] dark:text-[#F4A898]'
                    : 'text-zinc-600 dark:text-zinc-400'
                )}
              >
                {whole} of {w.cap} tokens
              </span>
            </div>
            <div
              className="flex flex-wrap gap-1.5"
              role="img"
              aria-label={`${whole} of ${w.cap} tokens in the bucket`}
            >
              {Array.from({ length: w.cap }, (_, k) => {
                const full = k < whole;
                const filling = k === whole && partial > 0;
                return (
                  <span
                    key={k}
                    className="relative h-5 w-5 overflow-hidden rounded-full bg-white ring-1 ring-inset ring-zinc-300 dark:bg-white/5 dark:ring-white/15"
                  >
                    {(full || filling) && (
                      <span
                        className="absolute inset-x-0 bottom-0 bg-[#6FA55A]"
                        style={{ height: full ? '100%' : `${partial * 100}%` }}
                      />
                    )}
                  </span>
                );
              })}
            </div>
            <p className="text-[11px] leading-snug text-zinc-600 dark:text-zinc-400">
              One token drips in every {(1 / w.rate).toFixed(1)} s, up to{' '}
              {w.cap}. Each request spends one.
              {reduce && ' Tokens are counted when a request arrives.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <Control onClick={send} className="px-3">
                <Send size={12} aria-hidden />
                Send request
              </Control>
              <Control
                onClick={burst}
                disabled={w.burstLeft > 0 && w.script === null}
                className="px-3"
              >
                <Bot size={12} aria-hidden />
                Bot burst
              </Control>
            </div>
          </div>

          {/* The log */}
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                Gateway log
              </span>
              <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
                {w.allowed} allowed · {w.rejected} rejected
              </span>
            </div>
            <ol className="flex min-h-[10.5rem] flex-col divide-y divide-black/5 rounded-xl font-mono text-[11px] ring-1 ring-black/10 dark:divide-white/5 dark:ring-white/10">
              {w.log.length === 0 && (
                <li className="px-3 py-2 font-sans text-xs text-zinc-600 dark:text-zinc-400">
                  No requests yet.
                </li>
              )}
              {w.log.map((l) => (
                <li
                  key={l.n}
                  className="grid grid-cols-[2.25rem_auto_1fr] items-center gap-x-2 px-3 py-1.5"
                >
                  <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
                    #{l.n}
                  </span>
                  <span
                    className={cn(
                      'rounded px-1.5 py-px tabular-nums ring-1',
                      l.ok
                        ? 'bg-[#6FA55A]/15 text-[#3F6B2E] ring-[#6FA55A]/40 dark:text-[#BCD6A0]'
                        : 'bg-[#E8553D]/15 text-[#B93D25] ring-[#E8553D]/40 dark:text-[#F4A898]'
                    )}
                  >
                    {l.ok ? '200' : '429'}
                  </span>
                  <span className="flex min-w-0 items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                    {l.burst && (
                      <Bot
                        size={11}
                        aria-label="from the bot"
                        className="shrink-0 text-zinc-500"
                      />
                    )}
                    <span className="truncate">
                      {l.ok
                        ? `allowed, ${l.left} left`
                        : `rejected, retry in ${l.retry.toFixed(1)} s`}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <DemoHint show={autoplay} />

        <p aria-live="polite" className="sr-only">
          {w.note}
        </p>
      </div>
    </Frame>
  );
}
