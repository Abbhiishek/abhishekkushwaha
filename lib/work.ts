/** Where an entry sits on /work. */
export type WorkGroup = 'now' | 'founder' | 'earlier';

/** One headline number, animated from `from` to `to`. */
export interface Proof {
  from: number;
  to: number;
  suffix: string;
  /** Shown small before the number, e.g. "2 → ". */
  before?: string;
  label: string;
  /** Handwritten note under the label. */
  note: string;
}

export interface WorkExperience {
  company: string;
  group: WorkGroup;
  /** Optional: entries without one get a neutral briefcase tile. */
  logo?: string;
  role: string;
  /** Team or area inside the company. */
  team?: string;
  type: 'Full-time' | 'Internship' | 'Contract' | 'Freelance' | 'Volunteer';
  /** Short year label for the timeline, e.g. "2023". */
  year: string;
  duration: string;
  location?: string;
  url?: string;
  /** Internal page with the full story, if there is one. */
  storyHref?: string;
  description: string[];
  stack?: string[];
  proof?: Proof[];
}

export const workExperiences: WorkExperience[] = [
  {
    company: 'Spreetail',
    group: 'now',
    role: 'Software Development Engineer 2',
    team: 'Customer Experience',
    type: 'Full-time',
    year: '2026',
    duration: 'September 2026 to now',
    url: 'https://www.spreetail.com',
    description: [
      'I build automations for the customer experience team: work that drives EBITDA wins and takes the slow, manual steps out of everyday processes.',
    ],
    stack: ['TypeScript', 'Python', '.NET'],
  },
  {
    company: 'HyrecruitAI',
    group: 'founder',
    logo: '/logos/hyrecruitai_logo.jpg',
    role: 'Co-founder & CTO',
    type: 'Full-time',
    year: '2024',
    duration: '2024',
    location: 'India, remote',
    url: 'https://hyrecruitai.com',
    storyHref: '/project/hyrecruitai',
    description: [
      'I co-founded a hiring platform for companies, with AI resume screening, voice and video interviews and an evaluation for every candidate, and led engineering end to end.',
    ],
    // Published outcomes from my time as CTO, shown on the project page.
    proof: [
      { from: 2, to: 15, suffix: '', before: '2 → ', label: 'engineers on the team', note: 'hired and led' },
      { from: 0, to: 58, suffix: '%', label: 'less spent on LLM calls', note: 'two-layer semantic cache' },
      { from: 34, to: 71, suffix: '%', before: '34 → ', label: 'of interviews completed', note: 'after voice shipped' },
      { from: 34, to: 81, suffix: '%', before: '34 → ', label: 'top-10 match precision', note: 'embeddings plus a reranker' },
    ],
  },
  {
    company: 'Keploy',
    group: 'earlier',
    logo: '/logos/keploy_logo.jpg',
    role: 'Developer Relations Intern',
    type: 'Internship',
    year: '2024',
    duration: 'Aug to Oct 2024',
    location: 'Bengaluru, remote',
    url: 'https://keploy.io',
    description: [
      "Helped developers adopt Keploy's open-source API testing platform with technical writing and reference demos.",
    ],
  },
];

export function workByGroup(group: WorkGroup) {
  return workExperiences.filter((w) => w.group === group);
}
