import ContactCTA from '@/components/home/ContactCTA';
import { Badge, display, marker, ProjectPage } from '@/components/projects/kit';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { InkIn } from '@/components/ui/ink';
import { getAllBlogPosts } from '@/lib/blogs';
import { series } from '@/lib/series';
import { pageSocialMetadata } from '@/lib/og-metadata';
import type { BlogPost } from '@/lib/types';
import { cn } from '@/utils/cn';
import { ArrowRight, Pencil } from '@/components/ui/icons';
import { Metadata } from 'next';
import Link from 'next/link';

const title = 'Notes from the build';
const description =
  'Interactive, story-driven explainers by Abhishek Kushwaha: Git, Docker, Kubernetes, load balancers, Kafka vs RabbitMQ and AI agent platforms.';

export const metadata: Metadata = {
  title: 'Blog',
  description,
  ...pageSocialMetadata({ page: 'blogs', title, description }),
};

export default function Blogs() {
  const posts = getAllBlogPosts();
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const chapters = series.slugs.flatMap((s) => bySlug.get(s) ?? []);
  const others = posts.filter((p) => !series.slugs.includes(p.slug));

  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex min-h-[calc(55svh-5rem)] w-full flex-col items-center justify-center gap-5 pt-6">
        <BuildReveal start={0} radius={10}>
          <h1
            className={cn(
              'text-[clamp(2.4rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
              display
            )}
          >
            Notes from the{' '}
            <span className="whitespace-nowrap">
              <span className={marker}>
                <Badge icon={Pencil} />
                build
              </span>
              .
            </span>
          </h1>
        </BuildReveal>
        <BuildReveal start={0.15} radius={6} className="max-w-lg">
          <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
            How the systems I build and run actually work, and what broke on
            the way.
          </p>
        </BuildReveal>
      </BuildInView>

      {chapters.length > 0 && (
        <BuildInView quiet className="w-full">
          <section
            aria-labelledby="series"
            className="flex w-full flex-col items-center gap-10"
          >
            <div className="scene-halo flex max-w-xl flex-col items-center gap-3">
              <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
                a series, best read in order
              </span>
              <InkIn>
                <h2
                  id="series"
                  className={cn(
                    'text-[1.9rem] tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl dark:text-white',
                    display
                  )}
                >
                  {series.name}
                </h2>
              </InkIn>
              <p className="text-balance text-zinc-700 dark:text-zinc-300">
                {series.intro}
              </p>
            </div>
            <ol className="flex w-full max-w-3xl flex-col">
              {chapters.map((p, i) => (
                <li key={p.slug} className="relative">
                  {/* Thread from this chapter's badge to the next one's.
                      Badge centre: px-3 + half of w-10; it spans 1.5–4rem. */}
                  {i < chapters.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute -bottom-4 left-[calc(2rem-1px)] top-[4.5rem] hidden border-l-2 border-dashed border-marker-ink/30 sm:block dark:border-marker/25"
                    />
                  )}
                  <BuildReveal start={0.1 + i * 0.06} radius={12}>
                    <Chapter post={p} n={series.slugs.indexOf(p.slug) + 1} />
                  </BuildReveal>
                </li>
              ))}
            </ol>
          </section>
        </BuildInView>
      )}

      {others.length > 0 && (
        <BuildInView quiet className="w-full">
          <section
            aria-labelledby="also"
            className="flex w-full flex-col items-center gap-8"
          >
            <InkIn>
              <h2
                id="also"
                className={cn(
                  'text-[1.75rem] tracking-tight text-zinc-900 sm:text-3xl dark:text-white',
                  display
                )}
              >
                Also in the notebook
              </h2>
            </InkIn>
            <ul className="flex w-full max-w-3xl flex-col">
              {others.map((p) => (
                <li key={p.slug}>
                  <Row post={p} />
                </li>
              ))}
            </ul>
          </section>
        </BuildInView>
      )}

      <ContactCTA />
    </ProjectPage>
  );
}

function Chapter({ post, n }: { post: BlogPost; n: number }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-cuelume-hover="tick"
      className="group relative flex flex-col items-center gap-3 rounded-2xl px-3 py-6 text-center transition-colors hover:bg-scene-cloud/70 sm:flex-row sm:items-start sm:gap-6 sm:text-left dark:hover:bg-white/5"
    >
      <span className="relative z-10 grid h-10 w-10 shrink-0 -rotate-3 place-items-center rounded-xl bg-marker-ink font-hand text-2xl leading-none text-white dark:bg-marker dark:text-scene-dusk">
        {n}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span
          className={cn(
            'text-balance text-2xl leading-tight tracking-tight text-zinc-900 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 sm:text-[1.7rem] dark:text-white',
            display
          )}
        >
          {post.title}
        </span>
        <span className="text-balance text-zinc-700 dark:text-zinc-300">
          {post.description}
        </span>
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          {post.readingTime} min read
        </span>
      </span>
      <ArrowRight
        aria-hidden
        size={18}
        className="hidden shrink-0 self-center text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900 sm:block dark:text-zinc-400 dark:group-hover:text-white"
      />
    </Link>
  );
}

function Row({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-cuelume-hover="tick"
      className="group flex flex-col gap-2 rounded-xl px-3 py-5 text-left transition-colors hover:bg-scene-cloud/70 sm:flex-row sm:items-center sm:gap-6 dark:hover:bg-white/5"
    >
      <span className="shrink-0 font-hand text-2xl leading-none text-marker-ink sm:w-24 dark:text-marker">
        {formatDate(post.date)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-lg font-semibold leading-snug text-zinc-900 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 dark:text-white">
          {post.title}
        </span>
        <span className="text-sm text-zinc-700 dark:text-zinc-300">
          {post.description}
        </span>
      </span>
      <ArrowRight
        aria-hidden
        size={18}
        className="hidden shrink-0 text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900 sm:block dark:text-zinc-400 dark:group-hover:text-white"
      />
    </Link>
  );
}

function formatDate(date: string) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}
