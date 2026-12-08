'use client';

import { Window } from '@/components/projects/frames';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, FileText, WifiOff } from 'lucide-react';
import { useScene } from './useScene';

const ROSE = '#E11D48';
const files = ['offer-letter.pdf', 'id-proof.pdf', 'payslip-oct.pdf'];

/**
 * Merging three private PDFs without uploading them. Beats: files drop in,
 * merge runs on the device, the result is ready, and the network panel never
 * moves off zero.
 */
export function KabootrNoUpload() {
  const { ref, step } = useScene([0.2, 0.5, 0.8, 1.6, 3.4]);
  const dropped = Math.min(step, 3);
  const working = step >= 4 && step < 5;
  const done = step >= 5;

  return (
    <div ref={ref} className="w-full">
      <Window
        tone="light"
        title="pdf.kabootr.com · Merge"
        bodyClassName="bg-white"
      >
        <div className="flex flex-col gap-4 p-5 sm:p-7">
          <ul className="flex flex-col gap-2">
            {files.map((f, i) => (
              <motion.li
                key={f}
                className="flex items-center gap-3 rounded-xl border border-zinc-200 px-3 py-2.5 text-sm text-zinc-800"
                initial={false}
                animate={{ opacity: dropped > i ? 1 : 0, y: dropped > i ? 0 : -10 }}
                transition={{ duration: 0.3 }}
              >
                <FileText size={16} aria-hidden style={{ color: ROSE }} />
                {f}
                <span className="ml-auto text-xs text-zinc-500">
                  {[2, 1, 1][i]} {[2, 1, 1][i] > 1 ? 'pages' : 'page'}
                </span>
              </motion.li>
            ))}
          </ul>

          <div className="relative h-11 overflow-hidden rounded-xl text-sm font-medium text-white" style={{ background: ROSE }}>
            <motion.span
              className="absolute inset-y-0 left-0 bg-black/20"
              initial={false}
              animate={{ width: done ? '100%' : working ? '70%' : '0%' }}
              transition={{ duration: done ? 0.3 : 1.6, ease: 'easeOut' }}
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={done ? 'done' : working ? 'working' : 'idle'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative flex h-full items-center justify-center gap-2"
              >
                {done ? (
                  <>
                    <Check size={16} aria-hidden /> merged.pdf is ready, 4 pages
                  </>
                ) : working ? (
                  'Merging on this device…'
                ) : (
                  'Merge PDFs'
                )}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* the network panel: the point of the whole thing */}
        <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50 px-5 py-3 font-mono text-xs text-zinc-600 sm:px-7">
          <span className="flex items-center gap-2">
            <WifiOff size={13} aria-hidden />
            Network
          </span>
          <span>
            uploads <span className="font-semibold text-zinc-900">0</span>
            <span aria-hidden className="mx-2 text-zinc-300">|</span>
            bytes sent <span className="font-semibold text-zinc-900">0 B</span>
          </span>
        </div>
      </Window>
    </div>
  );
}
