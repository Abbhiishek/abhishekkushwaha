import { SectionHeading } from '@/components/ui/section-heading';
import { links } from '@/lib/links';
import { pageSocialMetadata } from '@/lib/og-metadata';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Links 📎',
  description: 'All my profile links to find me on the web.',
  keywords: 'links abhishek kushwaha github',
  ...pageSocialMetadata({
    page: 'links',
    title: 'Links',
    description: 'All my profile links to find me on the web.',
  }),
};

export default function LinksComponent() {
  return (
    <div className="w-full min-h-screen h-full p-8 flex flex-col items-center text-center relative">
      <section className="flex flex-col items-center text-center w-full mt-16 lg:mt-0 md:mt-0 gap-10 mb-12">
        <SectionHeading
          as="h1"
          title="Links"
          intro="All my profile links to find me on the web."
        />
        <div className="mx-auto max-w-xl w-full flex flex-col items-center gap-2">
          {links.map((link, index) => (
            <Link
              key={index}
              href={link.url}
              data-cuelume-hover="sparkle"
              className="w-full"
            >
              <div className="flex justify-center items-center gap-3 rounded-lg p-2 ring-1 ring-zinc-900/10 dark:ring-white/10 duration-200 cursor-pointer w-full hover:-translate-y-1 hover:ring-zinc-900/30 dark:hover:ring-white/30">
                <p className="dark:text-zinc-300 text-zinc-800 m-0 text-sm lg:text-base md:text-base">
                  {link.name}{' '}
                  <span className="dark:text-zinc-400 text-zinc-600">
                    {' // '}
                  </span>{' '}
                  {link.value}
                </p>
                <span className="dark:text-zinc-300 text-zinc-800">
                  {link.icon({})}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
