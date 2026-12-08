'use client';

import type { GearId } from '@/lib/tech';
import { motion } from 'framer-motion';
import type { ComponentType, ReactNode } from 'react';

/*
 * The desk, drawn in code. Every object is its own small SVG with a local
 * viewBox; the scene places them on a 1600 × 1000 grid (16:10) in percentages,
 * so the whole desk scales as one picture. Colours come from CSS variables set
 * on the scene root (light and dusk), so dark mode is a palette swap.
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
      rx={rx}
      ry={ry}
      fill="var(--shadow)"
      style={{ pointerEvents: 'none' }}
    />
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
// Desk surface (background layer, not interactive)
// ---------------------------------------------------------------------------

export function DeskSurface() {
  return (
    <svg
      viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
      className="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden
    >
      <ellipse cx={800} cy={988} rx={740} ry={12} fill="var(--shadow)" />
      {/* legs */}
      <path d="M94 915 H126 L122 986 H98 Z" fill={v('desk-leg')} {...o} />
      <path d="M1474 915 H1506 L1502 986 H1478 Z" fill={v('desk-leg')} {...o} />
      {/* top */}
      <path d="M150 600 L1450 600 L1570 880 L30 880 Z" fill={v('desk')} {...o} />
      <path
        d="M150 600 L1450 600 L1458 619 L142 619 Z"
        fill={v('desk-back')}
      />
      {/* grain */}
      <g stroke={v('grain')} strokeWidth={1.2} fill="none">
        <path d="M230 660 C520 650 760 668 1060 656 S1330 650 1400 655" />
        <path d="M130 760 C420 748 700 770 1000 754 S1350 762 1480 750" />
        <path d="M90 836 C380 828 640 846 980 832 S1340 840 1520 830" />
      </g>
      {/* front lip + face */}
      <path d="M34 872 L1566 872 L1570 880 L30 880 Z" fill={v('desk-back')} />
      <path d="M30 880 H1570 V912 Q1570 915 1567 915 H33 Q30 915 30 912 Z" fill={v('desk-face')} {...o} />
      {/* felt mat under the keyboard and mouse */}
      <path d="M590 700 L1200 700 L1220 862 L570 862 Z" fill={v('mat')} {...o} strokeOpacity={0.5} />
      <path
        d="M598 707 L1193 707 L1211 855 L579 855 Z"
        fill="none"
        stroke={v('mat-stitch')}
        strokeWidth={1}
        strokeDasharray="5 4"
      />
      {/* MacBook to BenQ, USB-C */}
      <path
        d="M548 742 C600 734 628 700 668 676 S742 646 790 640"
        fill="none"
        stroke={v('cable')}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* mouse cable, tucked behind the monitor */}
      <path
        d="M1120 748 C1124 704 1104 680 1066 670 S1000 652 960 644"
        fill="none"
        stroke={v('cable')}
        strokeWidth={2}
        strokeLinecap="round"
      />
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
      <path d="M302 360 H358 L362 540 H298 Z" fill={v('graphite')} {...o} />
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
// MacBook Pro, open and in use (360 × 300)
// ---------------------------------------------------------------------------

