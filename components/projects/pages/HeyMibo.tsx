import { HandNote } from '@/components/projects/HandNote';
import {
  BackLink,
  Badge,
  display,
  marker,
  MetaLine,
  NextUp,
  ProjectPage,
} from '@/components/projects/kit';
import { HeyMiboScreens } from '@/components/projects/scenes/HeyMiboScreens';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import { Smartphone } from 'lucide-react';

// Built straight from what HeyMibo is for: analyse, manage, decide.
const jobs = [
  {
    verb: 'Understand',
    body: 'See what is actually working across your posts, in plain words instead of a wall of charts.',
  },
  {
    verb: 'Keep track',
    body: 'Ideas, drafts and posted work in one place, so the whole content journey is visible at once.',
  },
  {
    verb: 'Decide',
    body: 'Ask what to make next, and get an answer grounded in your own numbers, not generic advice.',
  },
];

export default function HeyMiboPage({ project }: { project: Project }) {
  return (
    <ProjectPage>
      {/* Hero and phone side by side on wide screens: this one is an app */}
      <BuildInView className="grid w-full grid-cols-1 items-center gap-14 pt-4 lg:grid-cols-[1fr_auto] lg:gap-20 lg:pt-10 [&>*]:min-w-0">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5 lg:items-start lg:text-left">
            <BackLink />
            <span className={cn(marker, 'text-sm')}>still building</span>
            <h1
              className={cn(
                'text-[clamp(2.6rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              {project.title}
            </h1>
            <p className="max-w-md text-balance text-xl text-zinc-800 sm:text-2xl dark:text-zinc-200">
              Your content journey,{' '}
              <span className="whitespace-nowrap">
                <span className={marker}>
                  <Badge icon={Smartphone} />
                  in your pocket
                </span>
                .
              </span>
            </p>
            <p className="max-w-md text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} className="lg:justify-start" />
          </div>
        </BuildReveal>

        <div className="relative mx-auto">
          <HandNote
            text="an early design"
            start={0.25}
            className="-top-10 right-0"
          />
          <BuildReveal start={0.15} radius={24}>
            <HeyMiboScreens />
          </BuildReveal>
        </div>
      </BuildInView>

      {/* Three jobs, as big verbs */}
      <BuildInView quiet className="w-full">
        <ul className="flex w-full flex-col items-center gap-14">
          {jobs.map((j, i) => (
            <li key={j.verb}>
              <BuildReveal start={0.1 + i * 0.12} radius={10}>
                <div className="flex max-w-xl flex-col items-center gap-2">
                  <span
                    className={cn(
                      'text-5xl tracking-tight text-zinc-900 sm:text-6xl dark:text-white',
                      display,
                      i % 2 ? 'rotate-1' : '-rotate-1'
                    )}
                  >
                    {j.verb}
                  </span>
                  <p className="text-balance text-lg text-zinc-700 dark:text-zinc-300">
                    {j.body}
                  </p>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ul>
      </BuildInView>

      <BuildInView quiet className="w-full">
        <BuildReveal start={0} radius={8} className="mx-auto max-w-lg">
          <p className="text-balance font-hand text-3xl leading-snug text-marker-ink dark:text-marker">
            Coming to Android. If you make content and want early access,{' '}
            <a
              href="mailto:abhishekkushwaha1479@gmail.com?subject=HeyMibo%20early%20access"
              className="underline decoration-2 underline-offset-4"
            >
              write to me
            </a>
            .
          </p>
        </BuildReveal>
      </BuildInView>

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}
