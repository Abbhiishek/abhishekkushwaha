'use client';

import { cn } from '@/utils/cn';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  FileCode2,
  FlaskConical,
  FolderGit2,
  GitMerge,
  Loader2,
  Plus,
  Rocket,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { agentBrand } from '../agents';
import { useLoop } from './useLoop';

const LAP = 16.5;

type Step = { at: number; icon: LucideIcon; text: string };
type Thread = {
  title: string;
  ask: string;
  agent: string;
  color: string;
  branch: string;
  opened: number;
  steps: Step[];
  ready: number;
  merge: number;
  diff: [number, number];
};

// Two conversations, two agents, two worktrees, running at the same time.
const threads: Thread[] = [
  {
    title: 'Login redirect loop',
    ask: 'Users with an expired session get stuck in a redirect loop. Fix it.',
    agent: 'Claude Code',
    color: '#E8946F',
    branch: 'fix-login-loop',
    opened: 0.3,
    steps: [
      { at: 1.6, icon: Search, text: 'Read auth/callback.ts and middleware.ts' },
      { at: 2.6, icon: FileCode2, text: 'Expired sessions were sent back to /login with the old token. Edited 2 files.' },
      { at: 5.2, icon: FlaskConical, text: '18 tests passed' },
    ],
    ready: 6.0,
    merge: 9.2,
    diff: [18, 4],
  },
  {
    title: 'CSV export for orders',
    ask: 'Add a CSV export to the orders page.',
    agent: 'Codex',
    color: '#A78BFA',
    branch: 'orders-csv-export',
    opened: 4.0,
    steps: [
      { at: 5.4, icon: Search, text: 'Read orders/table.tsx and the orders API' },
      { at: 6.5, icon: FileCode2, text: 'Added exportCsv() and a Download button. Edited 3 files.' },
      { at: 8.6, icon: FlaskConical, text: '6 new tests, all passing' },
    ],
    ready: 9.6,
    merge: 11.6,
    diff: [126, 9],
  },
];

// Which conversation is on screen when.
const focus = (t: number) => (t < 4.0 ? 0 : t < 7.6 ? 1 : t < 10.2 ? 0 : 1);
const DEPLOY = 12.4;

/**
 * Nuvyam as you use it: talk to one agent, open a second thread for another
 * agent, let both work at once in their own worktrees, then merge each and
 * ship. Loops.
 */
