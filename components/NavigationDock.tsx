'use client';

import { NavbarItems } from '@/lib/nav';
import { cn } from '@/utils/cn';
import SoundHint, { useSoundHint } from '@/components/SoundHint';
import { useSound } from '@/components/SoundProvider';
import type { SoundName } from 'cuelume';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useKBar } from 'kbar';
import { Close, Moon, More, Sun } from '@/components/ui/icons';
import { Command, Volume2, VolumeX } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

const primaryMobileSlugs = ['/', '/about', '/project', '/blog', '/work'];
const dockDistance = 92;
const dockSize = 34;
const dockMagnification = 48;

function isRouteActive(path: string, slug: string) {
  return path === slug || (slug !== '/' && path.startsWith(`${slug}/`));
}

export default function NavigationDock({ path }: { path: string }) {
  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 lg:hidden">
        <MobileDock path={path} />
      </div>
      <div className="pointer-events-none fixed left-5 top-1/2 z-50 hidden -translate-y-1/2 lg:flex">
        <DesktopDock path={path} />
      </div>
    </>
  );
}

function DesktopDock({ path }: { path: string }) {
  const mouseY = useMotionValue(Number.POSITIVE_INFINITY);
  const router = useRouter();
  const { query } = useKBar();
  const { theme, setTheme } = useTheme();
  const { enabled: soundEnabled, toggleSound } = useSound();
  const [mounted, setMounted] = useState(false);
  const hintVisible = useSoundHint();

  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard pattern
  useEffect(() => setMounted(true), []);

  return (
    <motion.nav
      aria-label="Primary navigation"
      onMouseMove={(event) => mouseY.set(event.clientY)}
      onMouseLeave={() => mouseY.set(Number.POSITIVE_INFINITY)}
      className="pointer-events-auto flex flex-col items-center gap-1.5 rounded-full px-1.5 py-2.5 border border-white/60 bg-scene-cloud/55 backdrop-blur-xl shadow-[0_8px_30px_-12px_rgba(22,44,26,0.35)] dark:border-white/10 dark:bg-scene-dusk/55 dark:shadow-black/40"
    >
      {NavbarItems.map((item) => (
        <DockButton
          key={item.slug}
          axis="y"
          mouse={mouseY}
          label={item.name}
          active={isRouteActive(path, item.slug)}
          onClick={() => router.push(item.slug)}
        >
          <item.icon size={16} />
        </DockButton>
      ))}

      <span className="my-1 h-px w-5 bg-scene-moss/15 dark:bg-white/15" />

      {mounted && (
        <DockButton
          axis="y"
          mouse={mouseY}
          label="Theme"
          active={false}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          toggleCue="toggle"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </DockButton>
      )}
      <div className="relative grid place-items-center">
        <DockButton
          axis="y"
          mouse={mouseY}
          label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
          active={false}
          onClick={toggleSound}
          silent
          tooltip={!hintVisible}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </DockButton>
        <SoundHint
          visible={hintVisible}
          side="left"
          className="absolute left-full top-1/2 ml-3 -translate-y-2"
        />
      </div>
      <DockButton
        axis="y"
        mouse={mouseY}
        label="Command"
        active={false}
        onClick={query.toggle}
        toggleCue="toggle"
      >
        <Command size={16} />
      </DockButton>
    </motion.nav>
  );
}

function MobileDock({ path }: { path: string }) {
  const mouseX = useMotionValue(Number.POSITIVE_INFINITY);
  const router = useRouter();
  const { query } = useKBar();
  const { theme, setTheme } = useTheme();
  const { enabled: soundEnabled, toggleSound } = useSound();
  const [mounted, setMounted] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const hintVisible = useSoundHint();

  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard pattern
  useEffect(() => setMounted(true), []);

  const primaryItems = useMemo(
    () => NavbarItems.filter((item) => primaryMobileSlugs.includes(item.slug)),
    []
  );
  const secondaryItems = useMemo(
    () => NavbarItems.filter((item) => !primaryMobileSlugs.includes(item.slug)),
    []
  );
  const secondaryActive = secondaryItems.some((item) =>
    isRouteActive(path, item.slug)
  );

  return (
    <div className="pointer-events-auto flex w-full max-w-[25rem] flex-col items-center gap-2">
      {/* nudged right so the arrow lands on More, where the sound toggle lives */}
      <SoundHint
        visible={hintVisible && !moreOpen}
        side="down"
        className="translate-x-[7.25rem]"
      />
      {moreOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          className="grid w-full grid-cols-5 gap-1.5 rounded-3xl p-2 border border-white/60 bg-scene-cloud/55 backdrop-blur-xl shadow-[0_8px_30px_-12px_rgba(22,44,26,0.35)] dark:border-white/10 dark:bg-scene-dusk/55 dark:shadow-black/40"
        >
          {secondaryItems.map((item) => (
            <PanelButton
              key={item.slug}
              label={item.name}
              active={isRouteActive(path, item.slug)}
              onClick={() => {
                router.push(item.slug);
                setMoreOpen(false);
              }}
            >
              <item.icon size={18} />
            </PanelButton>
          ))}
          <PanelButton
            label="Sound"
            ariaLabel={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            pressed={soundEnabled}
            silent
            onClick={toggleSound}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </PanelButton>
          <PanelButton
            label="Theme"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {mounted &&
              (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />)}
          </PanelButton>
          <PanelButton
            label="Search"
            ariaLabel="Command palette"
            onClick={() => {
              setMoreOpen(false);
              query.toggle();
            }}
          >
            <Command size={18} />
          </PanelButton>
        </motion.div>
      )}

      <nav
        aria-label="Primary navigation"
        className="flex w-full items-center justify-between gap-1 rounded-[1.75rem] p-1.5 border border-white/60 bg-scene-cloud/55 backdrop-blur-xl shadow-[0_8px_30px_-12px_rgba(22,44,26,0.35)] dark:border-white/10 dark:bg-scene-dusk/55 dark:shadow-black/40"
      >
        {primaryItems.map((item) => (
          <DockButton
            key={item.slug}
            axis="x"
            mouse={mouseX}
            fluid
            label={item.name}
            active={isRouteActive(path, item.slug)}
            onClick={() => {
              router.push(item.slug);
              setMoreOpen(false);
            }}
          >
            <item.icon size={16} />
          </DockButton>
        ))}

        <DockButton
          axis="x"
          mouse={mouseX}
          fluid
          label={moreOpen ? 'Close' : 'More'}
          active={moreOpen || secondaryActive}
          onClick={() => setMoreOpen((value) => !value)}
          toggleCue={moreOpen ? 'droplet' : 'bloom'}
        >
          {moreOpen ? <Close size={16} /> : <More size={17} />}
        </DockButton>
      </nav>
    </div>
  );
}

