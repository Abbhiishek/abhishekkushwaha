import { Badge, display, marker, ProjectPage } from '@/components/projects/kit';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { ArrowRight, Home } from '@/components/ui/icons';
import { cn } from '@/utils/cn';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

const places = [
  { href: '/project', label: 'Projects' },
  { href: '/blog', label: 'Notes' },
  { href: '/skills', label: 'Skills' },
  { href: '/about', label: 'About' },
];

export default function NotFound() {
  return (
    <ProjectPage>
      <BuildInView className="flex min-h-[calc(70svh-5rem)] w-full flex-col items-center justify-center gap-6 pt-6">
        <BuildReveal start={0} radius={6}>
          <span className="font-hand text-3xl leading-none text-marker-ink dark:text-marker">
            404
          </span>
        </BuildReveal>
        <BuildReveal start={0.1} radius={10}>
          <h1
            className={cn(
              'text-[clamp(2.4rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
              display
            )}
          >
            This path leads{' '}
            <span className="whitespace-nowrap">
              <span className={marker}>nowhere</span>.
            </span>
          </h1>
        </BuildReveal>
        <BuildReveal start={0.2} radius={6} className="max-w-md">
          <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
            The page may have moved, or the link was mistyped. Everything else
            is still where it was.
          </p>
        </BuildReveal>
        <BuildReveal start={0.3} radius={999}>
          <Link
            href="/"
            data-cuelume-hover="sparkle"
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white"
          >
            <Home aria-hidden size={15} />
            Back home
          </Link>
        </BuildReveal>
        <BuildReveal start={0.4} radius={6}>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {places.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  data-cuelume-hover="tick"
                  className="group inline-flex items-center gap-1 font-medium text-marker-ink underline-offset-4 hover:underline dark:text-marker"
                >
                  {p.label}
                  <ArrowRight
                    aria-hidden
                    size={14}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </BuildReveal>
      </BuildInView>
    </ProjectPage>
  );
}
