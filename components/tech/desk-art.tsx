'use client';

import type { GearId } from '@/lib/tech';
import { motion } from 'framer-motion';
import { useId, type ComponentType, type ReactNode } from 'react';

/*
 * The desk, drawn in code. Every object is its own small SVG with a local
 * viewBox; the scene places them on a 1600 × 1000 grid (16:10) in percentages,
 * so the whole desk scales as one picture. Colours come from CSS variables set
 * on the scene root (light and dusk), so dark mode is a palette swap. Depth
 * is gradients only (shared defs in DeskSurface): no filters, no images.
 */

export const SCENE_W = 1600;
export const SCENE_H = 1000;

export interface ArtProps {
  /** Ambient life: blinking LEDs. Off under reduced motion. */
  ambient: boolean;
}

const v = (name: string) => `var(--${name})`;

/** Thin outline shared by every object. */
const o = {
  stroke: 'var(--line)',
  strokeWidth: 1.1,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

/** Strokes that must scale with the drawing (key rows, grilles). */
const scaled = { vectorEffect: 'none' as const };

/** A soft contact shadow: a radial fade, so it needs no blur filter. */
function Shadow({
  cx,
  cy,
  rx,
  ry,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}) {
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx * 1.2}
      ry={ry * 1.5}
      fill="url(#dk-shadow)"
      style={{ pointerEvents: 'none' }}
    />
  );
}

/** A round bar drawn as a line: an outline stroke under a fill stroke. */
function Bar({
  d,
  width,
  fill,
}: {
  d: string;
  width: number;
  fill: string;
}) {
  return (
    <>
      <path d={d} fill="none" stroke="var(--line)" strokeWidth={width + 2.2} strokeLinecap="round" style={scaled} />
      <path d={d} fill="none" stroke={fill} strokeWidth={width} strokeLinecap="round" style={scaled} />
    </>
  );
}

function Blink({
  cx,
  cy,
  r,
  fill,
  ambient,
  period = 2.4,
}: {
  cx: number;
  cy: number;
  r: number;
  fill: string;
  ambient: boolean;
  period?: number;
}) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={r}
      fill={fill}
      animate={ambient ? { opacity: [1, 0.25, 1] } : undefined}
      transition={
        ambient
          ? { duration: period, repeat: Infinity, ease: 'easeInOut' }
          : undefined
      }
    />
  );
}

// ---------------------------------------------------------------------------
// Desk surface, pegboard and laptop stand base (background, not interactive)
// ---------------------------------------------------------------------------

const stop = (name: string, opacity = 1) => ({
  stopColor: `var(--${name})`,
  stopOpacity: opacity,
});

