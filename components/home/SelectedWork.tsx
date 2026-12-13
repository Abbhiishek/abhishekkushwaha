import { display } from '@/components/projects/frames';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { ArrowRight } from '@/components/ui/icons';
import { InkIn } from '@/components/ui/ink';
import { SectionHeading } from '@/components/ui/section-heading';
import { getProjectBySlug } from '@/lib/project';
import { cn } from '@/utils/cn';
import Link from 'next/link';

// The three products that back up the hero's claim, each with its own note.
const picks = [
  { slug: 'mockmentor', note: 'with OpenAI' },
  { slug: 'nuvyam', note: 'for agents' },
  { slug: 'vaaniflow', note: 'open source' },
];

/** Proof on the home page: the flagship projects, one click from their stories. */
export default function SelectedWork() {
  const rows = picks.flatMap((pick) => {
    const project = getProjectBySlug(pick.slug);
    return project ? [{ ...pick, project }] : [];
  });
  if (rows.length === 0) return null;

  return (
    <BuildInView quiet className="w-full max-w-3xl px-4">
      <section
        aria-label="Selected work"
        className="flex w-full flex-col items-center gap-10"
      >
        <InkIn>
          <SectionHeading
            title="Things I've built"
            intro="AI products people rely on. Each one has its own story."
          />
        </InkIn>

        <ul className="flex w-full flex-col">
          {rows.map(({ project, note }, i) => (
            <li
              key={project.slug}
              className="border-b border-dashed border-marker-ink/25 last:border-0 dark:border-marker/20"
            >
              <BuildReveal start={0.05 + i * 0.08} radius={12}>
                <Link
                  href={`/project/${project.slug}`}
                  data-cuelume-hover="tick"
                  className="group grid grid-cols-1 items-center gap-3 rounded-xl px-2 py-7 text-center transition-colors hover:bg-scene-cloud/60 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-6 sm:text-left dark:hover:bg-white/5"
                >
                  <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
                    {note}
                  </span>
                  <span className="flex min-w-0 flex-col items-center gap-1.5 sm:items-start">
                    <span
                      className={cn(
                        'text-3xl tracking-tight text-zinc-900 dark:text-white',
                        display
                      )}
                    >
                      {project.title}
                    </span>
                    <span className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
                      {project.tagline}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    size={20}
                    className="mx-auto shrink-0 text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white"
                  />
                </Link>
              </BuildReveal>
            </li>
          ))}
        </ul>

        <MoreLink href="/project" label="All projects" />
      </section>
    </BuildInView>
  );
}

export function MoreLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      data-cuelume-hover="tick"
      className="group inline-flex items-center gap-1.5 [@media(pointer:coarse)]:min-h-11 font-medium text-marker-ink underline-offset-4 hover:underline dark:text-marker"
    >
      {label}
      <ArrowRight
        aria-hidden
        size={16}
        className="transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
