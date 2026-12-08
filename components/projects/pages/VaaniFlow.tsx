import { HandNote } from '@/components/projects/HandNote';
import {
  BackLink,
  Badge,
  Band,
  display,
  IconTile,
  marker,
  MetaLine,
  NextUp,
  ProjectLinks,
  ProjectPage,
} from '@/components/projects/kit';
import { VaaniDictation } from '@/components/projects/scenes/VaaniDictation';
import { VaaniPipeline } from '@/components/projects/scenes/VaaniPipeline';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import {
  ClipboardCheck,
  Hourglass,
  Mic,
  SquareTerminal,
  Undo2,
} from 'lucide-react';

const details = [
  {
    icon: Hourglass,
    title: 'Chunking hides the wait',
    body: 'Speech is cut at natural pauses and transcribed while you are still talking. After you let go, only the last chunk is left to process.',
  },
  {
    icon: Undo2,
    title: 'Cancel really cancels',
    body: 'Every recording gets a generation number. A late result from an old one is thrown away instead of landing in the wrong app.',
  },
  {
    icon: SquareTerminal,
    title: 'Terminals get the right paste',
    body: 'Most apps take Ctrl+V. Terminals usually want Ctrl+Shift+V, so VaaniFlow checks what is focused and sends the right one.',
  },
  {
    icon: ClipboardCheck,
    title: 'Your clipboard survives',
    body: 'Whatever you had copied comes back afterwards, but only if the clipboard still holds the dictation. It never overwrites a newer copy.',
  },
];

const stays = [
  'Settings and preferences',
  'Transcript history and insights',
  'Your dictionary and snippets',
  'The provider key you configured',
];
const leaves = [
  'Audio, for transcription',
  'Text, only if AI clean-up is on',
];

export default function VaaniFlowPage({ project }: { project: Project }) {
  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex w-full flex-col items-center gap-14 pt-4 lg:pt-10">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5">
            <BackLink />
            <h1
              className={cn(
                'text-[clamp(2.6rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              {project.title}
            </h1>
            <p className="max-w-xl text-balance text-xl text-zinc-800 sm:text-2xl dark:text-zinc-200">
              Hold a key, speak, and your words appear{' '}
              <span className="whitespace-nowrap">
                <span className={marker}>
                  <Badge icon={Mic} />
                  where you were typing
                </span>
                .
              </span>
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} />
            <ProjectLinks project={project} visitLabel="Download VaaniFlow" />
          </div>
        </BuildReveal>

        <div className="relative w-full max-w-2xl">
          <HandNote
            text="any Windows app, no copy-paste"
            start={0.25}
            className="-top-12 right-0 sm:-right-20"
          />
          <BuildReveal start={0.15} radius={16}>
            <VaaniDictation />
          </BuildReveal>
        </div>
      </BuildInView>

      {/* The pipeline after recognition */}
      <Band
        title="The model only writes the first draft"
        intro="Raw speech recognition isn’t ready to paste. Seven small steps run in a deliberate order, and the order is the design. Pick any step."
      >
        <BuildReveal start={0.1} radius={16} className="flex w-full justify-center">
          <VaaniPipeline />
        </BuildReveal>
      </Band>

      {/* Native feel */}
      <Band
        title="Small things that make it feel native"
        intro="Dictation is closer to desktop automation than to a model wrapper. Most of the work is in the edges."
      >
        <ul className="grid w-full max-w-4xl grid-cols-1 gap-x-14 gap-y-12 text-left sm:grid-cols-2">
          {details.map((d, i) => (
            <li key={d.title}>
              <BuildReveal start={0.1 + i * 0.08} radius={8}>
                <div className="flex gap-4">
                  <IconTile icon={d.icon} />
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                      {d.title}
                    </h3>
                    <p className="text-balance text-zinc-700 dark:text-zinc-300">
                      {d.body}
                    </p>
                  </div>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ul>
      </Band>

      {/* Privacy, stated plainly */}
      <Band
        title="What leaves your machine"
        intro="No account and no VaaniFlow server. Local-first, and honest about the one thing that isn’t."
      >
        <div className="grid w-full max-w-3xl grid-cols-1 gap-12 sm:grid-cols-2">
          <BuildReveal start={0.1} radius={12}>
            <div className="flex flex-col items-center gap-4">
              <span className="font-hand text-3xl leading-none text-marker-ink dark:text-marker">
                stays with you
              </span>
              <ul className="flex flex-col gap-2 text-zinc-800 dark:text-zinc-200">
                {stays.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </BuildReveal>
          <BuildReveal start={0.2} radius={12}>
            <div className="flex flex-col items-center gap-4">
              <span className="font-hand text-3xl leading-none text-sky-800 dark:text-sky-300">
                goes to your Azure OpenAI
              </span>
              <ul className="flex flex-col gap-2 text-zinc-800 dark:text-zinc-200">
                {leaves.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </BuildReveal>
        </div>
        <BuildReveal start={0.3} radius={8} className="max-w-xl">
          <p className="text-balance text-zinc-700 dark:text-zinc-300">
            Next on the list: a local engine so nothing has to leave at all,
            the key moved into Windows Credential Manager, and signed
            installers.
          </p>
        </BuildReveal>
      </Band>

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}
