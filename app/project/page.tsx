import {
  AnimatedGrid,
  AnimatedItem,
  AnimatedPage,
} from '@/components/AnimatedList';
import { SectionHeading } from '@/components/ui/section-heading';
import { pageSocialMetadata } from '@/lib/og-metadata';
import { projects } from '@/lib/project';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import { ArrowUpRight } from 'lucide-react';
import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Systems & Experiments',
  description:
    'Side systems, OSS, and experiments across portfolio SaaS, API endpoints, developer communities, and CLI tools.',
  keywords: 'projects, open-source, developer tooling, cli, api design',
  ...pageSocialMetadata({
    page: 'projects',
    title: 'Systems & Experiments',
    description:
      'Side systems, OSS, and experiments across portfolio SaaS, API endpoints, developer communities, and CLI tools.',
  }),
};

export default function ProjectPage() {
  return (
    <AnimatedPage className="w-full min-h-screen h-full p-4 lg:p-8 flex flex-col items-center text-center relative">
      <section className="flex flex-col items-center text-center w-full max-w-5xl mx-auto mt-16 lg:mt-0 gap-10 mb-12">
        <SectionHeading
          as="h1"
          title="Systems & Experiments"
          intro="A tighter shelf of projects I built to learn product, systems, and developer experience in public. Less filler here: open a project for the build story, constraints, and lessons."
        />

        <AnimatedGrid className="grid w-full grid-cols-1 md:grid-cols-2 justify-items-center gap-4 lg:gap-5">
          {projects.map((project) => (
            <AnimatedItem key={project.slug} className="w-full h-full">
              <ProjectCard project={project} />
            </AnimatedItem>
          ))}
        </AnimatedGrid>
      </section>
    </AnimatedPage>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/project/${project.slug}`}
      data-cuelume-hover="sparkle"
      className="group relative flex h-full w-full flex-col items-center gap-4 rounded-2xl p-3 text-center ring-1 ring-zinc-900/10 transition-all duration-300 hover:-translate-y-1 hover:ring-zinc-900/20 dark:ring-white/10 dark:hover:ring-white/20 sm:p-4"
    >
      <div className="relative h-48 w-full overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10 sm:h-56">
        <Image
          src={project.image}
          alt={project.title}
          fill
          className={cn(
            'transition-transform duration-500 group-hover:scale-105',
            project.slug === 'nuvyam'
              ? 'object-contain bg-[#080d1c]'
              : 'object-cover saturate-125 contrast-105'
          )}
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent"
        />
      </div>

      <section className="flex flex-1 flex-col items-center gap-3 px-1 pb-1 text-center">
        <div className="flex flex-col items-center gap-1.5">
          <h2 className="text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight group-hover:text-brand-ember dark:group-hover:text-brand-peach transition-colors">
            {project.title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 line-clamp-3">
            {project.description}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-center text-xs text-zinc-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors">
            Read the build
            <ArrowUpRight
              size={12}
              className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </span>
        </div>
      </section>
    </Link>
  );
}
