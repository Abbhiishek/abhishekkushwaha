import { HandNote } from '@/components/projects/HandNote';
import {
  BackLink,
  IconTile,
  Badge,
  Band,
  display,
  marker,
  MetaLine,
  NextUp,
  ProjectLinks,
  ProjectPage,
} from '@/components/projects/kit';
import { CountUp } from '@/components/projects/scenes/CountUp';
import { HiringPipeline } from '@/components/projects/scenes/HiringPipeline';
import { InterviewTurn } from '@/components/projects/scenes/InterviewTurn';
import { BuildInView, BuildReveal } from '@/components/ui/blueprint';
import { getBlogPostBySlug } from '@/lib/blogs';
import type { Project } from '@/lib/types';
import { cn } from '@/utils/cn';
import {
  ArrowUpRight,
  BadgeCheck,
  ClipboardCheck,
  FileSearch,
  Mic,
  MonitorPlay,
  Radio,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

// What companies used, end to end.
const toolkit: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: FileSearch, title: 'Resume screening', body: 'Every application read and scored against the role, with the reasons written down.' },
  { icon: Mic, title: 'Voice interviews', body: 'An AI interviewer that asks, listens and follows up, any time the candidate is free.' },
  { icon: MonitorPlay, title: 'Video interviews', body: 'The same interviewer on camera, recorded for the hiring team to review.' },
  { icon: Radio, title: 'Live screening', body: 'Recruiters could watch an interview as it happened and step in when they wanted.' },
  { icon: ClipboardCheck, title: 'Candidate evaluation', body: 'Rubric-based scores from layered graders, checked against people and for fairness.' },
  { icon: BadgeCheck, title: 'Reports and shortlists', body: 'A report for every candidate and a ranked shortlist, ready for the hiring call.' },
];

// Published outcomes from my time as CTO.
const proof = [
  { from: 2, to: 15, suffix: '', before: '2 → ', label: 'engineers on the team', note: 'hired and led' },
  { from: 0, to: 58, suffix: '%', label: 'less spent on LLM calls', note: 'two-layer semantic cache' },
  { from: 34, to: 71, suffix: '%', before: '34 → ', label: 'of interviews completed', note: 'after voice shipped' },
  { from: 34, to: 81, suffix: '%', before: '34 → ', label: 'top-10 match precision', note: 'embeddings plus a reranker' },
];

// The platform in one picture: find, interview, judge, all inside a tenant,
// with the cache under every model call. Each box links to its write-up.
const flow = [
  {
    name: 'Find',
    system: 'Talent search',
    body: 'Hard eligibility rules first, then hybrid retrieval and evidence-based ranking.',
    slug: 'flash-talent-search-scale',
  },
  {
    name: 'Interview',
    system: 'Real-time voice agent',
    body: 'Turn-taking, barge-in and a latency budget for every stage of a reply.',
    slug: 'voice-agent-ai-interviews',
  },
  {
    name: 'Judge',
    system: 'Evaluation engine',
    body: 'Versioned rubrics, layered graders calibrated against people, fairness checks.',
    slug: 'llm-evaluation-engine',
  },
];
const under = [
  {
    system: 'Semantic cache',
    body: 'Reuse answers without ever crossing contexts.',
    slug: 'semantic-caching-llm-responses',
  },
  {
    system: 'Hybrid search',
    body: 'Keyword and vector retrieval fused, then debugged.',
    slug: 'hybrid-search-azure-ai-search',
  },
];

const owned = [
  'The engineering team and the technical roadmap',
  'The AI product: voice agent, evaluation, guardrails',
  'Infrastructure: multi-tenant SaaS, observability, on-call',
  'How we worked: RFCs, code review, postmortems',
];
const survived = [
  'Under a second per voice turn, or candidates hang up',
  'No bias and no leaked personal data in front of candidates',
  'LLM costs that grow no faster than interview volume',
  'Tenant isolation strong enough for enterprise buyers',
];

