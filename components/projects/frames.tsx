/**
 * Frames and marks shared by the project pages and their client-side scenes.
 * No server-only imports here, so scenes can use it too.
 */
import { cn } from '@/utils/cn';
import { adlam_display } from '@/utils/font';
/** Lucide or react-icons glyph: anything that takes a className. */
export type Glyph = React.ComponentType<{ className?: string; size?: number | string; strokeWidth?: number | string }>;

export const display = adlam_display.className;

/** The meadow-green highlighter pill used across the site. */
export const marker =
  'inline-flex -rotate-1 items-baseline rounded-[0.35em] bg-marker/50 px-[0.28em] pb-[0.1em] pt-[0.06em] leading-none text-marker-ink dark:bg-marker/15 dark:text-marker';

/** A small icon tile set inline with text, like the about page's badges. */
export function Badge({ icon: Icon }: { icon: Glyph }) {
  return (
    <span
      aria-hidden
      className="mr-[0.26em] inline-grid h-[0.9em] w-[0.9em] shrink-0 self-center place-items-center rounded-[0.26em] bg-marker-ink text-white dark:bg-marker dark:text-scene-dusk"
    >
      <Icon className="h-[0.58em] w-[0.58em]" strokeWidth={2.4} />
    </span>
  );
}

/** A larger tilted icon tile for feature lists. */
export function IconTile({
  icon: Icon,
  className,
}: {
  icon: Glyph;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid h-11 w-11 shrink-0 -rotate-3 place-items-center rounded-xl bg-marker-ink text-white dark:bg-marker dark:text-scene-dusk',
        className
      )}
    >
      <Icon size={20} strokeWidth={2.2} />
    </span>
  );
}

/**
 * A neutral app window for the hand-built product scenes. Light and dark come
 * from the page theme, so a scene never looks pasted in.
 */
export function Window({
  title,
  children,
  className,
  bodyClassName,
  tone = 'auto',
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** "light" or "dark" pins the window regardless of the page theme. */
  tone?: 'auto' | 'light' | 'dark';
}) {
  const surface =
    tone === 'light'
      ? 'bg-white text-zinc-900 ring-black/10'
      : tone === 'dark'
        ? 'bg-[#0d1410] text-zinc-100 ring-white/10'
        : 'bg-white text-zinc-900 ring-black/10 dark:bg-[#0d1410] dark:text-zinc-100 dark:ring-white/10';
  const bar =
    tone === 'light'
      ? 'border-black/5 bg-zinc-50 text-zinc-500'
      : tone === 'dark'
        ? 'border-white/5 bg-white/[0.03] text-zinc-400'
        : 'border-black/5 bg-zinc-50 text-zinc-500 dark:border-white/5 dark:bg-white/[0.03] dark:text-zinc-400';
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-2xl text-left shadow-[0_30px_70px_-25px_rgb(20_34_26/0.6)] ring-1',
        surface,
        className
      )}
    >
      <div
        className={cn(
          'relative flex h-10 items-center border-b px-4 text-xs',
          bar
        )}
      >
        <span aria-hidden className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </span>
        {title && (
          <span className="absolute inset-x-16 truncate text-center font-medium">
            {title}
          </span>
        )}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}


/** An Android phone: thin bezel, punch-hole camera, gesture bar. */
export function Phone({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative mx-auto w-[300px] rounded-[44px] bg-zinc-950 p-2.5 text-left shadow-[0_40px_80px_-30px_rgb(20_34_26/0.7)] ring-1 ring-white/10',
        className
      )}
    >
      <div className="relative h-[600px] overflow-hidden rounded-[36px] bg-[#FFF8F3]">
        <span
          aria-hidden
          className="absolute left-1/2 top-3 z-20 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-zinc-950"
        />
        {children}
        <span
          aria-hidden
          className="absolute bottom-2 left-1/2 z-20 h-1 w-24 -translate-x-1/2 rounded-full bg-zinc-900/40"
        />
      </div>
    </div>
  );
}
