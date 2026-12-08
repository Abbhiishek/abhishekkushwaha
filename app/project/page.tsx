import ContactCTA from '@/components/home/ContactCTA';
import {
  Badge,
  display,
  firstYear,
  marker,
  ProjectPage,
  Shot,
} from '@/components/projects/kit';
import { HeyMiboScreens } from '@/components/projects/scenes/HeyMiboScreens';
import { HiringPipeline } from '@/components/projects/scenes/HiringPipeline';
import { MockMentorQuiz } from '@/components/projects/scenes/MockMentorQuiz';
import { NuvyamLanes } from '@/components/projects/scenes/NuvyamLanes';
import { VaaniDictation } from '@/components/projects/scenes/VaaniDictation';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { InkIn } from '@/components/ui/ink';
import { SectionHeading } from '@/components/ui/section-heading';
import { pageSocialMetadata } from '@/lib/og-metadata';
import { getProjectBySlug, projects } from '@/lib/project';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import { Hammer } from 'lucide-react';
import { ArrowRight, ExternalLink } from '@/components/ui/icons';
import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SiOpenai } from 'react-icons/si';

const title = "Things I've built";
const description =
  'AI products by Abhishek Kushwaha: MockMentor, an AI exam coach built in partnership with OpenAI; Nuvyam; VaaniFlow; the HyrecruitAI hiring platform; and the tools and early builds behind them.';

export const metadata: Metadata = {
  title,
  description,
  keywords:
    'projects, mockmentor, chatgpt app, openai, nuvyam, vaaniflow, hyrecruitai, heymibo, kabootr, ai products',
  ...pageSocialMetadata({ page: 'projects', title, description }),
};

// The flagships, each with a live scene from its own page.
const chapters: {
  slug: string;
  note: string;
  scene: React.ReactNode;
}[] = [
  { slug: 'mockmentor', note: 'built in partnership with OpenAI', scene: <MockMentorQuiz /> },
  { slug: 'nuvyam', note: 'agents, side by side', scene: <NuvyamLanes /> },
  { slug: 'vaaniflow', note: 'open source', scene: <VaaniDictation /> },
  {
    slug: 'hyrecruitai',
    note: 'as co-founder and CTO',
    scene: <HiringPipeline />,
  },
];