export function NuvyamLanes() {
  const { ref, t } = useLoop(LAP, 14.5);
  const leaving = t >= LAP - 0.6;
  const active = focus(t);
  const th = threads[active];
  const deploying = t >= DEPLOY && t < DEPLOY + 1.4;
  const live = t >= DEPLOY + 1.4;

  return (
    <div ref={ref} className="w-full">
      <div className="w-full overflow-hidden rounded-2xl bg-[#0b0f1a] text-left text-zinc-100 shadow-[0_30px_70px_-25px_rgb(20_34_26/0.6)] ring-1 ring-white/10">
        {/* window bar */}
        <div className="relative flex h-10 items-center border-b border-white/5 px-4 text-xs text-zinc-400">
          <span aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </span>
          <span className="absolute inset-x-16 text-center font-medium">Nuvyam · acme-store</span>
        </div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-[10.5rem_1fr]"
          animate={{ opacity: leaving ? 0 : 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* threads */}
          <aside className="flex gap-1.5 overflow-hidden border-b border-white/5 p-2.5 sm:flex-col sm:border-b-0 sm:border-r">
            <span
              className={cn(
                'hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-zinc-300 transition-colors sm:flex',
                t >= 3.4 && t < 4.0 && 'bg-white/10 text-white'
              )}
            >
              <Plus size={13} aria-hidden /> New thread
            </span>
            {threads.map((k, i) => {
              if (t < k.opened) return null;
              const merged = t >= k.merge + 0.5;
              const ready = t >= k.ready;
              return (
                <motion.div
                  key={k.branch}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    'flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg px-2 py-1.5 sm:flex-none',
                    active === i ? 'bg-white/10' : 'bg-transparent'
                  )}
                >
                  <span className="flex items-center gap-1.5 truncate text-xs font-medium text-zinc-100">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: k.color }} />
                    <span className="truncate">{k.title}</span>
                  </span>
                  <span className="flex items-center gap-1 pl-3.5 text-[11px] text-zinc-400">
                    {merged ? (
                      <>
                        <GitMerge size={11} aria-hidden className="text-emerald-400" /> merged
                      </>
                    ) : ready ? (
                      <>
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> ready to merge
                      </>
                    ) : (
                      <>
                        <Loader2 size={11} aria-hidden className="animate-spin" /> {k.agent}
                      </>
                    )}
                  </span>
                </motion.div>
              );
            })}
          </aside>

          {/* the conversation in focus */}
          <section className="relative flex h-[22rem] min-w-0 flex-col">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: t >= th.opened ? 1 : 0, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4"
              >
                <p className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-white/10 px-3 py-2 text-[13px] text-zinc-100">
                  {th.ask}
                </p>

                {t >= th.opened + 0.7 && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400"
                  >
                    <AgentChip name={th.agent} />
                    <span className="flex items-center gap-1 font-mono">
                      <FolderGit2 size={11} aria-hidden /> new worktree · {th.branch}
                    </span>
                  </motion.div>
                )}

                <ul className="flex flex-col gap-2">
                  {th.steps
                    .filter((s) => t >= s.at)
                    .map((s) => (
                      <motion.li
                        key={s.text}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-start gap-2 text-[13px] leading-snug text-zinc-300"
                      >
                        <s.icon size={14} aria-hidden className="mt-0.5 shrink-0" style={{ color: th.color }} />
                        {s.text}
                      </motion.li>
                    ))}
                  {t >= th.opened + 0.7 && t < th.ready && (
                    <li className="flex items-center gap-2 text-[12px] text-zinc-500">
                      <Loader2 size={13} aria-hidden className="animate-spin" /> working…
                    </li>
                  )}
                </ul>

                {/* ready to merge */}
                {t >= th.ready && t < DEPLOY && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-auto flex items-center justify-between gap-3 rounded-xl bg-white/[0.05] px-3 py-2.5 ring-1 ring-white/10"
                  >
                    <span className="min-w-0 text-[12px]">
                      <span className="block truncate font-mono text-zinc-300">{th.branch} → main</span>
                      <span className="font-mono text-emerald-400">+{th.diff[0]}</span>{' '}
                      <span className="font-mono text-rose-400">−{th.diff[1]}</span>
                      <span className="text-zinc-400"> · checks passing</span>
                    </span>
                    {t >= th.merge + 0.5 ? (
                      <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-300">
                        <Check size={14} aria-hidden /> Merged
                      </span>
                    ) : (
                      <motion.span
                        className="shrink-0 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-zinc-950"
                        animate={{ scale: t >= th.merge && t < th.merge + 0.3 ? 0.92 : 1 }}
                      >
                        Merge
                      </motion.span>
                    )}
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* both merged: main ships */}
            <AnimatePresence>
              {t >= DEPLOY && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-x-4 bottom-4 flex items-center gap-2.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-[13px] font-medium text-zinc-950 shadow-xl"
                >
                  {live ? <Check size={16} aria-hidden /> : <Rocket size={16} aria-hidden />}
                  {deploying
                    ? 'Deploying main to production…'
                    : 'Live: the login fix and CSV export shipped together.'}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </motion.div>
      </div>
    </div>
  );
}

/** The agent's official mark and name, in its brand colour. */
function AgentChip({ name }: { name: string }) {
  const b = agentBrand(name);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full py-0.5 pl-1 pr-2 font-medium text-white ring-1 ring-white/15"
      style={{ background: b?.bg ?? '#27272a' }}
    >
      {b?.icon && <b.icon aria-hidden size={12} />}
      {name}
    </span>
  );
}
