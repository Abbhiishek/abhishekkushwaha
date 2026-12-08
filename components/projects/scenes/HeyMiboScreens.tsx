'use client';

import { cn } from '@/utils/cn';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Battery,
  CalendarClock,
  Flame,
  Home as HomeIcon,
  Lightbulb,
  MessageCircle,
  PenLine,
  Plus,
  Route,
  Send,
  Signal,
  Wifi,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { useLoop } from './useLoop';

// HeyMibo is still being planned: these screens are an early design and
// every number in them is a placeholder.
const CORAL = '#E8553D';
const CORAL_INK = '#B93D25'; // white text on this passes contrast
const CREAM = '#FFF8F3';
const HOLD = 3.4;

const screens: { id: string; label: string; tab: number; body: () => React.ReactNode }[] = [
  { id: 'home', label: 'Your week', tab: 0, body: Home },
  { id: 'journey', label: 'Content journey', tab: 1, body: Journey },
  { id: 'insights', label: 'Post insights', tab: 2, body: Insights },
  { id: 'ask', label: 'Ask Mibo', tab: 3, body: Ask },
];

/**
 * Four screens of HeyMibo, fanned like cards in a folder. The front one
 * changes on its own; pick any to bring it forward.
 */
export function HeyMiboScreens({ className }: { className?: string }) {
  const { ref, t } = useLoop(HOLD * screens.length, 0);
  const [picked, setPicked] = useState<number | null>(null);
  const front = picked ?? Math.floor(t / HOLD) % screens.length;

  return (
    <div ref={ref} className={cn('flex flex-col items-center gap-6', className)}>
      <div className="relative h-[600px] w-[min(100%,34rem)]">
        {screens.map((s, i) => {
          const rel = (i - front + screens.length) % screens.length;
          const pose = [
            { x: '0%', rotate: 0, scale: 1, z: 40, o: 1 },
            { x: '30%', rotate: 7, scale: 0.88, z: 30, o: 1 },
            { x: '0%', rotate: 0, scale: 0.8, z: 10, o: 0 },
            { x: '-30%', rotate: -7, scale: 0.88, z: 30, o: 1 },
          ][rel];
          return (
            <motion.button
              key={s.id}
              type="button"
              onClick={() => setPicked(i)}
              aria-label={`Show the ${s.label} screen`}
              className="absolute left-1/2 top-0 -ml-[150px] origin-bottom text-left"
              style={{ zIndex: pose.z }}
              animate={{ x: pose.x, rotate: pose.rotate, scale: pose.scale, opacity: pose.o }}
              transition={{ type: 'spring', stiffness: 160, damping: 22 }}
            >
              <Device tab={s.tab}>{s.body()}</Device>
            </motion.button>
          );
        })}
      </div>

      <ol className="flex flex-wrap justify-center gap-2">
        {screens.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => setPicked(i)}
              aria-pressed={i === front}
              className={cn(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                i === front
                  ? 'bg-marker-ink text-white dark:bg-marker dark:text-scene-dusk'
                  : 'text-zinc-700 ring-1 ring-zinc-900/15 hover:ring-zinc-900/40 dark:text-zinc-300 dark:ring-white/15 dark:hover:ring-white/40'
              )}
            >
              {s.label}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** An Android phone with HeyMibo's status bar and bottom navigation. */
function Device({ tab, children }: { tab: number; children: React.ReactNode }) {
  const nav: { icon: LucideIcon; label: string }[] = [
    { icon: HomeIcon, label: 'Home' },
    { icon: Route, label: 'Journey' },
    { icon: BarChart3, label: 'Insights' },
    { icon: MessageCircle, label: 'Ask' },
  ];
  return (
    <div className="w-[300px] rounded-[44px] bg-zinc-950 p-2.5 shadow-[0_40px_80px_-30px_rgb(20_34_26/0.7)] ring-1 ring-white/10">
      <div className="relative flex h-[580px] flex-col overflow-hidden rounded-[36px] text-zinc-900" style={{ background: CREAM }}>
        <div className="flex items-center justify-between px-6 pb-1 pt-3 text-[11px] font-semibold">
          <span>9:41</span>
          <span aria-hidden className="absolute left-1/2 top-3 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-zinc-950" />
          <span className="flex items-center gap-1">
            <Signal size={12} aria-hidden />
            <Wifi size={12} aria-hidden />
            <Battery size={14} aria-hidden />
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden px-4 pt-2">{children}</div>
        <nav className="flex items-center justify-around border-t border-black/5 bg-white/70 px-2 pb-4 pt-2 backdrop-blur">
          {nav.map((n, i) => (
            <span key={n.label} className="flex flex-col items-center gap-0.5 text-[10px] font-medium">
              <span
                className="grid h-7 w-12 place-items-center rounded-full"
                style={i === tab ? { background: '#FBD9D1', color: CORAL_INK } : { color: '#52525b' }}
              >
                <n.icon size={16} aria-hidden />
              </span>
              <span style={{ color: i === tab ? CORAL_INK : '#52525b' }}>{n.label}</span>
            </span>
          ))}
        </nav>
      </div>
    </div>
  );
}

function Home() {
  const bars = [
    { h: 92, kind: 'how-to' },
    { h: 38, kind: 'vlog' },
    { h: 78, kind: 'how-to' },
    { h: 44, kind: 'vlog' },
    { h: 64, kind: 'reel' },
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] text-zinc-500">Good evening</p>
          <p className="text-lg font-semibold tracking-tight">Your week, Riya</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold shadow-sm" style={{ color: CORAL_INK }}>
          <Flame size={12} aria-hidden /> 12-day streak
        </span>
      </div>
      <div className="rounded-3xl bg-white p-4 shadow-sm">
        <p className="mb-3 text-[11px] font-medium text-zinc-500">Average watch time, last 5 posts</p>
        <div className="flex h-24 items-end gap-2.5">
          {bars.map((b, i) => (
            <span key={i} className="flex h-full flex-1 flex-col justify-end">
              <span className="w-full rounded-t-lg" style={{ height: `${b.h}%`, background: b.kind === 'how-to' ? CORAL : '#F6C9BE' }} />
            </span>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[9px] text-zinc-500">
          {bars.map((b, i) => (
            <span key={i} className="flex-1 text-center">{b.kind}</span>
          ))}
        </div>
      </div>
      <div className="rounded-3xl p-4 text-white" style={{ background: '#2A1A16' }}>
        <p className="flex items-start gap-2 text-[12.5px] leading-snug">
          <Lightbulb size={15} aria-hidden className="mt-0.5 shrink-0" style={{ color: '#F7A48F' }} />
          Your how-tos keep people watching about twice as long as your vlogs. Plan two for next week?
        </p>
        <div className="mt-3 flex gap-2 text-[11px] font-semibold">
          <span className="rounded-full px-3 py-1.5" style={{ background: CORAL_INK }}>Plan it</span>
          <span className="rounded-full px-3 py-1.5 ring-1 ring-white/25">Not now</span>
        </div>
      </div>
      <p className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 text-[12px] shadow-sm">
        <CalendarClock size={14} aria-hidden style={{ color: CORAL_INK }} />
        Next up: <span className="font-semibold">5 free editing apps</span>
      </p>
    </div>
  );
}

function Journey() {
  const stages = [
    { n: 6, label: 'Ideas' },
    { n: 2, label: 'Drafting' },
    { n: 3, label: 'Scheduled' },
    { n: 14, label: 'Posted' },
  ];
  const items = [
    { title: '5 free editing apps', meta: 'Scheduled · Tue, 6 pm', color: CORAL },
    { title: 'Shooting with one light', meta: 'Drafting · script done', color: '#F2A541' },
    { title: 'A tour of my desk setup', meta: 'Idea · saved from comments', color: '#8B9CF7' },
    { title: '3 lighting mistakes', meta: 'Posted · best this month', color: '#3FB58A' },
    { title: 'Weekend in Shillong', meta: 'Posted · 2 weeks ago', color: '#3FB58A' },
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold tracking-tight">Content journey</p>
        <span className="grid h-8 w-8 place-items-center rounded-full text-white" style={{ background: CORAL_INK }}>
          <Plus size={16} aria-hidden />
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {stages.map((s, i) => (
          <span
            key={s.label}
            className={cn('flex flex-col items-center rounded-2xl py-2', i === 2 ? 'text-white' : 'bg-white text-zinc-800 shadow-sm')}
            style={i === 2 ? { background: CORAL_INK } : undefined}
          >
            <span className="text-base font-semibold">{s.n}</span>
            <span className="text-[10px]">{s.label}</span>
          </span>
        ))}
      </div>
      <ul className="flex flex-col gap-2">
        {items.map((it) => (
          <li key={it.title} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 shadow-sm">
            <span className="h-8 w-1 rounded-full" style={{ background: it.color }} />
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-semibold">{it.title}</span>
              <span className="block truncate text-[11px] text-zinc-500">{it.meta}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Insights() {
  // Share of viewers still watching, second by second.
  const curve = [100, 96, 90, 84, 62, 58, 55, 53, 51, 49, 48, 46, 45, 44];
  const pts = curve.map((v, i) => `${(i / (curve.length - 1)) * 260},${(100 - v) * 1.1}`).join(' ');
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-[11px] text-zinc-500">Reel · posted Sunday</p>
        <p className="text-lg font-semibold tracking-tight">3 lighting mistakes</p>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {[
          ['18.2k', 'views'],
          ['41s', 'avg watch'],
          ['920', 'saves'],
        ].map(([v, l]) => (
          <span key={l} className="flex flex-col items-center rounded-2xl bg-white py-2 shadow-sm">
            <span className="text-base font-semibold">{v}</span>
            <span className="text-[10px] text-zinc-500">{l}</span>
          </span>
        ))}
      </div>
      <div className="rounded-3xl bg-white p-3 shadow-sm">
        <p className="mb-2 text-[11px] font-medium text-zinc-500">Still watching</p>
        <svg viewBox="0 0 260 112" className="w-full" aria-hidden>
          <polyline points={pts} fill="none" stroke={CORAL} strokeWidth="3" strokeLinejoin="round" />
          <line x1={(4 / 13) * 260} y1="0" x2={(4 / 13) * 260} y2="112" stroke="#18181b" strokeDasharray="3 3" />
          <text x={(4 / 13) * 260 + 5} y="14" className="fill-zinc-800 text-[10px] font-semibold">0:04</text>
        </svg>
      </div>
      <div className="flex items-start gap-2 rounded-3xl p-3 text-[12px] leading-snug text-white" style={{ background: '#2A1A16' }}>
        <Lightbulb size={14} aria-hidden className="mt-0.5 shrink-0" style={{ color: '#F7A48F' }} />
        A lot of people leave at 0:04. Show the before-and-after in the first two seconds next time.
      </div>
    </div>
  );
}

function Ask() {
  return (
    <div className="flex h-full flex-col gap-3 pb-3">
      <p className="text-lg font-semibold tracking-tight">Ask Mibo</p>
      <p className="ml-auto max-w-[80%] rounded-3xl rounded-br-md px-3.5 py-2 text-[12.5px] text-white" style={{ background: CORAL_INK }}>
        What should I post this week?
      </p>
      <div className="max-w-[90%] rounded-3xl rounded-bl-md bg-white px-3.5 py-3 text-[12.5px] leading-snug shadow-sm">
        Based on your last 14 posts:
        <ul className="mt-2 flex flex-col gap-1.5">
          <li className="flex gap-2"><PenLine size={13} aria-hidden className="mt-0.5 shrink-0" style={{ color: CORAL_INK }} />Two how-tos. They’re your strongest format.</li>
          <li className="flex gap-2"><PenLine size={13} aria-hidden className="mt-0.5 shrink-0" style={{ color: CORAL_INK }} />One studio tour on Friday, to keep the streak.</li>
          <li className="flex gap-2"><PenLine size={13} aria-hidden className="mt-0.5 shrink-0" style={{ color: CORAL_INK }} />Reply to the 40 comments asking about your lights.</li>
        </ul>
        <span className="mt-3 inline-flex rounded-full px-3 py-1.5 text-[11px] font-semibold text-white" style={{ background: CORAL_INK }}>
          Add all to my plan
        </span>
      </div>
      <div className="mt-auto flex items-center justify-between rounded-full bg-white py-1.5 pl-4 pr-1.5 text-[12px] text-zinc-500 shadow-sm">
        Ask about your content…
        <span className="grid h-7 w-7 place-items-center rounded-full text-white" style={{ background: CORAL_INK }}>
          <Send size={13} aria-hidden />
        </span>
      </div>
    </div>
  );
}
