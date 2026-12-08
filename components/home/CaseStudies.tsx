'use client';

import {
  FadeInView,
  StaggerContainer,
  StaggerItem,
} from '@/components/ui/motion';
import { caseStudies } from '@/lib/case-studies';
import { SectionHeading } from '@/components/ui/section-heading';
import { cn } from '@/utils/cn';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export default function CaseStudies() {
  return (
    <section className="flex w-full flex-col gap-10" aria-label="Engineering notes">
      <FadeInView>
        <SectionHeading
          title="Systems worth reading into"
          intro="Technical essays and case-study notes on search, recommendations, self-hosted systems, and relevance loops: how I think through products end to end."
          action={{ href: '/blog', label: 'Writing archive' }}
        />
      </FadeInView>

      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
        {caseStudies.map((c) => (
          <StaggerItem key={c.id}>
            <article
              className={cn(
                'group relative flex flex-col items-center gap-3 p-6 text-center rounded-2xl ring-1 ring-zinc-900/10 dark:ring-white/10',
                ' hover:ring-zinc-400 dark:hover:ring-zinc-700 transition-colors h-full'
              )}
            >
              <h3 className="text-lg sm:text-xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
                {c.title}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {c.summary}
              </p>

              {c.readMore && (
                <Link
                  href={c.readMore.href}
                  data-cuelume-hover="chime"
                  className="mt-auto inline-flex items-center gap-1 text-sm text-brand-ember dark:text-brand-peach hover:underline underline-offset-4"
                >
                  {c.readMore.label}
                  <ArrowUpRight size={14} />
                </Link>
              )}
            </article>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
