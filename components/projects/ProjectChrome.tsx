'use client';

import { FadeIn } from '@/components/ui/motion';
import type { ProjectDetail } from '@/lib/project-details';
import type { Project } from '@/lib/types';
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import Link from 'next/link';

export function BackLink() {
  return (
    <FadeIn delay={0.05}>
      <Link
        href="/project"
        data-cuelume-hover="tick"
        className="inline-flex items-center justify-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
      >
        <ArrowLeft size={14} />
        Back to projects
      </Link>
    </FadeIn>
  );
}

export function ExternalLinks({ project }: { project: Project }) {
  if (!project.githubUrl && !project.liveUrl) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {project.githubUrl && (
        <a
          href={project.githubUrl}
          data-cuelume-hover="sparkle"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md ring-1 ring-zinc-900/10 dark:ring-white/10 text-zinc-700 dark:text-zinc-300 text-sm font-medium hover:ring-zinc-900 dark:hover:ring-zinc-100 transition-colors"
        >
          <Github size={14} />
          Source
          <ArrowUpRight size={12} />
        </a>
      )}
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          data-cuelume-hover="sparkle"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-white transition-colors"
        >
          Live
          <ArrowUpRight size={12} />
        </a>
      )}
    </div>
  );
}

export function ProjectChallenges({
  detail,
  title = 'Problems and approach',
}: {
  detail: ProjectDetail;
  title?: string;
}) {
  return (
    <section
      className="flex flex-col items-center gap-8 text-center"
      aria-label={title}
    >
      <div className="flex flex-col items-center gap-3">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {title}
        </h2>
        <p className="mx-auto max-w-2xl text-zinc-700 dark:text-zinc-300 leading-relaxed">
          The key product and engineering decisions, written as short
          problem-to-solution notes.
        </p>
      </div>

      <div className="w-full divide-y divide-zinc-900/10 dark:divide-white/10 border-y border-zinc-900/10 dark:border-white/10">
        {detail.challenges.map((challenge) => (
          <article
            key={challenge.title}
            className="mx-auto flex max-w-3xl flex-col items-center gap-4 py-8 text-center"
          >
            <h3 className="text-xl sm:text-2xl font-semibold leading-snug tracking-tight text-zinc-900 dark:text-zinc-100">
              {challenge.title}
            </h3>
            <div className="flex flex-col items-center gap-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              <p>{challenge.problem}</p>
              <p>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  Approach:{' '}
                </span>
                {challenge.approach}
              </p>
              {challenge.outcome && (
                <p className="mx-auto max-w-2xl border-t border-brand-peach pt-4 text-zinc-800 dark:text-zinc-200">
                  {challenge.outcome}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
