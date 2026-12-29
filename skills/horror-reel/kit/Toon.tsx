import React, { createContext, useContext } from "react";

// Front-facing waist-up character, drawn from scratch to the proportions of semi-realistic
// Bangla story cartoons: a big head (hair as wide as the shoulders), a long slim neck, a narrow
// body, thin arms, big almond eyes set close, a face that tapers to a soft pointed chin.
// Units: 1 unit = 1 px of a 720x1280 reference frame at a mid close-up. Head origin (0,0),
// eye line y 10, chin y 150, neck to y 220, shoulders y 250-265, hanging hands about y 600.

export type Finish = { outline: "tone" | "ink" | "none"; shade: "cel" | "soft" | "flat"; eye?: "almond" | "round" | "glossy" };
export const FinishCtx = createContext<Finish>({ outline: "ink", shade: "soft" });

type P = [number, number];
export type Hair = "messy" | "long" | "braid" | "bun" | "grey" | "cap" | "short";
export type Outfit = "shirt" | "saree" | "kurti" | "school" | "halfshirt" | "widow";

export type Who = {
  name: string;
  skin: string;
  hair: Hair;
  hairColor: string;
  outfit: Outfit;
  c1: string;
  c2: string;
  c3?: string;
  female?: boolean;
  kid?: boolean;
  old?: boolean;
  married?: boolean;
  glasses?: boolean;
  moustache?: boolean;
  beard?: boolean;
  mature?: boolean;
  strap?: boolean;
  tag: string;
};

export const PEOPLE: Record<string, Who> = {
  son: { name: "সৌম্য", skin: "#C98D66", hair: "messy", hairColor: "#2A1912", outfit: "shirt", c1: "#8FB4DA", c2: "#6E93BA", tag: "#2F7FC1" },
  guard: { name: "সিকিউরিটি", skin: "#A9714E", hair: "cap", hairColor: "#2A1C16", outfit: "shirt", c1: "#C9B48A", c2: "#2C3E66", moustache: true, tag: "#7A5B2E" },
  ma: { name: "মা", skin: "#E0AE8A", hair: "bun", hairColor: "#3E2A22", outfit: "saree", c1: "#B7A6D8", c2: "#6B4FA0", female: true, married: true, mature: true, tag: "#C2571A" },
  baba: { name: "বাবা", skin: "#C18A66", hair: "grey", hairColor: "#9C958C", outfit: "halfshirt", c1: "#F1EEE7", c2: "#D8D2C6", glasses: true, moustache: true, old: true, tag: "#5C6B3C" },
  bou: { name: "পিউ", skin: "#CE9C7C", hair: "long", hairColor: "#36201A", outfit: "kurti", c1: "#2D8A86", c2: "#21655F", c3: "#E9B94A", female: true, married: true, tag: "#B2346B" },
  husband: { name: "অনির্বাণ", skin: "#D9A170", hair: "short", hairColor: "#24170F", outfit: "shirt", c1: "#5F7FB8", c2: "#4A6699", beard: true, tag: "#2F7FC1" },
  girl: { name: "টুম্পা", skin: "#E6B592", hair: "braid", hairColor: "#3A2419", outfit: "school", c1: "#F6F3EC", c2: "#2B3F7A", c3: "#D1283A", female: true, kid: true, tag: "#7A4BC2" },
  thakuma: { name: "ঠাকুমা", skin: "#D9A786", hair: "bun", hairColor: "#B9B3AA", outfit: "widow", c1: "#F3EFE6", c2: "#8E2A2E", glasses: true, female: true, old: true, tag: "#8E2A2E" },
};

export type Eyes = "open" | "wide" | "closed" | "happy" | "sad" | "down";
export type Mouth = "line" | "smile" | "grin" | "laugh" | "talk" | "frown" | "o" | "shout";
export type Brow = "calm" | "angry" | "worry" | "up";

export type Pose = {
  x: number;
  y: number;
  s: number;
  tilt?: number;
  eyes?: Eyes;
  blink?: number;
  look?: P;
  brow?: Brow;
  mouth?: Mouth;
  open?: number;
  tears?: number;
  blush?: number;
  handL?: P;
  handR?: P;
  phone?: "L" | "R";
  pointR?: boolean;
  cake?: "L" | "R";
  back?: boolean;
  bodyTilt?: number;
  /** Head turned to the side, -1 (viewer's left) to 1 (right). A drawn 3/4 view; 0 is the measured front face. */
  turn?: number;
  /** Head tipped, -1 up to 1 down. */
  nod?: number;
  shrug?: number;
  sway?: number;
};

export const shadeHex = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
  return `#${((f((n >> 16) & 255) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, "0")}`;
};

const INK = "#3A231B";
export const lineOf = (F: Finish, fill: string) => {
  if (F.outline === "none") return { stroke: "none", strokeWidth: 0 };
  if (F.outline === "ink") return { stroke: INK, strokeWidth: 3.2, vectorEffect: "non-scaling-stroke" as const };
  return { stroke: shadeHex(fill, 0.6), strokeWidth: 3.2, vectorEffect: "non-scaling-stroke" as const };
};

export const Shape: React.FC<{ d: string; fill: string; extra?: React.SVGProps<SVGPathElement> }> = ({ d, fill, extra }) => {
  const l = lineOf(useContext(FinishCtx), fill);
  return <path d={d} fill={fill} {...l} strokeLinejoin="round" strokeLinecap="round" {...extra} />;
};

type Kind = "man" | "woman" | "mother" | "old" | "oldf" | "kid";
const kindOf = (w: Who): Kind => (w.kid ? "kid" : w.old ? (w.female ? "oldf" : "old") : w.mature ? "mother" : w.female ? "woman" : "man");
const isFem = (k: Kind, w: Who) => k === "woman" || k === "mother" || k === "oldf" || (k === "kid" && !!w.female);

// ---------------- face (v6: measured feature by feature from reel close-ups) ----------------
// Units: face about 200 wide at the cheeks, eye line y 10. Each number below was read off
// 3x-zoomed reel close-ups and scaled into these units.
const FACE: Record<Kind, string> = {
  woman: "M 0,-114 C 52,-114 86,-78 95,-32 C 100,-8 103,12 101,34 C 99,56 94,72 86,86 C 74,108 58,124 38,136 C 30,146 16,154 0,154 C -16,154 -30,146 -38,136 C -58,124 -74,108 -86,86 C -94,72 -99,56 -101,34 C -103,12 -100,-8 -95,-32 C -86,-78 -52,-114 0,-114 Z",
  mother: "M 0,-114 C 54,-114 88,-78 97,-32 C 102,-8 105,12 103,36 C 101,58 96,74 88,88 C 76,110 60,126 40,138 C 32,148 17,156 0,156 C -17,156 -32,148 -40,138 C -60,126 -76,110 -88,88 C -96,74 -101,58 -103,36 C -105,12 -102,-8 -97,-32 C -88,-78 -54,-114 0,-114 Z",
  oldf: "M 0,-114 C 54,-114 88,-78 97,-32 C 102,-8 105,12 103,36 C 101,58 96,74 88,88 C 76,110 60,126 40,138 C 32,148 17,156 0,156 C -17,156 -32,148 -40,138 C -60,126 -76,110 -88,88 C -96,74 -101,58 -103,36 C -105,12 -102,-8 -97,-32 C -88,-78 -54,-114 0,-114 Z",
  man: "M 0,-146 C 62,-146 103,-112 104,-50 C 106,0 105,46 99,80 C 92,118 70,148 38,162 C 24,167 12,168 0,168 C -12,168 -24,167 -38,162 C -70,148 -92,118 -99,80 C -105,46 -106,0 -104,-50 C -103,-112 -62,-146 0,-146 Z",
  old: "M 0,-146 C 62,-146 103,-112 104,-50 C 106,0 105,46 99,80 C 92,118 70,148 38,162 C 24,167 12,168 0,168 C -12,168 -24,167 -38,162 C -70,148 -92,118 -99,80 C -105,46 -106,0 -104,-50 C -103,-112 -62,-146 0,-146 Z",
  kid: "M 0,-140 C 60,-140 100,-106 101,-44 C 102,4 100,44 92,74 C 82,106 60,132 30,144 C 18,148 8,149 0,149 C -8,149 -18,148 -30,144 C -60,132 -82,106 -92,74 C -100,44 -102,4 -101,-44 C -100,-106 -60,-140 0,-140 Z",
};
/** The face outline of a cast member, in head units. */
export const facePath = (w: Who) => FACE[kindOf(w)];
const EYE_Y = 10;
const EYE: Record<Kind, { x: number; w: number; h: number }> = {
  woman: { x: 49, w: 60, h: 28 },
  mother: { x: 49, w: 57, h: 26 },
  oldf: { x: 49, w: 54, h: 23 },
  man: { x: 51, w: 54, h: 28 },
  old: { x: 51, w: 50, h: 22 },
  kid: { x: 47, w: 58, h: 30 },
};
/** Lip line and nostril base heights per face. */
const ML: Record<Kind, number> = { woman: 104, mother: 106, oldf: 107, man: 115, old: 116, kid: 96 };
const NB: Record<Kind, number> = { woman: 76, mother: 77, oldf: 78, man: 77, old: 78, kid: 70 };
const INKE = "#2A170F";

