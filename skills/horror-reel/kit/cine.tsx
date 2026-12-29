import React, { createContext, useContext, useId } from "react";
import { interpolateColors, random } from "remotion";
import { FADE, Fig, useReel, useShot } from "./reel";
import { facePath, poseT, type Pose } from "./Toon";

// A film camera for flat drawings. A shot is a stack of layers at different depths; the camera
// dollies, orbits, cranes, rolls, whips and shakes, and every layer moves by its own distance.
// Art on every layer is drawn in the plain 1080x1920 frame, as seen by a camera that has not moved.

/** The point of the screen the camera aims at: a little high, so faces stay clear of the captions. */
const PX = 540;
const PY = 760;
/** Distance of the resting camera from the focal plane (depth 0). */
const D0 = 1000;

type P2 = [number, number];
export type Cam = {
  /** Aim point on the focal plane, and where it travels to between frames toAt and toAt + toDur. */
  at?: P2;
  to?: P2;
  toAt?: number;
  toDur?: number;
  /** How the travel moves: "glide" eases both ends, "whip" lands with a small overshoot, "rush" keeps accelerating. */
  go?: "glide" | "whip" | "rush";
  /** Zoom on the focal plane; zTo is reached together with `to`. */
  z?: number;
  zTo?: number;
  /** Dolly over the whole shot: 1.2 moves in, 0.85 moves out. */
  push?: number;
  /**
   * How push, orbit and roll run through the shot. "drift" is even and never stops, so a cut lands on a moving
   * camera. "creep" starts almost still and accelerates (dread). "settle" arrives early and rests.
   */
  feel?: "drift" | "creep" | "settle";
  /** Frames of complete stillness before push, orbit and roll begin. */
  wait?: number;
  /** Sideways and up/down orbit in degrees. Heads turn with it. */
  ang?: number;
  angTo?: number;
  el?: number;
  elTo?: number;
  /** A quick extra orbit: [degrees, start frame, frames]. */
  swing?: [number, number, number];
  roll?: number;
  rollTo?: number;
  /** Lens: under 1 is wide (depth stretched), over 1 is long (depth flattened). */
  lens?: number;
  lensTo?: number;
  /** Shock at this frame of the shot, and its strength. */
  hit?: number;
  hitK?: number;
  /** Hand-held movement: 0 locked off, 0.6 breathing, 2 nervous, 4 panic. */
  hand?: number;
  /** Heartbeat in the zoom, 0 to 1. */
  pulse?: number;
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp1 = (x: number) => Math.min(1, Math.max(0, x));
const RAD = Math.PI / 180;

/** Minimum-jerk move: no visible start or stop. */
const glide = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
/** Fast out, a small overshoot, then rest. Runs on past x = 1 while it settles. */
const whip = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-5.2 * x) * (Math.cos(4.1 * x) + 1.27 * Math.sin(4.1 * x)));
const FEEL = {
  drift: (u: number) => u,
  creep: (u: number) => 0.18 * u + 0.82 * u ** 2.6,
  settle: (u: number) => 1 - (1 - u) ** 2.6,
};

/** Smooth random movement, about -1 to 1: no period the eye can find. */
const wander = (seed: string, x: number) => {
  const i = Math.floor(x);
  const k = glide(x - i);
  return mix(random(`${seed}${i}`), random(`${seed}${i + 1}`), k) * 2 - 1;
};
/** A held camera: slow sway, a faster correction, a little tremor. */
const held = (seed: string, t: number, hand: number) => wander(`${seed}a`, t / 26) * 0.62 + wander(`${seed}b`, t / 11) * 0.28 + wander(`${seed}c`, t / 3.6) * 0.06 * hand;

type State = { x: number; y: number; z: number; ang: number; el: number; roll: number; lens: number; sx: number; sy: number };

