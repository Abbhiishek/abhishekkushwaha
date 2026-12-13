'use client';

import {
  BuildInView,
  BuildReveal,
  INK,
  useBuild,
} from '@/components/ui/blueprint';
import { apps, gear, type Gear, type GearId } from '@/lib/tech';
import { cn } from '@/utils/cn';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  BUILD_ORDER,
  DeskForeground,
  DeskSurface,
  LAYOUT,
  NOTES,
  SCENE_H,
  SCENE_W,
} from './desk-art';
import { DeskScreen } from './DeskScreen';

/*
 * /tech's desk: the physical kit as one illustrated scene. Hover, focus or tap
 * an object for a handwritten note; the monitor's dock opens the daily apps.
 * On first view it draws itself as a blueprint, then fills in.
 */

type Key = GearId | `app:${number}`;

const GEAR = Object.fromEntries(gear.map((g) => [g.id, g])) as Record<
  GearId,
  Gear
>;

const isApp = (k: Key | null): k is `app:${number}` =>
  !!k && k.startsWith('app:');
const appIndex = (k: Key | null) => (isApp(k) ? Number(k.slice(4)) : null);

// Scene palette (light, then dusk). CSS variables read by every drawing.
const PALETTE = [
  '[--line:#3f3f46] dark:[--line:#a1a1aa]',
  '[--hair:#a1a1aa] dark:[--hair:#52525b]',
  '[--shadow:rgba(46,74,47,0.18)] dark:[--shadow:rgba(0,0,0,0.42)]',
  '[--desk:#ECE1CB] dark:[--desk:#3D352B]',
  '[--desk-back:#E2D4BA] dark:[--desk-back:#463D31]',
  '[--desk-face:#D6C4A2] dark:[--desk-face:#2D271F]',
  '[--desk-leg:#C2AF8C] dark:[--desk-leg:#241F19]',
  '[--grain:#E2D5BD] dark:[--grain:#443B30]',
  '[--mat:#C9DDB3] dark:[--mat:#2E4A2F]',
  '[--mat-stitch:#A3C188] dark:[--mat-stitch:#46663C]',
  '[--cable:#52525b] dark:[--cable:#18181b]',
  '[--silver:#E9E9EC] dark:[--silver:#9A9CA2]',
  '[--silver-2:#D4D4D8] dark:[--silver-2:#7B7E85]',
  '[--silver-3:#B1B1B8] dark:[--silver-3:#5E6167]',
  '[--graphite:#4A4D54] dark:[--graphite:#3A3D43]',
  '[--graphite-2:#383A40] dark:[--graphite-2:#2B2D32]',
  '[--graphite-3:#27282C] dark:[--graphite-3:#1D1E21]',
  '[--graphite-hi:#6B6F77] dark:[--graphite-hi:#5A5E66]',
  '[--bezel:#18181B] dark:[--bezel:#0C0C0E]',
  '[--bezel-hi:#2E2E33] dark:[--bezel-hi:#1F1F23]',
  '[--logo:#9CA3AF] dark:[--logo:#6B7280]',
  '[--lens:#23324A] dark:[--lens:#1A2436]',
  '[--mac-key:#3F3F46] dark:[--mac-key:#26262A]',
  '[--sky:#E8F0DA] dark:[--sky:#1E3026]',
  '[--sun:#FBF8EF] dark:[--sun:#E9E4C9]',
  '[--cloud:#FBF8EF] dark:[--cloud:#2C3F33]',
  '[--hill-1:#C3DBA9] dark:[--hill-1:#2F4B31]',
  '[--hill-2:#9EC086] dark:[--hill-2:#26402A]',
  '[--hill-3:#5E8350] dark:[--hill-3:#1B3020]',
  '[--window:#FFFFFF] dark:[--window:#18181B]',
  '[--window-bar:#F4F4F5] dark:[--window-bar:#27272A]',
  '[--code-a:#46663C] dark:[--code-a:#9DBF84]',
  '[--code-b:#5E6AD2] dark:[--code-b:#7C86E0]',
  '[--code-c:#D4D4D8] dark:[--code-c:#52525B]',
  '[--kc-case:#4B4E55] dark:[--kc-case:#34363C]',
  '[--kc-case-2:#36383D] dark:[--kc-case-2:#24262A]',
  '[--kc-key:#34363B] dark:[--kc-key:#2A2B30]',
  '[--kc-key-side:#232428] dark:[--kc-key-side:#1A1B1E]',
  '[--kc-mod:#8A8E96] dark:[--kc-mod:#4E5158]',
  '[--kc-mod-side:#6A6E76] dark:[--kc-mod-side:#3A3D43]',
  '[--kc-accent:#E8743B] dark:[--kc-accent:#B65A2D]',
  '[--kc-accent-side:#B95A2B] dark:[--kc-accent-side:#8A4422]',
  '[--au-case:#EFEBE2] dark:[--au-case:#7A776F]',
  '[--au-case-2:#D8D2C4] dark:[--au-case-2:#5C5953]',
  '[--au-key:#FBF8EF] dark:[--au-key:#93908A]',
  '[--au-key-side:#DDD8CB] dark:[--au-key-side:#6E6B65]',
  '[--au-mod:#BCD6A0] dark:[--au-mod:#5F7D50]',
  '[--au-mod-side:#9DBB82] dark:[--au-mod-side:#4A6440]',
  '[--au-accent:#46663C] dark:[--au-accent:#3A5532]',
  '[--au-accent-side:#344D2D] dark:[--au-accent-side:#2A3F24]',
  '[--mouse:#3A3C42] dark:[--mouse:#2E3035]',
  '[--mouse-hi:#5A5D65] dark:[--mouse-hi:#43464D]',
  '[--cam:#2B2B30] dark:[--cam:#232327]',
  '[--cam-2:#1C1C20] dark:[--cam-2:#161619]',
  '[--krio:#3F3F46] dark:[--krio:#2E2E33]',
  '[--krio-grille:#5B5B63] dark:[--krio-grille:#45454C]',
  '[--krio-dot:#2A2A2F] dark:[--krio-dot:#1E1E22]',
  '[--peg:#F1E9D8] dark:[--peg:#3C473E]',
  '[--peg-edge:#E0D5BD] dark:[--peg-edge:#2C352E]',
  '[--peg-hole:#C4B798] dark:[--peg-hole:#1F2621]',
  '[--tape:#FBF8EF] dark:[--tape:#E4DEC9]',
  '[--tape-ink:#2E4A2F] dark:[--tape-ink:#2E4A2F]',
  '[--octo:#3B4048] dark:[--octo:#353A42]',
  '[--octo-hi:#666D78] dark:[--octo-hi:#5A616C]',
  '[--octo-lo:#202328] dark:[--octo-lo:#17191C]',
  '[--face:#F6D2BA] dark:[--face:#DDB9A1]',
  '[--face-hi:#FFEBDD] dark:[--face-hi:#EFD2BE]',
  '[--face-lo:#DDA688] dark:[--face-lo:#B58870]',
].join(' ');

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

