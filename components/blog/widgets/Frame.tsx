'use client';

import { cn } from '@/utils/cn';

/**
 * The surface every blog widget sits on: a solid panel so diagrams stay
 * legible over the painted background, a title bar, and a handwritten caption.
 */
export function Frame({
  title,
  icon,
  caption,
  children,
  className,
}: {
  title: React.ReactNode;
  icon?: React.ReactNode;
  caption?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className="blog-widget flex flex-col gap-3" data-sound-density="dense">
      <div
        className={cn(
          'overflow-hidden rounded-2xl bg-white text-zinc-900 shadow-xl shadow-black/10 ring-1 ring-black/10 dark:bg-[#0d1410] dark:text-zinc-100 dark:ring-white/10',
          className
        )}
      >
        <div className="flex items-center gap-2 border-b border-black/5 bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-700 dark:border-white/5 dark:bg-white/[0.03] dark:text-zinc-300">
          {icon}
          {title}
        </div>
        <div className="p-3 sm:p-5">{children}</div>
      </div>
      {caption && (
        <figcaption className="text-balance px-2 text-center font-hand text-xl leading-snug text-marker-ink dark:text-marker">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** A small pill button used for widget controls. */
export function Control({
  on,
  onClick,
  children,
  className,
  disabled,
  label,
}: {
  on?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        // 44px on touch screens; the compact size stays for mouse pointers.
        'inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 [@media(pointer:coarse)]:px-4',
        on
          ? 'bg-zinc-900 text-white dark:bg-scene-cloud dark:text-zinc-900'
          : 'text-zinc-700 ring-1 ring-zinc-900/15 hover:bg-zinc-100 dark:text-zinc-300 dark:ring-white/15 dark:hover:bg-white/10',
        className
      )}
    >
      {children}
    </button>
  );
}

/** Small uppercase-free label used above groups of controls. */
export function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
      {children}
    </span>
  );
}
