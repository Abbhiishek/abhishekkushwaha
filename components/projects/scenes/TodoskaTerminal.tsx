'use client';

import { Window } from '@/components/projects/frames';
import { motion } from 'framer-motion';
import { useScene } from './useScene';

const AMBER = '#FBBF24';
const commands = [
  'pip install todoska',
  'todoska add "Write project notes" "Writing"',
  'todoska complete 2',
  'todoska show',
];
const rows = [
  { n: 1, todo: 'Write project notes', cat: 'Writing', done: false },
  { n: 2, todo: 'Ship portfolio polish', cat: 'Work', done: true },
  { n: 3, todo: 'Renew domain', cat: 'Admin', done: false },
];

/** Install, add, complete, show: the whole lifecycle in four commands. */
export function TodoskaTerminal() {
  const { ref, step } = useScene([0.2, 1.0, 1.8, 2.6, 3.0]);
  const table = step >= 5;

  return (
    <div ref={ref} className="w-full">
      <Window
        tone="dark"
        title="~/work"
        bodyClassName="bg-[#0a0a0a] px-5 py-5 font-mono text-[13px] leading-relaxed text-zinc-200 sm:text-sm"
      >
        <ul className="flex flex-col gap-1">
          {commands.map((c, i) => (
            <motion.li
              key={c}
              initial={false}
              animate={{ opacity: step > i ? 1 : 0 }}
              transition={{ duration: 0.15 }}
              className="truncate"
            >
              <span style={{ color: AMBER }}>$</span> {c}
              {i === 0 && step > 0 && (
                <span className="block text-zinc-400">
                  Successfully installed todoska
                </span>
              )}
            </motion.li>
          ))}
        </ul>

        {/* what Rich renders for `todoska show` */}
        <motion.div
          initial={false}
          animate={{ opacity: table ? 1 : 0, y: table ? 0 : 6 }}
          transition={{ duration: 0.3 }}
          className="mt-3 overflow-x-auto"
        >
          <table className="w-full min-w-[18rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-700" style={{ color: AMBER }}>
                <th className="py-1.5 pr-4 font-semibold">#</th>
                <th className="py-1.5 pr-4 font-semibold">Todo</th>
                <th className="py-1.5 pr-4 font-semibold">Category</th>
                <th className="py-1.5 font-semibold">Done</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.n} className="border-b border-zinc-800/70">
                  <td className="py-1.5 pr-4 text-zinc-400">{r.n}</td>
                  <td className="py-1.5 pr-4">{r.todo}</td>
                  <td className="py-1.5 pr-4 text-sky-300">{r.cat}</td>
                  <td className="py-1.5">
                    {r.done ? (
                      <span className="text-emerald-400">✓</span>
                    ) : (
                      <span className="text-rose-400">✗</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </Window>
    </div>
  );
}
