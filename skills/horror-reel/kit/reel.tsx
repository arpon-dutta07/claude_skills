import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as loadNoto } from "@remotion/google-fonts/NotoSansBengali";
import { loadFont as loadAtma } from "@remotion/google-fonts/Atma";
import { blinkAt, Bust, FinishCtx, poseT, type Finish, type Pose, type Who } from "./Toon";

// Horror reel engine (the toon engine plus hard cuts): word-timed shots, auto lip-sync and captions.
// Every cue comes from vo-words.json (one entry per script word) and lines.json (who says which words).

export const FONT = loadNoto("normal", { weights: ["800", "900"], subsets: ["bengali", "latin"] }).fontFamily;
export const HAND = loadAtma("normal", { weights: ["500", "600"], subsets: ["bengali", "latin"] }).fontFamily;

export const FPS = 30;
export type VoWord = { w: string; s: number; e: number };
/** Script words `from`..`to` (inclusive) are spoken by cast member `who`. Everything else is narration. */
export type Line = { from: number; to: number; who: string };

/** A shot arrives this many frames before its first word. */
const LEAD = 6;
/** Half a dissolve. */
export const FADE = 6;
/** Hold after the last word. */
const TAIL = 24;

export type Timeline = { words: VoWord[]; on: (i: number) => number; off: (i: number) => number; shotStart: number[]; total: number };

export const reelTimeline = (words: VoWord[], shotWords: number[]): Timeline => {
  const on = (i: number) => Math.round(words[i].s * FPS);
  const off = (i: number) => Math.round(words[i].e * FPS);
  return { words, on, off, shotStart: shotWords.map((w, i) => (i === 0 ? 0 : on(w) - LEAD)), total: off(words.length - 1) + TAIL };
};

type ReelData = { tl: Timeline; lines: Line[]; cast: Record<string, Who>; keys: string[]; breaks?: number[] };
const ReelCtx = createContext<ReelData | null>(null);
export const useReel = (): ReelData => {
  const r = useContext(ReelCtx);
  if (!r) throw new Error("Toon parts must sit inside <HorrorReel>.");
  return r;
};

const ShotCtx = createContext({ start: 0, end: 0 });
/** f: absolute frame. t: frames since this shot started. len: shot length. */
export const useShot = () => {
  const f = useCurrentFrame();
  const { start, end } = useContext(ShotCtx);
  return { f, t: f - start, len: Math.max(1, end - start), start, end };
};

/** 0..1 between frames a and b, clamped. */
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** How open a cast member's mouth is at frame f: 0 when they are not speaking. */
export const talkOpen = (r: ReelData, who: string, f: number): number => {
  for (const L of r.lines) {
    if (L.who !== who) continue;
    if (f < r.tl.on(L.from) - 1 || f > r.tl.off(L.to) + 1) continue;
    for (let i = L.from; i <= L.to; i++) {
      const a = r.tl.on(i);
      const b = r.tl.off(i);
      if (f >= a && f <= b + 1) {
        const syl = Math.max(1, Math.round(r.tl.words[i].w.length / 3));
        return 0.3 + 0.7 * Math.abs(Math.sin(((f - a) / Math.max(1, b - a)) * Math.PI * syl));
      }
    }
    return 0.06;
  }
  return 0;
};

const seedOf = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

/**
 * A cast member. Talks on their own lines, blinks, breathes and moves their eyes unless the pose says otherwise.
 * `still` stops breathing and eye darts (for frozen beats). `held` is drawn in the figure's own
 * space between the body and the arms, so a newspaper or a box sits in the hands and moves with them.
 */
export const Fig: React.FC<{ who: string; p: Pose; still?: boolean; held?: React.ReactNode; talk?: boolean; part?: "body" | "arms" }> = ({ who, p, still, held, talk = true, part }) => {
  const r = useReel();
  const f = useCurrentFrame();
  const W = r.cast[who];
  if (!W) throw new Error(`No cast member "${who}"`);
  const seed = seedOf(who);
  const open = talk ? talkOpen(r, who, f) : 0;
  const dart = [0, -0.28, 0.06, 0.26][Math.floor((f + seed * 7) / 52) % 4];
  const pose: Pose = {
    ...p,
    y: p.y + (still ? 0 : Math.sin(f / 21 + seed) * 2.2 * p.s),
    blink: p.blink ?? (p.eyes === "closed" ? 0 : blinkAt(f, seed)),
    look: p.look ?? (still ? [0, 0] : [dart, 0]),
    tilt: (p.tilt ?? 0) + (still ? 0 : Math.sin(f / 47 + seed) * 0.018),
    ...(open > 0 ? { mouth: p.mouth === "o" || p.mouth === "shout" || p.mouth === "laugh" ? p.mouth : "talk", open } : {}),
  };
  if (part === "arms") return <Bust who={W} p={pose} f={f} part="arms" />;
  if (part === "body")
    return (
      <g>
        <Bust who={W} p={pose} f={f} part="body" />
        {held ? <g transform={poseT(pose)}>{held}</g> : null}
      </g>
    );
  if (!held) return <Bust who={W} p={pose} f={f} />;
  return (
    <g>
      <Bust who={W} p={pose} f={f} part="body" />
      <g transform={poseT(pose)}>{held}</g>
      <Bust who={W} p={pose} f={f} part="arms" />
    </g>
  );
};