export default function ProjectsIndex() {
  const mibo = getProjectBySlug('heymibo')!;
  const kabootr = getProjectBySlug('kabootr')!;
  const earlier = projects.filter((p) => p.group === 'earlier');
  const suite = [
    { id: 'pdf', name: 'PDF Tools', image: '/pdf-kabootr.png' },
    { id: 'pixel', name: 'PixelMorph', image: '/pixel-kabootr.png' },
    {
      id: 'linky',
      name: 'Linky',
      image: '/linky-kabootr.png',
      building: true,
    },
  ];

  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex min-h-[calc(70svh-5rem)] w-full flex-col items-center justify-center gap-5 pt-6">
        <BuildReveal start={0} radius={10}>
          <h1
            className={cn(
              'text-[clamp(2.4rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
              display
            )}
          >
            Things I&apos;ve{' '}
            <span className="whitespace-nowrap">
              <span className={marker}>
                <Badge icon={Hammer} />
                built
              </span>
              .
            </span>
          </h1>
        </BuildReveal>
        <BuildReveal start={0.15} radius={6} className="max-w-lg">
          <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
            AI products people rely on, tools I use every day, and the early
            builds that taught me how.
          </p>
        </BuildReveal>
      </BuildInView>

      {/* Flagships, alternating sides */}
      {chapters.map((c, i) => {
        const p = getProjectBySlug(c.slug)!;
        return (
          <BuildInView quiet key={c.slug} className="w-full">
            <article
              className={cn(
                'grid w-full grid-cols-1 items-center gap-12 lg:gap-16 [&>*]:min-w-0',
                i % 2
                  ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:[&>*:first-child]:order-2'
                  : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]'
              )}
            >
              <BuildReveal start={0} radius={10}>
                <ChapterText project={p} note={c.note} />
              </BuildReveal>
              <BuildReveal start={0.15} radius={16}>
                {c.scene}
              </BuildReveal>
            </article>
          </BuildInView>
        );
      })}

      {/* Now building */}
      <BuildInView quiet className="w-full">
        <article className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16 [&>*]:min-w-0">
          <BuildReveal start={0} radius={10}>
            <ChapterText project={mibo} note="still building" />
          </BuildReveal>
          <BuildReveal start={0.15} radius={24} className="w-full">
            <HeyMiboScreens />
          </BuildReveal>
        </article>
      </BuildInView>

      {/* The Kabootr suite */}
      <BuildInView quiet className="w-full">
        <section className="flex w-full flex-col items-center gap-10">
          <BuildReveal start={0} radius={16} className="w-full max-w-2xl">
            <Link
              href={`/project/${kabootr.slug}`}
              aria-label="The Kabootr suite"
              className="group relative block aspect-[1200/630] w-full"
            >
              {suite.map((s, i) => (
                <Shot
                  key={s.id}
                  src={s.image}
                  alt=""
                  sizes="(min-width: 768px) 480px, 75vw"
                  className={cn(
                    'absolute top-0 w-[74%] transition-transform duration-500',
                    i === 0 && 'left-0 z-0 -rotate-6 group-hover:-rotate-[8deg]',
                    i === 1 && 'left-[13%] top-[6%] z-20 rotate-1',
                    i === 2 && 'right-0 z-10 rotate-6 group-hover:rotate-[8deg]'
                  )}
                />
              ))}
            </Link>
          </BuildReveal>
          <BuildReveal start={0.15} radius={10}>
            <div className="flex flex-col items-center gap-3">
              <h2
                className={cn(
                  'text-4xl tracking-tight text-zinc-900 dark:text-white',
                  display
                )}
              >
                <Link
                  href={`/project/${kabootr.slug}`}
                  className="hover:underline hover:decoration-2 hover:underline-offset-8"
                >
                  The Kabootr suite
                </Link>
              </h2>
              <p className="max-w-md text-balance text-zinc-700 dark:text-zinc-300">
                {kabootr.tagline}
              </p>
              <ul className="mt-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                {suite.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/project/kabootr#${s.id}`}
                      data-cuelume-hover="tick"
                      className="group inline-flex items-center gap-1 font-medium text-marker-ink underline-offset-4 hover:underline dark:text-marker"
                    >
                      {s.name}
                      <ExternalLink
                        aria-hidden
                        size={14}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>
                    {s.building && (
                      <span className="ml-1.5 font-hand text-lg text-zinc-700 dark:text-zinc-300">
                        (still building)
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </BuildReveal>
        </section>
      </BuildInView>

      {/* Earlier builds: a quiet list */}
      <BuildInView quiet className="w-full">
        <section className="flex w-full flex-col items-center gap-10">
          <InkIn>
            <SectionHeading
              title="Earlier builds"
              intro="Rough in places, but each one taught me something I still use."
            />
          </InkIn>
          <ul className="flex w-full max-w-2xl flex-col">
            {earlier.map((p, i) => (
              <li key={p.slug}>
                <BuildReveal start={0.1 + i * 0.08} radius={12}>
                  <Link
                    href={`/project/${p.slug}`}
                    data-cuelume-hover="tick"
                    className="group flex items-center gap-4 rounded-xl px-2 py-4 text-left transition-colors hover:bg-scene-cloud/60 sm:gap-6 dark:hover:bg-white/5"
                  >
                    <span className="w-12 shrink-0 font-hand text-2xl leading-none text-marker-ink dark:text-marker">
                      {firstYear(p.period)}
                    </span>
                    {p.image && (
                      <span className="relative hidden aspect-[2/1] w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-900 ring-1 ring-black/10 sm:block dark:ring-white/10">
                        <Image
                          src={p.image}
                          alt=""
                          fill
                          sizes="112px"
                          unoptimized={p.image.endsWith('.gif')}
                          className="object-cover object-top"
                        />
                      </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="font-semibold text-zinc-900 dark:text-white">
                        {p.title}
                      </span>
                      <span className="text-sm text-zinc-700 dark:text-zinc-300">
                        {p.tagline}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden
                      size={18}
                      className="shrink-0 text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white"
                    />
                  </Link>
                </BuildReveal>
              </li>
            ))}
          </ul>
        </section>
      </BuildInView>

      <ContactCTA />
    </ProjectPage>
  );
}

function ChapterText({ project, note }: { project: Project; note: string }) {
  return (
    <div className="flex flex-col items-center gap-4 lg:items-start lg:text-left">
      <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
        {project.slug === 'mockmentor' && (
          <SiOpenai
            aria-hidden
            className="mr-1.5 inline-block align-[-0.1em]"
            size={18}
          />
        )}
        {note}
      </span>
      <h2
        className={cn(
          'text-5xl tracking-tight text-zinc-900 dark:text-white',
          display
        )}
      >
        <Link
          href={`/project/${project.slug}`}
          className="hover:underline hover:decoration-2 hover:underline-offset-8"
        >
          {project.title}
        </Link>
      </h2>
      <p className="max-w-md text-balance text-xl text-zinc-800 dark:text-zinc-200">
        {project.tagline}
      </p>
      <p className="max-w-md text-balance text-zinc-700 dark:text-zinc-300">
        {project.description}
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
        <Link
          href={`/project/${project.slug}`}
          data-cuelume-hover="sparkle"
          className="group inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white"
        >
          {project.group === 'building' ? 'Still crafting it' : 'Read the story'}
          <ArrowRight
            aria-hidden
            size={14}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cuelume-hover="tick"
            className="inline-flex items-center gap-1 px-2 py-2.5 text-sm font-medium text-marker-ink underline-offset-4 hover:underline dark:text-marker"
          >
            Visit
            <ExternalLink aria-hidden size={14} />
          </a>
        )}
      </div>
    </div>
  );
}