const Eye: React.FC<{ cx: number; who: Who; p: Pose; s: number; kind: Kind; gid: string }> = ({ cx, who, p, s, kind, gid }) => {
  const E = EYE[kind];
  const w = E.w;
  const eyes = p.eyes ?? "open";
  const h = eyes === "wide" ? E.h * 1.14 : E.h;
  const cy = EYE_Y;
  const fem = isFem(kind, who);
  const xo = cx + (s * w) / 2;
  const xi = cx - (s * w) / 2;
  const O: P = [xo, cy - 0.1 * h];
  const I: P = [xi, cy + 0.22 * h];
  const id = `${gid}e${s}`;
  const crease = `M ${xi + s * 0.04 * w},${cy - 0.8 * h} C ${xi + s * 0.26 * w},${cy - 1.3 * h} ${xo - s * 0.26 * w},${cy - 1.32 * h} ${xo - s * 0.02 * w},${cy - 0.92 * h}`;
  const socket = <ellipse cx={cx} cy={cy - 0.12 * h} rx={0.76 * w} ry={1.08 * h} fill={`url(#${gid}k)`} />;
  const creaseEl = <path d={crease} fill="none" stroke={shadeHex(who.skin, 0.66)} strokeWidth={2.4} strokeLinecap="round" />;
  const blink = Math.max(p.blink ?? 0, eyes === "closed" ? 1 : 0);
  if (eyes === "happy" || blink > 0.85) {
    const happy = eyes === "happy";
    const d = happy
      ? `M ${xi},${cy + 0.28 * h} C ${xi + s * 0.24 * w},${cy - 0.42 * h} ${xo - s * 0.24 * w},${cy - 0.48 * h} ${xo},${cy + 0.06 * h}`
      : `M ${xi},${cy + 0.16 * h} C ${xi + s * 0.24 * w},${cy + 0.56 * h} ${xo - s * 0.24 * w},${cy + 0.52 * h} ${xo},${cy - 0.04 * h}`;
    return (
      <g>
        {socket}
        {creaseEl}
        <path d={d} fill="none" stroke={INKE} strokeWidth={fem ? 5 : 4.6} strokeLinecap="round" />
        {fem ? (
          <path
            d={happy ? `M ${xo - s * 2},${cy + 0.04 * h} l ${s * 11},${-6} M ${xo - s * 7},${cy - 0.18 * h} l ${s * 9},${-9}` : `M ${xo - s * 3},${cy} l ${s * 10},5 M ${xo - s * 12},${cy + 0.3 * h} l ${s * 7},8`}
            stroke={INKE}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        ) : null}
      </g>
    );
  }
  const upper = `M ${I[0]},${I[1]} C ${xi + s * 0.14 * w},${cy - 0.8 * h} ${xo - s * 0.2 * w},${cy - 0.92 * h} ${O[0]},${O[1]}`;
  const lower = `C ${xo - s * 0.14 * w},${cy + 0.62 * h} ${xi + s * 0.22 * w},${cy + 0.66 * h} ${I[0]},${I[1]}`;
  const shape = `${upper} ${lower} Z`;
  const lid = eyes === "sad" ? 0.26 : eyes === "down" ? 0.42 : 0;
  const cover = Math.max(lid, blink);
  const ly = cy - 0.86 * h + cover * 1.4 * h;
  const lidCurve = `M ${I[0]},${I[1]} C ${xi + s * 0.2 * w},${ly} ${xo - s * 0.2 * w},${ly} ${O[0]},${O[1]}`;
  const topCurve = cover > 0 ? lidCurve : upper;
  // thick lid line as a crescent: the top curve, back along a curve a few units lower
  const crescent = cover > 0
    ? `${lidCurve} C ${xo - s * 0.2 * w},${ly + 4} ${xi + s * 0.2 * w},${ly + 3} ${I[0]},${I[1] + 1} Z`
    : `${upper} L ${O[0] - s * 1},${O[1] + 4} C ${xo - s * 0.2 * w},${cy - 0.92 * h + 6} ${xi + s * 0.14 * w},${cy - 0.8 * h + 4} ${I[0]},${I[1] + 1} Z`;
  const [lx, lyk] = p.look ?? [0, 0];
  const ir = h * 0.6;
  const ix = cx + s * 0.02 * w + lx * 0.18 * w;
  const iy = cy + 0.1 * h + lyk * 0.15 * h + (eyes === "down" ? 0.22 * h : 0);
  return (
    <g>
      {socket}
      {creaseEl}
      <clipPath id={id}>
        <path d={shape} />
      </clipPath>
      <path d={shape} fill="#F7F3EE" />
      <g clipPath={`url(#${id})`}>
        <path d={`M ${xi},${cy + 0.5 * h} C ${cx},${cy + 0.2 * h} ${cx},${cy + 0.2 * h} ${xo},${cy + 0.4 * h} L ${xo},${cy + h} L ${xi},${cy + h} Z`} fill="#C8CCD8" opacity={0.55} />
        <circle cx={ix} cy={iy} r={ir} fill={`url(#${gid}i)`} />
        <circle cx={ix} cy={iy} r={ir} fill="none" stroke="#2E160A" strokeWidth={1.7} />
        <circle cx={ix} cy={iy} r={ir * 0.42} fill="#170A04" />
        <circle cx={ix - ir * 0.3} cy={iy - ir * 0.42} r={ir * 0.3} fill="#FFFFFF" />
        <circle cx={ix + ir * 0.42} cy={iy + ir * 0.36} r={ir * 0.13} fill="#FFFFFF" opacity={0.95} />
        <path d={`${upper} L ${O[0]},${O[1] + 8} C ${xo - s * 0.2 * w},${cy - 0.92 * h + 11} ${xi + s * 0.14 * w},${cy - 0.8 * h + 9} ${I[0]},${I[1] + 6} Z`} fill="#4A2A20" opacity={0.22} />
        {cover > 0 ? <path d={`${lidCurve} L ${xo + s * 6},${cy - 2 * h} L ${xi - s * 6},${cy - 2 * h} Z`} fill={shadeHex(who.skin, 0.93)} /> : null}
      </g>
      <path d={`M ${O[0]},${O[1]} ${lower}`} fill="none" stroke={shadeHex(who.skin, 0.48)} strokeWidth={2.2} strokeLinecap="round" opacity={0.9} />
      <path d={crescent} fill={INKE} />
      <path d={topCurve} fill="none" stroke={INKE} strokeWidth={2.4} strokeLinecap="round" />
      {cover < 0.5 ? (
        fem ? (
          <path d={`M ${xo - s * 0.1 * w},${cy - 0.5 * h} L ${xo + s * 0.2 * w},${cy - 0.74 * h} M ${xo - s * 0.02 * w},${cy - 0.18 * h} L ${xo + s * 0.23 * w},${cy - 0.32 * h}`} stroke={INKE} strokeWidth={3.2} strokeLinecap="round" />
        ) : (
          <path d={`M ${O[0]},${O[1] + 2} L ${xo + s * 0.12 * w},${cy - 0.34 * h} L ${xo - s * 0.12 * w},${cy - 0.46 * h} Z`} fill={INKE} />
        )
      ) : null}
    </g>
  );
};

