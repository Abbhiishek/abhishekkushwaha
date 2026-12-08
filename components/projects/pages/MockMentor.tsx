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
import { MockMentorQuiz } from '@/components/projects/scenes/MockMentorQuiz';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import { EyeOff, Globe, Scale, ShieldCheck } from 'lucide-react';
import { Trophy } from '@/components/ui/icons';
import Image from 'next/image';
import { SiAndroid, SiOpenai } from 'react-icons/si';

const BLUE = '#1166F1';

// What a student types, and what comes back. The asks mirror the product's
// five jobs: mocks, outside-mock analysis, answer checks, plans, resources.
const asks = [
  {
    ask: 'Give me a 10-question CAT quant mock.',
    reply: 'An original mock in an interactive quiz, graded in the same card.',
  },
  {
    ask: 'I took a mock on paper. Here is my scorecard.',
    reply: 'A breakdown of a mock taken anywhere, and the topics worth revisiting.',
  },
  {
    ask: 'Is my answer to this question right?',
    reply: 'A straight yes or no, and the working that shows why.',
  },
  {
    ask: 'My exam is in 40 days. Plan it.',
    reply: 'A day-by-day plan built on the days left, with today’s tasks ready.',
  },
  {
    ask: 'Where do I find the official syllabus?',
    reply: 'Curated links to official and free resources for that exam.',
  },
];

const doors = [
  {
    icon: SiOpenai,
    title: 'Inside ChatGPT',
    body: 'Full mocks, answer checks and study plans run as a ChatGPT app. A free ChatGPT account is enough.',
  },
  {
    icon: Globe,
    title: 'On mockmentor.ai',
    body: 'The first mock runs right in the browser. Past attempts, reports and setup live here too.',
  },
  {
    icon: SiAndroid,
    title: 'On Android',
    body: 'A thin native shell around the site, so every web deploy updates the app without a new release.',
  },
];

const guards = [
  {
    icon: EyeOff,
    title: 'Answer keys stay out of the quiz',
    body: 'The quiz view never carries the answers. Grading happens after you submit, so nothing leaks into the page early.',
  },
  {
    icon: ShieldCheck,
    title: 'Every tool says what it touches',
    body: 'Each of the app’s tools declares whether it reads or writes, and none of them reaches beyond the student’s own data.',
  },
  {
    icon: Scale,
    title: 'Honest about what it is',
    body: 'A practice aid, and it says so. It never promises scores, ranks or admissions.',
  },
];

const exams =
  'JEE Main, JEE Advanced, NEET UG, NEET PG, CAT, UPSC Prelims, UPSC Mains, GATE, CA, CLAT, GMAT, GRE'.split(
    ', '
  );

