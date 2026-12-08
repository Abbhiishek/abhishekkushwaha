import { HandNote } from '@/components/projects/HandNote';
import {
  BackLink,
  display,
  MetaLine,
  NextUp,
  ProjectLinks,
  ProjectPage,
  Shot,
} from '@/components/projects/kit';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';

const lessons = [
  {
    title: 'Communities run on clear objects',
    body: 'Posts, projects, discussions, profiles and a way to moderate them. Get those right and the features follow.',
  },
  {
    title: 'A clean local setup is a feature',
    body: 'With a React front end, a Django API and Postgres, Docker was the difference between contributors and visitors.',
  },
  {
    title: 'Whole products teach faster',
    body: 'Owning the backend, the data and the deploy taught more product judgement than any small isolated demo.',
  },
];

export default function CodeCommunityMusicPage({
  project,
}: {
  project: Project;
}) {
  return (
    <ProjectPage>
      <BuildInView className="flex w-full flex-col items-center gap-14 pt-4 lg:pt-10">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5">
            <BackLink />
            <h1
              className={cn(
                'text-[clamp(2.4rem,6.5vw,4.25rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              {project.title}
            </h1>
            <p className="max-w-xl text-balance text-xl text-zinc-800 dark:text-zinc-200">
              An early full-stack build: a place for developers and musicians
              to share what they make.
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} />
            <ProjectLinks project={project} />
          </div>
        </BuildReveal>
        {project.image && (
          <div className="relative w-full max-w-3xl">
            <HandNote
              text="archived, but not forgotten"
              start={0.25}
              className="-top-12 right-0 sm:-right-16"
            />
            <BuildReveal start={0.15} radius={16}>
              <Shot
                src={project.image}
                alt="Code Community Music"
                sizes="(min-width: 1024px) 768px, 100vw"
                priority
                className="-rotate-1"
              />
            </BuildReveal>
          </div>
        )}
      </BuildInView>

      <BuildInView quiet className="w-full">
        <ul className="grid w-full grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-3">
          {lessons.map((l, i) => (
            <li key={l.title}>
              <BuildReveal start={0.1 + i * 0.1} radius={8}>
                <div className="flex flex-col items-center gap-2">
                  <h2
                    className={cn(
                      'text-balance text-2xl leading-tight tracking-tight text-zinc-900 dark:text-white',
                      display
                    )}
                  >
                    {l.title}
                  </h2>
                  <p className="max-w-xs text-balance text-zinc-700 dark:text-zinc-300">
                    {l.body}
                  </p>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ul>
      </BuildInView>

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}
