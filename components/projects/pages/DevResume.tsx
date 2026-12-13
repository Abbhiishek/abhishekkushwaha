import {
  BackLink,
  display,
  marker,
  MetaLine,
  NextUp,
  ProjectLinks,
  ProjectPage,
  Shot,
} from '@/components/projects/kit';
import { DevResumeDomain } from '@/components/projects/scenes/DevResumeDomain';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';

// Each lesson as "it sounded like X, it turned out to be Y".
const lessons = [
  {
    sounded: 'a design template',
    was: 'a small SaaS product, with accounts, publishing and support.',
  },
  {
    sounded: 'a small feature',
    was: 'custom domains: DNS, routing, verification and a lot of user guidance.',
  },
  {
    sounded: 'a layout problem',
    was: 'a content problem. Structured fields let people publish fast and still look polished.',
  },
];

export default function DevResumePage({ project }: { project: Project }) {
  return (
    <ProjectPage>
      <BuildInView className="grid w-full grid-cols-1 items-center gap-14 pt-4 lg:grid-cols-2 lg:gap-16 lg:pt-10 [&>*]:min-w-0">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5 lg:items-start lg:text-left">
            <BackLink />
            <h1
              className={cn(
                'text-[clamp(2.6rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              {project.title}
            </h1>
            <p className="max-w-md text-balance text-xl text-zinc-800 dark:text-zinc-200">
              A developer portfolio on{' '}
              <span className="whitespace-nowrap">
                <span className={marker}>your own domain</span>,
              </span>{' '}
              without touching a layout.
            </p>
            <p className="max-w-md text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} className="lg:justify-start" />
            <ProjectLinks project={project} className="lg:justify-start" />
          </div>
        </BuildReveal>
        <BuildReveal start={0.15} radius={16}>
          <DevResumeDomain />
        </BuildReveal>
      </BuildInView>

      <BuildInView quiet className="w-full">
        <ul className="mx-auto flex max-w-2xl flex-col gap-10">
          {lessons.map((l, i) => (
            <li key={l.sounded}>
              <BuildReveal start={0.1 + i * 0.12} radius={8}>
                <p className="text-balance text-xl leading-snug text-zinc-800 dark:text-zinc-200">
                  <span className="font-hand text-2xl text-marker-ink dark:text-marker">
                    sounded like {l.sounded},
                  </span>{' '}
                  turned out to be {l.was}
                </p>
              </BuildReveal>
            </li>
          ))}
        </ul>
      </BuildInView>

      {project.image && (
        <BuildInView quiet className="w-full">
          <BuildReveal start={0} radius={16} className="mx-auto w-full max-w-3xl">
            <Shot
              src={project.image}
              alt="The DevResume site"
              sizes="(min-width: 1024px) 768px, 100vw"
              className="rotate-1"
            />
          </BuildReveal>
        </BuildInView>
      )}

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}
