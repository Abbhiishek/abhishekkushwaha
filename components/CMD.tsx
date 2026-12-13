/* eslint-disable react/display-name */
import {
  ActionId,
  ActionImpl,
  KBarAnimator,
  KBarPortal,
  KBarPositioner,
  KBarResults,
  KBarSearch,
  useMatches,
} from 'kbar';
import { Search } from 'lucide-react';
import React from 'react';
import { cn } from '@/utils/cn';
import { useSound } from './SoundProvider';

// Same frosted surface as the dock (components/NavigationDock.tsx), a little
// more opaque so the list stays readable over the painting.
const surface =
  'border border-white/60 bg-scene-cloud/[0.97] backdrop-blur-2xl shadow-[0_24px_60px_-20px_rgba(22,44,26,0.45)] dark:border-white/10 dark:bg-scene-dusk/[0.96] dark:shadow-black/50';

const keycap =
  'grid h-6 min-w-6 place-items-center rounded-md px-1.5 font-mono text-[11px] leading-none ring-1 ring-inset';

export default function Palette() {
  return (
    <KBarPortal>
      <KBarPositioner className="z-50 select-none bg-scene-moss/20 font-clash backdrop-blur-md dark:bg-black/40">
        <KBarAnimator
          data-sound-density="dense"
          className={cn(
            'kbar w-full max-w-xl overflow-hidden rounded-3xl',
            surface
          )}
        >
          <div className="flex items-center gap-3 border-b border-scene-moss/10 px-5 dark:border-white/10">
            <Search
              size={17}
              aria-hidden
              className="shrink-0 text-marker-ink dark:text-marker"
            />
            <KBarSearch
              defaultPlaceholder="Jump to a page"
              className="w-full bg-transparent py-4 text-base text-zinc-900 caret-marker-ink outline-none placeholder:text-zinc-500 dark:text-zinc-100 dark:caret-marker dark:placeholder:text-zinc-400"
            />
            <kbd
              className={cn(
                keycap,
                'shrink-0 text-zinc-500 ring-zinc-900/10 dark:text-zinc-400 dark:ring-white/15'
              )}
            >
              esc
            </kbd>
          </div>
          <RenderResults />
          <div className="hidden items-center justify-center gap-5 border-t border-scene-moss/10 px-5 py-2.5 text-xs text-zinc-500 sm:flex dark:border-white/10 dark:text-zinc-400">
            <Hint keys={['↑', '↓']} label="move" />
            <Hint keys={['↵']} label="open" />
            <Hint keys={['esc']} label="close" />
          </div>
        </KBarAnimator>
      </KBarPositioner>
    </KBarPortal>
  );
}

function Hint({ keys, label }: { keys: string[]; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      {keys.map((key) => (
        <kbd
          key={key}
          className={cn(keycap, 'ring-zinc-900/10 dark:ring-white/15')}
        >
          {key}
        </kbd>
      ))}
      {label}
    </span>
  );
}

function RenderResults() {
  const { results, rootActionId } = useMatches();

  if (results.length === 0) {
    return (
      <p className="px-5 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Nothing by that name.
      </p>
    );
  }

  return (
    <div className="py-2">
      <KBarResults
        items={results}
        onRender={({ item, active }) =>
          typeof item === 'string' ? (
            <div
              key={item}
              className="px-5 pb-1.5 pt-2 text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              {item}
            </div>
          ) : (
            <ResultItem
              key={item.id}
              action={item}
              active={active}
              currentRootActionId={rootActionId!}
            />
          )
        }
      />
    </div>
  );
}

const ResultItem = React.forwardRef(
  (
    {
      action,
      active,
      currentRootActionId,
    }: {
      action: ActionImpl;
      active: boolean;
      currentRootActionId: ActionId;
    },
    ref: React.Ref<HTMLDivElement>
  ) => {
    const { playSound } = useSound();
    const wasActive = React.useRef(active);
    const ancestors = React.useMemo(() => {
      if (!currentRootActionId) return action.ancestors;
      const index = action.ancestors.findIndex(
        (ancestor) => ancestor.id === currentRootActionId
      );
      return action.ancestors.slice(index + 1);
    }, [action.ancestors, currentRootActionId]);

    React.useEffect(() => {
      if (active && !wasActive.current) playSound('tick');
      wasActive.current = active;
    }, [active, playSound]);

    return (
      // The outer padding is part of the measured row, so it spaces the pills.
      <div ref={ref} className="px-2 py-0.5">
        <div
          data-cuelume-hover="whisper"
          data-cuelume-press="press"
          data-cuelume-release="release"
          className={cn(
            'flex cursor-pointer items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2.5 transition-colors duration-150',
            active
              ? 'bg-marker text-marker-ink dark:bg-marker/20 dark:text-marker'
              : 'text-zinc-700 dark:text-zinc-300'
          )}
        >
          <div className="flex min-w-0 items-center gap-3 text-[15px] font-medium">
            <span className="grid shrink-0 place-items-center">
              {action.icon}
            </span>
            {ancestors.map((ancestor) => (
              <span key={ancestor.id} className="opacity-60">
                {ancestor.name} &rsaquo;
              </span>
            ))}
            <span className="truncate">{action.name}</span>
            {action.subtitle && (
              <span className="truncate text-xs font-normal opacity-60">
                {action.subtitle}
              </span>
            )}
          </div>
          {action.shortcut?.length ? (
            <div className="flex shrink-0 items-center gap-1">
              {action.shortcut.map((sc) => (
                <kbd
                  key={sc}
                  className={cn(
                    keycap,
                    active
                      ? 'ring-marker-ink/30 dark:ring-marker/40'
                      : 'text-zinc-500 ring-zinc-900/10 dark:text-zinc-400 dark:ring-white/15'
                  )}
                >
                  {sc}
                </kbd>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    );
  }
);
