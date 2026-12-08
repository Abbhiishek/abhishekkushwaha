import { cn } from '@/utils/cn';
import { adlam_display } from '@/utils/font';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

/** Centred section title, optional intro and optional "see all" link. */
export function SectionHeading({
  title,
  intro,
  action,
  as: Tag = 'h2',
}: {
  title: React.ReactNode;
  intro?: React.ReactNode;
  action?: { href: string; label: string };
  as?: 'h1' | 'h2';
}) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Tag
        className={cn(
          'tracking-tight text-zinc-900 dark:text-white',
          Tag === 'h1'
            ? 'text-[2.5rem] leading-[1.05] sm:text-5xl lg:text-6xl'
            : 'text-[1.75rem] sm:text-3xl lg:text-4xl',
          adlam_display.className
        )}
      >
        {title}
      </Tag>
      {intro && (
        <p className="mx-auto max-w-2xl text-zinc-700 dark:text-zinc-300">
          {intro}
        </p>
      )}
      {action && (
        <Link
          href={action.href}
          data-cuelume-hover="tick"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-ember underline-offset-4 hover:underline dark:text-brand-peach"
        >
          {action.label}
          <ArrowUpRight size={14} />
        </Link>
      )}
    </div>
  );
}
