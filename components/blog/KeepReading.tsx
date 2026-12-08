import { display } from '@/components/projects/frames';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { InkIn } from '@/components/ui/ink';
import type { BlogPost } from '@/lib/types';
import { cn } from '@/utils/cn';
import { ArrowRight } from '@/components/ui/icons';
import Link from 'next/link';

/** "Keep reading": a short list of other posts under an article. */
export function KeepReading({
  posts,
  nextSlug,
  prevSlug,
}: {
  posts: BlogPost[];
  /** The next chapter of the series, labelled as such. */
  nextSlug?: string;
  prevSlug?: string;
}) {
  if (posts.length === 0) return null;

  return (
    <BuildInView quiet className="w-full max-w-3xl">
      <section
        aria-labelledby="keep-reading"
        className="flex w-full flex-col items-center gap-8"
      >
        <div className="flex flex-col items-center gap-2">
          <InkIn>
            <h2
              id="keep-reading"
              className={cn(
                'text-[1.75rem] tracking-tight text-zinc-900 sm:text-3xl lg:text-4xl dark:text-white',
                display
              )}
            >
              Keep reading
            </h2>
          </InkIn>
          <p className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
            {posts.length === 1 ? 'one more from the notebook' : 'more from the notebook'}
          </p>
        </div>
        <ul className="flex w-full flex-col">
          {posts.map((p, i) => (
            <li key={p.slug}>
              <BuildReveal start={0.1 + i * 0.08} radius={12}>
                <Link
                  href={`/blog/${p.slug}`}
                  data-cuelume-hover="tick"
                  className="group flex flex-col gap-2 rounded-xl px-3 py-5 text-left transition-colors hover:bg-scene-cloud/70 sm:flex-row sm:items-center sm:gap-6 dark:hover:bg-white/5"
                >
                  <span className="shrink-0 font-hand sm:w-44 text-2xl leading-none text-marker-ink dark:text-marker">
                    {p.slug === nextSlug
                      ? 'next chapter'
                      : p.slug === prevSlug
                        ? 'previous chapter'
                        : `${p.readingTime} min read`}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-lg font-semibold leading-snug text-zinc-900 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 dark:text-white">
                      {p.title}
                    </span>
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">
                      {p.description}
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
      </section>
    </BuildInView>
  );
}