export function DeskSurface() {
  return (
    <svg
      viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
      className="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden
    >
      {/* gradients shared by every drawing in the scene */}
      <defs>
        <radialGradient id="dk-shadow">
          <stop offset={0} style={stop('shadow')} />
          <stop offset={0.55} style={stop('shadow', 0.7)} />
          <stop offset={1} style={stop('shadow', 0)} />
        </radialGradient>
        <radialGradient id="dk-glow">
          <stop offset={0} style={stop('sun', 0.3)} />
          <stop offset={1} style={stop('sun', 0)} />
        </radialGradient>
        <linearGradient id="dk-metal" x1={0} y1={0} x2={1} y2={0}>
          <stop offset={0} style={stop('graphite-hi')} />
          <stop offset={0.4} style={stop('graphite')} />
          <stop offset={1} style={stop('graphite-3')} />
        </linearGradient>
        <linearGradient id="dk-metal-v" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} style={stop('graphite-hi')} />
          <stop offset={0.45} style={stop('graphite')} />
          <stop offset={1} style={stop('graphite-3')} />
        </linearGradient>
        <linearGradient id="dk-silver" x1={0} y1={0} x2={1} y2={1}>
          <stop offset={0} style={stop('silver')} />
          <stop offset={1} style={stop('silver-3')} />
        </linearGradient>
        <linearGradient id="dk-dark" x1={0} y1={0} x2={1} y2={1}>
          <stop offset={0} style={stop('graphite')} />
          <stop offset={1} style={stop('graphite-3')} />
        </linearGradient>
        <linearGradient id="dk-top" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} style={stop('desk-back')} />
          <stop offset={0.5} style={stop('desk')} />
          <stop offset={1} style={stop('desk')} />
        </linearGradient>
        <linearGradient id="dk-peg" x1={0} y1={0} x2={1} y2={1}>
          <stop offset={0} style={stop('peg')} />
          <stop offset={1} style={stop('peg-edge')} />
        </linearGradient>
        <pattern id="dk-holes" width={26} height={26} patternUnits="userSpaceOnUse">
          <circle cx={13} cy={13} r={3.1} fill={v('peg-hole')} />
        </pattern>
      </defs>

      {/* pegboard, clamped to the back of the desk */}
      <rect x={1226} y={505} width={10} height={100} fill="url(#dk-metal)" {...o} />
      <rect x={1416} y={505} width={10} height={100} fill="url(#dk-metal)" {...o} />
      <rect x={1217} y={597} width={28} height={10} rx={3} fill={v('graphite-2')} {...o} />
      <rect x={1407} y={597} width={28} height={10} rx={3} fill={v('graphite-2')} {...o} />
      <path d="M1540 100 L1551 108 L1551 522 L1540 515 Z" fill={v('peg-hole')} {...o} />
      <rect x={1165} y={90} width={375} height={425} rx={12} fill="url(#dk-peg)" {...o} />
      <rect x={1181} y={106} width={343} height={393} fill="url(#dk-holes)" />
      {/* a spare cable, coiled on a hook */}
      <g fill="none" stroke={v('cable')} strokeLinecap="round">
        <circle cx={1478} cy={356} r={24} strokeWidth={3} style={scaled} />
        <circle cx={1478} cy={356} r={18} strokeWidth={3} style={scaled} />
        <path d="M1494 374 C1500 392 1492 404 1498 418" strokeWidth={3} style={scaled} />
      </g>
      <rect x={1473} y={324} width={10} height={14} rx={2} fill={v('silver-3')} {...o} />

      <ellipse cx={800} cy={988} rx={760} ry={16} fill="url(#dk-shadow)" />
      {/* legs */}
      <path d="M94 915 H126 L122 986 H98 Z" fill={v('desk-leg')} {...o} />
      <path d="M1474 915 H1506 L1502 986 H1478 Z" fill={v('desk-leg')} {...o} />
      {/* top */}
      <path d="M150 600 L1450 600 L1570 880 L30 880 Z" fill="url(#dk-top)" {...o} />
      <path d="M150 600 L1450 600 L1458 619 L142 619 Z" fill={v('desk-back')} />
      {/* grain */}
      <g stroke={v('grain')} strokeWidth={1.2} fill="none">
        <path d="M230 660 C520 650 760 668 1060 656 S1330 650 1400 655" />
        <path d="M130 760 C420 748 700 770 1000 754 S1350 762 1480 750" />
        <path d="M90 836 C380 828 640 846 980 832 S1340 840 1520 830" />
      </g>
      {/* the screen's light, falling on the desk */}
      <ellipse cx={800} cy={668} rx={360} ry={56} fill="url(#dk-glow)" />
      {/* front lip + face */}
      <path d="M34 872 L1566 872 L1570 880 L30 880 Z" fill={v('desk-back')} />
      <path d="M30 880 H1570 V912 Q1570 915 1567 915 H33 Q30 915 30 912 Z" fill={v('desk-face')} {...o} />
      {/* felt mat under the keyboard and mouse */}
      <path d="M545 700 L1175 700 L1196 866 L524 866 Z" fill={v('mat')} {...o} strokeOpacity={0.5} />
      <path
        d="M553 707 L1168 707 L1187 859 L533 859 Z"
        fill="none"
        stroke={v('mat-stitch')}
        strokeWidth={1}
        strokeDasharray="5 4"
      />
      {/* laptops to the BenQ, USB-C */}
      <path
        d="M1190 664 C1120 676 1010 668 930 648"
        fill="none"
        stroke={v('cable')}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* vertical laptop stand: the base the two laptops slot into */}
      <ellipse cx={1292} cy={680} rx={150} ry={12} fill="url(#dk-shadow)" />
      <path d="M1188 620 L1396 620 L1414 652 L1170 652 Z" fill={v('silver-2')} {...o} />
    </svg>
  );
}

