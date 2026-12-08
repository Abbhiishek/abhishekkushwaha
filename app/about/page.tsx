import { AnimatedPage } from '@/components/AnimatedList';
import ContactCTA from '@/components/home/ContactCTA';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { InkIn } from '@/components/ui/ink';
import { SectionHeading } from '@/components/ui/section-heading';
import { getBlogPostBySlug } from '@/lib/blogs';
import { getBooksByStatus } from '@/lib/bookshelf';
import { pageSocialMetadata } from '@/lib/og-metadata';
import { profileImagePath } from '@/lib/site';
import { cn } from '@/utils/cn';
import { adlam_display } from '@/utils/font';
import {
  ArrowUpRight,
  BrainCircuit,
  Briefcase,
  Hammer,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

const description =
  'Abhishek Kushwaha, AI product engineer in Kolkata and former co-founder and CTO of HyrecruitAI. How I got here and how I work.';

export const metadata: Metadata = {
  title: 'About',
  description,
  keywords:
    'about, abhishek kushwaha, ai product engineer, hyrecruitai, spreetail, kolkata, voice agents, llm evaluation',
  ...pageSocialMetadata({ title: 'About', description }),
};

/** One sentence each; the marked part is what matters. */
const now: { lead: string; mark: string; icon: LucideIcon; tail: string }[] = [
  { lead: "I'm an", mark: 'SDE 2 at Spreetail', icon: Briefcase, tail: '.' },
  {
    lead: "I'm building",
    mark: 'my own products',
    icon: Hammer,
    tail: ', like VaaniFlow and Nuvyam.',
  },
];

// A real sequence, so it reads as a path. Community work is part of the story.
const path = [
  {
    when: 'School',
    title: 'The first real program',
    body: 'Class 10. I got hooked on code that talks back to people and never got unhooked.',
  },
  {
    when: '2022',
    title: 'Teaching Python at Scaler',
    body: 'Tutorials for people moving past the basics. Explaining things made me understand them.',
  },
  {
    when: '2022 to 2023',
    title: 'Leading GDSC at JIS University',
    body: 'A 400+ developer community: workshops, hackathons and first open-source pull requests.',
  },
  {
    when: '2024',
    title: 'Co-founding HyrecruitAI as CTO',
    body: 'A hiring platform for companies: AI resume screening, voice and video interviews, and evaluation.',
  },
];

// Opinions, each backed by the write-up that shows it in practice.
const principles = [
  {
    title: 'Measure before you prompt.',
    body: 'I build the eval set before tuning anything, so every change gets a score instead of a feeling.',
    slug: 'llm-evaluation-engine',
  },
  {
    title: 'Latency is a feature.',
    body: 'In a voice call, a one-second pause reads as a broken product. I budget milliseconds like money.',
    slug: 'voice-agent-ai-interviews',
  },
  {
    title: 'Write it down.',
    body: 'Teaching 400 students taught me to explain as I build. Every system I ship comes with its notes.',
    slug: 'semantic-caching-llm-responses',
  },
];

const marker =
  'inline-flex -rotate-1 items-baseline rounded-[0.35em] bg-marker/50 px-[0.28em] pb-[0.1em] pt-[0.06em] leading-none text-marker-ink dark:bg-marker/15 dark:text-marker';

export default function About() {
  // Pulled from the bookshelf so "Books" never goes stale.
  const reading = getBooksByStatus('reading')[0];
  const offEditor = [
    {
      label: 'Books',
      body: reading
        ? `Reading ${reading.title}, the closest thing to other engineers' design docs.`
        : 'Re-reading The Three-Body Problem. Good sci-fi gets a third read.',
    },
    {
      label: 'Cinema',
      body: 'Anything Villeneuve, and anything that earns a second watch.',
    },
    {
      label: 'Cricket',
      body: 'More watching than playing. I always mean to play more.',
    },
    {
      label: 'Games',
      body: "Long stories I can't skim, like Plague Tale and Death Stranding.",
    },
  ];

  return (
    <AnimatedPage className="relative flex h-full min-h-screen w-full flex-col items-center p-4 text-center lg:p-8">
      <div className="mb-20 mt-10 flex w-full flex-col items-center gap-28 lg:mt-0 lg:gap-36">
        {/* Hero */}
        <BuildInView className="flex min-h-[calc(80svh-5rem)] w-full flex-col items-center justify-center gap-8">
          <BuildReveal start={0} radius={28}>
            <div className="relative h-28 w-28 -rotate-3 overflow-hidden rounded-[28px] ring-4 ring-marker sm:h-32 sm:w-32">
              <Image
                src={profileImagePath}
                alt="Abhishek Kushwaha"
                fill
                sizes="128px"
                className="object-cover"
                priority
              />
            </div>
          </BuildReveal>
          <BuildReveal start={0.15} radius={10}>
            <h1
              className={cn(
                'flex flex-col items-center gap-[0.3em] text-[clamp(1.7rem,7vw,4rem)] leading-[1.1] tracking-tight text-zinc-900 dark:text-white',
                adlam_display.className
              )}
            >
              <span>Hi, I&apos;m Abhishek.</span>
              <span className="whitespace-nowrap">
                I make{' '}
                <span className="inline-flex items-baseline">
                  <Badge icon={BrainCircuit} />
                  AI
                </span>{' '}
                <span className={marker}>
                  <Badge icon={ShieldCheck} />
                  dependable
                </span>
                .
              </span>
            </h1>
          </BuildReveal>
          <BuildReveal start={0.3} radius={6} className="max-w-md">
            <p className="text-balance text-lg leading-relaxed text-zinc-800 dark:text-zinc-200">
              An AI product engineer in Kolkata. I co-founded HyrecruitAI as its
              CTO, and now I&apos;m an SDE 2 at Spreetail.
            </p>
          </BuildReveal>
        </BuildInView>

        {/* Right now */}
        <Band title="Right now">
          <ul className="flex flex-col items-center gap-5 text-lg text-zinc-800 sm:text-2xl dark:text-zinc-200">
            {now.map((n, i) => (
              <li key={n.mark}>
                <BuildReveal start={0.1 + i * 0.1} radius={8}>
                  <p className="text-balance">
                    {n.lead}{' '}
                    {/* Punctuation stays glued to the pill so it never starts a line. */}
                    <span className="whitespace-nowrap">
                      <span className={marker}>
                        <Badge icon={n.icon} />
                        {n.mark}
                      </span>
                      {n.tail.charAt(0)}
                    </span>
                    {n.tail.slice(1)}
                  </p>
                </BuildReveal>
              </li>
            ))}
          </ul>
        </Band>

        {/* How I got here */}
        <Band title="How I got here">
          <ol className="flex flex-col items-center">
            {path.map((stop, i) => (
              <li key={stop.title} className="flex flex-col items-center">
                {/* A dashed pen line joins each stop to the next. */}
                {i > 0 && (
                  <span
                    aria-hidden
                    className="my-3 h-10 border-l-2 border-dashed border-marker-ink/40 dark:border-marker/40"
                  />
                )}
                <BuildReveal start={0.1 + i * 0.12} radius={8}>
                  <div className="flex max-w-md flex-col items-center gap-2">
                    <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
                      {stop.when}
                    </span>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                      {stop.title}
                    </h3>
                    <p className="text-balance text-zinc-700 dark:text-zinc-300">
                      {stop.body}
                    </p>
                  </div>
                </BuildReveal>
              </li>
            ))}
          </ol>
        </Band>

        {/* How I work */}
        <Band title="How I work">
          <ul className="grid w-full max-w-5xl grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-3">
            {principles.map((p, i) => {
              const post = getBlogPostBySlug(p.slug);
              return (
                <li key={p.title}>
                  <BuildReveal start={0.1 + i * 0.1} radius={8}>
                    <div className="flex flex-col items-center gap-3">
                      <h3
                        className={cn(
                          'text-balance text-2xl leading-tight tracking-tight text-zinc-900 dark:text-white',
                          adlam_display.className
                        )}
                      >
                        {p.title}
                      </h3>
                      <p className="max-w-xs text-balance text-zinc-700 dark:text-zinc-300">
                        {p.body}
                      </p>
                      {post && (
                        <Link
                          href={`/blog/${p.slug}`}
                          data-cuelume-hover="tick"
                          className="group max-w-xs text-balance text-sm font-medium text-marker-ink underline-offset-4 hover:underline dark:text-marker"
                        >
                          {post.title}
                          {/* Inline so it trails the last word, even when the title wraps. */}
                          <ArrowUpRight
                            aria-hidden
                            size={14}
                            className="ml-1 inline-block align-[-0.15em] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          />
                        </Link>
                      )}
                    </div>
                  </BuildReveal>
                </li>
              );
            })}
          </ul>
        </Band>

        {/* Off the editor */}
        <Band title="Off the editor">
          <ul className="grid max-w-3xl grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2">
            {offEditor.map((o, i) => (
              <li key={o.label}>
                <BuildReveal start={0.1 + i * 0.08} radius={8}>
                  <div className="flex flex-col items-center gap-1.5">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                      {o.label}
                    </h3>
                    <p className="max-w-xs text-balance text-zinc-700 dark:text-zinc-300">
                      {o.body}
                    </p>
                  </div>
                </BuildReveal>
              </li>
            ))}
          </ul>
        </Band>

        <ContactCTA />
      </div>
    </AnimatedPage>
  );
}

/** A titled section that builds itself in as it scrolls into view. */
function Band({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <BuildInView quiet className="w-full">
      <section className="flex w-full flex-col items-center gap-10">
        <InkIn>
          <SectionHeading title={title} intro={intro} />
        </InkIn>
        {children}
      </section>
    </BuildInView>
  );
}

/** A small icon tile set inline with the text, like the hero badges on home. */
function Badge({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      aria-hidden
      className="mr-[0.26em] inline-grid h-[0.9em] w-[0.9em] shrink-0 self-center place-items-center rounded-[0.26em] bg-marker-ink text-white dark:bg-marker dark:text-scene-dusk"
    >
      <Icon className="h-[0.58em] w-[0.58em]" strokeWidth={2.4} />
    </span>
  );
}
