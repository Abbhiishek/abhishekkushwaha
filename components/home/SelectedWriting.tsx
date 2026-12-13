import { MoreLink } from '@/components/home/SelectedWork';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { ArrowRight } from '@/components/ui/icons';
import { InkIn } from '@/components/ui/ink';
import { SectionHeading } from '@/components/ui/section-heading';
import type { BlogPost } from '@/lib/types';
import Link from 'next/link';

/** The newest posts, so the home page shows the writing as well as the work. */
export default function SelectedWriting({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <BuildInView quiet className="w-full max-w-3xl px-4">
      <section
        aria-label="Latest writing"
        className="flex w-full flex-col items-center gap-10"
      >
        <InkIn>
          <SectionHeading
            title="Notes from the build"
            intro="How the systems I build actually work, and what broke on the way."
          />
        </InkIn>

        <ul data-sound-density="dense" className="flex w-full flex-col">
          {posts.map((post, i) => (
            <li key={post.slug}>
              <BuildReveal start={0.05 + i * 0.08} radius={12}>
                <Link
                  href={`/blog/${post.slug}`}
                  data-cuelume-hover="tick"
                  className="group flex flex-col items-center gap-2 rounded-xl px-2 py-4 text-center transition-colors hover:bg-scene-cloud/60 sm:flex-row sm:gap-6 sm:text-left dark:hover:bg-white/5"
                >
                  <span className="shrink-0 font-hand text-2xl leading-none text-marker-ink sm:w-20 dark:text-marker">
                    {post.readingTime} min
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-balance text-lg font-semibold text-zinc-900 dark:text-white">
                      {post.title}
                    </span>
                    <span className="line-clamp-2 text-zinc-700 dark:text-zinc-300">
                      {post.description}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    size={18}
                    className="hidden shrink-0 text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900 sm:block dark:text-zinc-400 dark:group-hover:text-white"
                  />
                </Link>
              </BuildReveal>
            </li>
          ))}
        </ul>

        <MoreLink href="/blog" label="All notes" />
      </section>
    </BuildInView>
  );
}
