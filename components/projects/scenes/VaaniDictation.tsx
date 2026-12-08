'use client';

import { cn } from '@/utils/cn';
import { AnimatePresence, motion } from 'framer-motion';
import { Hash, Mail, SquareTerminal } from 'lucide-react';
import { progress, useLoop } from './useLoop';

const LAP = 8.6;

// One app per lap. `raw` is what Whisper hears; `clean` is what gets pasted.
const apps = [
  {
    id: 'chat',
    icon: Hash,
    name: 'Team chat',
    raw: 'um can we move the launch to monday qa needs one more day',
    clean: 'Can we move the launch to Monday? QA needs one more day.',
  },
  {
    id: 'mail',
    icon: Mail,
    name: 'Mail',
    raw: 'hi riya the deck is ready i will send the final numbers by five pm',
    clean: 'Hi Riya, the deck is ready. I’ll send the final numbers by 5 pm.',
  },
  {
    id: 'term',
    icon: SquareTerminal,
    name: 'Terminal',
    raw: 'fix retry logic in the payment queue',
    clean: 'Fix retry logic in the payment queue',
  },
] as const;

// Beats within a lap (seconds).
const HOLD = 0.5;
const RELEASE = 3.6;
const PASTE = 4.3;
const SWITCH = LAP - 0.5;

/**
 * VaaniFlow on a small desktop. Each lap: hold the shortcut, speak (the pill
 * listens and shows the raw words), release, and the cleaned text lands in
 * whatever app is focused. Then the next app.
 */