export function Desk() {
  return (
    <BuildInView pace={0.6} className="mx-auto w-full min-w-0 max-w-[960px]">
      <DeskScene />
    </BuildInView>
  );
}

function DeskScene() {
  const reduce = useReducedMotion() ?? false;
  const { play, pace } = useBuild();
  const sceneRef = useRef<HTMLDivElement>(null);

  // What shows: a mouse hover wins, then keyboard focus, then a click or tap.
  const [preview, setPreview] = useState<Key | null>(null);
  const [focused, setFocused] = useState<Key | null>(null);
  const [pinned, setPinned] = useState<Key | null>(null);
  const shown = preview ?? focused ?? pinned;

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (target?.closest?.('[data-desk-item]')) return;
      setPinned(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setPinned(null);
      setPreview(null);
      setFocused(null);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const toggle = (key: Key) => setPinned((p) => (p === key ? null : key));

  const shownGear = shown && !isApp(shown) ? GEAR[shown] : null;
  const shownApp = appIndex(shown);
  const live = shownGear
    ? `${shownGear.name}, ${shownGear.spec}. ${shownGear.why}`
    : shownApp !== null
      ? `${apps[shownApp].name}: ${apps[shownApp].use}`
      : '';

  return (
    <div className={PALETTE}>
      <div
        ref={sceneRef}
        data-sound-density="dense"
        className="relative aspect-[16/10] w-full select-none [&_svg_*]:[vector-effect:non-scaling-stroke]"
      >
        {/* soft monitor glow, dusk only */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-[31%] top-[5%] h-[46%] w-[38%] rounded-[40%] blur-3xl dark:bg-[#9DBF84]/15"
        />

        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          initial={reduce ? false : { opacity: 0 }}
          animate={play || reduce ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 0.3 * pace, duration: 0.5 * pace }}
        >
          <DeskSurface />
        </motion.div>

        {BUILD_ORDER.map((id, i) => {
          const L = LAYOUT[id];
          const Art = L.Art;
          const active = shown === id;
          return (
            <div
              key={id}
              className={cn(
                'pointer-events-none absolute',
                !reduce && 'transition-[transform,filter] duration-300 ease-out',
                active &&
                  'drop-shadow-[0_12px_12px_rgba(20,34,26,0.22)] dark:drop-shadow-[0_12px_14px_rgba(0,0,0,0.6)]',
                active && !reduce && '-translate-y-1.5'
              )}
              style={{
                left: pct(L.x, SCENE_W),
                top: pct(L.y, SCENE_H),
                width: pct(L.w, SCENE_W),
                zIndex: L.z,
              }}
            >
              <BuildReveal start={0.45 + i * 0.11} radius={6} className="w-full">
                <div
                  className="relative w-full"
                  style={{ aspectRatio: `${L.vw} / ${L.vh}` }}
                >
                  <button
                    type="button"
                    aria-label={GEAR[id].name}
                    aria-pressed={pinned === id}
                    data-desk-item
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') setPreview(id);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse')
                        setPreview((p) => (p === id ? null : p));
                    }}
                    onFocus={(e) => {
                      if (e.currentTarget.matches(':focus-visible'))
                        setFocused(id);
                    }}
                    onBlur={() => setFocused((f) => (f === id ? null : f))}
                    onClick={() => toggle(id)}
                    className="pointer-events-none absolute inset-0 block h-full w-full cursor-pointer rounded-md outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marker-ink dark:focus-visible:outline-marker [&_svg_*]:[pointer-events:visiblePainted]"
                  >
                    <Art ambient={!reduce} />
                  </button>
                  {id === 'monitor' && (
                    <DeskScreen
                      apps={apps}
                      open={shownApp}
                      onToggle={(index) => toggle(`app:${index}`)}
                      ambient={!reduce}
                      reduce={reduce}
                    />
                  )}
                </div>
              </BuildReveal>
            </div>
          );
        })}

        <DeskForeground />

        <DeskBlueprint />

        {!shown && (
          <motion.p
            aria-hidden
            className="pointer-events-none absolute left-[2%] top-[3%] z-40 hidden font-hand text-xl leading-none text-marker-ink sm:block dark:text-marker"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: play || reduce ? 1 : 0 }}
            transition={{ delay: reduce ? 0 : 2.2 * pace, duration: 0.4 }}
          >
            Hover anything on the desk
          </motion.p>
        )}

        {shownGear && (
          <FloatingNote
            key={shownGear.id}
            item={shownGear}
            sceneRef={sceneRef}
            reduce={reduce}
          />
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      <MobilePicker
        pinned={pinned}
        shown={shown}
        onPick={toggle}
        reduce={reduce}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// The handwritten note and its pen arrow (640 px and up)
// ---------------------------------------------------------------------------

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(Math.max(n, lo), Math.max(lo, hi));

/** A pen-drawn arrow from the note's nearest edge to the target. */
function arrowFrom(
  r: { left: number; top: number; right: number; bottom: number },
  tx: number,
  ty: number
) {
  const dxOut = tx < r.left ? r.left - tx : tx > r.right ? tx - r.right : 0;
  const dyOut = ty < r.top ? r.top - ty : ty > r.bottom ? ty - r.bottom : 0;
  if (!dxOut && !dyOut) return null;

  let sx: number;
  let sy: number;
  if (dyOut >= dxOut) {
    sy = ty > r.bottom ? r.bottom + 8 : r.top - 8;
    sx = clamp(tx, r.left + 28, r.right - 28);
  } else {
    sx = tx > r.right ? r.right + 8 : r.left - 8;
    sy = clamp(ty, r.top + 20, r.bottom - 20);
  }

  const len = Math.hypot(tx - sx, ty - sy);
  if (len < 18) return null;
  const ux = (tx - sx) / len;
  const uy = (ty - sy) / len;
  const ex = tx - ux * 6;
  const ey = ty - uy * 6;
  // Bend to one side, like a quick flick of the pen.
  const bend = Math.min(56, len * 0.24);
  const nx = -uy;
  const ny = ux;
  const c1x = sx + (ex - sx) * 0.25 + nx * bend;
  const c1y = sy + (ey - sy) * 0.25 + ny * bend;
  const c2x = sx + (ex - sx) * 0.72 + nx * bend * 0.45;
  const c2y = sy + (ey - sy) * 0.72 + ny * bend * 0.45;

  let hx = ex - c2x;
  let hy = ey - c2y;
  const hl = Math.hypot(hx, hy) || 1;
  hx /= hl;
  hy /= hl;
  const size = 10;
  const a = 0.5;
  const rot = (s: number) => [
    ex - size * (hx * Math.cos(s * a) - hy * Math.sin(s * a)),
    ey - size * (hx * Math.sin(s * a) + hy * Math.cos(s * a)),
  ];
  const [p1x, p1y] = rot(1);
  const [p2x, p2y] = rot(-1);
  const f = (n: number) => n.toFixed(1);

  return {
    line: `M${f(sx)} ${f(sy)} C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(ex)} ${f(ey)}`,
    head: `M${f(p1x)} ${f(p1y)} L${f(ex)} ${f(ey)} L${f(p2x)} ${f(p2y)}`,
  };
}

function FloatingNote({
  item,
  sceneRef,
  reduce,
}: {
  item: Gear;
  sceneRef: RefObject<HTMLDivElement | null>;
  reduce: boolean;
}) {
  const noteRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGPathElement>(null);

  // Place the note at its anchor, keep it inside the desk, and aim the arrow.
  useLayoutEffect(() => {
    const scene = sceneRef.current;
    const note = noteRef.current;
    if (!scene || !note) return;
    const cfg = NOTES[item.id];

    const place = () => {
      const W = scene.clientWidth;
      const H = scene.clientHeight;
      const nw = note.offsetWidth;
      const nh = note.offsetHeight;
      if (!nw) return; // hidden below 640 px
      const ax = (cfg.at[0] / SCENE_W) * W;
      const ay = (cfg.at[1] / SCENE_H) * H;
      const left = clamp(cfg.corner === 'tl' ? ax : ax - nw, 8, W - nw - 8);
      const top = clamp(ay, 8, H - nh - 8);
      note.style.left = `${left}px`;
      note.style.top = `${top}px`;
      note.style.visibility = 'visible';

      const arrow = arrowFrom(
        { left, top, right: left + nw, bottom: top + nh },
        (cfg.target[0] / SCENE_W) * W,
        (cfg.target[1] / SCENE_H) * H
      );
      lineRef.current?.setAttribute('d', arrow?.line ?? '');
      headRef.current?.setAttribute('d', arrow?.head ?? '');
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(scene);
    return () => observer.disconnect();
  }, [item.id, sceneRef]);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-40 hidden sm:block"
    >
      <svg
        className="absolute inset-0 h-full w-full overflow-visible text-marker-ink dark:text-marker"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          ref={lineRef}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: 0.08 }}
        />
        <motion.path
          ref={headRef}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.12, delay: 0.5 }}
        />
      </svg>
      <motion.div
        ref={noteRef}
        className="invisible absolute left-0 top-0 w-[30%] min-w-[200px] max-w-[300px]"
        initial={reduce ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <NoteCard item={item} />
      </motion.div>
    </div>
  );
}