const Brows: React.FC<{ who: Who; p: Pose; kind: Kind }> = ({ who, p, kind }) => {
  const b = p.brow ?? "calm";
  const fem = isFem(kind, who);
  const inn = { calm: 0, angry: 8, worry: -8, up: -7 }[b];
  const out = { calm: 0, angry: -4, worry: 5, up: -7 }[b];
  const base =
    kind === "kid"
      ? { i: [-18, -24], k: [-50, -32], o: [-82, -18], t: fem ? 5 : 7 }
      : fem
        ? { i: [-18, -27], k: [-52, -36], o: [-88, -22], t: kind === "oldf" ? 4.5 : 5.5 }
        : { i: [-20, -29], k: [-54, -37], o: [-86, -23], t: kind === "old" ? 8 : 12 };
  const c = kind === "old" || kind === "oldf" ? "#7E766C" : fem ? "#2B170F" : "#22130C";
  const t = base.t;
  const one = (s: number) => {
    const I: P = [s * base.i[0], base.i[1] + inn];
    const K: P = [s * base.k[0], base.k[1] + (inn + out) * 0.35];
    const O: P = [s * base.o[0], base.o[1] + out];
    return `M ${I[0]},${I[1] - t / 2} Q ${K[0]},${K[1] - t * 0.9} ${O[0]},${O[1]} Q ${K[0]},${K[1] + t * 0.2} ${I[0]},${I[1] + t / 2} Z`;
  };
  return (
    <g fill={c}>
      <path d={one(-1)} />
      <path d={one(1)} />
    </g>
  );
};

const Nose: React.FC<{ who: Who; kind: Kind }> = ({ who, kind }) => {
  const nb = NB[kind];
  const wd = kind === "woman" || kind === "kid" ? 14 : 16;
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M 5,8 C 9,30 14,${nb - 30} 19,${nb - 10} L 8,${nb - 12} C 8,${nb - 30} 7,26 5,8 Z`} fill={shadeHex(who.skin, 0.86)} opacity={0.7} />
      <path d={`M -1,18 L -1,${nb - 24}`} stroke={shadeHex(who.skin, 1.18)} strokeWidth={7} opacity={0.75} />
      <ellipse cx={-1} cy={nb - 14} rx={6} ry={7} fill={shadeHex(who.skin, 1.2)} opacity={0.75} />
      <ellipse cx={0} cy={nb + 10} rx={13} ry={3.5} fill={shadeHex(who.skin, 0.8)} opacity={0.5} />
      <path d={`M ${-wd},${nb - 12} C ${-wd - 6},${nb - 5} ${-wd},${nb + 2} -7,${nb + 1} C -3,${nb + 1} -1,${nb - 2} 0,${nb - 3} C 1,${nb - 2} 3,${nb + 1} 7,${nb + 1} C ${wd},${nb + 2} ${wd + 6},${nb - 5} ${wd},${nb - 12}`} stroke="#7E4227" strokeWidth={3.2} />
    </g>
  );
};

const Mouth: React.FC<{ who: Who; p: Pose; kind: Kind }> = ({ who, p, kind }) => {
  const y = ML[kind];
  const m = p.mouth ?? "line";
  const fem = isFem(kind, who);
  const adultF = fem && kind !== "kid";
  const up = adultF ? (kind === "woman" ? "#A83A45" : kind === "mother" ? "#9C4650" : "#9E615B") : fem ? "#C2606A" : shadeHex(who.skin, 0.74);
  const lo = adultF ? (kind === "woman" ? "#BF4C56" : kind === "mother" ? "#B05862" : "#B2746C") : fem ? "#D27A82" : shadeHex(who.skin, 0.86);
  const lineC = adultF ? "#641C24" : shadeHex(who.skin, 0.42);
  const W = adultF ? (kind === "woman" ? 30 : 29) : kind === "kid" ? 22 : 28;
  const o = p.open ?? 1;
  const chin = <ellipse cx={0} cy={y + 22} rx={16} ry={4.5} fill={shadeHex(who.skin, 0.82)} opacity={0.55} />;
  const upperLip = (dy: number, ww: number, c: number) =>
    `M ${-ww},${dy - c} C ${-ww * 0.6},${dy - 5 - c * 0.4} ${-ww * 0.3},${dy - (adultF ? 8 : 6)} -4,${dy - (adultF ? 6 : 5)} Q 0,${dy - 4} 4,${dy - (adultF ? 6 : 5)} C ${ww * 0.3},${dy - (adultF ? 8 : 6)} ${ww * 0.6},${dy - 5 - c * 0.4} ${ww},${dy - c} C ${ww * 0.4},${dy + 2 + c * 0.6} ${-ww * 0.4},${dy + 2 + c * 0.6} ${-ww},${dy - c} Z`;
  const lowerLip = (dy: number, ww: number, c: number) =>
    `M ${-ww * 0.86},${dy + 1 - c * 0.8} C ${-ww * 0.4},${dy + 2 + c * 0.6} ${ww * 0.4},${dy + 2 + c * 0.6} ${ww * 0.86},${dy + 1 - c * 0.8} C ${ww * 0.6},${dy + (adultF ? 11 : 8) + c * 0.3} ${ww * 0.25},${dy + (adultF ? 14 : 10) + c * 0.3} 0,${dy + (adultF ? 14 : 10) + c * 0.3} C ${-ww * 0.25},${dy + (adultF ? 14 : 10) + c * 0.3} ${-ww * 0.6},${dy + (adultF ? 11 : 8) + c * 0.3} ${-ww * 0.86},${dy + 1 - c * 0.8} Z`;
  if (m === "line" || m === "smile" || m === "frown" || m === "grin") {
    const c = m === "grin" ? 7 : m === "smile" ? 4.5 : m === "frown" ? -4 : 0;
    const ww = m === "grin" ? W + 5 : m === "smile" ? W + 3 : W;
    return (
      <g>
        {chin}
        <path d={lowerLip(y, ww, c)} fill={lo} />
        <path d={upperLip(y, ww, c)} fill={up} />
        {adultF ? <ellipse cx={0} cy={y + 9 + c * 0.3} rx={ww * 0.3} ry={2.6} fill="#F0B2B8" opacity={0.7} /> : null}
        <path d={`M ${-ww},${y - c} C ${-ww * 0.4},${y + 2 + c * 0.6} ${ww * 0.4},${y + 2 + c * 0.6} ${ww},${y - c}`} stroke={lineC} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      </g>
    );
  }
  const oh = m === "o" ? 16 : m === "talk" ? 3 + 12 * o : m === "laugh" ? 18 + 4 * o : 22 + 4 * o;
  const ww = m === "o" ? W * 0.55 : m === "laugh" ? W + 4 : W;
  const inner = `M ${-ww * 0.82},${y} C ${-ww * 0.4},${y - 3} ${ww * 0.4},${y - 3} ${ww * 0.82},${y} C ${ww * 0.55},${y + oh * 1.33} ${-ww * 0.55},${y + oh * 1.33} ${-ww * 0.82},${y} Z`;
  const cid = `mo${who.name}${Math.round(p.x)}`;
  return (
    <g>
      {chin}
      <path d={lowerLip(y + oh - 3, ww * 0.62, m === "laugh" ? 2 : 0)} fill={lo} />
      <path d={inner} fill="#4A1B1E" />
      <clipPath id={cid}>
        <path d={inner} />
      </clipPath>
      <g clipPath={`url(#${cid})`}>
        {m !== "o" && oh > 7 ? <rect x={-ww} y={y - 2} width={ww * 2} height={m === "talk" ? 4.5 : 6} fill="#FFFFFF" /> : null}
        <ellipse cx={0} cy={y + oh * 0.95} rx={ww * 0.42} ry={oh * 0.32} fill="#B5555C" />
      </g>
      <path d={upperLip(y, ww, m === "laugh" ? 3 : 0)} fill={up} />
      <path d={inner} fill="none" stroke={lineC} strokeWidth={2.2} />
    </g>
  );
};