export function VaaniDictation() {
  const { ref, t, cycle } = useLoop(LAP, 6.5);
  const app = apps[cycle % apps.length];
  const listening = t >= HOLD && t < RELEASE;
  const polishing = t >= RELEASE && t < PASTE;
  const pasted = t >= PASTE;
  const words = app.raw.split(' ');
  const heard = words.slice(0, Math.ceil(progress(t, HOLD + 0.3, RELEASE - 0.2) * words.length)).join(' ');
  const leaving = t >= SWITCH;

  return (
    <div ref={ref} className="w-full">
      <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[22px] bg-gradient-to-br from-sky-200 via-indigo-100 to-rose-100 shadow-[0_30px_70px_-25px_rgb(20_34_26/0.6)] ring-1 ring-black/10 dark:from-slate-700 dark:via-indigo-900 dark:to-slate-900 dark:ring-white/10">
        {/* the focused app */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${app.id}-${cycle}`}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: leaving ? 0 : 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-x-[6%] top-[7%] bottom-[24%] overflow-hidden rounded-xl bg-white text-left shadow-xl ring-1 ring-black/10"
          >
            <div className="flex h-8 items-center gap-1.5 border-b border-black/5 bg-zinc-50 px-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              <span className="ml-2 text-[11px] font-medium text-zinc-500">{app.name}</span>
            </div>
            <div className="h-[calc(100%-2rem)]">
              <AppBody id={app.id} text={pasted ? app.clean : ''} />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* the floating dictation pill */}
        <div className="absolute inset-x-0 bottom-[13%] flex justify-center">
          <motion.div
            layout
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className={cn(
              'flex items-center gap-2.5 overflow-hidden rounded-full bg-zinc-950 text-white shadow-2xl ring-1 ring-white/10',
              listening || polishing ? 'h-11 px-3' : 'h-7 px-3'
            )}
            style={{ width: listening ? 'min(80%, 22rem)' : polishing ? '9.5rem' : '4.5rem' }}
          >
            {listening ? (
              <>
                <span className="relative grid h-6 w-6 shrink-0 place-items-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-sky-400/40" />
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                </span>
                <Wave />
                <span className="min-w-0 flex-1 truncate text-right text-xs text-zinc-300" dir="rtl">
                  <bdi>{heard}</bdi>
                </span>
              </>
            ) : polishing ? (
              <span className="flex w-full items-center justify-center gap-2 text-xs text-zinc-200">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                cleaning up…
              </span>
            ) : (
              <span className="flex w-full justify-center gap-1" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1 w-1 rounded-full bg-zinc-500" />
                ))}
              </span>
            )}
          </motion.div>
        </div>

        {/* a little dock, so it reads as a desktop */}
        <div className="absolute inset-x-0 bottom-[3%] flex justify-center">
          <div className="flex items-center gap-2 rounded-2xl bg-white/50 px-2.5 py-1.5 backdrop-blur ring-1 ring-black/5 dark:bg-white/10 dark:ring-white/10">
            {apps.map((a) => (
              <span
                key={a.id}
                className={cn(
                  'grid h-7 w-7 place-items-center rounded-lg transition-colors',
                  a.id === app.id ? 'bg-zinc-900 text-white' : 'bg-white/70 text-zinc-600 dark:bg-white/15 dark:text-zinc-200'
                )}
              >
                <a.icon size={14} aria-hidden />
              </span>
            ))}
          </div>
        </div>

        {/* the shortcut being held */}
        <motion.kbd
          className="absolute right-[4%] top-[2.5%] rounded-md border border-b-[3px] border-zinc-400 bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-700 shadow-sm"
          animate={{ y: listening ? 2 : 0, opacity: t >= HOLD - 0.2 && t < RELEASE + 0.4 ? 1 : 0 }}
          transition={{ duration: 0.15 }}
        >
          {listening ? 'holding shortcut' : 'released'}
        </motion.kbd>
      </div>
    </div>
  );
}

/** What each app looks like, with the dictated text landing at the cursor. */
function AppBody({ id, text }: { id: (typeof apps)[number]['id']; text: string }) {
  const landed = (
    <>
      {text && (
        <motion.span
          initial={{ backgroundColor: 'rgb(186 230 253)' }}
          animate={{ backgroundColor: 'rgb(186 230 253 / 0)' }}
          transition={{ duration: 1.4 }}
        >
          {text}
        </motion.span>
      )}
      <span aria-hidden className="ml-px inline-block h-[1.05em] w-[2px] translate-y-[0.18em] animate-pulse bg-current" />
    </>
  );

  if (id === 'chat')
    return (
      <div className="flex h-full flex-col text-[14px] text-zinc-800">
        <div className="flex items-center gap-1.5 border-b border-zinc-100 px-4 py-2.5 font-semibold">
          <Hash size={14} aria-hidden className="text-zinc-400" /> launch
        </div>
        <div className="flex flex-1 flex-col justify-end gap-3 px-4 py-3">
          {[
            { who: 'Rahul', at: '10:31', c: 'bg-amber-200', msg: 'Build 412 is green on staging.' },
            { who: 'Priya', at: '10:42', c: 'bg-rose-200', msg: 'Are we still on for Friday?' },
          ].map((m) => (
            <p key={m.who} className="flex gap-2.5">
              <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-md text-[11px] font-semibold text-zinc-800', m.c)}>
                {m.who[0]}
              </span>
              <span>
                <span className="font-semibold">{m.who}</span>{' '}
                <span className="text-zinc-500">{m.at}</span>
                <br />
                {m.msg}
              </span>
            </p>
          ))}
        </div>
        <div className="m-3 mt-0 rounded-lg border border-zinc-200 px-3 py-2.5">{landed}</div>
      </div>
    );

  if (id === 'mail')
    return (
      <div className="flex h-full flex-col text-[14px] text-zinc-800">
        <div className="border-b border-zinc-100 px-4 py-2 text-zinc-500">
          To <span className="text-zinc-900">Riya</span>
        </div>
        <div className="border-b border-zinc-100 px-4 py-2 text-zinc-500">
          Subject <span className="text-zinc-900">Investor deck</span>
        </div>
        <div className="flex-1 px-4 py-3 leading-relaxed">{landed}</div>
        <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-2">
          <span className="rounded-full bg-sky-600 px-4 py-1 text-xs font-semibold text-white">Send</span>
          <span className="text-xs text-zinc-500">Draft saved</span>
        </div>
      </div>
    );

  return (
    <div className="flex h-full flex-col bg-zinc-950 font-mono text-[13px] text-zinc-200">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-zinc-400">
        <span>~/acme</span>
        {text && <span className="text-sky-300">pasted with Ctrl+Shift+V</span>}
      </div>
      <div className="flex-1 px-4 py-3 leading-relaxed">
        <span className="text-zinc-500">$ </span>git add -A
        <br />
        <span className="text-zinc-500">$ </span>git commit -m &quot;
        <span className="text-amber-200">{landed}</span>&quot;
      </div>
    </div>
  );
}

/** A live waveform for the pill. */
function Wave() {
  const bars = [0.5, 0.9, 0.6, 1, 0.7, 0.95, 0.55, 0.8, 0.45, 0.85, 0.6, 0.4];
  return (
    <span aria-hidden className="flex h-6 shrink-0 items-center gap-[3px]">
      {bars.map((h, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-sky-300"
          animate={{ height: [`${h * 35}%`, `${(1.35 - h) * 80}%`, `${h * 35}%`] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.05 }}
        />
      ))}
    </span>
  );
}
