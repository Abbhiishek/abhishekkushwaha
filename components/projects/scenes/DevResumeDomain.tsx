'use client';

import { Window } from '@/components/projects/frames';
import { cn } from '@/utils/cn';
import { motion } from 'framer-motion';
import { Check, Globe, Loader2 } from 'lucide-react';
import { useScene } from './useScene';

const EMERALD = '#10B981';

/**
 * Pointing your own domain at a DevResume site. Beats: domain entered, DNS
 * record shown, verifying, verified and live.
 */
export function DevResumeDomain() {
  const { ref, step } = useScene([0.2, 1.0, 1.6, 3.0]);
  const entered = step >= 1;
  const record = step >= 2;
  const checking = step >= 3 && step < 4;
  const live = step >= 4;

  return (
    <div ref={ref} className="w-full">
      <Window tone="light" title="Settings · Domain" bodyClassName="flex flex-col gap-5 bg-white p-5 sm:p-7">
        <label className="flex flex-col gap-1.5 text-sm text-zinc-600">
          Your domain
          <span className="flex items-center gap-2 rounded-xl border border-zinc-300 px-3 py-2.5 text-[15px] text-zinc-900">
            <Globe size={16} aria-hidden className="text-zinc-400" />
            <motion.span
              initial={false}
              animate={{ opacity: entered ? 1 : 0 }}
            >
              riya.dev
            </motion.span>
          </span>
        </label>

        <motion.div
          initial={false}
          animate={{ opacity: record ? 1 : 0, y: record ? 0 : 6 }}
          transition={{ duration: 0.3 }}
          className="overflow-x-auto rounded-xl bg-zinc-50 p-4 font-mono text-[13px] text-zinc-800"
        >
          <p className="mb-2 font-sans text-xs text-zinc-500">
            Add this record at your DNS provider
          </p>
          <div className="grid min-w-[20rem] grid-cols-[4rem_3rem_1fr] gap-2">
            <span className="text-zinc-500">Type</span>
            <span className="text-zinc-500">Name</span>
            <span className="text-zinc-500">Value</span>
            <span>CNAME</span>
            <span>www</span>
            <span>cname.vercel-dns.com</span>
          </div>
        </motion.div>

        <p
          className={cn(
            'flex items-center gap-2 text-sm font-medium transition-colors',
            live ? 'text-emerald-700' : 'text-zinc-500'
          )}
        >
          {live ? (
            <>
              <span className="grid h-5 w-5 place-items-center rounded-full text-white" style={{ background: EMERALD }}>
                <Check size={12} strokeWidth={3} aria-hidden />
              </span>
              Verified. Your portfolio is live at riya.dev
            </>
          ) : checking ? (
            <>
              <Loader2 size={16} aria-hidden className="animate-spin" />
              Checking DNS…
            </>
          ) : (
            'Waiting for the record'
          )}
        </p>
      </Window>
    </div>
  );
}