export default function HyrecruitAIPage({ project }: { project: Project }) {
  return (
    <ProjectPage>
      {/* Hero */}
      <BuildInView className="flex w-full flex-col items-center gap-16 pt-4 lg:pt-10">
        <BuildReveal start={0} radius={10}>
          <div className="flex flex-col items-center gap-5">
            <BackLink />
            {project.logo && (
              <Image
                src={project.logo}
                alt=""
                width={72}
                height={72}
                priority
                className="-rotate-3 rounded-[20px] ring-1 ring-black/10 dark:ring-white/10"
              />
            )}
            <h1
              className={cn(
                'text-[clamp(2.6rem,7vw,4.5rem)] leading-[1.05] tracking-tight text-zinc-900 dark:text-white',
                display
              )}
            >
              {project.title}
            </h1>
            <p className="max-w-xl text-balance text-xl text-zinc-800 sm:text-2xl dark:text-zinc-200">
              AI interviews that help companies{' '}
              <span className="whitespace-nowrap">
                <span className={marker}>
                  <Badge icon={BadgeCheck} />
                  screen and hire
                </span>
                ,
              </span>{' '}
              at scale.
            </p>
            <p className="max-w-lg text-balance text-zinc-700 dark:text-zinc-300">
              {project.description}
            </p>
            <MetaLine project={project} />
            <ProjectLinks project={project} />
          </div>
        </BuildReveal>

        {/* Proof first */}
        <dl className="grid w-full max-w-5xl grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {proof.map((p, i) => (
            <BuildReveal key={p.label} start={0.2 + i * 0.1} radius={10}>
              <div className="flex flex-col-reverse items-center gap-1">
                <dt className="flex flex-col items-center gap-1">
                  <span className="text-balance text-sm text-zinc-800 dark:text-zinc-200">
                    {p.label}
                  </span>
                  <span className="font-hand text-xl leading-none text-marker-ink dark:text-marker">
                    {p.note}
                  </span>
                </dt>
                <dd
                  className={cn(
                    'whitespace-nowrap text-4xl tracking-tight text-zinc-900 sm:text-5xl dark:text-white',
                    display
                  )}
                >
                  {p.before && (
                    <span className="text-[0.55em] text-zinc-600 dark:text-zinc-400">
                      {p.before}
                    </span>
                  )}
                  <CountUp
                    from={p.before ? p.from : 0}
                    to={p.to}
                    suffix={p.suffix}
                    delay={0.4 + i * 0.1}
                  />
                </dd>
              </div>
            </BuildReveal>
          ))}
        </dl>
      </BuildInView>

      {/* What companies used it for */}
      <Band
        title="From a pile of resumes to a shortlist"
        intro="Companies posted a role, and HyrecruitAI screened, interviewed and evaluated every applicant, then handed the hiring team a shortlist they could trust."
      >
        <div className="relative w-full max-w-3xl">
          <HandNote
            text="one role, start to finish"
            start={0.2}
            className="-top-12 right-0 sm:-right-16"
          />
          <BuildReveal start={0.1} radius={16}>
            <HiringPipeline />
          </BuildReveal>
        </div>
      </Band>

      {/* The toolkit */}
      <Band title="Everything a hiring team needed">
        <ul className="grid w-full max-w-4xl grid-cols-1 gap-x-12 gap-y-10 text-left sm:grid-cols-2 lg:grid-cols-3">
          {toolkit.map((k, i) => (
            <li key={k.title}>
              <BuildReveal start={0.1 + i * 0.06} radius={8}>
                <div className="flex gap-4">
                  <IconTile icon={k.icon} />
                  <div className="flex flex-col gap-1">
                    <h3 className="font-semibold text-zinc-900 dark:text-white">{k.title}</h3>
                    <p className="text-balance text-sm text-zinc-700 dark:text-zinc-300">{k.body}</p>
                  </div>
                </div>
              </BuildReveal>
            </li>
          ))}
        </ul>
      </Band>

      {/* One turn of an interview */}
      <Band
        title="Inside one AI interview"
        intro="Candidates talked to the interviewer like a person. That only works if it never hesitates too long, so every turn had a latency budget."
      >
        <div className="relative w-full max-w-2xl">
          <HandNote
            text="the transcript fixes itself"
            start={0.2}
            className="-top-12 right-0 sm:-right-20"
          />
          <BuildReveal start={0.1} radius={16}>
            <InterviewTurn />
          </BuildReveal>
        </div>
      </Band>

      {/* The system map */}
      <Band
        title="The systems behind it"
        intro="A broad view of what we built. Each part has a write-up if you want the details."
      >
        <BuildReveal start={0.1} radius={28} className="w-full max-w-4xl">
          <div className="relative rounded-[28px] border-2 border-dashed border-marker-ink/40 px-4 pb-6 pt-10 sm:px-6 dark:border-marker/40">
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-marker-ink px-4 py-1 text-sm text-white dark:bg-marker dark:text-scene-dusk">
              inside each customer’s tenant
            </span>
            <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {flow.map((f, i) => (
                <li key={f.slug} className="relative">
                  <SystemLink {...f} />
                  {i < flow.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 font-hand text-2xl text-marker-ink md:block dark:text-marker"
                    >
                      →
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {under.map((u) => (
                <SystemLink key={u.slug} {...u} quiet />
              ))}
            </div>
            <p className="mt-5 text-sm text-zinc-700 dark:text-zinc-300">
              <Link
                href="/blog/nextjs-multi-tenant-saas"
                className="font-medium text-marker-ink underline-offset-4 hover:underline dark:text-marker"
              >
                How the tenant boundary is carried through every request
              </Link>
            </p>
          </div>
        </BuildReveal>
      </Band>

      {/* The job */}
      <Band title="What being CTO meant">
        <div className="grid w-full max-w-4xl grid-cols-1 gap-14 text-left sm:grid-cols-2">
          <BuildReveal start={0.1} radius={10}>
            <div className="flex flex-col gap-4">
              <span className="font-hand text-3xl leading-none text-marker-ink dark:text-marker">
                what I owned
              </span>
              <ul className="flex flex-col gap-3 text-zinc-800 dark:text-zinc-200">
                {owned.map((o) => (
                  <li key={o} className="border-b border-dashed border-marker-ink/25 pb-3 last:border-0 dark:border-marker/20">
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          </BuildReveal>
          <BuildReveal start={0.2} radius={10}>
            <div className="flex flex-col gap-4">
              <span className="font-hand text-3xl leading-none text-marker-ink dark:text-marker">
                what it had to survive
              </span>
              <ul className="flex flex-col gap-3 text-zinc-800 dark:text-zinc-200">
                {survived.map((o) => (
                  <li key={o} className="border-b border-dashed border-marker-ink/25 pb-3 last:border-0 dark:border-marker/20">
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          </BuildReveal>
        </div>
      </Band>

      <NextUp slug={project.slug} />
    </ProjectPage>
  );
}

function SystemLink({
  name,
  system,
  body,
  slug,
  quiet = false,
}: {
  name?: string;
  system: string;
  body: string;
  slug: string;
  quiet?: boolean;
}) {
  const post = getBlogPostBySlug(slug);
  return (
    <Link
      href={`/blog/${slug}`}
      data-cuelume-hover="tick"
      title={post?.title}
      className={cn(
        'group flex h-full flex-col items-center gap-1.5 rounded-2xl px-4 py-5 text-center transition-colors',
        quiet
          ? 'ring-1 ring-zinc-900/15 hover:ring-zinc-900/40 dark:ring-white/15 dark:hover:ring-white/40'
          : 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-scene-cloud dark:text-zinc-900 dark:hover:bg-white'
      )}
    >
      {name && (
        <span className="font-hand text-2xl leading-none text-marker dark:text-marker-ink">
          {name}
        </span>
      )}
      <span
        className={cn(
          'inline-flex items-center gap-1 font-semibold',
          quiet && 'text-zinc-900 dark:text-white'
        )}
      >
        {system}
        <ArrowUpRight
          aria-hidden
          size={14}
          className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </span>
      <span
        className={cn(
          'text-balance text-sm',
          quiet
            ? 'text-zinc-700 dark:text-zinc-300'
            : 'text-zinc-300 dark:text-zinc-700'
        )}
      >
        {body}
      </span>
    </Link>
  );
}
