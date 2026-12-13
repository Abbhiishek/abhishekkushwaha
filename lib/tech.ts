import { Workflow, type LucideIcon } from 'lucide-react';
import type { IconType } from 'react-icons';
import {
  SiClaude,
  SiCloudflare,
  SiDocker,
  SiDotnet,
  SiDrizzle,
  SiGithubactions,
  SiKubernetes,
  SiLinear,
  SiNextdotjs,
  SiNodedotjs,
  SiOpenai,
  SiPostgresql,
  SiPython,
  SiRaycast,
  SiReact,
  SiRedis,
  SiRust,
  SiTailwindcss,
  SiTauri,
  SiTypescript,
} from 'react-icons/si';
import { VscAzure, VscVscode } from 'react-icons/vsc';

type AnyIcon = LucideIcon | IconType;

// ---------------------------------------------------------------------------
// The desk: physical kit, drawn as an illustrated scene on /tech.
// ---------------------------------------------------------------------------

export type GearId =
  | 'macbook'
  | 'laptop'
  | 'monitor'
  | 'keychron'
  | 'aula'
  | 'mouse'
  | 'webcam'
  | 'camera'
  | 'dji-mic'
  | 'krio-mic'
  | 'octocat';

export interface Gear {
  id: GearId;
  name: string;
  /** Short spec line, e.g. "75%, hot-swap". */
  spec: string;
  /** One line on why it earns its spot, written for the handwritten note. */
  why: string;
}

export const gear: Gear[] = [
  {
    id: 'macbook',
    name: 'MacBook Pro',
    spec: 'Apple M5 Pro, daily driver',
    why: 'Where almost all of my work happens now.',
  },
  {
    id: 'laptop',
    name: 'Lenovo Legion 7 Slim',
    spec: 'Windows, since 2022',
    why: 'The Windows machine, for anything that has to run on Windows.',
  },
  {
    id: 'monitor',
    name: 'BenQ 27" 2K',
    spec: '2560 × 1440, IPS',
    why: '2K at 27 inches: editor density without scaling pain.',
  },
  {
    id: 'keychron',
    name: 'Keychron K2 v2',
    spec: '75%, hot-swap',
    why: 'Off the desk for now. It hangs on the pegboard, ready to swap back in.',
  },
  {
    id: 'aula',
    name: 'Aula F75',
    spec: '75%, gasket-mounted',
    why: 'The board on the desk right now, for its softer feel.',
  },
  {
    id: 'mouse',
    name: 'Portronics mouse',
    spec: 'Wireless',
    why: 'Plain, predictable, replaceable.',
  },
  {
    id: 'webcam',
    name: 'Lenovo webcam',
    spec: 'USB',
    why: 'Good enough for every everyday call.',
  },
  {
    id: 'camera',
    name: 'Sony ZV-E10 II',
    spec: 'APS-C mirrorless, 4K',
    why: 'On an arm beside the monitor, for talks, recorded demos and the occasional vlog.',
  },
  {
    id: 'dji-mic',
    name: 'DJI Mic Mini',
    spec: 'Wireless lav',
    why: 'Clean voice on camera when the laptop mic won’t do.',
  },
  {
    id: 'krio-mic',
    name: 'Krio mic',
    spec: 'USB desk mic',
    why: 'Voiceovers and longer recordings.',
  },
  {
    id: 'octocat',
    name: 'Octocat plush',
    spec: 'GitHub mascot, soft toy',
    why: 'Sits under the monitor and watches every push.',
  },
];

// ---------------------------------------------------------------------------
// On the screen: daily software, shown as a dock inside the desk's monitor.
// ---------------------------------------------------------------------------

export interface App {
  name: string;
  use: string;
  url: string;
  icon: AnyIcon;
  /** Brand tile colour and glyph colour. */
  bg: string;
  fg?: string;
}

export const apps: App[] = [
  {
    name: 'Claude Code',
    use: 'My main coding agent, over real codebases',
    url: 'https://claude.com/claude-code',
    icon: SiClaude,
    bg: '#D97757',
  },
  {
    name: 'Codex',
    use: 'A second agent when I want a different planner',
    url: 'https://openai.com/codex',
    icon: SiOpenai,
    bg: '#000000',
  },
  {
    name: 'VS Code',
    use: 'Editor',
    url: 'https://code.visualstudio.com',
    icon: VscVscode,
    bg: '#007ACC',
  },
  {
    name: 'Raycast',
    use: 'Launcher, clipboard history, window management',
    url: 'https://raycast.com',
    icon: SiRaycast,
    bg: '#FF6363',
  },
  {
    name: 'Linear',
    use: 'Tickets, planning and a clean backlog',
    url: 'https://linear.app',
    icon: SiLinear,
    bg: '#5E6AD2',
  },
];

// ---------------------------------------------------------------------------
// How I build with AI: the default, and when I switch away from it.
// ---------------------------------------------------------------------------

export interface Pick {
  name: string;
  icon?: AnyIcon;
  color?: string;
}

export interface AiChoice {
  area: string;
  default: Pick & { why: string };
  /** Reads after "when", so start lowercase unless it's a name or "I". */
  switches: (Pick & { when: string })[];
}

