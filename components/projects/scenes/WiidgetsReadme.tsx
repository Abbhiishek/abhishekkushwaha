'use client';

import { Window } from '@/components/projects/frames';
import { AnimatePresence, motion } from 'framer-motion';
import { BookMarked } from 'lucide-react';
import { useScene } from './useScene';

const URL = '/api/github/repocard?owner=Abbhiishek&repo=Widgets&theme=dark';

/**
 * A README where one line of markdown becomes a rendered card. Beats: the
 * image tag types, the preview switches on, the SVG card draws in.
 */
export function WiidgetsReadme() {
  const { ref, step } = useScene([0.2, 1.6, 2.0]);
  const typed = step >= 1;
  const preview = step >= 2;
  const card = step >= 3;

  return (
    <div ref={ref} className="w-full">
      <Window
        tone="light"
        title="README.md"
        bodyClassName="bg-white p-5 sm:p-7"
      >
        <div className="mb-4 flex gap-4 border-b border-zinc-200 text-sm">
          <span className={preview ? 'pb-2 text-zinc-500' : 'border-b-2 border-orange-500 pb-2 font-medium text-zinc-900'}>
            Edit
          </span>
          <span className={preview ? 'border-b-2 border-orange-500 pb-2 font-medium text-zinc-900' : 'pb-2 text-zinc-500'}>
            Preview
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-[8.5rem] flex-col gap-3"
            >
              <p className="text-xl font-semibold text-zinc-900">Hi, I’m Abhishek</p>
              {/* the card the endpoint returns, drawn here as it would render */}
              <motion.div
                initial={false}
                animate={{ opacity: card ? 1 : 0, scale: card ? 1 : 0.97 }}
                transition={{ duration: 0.35 }}
                className="w-full max-w-sm rounded-lg border border-[#30363d] bg-[#0d1117] p-4 text-left"
              >
                <p className="flex items-center gap-2 text-sm font-semibold text-[#58a6ff]">
                  <BookMarked size={15} aria-hidden />
                  Abbhiishek/Widgets
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#8b949e]">
                  API endpoints that render GitHub widgets as SVG for your
                  README and profile.
                </p>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-[#8b949e]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#3178c6]" />
                  TypeScript
                </p>
              </motion.div>
            </motion.div>
          ) : (
            <motion.pre
              key="edit"
              exit={{ opacity: 0 }}
              className="min-h-[8.5rem] whitespace-pre-wrap break-all font-mono text-[13px] leading-relaxed text-zinc-700"
            >
              {'# Hi, I’m Abhishek\n\n'}
              <motion.span
                initial={false}
                animate={{ opacity: typed ? 1 : 0 }}
                transition={{ duration: 0.4 }}
              >
                <span className="text-zinc-500">![repo](</span>
                <span className="text-orange-700">{URL}</span>
                <span className="text-zinc-500">)</span>
              </motion.span>
            </motion.pre>
          )}
        </AnimatePresence>
      </Window>
    </div>
  );
}