/** The stand's front lip and cheeks, drawn over the laptops' bottom edges. */
export function DeskForeground() {
  return (
    <svg
      viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      style={{ zIndex: 9 }}
      aria-hidden
    >
      <rect x={1288} y={624} width={20} height={28} rx={5} fill="url(#dk-silver)" {...o} />
      <rect x={1365} y={624} width={20} height={28} rx={5} fill="url(#dk-silver)" {...o} />
      <path
        d="M1170 644 H1414 V672 Q1414 678 1408 678 H1176 Q1170 678 1170 672 Z"
        fill="url(#dk-silver)"
        {...o}
      />
      <path d="M1176 648 H1408" stroke="#fff" strokeOpacity={0.5} strokeWidth={1} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// BenQ 27" monitor (660 × 565). The screen itself is HTML, laid over it.
// ---------------------------------------------------------------------------

/** Screen rectangle inside the monitor's viewBox. */
export const SCREEN = { x: 10, y: 10, w: 640, h: 360 };

function MonitorArt() {
  return (
    <svg viewBox="0 0 660 565" className="block h-full w-full overflow-visible">
      <Shadow cx={330} cy={553} rx={150} ry={10} />
      {/* stand */}
      <path d="M302 360 H358 L362 540 H298 Z" fill="url(#dk-metal)" {...o} />
      <path d="M306 392 H313 L315 538 H302 Z" fill={v('graphite-hi')} opacity={0.5} />
      <path
        d="M196 548 Q196 535 214 534 H446 Q464 535 464 548 Q464 557 446 557 H214 Q196 557 196 548 Z"
        fill={v('graphite-2')}
        {...o}
      />
      <path d="M214 534 H446 Q458 535 462 542 H198 Q202 535 214 534 Z" fill={v('graphite')} />
      {/* panel */}
      <rect x={0.5} y={0.5} width={659} height={391} rx={9} fill={v('bezel')} {...o} />
      <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx={2} fill={v('sky')} />
      <path d="M10 372.5 H650" stroke={v('bezel-hi')} strokeWidth={1} />
      <text
        x={330}
        y={385.5}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        letterSpacing={0.6}
        fill={v('logo')}
      >
        BenQ
      </text>
      <circle cx={636} cy={382} r={1.8} fill="#E4E4E7" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Lenovo webcam, clipped on the monitor (120 × 62)
// ---------------------------------------------------------------------------

function WebcamArt({ ambient }: ArtProps) {
  return (
    <svg viewBox="0 0 120 62" className="block h-full w-full overflow-visible">
      <path d="M50 36 H70 V50 Q70 53 67 53 H53 Q50 53 50 50 Z" fill={v('graphite-2')} {...o} />
      <rect x={4} y={4} width={112} height={34} rx={17} fill={v('graphite')} {...o} />
      <rect x={10} y={7} width={100} height={10} rx={5} fill={v('graphite-hi')} opacity={0.35} />
      <circle cx={60} cy={21} r={11.5} fill={v('bezel')} {...o} />
      <circle cx={60} cy={21} r={6.5} fill={v('lens')} />
      <circle cx={57.5} cy={18.5} r={2} fill="#fff" opacity={0.7} />
      <circle cx={22} cy={21} r={1.6} fill={v('bezel')} />
      <circle cx={98} cy={21} r={1.6} fill={v('bezel')} />
      <Blink cx={80} cy={21} r={1.7} fill="#4ADE80" ambient={ambient} period={3.2} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Laptops, closed and standing in the vertical stand (170 × 240 each).
// Seen from the desk's centre: the lid faces left, the front edge faces us.
// ---------------------------------------------------------------------------

const SLAB_TOP = 'M14 40 L120 12 L136 12 L30 40 Z';
const SLAB_FACE = 'M14 40 L120 12 L120 206 L14 186 Z';

function MacbookArt() {
  return (
    <svg viewBox="0 0 170 240" className="block h-full w-full overflow-visible">
      <path d={SLAB_TOP} fill={v('silver-2')} {...o} />
      <path d={SLAB_FACE} fill="url(#dk-silver)" {...o} />
      <path d="M22 46 L58 36.5 L58 190 L22 183 Z" fill="#fff" opacity={0.22} />
      <rect x={120} y={12} width={16} height={194} rx={2.5} fill={v('silver-3')} {...o} />
      <path d="M128 15 V203" stroke={v('hair')} strokeWidth={1} />
      <rect x={125} y={96} width={6} height={26} rx={3} fill={v('silver-2')} />
    </svg>
  );
}

function LegionArt({ ambient }: ArtProps) {
  return (
    <svg viewBox="0 0 170 240" className="block h-full w-full overflow-visible">
      <path d={SLAB_TOP} fill={v('graphite-2')} {...o} />
      <path d={SLAB_FACE} fill="url(#dk-dark)" {...o} />
      <text
        transform="translate(101 150) rotate(-90)"
        fontSize={15}
        fontWeight={700}
        letterSpacing={4}
        fill={v('graphite-hi')}
      >
        LEGION
      </text>
      <rect x={120} y={12} width={16} height={194} rx={2.5} fill={v('graphite-2')} {...o} />
      <path d="M128 15 V203" stroke={v('graphite-3')} strokeWidth={1} />
      <Blink cx={128} cy={186} r={1.6} fill="#E4E4E7" ambient={ambient} period={4} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Keyboards (75% layout, drawn key by key)
// ---------------------------------------------------------------------------

const ROWS_75: number[][] = [
  Array(16).fill(1),
  [...Array(13).fill(1), 2, 1],
  [1.5, ...Array(12).fill(1), 1.5, 1],
  [1.75, ...Array(11).fill(1), 2.25, 1],
  [2.25, ...Array(10).fill(1), 1.75, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function keyKind(r: number, c: number, wu: number, len: number) {
  if ((r === 0 && c === 0) || (r === 3 && wu === 2.25)) return 'accent';
  if (wu !== 1 && wu !== 6.25) return 'mod';
  if (r < 5 && c === len - 1) return 'mod';
  if (r === 4 && c === len - 2) return 'mod';
  if (r === 5 && c >= len - 3) return 'mod';
  return 'key';
}

function Keyboard({
  x = 0,
  y = 0,
  w,
  h,
  p,
  knob = false,
  flat = false,
}: {
  x?: number;
  y?: number;
  w: number;
  h: number;
  /** CSS variable prefix for this board's colours. */
  p: 'kc' | 'au';
  knob?: boolean;
  /** Seen square-on (hung on the wall) instead of lying on the desk. */
  flat?: boolean;
}) {
  const face = flat ? 0 : h * 0.1;
  const topH = h - face;
  const inset = flat ? 0 : w * 0.03;
  const side = w * 0.022;
  const bx0 = x + inset + side;
  const bx1 = x + w - inset - side;
  const fx0 = x + side;
  const fx1 = x + w - side;
  const areaTop = y + topH * 0.07;
  const areaBot = y + topH * 0.94;
  const rh = (areaBot - areaTop) / ROWS_75.length;

  const keys: ReactNode[] = [];
  ROWS_75.forEach((row, r) => {
    const t = (r + 0.5) / ROWS_75.length;
    const left = lerp(bx0, fx0, t);
    const right = lerp(bx1, fx1, t);
    const unit = (right - left) / 16;
    const gap = unit * 0.1;
    const ky = areaTop + r * rh + gap / 2;
    const kh = rh - gap;
    const lip = Math.max(1.4, kh * 0.2);
    let acc = 0;
    row.forEach((wu, c) => {
      const kx = left + acc * unit + gap / 2;
      const kw = wu * unit - gap;
      acc += wu;
      if (knob && r === 0 && c === row.length - 1) {
        const cr = Math.min(kw, kh) * 0.55;
        keys.push(
          <g key={`${r}-${c}`}>
            <circle cx={kx + kw / 2} cy={ky + kh / 2} r={cr} fill={v('silver-3')} {...o} />
            <path
              d={`M${kx + kw / 2} ${ky + kh / 2 - cr * 0.8} V${ky + kh / 2 - cr * 0.3}`}
              stroke={v('graphite')}
              strokeWidth={1}
            />
          </g>
        );
        return;
      }
      const kind = keyKind(r, c, wu, row.length);
      const top = kind === 'accent' ? `${p}-accent` : kind === 'mod' ? `${p}-mod` : `${p}-key`;
      keys.push(
        <g key={`${r}-${c}`}>
          <rect x={kx} y={ky} width={kw} height={kh} rx={1.8} fill={v(`${top}-side`)} />
          <rect x={kx + 0.6} y={ky} width={kw - 1.2} height={kh - lip} rx={1.6} fill={v(top)} />
        </g>
      );
    });
  });

  return (
    <g>
      {flat ? (
        <rect x={x} y={y} width={w} height={h} rx={7} fill={v(`${p}-case`)} {...o} />
      ) : (
        <>
          <path
            d={`M${x + inset} ${y} L${x + w - inset} ${y} L${x + w} ${y + topH} L${x} ${y + topH} Z`}
            fill={v(`${p}-case`)}
            {...o}
          />
          <path
            d={`M${x} ${y + topH} H${x + w} V${y + h - 3} Q${x + w} ${y + h} ${x + w - 3} ${y + h} H${x + 3} Q${x} ${y + h} ${x} ${y + h - 3} Z`}
            fill={v(`${p}-case-2`)}
            {...o}
          />
        </>
      )}
      {keys}
    </g>
  );
}

/** Aula F75: the board on the desk, centred on the mat (460 × 132). */
function AulaArt() {
  return (
    <svg viewBox="0 0 460 132" className="block h-full w-full overflow-visible">
      <Shadow cx={230} cy={124} rx={236} ry={8} />
      <Keyboard w={460} h={124} p="au" knob />
    </svg>
  );
}

/** Keychron K2: hung on the pegboard, with its name on a strip of tape (460 × 206). */
function KeychronArt() {
  return (
    <svg viewBox="0 0 460 206" className="block h-full w-full overflow-visible">
      <rect x={6} y={8} width={452} height={148} rx={8} fill="var(--shadow)" style={{ pointerEvents: 'none' }} />
      <Keyboard w={460} h={148} p="kc" flat />
      {/* the two pegs it rests on */}
      <rect x={84} y={144} width={14} height={16} rx={3} fill={v('silver-3')} {...o} />
      <rect x={362} y={144} width={14} height={16} rx={3} fill={v('silver-3')} {...o} />
      <g transform="rotate(-2 230 186)">
        <rect x={116} y={168} width={228} height={36} rx={2} fill={v('tape')} {...o} strokeOpacity={0.35} />
        <text
          x={230}
          y={194}
          textAnchor="middle"
          fontSize={27}
          className="font-hand"
          fill={v('tape-ink')}
        >
          Keychron K2 v2
        </text>
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Portronics wireless mouse (80 × 110)
// ---------------------------------------------------------------------------

function MouseArt() {
  return (
    <svg viewBox="0 0 80 110" className="block h-full w-full overflow-visible">
      <Shadow cx={40} cy={103} rx={34} ry={6} />
      <path
        d="M40 6 C62 6 72 30 72 58 C72 88 60 104 40 104 C20 104 8 88 8 58 C8 30 18 6 40 6 Z"
        fill={v('mouse')}
        {...o}
      />
      <path d="M17 30 C20 16 28 10 36 9 C26 18 20 36 20 58 C20 72 22 84 26 92 C16 84 13 66 14 52 Z" fill={v('mouse-hi')} opacity={0.6} />
      <path d="M40 7 V42" stroke={v('graphite-3')} strokeWidth={1} />
      <path d="M10 44 Q40 51 70 44" stroke={v('graphite-3')} strokeWidth={1} fill="none" />
      <rect x={36.5} y={15} width={7} height={15} rx={3.5} fill={v('bezel')} {...o} />
      <path d="M38 19 H42 M38 22.5 H42 M38 26 H42" stroke={v('graphite-hi')} strokeWidth={0.8} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Sony ZV-E10 II on a single-arm stand, clamped to the back of the desk so the
// camera hangs beside the monitor (300 × 510)
// ---------------------------------------------------------------------------

function CameraArt({ ambient }: ArtProps) {
  return (
    <svg viewBox="0 0 300 510" className="block h-full w-full overflow-visible">
      <Shadow cx={250} cy={502} rx={36} ry={6} />
      {/* desk clamp and pole */}
      <rect x={245} y={200} width={10} height={280} fill="url(#dk-metal)" {...o} />
      <rect x={234} y={474} width={32} height={24} rx={4} fill={v('graphite-2')} {...o} />
      <rect x={238} y={478} width={24} height={4} rx={2} fill={v('graphite-hi')} opacity={0.5} />
      {/* the arm, and the collar that sets its height */}
      <rect x={100} y={201} width={150} height={10} rx={5} fill="url(#dk-metal-v)" {...o} />
      <rect x={239} y={192} width={22} height={28} rx={4} fill={v('graphite-2')} {...o} />
      <circle cx={269} cy={206} r={6} fill={v('graphite')} {...o} />
      {/* ball head */}
      <rect x={104} y={186} width={12} height={16} fill={v('graphite-3')} {...o} />
      <circle cx={110} cy={190} r={10.5} fill={v('graphite-2')} {...o} />
      <circle cx={107} cy={187} r={3.2} fill="#fff" opacity={0.1} />
      <g transform="translate(6 42) scale(0.8)">
      <rect x={104} y={165} width={52} height={7} rx={2} fill={v('graphite-2')} {...o} />
      {/* body */}
      <rect x={26} y={70} width={190} height={96} rx={9} fill={v('cam')} {...o} />
      <path d="M35 71.5 H207 Q213 71.5 214 77 H27 Q28 71.5 35 71.5 Z" fill={v('graphite-hi')} opacity={0.5} />
      {/* top mic grille and hot shoe */}
      <rect x={64} y={62} width={36} height={9} rx={3} fill={v('graphite-2')} {...o} />
      <path
        d="M68 66.5 H96"
        stroke={v('silver-3')}
        strokeWidth={1.4}
        strokeDasharray="1.2 2.2"
        style={scaled}
      />
      <rect x={118} y={63} width={36} height={7} rx={1} fill={v('silver-3')} {...o} />
      {/* grip */}
      <rect x={16} y={66} width={54} height={102} rx={14} fill={v('cam-2')} {...o} />
      <rect x={22} y={76} width={6} height={82} rx={3} fill="#fff" opacity={0.06} />
      <text x={76} y={85} fontSize={8} fontWeight={700} letterSpacing={1} fill={v('silver-2')}>
        SONY
      </text>
      {/* lens */}
      <circle cx={138} cy={120} r={47} fill={v('silver-3')} {...o} />
      <circle cx={138} cy={120} r={43} fill={v('cam-2')} {...o} />
      <circle
        cx={138}
        cy={120}
        r={38}
        fill="none"
        stroke={v('graphite-hi')}
        strokeWidth={3}
        strokeDasharray="1.4 2"
        opacity={0.7}
        style={scaled}
      />
      <circle cx={138} cy={120} r={31} fill={v('bezel')} />
      <circle cx={138} cy={120} r={21} fill={v('lens')} />
      <circle cx={138} cy={120} r={13} fill="none" stroke="#fff" strokeOpacity={0.14} />
      <circle cx={130} cy={112} r={5} fill="#fff" opacity={0.55} />
      <circle cx={146} cy={129} r={2.2} fill="#fff" opacity={0.3} />
      {/* front tally lamp: on while recording */}
      <Blink cx={204} cy={83} r={3} fill="#EF4444" ambient={ambient} period={1.8} />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// DJI Mic Mini: receiver on the camera's hot shoe, transmitter clipped on (60 × 60)
// ---------------------------------------------------------------------------

function DjiArt({ ambient }: ArtProps) {
  return (
    <svg viewBox="0 0 60 60" className="block h-full w-full overflow-visible">
      <rect x={22} y={48} width={16} height={10} rx={1} fill={v('silver-3')} {...o} />
      <rect x={10} y={20} width={34} height={30} rx={7} fill={v('cam-2')} {...o} />
      <rect x={15} y={26} width={15} height={6} rx={3} fill={v('bezel')} />
      <Blink cx={19} cy={29} r={1.6} fill="#4ADE80" ambient={ambient} period={2.8} />
      <path d="M44 30 V42" stroke={v('silver-3')} strokeWidth={2} />
      <rect x={34} y={4} width={20} height={30} rx={10} fill={v('graphite')} {...o} />
      <g stroke={v('silver-2')} strokeWidth={1.3} strokeDasharray="1.2 2">
        <path d="M39 11 H50" style={scaled} />
        <path d="M39 14.5 H50" style={scaled} />
        <path d="M39 18 H50" style={scaled} />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Krio USB mic, hung from a boom arm clamped to the desk's left edge (320 × 520)
// ---------------------------------------------------------------------------

function KrioArt({ ambient }: ArtProps) {
  return (
    <svg viewBox="0 0 320 520" className="block h-full w-full overflow-visible">
      <Shadow cx={54} cy={480} rx={34} ry={6} />
      {/* C-clamp on the desk edge */}
      <rect x={42} y={470} width={16} height={24} fill={v('graphite-3')} {...o} />
      <circle cx={50} cy={499} r={7} fill={v('graphite')} {...o} />
      <rect x={32} y={440} width={36} height={32} rx={5} fill={v('graphite-2')} {...o} />
      <rect x={37} y={445} width={26} height={4} rx={2} fill={v('graphite-hi')} opacity={0.5} />
      {/* lower arm, elbow, upper arm */}
      <Bar d="M50 440 L84 112" width={10} fill="var(--graphite)" />
      <path d="M66 388 L88 176" fill="none" stroke={v('silver-3')} strokeWidth={3.2} strokeDasharray="2.6 2.6" style={scaled} />
      <Bar d="M84 112 L250 150" width={9} fill="var(--graphite)" />
      <path d="M112 106 L200 126" fill="none" stroke={v('silver-3')} strokeWidth={3.2} strokeDasharray="2.6 2.6" style={scaled} />
      <circle cx={50} cy={438} r={9} fill={v('graphite-2')} {...o} />
      <circle cx={84} cy={112} r={10} fill={v('graphite-2')} {...o} />
      <circle cx={84} cy={112} r={3.4} fill={v('silver-3')} />
      {/* swivel, then the mic hanging grille-down */}
      <rect x={245} y={150} width={10} height={22} fill={v('silver-3')} {...o} />
      <circle cx={250} cy={150} r={8} fill={v('graphite-2')} {...o} />
      <g transform="translate(185 326) scale(1 -1)">
      {/* yoke */}
      <path
        d="M27 96 V140 Q27 158 65 158 Q103 158 103 140 V96"
        fill="none"
        stroke={v('graphite-2')}
        strokeWidth={6}
        strokeLinecap="round"
        style={scaled}
      />
      {/* body */}
      <rect x={37} y={84} width={56} height={66} rx={6} fill={v('krio')} {...o} />
      <circle cx={65} cy={130} r={6} fill={v('bezel')} {...o} />
      <Blink cx={65} cy={110} r={2} fill="#60A5FA" ambient={ambient} period={3.6} />
      {/* grille head */}
      <rect x={35} y={8} width={60} height={80} rx={30} fill={v('krio-grille')} {...o} />
      <g stroke={v('krio-dot')} strokeWidth={1.6} strokeDasharray="1.5 2.6" strokeLinecap="round">
        {[18, 25, 32, 39, 46, 53, 60, 67, 74].map((yy) => {
          const half = yy < 38 ? Math.sqrt(Math.max(0, 30 ** 2 - (38 - yy) ** 2)) - 5 : 24;
          return <path key={yy} d={`M${65 - half} ${yy} H${65 + half}`} style={scaled} />;
        })}
      </g>
      <rect x={34} y={82} width={62} height={8} rx={2} fill={v('silver-3')} {...o} />
      <circle cx={27} cy={118} r={5} fill={v('graphite')} {...o} />
      <circle cx={103} cy={118} r={5} fill={v('graphite')} {...o} />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Octocat plush, sitting under the monitor (150 × 160). Soft and rounded:
// the volume is three gradients and the fabric is one tiled pattern, so it
// costs no filters and nothing repaints.
// ---------------------------------------------------------------------------

const HEAD =
  'M24 30 L30 10 Q32 6 36 9 L56 22 Q75 17 94 22 L114 9 Q118 6 120 10 L126 30 Q134 46 132 64 Q130 104 75 106 Q20 104 18 64 Q16 46 24 30 Z';
const FACE =
  'M33 66 Q33 44 55 46 Q75 50 95 46 Q117 44 117 66 Q117 96 75 97 Q33 96 33 66 Z';
const TORSO = 'M45 98 Q39 128 50 142 Q75 151 100 142 Q111 128 105 98 Z';

function OctocatArt() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const fur = `url(#${id}-fur)`;
  const skin = `url(#${id}-skin)`;
  const nap = `url(#${id}-nap)`;
  return (
    <svg viewBox="0 0 150 160" className="block h-full w-full overflow-visible">
      <defs>
        <radialGradient id={`${id}-fur`} cx={0.34} cy={0.26} r={0.85}>
          <stop offset={0} style={{ stopColor: v('octo-hi') }} />
          <stop offset={0.55} style={{ stopColor: v('octo') }} />
          <stop offset={1} style={{ stopColor: v('octo-lo') }} />
        </radialGradient>
        <radialGradient id={`${id}-skin`} cx={0.38} cy={0.28} r={0.85}>
          <stop offset={0} style={{ stopColor: v('face-hi') }} />
          <stop offset={0.6} style={{ stopColor: v('face') }} />
          <stop offset={1} style={{ stopColor: v('face-lo') }} />
        </radialGradient>
        {/* the nap of the fabric: a light and a dark fleck, tiled */}
        <pattern id={`${id}-nap`} width={5} height={5} patternUnits="userSpaceOnUse">
          <circle cx={1.2} cy={1.2} r={0.75} fill="#fff" opacity={0.11} />
          <circle cx={3.7} cy={3.7} r={0.75} fill="#000" opacity={0.14} />
        </pattern>
      </defs>
      <Shadow cx={75} cy={152} rx={66} ry={9} />
      {/* arms tucked behind, then the body and three stubby legs */}
      <ellipse cx={30} cy={140} rx={15} ry={9} transform="rotate(-18 30 140)" fill={fur} {...o} />
      <ellipse cx={120} cy={140} rx={15} ry={9} transform="rotate(18 120 140)" fill={fur} {...o} />
      <path d={TORSO} fill={fur} {...o} />
      <path d={TORSO} fill={nap} style={{ pointerEvents: 'none' }} />
      <path
        d="M75 108 V140"
        stroke={v('octo-hi')}
        strokeWidth={1.4}
        strokeDasharray="2.4 2.6"
        strokeLinecap="round"
        opacity={0.7}
        style={scaled}
      />
      <ellipse cx={52} cy={146} rx={13} ry={8} fill={fur} {...o} />
      <ellipse cx={98} cy={146} rx={13} ry={8} fill={fur} {...o} />
      <ellipse cx={75} cy={148} rx={13} ry={8} fill={fur} {...o} />
      {/* sewn-in tag */}
      <rect x={105} y={119} width={11} height={7} rx={1} transform="rotate(16 110 122)" fill={v('mat-stitch')} {...o} />
      {/* head */}
      <path d={HEAD} fill={fur} {...o} />
      <path d={HEAD} fill={nap} style={{ pointerEvents: 'none' }} />
      <path d="M31 27 L34 15 L46 23 Z" fill={v('face-lo')} opacity={0.75} />
      <path d="M119 27 L116 15 L104 23 Z" fill={v('face-lo')} opacity={0.75} />
      <path
        d="M27 44 Q31 30 48 26"
        fill="none"
        stroke="#fff"
        strokeWidth={3.5}
        strokeLinecap="round"
        opacity={0.14}
        style={scaled}
      />
      {/* whiskers */}
      <g stroke={v('octo-hi')} strokeWidth={1.3} strokeLinecap="round" fill="none">
        <path d="M22 66 L7 62" style={scaled} />
        <path d="M22 74 L6 77" style={scaled} />
        <path d="M128 66 L143 62" style={scaled} />
        <path d="M128 74 L144 77" style={scaled} />
      </g>
      {/* face, stitched on */}
      <path d={FACE} fill={skin} />
      <path
        d={FACE}
        fill="none"
        stroke={v('face-lo')}
        strokeWidth={1.3}
        strokeDasharray="2.4 2.4"
        strokeLinecap="round"
        style={scaled}
      />
      <ellipse cx={42} cy={83} rx={6.5} ry={3.8} fill="#F08A8A" opacity={0.45} />
      <ellipse cx={108} cy={83} rx={6.5} ry={3.8} fill="#F08A8A" opacity={0.45} />
      <ellipse cx={56} cy={68} rx={8.5} ry={11} fill="#2A1B1B" />
      <ellipse cx={94} cy={68} rx={8.5} ry={11} fill="#2A1B1B" />
      <circle cx={53} cy={63} r={3} fill="#fff" opacity={0.92} />
      <circle cx={91} cy={63} r={3} fill="#fff" opacity={0.92} />
      <circle cx={59} cy={73} r={1.4} fill="#fff" opacity={0.6} />
      <circle cx={97} cy={73} r={1.4} fill="#fff" opacity={0.6} />
      <ellipse cx={75} cy={79.5} rx={2.6} ry={1.8} fill="#B5644F" />
      <path
        d="M70 85 Q75 89 80 85"
        fill="none"
        stroke="#8A4A3C"
        strokeWidth={1.3}
        strokeLinecap="round"
        style={scaled}
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Layout: where each object sits on the 1600 × 1000 desk.
// ---------------------------------------------------------------------------

export interface Placement {
  /** Scene units. Height follows from the art's aspect ratio. */
  x: number;
  y: number;
  w: number;
  z: number;
  vw: number;
  vh: number;
  Art: ComponentType<ArtProps>;
}

export const LAYOUT: Record<GearId, Placement> = {
  keychron: { x: 1203, y: 134, w: 300, z: 6, vw: 460, vh: 206, Art: KeychronArt },
  laptop: { x: 1262, y: 467, w: 150, z: 7, vw: 170, vh: 240, Art: LegionArt },
  macbook: { x: 1185, y: 467, w: 150, z: 8, vw: 170, vh: 240, Art: MacbookArt },
  monitor: { x: 470, y: 90, w: 660, z: 10, vw: 660, vh: 565, Art: MonitorArt },
  octocat: { x: 548, y: 534, w: 118, z: 11, vw: 150, vh: 160, Art: OctocatArt },
  webcam: { x: 740, y: 50, w: 120, z: 12, vw: 120, vh: 62, Art: WebcamArt },
  camera: { x: 215, y: 154, w: 270, z: 14, vw: 300, vh: 510, Art: CameraArt },
  'dji-mic': { x: 296, y: 197, w: 44, z: 15, vw: 60, vh: 60, Art: DjiArt },
  'krio-mic': { x: 56, y: 315, w: 282, z: 16, vw: 320, vh: 520, Art: KrioArt },
  aula: { x: 575, y: 722, w: 450, z: 20, vw: 460, vh: 132, Art: AulaArt },
  mouse: { x: 1068, y: 748, w: 72, z: 21, vw: 80, vh: 110, Art: MouseArt },
};

/** Build order: back to front, so the desk assembles like a real setup. */
export const BUILD_ORDER: GearId[] = [
  'monitor',
  'webcam',
  'keychron',
  'laptop',
  'macbook',
  'camera',
  'dji-mic',
  'krio-mic',
  'octocat',
  'aula',
  'mouse',
];

/**
 * Where each handwritten note sits (one corner pinned to a scene point) and
 * what its arrow points at. Clamped to the scene at runtime.
 */
export const NOTES: Record<
  GearId,
  { at: [number, number]; corner: 'tl' | 'tr'; target: [number, number] }
> = {
  monitor: { at: [24, 12], corner: 'tl', target: [500, 230] },
  webcam: { at: [1576, 24], corner: 'tr', target: [866, 70] },
  macbook: { at: [1576, 230], corner: 'tr', target: [1250, 500] },
  laptop: { at: [1576, 230], corner: 'tr', target: [1355, 500] },
  keychron: { at: [1576, 330], corner: 'tr', target: [1400, 268] },
  aula: { at: [24, 700], corner: 'tl', target: [585, 790] },
  mouse: { at: [1576, 250], corner: 'tr', target: [1104, 744] },
  camera: { at: [24, 12], corner: 'tl', target: [262, 262] },
  'dji-mic': { at: [24, 12], corner: 'tl', target: [342, 222] },
  'krio-mic': { at: [24, 700], corner: 'tl', target: [276, 600] },
  octocat: { at: [24, 720], corner: 'tl', target: [580, 652] },
};
