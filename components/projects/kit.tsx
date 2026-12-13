/**
 * Small parts the project pages share. Each page composes its own layout from
 * these; nothing here decides how a page is arranged.
 */
import { AnimatedPage } from '@/components/AnimatedList';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { InkIn } from '@/components/ui/ink';
import { SectionHeading } from '@/components/ui/section-heading';
import { getBlogPostBySlug } from '@/lib/blogs';
import { getNextProject } from '@/lib/project';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import { Github } from 'lucide-react';
import { ArrowLeft, ArrowRight, ExternalLink } from '@/components/ui/icons';
import Image from 'next/image';
import Link from 'next/link';
import { display } from './frames';

export { Badge, display, IconTile, marker, Window } from './frames';

export function firstYear(period: string) {
  return period.match(/\d{4}/)?.[0] ?? period;
}

/** Page shell: the same outer rhythm as the about page. */
export function ProjectPage({ children }: { children: React.ReactNode }) {
  return (
    <AnimatedPage className="relative flex h-full min-h-screen w-full flex-col items-center p-4 text-center lg:p-8">
      <div className="mb-20 mt-10 flex w-full max-w-5xl flex-col items-center gap-28 lg:mt-0 lg:gap-36">
        {children}
      </div>
    </AnimatedPage>
  );
}

export function BackLink({
  href = '/project',
  label = 'All projects',
}: {
  href?: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      data-cuelume-hover="tick"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 transition-colors [@media(pointer:coarse)]:min-h-11 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
    >
      <ArrowLeft aria-hidden size={14} />
      {label}
    </Link>
  );
}

/** Year, role and stack on one quiet line. */
export function MetaLine({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-sm text-zinc-700 dark:text-zinc-300',
        className
      )}
    >
      <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
        {firstYear(project.period)}
      </span>
      {project.role && (
        <span className="font-medium text-zinc-900 dark:text-white">
          {project.role}
        </span>
      )}
      <span className="text-balance">Built with {listOf(project.stack)}</span>
    </p>
  );
}

/** "a, b and c" */
export function listOf(items: string[]) {
  return items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Visit / Source / Read the story. */
export function ProjectLinks({
  project,
  visitLabel,
  className,
}: {
  project: Project;
  visitLabel?: string;
  className?: string;
}) {
  const post = project.postSlug ? getBlogPostBySlug(project.postSlug) : null;
  if (!project.liveUrl && !project.githubUrl && !post) return null;
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-center gap-3',
        className
      )}
    >
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cuelume-hover="sparkle"
          className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white"
        >
          {visitLabel ?? `Visit ${project.title}`}
          <ExternalLink aria-hidden size={14} />
        </a>
      )}
      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cuelume-hover="sparkle"
          className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium text-zinc-900 ring-1 ring-zinc-900/25 transition-colors hover:ring-zinc-900/60 dark:text-white dark:ring-white/25 dark:hover:ring-white/60"
        >
          <Github aria-hidden size={14} />
          Source
        </a>
      )}
      {post && (
        <Link
          href={`/blog/${post.slug}`}
          data-cuelume-hover="tick"
          className="inline-flex items-center gap-1.5 px-2 py-2.5 text-sm font-medium text-marker-ink underline-offset-4 hover:underline dark:text-marker"
        >
          Read the build story
          <ExternalLink aria-hidden size={14} />
        </Link>
      )}
    </div>
  );
}

/** A titled section that builds itself in as it scrolls into view. */
export function Band({
  title,
  intro,
  children,
  className,
}: {
  title: React.ReactNode;
  intro?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <BuildInView quiet className="w-full">
      <section
        className={cn('flex w-full flex-col items-center gap-12', className)}
      >
        {/* The halo sits outside InkIn, whose mask would clip it to a box. */}
        <div className="scene-halo">
          <InkIn>
            <SectionHeading title={title} intro={intro} />
          </InkIn>
        </div>
        {children}
      </section>
    </BuildInView>
  );
}

// Each screenshot's own shape, so nothing gets cropped.
const shape: Record<string, string> = {
  '/nuvyam-banner.png': 'aspect-[1002/593]',
  '/vaaniflow.png': 'aspect-[1200/630]',
  '/todoska.gif': 'aspect-video',
  '/devresume.png': 'aspect-[2535/1225]',
  '/wiidgets.png': 'aspect-[2532/1230]',
  '/ccm.png': 'aspect-[2541/1216]',
};

/** A product screenshot laid straight onto the painting, no card. */
export function Shot({
  src,
  alt,
  sizes,
  priority,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-2xl bg-zinc-900 shadow-[0_24px_60px_-20px_rgb(20_34_26/0.55)] ring-1 ring-black/10 dark:ring-white/10',
        shape[src] ?? 'aspect-[3/2]',
        className
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={src.endsWith('.gif')}
        className="object-cover object-top"
      />
    </div>
  );
}

/** The project after this one, so a reader keeps going. */
export function NextUp({ slug }: { slug: string }) {
  const next = getNextProject(slug);
  return (
    <BuildInView quiet className="w-full">
      <BuildReveal start={0} radius={16} className="mx-auto w-full max-w-md">
        <Link
          href={`/project/${next.slug}`}
          data-cuelume-hover="sparkle"
          className="group flex flex-col items-center gap-3"
        >
          <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
            next up
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-3 text-4xl tracking-tight text-zinc-900 dark:text-white',
              display
            )}
          >
            {next.title}
            <ArrowRight
              aria-hidden
              size={26}
              className="transition-transform group-hover:translate-x-1.5"
            />
          </span>
          <span className="max-w-sm text-balance text-zinc-700 dark:text-zinc-300">
            {next.tagline}
          </span>
        </Link>
      </BuildReveal>
    </BuildInView>
  );
}
