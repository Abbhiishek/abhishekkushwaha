'use client';

import { Window } from '@/components/projects/frames';
import { Check, Copy } from '@/components/ui/icons';
import type { Command } from '@/lib/skills';
import { cn } from '@/utils/cn';
import { useEffect, useState } from 'react';

const AMBER = '#FBBF24';

/** A terminal window of commands, each with its own copy button. */
export function Terminal({
  title,
  commands,
  prompt = '$',
  className,
}: {
  title: string;
  commands: Command[];
  /** "$" for a shell, ">" for the agent's own prompt. */
  prompt?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy(command: string) {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(command);
    } catch {
      // Clipboard blocked: the command is still selectable by hand.
    }
  }

  return (
    <Window
      tone="dark"
      title={title}
      className={className}
      bodyClassName="bg-[#0a0a0a] px-4 py-4 font-mono text-[13px] leading-relaxed text-zinc-200 sm:px-5 sm:text-sm"
    >
      <ul className="flex flex-col gap-4">
        {commands.map((c) => {
          const done = copied === c.command;
          return (
            <li key={c.command} className="flex flex-col gap-1">
              <span className="text-zinc-400"># {c.label}</span>
              <div className="flex items-start gap-3">
                <code className="min-w-0 flex-1 break-words pl-[2ch] -indent-[2ch]">
                  <span aria-hidden style={{ color: AMBER }}>
                    {prompt}{' '}
                  </span>
                  {/* Wrap between arguments, never inside a flag. */}
                  {c.command.split(' ').map((word, i) => (
                    <span key={i}>
                      {i > 0 && ' '}
                      <span className="whitespace-nowrap">{word}</span>
                    </span>
                  ))}
                </code>
                <button
                  type="button"
                  onClick={() => copy(c.command)}
                  aria-label={done ? 'Copied' : `Copy command: ${c.label}`}
                  data-cuelume-press="press"
                  className={cn(
                    'grid h-7 w-7 shrink-0 place-items-center rounded-md outline-none ring-1 [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11 transition-colors focus-visible:ring-2 focus-visible:ring-marker',
                    done
                      ? 'bg-marker/15 text-marker ring-marker/40'
                      : 'text-zinc-300 ring-white/15 hover:bg-white/10 hover:text-white'
                  )}
                >
                  {done ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Command copied' : ''}
      </span>
    </Window>
  );
}
