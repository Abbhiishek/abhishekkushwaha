/**
 * The agent skills and Claude Code mods published in my skills repo
 * (github.com/Abbhiishek/skills). `slug` is the skill's folder name there, so
 * it is also the name the installer and the agents use. To list a new skill,
 * add an entry here; its page at /skills/<slug> is generated from it.
 */

export const SKILLS_REPO = 'Abbhiishek/skills';
export const SKILLS_REPO_URL = `https://github.com/${SKILLS_REPO}`;

export type SkillPractice = {
  title: string;
  detail: string;
  /** A command or file the practice points to. */
  code?: string;
};

export type Skill = {
  slug: string;
  title: string;
  /** The word in the title that gets the marker highlight. */
  mark: string;
  tagline: string;
  /** One or two short paragraphs for the detail page. */
  about: string[];
  /** One line for the index and for metadata. */
  summary: string;
  loads: 'on demand' | 'always on';
  useWhen: string[];
  skipWhen: string[];
  /** What ships in the skill's folder. */
  inside: { path: string; detail: string }[];
  /** Requests that load the skill on their own. */
  prompts: string[];
  practices: SkillPractice[];
  keywords: string[];
};

export const skills: Skill[] = [
  {
    slug: 'applied-ai-engineering',
    title: 'Applied AI Engineering',
    mark: 'Engineering',
    tagline: 'A playbook for agents that hold up in production.',
    summary:
      'Strategies for building production agentic LLM systems, especially chat agents with many tools.',
    about: [
      'Twelve short sections on building tool-heavy chat agents: tool design and loading, the agent loop, context and memory, retrieval, streaming chat UX, prompts, guardrails, evals, cost and latency, observability and failure handling.',
      'It starts from one stance. LLMs are non-deterministic, so build a capable, measurable, recoverable system around them instead of expecting determinism.',
    ],
    loads: 'on demand',
    useWhen: [
      "Designing an agent's tools, loop or memory",
      'Reviewing a RAG setup or an eval plan',
      'Planning the production rollout of an LLM feature',
    ],
    skipWhen: [
      'Ordinary coding, bug fixes and refactors',
      'One-off "how do I call this API" questions',
    ],
    inside: [
      {
        path: 'SKILL.md',
        detail:
          'The twelve sections, ten common mistakes and a worked example of a mentoring chat with many tools.',
      },
      {
        path: 'references/',
        detail:
          'Six sourced research notes: prompting, tools and RAG, agent loops, multi-agent and memory, evals and safety, and production.',
      },
    ],
    prompts: [
      'Design the tool layer for my support chatbot',
      'Review this agent loop for failure modes',
      'Plan the evals for our interview agent',
    ],
    practices: [
      {
        title: 'Start with the intents',
        detail:
          'Say what users come to do before you ask for an architecture. The skill routes each intent to the simplest thing that works, and that is often a template or a workflow, not an agent.',
      },
      {
        title: 'Ask for a review, not only a design',
        detail:
          'Point it at an agent you already have and ask it to check against the ten common mistakes. Missing step caps, unstable prompt prefixes and vague tool descriptions show up fast.',
      },
      {
        title: 'Name the section you need',
        detail:
          '"Use the evals section" or "only the tool design part" keeps the answer focused. The whole playbook on every question is noise.',
      },
      {
        title: 'Bring your numbers',
        detail:
          'Turns, steps, tokens and the latency you can afford. Its cost and latency advice is only as good as the numbers it works against.',
      },
      {
        title: 'Open the references when you need proof',
        detail:
          'The research notes hold the sources behind each claim. Prices and limits in them are dated, so check the linked source before you rely on one.',
        code: 'references/05-evals-safety-research.md',
      },
    ],
    keywords: ['ai agents', 'llm', 'tool use', 'rag', 'evals', 'guardrails'],
  },
  {
    slug: 'nextjs-conventions',
    title: 'Next.js Conventions',
    mark: 'Conventions',
    tagline: 'How I structure every Next.js app.',
    summary:
      'My rules for Next.js App Router apps: routes that own their code, zod at every boundary, and main content within 500 ms.',
    about: [
      'My rules for Next.js App Router projects (16+). Every route owns its page, server actions, data access and zod schema, so changing /login never changes /signup. Mutations are server actions with one result shape, and every page shows its main content within 500 ms.',
      'It also carries the production basics agents usually miss: security headers, env validation, empty states, pagination in the URL and a WORKING.md for each route.',
    ],
    loads: 'on demand',
    useWhen: [
      'Creating or restructuring routes, pages and forms',
      'Writing server actions or data fetching',
      'Reviewing how fast a page loads',
    ],
    skipWhen: ['Pages Router projects', 'React apps that are not Next.js'],
    inside: [
      {
        path: 'SKILL.md',
        detail:
          'Twelve rules, from folder layout to what to check before finishing.',
      },
      {
        path: 'references/',
        detail:
          'Detail files for mutations, code hygiene, the database and a production checklist with doc links.',
      },
      {
        path: 'scripts/check.mjs',
        detail:
          'A zero-dependency checker that reports where a project breaks the rules.',
      },
    ],
    prompts: [
      'Add a settings page with a form',
      'Why is /dashboard slow to load?',
      'Review this server action',
    ],
    practices: [
      {
        title: 'Run the checker before calling it done',
        detail:
          'It runs from the project root and lists what breaks the conventions. Fix what it reports, then build.',
        code: 'node <skill-folder>/scripts/check.mjs',
      },
      {
        title: 'Let the installed docs own the APIs',
        detail:
          'The skill holds conventions, not API details. It sends the agent to the docs that ship with your Next.js version, because APIs change between versions.',
        code: 'node_modules/next/dist/docs/',
      },
      {
        title: 'Answer its questions',
        detail:
          'It stops to ask before sharing code between routes, adding a package, adding tests, or touching more than five files. Those pauses are the point, so give it a real answer.',
      },
      {
        title: 'Hold the 500 ms line',
        detail:
          'Ask for the load time of every route it changed. When a route misses, it should name the heavy part and propose fixes, most impactful first.',
      },
      {
        title: 'Keep WORKING.md current',
        detail:
          "Each non-trivial route gets a short note on what it does, which tables it touches and how fast it loads. It is the next session's context, so update it in the same change.",
      },
      {
        title: 'Pair it with the official Next.js skills',
        detail:
          'This skill sets the rules. The official ones run the workflows, like verifying a change in a running app.',
        code: 'npx skills add vercel/next.js --skill next-dev-loop',
      },
    ],
    keywords: ['next.js', 'app router', 'server actions', 'zod', 'performance'],
  },
  {
    slug: 'tasteless',
    title: 'Tasteless',
    mark: 'Tasteless',
    tagline: 'Remembers your taste, so you stop repeating it.',
    summary:
      'Saves the unwritten rules you follow, everywhere or in one project, and reads them before every task.',
    about: [
      'Your taste is the set of unwritten rules you follow: how you write functions, name things, word commits, style UI and phrase copy. Tasteless saves them as small tagged notes, globally in ~/.tasteless/ and per project in <project>/.tasteless/.',
      'The agent reads the matching notes before it starts, and saves a new one when you state, correct or choose something lasting. It asks first when it is not sure.',
    ],
    loads: 'always on',
    useWhen: [
      'Every coding, writing or design task',
      'You say "always", "never" or "from now on"',
      'You correct how something was done',
    ],
    skipWhen: [
      'One-off instructions for the task at hand',
      'Rules a linter or formatter already enforces',
    ],
    inside: [
      {
        path: 'SKILL.md',
        detail:
          'When to load taste, how to notice it, how to ask and how to save.',
      },
      {
        path: 'references/format.md',
        detail: 'The file format and the tag vocabulary.',
      },
      {
        path: 'scripts/tasteless.mjs',
        detail:
          'A zero-dependency script to query, add, list, move and forget tastes.',
      },
    ],
    prompts: [
      'Always write helpers as arrow functions',
      'From now on, keep commit subjects under 60 characters',
      'What do you know about my taste?',
    ],
    practices: [
      {
        title: 'Say it as a rule',
        detail:
          '"Always" and "never" get saved straight away. A vague preference gets a question instead, so be direct when you mean it.',
      },
      {
        title: 'Add the pointer after your first save',
        detail:
          'A skill only loads when a request matches its description. The pointer in your always-loaded instructions makes sure tastes are read in every session.',
        code: 'node <skill-folder>/scripts/tasteless.mjs init --pointer ~/.claude/CLAUDE.md',
      },
      {
        title: 'Choose the scope on purpose',
        detail:
          "Repo conventions go in the project. Your own habits go global. Project tastes win over global ones, and what you say in the chat wins over both.",
      },
      {
        title: 'Leave enforced rules to the tools',
        detail:
          'If tsconfig, ESLint or Prettier already enforces it, it is not a taste. Save only what tools cannot check.',
      },
      {
        title: 'Prune it now and then',
        detail:
          'Ask what it knows about your taste, then forget or change anything that is out of date. Stale tastes are worse than none.',
      },
      {
        title: 'Decide whether the team shares it',
        detail:
          "Commit a project's .tasteless/ folder so everyone's agent follows the same rules, or add it to .gitignore to keep it personal.",
      },
    ],
    keywords: ['preferences', 'memory', 'coding style', 'agent memory'],
  },
];

