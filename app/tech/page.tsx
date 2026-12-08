import ContactCTA from '@/components/home/ContactCTA';
import { Badge, display, marker, ProjectPage } from '@/components/projects/kit';
import { Desk } from '@/components/tech/Desk';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { Laptop } from '@/components/ui/icons';
import { InkIn } from '@/components/ui/ink';
import { pageSocialMetadata } from '@/lib/og-metadata';
import { aiChoices, stack, stackBrand, type Pick } from '@/lib/tech';
import { cn } from '@/utils/cn';
import { Metadata } from 'next';

const title = 'What I build with';
const description =
  "Abhishek Kushwaha's desk, daily software, AI tooling choices and the stack he keeps reaching for.";

export const metadata: Metadata = {
  title: 'Tech',
  description,
  keywords:
    'tech, gadgets, desk setup, ai tools, claude code, vector databases, tech stack',
  ...pageSocialMetadata({ page: 'tech', title, description }),
};

export default function TechPage() {
  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex min-h-[calc(45svh-5rem)] w-full flex-col items-center justify-center gap-5 pt-6">
        <BuildReveal start={0} radius={10}>
          <h1
            className={cn(
              'text-[clamp(2.4rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
              display
            )}
          >
            What I{' '}
            <span className="whitespace-nowrap">
              <span className={marker}>
                <Badge icon={Laptop} />
                build
              </span>{' '}
              with.
            </span>
          </h1>
        </BuildReveal>
        <BuildReveal start={0.15} radius={6} className="max-w-xl">
          <p className="text-balance text-lg text-zinc-800 dark:text-zinc-200">
            The desk, the software on its screen, and the stack I keep reaching
            for. Things land here when they earn a spot, not when they launch.
          </p>
        </BuildReveal>
      </BuildInView>

      {/* The desk */}
      <section aria-label="My desk" className="flex w-full flex-col items-center">
        <div className="w-full max-w-[60rem]">
          <Desk />
        </div>
      </section>

      {/* AI choices */}
      <BuildInView quiet className="w-full">
        <section
          aria-labelledby="ai"
          className="flex w-full flex-col items-center gap-10"
        >
          <div className="flex max-w-xl flex-col items-center gap-3">
            <InkIn>
              <h2
                id="ai"
                className={cn(
                  'text-[1.9rem] tracking-tight text-zinc-900 sm:text-4xl dark:text-white',
                  display
                )}
              >
                How I build with AI
              </h2>
            </InkIn>
            <p className="text-balance text-zinc-700 dark:text-zinc-300">
              A default for each job, and the moment I switch away from it.
            </p>
          </div>

          <ul className="flex w-full max-w-3xl flex-col">
            {aiChoices.map((c, i) => (
              <li
                key={c.area}
                className="border-b border-dashed border-marker-ink/25 last:border-0 dark:border-marker/20"
              >
                <BuildReveal start={0.05 + i * 0.08} radius={12}>
                  <div className="grid grid-cols-1 gap-5 py-7 text-center sm:grid-cols-[10rem_minmax(0,1fr)_minmax(0,1fr)] sm:gap-6 sm:text-left">
                    <span className="font-hand text-2xl leading-none text-marker-ink sm:pt-1 dark:text-marker">
                      {c.area.toLowerCase()}
                    </span>
                    <div className="flex flex-col items-center gap-1.5 sm:items-start">
                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                        Default
                      </span>
                      <PickChip pick={c.default} strong />
                      <p className="text-balance text-sm text-zinc-700 dark:text-zinc-300">
                        {c.default.why}
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-3 sm:items-start">
                      {c.switches.map((s) => (
                        <div
                          key={s.name}
                          className="flex flex-col items-center gap-1.5 sm:items-start"
                        >
                          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                            Switch to
                          </span>
                          <PickChip pick={s} />
                          <p className="text-balance text-sm text-zinc-700 dark:text-zinc-300">
                            when {s.when}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </BuildReveal>
              </li>
            ))}
          </ul>
        </section>
      </BuildInView>

      {/* The stack */}
      <BuildInView quiet className="w-full">
        <section
          aria-labelledby="stack"
          className="flex w-full flex-col items-center gap-12"
        >
          <div className="flex max-w-xl flex-col items-center gap-3">
            <InkIn>
              <h2
                id="stack"
                className={cn(
                  'text-[1.9rem] tracking-tight text-zinc-900 sm:text-4xl dark:text-white',
                  display
                )}
              >
                The stack
              </h2>
            </InkIn>
            <p className="text-balance text-zinc-700 dark:text-zinc-300">
              What I keep reaching for, from the language down to the cluster.
            </p>
          </div>

          <div className="flex w-full max-w-3xl flex-col gap-10">
            {stack.map((section, i) => (
              <BuildReveal key={section.id} start={0.05 + i * 0.08} radius={12}>
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-6">
                  <span className="shrink-0 font-hand text-2xl leading-none text-marker-ink sm:w-40 sm:pt-3 dark:text-marker">
                    {section.title.toLowerCase()}
                  </span>
                  <ul className="flex flex-wrap justify-center gap-x-4 gap-y-5 sm:justify-start">
                    {section.items.map((item) => {
                      const b = stackBrand[item.name];
                      const Icon = item.icon;
                      return (
                        <li
                          key={item.name}
                          title={item.purpose}
                          className="flex w-[4.5rem] flex-col items-center gap-1.5 text-center"
                        >
                          <span
                            className="grid h-12 w-12 place-items-center rounded-xl shadow-sm ring-1 ring-black/5 dark:ring-white/10"
                            style={{ background: b?.bg ?? '#27272a' }}
                          >
                            {Icon && (
                              <Icon
                                aria-hidden
                                size={22}
                                style={{ color: b?.fg ?? '#ffffff' }}
                              />
                            )}
                          </span>
                          <span className="text-xs font-medium leading-tight text-zinc-800 dark:text-zinc-200">
                            {b?.label ?? item.name}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </BuildReveal>
            ))}
          </div>
        </section>
      </BuildInView>

      <ContactCTA />
    </ProjectPage>
  );
}

/** A tool name with its brand mark. */
function PickChip({ pick, strong = false }: { pick: Pick; strong?: boolean }) {
  const Icon = pick.icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-medium ring-1',
        strong
          ? 'bg-white text-base text-zinc-900 ring-black/10 dark:bg-white/10 dark:text-white dark:ring-white/15'
          : 'text-sm text-zinc-800 ring-zinc-900/15 dark:text-zinc-200 dark:ring-white/15'
      )}
    >
      {Icon && (
        <span className="grid h-5 w-5 place-items-center rounded bg-white">
          <Icon aria-hidden size={14} style={{ color: pick.color ?? '#18181b' }} />
        </span>
      )}
      {pick.name}
    </span>
  );
}
