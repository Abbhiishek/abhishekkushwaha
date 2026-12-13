import ContactCTA from '@/components/home/ContactCTA';
import { Badge, display, marker, ProjectPage } from '@/components/projects/kit';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { InkIn } from '@/components/ui/ink';
import { pageSocialMetadata } from '@/lib/og-metadata';
import { workByGroup, type WorkExperience } from '@/lib/work';
import { cn } from '@/utils/cn';
import { ArrowRight, Briefcase, ExternalLink } from '@/components/ui/icons';
import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { IconType } from 'react-icons';
import { SiDotnet, SiPython, SiTypescript } from 'react-icons/si';

const title = "Where I've worked";
const description =
  'Abhishek Kushwaha: software engineer at Spreetail building customer experience automations, previously co-founder and CTO of the HyrecruitAI hiring platform.';

export const metadata: Metadata = {
  title: 'Work',
  description,
  ...pageSocialMetadata({ page: 'work', title, description }),
};

// Brand marks for the stack chips.
const stackIcons: Record<string, { icon: IconType; color: string }> = {
  TypeScript: { icon: SiTypescript, color: '#3178C6' },
  Python: { icon: SiPython, color: '#3776AB' },
  '.NET': { icon: SiDotnet, color: '#512BD4' },
};

export default function Work() {
  const [now] = workByGroup('now');
  const [founder] = workByGroup('founder');
  const earlier = workByGroup('earlier');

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
            Where I&apos;ve{' '}
            <span className="whitespace-nowrap">
              <span className={marker}>
                <Badge icon={Briefcase} />
                worked
              </span>
              .
            </span>
          </h1>
        </BuildReveal>
        <BuildReveal start={0.15} radius={6} className="max-w-xl">
          <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
            Building automations at Spreetail now. Before that, I co-founded an
            AI hiring platform and led its engineering.
          </p>
        </BuildReveal>
      </BuildInView>

      {now && <NowChapter work={now} />}
      {founder && <FounderChapter work={founder} />}

      {earlier.length > 0 && (
        <BuildInView quiet className="w-full">
          <section
            aria-labelledby="before"
            className="flex w-full flex-col items-center gap-8"
          >
            <InkIn>
              <h2
                id="before"
                className={cn(
                  'text-[1.9rem] tracking-tight text-zinc-900 sm:text-4xl dark:text-white',
                  display
                )}
              >
                Before that
              </h2>
            </InkIn>
            <ol className="flex w-full max-w-3xl flex-col">
              {earlier.map((w, i) => (
                <li key={w.company} className="relative">
                  {/* Thread from this logo to the next one (tile spans 1.5–4rem). */}
                  {i < earlier.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute -bottom-4 left-[calc(2rem-1px)] top-[4.5rem] hidden border-l-2 border-dashed border-marker-ink/30 sm:block dark:border-marker/25"
                    />
                  )}
                  <BuildReveal start={0.05 + i * 0.06} radius={12}>
                    <EarlierRole work={w} />
                  </BuildReveal>
                </li>
              ))}
            </ol>
          </section>
        </BuildInView>
      )}

      <ContactCTA />
    </ProjectPage>
  );
}

