import { HandNote } from '@/components/projects/HandNote';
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
import { WiidgetsReadme } from '@/components/projects/scenes/WiidgetsReadme';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';

export default function WiidgetsPage({ project }: { project: Project }) {
  return (
    <ProjectPage>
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
            <p className="max-w-xl text-balance text-xl text-zinc-800 dark:text-zinc-200">
              One line of markdown, and your README gets a{' '}
              <span className={marker}>live widget</span>.
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} />
            <ProjectLinks project={project} />
          </div>
        </BuildReveal>
        <div className="relative w-full max-w-xl">
          <HandNote
            text="the URL is the whole product"
            start={0.25}
            className="-top-12 right-0 sm:-right-24"
          />
          <BuildReveal start={0.15} radius={16}>
            <WiidgetsReadme />
          </BuildReveal>
        </div>
      </BuildInView>

      {/* One big lesson, two smaller ones */}
      <BuildInView quiet className="w-full">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-8">
          <BuildReveal start={0} radius={10}>
            <p
              className={cn(
                'text-balance text-3xl leading-tight tracking-tight text-zinc-900 sm:text-4xl dark:text-white',
                display
              )}
            >
              For developer tools, distribution can be the product.
            </p>
          </BuildReveal>
          <BuildReveal start={0.15} radius={8}>
            <div className="flex flex-col gap-3 text-balance text-lg text-zinc-700 dark:text-zinc-300">
              <p>
                SVG was a constraint, but it is exactly what let the cards
                travel into any README.
              </p>
              <p>
                Clear endpoint names lowered the cost of trying it more than a
                dashboard ever would have.
              </p>
            </div>
          </BuildReveal>
        </div>
      </BuildInView>

      {project.image && (
        <BuildInView quiet className="w-full">
          <BuildReveal start={0} radius={16} className="mx-auto w-full max-w-3xl">
            <Shot
              src={project.image}
              alt="The Wiidgets site"
              sizes="(min-width: 1024px) 768px, 100vw"
              className="-rotate-1"
            />
          </BuildReveal>
        </BuildInView>
      )}

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}
