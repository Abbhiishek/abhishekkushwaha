import { HandNote } from '@/components/projects/HandNote';
import {
  BackLink,
  listOf,
  Badge,
  Band,
  display,
  marker,
  MetaLine,
  NextUp,
  ProjectLinks,
  ProjectPage,
} from '@/components/projects/kit';
import { agentBrands } from '@/components/projects/agents';
import { NuvyamLanes } from '@/components/projects/scenes/NuvyamLanes';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import {
  Activity,
  FileDiff,
  FolderGit2,
  GitBranch,
  GitPullRequest,
  Puzzle,
  SquareTerminal,
  X,
} from 'lucide-react';

// What lives inside one task, start to finish.
const taskParts = [
  { icon: GitBranch, label: 'its own branch' },
  { icon: FolderGit2, label: 'its own worktree' },
  { icon: SquareTerminal, label: 'a real terminal' },
  { icon: FileDiff, label: 'files and diffs' },
  { icon: GitPullRequest, label: 'commits and PRs' },
  { icon: Puzzle, label: 'Skills and MCP' },
  { icon: Activity, label: 'CPU and memory' },
];


const decisions = [
  {
    problem:
      'Several agents in one checkout fight over branches and uncommitted files, and nobody can tell which change came from which task.',
    choice:
      'Isolation is the default, not a power-user setup step. Starting a task creates its branch and worktree.',
  },
  {
    problem:
      'Every agent CLI works differently, and wrapping them in one chat box throws away what makes each one good.',
    choice:
      'Nuvyam runs the CLIs you already have in real terminals, built-in or custom, and only coordinates around them.',
  },
  {
    problem:
      'Agent output is hard to trust when the terminal, the diff and the pull request live in three different apps.',
    choice:
      'Review stays with the task: files, diffs, commits, pushes and the PR, next to what the task is costing your machine.',
  },
];