export const aiChoices: AiChoice[] = [
  {
    area: 'Coding agent',
    default: {
      name: 'Claude Code',
      icon: SiClaude,
      color: '#D97757',
      why: 'Long-context reasoning over real codebases',
    },
    switches: [
      {
        name: 'Codex',
        icon: SiOpenai,
        when: 'I want a different planner on the same problem',
      },
    ],
  },
  {
    area: 'Models in production',
    default: {
      name: 'Azure',
      icon: VscAzure,
      color: '#0078D4',
      why: 'Managed hosting next to the rest of the stack',
    },
    switches: [
      {
        name: 'OpenAI',
        icon: SiOpenai,
        when: 'I need Whisper for transcription, or a fallback model',
      },
    ],
  },
  {
    area: 'Vector search',
    default: {
      name: 'Azure AI Search',
      icon: VscAzure,
      color: '#0078D4',
      why: 'Managed hybrid search that fits the Azure stack',
    },
    switches: [
      {
        name: 'pgvector',
        icon: SiPostgresql,
        color: '#4169E1',
        when: 'the embeddings belong next to the relational data',
      },
      {
        name: 'Pinecone',
        when: 'fully managed is the right trade-off',
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// The stack. Also read by the home page's Tools section.
// ---------------------------------------------------------------------------

export interface TechItem {
  name: string;
  purpose?: string;
  url?: string;
  icon?: AnyIcon;
}

export interface TechSection {
  id: string;
  title: string;
  blurb: string;
  items: TechItem[];
}

export const stack: TechSection[] = [
  {
    id: 'languages',
    title: 'Languages',
    blurb: 'Where I spend keystrokes.',
    items: [
      { name: 'TypeScript', purpose: 'Default for product and API code', icon: SiTypescript },
      { name: 'Python', purpose: 'ML, eval scripts, data pipelines', icon: SiPython },
      { name: '.NET', purpose: 'Services at Spreetail', icon: SiDotnet },
      { name: 'Rust', purpose: 'Learning, by rebuilding a side tool', icon: SiRust },
    ],
  },
  {
    id: 'product',
    title: 'Product',
    blurb: 'Frameworks for the user-facing surface.',
    items: [
      { name: 'Next.js', purpose: 'App Router and server components by default', icon: SiNextdotjs },
      { name: 'Tauri', purpose: 'Desktop apps when the web isn’t the right surface', icon: SiTauri },
      { name: 'React Native', purpose: 'Mobile when the web won’t carry it', icon: SiReact },
      { name: 'Tailwind CSS', purpose: 'Styling with design tokens in config', icon: SiTailwindcss },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & data',
    blurb: 'Everything below the API line.',
    items: [
      { name: 'Node.js', purpose: 'Application runtime', icon: SiNodedotjs },
      { name: 'PostgreSQL', purpose: 'Source of truth, relational and vector', icon: SiPostgresql },
      { name: 'Redis', purpose: 'Cache and queues', icon: SiRedis },
      { name: 'Drizzle ORM', purpose: 'Type-safe queries and predictable migrations', icon: SiDrizzle },
      { name: 'Trigger.dev', purpose: 'Background jobs and long-running workflows', url: 'https://trigger.dev', icon: Workflow },
    ],
  },
  {
    id: 'infra',
    title: 'Infra & ops',
    blurb: 'How it all stays up.',
    items: [
      { name: 'Azure', purpose: 'Production workloads', icon: VscAzure },
      { name: 'Docker + Compose', purpose: 'Dev parity and local services', icon: SiDocker },
      { name: 'Kubernetes', purpose: 'Orchestration where it earns its weight', icon: SiKubernetes },
      { name: 'Cloudflare', purpose: 'DNS, edge and storage', icon: SiCloudflare },
      { name: 'GitHub Actions', purpose: 'CI/CD', icon: SiGithubactions },
    ],
  },
];

/** Brand tile colours for the stack, shared by /tech and the home page. */
export const stackBrand: Record<string, { bg: string; fg?: string; label?: string }> = {
  TypeScript: { bg: '#3178C6' },
  Python: { bg: '#3776AB', fg: '#FFD43B' },
  '.NET': { bg: '#512BD4' },
  Rust: { bg: '#B7410E' },
  'Next.js': { bg: '#000000' },
  Tauri: { bg: '#24C8DB', fg: '#0F172A' },
  'React Native': { bg: '#20232A', fg: '#61DAFB' },
  'Tailwind CSS': { bg: '#0EA5E9' },
  'Node.js': { bg: '#5FA04E' },
  PostgreSQL: { bg: '#4169E1', label: 'Postgres' },
  Redis: { bg: '#FF4438' },
  'Drizzle ORM': { bg: '#C5F74F', fg: '#121212', label: 'Drizzle' },
  'Trigger.dev': { bg: '#121212', fg: '#A8FF53' },
  Azure: { bg: '#0078D4' },
  'Docker + Compose': { bg: '#2496ED', label: 'Docker' },
  Kubernetes: { bg: '#326CE5' },
  Cloudflare: { bg: '#F38020' },
  'GitHub Actions': { bg: '#2088FF', label: 'Actions' },
};
