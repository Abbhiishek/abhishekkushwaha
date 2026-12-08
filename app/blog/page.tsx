import { AnimatedPage } from '@/components/AnimatedList';
import {
  FadeInView,
  StaggerContainer,
  StaggerItem,
} from '@/components/ui/motion';
import { SectionHeading } from '@/components/ui/section-heading';
import { getAllBlogPosts } from '@/lib/blogs';
import { pageSocialMetadata } from '@/lib/og-metadata';
import type { BlogPost } from '@/lib/types';
import { ArrowUpRight, Calendar, Clock } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Focused essays on AI engineering, hybrid search, ranking systems, real-time AI products, and the infrastructure behind them.',
  ...pageSocialMetadata({
    page: 'blogs',
    title: 'Blog',
    description:
      'Focused essays on AI engineering, hybrid search, ranking systems, real-time AI products, and the infrastructure behind them.',
  }),
};

export default function Blogs() {
  const posts = getAllBlogPosts();
  const featured = posts.filter((p) => p.featured);
  const archive = posts.filter((p) => !p.featured);
  const archiveByYear = groupByYear(archive);
  const years = Object.keys(archiveByYear).sort(
    (a, b) => Number(b) - Number(a)
  );

  return (
    <AnimatedPage className="w-full min-h-screen h-full p-4 lg:p-8 flex flex-col items-center text-center relative">
      <section className="flex flex-col items-center w-full mt-16 lg:mt-0 gap-16 lg:gap-20 mb-20">
        <SectionHeading
          as="h1"
          title="Blog"
          intro="Focused essays on the engineering work behind AI products: real-time systems, LLM evaluation, hybrid search, recommendations, ranking loops, and the infrastructure that keeps everything safe to scale."
        />

        {featured.length > 0 && (
          <FadeInView className="w-full">
            <section className="flex flex-col items-center w-full">
              <StaggerContainer className="grid w-full max-w-5xl mx-auto grid-cols-1 lg:grid-cols-2 justify-items-center gap-4 lg:gap-5">
                {featured.map((post) => (
                  <StaggerItem key={post.slug} className="w-full">
                    <FeaturedPostCard post={post} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </section>
          </FadeInView>
        )}

        {years.map((year) => (
          <FadeInView key={year} className="w-full">
            <section className="flex flex-col items-center gap-6 w-full">
              <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                {year}
              </h2>
              <StaggerContainer className="flex flex-col items-center w-full max-w-3xl mx-auto border-t border-zinc-900/10 dark:border-white/10">
                {archiveByYear[year].map((post) => (
                  <StaggerItem key={post.slug} className="w-full">
                    <ArchivePostRow post={post} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </section>
          </FadeInView>
        ))}
      </section>
    </AnimatedPage>
  );
}

function FeaturedPostCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-cuelume-hover="chime"
      className="group relative flex flex-col items-center text-center gap-4 p-6 rounded-xl ring-1 ring-zinc-900/10 dark:ring-white/10 hover:ring-brand-ember/40 dark:hover:ring-brand-peach/40 transition-colors h-full overflow-hidden"
    >
      <header className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <Calendar size={12} />
          {formatDate(post.date)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock size={12} />
          {post.readingTime}m
        </span>
      </header>
      <h2 className="text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-zinc-100 leading-tight tracking-tight group-hover:text-brand-ember dark:group-hover:text-brand-peach transition-colors">
        {post.title}
      </h2>
      <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed line-clamp-3">
        {post.description}
      </p>
      <span className="mt-auto inline-flex items-center justify-center gap-1 text-sm text-brand-ember dark:text-brand-peach group-hover:translate-x-0.5 transition-transform">
        Read
        <ArrowUpRight size={12} />
      </span>
    </Link>
  );
}

function ArchivePostRow({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-cuelume-hover="whisper"
      className="group flex flex-col items-center text-center gap-1.5 py-5 px-2 border-b border-zinc-900/10 dark:border-white/10 transition-colors"
    >
      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-brand-ember dark:group-hover:text-brand-peach transition-colors">
        {post.title}
      </h3>
      <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-2">
        {post.description}
      </p>
      <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
        <span>{post.readingTime}m</span>
        <ArrowUpRight
          size={14}
          className="text-zinc-600 dark:text-zinc-400 group-hover:text-brand-ember dark:group-hover:text-brand-peach group-hover:translate-x-0.5 transition-all"
        />
      </div>
    </Link>
  );
}

function groupByYear(posts: BlogPost[]): Record<string, BlogPost[]> {
  return posts.reduce<Record<string, BlogPost[]>>((acc, post) => {
    const year = post.date
      ? new Date(post.date).getFullYear().toString()
      : 'Undated';
    if (!acc[year]) acc[year] = [];
    acc[year].push(post);
    return acc;
  }, {});
}

function formatDate(date: string) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