const camAt = (c: Cam, t: number, len: number, seed: number): State => {
  const wait = c.wait ?? 0;
  const k = FEEL[c.feel ?? "drift"](clamp1((t - wait) / Math.max(1, len - wait)));
  // the tilt trails the move by a few frames, as a real head does
  const kr = FEEL[c.feel ?? "drift"](clamp1((t - wait - 3) / Math.max(1, len - wait)));
  const [ax, ay] = c.at ?? [PX, PY];
  const q = (t - (c.toAt ?? 0)) / (c.toDur ?? len);
  const j = !c.to && c.zTo === undefined ? 0 : c.go === "whip" ? whip(q) : c.go === "rush" ? clamp1(q) ** 2.4 : glide(clamp1(q));
  const [bx, by] = c.to ?? [ax, ay];
  const h = c.hit !== undefined && t >= c.hit ? Math.exp(-(t - c.hit) / 4.2) * (c.hitK ?? 1) : 0;
  const ht = t - (c.hit ?? 0);
  const hand = c.hand ?? 0.7;
  const id = `cam${seed}`;
  const beat = c.pulse ? (((t + 4) % 26) / 30) * 1000 : 0;
  const thump = c.pulse ? Math.exp(-(((beat - 90) / 60) ** 2)) + 0.6 * Math.exp(-(((beat - 330) / 70) ** 2)) : 0;
  return {
    x: mix(ax, bx, j),
    y: mix(ay, by, j),
    z: mix(c.z ?? 1, c.zTo ?? c.z ?? 1, j) * mix(1, c.push ?? 1.1, k) * (1 + 0.085 * h + 0.014 * (c.pulse ?? 0) * thump),
    ang: mix(c.ang ?? 0, c.angTo ?? c.ang ?? 0, k) + (c.swing ? c.swing[0] * whip((t - c.swing[1]) / c.swing[2]) : 0),
    el: mix(c.el ?? 0, c.elTo ?? c.el ?? 0, k),
    roll: mix(c.roll ?? 0, c.rollTo ?? c.roll ?? 0, kr) + held(`${id}r`, t, hand) * 0.42 * hand + h * 2.1 * Math.cos(ht * 1.15),
    lens: mix(c.lens ?? 1, c.lensTo ?? c.lens ?? 1, k),
    sx: held(`${id}x`, t, hand) * 9 * hand + h * 30 * Math.cos(ht * 1.25 + 0.5),
    sy: held(`${id}y`, t, hand) * 9 * hand - h * 38 * Math.cos(ht * 1.05),
  };
};

/** Scale and shift of a layer at depth d (0 focal plane, positive = farther), about the aim point. */
const project = (s: State, d: number) => {
  const D = (D0 * s.lens) / s.z;
  const q = (D0 * s.lens) / Math.max(130, D + d);
  return { k: ((D0 + d) / D0) * q, x: (Math.sin(s.ang * RAD) * d - (s.x - PX)) * q, y: (-Math.sin(s.el * RAD) * d - (s.y - PY)) * q };
};

/** How much a backdrop must grow so that no edge shows at any moment of the shot. */
const coverOf = (c: Cam, len: number, d: number, seed: number) => {
  let m = 1;
  const e = 14 + (c.hand ?? 0.7) * 9 + (c.hit === undefined ? 0 : 38 * (c.hitK ?? 1));
  for (let i = -FADE; i <= len + FADE; i++) {
    const s = camAt(c, i, len, seed);
    const p = project(s, d);
    const r = -s.roll * RAD;
    for (const [cx, cy] of [[-PX - e, -PY - e], [PX + e, -PY - e], [-PX - e, 1160 + e], [PX + e, 1160 + e]]) {
      const x = (cx * Math.cos(r) - cy * Math.sin(r) - p.x) / p.k;
      const y = (cx * Math.sin(r) + cy * Math.cos(r) - p.y) / p.k;
      m = Math.max(m, Math.abs(x) / PX, y < 0 ? -y / PY : y / 1160);
    }
  }
  return m;
};

const CineCtx = createContext<{ s: State; cam: Cam; seed: number } | null>(null);
/** How the camera's orbit turns a head that is not moving. */
const useOrbit = () => {
  const c = useContext(CineCtx);
  return c ? { turn: -Math.sin(c.s.ang * RAD) * 1.7, nod: Math.sin(c.s.el * RAD) * 1.7 } : { turn: 0, nod: 0 };
};
const useCine = () => {
  const c = useContext(CineCtx);
  if (!c) throw new Error("<L> must sit inside <Cine>.");
  return c;
};