/** Camera: zoom z on point (x, y), pushing in by `push` over the shot. */
export type Cam = { z?: number; x?: number; y?: number; push?: number; drift?: number };

/** One shot's picture. Children are drawn in the 1080x1920 SVG space. */
export const Scene: React.FC<{ bg: React.ReactNode; children?: React.ReactNode; cam?: Cam; tint?: string; blur?: number; memory?: boolean; dim?: number }> = ({
  bg,
  children,
  cam = {},
  tint,
  blur = 3,
  memory,
  dim = 0,
}) => {
  const { t, len, start } = useShot();
  const z0 = cam.z ?? 1;
  const z = z0 * (1 + ((cam.push ?? 0.05) * t) / len);
  // keep the frame inside the 1080x1920 set: never show past its edges
  const cl = (v: number, half: number, size: number) => Math.min(size - half, Math.max(half, v));
  const x = cl((cam.x ?? 540) + ((cam.drift ?? 0) * t) / len, 540 / Math.max(1, z), 1080);
  const y = cl(cam.y ?? 960, 960 / Math.max(1, z), 1920);
  const id = `s${start}`;
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id={`${id}b`}>
          <feGaussianBlur stdDeviation={blur} />
        </filter>
        <filter id={`${id}m`}>
          <feColorMatrix type="saturate" values="0.35" />
        </filter>
        <radialGradient id={`${id}v`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={memory ? 0.65 : 0.42} />
        </radialGradient>
      </defs>
      <g filter={memory ? `url(#${id}m)` : undefined}>
        <g transform={`translate(540 960) scale(${z}) translate(${-x} ${-y})`}>
          <g filter={blur > 0 ? `url(#${id}b)` : undefined}>{bg}</g>
          {dim > 0 ? <rect x={-2000} y={-2000} width={5080} height={5920} fill="#0B0F18" opacity={dim} /> : null}
          {children}
        </g>
      </g>
      {memory ? <rect width={1080} height={1920} fill="#D9A866" opacity={0.28} style={{ mixBlendMode: "multiply" }} /> : null}
      {tint ? <rect width={1080} height={1920} fill={tint} style={{ mixBlendMode: "multiply" }} /> : null}
      <rect width={1080} height={1920} fill={`url(#${id}v)`} />
    </svg>
  );
};

/**
 * Someone lying in bed, head on the pillow to the right. (x, y) is the middle of the face.
 * Draw the blanket after it. Pose x/y are ignored.
 */
export const Lying: React.FC<{ who: string; x: number; y: number; s: number; p?: Partial<Pose>; shiver?: number; talk?: boolean; fromX?: number }> = ({ who, x, y, s, p, shiver = 0, talk, fromX }) => {
  const f = useCurrentFrame();
  const j = shiver ? Math.sin(f * 1.7) * shiver : 0;
  const id = `ly${Math.round(x)}_${Math.round(y)}`;
  return (
    <g clipPath={fromX !== undefined ? `url(#${id})` : undefined}>
      {fromX !== undefined ? (
        <defs>
          <clipPath id={id}>
            <rect x={fromX} y={-2000} width={4000} height={6000} />
          </clipPath>
        </defs>
      ) : null}
      <g transform={`translate(${x + 20 * s + j},${y}) rotate(90)`}>
        <Fig who={who} p={{ eyes: "closed", mouth: "line", look: [0, 0], ...p, x: 0, y: 0, s }} still talk={talk} />
      </g>
    </g>
  );
};

// ---------- captions (style গ: outlined, word lights up, key words in a warm gradient) ----------
type Chunk = { from: number; to: number; who?: string };

/** `breaks`: extra script words that must end a caption, so a pause or a twist is not shown early. */
export const chunksOf = (words: VoWord[], lines: Line[], breaks: number[] = []): Chunk[] => {
  const spk = words.map((_, i) => lines.find((l) => i >= l.from && i <= l.to)?.who);
  const out: Chunk[] = [];
  let from = 0;
  for (let i = 0; i < words.length; i++) {
    const n = i - from + 1;
    const w = words[i].w;
    const end =
      i === words.length - 1 ||
      spk[i + 1] !== spk[i] ||
      breaks.includes(i) ||
      (/[।?!]$/.test(w) && n >= 3) ||
      (/,$/.test(w) && n >= 5) ||
      n >= 6;
    if (end) {
      out.push({ from, to: i, who: spk[i] });
      from = i + 1;
    }
  }
  return out;
};

