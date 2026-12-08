import type { IconType } from 'react-icons';
import { SiClaude, SiGithubcopilot, SiGooglegemini, SiOpenai } from 'react-icons/si';

/**
 * Coding agents Nuvyam runs. `icon` and `bg` are the official mark and brand
 * colour where one exists; agents without a published mark show their name
 * only, rather than a made-up logo.
 */
export const agentBrands: { name: string; icon?: IconType; bg?: string }[] = [
  { name: 'Claude Code', icon: SiClaude, bg: '#D97757' },
  { name: 'Codex', icon: SiOpenai, bg: '#000000' },
  { name: 'Gemini', icon: SiGooglegemini, bg: '#8E75B2' },
  { name: 'Copilot', icon: SiGithubcopilot, bg: '#000000' },
  { name: 'Cursor' },
  { name: 'OpenCode' },
  { name: 'Pi' },
];

export function agentBrand(name: string) {
  return agentBrands.find((a) => a.name === name);
}