function NoteCard({ item }: { item: Gear }) {
  return (
    <div className="relative rounded-xl bg-scene-cloud/95 px-4 pb-3 pt-3.5 text-left shadow-[0_12px_30px_-12px_rgba(20,34,26,0.35)] ring-1 ring-zinc-900/10 dark:bg-scene-dusk/95 dark:ring-white/10">
      <span
        aria-hidden
        className="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-3 rounded-[2px] bg-marker-badge/70 dark:bg-marker-ink/60"
      />
      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {item.name}
      </p>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">{item.spec}</p>
      <p className="mt-1.5 font-hand text-[19px] leading-[1.15] text-marker-ink dark:text-marker">
        {item.why}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Below 640 px: chips to pick an object, and the note under the desk
// ---------------------------------------------------------------------------

function MobilePicker({
  pinned,
  shown,
  onPick,
  reduce,
}: {
  pinned: Key | null;
  shown: Key | null;
  onPick: (key: Key) => void;
  reduce: boolean;
}) {
  const shownApp = appIndex(shown);
  const app = shownApp !== null ? apps[shownApp] : null;
  const item = shown && !isApp(shown) ? GEAR[shown] : null;

  const chip = (pressed: boolean) =>
    cn(
      'inline-flex min-h-9 [@media(pointer:coarse)]:min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium ring-1 transition-colors',
      pressed
        ? 'bg-marker text-marker-ink ring-marker-badge dark:bg-marker-ink/40 dark:text-marker dark:ring-marker-ink'
        : 'bg-white/70 text-zinc-700 ring-zinc-900/10 dark:bg-white/5 dark:text-zinc-300 dark:ring-white/10'
    );

  return (
    <div className="mt-4 w-full min-w-0 sm:hidden" data-desk-item>
      <div className="w-full overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max gap-2 px-0.5 py-0.5">
          {gear.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={pinned === g.id}
              onClick={() => onPick(g.id)}
              className={chip(pinned === g.id)}
            >
              {g.name}
            </button>
          ))}
          <span
            aria-hidden
            className="mx-1 w-px self-stretch bg-zinc-300 dark:bg-zinc-700"
          />
          {apps.map((a, i) => {
            const Icon = a.icon;
            const key: Key = `app:${i}`;
            return (
              <button
                key={a.name}
                type="button"
                aria-pressed={pinned === key}
                onClick={() => onPick(key)}
                className={chip(pinned === key)}
              >
                <span
                  aria-hidden
                  className="grid h-4 w-4 place-items-center rounded-[4px]"
                  style={{ backgroundColor: a.bg, color: a.fg ?? '#fff' }}
                >
                  <Icon className="h-2.5 w-2.5" />
                </span>
                {a.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2 min-h-[128px]">
        {item ? (
          <motion.div
            key={item.id}
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <NoteCard item={item} />
          </motion.div>
        ) : app ? (
          <motion.div
            key={app.name}
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl bg-scene-cloud/95 px-4 py-3 text-left ring-1 ring-zinc-900/10 dark:bg-scene-dusk/95 dark:ring-white/10"
          >
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {app.name}
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{app.use}</p>
            <a
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-marker-ink underline decoration-marker-badge underline-offset-2 dark:text-marker dark:decoration-marker-ink"
            >
              Visit {app.name}
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>
          </motion.div>
        ) : (
          <p className="pt-1 text-center font-hand text-xl text-marker-ink dark:text-marker">
            Tap anything on the desk, or pick from the list.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Construction lines for the build-in
// ---------------------------------------------------------------------------

function DeskBlueprint() {
  const reduce = useReducedMotion();
  const { play, pace, quiet } = useBuild();
  if (reduce || quiet || !play) return null;
  const t = (s: number) => s * pace;

  const lines: { d: string; dashed?: boolean }[] = [
    { d: 'M0 600 H1600', dashed: true },
    { d: 'M800 16 V996', dashed: true },
    { d: 'M30 880 L227 420', dashed: true },
    { d: 'M1570 880 L1373 420', dashed: true },
    { d: 'M150 600 L1450 600 L1570 880 L30 880 Z' },
    { d: 'M30 880 V915 H1570 V880' },
    { d: 'M30 950 H700 M900 950 H1570' },
    { d: 'M30 938 V962 M1570 938 V962' },
    { d: 'M786 280 H814 M800 266 V294' },
    { d: 'M816 777 H844 M830 763 V791' },
  ];

  return (
    <motion.svg
      aria-hidden
      viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
      className={cn(
        'pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible',
        INK
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: t(4), times: [0, 0.04, 0.72, 1] }}
    >
      {lines.map((line, i) => (
        <motion.path
          key={line.d}
          d={line.d}
          strokeDasharray={line.dashed ? '6 6' : undefined}
          // Dashed guides fade in (pathLength would overwrite the dashes).
          initial={line.dashed ? { opacity: 0 } : { pathLength: 0 }}
          animate={line.dashed ? { opacity: 1 } : { pathLength: 1 }}
          transition={{ delay: t(i * 0.06), duration: t(0.7), ease: 'easeOut' }}
        />
      ))}
      <motion.text
        x={800}
        y={956}
        textAnchor="middle"
        fontSize={18}
        stroke="none"
        fill="currentColor"
        className="font-mono"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: t(0.6), duration: t(0.3) }}
      >
        desk · 160 cm
      </motion.text>
    </motion.svg>
  );
}