export default function MockMentorPage({ project }: { project: Project }) {
  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex w-full flex-col items-center gap-14 pt-4 lg:pt-10">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5">
            <BackLink />
            <Image
              src="/projects/mockmentor-logo.png"
              alt=""
              width={72}
              height={72}
              priority
              className="-rotate-3 rounded-[20px] shadow-[0_12px_30px_-10px_rgb(17_102_241/0.6)]"
            />
            <h1
              className={cn(
                'text-[clamp(2.6rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              {project.title}
            </h1>
            <p className="max-w-xl text-balance text-xl text-zinc-800 sm:text-2xl dark:text-zinc-200">
              An AI coach that helps you{' '}
              <span className="whitespace-nowrap">
                <span className={marker}>
                  <Badge icon={Trophy} />
                  crack your exam
                </span>
                .
              </span>
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <p className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-zinc-900 ring-1 ring-zinc-900/20 dark:text-white dark:ring-white/20">
              <SiOpenai aria-hidden size={15} />
              Built in partnership with OpenAI
            </p>
            <MetaLine project={project} />
            <ProjectLinks project={project} visitLabel="Try MockMentor free" />
          </div>
        </BuildReveal>

        <div className="relative w-full max-w-2xl">
          <HandNote
            text="a real quiz, inside the chat"
            start={0.25}
            className="-top-12 right-0 sm:-right-24"
          />
          <BuildReveal start={0.15} radius={16}>
            <MockMentorQuiz />
          </BuildReveal>
        </div>
      </BuildInView>

      {/* What students ask for: a conversation, not a feature grid */}
      <Band
        title="Ask it like you’d ask a mentor"
        intro="No menus to learn. Students type what they need, and MockMentor picks the right tool."
      >
        <ol className="flex w-full max-w-2xl flex-col gap-8">
          {asks.map((a, i) => (
            <li key={a.ask}>
              <BuildReveal start={0.1 + i * 0.1} radius={20}>
                <div className="flex flex-col gap-2">
                  <p className="ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-zinc-900 px-4 py-2.5 text-right text-[15px] text-white dark:bg-scene-cloud dark:text-zinc-900">
                    {a.ask}
                  </p>
                  <p className="mr-auto flex max-w-[85%] items-start gap-2 text-left text-zinc-800 dark:text-zinc-200">
                    <Image
                      src="/projects/mockmentor-logo.png"
                      alt=""
                      width={22}
                      height={22}
                      className="mt-0.5 shrink-0 rounded-[6px]"
                    />
                    {a.reply}
                  </p>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ol>
      </Band>

      {/* Where it runs */}
      <Band
        title="One mentor, three doors"
        intro="Students meet it wherever they already are. The account, the mocks and the plan follow them."
      >
        <ul className="grid w-full grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-3">
          {doors.map((d, i) => (
            <li key={d.title}>
              <BuildReveal start={0.1 + i * 0.1} radius={8}>
                <div className="flex flex-col items-center gap-3">
                  <span
                    aria-hidden
                    className="grid h-12 w-12 -rotate-3 place-items-center rounded-2xl text-white"
                    style={{ background: BLUE }}
                  >
                    <d.icon size={22} />
                  </span>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                    {d.title}
                  </h3>
                  <p className="max-w-xs text-balance text-zinc-700 dark:text-zinc-300">
                    {d.body}
                  </p>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ul>
      </Band>

      {/* The engineering: making an AI mentor dependable */}
      <Band
        title="How it stays honest"
        intro="A mentor that gets an answer wrong does real damage. So the behaviour is tested, not hoped for."
      >
        <BuildReveal start={0.1} radius={12} className="w-full max-w-xl">
          <figure className="flex flex-col gap-4">
            <blockquote
              className={cn(
                'text-balance text-2xl leading-snug tracking-tight text-zinc-900 sm:text-3xl dark:text-white',
                display
              )}
            >
              Every production failure becomes an eval case before it gets
              fixed.
            </blockquote>
            <figcaption className="text-zinc-700 dark:text-zinc-300">
              A thumbs-down or a bad trace turns into a test first.
            </figcaption>
          </figure>
        </BuildReveal>

        <ul className="mt-6 grid w-full grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-3">
          {guards.map((g, i) => (
            <li key={g.title}>
              <BuildReveal start={0.2 + i * 0.1} radius={8}>
                <div className="flex flex-col items-center gap-3">
                  <IconTile icon={g.icon} />
                  <h3 className="text-balance text-lg font-semibold text-zinc-900 dark:text-white">
                    {g.title}
                  </h3>
                  <p className="max-w-xs text-balance text-zinc-700 dark:text-zinc-300">
                    {g.body}
                  </p>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ul>
      </Band>

      {/* Who it is for, and the promise */}
      <BuildInView quiet className="w-full">
        <BuildReveal start={0} radius={10} className="mx-auto max-w-2xl">
          <div className="flex flex-col items-center gap-6">
            <p
              className={cn(
                'text-balance text-3xl leading-tight tracking-tight text-zinc-900 sm:text-4xl dark:text-white',
                display
              )}
            >
              Free for every student.{' '}
              <span className={marker}>No payment, no ads, no spam.</span>
            </p>
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-zinc-700 dark:text-zinc-300">
              {exams.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
            <ProjectLinks project={project} visitLabel="Start a free mock" />
          </div>
        </BuildReveal>
      </BuildInView>

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}