export type Mod = { slug: string; title: string; does: string };

/** Claude Code plugins from the same repo. They install from its marketplace. */
export const mods: Mod[] = [
  {
    slug: 'stats-ripple',
    title: 'Stats Ripple',
    does: 'A row above the prompt with context, usage limits, session cost, session time and running agents.',
  },
  {
    slug: 'git-ripple',
    title: 'Git Ripple',
    does: 'A row above the prompt with the branch and how many files are staged, unstaged and untracked.',
  },
  {
    slug: 'voice-cleaner',
    title: 'Voice Cleaner',
    does: 'Strips filler words and dictation slips from a prompt before Claude reads it.',
  },
  {
    slug: 'hyper-themes',
    title: 'Hyper Themes',
    does: 'Sixteen themes for the Claude desktop app, a /hyper gallery and your own themes from a palette.',
  },
  {
    slug: 'skills-pruner',
    title: 'Skills Pruner',
    does: 'Audits the skills installed for Claude Code, Codex and Gemini, then prunes or de-duplicates them.',
  },
];

export type Command = { label: string; command: string };

/** Every skill at once, picked from a list. */
export const installAllCommand = `npx skills add ${SKILLS_REPO}`;

export function installCommands(slug: string): Command[] {
  const base = `npx skills add ${SKILLS_REPO} --skill ${slug}`;
  return [
    { label: 'Claude Code, every project', command: `${base} -a claude-code -g` },
    { label: 'Codex, every project', command: `${base} -a codex -g` },
    { label: 'only the project you are in', command: `${base} -a claude-code` },
  ];
}

export function modInstallCommand(slug: string) {
  return `/plugin install ${slug} --marketplace ${SKILLS_REPO}`;
}

export function skillSourceUrl(slug: string) {
  return `${SKILLS_REPO_URL}/tree/main/${slug}`;
}

export function skillFileUrl(slug: string) {
  return `${SKILLS_REPO_URL}/blob/main/${slug}/SKILL.md`;
}

export function modSourceUrl(slug: string) {
  return `${SKILLS_REPO_URL}/tree/main/mods/${slug}`;
}

export function getSkillBySlug(slug: string) {
  return skills.find((s) => s.slug === slug);
}

export function getNextSkill(slug: string) {
  const i = skills.findIndex((s) => s.slug === slug);
  return skills[(i + 1) % skills.length];
}
