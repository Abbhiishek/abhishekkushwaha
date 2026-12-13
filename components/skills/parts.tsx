import { cn } from '@/utils/cn';
import { SiClaude, SiOpenai } from 'react-icons/si';

const agents = [
  { name: 'Claude Code', icon: SiClaude, color: '#D97757' },
  { name: 'Codex', icon: SiOpenai, color: '#18181b' },
];

/** The agents a skill runs in, each with its own brand mark. */
export function AgentChips({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap items-center justify-center gap-2', className)}>
      {agents.map(({ name, icon: Icon, color }) => (
        <li
          key={name}
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-zinc-800 ring-1 ring-zinc-900/15 dark:text-zinc-200 dark:ring-white/15"
        >
          <span className="grid h-5 w-5 place-items-center rounded bg-white">
            <Icon aria-hidden size={14} style={{ color }} />
          </span>
          {name}
        </li>
      ))}
    </ul>
  );
}

/** A file path or command set inline with prose. */
export function Mono({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <code
      className={cn(
        'break-words rounded-md px-1.5 py-0.5 font-mono text-[0.85em] text-zinc-900 ring-1 ring-zinc-900/15 dark:text-zinc-100 dark:ring-white/15',
        className
      )}
    >
      {children}
    </code>
  );
}
