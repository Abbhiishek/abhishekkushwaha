import ContactCTA from '@/components/home/ContactCTA';
import {
  BackLink,
  Band,
  display,
  marker,
  ProjectPage,
} from '@/components/projects/kit';
import { AgentChips, Mono } from '@/components/skills/parts';
import { Terminal } from '@/components/skills/Terminal';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { ArrowRight, ExternalLink } from '@/components/ui/icons';
import { ogImageUrl } from '@/lib/og-metadata';
import {
  getNextSkill,
  getSkillBySlug,
  installCommands,
  skillFileUrl,
  skills,
  skillSourceUrl,
  type Skill,
} from '@/lib/skills';
import { cn } from '@/utils/cn';
import { Github } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return skills.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);
  if (!skill) return { title: 'Skill not found' };
  const image = ogImageUrl({ title: skill.title, eyebrow: skill.tagline });
  const title = `${skill.title}: an agent skill for Claude Code and Codex`;

  return {
    title,
    description: skill.summary,
    keywords: [skill.slug, 'agent skill', 'claude code', 'codex', ...skill.keywords].join(', '),
    alternates: { canonical: `/skills/${skill.slug}` },
    openGraph: { title, description: skill.summary, images: [image] },
    twitter: {
      card: 'summary_large_image',
      title,
      description: skill.summary,
      images: [image],
    },
  };
}

const hand = 'font-hand text-2xl leading-none text-marker-ink dark:text-marker';

