import ContactCTA from '@/components/home/ContactCTA';
import { Badge, Band, display, marker, ProjectPage } from '@/components/projects/kit';
import { AgentChips, Mono } from '@/components/skills/parts';
import { Terminal } from '@/components/skills/Terminal';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { ArrowRight, ExternalLink, Sparkle } from '@/components/ui/icons';
import { pageSocialMetadata } from '@/lib/og-metadata';
import {
  installAllCommand,
  modInstallCommand,
  mods,
  modSourceUrl,
  skills,
  SKILLS_REPO_URL,
} from '@/lib/skills';
import { cn } from '@/utils/cn';
import { Github } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';

const title = 'Skills I teach my agents';
const description =
  'The agent skills and Claude Code mods Abhishek Kushwaha uses every day in Claude Code and Codex, with install commands and how to get the most from each one.';

export const metadata: Metadata = {
  title: 'Skills',
  description,
  keywords:
    'agent skills, claude code skills, codex skills, claude code mods, SKILL.md, ai coding agents',
  alternates: { canonical: '/skills' },
  ...pageSocialMetadata({ page: 'skills', title, description }),
};

export default function SkillsIndex() {
  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex min-h-[calc(60svh-5rem)] w-full flex-col items-center justify-center gap-6 pt-6">
        <BuildReveal start={0} radius={10}>
          <h1
            className={cn(
              'text-[clamp(2.4rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
              display
            )}
          >
            Skills I{' '}
            <span className="whitespace-nowrap">
              <span className={marker}>
                <Badge icon={Sparkle} />
                teach
              </span>
            </span>
            <br />
            my agents.
          </h1>
        </BuildReveal>
        <BuildReveal start={0.15} radius={6} className="max-w-xl">
          <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
            Small playbooks my coding agents load when a task matches. I use
            them every day, at work and on my own projects.
          </p>
        </BuildReveal>
        <BuildReveal start={0.25} radius={999}>
          <AgentChips />
        </BuildReveal>
        <BuildReveal start={0.35} radius={16} className="w-full max-w-xl">
          <Terminal
            title="install"
            commands={[
              { label: 'pick skills from a list', command: installAllCommand },
            ]}
          />
        </BuildReveal>
      </BuildInView>

      {/* The skills */}
      <Band
        title="The skills"
        intro="Each one is a folder with a SKILL.md. Open one for its install commands and how I use it."
      >
        <ul className="flex w-full max-w-3xl flex-col">
          {skills.map((s, i) => (
            <li
              key={s.slug}
              className="border-b border-dashed border-marker-ink/25 last:border-0 dark:border-marker/20"
            >
              <BuildReveal start={0.05 + i * 0.08} radius={12}>
                <Link
                  href={`/skills/${s.slug}`}
                  data-cuelume-hover="tick"
                  className="group grid grid-cols-1 items-center gap-3 rounded-xl px-2 py-7 text-center transition-colors hover:bg-scene-cloud/60 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-6 sm:text-left dark:hover:bg-white/5"
                >
                  <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
                    {s.loads}
                  </span>
                  <span className="flex min-w-0 flex-col items-center gap-1.5 sm:items-start">
                    <span
                      className={cn(
                        'text-3xl tracking-tight text-zinc-900 dark:text-white',
                        display
                      )}
                    >
                      {s.title}
                    </span>
                    <span className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
                      {s.tagline}
                    </span>
                    <span className="text-balance text-sm text-zinc-700 dark:text-zinc-300">
                      {s.summary}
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
      </Band>

      {/* Mods */}
      <Band
        title="Mods"
        intro="Plugins that change Claude Code itself: its prompt rows, themes and what it reads. They install from the same repo."
      >
        <ul className="flex w-full max-w-2xl flex-col">
          {mods.map((m, i) => (
            <li key={m.slug}>
              <BuildReveal start={0.05 + i * 0.06} radius={12}>
                <a
                  href={modSourceUrl(m.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cuelume-hover="tick"
                  className="group flex items-center gap-4 rounded-xl px-2 py-4 text-left transition-colors hover:bg-scene-cloud/60 dark:hover:bg-white/5"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {m.title}
                    </span>
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">
                      {m.does}
                    </span>
                  </span>
                  <ExternalLink
                    aria-hidden
                    size={16}
                    className="shrink-0 text-zinc-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white"
                  />
                  <span className="sr-only">(opens GitHub)</span>
                </a>
              </BuildReveal>
            </li>
          ))}
        </ul>
        <BuildReveal start={0.4} radius={16} className="w-full max-w-xl">
          <figure className="flex flex-col items-center gap-4">
            <Terminal
              title="claude code"
              prompt=">"
              commands={[
                {
                  label: 'at the prompt of a Claude Code session',
                  command: modInstallCommand(mods[0].slug),
                },
              ]}
            />
            <figcaption className="text-balance text-sm text-zinc-700 dark:text-zinc-300">
              Swap <Mono>{mods[0].slug}</Mono> for any mod&apos;s name.
            </figcaption>
          </figure>
        </BuildReveal>
      </Band>

      {/* The repo */}
      <BuildInView quiet className="w-full">
        <BuildReveal start={0} radius={16} className="mx-auto w-full max-w-md">
          <div className="flex flex-col items-center gap-4">
            <span className="font-hand text-2xl leading-none text-marker-ink dark:text-marker">
              it all lives in one repo
            </span>
            <a
              href={SKILLS_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-cuelume-hover="sparkle"
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white"
            >
              <Github aria-hidden size={14} />
              Abbhiishek/skills
            </a>
          </div>
        </BuildReveal>
      </BuildInView>

      <ContactCTA />
    </ProjectPage>
  );
}