/** The camera and the final grade of one shot. */
export const Cine: React.FC<{ cam?: Cam; tint?: string; vig?: number; vigY?: number; children: React.ReactNode }> = ({ cam = {}, tint, vig = 0.75, vigY = 700, children }) => {
  const { t, len, start } = useShot();
  const s = camAt(cam, t, len, start);
  // shutter blur: only when the picture really moves
  const o = camAt(cam, t - 1, len, start);
  const mx = Math.abs((s.x - o.x) * s.z + (s.ang - o.ang) * 6);
  const my = Math.abs((s.y - o.y) * s.z);
  const fast = Math.hypot(mx, my) > 34;
  const id = `cv${start}`;
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0, background: "#05060D" }}>
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={540} cy={vigY} r={1080}>
          <stop offset="0.38" stopColor="#03040A" stopOpacity={0} />
          <stop offset="1" stopColor="#03040A" stopOpacity={vig} />
        </radialGradient>
        {fast ? (
          <filter id={`${id}m`} filterUnits="userSpaceOnUse" x={-1000} y={-1250} width={2000} height={2700}>
            <feGaussianBlur stdDeviation={`${Math.min(38, mx * 0.16)} ${Math.min(38, my * 0.16)}`} />
          </filter>
        ) : null}
      </defs>
      <CineCtx.Provider value={{ s, cam, seed: start }}>
        <g transform={`translate(${PX + s.sx} ${PY + s.sy}) rotate(${s.roll})`}>
          <g filter={fast ? `url(#${id}m)` : undefined}>{children}</g>
        </g>
      </CineCtx.Provider>
      {tint ? <rect width={1080} height={1920} fill={tint} style={{ mixBlendMode: "multiply" }} /> : null}
      <rect width={1080} height={1920} fill={`url(#${id})`} />
    </svg>
  );
};

/** One layer at depth d. `cover` is for backdrops drawn to the frame edge. `blur` is lens blur in screen pixels. */
export const L: React.FC<{ d?: number; blur?: number; cover?: boolean; o?: number; children: React.ReactNode }> = ({ d = 0, blur = 0, cover, o = 1, children }) => {
  const { s, cam, seed } = useCine();
  const { len } = useShot();
  const id = useId().replace(/:/g, "");
  const p = project(s, d);
  const g = cover ? coverOf(cam, len, d, seed) : 1;
  return (
    <g filter={blur > 0.3 ? `url(#${id})` : undefined} opacity={o}>
      {blur > 0.3 ? (
        <filter id={id} filterUnits="userSpaceOnUse" x={-1000} y={-1250} width={2000} height={2700}>
          <feGaussianBlur stdDeviation={blur} />
        </filter>
      ) : null}
      <g transform={`translate(${p.x} ${p.y}) scale(${p.k * g}) translate(${-PX} ${-PY})`}>{children}</g>
    </g>
  );
};

// ---------- light ----------
/** side: where the key light stands, 1 right, -1 left. rim: the edge light behind. shade: colour and strength of the dark side. */
export type Light = { side: 1 | -1; rim: string; shade: string; k?: number; rimK?: number };
export const LIGHTS = {
  moon: { side: -1, rim: "#9DB8FF", shade: "#0A1030", k: 0.62 },
  lamp: { side: 1, rim: "#7F9CFF", shade: "#140C24", k: 0.6 },
  fire: { side: 1, rim: "#FFB765", shade: "#2A0D08", k: 0.66 },
  dusk: { side: 1, rim: "#FFC07A", shade: "#3A1020", k: 0.5 },
  ghost: { side: -1, rim: "#FF3B2E", shade: "#060512", k: 0.8, rimK: 1 },
} satisfies Record<string, Light>;