function DockButton({
  axis,
  mouse,
  label,
  active,
  onClick,
  hoverCue = 'tick',
  toggleCue,
  silent = false,
  fluid = false,
  tooltip = true,
  children,
}: {
  axis: 'x' | 'y';
  mouse: MotionValue<number>;
  /** Touch layout: share the bar width, icon over a visible label, no magnification. */
  fluid?: boolean;
  label: string;
  active: boolean;
  onClick: () => void;
  hoverCue?: SoundName;
  toggleCue?: SoundName;
  silent?: boolean;
  /** Hide the hover label, for when a note already sits beside the button. */
  tooltip?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const distance = useTransform(mouse, (value) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return Number.POSITIVE_INFINITY;

    const center =
      axis === 'x' ? bounds.x + bounds.width / 2 : bounds.y + bounds.height / 2;

    return value - center;
  });
  const sizeTransform = useTransform(
    distance,
    [-dockDistance, 0, dockDistance],
    [dockSize, dockMagnification, dockSize]
  );
  const size = useSpring(sizeTransform, {
    mass: 0.12,
    stiffness: 170,
    damping: 14,
  });
  const iconScale = useTransform(
    size,
    [dockSize, dockMagnification],
    [1, 1.12]
  );

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={label}
      onClick={onClick}
      data-cuelume-silent={silent ? 'true' : undefined}
      data-cuelume-hover={silent ? undefined : hoverCue}
      data-cuelume-toggle={silent ? undefined : toggleCue}
      data-cuelume-press={silent || toggleCue ? undefined : 'press'}
      data-cuelume-release={silent || toggleCue ? undefined : 'release'}
      style={fluid ? undefined : { width: size, height: size }}
      className={cn(
        'group relative grid place-items-center text-zinc-700 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-marker-ink/60 dark:text-zinc-300 dark:focus-visible:ring-marker/70',
        fluid
          ? 'h-[3.25rem] min-w-0 flex-1 content-center gap-1 rounded-[1.25rem]'
          : 'shrink-0 rounded-full',
        active
          ? 'bg-marker text-marker-ink dark:bg-marker/20 dark:text-marker'
          : 'hover:bg-marker/45 hover:text-marker-ink dark:hover:bg-marker/15 dark:hover:text-marker'
      )}
    >
      <motion.span
        className="grid place-items-center"
        style={fluid ? undefined : { scale: iconScale }}
      >
        {children}
      </motion.span>
      {/* On touch there is no hover, so the name is always shown. */}
      {fluid && (
        <span aria-hidden className="text-[11px] font-medium leading-none">
          {label}
        </span>
      )}
      <span
        hidden={!tooltip || fluid}
        className={cn(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-full bg-marker px-2.5 py-1 text-xs font-medium text-marker-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100',
          axis === 'x'
            ? '-top-9 left-1/2 -translate-x-1/2'
            : 'left-12 top-1/2 -translate-y-1/2'
        )}
      >
        {label}
      </span>
    </motion.button>
  );
}

/** A labelled button in the mobile "More" panel. */
function PanelButton({
  label,
  ariaLabel,
  active = false,
  pressed,
  silent = false,
  onClick,
  children,
}: {
  label: string;
  ariaLabel?: string;
  active?: boolean;
  pressed?: boolean;
  silent?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel ?? label}
      aria-pressed={pressed}
      data-cuelume-silent={silent ? 'true' : undefined}
      onClick={onClick}
      className={cn(
        'flex h-14 flex-col items-center justify-center gap-1 rounded-2xl outline-none transition-colors focus-visible:ring-2 focus-visible:ring-marker-ink/60 dark:focus-visible:ring-marker/70',
        active
          ? 'bg-marker text-marker-ink dark:bg-marker/20 dark:text-marker'
          : 'text-zinc-700 hover:bg-marker/45 hover:text-marker-ink dark:text-zinc-300 dark:hover:bg-marker/15 dark:hover:text-marker'
      )}
    >
      <span className="grid h-[18px] place-items-center">{children}</span>
      <span aria-hidden className="text-[11px] font-medium leading-none">
        {label}
      </span>
    </button>
  );
}