// ---------------- hair ----------------
const strandC = (c: string) => shadeHex(c, parseInt(c.slice(1, 3), 16) < 0x70 ? 1.55 : 0.78);
const Strands: React.FC<{ c: string; list: string[]; w?: number; o?: number }> = ({ c, list, w = 2.6, o = 0.55 }) => (
  <g stroke={strandC(c)} strokeWidth={w} fill="none" strokeLinecap="round" opacity={o}>
    {list.map((d, i) => (
      <path key={i} d={d} />
    ))}
  </g>
);

/** One side of centre-parted hair (s=-1 left, 1 right). Long locks fall in soft waves. */
const lock = (s: number, len: number, sway: number) => {
  const k = (x: number) => s * x;
  if (len > 200)
    return `M 0,-166 C ${k(-62)},-168 ${k(-124)},-136 ${k(-146)},-56 C ${k(-160)},-6 ${k(-150)},40 ${k(-164 + sway)},90 C ${k(-178 + sway)},140 ${k(-158)},180 ${k(-170 + sway)},${len - 30} C ${k(-176)},${len - 10} ${k(-164)},${len + 6} ${k(-146)},${len + 4} C ${k(-132)},${len + 2} ${k(-126)},${len - 10} ${k(-130)},${len - 26} C ${k(-136)},${len - 54} ${k(-114)},${len - 80} ${k(-116)},130 C ${k(-118)},100 ${k(-100)},90 ${k(-98)},60 C ${k(-98)},40 ${k(-101)},10 ${k(-99)},-6 C ${k(-92)},-46 ${k(-56)},-104 0,-113 Z`;
  return `M 0,-164 C ${k(-60)},-166 ${k(-116)},-134 ${k(-124)},-56 C ${k(-128)},0 ${k(-124)},${len - 30} ${k(-108)},${len} C ${k(-100)},${len - 20} ${k(-99)},20 ${k(-98)},-10 C ${k(-99)},-6 ${k(-99)},-6 ${k(-99)},-6 C ${k(-92)},-46 ${k(-56)},-104 0,-113 Z`;
};

/** Wavy strands for long hair: over the crown, then S-waves down to the tips. */
const wave = (sd: number, x0: number, len: number, amp: number, ph: number) => {
  const k = (x: number) => sd * x;
  let d = `M ${k(x0 * 0.18)},-162 C ${k(x0 * 0.6)},-158 ${k(x0 * 0.95)},-130 ${k(x0)},-60`;
  let y = -60;
  let i = 0;
  while (y < len) {
    const a = (i + ph) % 2 === 0 ? amp : -amp;
    d += ` C ${k(x0 + a)},${y + 30} ${k(x0 + a)},${y + 66} ${k(x0)},${y + 96}`;
    y += 96;
    i++;
  }
  return d;
};
const WAVES = [-1, 1].flatMap((sd) => [wave(sd, 116, 150, 6, 0), wave(sd, 134, 150, 7, 1), wave(sd, 152, 150, 6, 0)]);
/** Back-hair strands start below the head, so they never show as stray lines around the crown. */
const waveFrom = (sd: number, x0: number, y0: number, len: number, amp: number, ph: number) => {
  let d = `M ${sd * x0},${y0}`;
  for (let y = y0, i = 0; y < len; y += 90, i++) {
    const a = (i + ph) % 2 === 0 ? amp : -amp;
    d += ` C ${sd * (x0 + a)},${y + 28} ${sd * (x0 + a)},${y + 62} ${sd * x0},${y + 90}`;
  }
  return d;
};
const WAVES_BACK = [-1, 1].flatMap((sd) => [waveFrom(sd, 160, 60, 240, 8, 1), waveFrom(sd, 174, 90, 220, 8, 0)]);
const WAVES_D = [-1, 1].flatMap((sd) => [wave(sd, 125, 150, 7, 1), wave(sd, 144, 150, 7, 0)]);

/** Long hair that falls behind the shoulders: drawn before the body. */
export const HairBackOf: React.FC<{ who: Who }> = ({ who }) => {
  if (who.hair !== "long") return null;
  const c = shadeHex(who.hairColor, 0.78);
  return (
    <g>
      <Shape d="M -144,-40 C -150,-150 -74,-168 0,-168 C 74,-168 150,-150 144,-40 C 156,10 148,56 166,100 C 184,146 164,186 182,230 C 196,264 182,292 188,316 C 190,334 176,344 160,340 C 146,338 138,326 132,316 L -132,316 C -138,326 -146,338 -160,340 C -176,344 -190,334 -188,316 C -182,292 -196,264 -182,230 C -164,186 -184,146 -166,100 C -148,56 -156,10 -144,-40 Z" fill={c} />
      <g stroke="#5E3B2D" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.5}>{WAVES_BACK.map((d, i) => <path key={i} d={d} />)}</g>
    </g>
  );
};

const HairBack: React.FC<{ who: Who }> = ({ who }) => {
  const F = useContext(FinishCtx);
  const c = who.hairColor;
  switch (who.hair) {
    case "messy":
      return <Shape d="M -112,40 C -124,-60 -118,-150 -60,-182 C -10,-206 60,-200 98,-168 C 126,-140 126,-60 112,40 Z" fill={shadeHex(c, 0.85)} />;
    case "short":
      return <Shape d="M -106,14 C -116,-40 -122,-100 -108,-140 C -90,-180 -40,-193 10,-192 C 66,-191 116,-166 124,-118 C 130,-80 114,-36 108,14 Z" fill={shadeHex(c, 0.85)} />;
    case "grey":
      return <Shape d="M -108,30 C -114,-60 -96,-120 -60,-138 L 60,-138 C 96,-120 114,-60 108,30 Z" fill={shadeHex(c, 0.82)} />;
    case "bun":
      return (
        <g>
          <circle cx={112} cy={104} r={42} fill={shadeHex(c, 0.88)} {...lineOf(F, c)} />
          <path d="M 96,80 C 106,98 108,116 100,132" stroke={strandC(c)} strokeWidth={2.6} fill="none" opacity={0.6} />
          <Shape d="M -120,40 C -128,-110 -64,-172 0,-170 C 64,-172 128,-110 120,40 Z" fill={shadeHex(c, 0.85)} />
        </g>
      );
    case "braid":
      return <Shape d="M -118,40 C -126,-110 -64,-170 0,-170 C 64,-170 126,-110 118,40 Z" fill={shadeHex(c, 0.85)} />;
    case "cap":
      return <Shape d="M -106,30 C -112,-40 -90,-80 0,-82 C 90,-80 112,-40 106,30 Z" fill={c} />;
    default:
      return null;
  }
};