function MacbookArt() {
  return (
    <svg viewBox="0 0 360 300" className="block h-full w-full overflow-visible">
      <Shadow cx={182} cy={292} rx={176} ry={9} />
      {/* lid, turned a little towards the centre */}
      <path d="M30 40 L322 14 L322 232 L30 226 Z" fill={v('silver')} {...o} />
      <path d="M33.5 43.5 L318.5 18 L318.5 228.6 L33.5 222.8 Z" fill={v('bezel')} />
      <path d="M40 51 L312 26.5 L312 221 L40 215.5 Z" fill={v('sky')} />
      <ellipse cx={262} cy={78} rx={15} ry={14} fill={v('sun')} />
      <path
        d="M40 168 C100 146 160 150 220 164 C260 172 290 160 312 156 L312 221 L40 215.5 Z"
        fill={v('hill-1')}
      />
      <path d="M40 192 C110 178 190 184 312 192 L312 221 L40 215.5 Z" fill={v('hill-2')} />
      {/* an editor window, so it reads as the machine in use */}
      <path d="M70 76 L208 64 L208 150 L70 156 Z" fill={v('window')} opacity={0.92} />
      <path d="M70 76 L208 64 L208 71 L70 83 Z" fill={v('window-bar')} />
      <circle cx={77} cy={78.5} r={1.6} fill="#FF5F57" />
      <circle cx={83} cy={78} r={1.6} fill="#FEBC2E" />
      <circle cx={89} cy={77.5} r={1.6} fill="#28C840" />
      <g strokeWidth={2.4} strokeLinecap="round" style={scaled}>
        <path d="M80 94 L132 90" stroke="#D97757" style={scaled} />
        <path d="M88 104 L164 98" stroke={v('code-a')} style={scaled} />
        <path d="M88 114 L146 109" stroke={v('code-b')} style={scaled} />
        <path d="M96 124 L182 117" stroke={v('code-c')} style={scaled} />
        <path d="M88 134 L124 131" stroke={v('code-a')} style={scaled} />
      </g>
      <path d="M40 51 L312 26.5 L312 32 L40 56.5 Z" fill="#fff" opacity={0.45} />
      <path
        d="M166 38.5 L188 36.5 L188 42 Q188 43.5 186.5 43.6 L167.5 45.3 Q166 45.4 166 44 Z"
        fill={v('bezel')}
      />
      {/* deck */}
      <path d="M30 226 L322 232 L352 288 L8 279 Z" fill={v('silver')} {...o} />
      <path
        d="M8 279 L352 288 L352 293 Q352 295 350 295 L10 286 Q8 286 8 284 Z"
        fill={v('silver-3')}
        {...o}
      />
      <path d="M30 226 L322 232" stroke={v('silver-3')} strokeWidth={2} />
      <path d="M50 236 L304 241 L316 262 L40 256 Z" fill={v('silver-2')} />
      <g stroke={v('mac-key')} strokeWidth={2.6} strokeDasharray="7.5 1.6">
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M${49 - i * 1.9} ${239.5 + i * 3.9} L${307 + i * 2.2} ${244.5 + i * 3.9}`}
            style={scaled}
          />
        ))}
      </g>
      <path d="M142 264 L222 266 L227 283 L136 281 Z" fill={v('silver-2')} stroke={v('hair')} strokeWidth={0.8} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Lenovo Legion 7 Slim, closed at the back (340 × 80)
// ---------------------------------------------------------------------------

function LegionArt({ ambient }: ArtProps) {
  return (
    <svg viewBox="0 0 340 80" className="block h-full w-full overflow-visible">
      <Shadow cx={170} cy={71} rx={168} ry={7} />
      {/* the rear hinge block the Legion is known for */}
      <path d="M42 9 L298 9 L296 3.5 Q295 1 292 1 L48 1 Q45 1 44 3.5 Z" fill={v('graphite-2')} {...o} />
      {/* lid, seen from above */}
      <path d="M30 8 L310 8 L336 56 L4 56 Z" fill={v('graphite')} {...o} />
      <path d="M62 14 L120 14 L102 50 L38 50 Z" fill="#fff" opacity={0.05} />
      <text x={248} y={48} fontSize={8} fontWeight={600} letterSpacing={2.6} fill={v('graphite-hi')}>
        LEGION
      </text>
      {/* front edge: lid over base */}
      <path d="M4 56 L336 56 L336 64 Q336 67 333 67 L7 67 Q4 67 4 64 Z" fill={v('graphite-2')} {...o} />
      <path d="M5 61 H335" stroke={v('graphite-3')} strokeWidth={1} />
      <Blink cx={170} cy={64} r={1.2} fill="#E4E4E7" ambient={ambient} period={4} />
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
}: {
  x?: number;
  y?: number;
  w: number;
  h: number;
  /** CSS variable prefix for this board's colours. */
  p: 'kc' | 'au';
  knob?: boolean;
}) {
  const face = h * 0.1;
  const topH = h - face;
  const inset = w * 0.03;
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
      {keys}
    </g>
  );
}

function KeychronArt() {
  return (
    <svg viewBox="0 0 460 130" className="block h-full w-full overflow-visible">
      <Shadow cx={230} cy={124} rx={232} ry={7} />
      <Keyboard w={460} h={124} p="kc" />
    </svg>
  );
}

function AulaArt() {
  return (
    <svg viewBox="0 0 340 150" className="block h-full w-full overflow-visible">
      <g transform="rotate(-5 170 75)">
        <Shadow cx={170} cy={128} rx={152} ry={7} />
        <Keyboard x={20} y={20} w={300} h={110} p="au" knob />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Mouse (80 × 110)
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
// Sony ZV-E10 II on a mini tripod (230 × 330)
// ---------------------------------------------------------------------------

function CameraArt({ ambient }: ArtProps) {
  return (
    <svg viewBox="0 0 230 330" className="block h-full w-full overflow-visible">
      <Shadow cx={130} cy={320} rx={98} ry={7} />
      {/* tripod */}
      <path d="M124 212 L133 214 L48 314 L39 310 Z" fill={v('graphite')} {...o} />
      <path d="M127 214 L136 212 L222 310 L213 314 Z" fill={v('graphite')} {...o} />
      <path d="M125.5 214 H134.5 L136 319 H124 Z" fill={v('graphite-2')} {...o} />
      <ellipse cx={43} cy={312.5} rx={7} ry={3.5} fill={v('graphite-3')} {...o} />
      <ellipse cx={218} cy={312.5} rx={7} ry={3.5} fill={v('graphite-3')} {...o} />
      <ellipse cx={130} cy={320} rx={7} ry={3.5} fill={v('graphite-3')} {...o} />
      <ellipse cx={130} cy={212} rx={16} ry={5.5} fill={v('graphite-2')} {...o} />
      <rect x={123} y={170} width={14} height={14} fill={v('graphite-3')} {...o} />
      <circle cx={130} cy={194} r={13} fill={v('graphite-2')} {...o} />
      <circle cx={126} cy={190} r={4} fill="#fff" opacity={0.08} />
      <circle cx={148} cy={196} r={4} fill={v('graphite')} {...o} />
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
// Krio USB desk mic on its stand (130 × 285)
// ---------------------------------------------------------------------------

function KrioArt({ ambient }: ArtProps) {
  return (
    <svg viewBox="0 0 130 285" className="block h-full w-full overflow-visible">
      <Shadow cx={65} cy={270} rx={58} ry={8} />
      {/* base and pole */}
      <ellipse cx={65} cy={262} rx={48} ry={12} fill={v('graphite-2')} {...o} />
      <ellipse cx={65} cy={258} rx={44} ry={9} fill={v('graphite')} />
      <rect x={61} y={156} width={8} height={102} fill={v('silver-3')} {...o} />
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
  monitor: { x: 470, y: 90, w: 660, z: 10, vw: 660, vh: 565, Art: MonitorArt },
  webcam: { x: 740, y: 50, w: 120, z: 12, vw: 120, vh: 62, Art: WebcamArt },
  macbook: { x: 285, y: 560, w: 300, z: 18, vw: 360, vh: 300, Art: MacbookArt },
  laptop: { x: 1150, y: 595, w: 330, z: 8, vw: 340, vh: 80, Art: LegionArt },
  keychron: { x: 615, y: 715, w: 430, z: 20, vw: 460, vh: 130, Art: KeychronArt },
  aula: { x: 60, y: 742, w: 260, z: 21, vw: 340, vh: 150, Art: AulaArt },
  mouse: { x: 1080, y: 742, w: 80, z: 21, vw: 80, vh: 110, Art: MouseArt },
  camera: { x: 1335, y: 585, w: 200, z: 22, vw: 230, vh: 330, Art: CameraArt },
  'dji-mic': { x: 1401, y: 591, w: 52, z: 23, vw: 60, vh: 60, Art: DjiArt },
  'krio-mic': { x: 175, y: 385, w: 110, z: 9, vw: 130, vh: 285, Art: KrioArt },
};

/** Build order: back to front, so the desk assembles like a real setup. */
export const BUILD_ORDER: GearId[] = [
  'monitor',
  'webcam',
  'laptop',
  'krio-mic',
  'macbook',
  'keychron',
  'mouse',
  'aula',
  'camera',
  'dji-mic',
];

/**
 * Where each handwritten note sits (one corner pinned to a scene point) and
 * what its arrow points at. Clamped to the scene at runtime.
 */
export const NOTES: Record<
  GearId,
  { at: [number, number]; corner: 'tl' | 'tr'; target: [number, number] }
> = {
  monitor: { at: [24, 24], corner: 'tl', target: [520, 200] },
  webcam: { at: [1576, 24], corner: 'tr', target: [866, 70] },
  macbook: { at: [24, 150], corner: 'tl', target: [400, 610] },
  laptop: { at: [1576, 200], corner: 'tr', target: [1290, 615] },
  keychron: { at: [1576, 300], corner: 'tr', target: [980, 760] },
  aula: { at: [24, 400], corner: 'tl', target: [200, 770] },
  mouse: { at: [1576, 320], corner: 'tr', target: [1120, 755] },
  camera: { at: [1300, 160], corner: 'tr', target: [1420, 665] },
  'dji-mic': { at: [1576, 24], corner: 'tr', target: [1430, 598] },
  'krio-mic': { at: [24, 24], corner: 'tl', target: [262, 420] },
};
