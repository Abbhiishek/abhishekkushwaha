import {
  BackLink,
  display,
  MetaLine,
  NextUp,
  ProjectLinks,
  ProjectPage,
  Shot,
} from '@/components/projects/kit';
import { TodoskaTerminal } from '@/components/projects/scenes/TodoskaTerminal';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';

const lessons = [
  'The best CLI tools are small, predictable and easy to remember.',
  'Rich terminal output makes a simple tool feel finished without adding UI.',
  'Packaging and command names are part of the product, not chores for later.',
];

export default function TodoskaPage({ project }: { project: Project }) {
  return (
    <ProjectPage>
      <BuildInView className="flex w-full flex-col items-center gap-12 pt-4 lg:pt-10">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5">
            <BackLink />
            <h1
              className={cn(
                'text-[clamp(2.6rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              <span className="text-marker-ink dark:text-marker">$</span>{' '}
              todoska
            </h1>
            <p className="max-w-xl text-balance text-xl text-zinc-800 dark:text-zinc-200">
              A todo list that never makes you leave the terminal.
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} />
            <ProjectLinks project={project} />
          </div>
        </BuildReveal>
        <BuildReveal start={0.15} radius={16} className="w-full max-w-2xl">
          <TodoskaTerminal />
        </BuildReveal>
      </BuildInView>

      {/* Lessons, written the way the code would hold them */}
      <BuildInView quiet className="w-full">
        <BuildReveal start={0} radius={12} className="mx-auto w-full max-w-2xl">
          <div className="flex flex-col gap-3 text-left font-mono text-[15px] leading-relaxed">
            <p className="font-hand text-3xl text-marker-ink dark:text-marker">
              what it taught me
            </p>
            {lessons.map((l) => (
              <p key={l} className="text-zinc-800 dark:text-zinc-200">
                <span className="text-zinc-600 dark:text-zinc-400"># </span>
                {l}
              </p>
            ))}
          </div>
        </BuildReveal>
      </BuildInView>

      {project.image && (
        <BuildInView quiet className="w-full">
          <BuildReveal start={0} radius={16} className="mx-auto w-full max-w-xl">
            <figure className="flex flex-col items-center gap-3">
              <Shot
                src={project.image}
                alt="Todoska running in a terminal"
                sizes="576px"
                className="rotate-1"
              />
              <figcaption className="font-hand text-2xl text-marker-ink dark:text-marker">
                the real thing, running
              </figcaption>
            </figure>
          </BuildReveal>
        </BuildInView>
      )}

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}