export const Lit: React.FC<{ light: Light; s?: number; children: React.ReactNode }> = ({ light, s = 1.5, children }) => {
  const id = useId().replace(/:/g, "");
  const k = light.k ?? 0.6;
  return (
    <g>
      <filter id={id} x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
        <feOffset in="SourceAlpha" dx={light.side * 46 * s} result="o1" />
        <feGaussianBlur in="o1" stdDeviation={24 * s} result="o2" />
        <feFlood floodColor={light.shade} floodOpacity={k} />
        <feComposite in2="o2" operator="out" />
        <feComposite in2="SourceAlpha" operator="in" result="dark" />
        <feOffset in="SourceAlpha" dx={light.side * 6 * s} dy={4 * s} result="r1" />
        <feGaussianBlur in="r1" stdDeviation={2.2 * s} result="r2" />
        <feFlood floodColor={light.rim} floodOpacity={light.rimK ?? 0.85} />
        <feComposite in2="r2" operator="out" />
        <feComposite in2="SourceAlpha" operator="in" result="edge" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="dark" />
          <feMergeNode in="edge" />
        </feMerge>
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

const FaceShade: React.FC<{ who: string; p: Pose; light: Light }> = ({ who, p, light }) => {
  const W = useReel().cast[who];
  const id = useId().replace(/:/g, "");
  const T = (p.turn ?? 0) * 20;
  const e = -light.side;
  return (
    <g transform={poseT(p)}>
      <g transform={`rotate(${(p.tilt ?? 0) * 57.3} 0 120)`}>
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={T - e * 20} x2={T + e * 105} y1={0} y2={26}>
            <stop offset="0" stopColor={light.shade} stopOpacity={0} />
            <stop offset="0.42" stopColor={light.shade} stopOpacity={(light.k ?? 0.6) * 0.45} />
            <stop offset="1" stopColor={light.shade} stopOpacity={light.k ?? 0.6} />
          </linearGradient>
        </defs>
        <path d={facePath(W)} fill={`url(#${id})`} />
      </g>
    </g>
  );
};

/** A lit cast member: breathes unless `still`, and `over` is drawn on the face before the light falls on it. */
export const Act: React.FC<{ who: string; p: Pose; light: Light; still?: boolean; talk?: boolean; held?: React.ReactNode; /** Drawn on the face with the pose it ends up with (orbit and breath included). */ over?: (pose: Pose) => React.ReactNode; tremble?: number }> = ({ who, p, light, still, talk, held, over, tremble = 0 }) => {
  const { f } = useShot();
  const orbit = useOrbit();
  const pose: Pose = {
    ...p,
    x: p.x + Math.sin(f * 2.1) * tremble,
    y: p.y + (still ? 0 : Math.sin(f / 21) * 2.6 * p.s),
    turn: Math.max(-1, Math.min(1, (p.turn ?? 0) + orbit.turn)),
    nod: Math.max(-1, Math.min(1, (p.nod ?? 0) + orbit.nod)),
    tilt: (p.tilt ?? 0) + (still ? 0 : Math.sin(f / 47) * 0.02),
  };
  return (
    <Lit light={light} s={p.s}>
      <Fig who={who} p={pose} still talk={talk} held={held} />
      {over?.(pose)}
      {pose.back ? null : <FaceShade who={who} p={pose} light={light} />}
    </Lit>
  );
};

/** Specks floating close to the lens. */
export const Dust: React.FC<{ c?: string; o?: number; n?: number }> = ({ c = "#CFE0FF", o = 0.5, n = 16 }) => {
  const { f, start } = useShot();
  return (
    <g>
      <defs>
        <radialGradient id={`du${start}`}>
          <stop offset="0.2" stopColor={c} />
          <stop offset="1" stopColor={c} stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({ length: n }, (_, i) => {
        const r = (q: string) => random(`${start}${q}${i}`);
        return <circle key={i} cx={r("x") * 1300 - 110 + Math.sin(f / 40 + i) * 26} cy={(((r("y") * 1900 - f * (0.5 + r("v"))) % 1900) + 1900) % 1900} r={4 + r("r") * 6} fill={`url(#du${start})`} opacity={o * (0.4 + 0.6 * Math.sin(f / 19 + i * 2) ** 2)} />;
      })}
    </g>
  );
};

/** Colour between two values over the shot. */
export const blend = (k: number, a: string, b: string) => interpolateColors(k, [0, 1], [a, b]);