export default function NuvyamPage({ project }: { project: Project }) {
  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex w-full flex-col items-center gap-14 pt-4 lg:pt-10">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5">
            <BackLink />
            <h1
              className={cn(
                'text-[clamp(2.6rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              {project.title}
            </h1>
            <p className="max-w-xl text-balance text-xl text-zinc-800 sm:text-2xl dark:text-zinc-200">
              Run coding agents{' '}
              <span className="whitespace-nowrap">
                <span className={marker}>
                  <Badge icon={GitBranch} />
                  in parallel
                </span>
                ,
              </span>{' '}
              without them stepping on each other.
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} />
            <ProjectLinks project={project} visitLabel="Get Nuvyam for Windows" />
          </div>
        </BuildReveal>

        <div className="relative w-full max-w-3xl">
          <HandNote
            text="one worktree per task"
            start={0.25}
            className="-top-12 right-0 sm:-right-16"
          />
          <BuildReveal start={0.15} radius={16}>
            <NuvyamLanes />
          </BuildReveal>
        </div>
      </BuildInView>

      {/* Before and after: one checkout vs one worktree each */}
      <Band
        title="One checkout was the bug"
        intro="Three agents sharing one folder is three people typing into the same document."
      >
        <div className="grid w-full max-w-4xl grid-cols-1 items-start gap-14 md:grid-cols-2">
          <BuildReveal start={0.1} radius={14}>
            <Diagram shared />
          </BuildReveal>
          <BuildReveal start={0.25} radius={14}>
            <Diagram />
          </BuildReveal>
        </div>
      </Band>

      {/* What a task carries */}
      <Band
        title="The task is the container"
        intro="Everything an agent touches belongs to the task that started it, from the first prompt to the pull request."
      >
        <BuildReveal start={0.1} radius={24} className="w-full max-w-3xl">
          <div className="relative rounded-[28px] border-2 border-dashed border-marker-ink/40 px-5 pb-8 pt-10 dark:border-marker/40">
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-marker-ink px-4 py-1 font-mono text-sm text-white dark:bg-marker dark:text-scene-dusk">
              task: add-csv-export
            </span>
            <ul className="flex flex-wrap justify-center gap-3">
              {taskParts.map((p) => (
                <li
                  key={p.label}
                  className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-scene-cloud dark:text-zinc-900"
                >
                  <p.icon aria-hidden size={15} />
                  {p.label}
                </li>
              ))}
            </ul>
          </div>
        </BuildReveal>
      </Band>

      {/* Agents stay native */}
      <Band
        title="Bring the agents you already use"
        intro="Nuvyam finds the agent CLIs installed on your machine and runs them as they are, in real terminals. Anything else is a custom command away."
      >
        <ul className="flex max-w-3xl flex-wrap items-start justify-center gap-x-8 gap-y-8">
          {agentBrands
            .filter((a) => a.icon)
            .map((a, i) => (
              <li key={a.name}>
                <BuildReveal start={0.1 + i * 0.08} radius={18}>
                  <div className="flex flex-col items-center gap-2.5">
                    <span
                      className={cn(
                        'grid h-16 w-16 place-items-center rounded-[18px] text-white shadow-[0_12px_28px_-12px_rgb(0_0_0/0.6)] ring-1 ring-white/15',
                        i % 2 ? 'rotate-2' : '-rotate-2'
                      )}
                      style={{ background: a.bg }}
                    >
                      {a.icon && <a.icon aria-hidden size={30} />}
                    </span>
                    <span className="text-sm font-medium text-zinc-900 dark:text-white">
                      {a.name}
                    </span>
                  </div>
                </BuildReveal>
              </li>
            ))}
        </ul>
        <BuildReveal start={0.45} radius={8}>
          <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
            Also {listOf(agentBrands.filter((a) => !a.icon).map((a) => a.name))},{' '}
            <span className="font-hand text-2xl text-marker-ink dark:text-marker">
              and any CLI you bring
            </span>
          </p>
        </BuildReveal>
      </Band>

      {/* Decisions */}
      <Band title="Three calls that shaped it">
        <ol className="flex w-full max-w-4xl flex-col gap-12">
          {decisions.map((d, i) => (
            <li key={d.choice}>
              <BuildReveal start={0.1 + i * 0.12} radius={10}>
                <div className="grid grid-cols-1 items-center gap-4 text-left md:grid-cols-[1fr_auto_1fr] md:gap-8">
                  <p className="text-balance text-zinc-700 md:text-right dark:text-zinc-300">
                    {d.problem}
                  </p>
                  <span
                    aria-hidden
                    className="hidden font-hand text-3xl text-marker-ink md:block dark:text-marker"
                  >
                    so
                  </span>
                  <p className="text-balance text-lg font-medium text-zinc-900 dark:text-white">
                    {d.choice}
                  </p>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ol>
      </Band>

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}

/** Three agents into one folder, or three agents into a worktree each. */
function Diagram({ shared = false }: { shared?: boolean }) {
  const agentsHere = ['Claude Code', 'Codex', 'Gemini'];
  return (
    <figure className="flex flex-col items-center gap-5">
      <div className="flex w-full justify-center gap-2">
        {agentsHere.map((a) => (
          <span
            key={a}
            className="rounded-full bg-zinc-900 px-3 py-1 text-xs text-white dark:bg-scene-cloud dark:text-zinc-900"
          >
            {a}
          </span>
        ))}
      </div>
      <svg
        aria-hidden
        viewBox="0 0 240 60"
        className="h-14 w-full max-w-[260px] text-marker-ink dark:text-marker"
      >
        {[40, 120, 200].map((x) => (
          <path
            key={x}
            d={shared ? `M${x} 4 C${x} 34, 120 30, 120 56` : `M${x} 4 L${x} 56`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray={shared ? '0' : '5 5'}
          />
        ))}
      </svg>
      {shared ? (
        <div className="relative rounded-2xl bg-rose-100 px-6 py-3 font-mono text-sm text-rose-900 ring-1 ring-rose-300 dark:bg-rose-950/60 dark:text-rose-100 dark:ring-rose-800">
          ~/acme-store
          <span className="absolute -right-3 -top-3 grid h-7 w-7 place-items-center rounded-full bg-rose-600 text-white">
            <X aria-hidden size={15} strokeWidth={3} />
          </span>
        </div>
      ) : (
        <div className="flex w-full justify-center gap-2">
          {['login', 'csv', 'test'].map((w) => (
            <span
              key={w}
              className="rounded-xl bg-marker/60 px-3 py-2 font-mono text-xs text-marker-ink ring-1 ring-marker-ink/30 dark:bg-marker/15 dark:text-marker dark:ring-marker/30"
            >
              ~/wt/{w}
            </span>
          ))}
        </div>
      )}
      <figcaption className="text-balance text-zinc-700 dark:text-zinc-300">
        {shared ? (
          <>
            <span className="font-semibold text-zinc-900 dark:text-white">
              Before.
            </span>{' '}
            One folder, three writers, conflicts nobody can trace.
          </>
        ) : (
          <>
            <span className="font-semibold text-zinc-900 dark:text-white">
              With Nuvyam.
            </span>{' '}
            A worktree each, so every change has an owner.
          </>
        )}
      </figcaption>
    </figure>
  );
}