export default async function SkillPage({ params }: Props) {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);
  if (!skill) notFound();
  const next = getNextSkill(skill.slug);

  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex w-full flex-col items-center gap-12 pt-4 lg:pt-10">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5">
            <BackLink href="/skills" label="All skills" />
            <h1
              className={cn(
                'text-[clamp(2.4rem,7vw,4.5rem)] leading-[1.1] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              <Title skill={skill} />
            </h1>
            <p className="max-w-xl text-balance text-xl text-zinc-800 dark:text-zinc-200">
              {skill.tagline}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
              <span className={hand}>{skill.loads}</span>
              <AgentChips />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={skillSourceUrl(skill.slug)}
                target="_blank"
                rel="noopener noreferrer"
                data-cuelume-hover="sparkle"
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white"
              >
                <Github aria-hidden size={14} />
                Source
              </a>
              <a
                href={skillFileUrl(skill.slug)}
                target="_blank"
                rel="noopener noreferrer"
                data-cuelume-hover="tick"
                className="inline-flex items-center gap-1 px-2 py-2.5 text-sm font-medium text-marker-ink underline-offset-4 hover:underline dark:text-marker"
              >
                Read the SKILL.md
                <ExternalLink aria-hidden size={14} />
              </a>
            </div>
          </div>
        </BuildReveal>

        {/* Install */}
        <BuildReveal start={0.15} radius={16} className="w-full max-w-2xl">
          <figure className="flex flex-col items-center gap-4">
            <Terminal title="install" commands={installCommands(skill.slug)} />
            <figcaption className="max-w-lg text-balance text-sm text-zinc-700 dark:text-zinc-300">
              <Mono>-g</Mono> installs it for every project. It needs Node.js
              22.20 or later. Restart the agent if the skill doesn&apos;t show
              up.
            </figcaption>
          </figure>
        </BuildReveal>
      </BuildInView>

      {/* About */}
      <Band title="What it does">
        <div className="flex w-full max-w-2xl flex-col gap-4">
          {skill.about.map((p) => (
            <p
              key={p}
              className="text-balance text-lg text-zinc-800 dark:text-zinc-200"
            >
              {p}
            </p>
          ))}
        </div>

        <div className="grid w-full max-w-3xl grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-8">
          <Fit label="reach for it when" items={skill.useWhen} />
          <Fit label="leave it out for" items={skill.skipWhen} muted />
        </div>

        <div className="flex w-full max-w-2xl flex-col items-center gap-5">
          <span className={hand}>what&apos;s in the folder</span>
          <ul className="flex w-full flex-col">
            {skill.inside.map((f) => (
              <li
                key={f.path}
                className="grid grid-cols-1 gap-2 border-b border-dashed border-marker-ink/25 py-4 last:border-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6 sm:text-left dark:border-marker/20"
              >
                <span>
                  <Mono>{f.path}</Mono>
                </span>
                <span className="text-balance text-zinc-700 dark:text-zinc-300">
                  {f.detail}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      {/* Calling it */}
      <Band
        title="How to call it"
        intro={
          skill.loads === 'always on'
            ? 'It loads at the start of a task, and again whenever you say something like this.'
            : 'It loads on its own when a request matches. Asking like this is enough.'
        }
      >
        <ul className="flex w-full max-w-2xl flex-col items-center gap-3">
          {skill.prompts.map((p) => (
            <li
              key={p}
              className="rounded-2xl px-5 py-3 text-lg text-zinc-900 ring-1 ring-zinc-900/10 dark:text-white dark:ring-white/10"
            >
              &ldquo;{p}&rdquo;
            </li>
          ))}
        </ul>
        <p className="max-w-xl text-balance text-zinc-700 dark:text-zinc-300">
          Or call it by name: <Mono>/{skill.slug}</Mono> in Claude Code,{' '}
          <Mono>${skill.slug}</Mono> in Codex.
        </p>
      </Band>

      {/* Best practices */}
      <Band
        title="Getting the most from it"
        intro="What I've learned from using it every day."
      >
        <ol className="flex w-full max-w-3xl flex-col">
          {skill.practices.map((p, i) => (
            <li
              key={p.title}
              className="border-b border-dashed border-marker-ink/25 last:border-0 dark:border-marker/20"
            >
              <BuildReveal start={0.05 + i * 0.06} radius={12}>
                <div className="grid grid-cols-1 gap-3 py-7 text-center sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6 sm:text-left">
                  <span
                    aria-hidden
                    className="font-hand text-4xl leading-none text-marker-ink dark:text-marker"
                  >
                    {i + 1}
                  </span>
                  <div className="flex min-w-0 flex-col items-center gap-2 sm:items-start">
                    <h3 className="text-xl font-semibold text-zinc-900 dark:text-white">
                      {p.title}
                    </h3>
                    <p className="text-balance text-zinc-700 dark:text-zinc-300">
                      {p.detail}
                    </p>
                    {p.code && (
                      <Mono className="mt-1 max-w-full text-left">{p.code}</Mono>
                    )}
                  </div>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ol>
      </Band>

      {/* Next skill */}
      {next.slug !== skill.slug && (
        <BuildInView quiet className="w-full">
          <BuildReveal start={0} radius={16} className="mx-auto w-full max-w-md">
            <Link
              href={`/skills/${next.slug}`}
              data-cuelume-hover="sparkle"
              className="group flex flex-col items-center gap-3"
            >
              <span className={hand}>next skill</span>
              <span
                className={cn(
                  'inline-flex items-center gap-3 text-4xl tracking-tight text-zinc-900 dark:text-white',
                  display
                )}
              >
                {next.title}
                <ArrowRight
                  aria-hidden
                  size={26}
                  className="shrink-0 transition-transform group-hover:translate-x-1.5"
                />
              </span>
              <span className="max-w-sm text-balance text-zinc-700 dark:text-zinc-300">
                {next.tagline}
              </span>
            </Link>
          </BuildReveal>
        </BuildInView>
      )}

      <ContactCTA />
    </ProjectPage>
  );
}

/** The title with one word under the marker. */
function Title({ skill }: { skill: Skill }) {
  const at = skill.title.indexOf(skill.mark);
  if (at < 0) return <>{skill.title}</>;
  return (
    <>
      {skill.title.slice(0, at)}
      <span className={marker}>{skill.mark}</span>
      {skill.title.slice(at + skill.mark.length)}
    </>
  );
}

function Fit({
  label,
  items,
  muted = false,
}: {
  label: string;
  items: string[];
  muted?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className={hand}>{label}</span>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item}
            className={cn(
              'text-balance',
              muted
                ? 'text-zinc-700 dark:text-zinc-300'
                : 'font-medium text-zinc-900 dark:text-white'
            )}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