const Stroked: React.FC<{ text: string; sw: number; stroke: string; fill: React.CSSProperties }> = ({ text, sw, stroke, fill }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: 0, top: 0, WebkitTextStroke: `${sw}px ${stroke}`, color: stroke }}>{text}</span>
    <span style={{ position: "relative", ...fill }}>{text}</span>
  </span>
);

const clean = (w: string) => w.replace(/[!?,।'’]/g, "");

export const Captions: React.FC<{ top?: number }> = ({ top = 1190 }) => {
  const r = useReel();
  const f = useCurrentFrame();
  const chunks = chunksOf(r.tl.words, r.lines, r.breaks);
  // the first caption is on screen from frame 0, so the hook reads before a word is heard
  const k = chunks.findIndex((c, i) => {
    const a = i === 0 ? 0 : Math.max(0, r.tl.on(c.from) - 4);
    const next = chunks[i + 1];
    const late = r.tl.off(c.to) + 18;
    const b = next && r.tl.on(next.from) - 4 < late + 18 ? r.tl.on(next.from) - 4 : late;
    return f >= a && f < b;
  });
  if (k < 0) return null;
  const c = chunks[k];
  const a = k === 0 ? 0 : Math.max(0, r.tl.on(c.from) - 4);
  const inT = k === 0 ? 1 : ramp(f, a, a + 5);
  const W = c.who ? r.cast[c.who] : undefined;
  const ids = Array.from({ length: c.to - c.from + 1 }, (_, j) => c.from + j);
  return (
    <div style={{ position: "absolute", left: 46, right: 46, top, textAlign: "center", fontFamily: FONT, opacity: inT, transform: `translateY(${(1 - inT) * 16}px)` }}>
      {W ? (
        <div style={{ fontSize: 52, fontWeight: 900, marginBottom: 6 }}>
          <span style={{ display: "inline-block", width: 26, height: 26, borderRadius: 13, background: W.tag, marginRight: 14, border: "5px solid #FFFFFF", verticalAlign: "middle" }} />
          <Stroked text={W.name} sw={12} stroke="#0D0A12" fill={{ color: "#FFD9A0" }} />
        </div>
      ) : null}
      <div style={{ fontSize: 82, fontWeight: 900, lineHeight: 1.22 }}>
        {ids.map((i) => {
          const w = r.tl.words[i].w;
          const key = r.keys.some((x) => clean(w).includes(x));
          const now = f >= r.tl.on(i) && f < r.tl.off(i) + 3;
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 15px", transform: `translateY(${now ? -8 : 0}px) scale(${now ? 1.07 : 1})`, opacity: k === 0 || f >= r.tl.on(i) - 2 ? 1 : 0.55 }}>
              <Stroked
                text={w}
                sw={16}
                stroke="#0D0A12"
                fill={key ? { background: "linear-gradient(180deg,#FFE27A 0%,#FF9A3D 55%,#FF5E7E 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : { color: "#FFFFFF" }}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
};

const INK: Finish = { outline: "ink", shade: "soft" };

/** The whole reel: shots dissolving into each other, captions on top, one VO track. */
export const HorrorReel: React.FC<{ shots: React.FC[]; tl: Timeline; lines: Line[]; cast: Record<string, Who>; keys: string[]; audio: string; captionTop?: number; breaks?: number[]; /** Hard cuts between shots, except into the shots listed (they dissolve). */ cuts?: { dissolve: number[] } }> = ({
  shots,
  tl,
  lines,
  cast,
  keys,
  audio,
  captionTop,
  breaks,
  cuts,
}) => {
  const f = useCurrentFrame();
  return (
    <ReelCtx.Provider value={{ tl, lines, cast, keys, breaks }}>
      <FinishCtx.Provider value={INK}>
        <AbsoluteFill style={{ background: "#0E0B12" }}>
          {shots.map((Shot, i) => {
            const start = tl.shotStart[i];
            const end = tl.shotStart[i + 1] ?? tl.total + FADE;
            const cutIn = cuts !== undefined && !cuts.dissolve.includes(i);
            const cutOut = cuts !== undefined && !cuts.dissolve.includes(i + 1);
            if (f < start - (cutIn && i > 0 ? 0 : FADE) || f >= end + (cutOut ? 0 : FADE)) return null;
            const opacity = interpolate(f, [start - FADE, start + FADE, end - FADE, end + FADE], [i === 0 || cutIn ? 1 : 0, 1, 1, cutOut ? 1 : 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div key={start} style={{ position: "absolute", inset: 0, opacity }}>
                <ShotCtx.Provider value={{ start, end }}>
                  <Shot />
                </ShotCtx.Provider>
              </div>
            );
          })}
          <Captions top={captionTop} />
          <Audio src={staticFile(audio)} />
        </AbsoluteFill>
      </FinishCtx.Provider>
    </ReelCtx.Provider>
  );
};