function NowChapter({ work }: { work: WorkExperience }) {
  return (
    <BuildInView quiet className="w-full">
      <section
        aria-labelledby="now"
        className="scene-halo flex w-full max-w-2xl flex-col items-center gap-5"
      >
        <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
          now, since {work.duration.replace(' to now', '')}
        </span>
        <LogoTile work={work} size="lg" />
        <h2
          id="now"
          className={cn(
            'text-5xl tracking-tight text-zinc-900 dark:text-white',
            display
          )}
        >
          <CompanyName work={work} />
        </h2>
        <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
          {work.role}
          {work.team && (
            <span className="text-zinc-600 dark:text-zinc-400">
              , {work.team}
            </span>
          )}
        </p>
        {work.description.map((d) => (
          <p
            key={d}
            className="max-w-xl text-balance text-zinc-700 dark:text-zinc-300"
          >
            {d}
          </p>
        ))}
        {work.stack && (
          <ul
            aria-label="Stack"
            className="mt-1 flex flex-wrap justify-center gap-2"
          >
            {work.stack.map((s) => {
              const brand = stackIcons[s];
              const Icon = brand?.icon;
              return (
                <li
                  key={s}
                  className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-sm font-medium text-zinc-800 ring-1 ring-black/10 dark:bg-white/10 dark:text-zinc-100 dark:ring-white/15"
                >
                  {Icon && (
                    <span className="grid h-5 w-5 place-items-center rounded bg-white">
                      <Icon aria-hidden size={14} style={{ color: brand.color }} />
                    </span>
                  )}
                  {s}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </BuildInView>
  );
}

function FounderChapter({ work }: { work: WorkExperience }) {
  return (
    <BuildInView quiet className="w-full">
      <section
        aria-labelledby="founder"
        className="flex w-full flex-col items-center gap-6"
      >
        <div className="flex flex-col items-center gap-4">
          <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
            {work.role.replace(/^\w/, (c) => c.toLowerCase()).replace(' & ', ' and ')}, {work.year}
          </span>
          <LogoTile work={work} size="lg" />
          <h2
            id="founder"
            className={cn(
              'text-5xl tracking-tight text-zinc-900 dark:text-white',
              display
            )}
          >
            <CompanyName work={work} />
          </h2>
          {work.description.map((d) => (
            <p
              key={d}
              className="max-w-xl text-balance text-zinc-700 dark:text-zinc-300"
            >
              {d}
            </p>
          ))}
        </div>

        {work.storyHref && (
          <Link
            href={work.storyHref}
            data-cuelume-hover="sparkle"
            className="group inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white"
          >
            Read the {work.company} story
            <ArrowRight
              aria-hidden
              size={14}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        )}
      </section>
    </BuildInView>
  );
}

function EarlierRole({ work }: { work: WorkExperience }) {
  return (
    <div className="flex flex-col items-center gap-3 px-3 py-6 text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left">
      <LogoTile work={work} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-hand text-xl leading-none text-marker-ink dark:text-marker">
          {work.duration}
        </span>
        <h3 className="text-lg font-semibold leading-snug text-zinc-900 dark:text-white">
          <CompanyName work={work} />
        </h3>
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {work.role}
          {work.location && (
            <span className="font-normal text-zinc-600 dark:text-zinc-400">
              , {work.location}
            </span>
          )}
        </p>
        {work.description.map((d) => (
          <p
            key={d}
            className="text-balance text-sm text-zinc-700 dark:text-zinc-300"
          >
            {d}
          </p>
        ))}
      </div>
    </div>
  );
}

function LogoTile({
  work,
  size = 'md',
}: {
  work: WorkExperience;
  size?: 'md' | 'lg';
}) {
  const lg = size === 'lg';
  return (
    <span
      className={cn(
        'relative z-10 grid shrink-0 place-items-center overflow-hidden bg-white ring-1 ring-black/10 dark:ring-white/15',
        lg ? 'h-16 w-16 rounded-2xl' : 'h-10 w-10 rounded-xl'
      )}
    >
      {work.logo ? (
        <Image
          src={work.logo}
          alt=""
          width={lg ? 64 : 40}
          height={lg ? 64 : 40}
          className="h-full w-full object-contain p-1"
        />
      ) : (
        <Briefcase aria-hidden size={lg ? 26 : 18} className="text-marker-ink" />
      )}
    </span>
  );
}

function CompanyName({ work }: { work: WorkExperience }) {
  if (!work.url) return <>{work.company}</>;
  return (
    <a
      href={work.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cuelume-hover="tick"
      className="group/link inline-flex items-baseline gap-1 hover:underline hover:decoration-2 hover:underline-offset-8"
    >
      {work.company}
      <ExternalLink
        aria-hidden
        className="h-[0.5em] w-[0.5em] shrink-0 text-zinc-600 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 dark:text-zinc-400"
      />
    </a>
  );
}
