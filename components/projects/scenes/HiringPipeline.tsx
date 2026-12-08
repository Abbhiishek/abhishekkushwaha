'use client';

import { Window } from '@/components/projects/frames';
import { cn } from '@/utils/cn';
import { LayoutGroup, motion } from 'framer-motion';
import { BadgeCheck, FileSearch, Mic, Video, type LucideIcon } from 'lucide-react';
import { useLoop } from './useLoop';

const LAP = 11.5;
const GREEN = '#22C55E';

// An illustrative role and candidates; scores are made up for the demo.
const people = [
  { id: 'meera', name: 'Meera K.', tint: 'bg-rose-200', resume: 91, interview: 88, mode: 'voice', fit: true },
  { id: 'kabir', name: 'Kabir R.', tint: 'bg-sky-200', resume: 76, interview: 84, mode: 'video', fit: true },
  { id: 'aarav', name: 'Aarav S.', tint: 'bg-amber-200', resume: 82, interview: 71, mode: 'video', fit: false },
  { id: 'ishaan', name: 'Ishaan M.', tint: 'bg-violet-200', resume: 73, interview: 64, mode: 'voice', fit: false },
  { id: 'sana', name: 'Sana P.', tint: 'bg-emerald-200', resume: 61, interview: 0, mode: 'voice', fit: false },
  { id: 'tara', name: 'Tara D.', tint: 'bg-orange-200', resume: 55, interview: 0, mode: 'video', fit: false },
] as const;
const BAR = 70; // resume score needed to get an interview

const stages: { title: string; icon: LucideIcon }[] = [
  { title: 'Resume screening', icon: FileSearch },
  { title: 'AI interview', icon: Video },
  { title: 'Shortlist', icon: BadgeCheck },
];

/**
 * One role moving through HyrecruitAI: resumes screened against the role,
 * the best interviewed by the AI interviewer over voice or video, every
 * interview evaluated, and a shortlist handed to the hiring team.
 */
export function HiringPipeline() {
  const { ref, t } = useLoop(LAP, 9);
  const leaving = t >= LAP - 0.7;
  const screened = t >= 1.6;
  const interviewing = t >= 3.6;
  const evaluated = t >= 6.0;
  const shortlisted = t >= 7.2;

  const stageOf = (p: (typeof people)[number]) => {
    if (!interviewing || p.resume < BAR) return 0;
    if (shortlisted && p.fit) return 2;
    return 1;
  };

  return (
    <div ref={ref} className="w-full">
      <Window tone="light" title="HyrecruitAI · Backend engineer" bodyClassName="bg-zinc-50">
        <motion.div animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: 0.4 }}>
          <LayoutGroup>
            <div className="grid grid-cols-3 gap-2 p-3 sm:gap-3 sm:p-4">
              {stages.map((s, col) => {
                const here = people.filter((p) => stageOf(p) === col);
                return (
                  <section key={s.title} className="flex min-w-0 flex-col gap-2">
                    <header className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-zinc-700 sm:text-xs">
                      <s.icon size={13} aria-hidden className="shrink-0 text-zinc-500" />
                      <span className="truncate">{s.title}</span>
                      <span className="ml-auto rounded-full bg-zinc-200 px-1.5 text-[10px] tabular-nums text-zinc-700">
                        {here.length}
                      </span>
                    </header>
                    <ul className="flex min-h-[16.5rem] flex-col gap-1.5 rounded-xl bg-white p-1.5 ring-1 ring-black/5">
                      {here.map((p) => {
                        const dropped = col === 0 && screened && p.resume < BAR;
                        const resting = col === 1 && shortlisted && !p.fit;
                        return (
                          <motion.li
                            key={p.id}
                            layoutId={p.id}
                            layout
                            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                            className={cn(
                              'flex items-center gap-1.5 rounded-lg border border-zinc-100 bg-white px-1.5 py-1.5 shadow-sm transition-opacity',
                              (dropped || resting) && 'opacity-40'
                            )}
                          >
                            <span className={cn('grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-zinc-800', p.tint)}>
                              {p.name[0]}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-[12px] text-zinc-800">
                              {p.name}
                            </span>
                            <Chip col={col} p={p} screened={screened} evaluated={evaluated} />
                          </motion.li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          </LayoutGroup>

          <p className="flex items-center gap-2 border-t border-zinc-200 px-4 py-2.5 text-xs text-zinc-600">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: evaluated ? GREEN : 'rgb(212 212 216)' }}
            />
            {shortlisted
              ? 'Shortlist sent to the hiring team, with an evaluation report for every candidate.'
              : evaluated
                ? 'Interviews evaluated against the role’s rubric.'
                : interviewing
                  ? 'AI interviews running, by voice and video.'
                  : screened
                    ? 'Resumes scored against the role. 4 invited to interview.'
                    : '6 new applicants, screening resumes…'}
          </p>
        </motion.div>
      </Window>
    </div>
  );
}

function Chip({
  col,
  p,
  screened,
  evaluated,
}: {
  col: number;
  p: (typeof people)[number];
  screened: boolean;
  evaluated: boolean;
}) {
  const base = 'ml-auto shrink-0 rounded-md px-1 text-[10px] font-semibold tabular-nums';
  if (col === 0)
    return screened ? (
      <span className={cn(base, p.resume >= BAR ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500')}>
        {p.resume}
      </span>
    ) : (
      <span className="ml-auto h-1.5 w-5 shrink-0 animate-pulse rounded-full bg-zinc-200" />
    );
  if (col === 1)
    return evaluated ? (
      <span className={cn(base, p.fit ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500')}>
        {p.interview}
      </span>
    ) : (
      <span className="ml-auto flex shrink-0 items-center gap-0.5 text-rose-600">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
        {p.mode === 'video' ? <Video size={11} aria-hidden /> : <Mic size={11} aria-hidden />}
      </span>
    );
  if (col === 2)
    return (
      <span className={cn(base, 'bg-emerald-500 text-white')}>{p.interview}</span>
    );
  return null;
}
