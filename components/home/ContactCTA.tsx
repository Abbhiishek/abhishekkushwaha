'use client';

import {
  BuildInView,
  BuildReveal,
  RENDER_AT,
  useBuild,
} from '@/components/ui/blueprint';
import { InkIn } from '@/components/ui/ink';
import { links } from '@/lib/links';
import { adlam_display } from '@/utils/font';
import { cn } from '@/utils/cn';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Copy, Mail } from '@/components/ui/icons';
import { useState, useSyncExternalStore } from 'react';

const EMAIL = 'abhishekkushwaha1479@gmail.com';

// Each network on its own brand colour, like the tool tiles above.
const socials: { name: string; label: string; bg: string }[] = [
  { name: 'GitHub', label: 'GitHub', bg: '#181717' },
  { name: 'Twitter', label: 'X', bg: '#000000' },
  { name: 'Dev.to', label: 'Dev.to', bg: '#0A0A0A' },
  { name: 'NPM', label: 'npm', bg: '#CB3837' },
];

export default function ContactCTA() {
  return (
    <BuildInView quiet className="w-full max-w-2xl">
      <section
        className="flex w-full flex-col items-center gap-8 pb-8"
        aria-label="Contact"
      >
        <InkIn>
          <div className="flex flex-col items-center gap-4 text-center">
            <h2
              className={cn(
                'flex flex-col items-center gap-[0.28em] text-[clamp(1.9rem,6.5vw,3.25rem)] leading-[1.1] tracking-tight text-zinc-900 dark:text-white',
                adlam_display.className
              )}
            >
              <span>Building something</span>
              <span className="inline-flex -rotate-1 items-center rounded-[0.35em] bg-marker/50 px-[0.3em] py-[0.04em] leading-none text-marker-ink dark:bg-marker/15 dark:text-marker">
                with AI?
              </span>
            </h2>
            <p className="max-w-sm text-balance text-zinc-700 dark:text-zinc-300">
              I&apos;m always happy to talk shop, trade notes or help you ship
              it.
            </p>
          </div>
        </InkIn>

        <EmailRow />

        <BuildReveal start={0.3} radius={14}>
          <ul className="flex items-start justify-center gap-2">
            {socials.map((s) => {
              const link = links.find((l) => l.name === s.name);
              if (!link) return null;
              return (
                <li key={s.name}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} ${link.value}`}
                    data-cuelume-hover="sparkle"
                    className="group flex w-16 flex-col items-center gap-1.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-marker-ink/60 dark:focus-visible:ring-marker/70"
                  >
                    <span
                      className="grid h-10 w-10 place-items-center rounded-[0.75rem] text-white ring-1 ring-black/5 transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:-rotate-6 dark:ring-white/20"
                      style={{ backgroundColor: s.bg }}
                    >
                      <link.icon aria-hidden size={18} />
                    </span>
                    <span className="text-xs text-zinc-800 dark:text-zinc-200">
                      {s.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </BuildReveal>

        <LocalTime />
      </section>
    </BuildInView>
  );
}

/**
 * The address itself is the call to action: click it to write, or copy it.
 * A handwritten note points at it once the section has built.
 */
function EmailRow() {
  const reduceMotion = useReducedMotion();
  const { play, pace } = useBuild();
  const [copied, setCopied] = useState(false);
  const noteAt = 0.16 + (RENDER_AT + 0.15) * pace;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the mailto link still works.
    }
  };

  return (
    <div className="relative mt-6 flex flex-col items-center">
      {/* "write to me here", with a pen arrow curling down to the address */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-12 left-1/2 flex translate-x-[12%] items-start text-marker-ink sm:translate-x-[28%] dark:text-marker"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: reduceMotion || play ? 1 : 0 }}
        transition={{ delay: noteAt, duration: 0.2 }}
      >
        <svg
          width="34"
          height="40"
          viewBox="0 0 34 40"
          fill="none"
          className="mt-2"
        >
          <motion.path
            d="M30 6C20 6 9 12 7 32M7 32l-3.6-6M7 32l5.2-4.4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: reduceMotion || play ? 1 : 0 }}
            transition={{ delay: noteAt, duration: 0.4, ease: 'easeOut' }}
          />
        </svg>
        <motion.span
          className="-rotate-3 whitespace-nowrap font-hand text-[1.35rem] leading-none"
          initial={reduceMotion ? false : { clipPath: 'inset(0 100% 0 0)' }}
          animate={{
            clipPath:
              reduceMotion || play ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
          }}
          transition={{
            delay: noteAt + 0.3,
            duration: 0.5,
            ease: [0.4, 0, 0.2, 1],
          }}
        >
          write to me here
        </motion.span>
      </motion.div>

      <BuildReveal start={0.16} radius={999}>
        <div className="flex items-center rounded-full bg-zinc-900 p-1 text-white shadow-sm dark:bg-white dark:text-zinc-900">
          <a
            href={`mailto:${EMAIL}`}
            data-cuelume-hover="chime"
            className="inline-flex items-center gap-2 rounded-full [@media(pointer:coarse)]:min-h-11 py-2 pl-3 pr-3 text-sm font-semibold outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-marker sm:pl-4 sm:pr-4 dark:hover:bg-zinc-900/10"
          >
            <Mail aria-hidden size={15} className="shrink-0" />
            <span className="text-[0.8rem] sm:text-sm">{EMAIL}</span>
          </a>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? 'Email address copied' : 'Copy email address'}
            data-cuelume-press="press"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11 bg-white/10 outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-marker dark:bg-zinc-900/10 dark:hover:bg-zinc-900/20"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        </div>
      </BuildReveal>

      {/* Copy confirmation, handwritten under the button. */}
      <div className="h-0" aria-live="polite">
        <AnimatePresence>
          {copied && (
            <motion.span
              className="absolute -bottom-7 right-2 -rotate-3 font-hand text-lg leading-none text-marker-ink dark:text-marker"
              initial={reduceMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              copied!
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const kolkataTime = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kolkata',
});

function subscribeToClock(onChange: () => void) {
  const id = window.setInterval(onChange, 20_000);
  return () => window.clearInterval(id);
}

/** My local time, so people know when to expect a reply. Client-only. */
function LocalTime() {
  const time = useSyncExternalStore(
    subscribeToClock,
    () => kolkataTime.format(new Date()).toLowerCase(),
    () => null
  );
  return (
    <BuildReveal start={0.42} radius={4}>
      <p className="min-h-5 text-sm text-zinc-700 dark:text-zinc-300">
        {time ? (
          <>It&apos;s {time} in Kolkata right now.</>
        ) : (
          'Based in Kolkata.'
        )}
      </p>
    </BuildReveal>
  );
}
