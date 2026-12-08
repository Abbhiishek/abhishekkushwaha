'use client';

import {
  FadeInView,
  StaggerContainer,
  StaggerItem,
} from '@/components/ui/motion';
import type { BlogPost } from '@/lib/types';
import { SectionHeading } from '@/components/ui/section-heading';
import Link from 'next/link';

export default function SelectedWriting({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="flex w-full max-w-3xl flex-col gap-10" aria-label="Selected writing">
      <FadeInView>
        <SectionHeading
          title="Selected writing"
          intro="The parts of shipping AI that don't fit in a tweet: guardrails, voice pipelines, semantic caching, LLM evals, embeddings, and multi-tenant SaaS plumbing."
          action={{ href: '/blog', label: 'Full archive' }}
        />
      </FadeInView>

      <StaggerContainer
        data-sound-density="dense"
        className="flex flex-col border-t border-zinc-900/10 dark:border-white/10"
      >
        {posts.map((post) => (
          <StaggerItem key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              data-cuelume-hover="whisper"
              className="group flex flex-col items-center gap-1.5 border-b border-zinc-900/10 px-2 py-5 text-center dark:border-white/10"
            >
              <h3 className="font-semibold text-zinc-900 transition-colors group-hover:text-brand-ember dark:text-zinc-100 dark:group-hover:text-brand-peach">
                {post.title}
              </h3>
              <p className="line-clamp-2 max-w-2xl text-sm text-zinc-700 dark:text-zinc-300">
                {post.description}
              </p>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">
                {post.readingTime} min read
              </span>
            </Link>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
