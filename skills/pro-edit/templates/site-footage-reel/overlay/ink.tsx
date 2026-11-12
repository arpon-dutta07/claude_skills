import { loadFont as loadGalada } from "@remotion/google-fonts/Galada";
import { noise2D } from "@remotion/noise";
import type React from "react";

/**
 * Hand-made marks for the বিজয়ার চিঠি reel: pen lines that wobble like a real hand
 * (and "boil" a little, 7-8 times a second, like drawn animation) and a rubber-stamp
 * ink filter. Nothing here is random at render time: every wobble comes from noise2D.
 */

const galada = loadGalada("normal", { weights: ["400"], subsets: ["bengali", "latin"] });
export const HAND = galada.fontFamily;

export const PEN = "#FFC72C";
export const INK = "#120A18";
export const STAMP_RED = "#C8202F";
export const PAPER = "#FBF4E4";

/** Wobble seed that changes every 4 frames: the pen line "boils" like hand-drawn animation. */
export const boil = (frame: number) => Math.floor(frame / 4);

type Pt = readonly [number, number];

/** Smooth path through points (quadratic curves through the midpoints). */
export const smoothPath = (pts: readonly Pt[]): string => {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const mx = (x + pts[i + 1][0]) / 2;
    const my = (y + pts[i + 1][1]) / 2;
    d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
};

/** A ring drawn in one go, the way a pen circles something: it overshoots its start a little. */
export const ringPath = (cx: number, cy: number, rx: number, ry: number, seed: string, b: number) => {
  const pts: Pt[] = [];
  const turns = 1.12;
  const n = 56;
  const start = -2.2 + noise2D(seed, 0, 0) * 0.3;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = start + t * turns * Math.PI * 2;
    const grow = 1 + t * 0.07;
    const wob = 1 + noise2D(seed, t * 3.1, b * 0.7) * 0.045;
    pts.push([cx + Math.cos(a) * rx * grow * wob, cy + Math.sin(a) * ry * grow * wob]);
  }
  return smoothPath(pts);
};

/** A curved arrow shaft from (x0,y0) to (x1,y1) that bows to one side, plus its head. */
export const arrowPaths = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: string,
  b: number,
): { shaft: string; head: string } => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const bow = len * 0.22 * (noise2D(seed, 9, 0) > 0 ? 1 : -1);
  const pts: Pt[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const arc = Math.sin(t * Math.PI) * bow;
    const jit = noise2D(seed, t * 4, b * 0.7) * 2.2 * Math.sin(t * Math.PI);
    pts.push([x0 + dx * t + nx * (arc + jit), y0 + dy * t + ny * (arc + jit)]);
  }
  // Head: two short strokes back from the tip, along the shaft's last direction.
  const [px, py] = pts[n - 2];
  const ang = Math.atan2(y1 - py, x1 - px);
  const hl = 30;
  const h1: Pt = [x1 - Math.cos(ang - 0.5) * hl, y1 - Math.sin(ang - 0.5) * hl];
  const h2: Pt = [x1 - Math.cos(ang + 0.5) * hl, y1 - Math.sin(ang + 0.5) * hl];
  const head = `M${h1[0].toFixed(1)} ${h1[1].toFixed(1)} L${x1} ${y1} L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}`;
  return { shaft: smoothPath(pts), head };
};

/** A pen stroke with a dark outline under it, revealed 0..1 like it is being drawn. */
export const PenStroke: React.FC<{
  readonly d: string;
  readonly draw: number;
  readonly width: number;
  readonly color?: string;
  readonly outline?: string;
}> = ({ d, draw, width, color = PEN, outline = INK }) => {
  if (draw <= 0) return null;
  const common = {
    d,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: 1 - draw,
  };
  return (
    <>
      <path {...common} stroke={outline} strokeWidth={width * 1.9} strokeOpacity={0.85} />
      <path {...common} stroke={color} strokeWidth={width} />
    </>
  );
};

/**
 * SVG filter defs, rendered once. `bj-ink` makes flat shapes look rubber-stamped:
 * edges wobble a little and the ink skips in small specks.
 */
export const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
    <defs>
      <filter id="bj-ink" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={7} result="warp" />
        <feDisplacementMap in="SourceGraphic" in2="warp" scale={5} xChannelSelector="R" yChannelSelector="G" result="wobbly" />
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={1} seed={11} result="grain" />
        <feColorMatrix
          in="grain"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.05"
          result="mask"
        />
        <feComposite in="wobbly" in2="mask" operator="in" />
      </filter>
    </defs>
  </svg>
);