const HairFront: React.FC<{ who: Who; f: number }> = ({ who, f }) => {
  const c = who.hairColor;
  const sway = Math.sin(f / 26) * 2;
  const part = (
    <>
      <path d="M 0,-172 L 0,-112" stroke={shadeHex(who.skin, 0.92)} strokeWidth={3} />
      {who.married ? <path d="M 0,-170 L 0,-114" stroke="#C8101C" strokeWidth={6.5} strokeLinecap="round" /> : null}
    </>
  );
  switch (who.hair) {
    case "messy": {
      // rounded mass with a heavy fringe swept to one side, lock tips just above the brows
      const tips: P[] = [[96, -44], [68, -54], [38, -44], [8, -56], [-24, -46], [-54, -58], [-82, -48], [-104, -28]];
      let d = "M -112,20 C -122,-60 -118,-150 -60,-182 C -10,-206 60,-200 98,-168 C 126,-140 124,-60 112,20 L 106,20 C 104,-8 102,-24 " + tips[0][0] + "," + tips[0][1];
      for (let i = 1; i < tips.length; i++) {
        const [ax, ay] = tips[i - 1];
        const [bx, by] = tips[i];
        const nx = (ax + bx) / 2 + 6;
        const ny = Math.max(ay, by) - 32;
        d += ` Q ${ax - 4},${ay - 12} ${nx},${ny} Q ${bx + 14},${ny + 4} ${bx},${by}`;
      }
      d += " C -108,-10 -110,4 -110,20 Z";
      return (
        <g>
          <Shape d={d} fill={c} />
          <Strands c={c} o={0.5} list={tips.slice(0, 7).map(([x, y]) => `M ${Math.min(x + 40, 80)},-176 Q ${Math.min(x + 30, 84)},${(y - 176) / 2} ${x + 4},${y - 12}`)} />
        </g>
      );
    }
    case "short":
      return (
        <g>
          <Shape d="M -106,14 C -116,-40 -122,-100 -108,-140 C -90,-180 -40,-193 10,-192 C 66,-191 116,-166 124,-118 C 130,-80 114,-36 108,14 L 102,14 C 102,-30 102,-60 100,-74 C 80,-77 62,-75 50,-78 C 30,-84 14,-96 0,-99 C -20,-104 -40,-110 -52,-110 C -70,-108 -82,-96 -86,-72 C -89,-56 -96,-20 -100,14 Z" fill={c} />
          <Strands c={c} o={0.5} list={["M -70,-150 Q -10,-184 76,-166", "M -84,-122 Q -20,-160 70,-140", "M -30,-108 Q 40,-126 106,-96", "M 20,-182 Q 90,-172 116,-120"]} />
        </g>
      );
    case "long":
      return (
        <g>
          <Shape d={lock(-1, 250, sway)} fill={c} />
          <Shape d={lock(1, 250, -sway)} fill={c} />
          <clipPath id={`hl${Math.round(sway * 100)}`}>
            <path d={lock(-1, 250, sway) + " " + lock(1, 250, -sway)} />
          </clipPath>
          <g clipPath={`url(#hl${Math.round(sway * 100)})`}>
            <g stroke="#6E4636" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55}>{WAVES.map((d, i) => <path key={i} d={d} />)}</g>
            <Strands c={shadeHex(c, 0.6)} w={2.6} o={0.4} list={WAVES_D} />
          </g>
          {part}
        </g>
      );
    case "bun":
    case "braid": {
      const grey = who.mature || who.old;
      return (
        <g>
          <Shape d={lock(-1, 96, 0)} fill={c} />
          <Shape d={lock(1, 96, 0)} fill={c} />
          <Strands c={c} list={["M -16,-158 C -62,-148 -102,-112 -112,-40", "M -40,-162 C -96,-140 -118,-80 -116,10", "M 16,-158 C 62,-148 102,-112 112,-40", "M 40,-162 C 96,-140 118,-80 116,10"]} />
          {grey && who.hairColor !== "#B9B3AA" ? <Strands c="#D8D2C8" o={0.8} w={3} list={["M -26,-160 C -70,-146 -104,-108 -112,-50", "M 30,-160 C 72,-146 102,-110 110,-56"]} /> : null}
          {part}
          {who.hair === "braid"
            ? [-1, 1].map((s) => (
                <g key={s}>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <ellipse key={i} cx={s * (112 + i * 2)} cy={90 + i * 30} rx={17 - i} ry={19} fill={c} stroke={shadeHex(c, 0.6)} strokeWidth={2} />
                  ))}
                  <path d={`M ${s * 122},256 l ${-s * 20},-10 l 3,24 Z M ${s * 122},256 l ${s * 20},-10 l -3,24 Z`} fill={who.c3} />
                </g>
              ))
            : null}
        </g>
      );
    }
    case "grey":
      return (
        <g>
          <Shape d="M -106,24 C -112,-40 -104,-100 -74,-130 C -60,-140 -50,-136 -44,-128 C -66,-110 -86,-74 -96,24 Z" fill={c} />
          <Shape d="M 106,24 C 112,-40 104,-100 74,-130 C 60,-140 50,-136 44,-128 C 66,-110 86,-74 96,24 Z" fill={c} />
          <Shape d="M -60,-132 C -30,-152 30,-152 60,-132 C 30,-140 -30,-140 -60,-132 Z" fill={c} />
          <Strands c={c} list={["M -98,-20 Q -96,-80 -70,-116", "M 98,-20 Q 96,-80 70,-116"]} />
        </g>
      );
    case "cap":
      return (
        <g>
          <Shape d="M -110,-46 C -108,-134 -58,-172 0,-172 C 58,-172 108,-134 110,-46 Z" fill="#2C3E66" />
          <Shape d="M -116,-50 L 116,-50 C 124,-38 122,-24 104,-22 L -104,-22 C -122,-24 -124,-38 -116,-50 Z" fill="#1F2D4D" />
          <Shape d="M -22,-132 L 22,-132 L 20,-96 L 0,-88 L -20,-96 Z" fill="#E2C25A" />
        </g>
      );
    default:
      return null;
  }
};

/** Where one eye sits on a turned head: its centre and how much it narrows. s is the side, ex its front-view distance. */
export const turnedEye = (p: Pose, s: number, ex: number) => {
  const T = p.turn ?? 0;
  return { x: s * ex * (1 - 0.1 * Math.abs(T)) + T * 23, y: (p.nod ?? 0) * 14, k: s * T > 0 ? 1 - 0.2 * Math.abs(T) : 1 };
};

export const Head: React.FC<{ who: Who; p: Pose; f: number }> = ({ who, p, f }) => {
  const T = p.turn ?? 0;
  const N = p.nod ?? 0;
  const sh = (dx: number, dy: number, k = 0) => (T || N ? `translate(${T * dx},${N * dy}) scale(${1 - k * Math.abs(T)},1)` : undefined);
  const eyeT = (s: number) => {
    if (!T && !N) return undefined;
    const q = turnedEye(p, s, E.x);
    return `translate(${q.x},${q.y}) scale(${q.k},1) translate(${-s * E.x},0)`;
  };
  const F = useContext(FinishCtx);
  const kind = kindOf(who);
  const E = EYE[kind];
  const face = FACE[kind];
  const fem = isFem(kind, who);
  const gid = `rf${who.name.length}${Math.round(p.x)}${Math.round(p.y)}`;
  const t = p.tears ?? 0;
  const y = ML[kind];
  const earsShow = !(who.hair === "long" || who.hair === "bun" || who.hair === "braid");
  return (
    <g>
      <defs>
        <radialGradient id={`${gid}g`} cx="0.45" cy="0.36" r="0.72">
          <stop offset="0.5" stopColor="#FFF6EC" stopOpacity={0.1} />
          <stop offset="1" stopColor="#5A2614" stopOpacity={0.2} />
        </radialGradient>
        <radialGradient id={`${gid}b`}>
          <stop offset="0" stopColor="#DE6F6A" stopOpacity={(fem ? 0.42 : 0.24) + (p.blush ?? 0) * 0.15} />
          <stop offset="1" stopColor="#DE6F6A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${gid}k`}>
          <stop offset="0.35" stopColor={shadeHex(who.skin, 0.72)} stopOpacity={fem ? 0.42 : 0.32} />
          <stop offset="1" stopColor={shadeHex(who.skin, 0.72)} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${gid}i`} cx="0.5" cy="0.72" r="0.62">
          <stop offset="0" stopColor="#B87C45" />
          <stop offset="0.62" stopColor="#7A4421" />
          <stop offset="1" stopColor="#47220F" />
        </radialGradient>
      </defs>
      <g transform={sh(-16, -4)}>
        <HairBack who={who} />
      </g>
      {earsShow
        ? [-1, 1].map((s) => (
            <g key={s} transform={sh(s * T < 0 ? 5 : -12, 4)}>
              <ellipse cx={s * 109} cy={26} rx={14} ry={30} fill={who.skin} {...lineOf(F, who.skin)} />
              <path d={`M ${s * 104},10 Q ${s * 116},26 ${s * 106},46`} stroke={shadeHex(who.skin, 0.66)} strokeWidth={2.6} fill="none" />
            </g>
          ))
        : null}
      <Shape d={face} fill={who.skin} />
      <path d={face} fill={`url(#${gid}g)`} />
      <g transform={sh(22, 12, 0.1)}>
      <ellipse cx={-62} cy={60} rx={40} ry={30} fill={`url(#${gid}b)`} />
      <ellipse cx={62} cy={60} rx={40} ry={30} fill={`url(#${gid}b)`} />
      {kind === "old" || kind === "oldf" || kind === "mother" ? (
        <g stroke={shadeHex(who.skin, 0.7)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={kind === "mother" ? 0.45 : 0.85}>
          <path d={`M -26,${NB[kind] + 4} Q -42,${NB[kind] + 20} -38,${y + 6} M 26,${NB[kind] + 4} Q 42,${NB[kind] + 20} 38,${y + 6}`} />
          {kind !== "mother" ? <path d="M -80,4 l -10,-5 M -80,14 l -10,4 M 80,4 l 10,-5 M 80,14 l 10,4 M -30,-82 Q 0,-88 30,-82 M -20,-70 Q 0,-74 20,-70 M -66,36 q 14,6 28,2 M 38,38 q 14,4 28,-2" /> : null}
        </g>
      ) : null}
      </g>
      <g transform={eyeT(-1)}>
        <Eye cx={-E.x} who={who} p={p} s={-1} kind={kind} gid={gid} />
      </g>
      <g transform={eyeT(1)}>
        <Eye cx={E.x} who={who} p={p} s={1} kind={kind} gid={gid} />
      </g>
      <g transform={sh(23, 14, 0.1)}>
        <Brows who={who} p={p} kind={kind} />
      </g>
      <g transform={sh(33, 19)}>
        <Nose who={who} kind={kind} />
      </g>
      <g transform={sh(25, 11, 0.12)}>
      {who.beard ? (
        <g>
          <path
            d={`M -104,24 C -106,80 -90,132 -50,162 C -28,178 28,178 50,162 C 90,132 106,80 104,24 C 94,50 76,74 56,88 C 46,94 38,${y - 18} 30,${y - 16} L -30,${y - 16} C -38,${y - 18} -46,94 -56,88 C -76,74 -94,50 -104,24 Z M -38,${y - 8} C -40,${y + 30} 40,${y + 30} 38,${y - 8} C 20,${y - 12} -20,${y - 12} -38,${y - 8} Z`}
            fill={who.hairColor}
            fillRule="evenodd"
            {...lineOf(F, who.hairColor)}
          />
          <Strands c={who.hairColor} o={0.35} list={["M -86,80 l 6,30", "M -64,110 l 4,30", "M -40,128 l 2,28", "M 40,128 l -2,28", "M 64,110 l -4,30", "M 86,80 l -6,30", "M 0,140 l 0,24"]} />
        </g>
      ) : null}
      {who.moustache || who.beard ? <Shape d={`M -36,${y - 12} Q -18,${y - 26} 0,${y - 21} Q 18,${y - 26} 36,${y - 12} Q 18,${y - 15} 0,${y - 11} Q -18,${y - 15} -36,${y - 12} Z`} fill={kind === "old" ? "#8E877D" : who.beard ? who.hairColor : "#2A1B14"} /> : null}
      <Mouth who={who} p={p} kind={kind} />
      </g>
      <g transform={sh(25, 14, 0.1)}>
      {who.married && fem ? <circle cx={0} cy={-36} r={6.5} fill="#C8101C" /> : null}
      </g>
      {fem && kind !== "kid" ? [-1, 1].map((s) => <circle key={s} cx={s * 100} cy={66} r={5.5} fill="#E3B341" stroke="#A97B22" strokeWidth={1.4} />) : null}
      {who.glasses ? (
        <g transform={sh(23, 14, 0.1)} fill="none" stroke="#3A2A22" strokeWidth={4}>
          <rect x={-E.x - 38} y={EYE_Y - 28} width={76} height={52} rx={16} />
          <rect x={E.x - 38} y={EYE_Y - 28} width={76} height={52} rx={16} />
          <path d={`M -13,${EYE_Y - 8} Q 0,${EYE_Y - 14} 13,${EYE_Y - 8} M ${-E.x - 38},${EYE_Y - 12} L -104,${EYE_Y - 16} M ${E.x + 38},${EYE_Y - 12} L 104,${EYE_Y - 16}`} />
        </g>
      ) : null}
      <g transform={sh(9, 6)}>
        <HairFront who={who} f={f} />
      </g>
      {t > 0
        ? [-1, 1].map((s) => {
            const drop = (f % 40) / 40;
            return (
              <g key={s} transform={eyeT(s)} opacity={Math.min(1, t * 2)}>
                <path d={`M ${s * (E.x - 6)},${EYE_Y + 14} Q ${s * (E.x - 2)},${EYE_Y + 50} ${s * (E.x - 6)},${EYE_Y + 30 + 70 * Math.min(1, t)}`} stroke="#DCEEFB" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />
                <ellipse cx={s * (E.x - 5)} cy={EYE_Y + 44 + 70 * drop * Math.min(1, t)} rx={5} ry={8} fill="#EAF6FF" stroke="#8BB9DC" strokeWidth={1.5} opacity={0.9} />
              </g>
            );
          })
        : null}
    </g>
  );
};

// ---------------- body ----------------
const limb = (a: P, ra: number, b: P, rb: number) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1e-6;
  const nx = -dy / L;
  const ny = dx / L;
  return `M${a[0] + nx * ra},${a[1] + ny * ra} L${b[0] + nx * rb},${b[1] + ny * rb} A${rb},${rb} 0 0 0 ${b[0] - nx * rb},${b[1] - ny * rb} L${a[0] - nx * ra},${a[1] - ny * ra} A${ra},${ra} 0 0 0 ${a[0] + nx * ra},${a[1] + ny * ra} Z`;
};

const ik = (S: P, T: P, L1: number, L2: number, side: number) => {
  const dx = T[0] - S[0];
  const dy = T[1] - S[1];
  const d0 = Math.hypot(dx, dy);
  const stretch = d0 > L1 + L2 ? Math.min(1.25, d0 / (L1 + L2 - 1)) : 1;
  const l1 = L1 * stretch;
  const l2 = L2 * stretch;
  const d = Math.max(Math.abs(l1 - l2) + 1, Math.min(l1 + l2 - 0.5, d0));
  const base = Math.atan2(dy, dx);
  const off = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const cand = [base + off, base - off].map((a) => [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1] as P);
  const score = (q: P) => 0.5 * side * q[0] + q[1];
  const E: P = score(cand[0]) >= score(cand[1]) ? cand[0] : cand[1];
  const ha = Math.atan2(T[1] - E[1], T[0] - E[0]);
  const H: P = [E[0] + Math.cos(ha) * l2, E[1] + Math.sin(ha) * l2];
  return { E, H, ha };
};

// Body proportions measured from the reels: women's shoulders are about as wide as the hair,
// men's about twice the head. Sleeves grow out of a rounded shoulder and hang straight down
// beside the body, so torso and arms read as one silhouette.
const dims = (w: Who) => {
  const SO = w.kid ? 128 : w.female ? 152 : w.old ? 200 : 214; // outer shoulder half-width
  const AW = w.kid ? 42 : w.female ? 48 : 58; // sleeve width
  const NW = w.kid ? 30 : w.female ? 36 : 52;
  return { SO, AW, NW, TW: SO - AW + 10, L1: w.kid ? 150 : 172, L2: w.kid ? 140 : 160, shY: 300 };
};

const BOTTOM = 1300;
const CUFF = 600;

const Torso: React.FC<{ who: Who; back?: boolean }> = ({ who, back }) => {
  const { SO, AW, NW, TW } = dims(who);
  const F = useContext(FinishCtx);
  const o = who.outfit;
  const main = o === "saree" || o === "widow" ? who.c1 : who.c1;
  const body = `M ${-NW},214 C ${-NW - 44},222 ${-SO + 44},230 ${-SO + 12},262 C ${-SO + AW - 6},296 ${-TW},336 ${-TW},380 L ${-TW + 6},${BOTTOM} L ${TW - 6},${BOTTOM} L ${TW},380 C ${TW},336 ${SO - AW + 6},296 ${SO - 12},262 C ${SO - 44},230 ${NW + 44},222 ${NW},214 Z`;
  const vneck = `M ${-NW - 2},212 L 0,296 L ${NW + 2},212 Z`;
  const round = `M ${-NW - 4},212 Q 0,266 ${NW + 4},212 Z`;
  const clav = <path d="M -54,240 Q -26,254 -6,250 M 54,240 Q 26,254 6,250" stroke={shadeHex(who.skin, 0.72)} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
  const seams = F.shade !== "flat" ? <path d={`M ${-TW + 26},420 C ${-TW + 40},520 ${-TW + 30},640 ${-TW + 36},${BOTTOM} M ${TW - 26},420 C ${TW - 40},520 ${TW - 30},640 ${TW - 36},${BOTTOM}`} stroke={shadeHex(main, 0.8)} strokeWidth={2.6} fill="none" opacity={0.8} /> : null;
  return (
    <g>
      <Shape d={body} fill={main} />
      {back ? null : (
        <>
          {o === "shirt" || o === "halfshirt" ? (
            <g>
              <Shape d={round} fill={who.skin} />
              {clav}
              <Shape d={`M ${-NW - 6},204 L -4,272 L ${-NW - 30},262 L ${-NW - 30},216 Z`} fill={shadeHex(who.c1, 1.08)} />
              <Shape d={`M ${NW + 6},204 L 4,272 L ${NW + 30},262 L ${NW + 30},216 Z`} fill={shadeHex(who.c1, 1.08)} />
              <path d={`M 0,272 L 0,${BOTTOM}`} stroke={shadeHex(who.c1, 0.7)} strokeWidth={3} />
              {[330, 410, 490, 570].map((y) => (
                <circle key={y} cx={8} cy={y} r={5} fill="#F4F1EA" stroke={shadeHex(who.c1, 0.6)} strokeWidth={1.5} />
              ))}
              {o === "shirt" ? <Shape d={`M ${-TW + 30},330 h 56 v 58 q -28,9 -56,0 Z`} fill={shadeHex(who.c1, 0.96)} /> : null}
              {o === "halfshirt" ? <path d="M -30,272 L -30,340 M 30,272 L 30,340" stroke={shadeHex(who.c1, 0.8)} strokeWidth={2.4} /> : null}
              {seams}
            </g>
          ) : null}
          {o === "kurti" ? (
            <g>
              <Shape d={vneck} fill={who.skin} />
              {clav}
              {who.married ? <path d="M -32,214 Q 0,276 32,214" stroke="#D9A93A" strokeWidth={3} fill="none" /> : null}
              <path d={`M ${-NW - 4},212 L 0,296 L ${NW + 4},212`} stroke={who.c3 ?? "#F4F1EA"} strokeWidth={7} fill="none" strokeLinejoin="round" />
              {[322, 346, 370, 394, 418, 442, 466].map((y, i) => (
                <g key={y} fill="#F4F1EA">
                  <ellipse cx={-8} cy={y + (i % 2 ? 6 : 0)} rx={3.5} ry={6.5} />
                  <ellipse cx={8} cy={y + (i % 2 ? 0 : 6)} rx={3.5} ry={6.5} />
                </g>
              ))}
              {seams}
            </g>
          ) : null}
          {o === "saree" || o === "widow" ? (
            <g>
              <Shape d={round} fill={who.skin} />
              {clav}
              {who.married ? <path d="M -34,214 Q 0,268 34,214" stroke="#D9A93A" strokeWidth={3} fill="none" /> : null}
              <Shape d={`M ${-NW - 4},212 Q 0,266 ${NW + 4},212 C ${NW + 44},222 ${SO - 44},230 ${SO - 12},262 L ${TW},420 L ${-TW},420 L ${-SO + 12},262 C ${-SO + 44},230 ${-NW - 44},222 ${-NW - 4},212 Z`} fill={o === "widow" ? who.c1 : who.c2} />
              <Shape d={`M ${-SO + 20},256 C ${-SO + 60},232 ${-NW - 20},224 ${-NW + 4},240 L ${TW},660 L ${TW - 4},${BOTTOM} L ${TW - 90},${BOTTOM} L ${-TW + 4},430 Z`} fill={who.c1} />
              <path d={`M ${-NW + 4},240 L ${TW},660`} stroke={o === "widow" ? who.c2 : "#D9A93A"} strokeWidth={o === "widow" ? 12 : 18} strokeLinecap="round" />
              {F.shade !== "flat" ? <path d={`M ${-TW + 40},330 L ${TW - 70},720`} stroke={shadeHex(who.c1, 0.86)} strokeWidth={4} opacity={0.7} /> : null}
            </g>
          ) : null}
          {o === "school" ? (
            <g>
              <Shape d={round} fill={who.skin} />
              <Shape d={`M ${-NW - 4},206 L -4,254 L ${-NW - 20},248 L ${-NW - 22},214 Z`} fill="#FFFFFF" />
              <Shape d={`M ${NW + 4},206 L 4,254 L ${NW + 20},248 L ${NW + 22},214 Z`} fill="#FFFFFF" />
              <Shape d="M -13,254 L 13,254 L 9,344 L 0,358 L -9,344 Z" fill={who.c3!} />
              <Shape d={`M ${-TW + 12},300 L ${-TW + 44},296 L ${-TW + 50},${BOTTOM} L ${-TW + 18},${BOTTOM} Z`} fill={who.c2} />
              <Shape d={`M ${TW - 12},300 L ${TW - 44},296 L ${TW - 50},${BOTTOM} L ${TW - 18},${BOTTOM} Z`} fill={who.c2} />
            </g>
          ) : null}
          {who.strap ? <path d={`M ${-SO + 40},250 L ${TW - 20},640`} stroke="#4A3324" strokeWidth={16} strokeLinecap="round" /> : null}
        </>
      )}
    </g>
  );
};

const Hand: React.FC<{ at: P; ang: number; who: Who; side: number; bangle?: boolean; point?: boolean }> = ({ at, ang, who, side, bangle, point }) => {
  const deg = (ang * 180) / Math.PI - 90;
  const k = who.kid ? 0.82 : who.female ? 0.86 : 1;
  return (
    <g transform={`translate(${at[0]},${at[1]}) rotate(${deg}) scale(${-side * k},${k})`}>
      {point ? <Shape d="M -7,22 L -7,74 A 7,7 0 0 0 7,74 L 7,22 Z" fill={who.skin} /> : null}
      <Shape d={point ? "M -21,-6 C -25,14 -19,34 0,36 C 19,34 25,14 21,-6 Z" : "M -21,-6 C -25,20 -19,46 0,50 C 19,48 25,22 21,-6 Z"} fill={who.skin} />
      {!point ? <path d="M -9,26 L -9,42 M 1,28 L 1,46 M 11,26 L 11,40" stroke={shadeHex(who.skin, 0.64)} strokeWidth={2.2} strokeLinecap="round" /> : null}
      <Shape d="M 17,2 C 31,8 33,22 25,28 C 21,22 17,16 13,12 Z" fill={who.skin} />
      {bangle ? (
        <g>
          <rect x={-23} y={-14} width={46} height={8} rx={4} fill="#F6F2EA" stroke="#BDB6A8" strokeWidth={2} />
          <rect x={-23} y={-6} width={46} height={7} rx={3.5} fill="#C21F27" />
        </g>
      ) : null}
    </g>
  );
};

/** Sleeve length as a fraction of the hanging arm: 1 = to the wrist. */
const sleeveOf = (o: Outfit) => (o === "shirt" || o === "kurti" ? 1 : o === "halfshirt" ? 0.62 : o === "school" ? 0.3 : 0.24);

const Arm: React.FC<{ who: Who; side: -1 | 1; target?: P; holds?: "phone" | "cake"; point?: boolean }> = ({ who, side, target, holds, point }) => {
  const F = useContext(FinishCtx);
  const { SO, AW, L1, L2, shY } = dims(who);
  const o = who.outfit;
  const sl = sleeveOf(o);
  const sleeveC = o === "saree" ? who.c2 : o === "school" ? "#FFFFFF" : who.c1;
  const k = (x: number) => side * x;
  // the rounded shoulder cap all arms grow out of
  const inTop = SO - AW - 12;
  const cap = `M ${k(inTop)},262 C ${k(SO - 44)},234 ${k(SO - 4)},244 ${k(SO)},292 C ${k(SO + 3)},320 ${k(SO + 2)},340 ${k(SO)},352 L ${k(SO - AW + 2)},352 C ${k(SO - AW)},320 ${k(SO - AW - 8)},280 ${k(inTop)},262 Z`;
  const bangle = !!(who.married && who.female);
  if (!target) {
    // hanging straight down beside the body
    const outer = `M ${k(inTop)},262 C ${k(SO - 44)},234 ${k(SO - 4)},244 ${k(SO)},292 C ${k(SO + 4)},400 ${k(SO + 1)},520 ${k(SO - 4)},${CUFF}`;
    const full = `${outer} L ${k(SO - AW + 2)},${CUFF} C ${k(SO - AW)},500 ${k(SO - AW - 2)},420 ${k(SO - AW)},344 C ${k(SO - AW - 2)},304 ${k(SO - AW - 8)},280 ${k(inTop)},262 Z`;
    const sy = 262 + (CUFF - 262) * sl;
    const sleeve = `M ${k(inTop)},262 C ${k(SO - 44)},234 ${k(SO - 4)},244 ${k(SO)},292 C ${k(SO + 4)},${Math.min(sy, 400)} ${k(SO + 2)},${sy} ${k(SO + 1)},${sy} L ${k(SO - AW)},${sy} C ${k(SO - AW - 1)},${Math.min(sy, 420)} ${k(SO - AW - 2)},330 ${k(SO - AW)},330 C ${k(SO - AW - 2)},304 ${k(SO - AW - 8)},280 ${k(inTop)},262 Z`;
    const hx = SO - AW / 2 - 1;
    return (
      <g>
        <Shape d={full} fill={sl >= 1 ? sleeveC : who.skin} />
        {sl < 1 ? <Shape d={sleeve} fill={sleeveC} /> : <path d={`M ${k(SO - 2)},${CUFF - 22} L ${k(SO - AW + 2)},${CUFF - 22}`} stroke={shadeHex(sleeveC, 0.7)} strokeWidth={2.4} />}
        <path d={`M ${k(SO - AW + 4)},360 C ${k(SO - AW + 10)},380 ${k(SO - AW + 8)},400 ${k(SO - AW + 6)},420`} stroke={shadeHex(sl >= 1 ? sleeveC : who.skin, 0.8)} strokeWidth={2.4} fill="none" />
        <Hand at={[k(hx), CUFF - 4]} ang={Math.PI / 2} who={who} side={side} bangle={bangle} />
        {holds === "phone" ? (
          <g transform={`translate(${k(hx)},${CUFF + 20})`}>
            <rect x={-18} y={-40} width={36} height={78} rx={8} fill="#1C1F26" />
          </g>
        ) : null}
      </g>
    );
  }
  const S: P = [k(SO - AW / 2 - 2), shY];
  const { E, H, ha } = ik(S, target, L1, L2, side);
  const W: P = [E[0] + (H[0] - E[0]) * 0.86, E[1] + (H[1] - E[1]) * 0.86];
  const r1 = AW / 2;
  const r2 = AW / 2 - 4;
  const r3 = AW / 2 - 8;
  const upperSleeve = sl >= 0.45;
  const lowerSleeve = sl >= 1;
  const mid: P = [S[0] + (E[0] - S[0]) * Math.min(1, sl * 2.2), S[1] + (E[1] - S[1]) * Math.min(1, sl * 2.2)];
  return (
    <g>
      <path d={limb(E, r2, W, r3)} fill={lowerSleeve ? sleeveC : who.skin} {...lineOf(F, lowerSleeve ? sleeveC : who.skin)} />
      <path d={limb(S, r1, E, r2)} fill={upperSleeve ? sleeveC : who.skin} {...lineOf(F, upperSleeve ? sleeveC : who.skin)} />
      {!upperSleeve ? <path d={limb(S, r1 + 1, mid, r2 + 1)} fill={sleeveC} {...lineOf(F, sleeveC)} /> : null}
      <Shape d={cap} fill={sleeveC} />
      <Hand at={W} ang={ha} who={who} side={side} point={point} bangle={bangle} />
      {holds === "phone" ? (
        <g transform={`translate(${W[0] + side * 4},${W[1] - 10}) rotate(${side * 8})`}>
          <rect x={-18} y={-56} width={36} height={78} rx={8} fill="#1C1F26" />
          <rect x={-13} y={-50} width={26} height={64} rx={5} fill="#2E3A55" />
        </g>
      ) : null}
      {holds === "cake" ? (
        <g transform={`translate(${W[0] - side * 70},${W[1] - 40})`}>
          <ellipse cx={0} cy={44} rx={110} ry={20} fill="#E8EBEF" stroke="#9AA3AD" strokeWidth={3} />
          <path d="M -80,40 L -80,-10 Q 0,-34 80,-10 L 80,40 Q 0,56 -80,40 Z" fill="#F3D9B0" stroke="#8A5A3A" strokeWidth={3} />
          <path d="M -80,-10 Q 0,-34 80,-10 Q 0,14 -80,-10 Z" fill="#7A3E2A" />
          <path d="M -80,8 Q 0,30 80,8" stroke="#E7A6B8" strokeWidth={10} fill="none" />
          {[-40, 0, 40].map((x) => (
            <circle key={x} cx={x} cy={-16} r={8} fill="#D62F3C" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export const poseT = (p: Pose) => `translate(${p.x},${p.y}) rotate(${(p.bodyTilt ?? 0) * 57.3} 0 ${400 * p.s}) scale(${p.s})`;

export type Part = "all" | "body" | "arms";

export const Bust: React.FC<{ who: Who; p: Pose; f: number; part?: Part }> = ({ who, p, f, part = "all" }) => {
  const { NW } = dims(who);
  const F = useContext(FinishCtx);
  const arms = (
    <g>
      <Arm who={who} side={-1} target={p.handL} holds={p.phone === "L" ? "phone" : p.cake === "L" ? "cake" : undefined} />
      <Arm who={who} side={1} target={p.handR} point={p.pointR} holds={p.phone === "R" ? "phone" : p.cake === "R" ? "cake" : undefined} />
    </g>
  );
  const head = p.back ? (
    <g>
      <ellipse cx={-102} cy={22} rx={13} ry={22} fill={who.skin} />
      <ellipse cx={102} cy={22} rx={13} ry={22} fill={who.skin} />
      <Shape d="M -110,40 C -120,-100 -64,-172 0,-172 C 64,-172 120,-100 110,40 C 104,100 70,140 0,146 C -70,140 -104,100 -110,40 Z" fill={who.hairColor} />
    </g>
  ) : (
    <Head who={who} p={p} f={f} />
  );
  const neckShade = shadeHex(who.skin, 0.8);
  const body = (
    <g>
      <g transform={`translate(0,${p.shrug ?? 0})`}>
        {!p.back ? (
          <g transform={`rotate(${(p.tilt ?? 0) * 57.3} 0 120)`}>
            <HairBackOf who={who} />
          </g>
        ) : null}
        <path d={`M ${-NW},110 L ${-NW},176 C ${-NW},196 ${-NW - 14},208 ${-NW - 34},218 L ${NW + 34},218 C ${NW + 14},208 ${NW},196 ${NW},176 L ${NW},110 Z`} fill={who.skin} />
        {!p.back ? <path d={`M ${-NW},146 Q 0,206 ${NW},146 L ${NW},110 L ${-NW},110 Z`} fill={neckShade} opacity={0.8} /> : null}
        <path d={`M ${-NW},110 L ${-NW},176 C ${-NW},196 ${-NW - 14},208 ${-NW - 34},218 M ${NW},110 L ${NW},176 C ${NW},196 ${NW + 14},208 ${NW + 34},218`} {...lineOf(F, who.skin)} fill="none" />
        <Torso who={who} back={p.back} />
      </g>
      <g transform={`rotate(${(p.tilt ?? 0) * 57.3} 0 120)`}>{head}</g>
    </g>
  );
  return (
    <g transform={poseT(p)}>
      {part !== "arms" ? body : null}
      {part !== "body" ? arms : null}
    </g>
  );
};

export const blinkAt = (f: number, seed: number) => {
  const period = 96 + (seed % 5) * 11;
  const t = (f + seed * 23) % period;
  return t < 4 ? [0.5, 1, 1, 0.5][t] : 0;
};
