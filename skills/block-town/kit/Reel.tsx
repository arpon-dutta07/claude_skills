import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { FPS, TimelineContext, type ReelTimeline, type VoWord } from "../story-kit/reel";
import { BN } from "../story-kit/style";
import { Finish } from "./Overlay";

// Town reels cut hard (1 to 3 s rhythm) with a 6-frame snap: the new shot lands 5% big and
// settles behind a soft white flash. Word captions come straight from the VO word times.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#231C18";
const land = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 220, mass: 0.6 } }));

type Group = { from: number; to: number };
const groupWords = (words: VoWord[], max = 3): Group[] => {
  const groups: Group[] = [];
  let start = 0;
  words.forEach((w, i) => {
    if (/[।,?!:;"”’]$/.test(w.w) || i - start + 1 >= max || i === words.length - 1) {
      groups.push({ from: start, to: i });
      start = i + 1;
    }
  });
  return groups;
};
const clean = (w: string) => w.replace(/^["“‘']+/, "").replace(/[।,;:"”’']+$/, "");

const Captions: React.FC<{ words: VoWord[]; t: ReelTimeline; y: number }> = ({ words, t, y }) => {
  const f = useCurrentFrame();
  const groups = React.useMemo(() => groupWords(words), [words]);
  const gi = groups.findIndex((g, i) => {
    const next = groups[i + 1];
    return f >= t.on(g.from) - 1 && f <= Math.min(t.off(g.to) + 14, next ? t.on(next.from) - 1 : Infinity);
  });
  if (gi < 0) return null;
  const g = groups[gi];
  const items: React.ReactNode[] = [];
  for (let i = g.from; i <= g.to; i++) {
    const at = t.on(i) - 1;
    if (f < at) break;
    const current = i === g.to || f < t.on(i + 1) - 1;
    const k = land(f, at);
    items.push(
      <span
        key={i}
        style={{
          display: "inline-block",
          margin: "0 16px",
          scale: `${0.55 + 0.45 * k}`,
          color: current ? "#FFD23F" : "#FFFFFF",
          WebkitTextStroke: `17px ${INK}`,
          paintOrder: "stroke fill",
          textShadow: `0 7px 0 ${INK}`,
        }}
      >
        {clean(words[i].w)}
      </span>,
    );
  }
  return (
    <div style={{ position: "absolute", left: 40, width: 1000, top: y, textAlign: "center", fontFamily: BN, fontWeight: 800, fontSize: 104, lineHeight: 1.3 }}>
      {items}
    </div>
  );
};

/**
 * shots: one component per shot; each reads the absolute frame (useCurrentFrame) and cues from `on(i)`.
 * captionY: caption top per shot (default 1500, lower body). Put it where no face is.
 * noCaption: shot indexes with captions off (hook card on screen, silent beat).
 */
export const TownReel: React.FC<{
  shots: React.FC[];
  timeline: ReelTimeline;
  words: VoWord[];
  audio: string;
  captionY?: Record<number, number>;
  noCaption?: number[];
}> = ({ shots, timeline, words, audio, captionY = {}, noCaption = [] }) => {
  const f = useCurrentFrame();
  let i = 0;
  timeline.shotStart.forEach((s, n) => {
    if (f >= s) i = n;
  });
  const Shot = shots[Math.min(i, shots.length - 1)];
  const start = timeline.shotStart[i];
  const snap = i === 0 ? 0 : 1 - interpolate(f, [start, start + 6], [0, 1], clamp);
  return (
    <TimelineContext.Provider value={timeline}>
      <AbsoluteFill style={{ background: "#1A2140", overflow: "hidden" }}>
        <AbsoluteFill style={{ scale: `${1 + 0.05 * snap}` }}>
          <Shot />
        </AbsoluteFill>
        <Finish />
        {noCaption.includes(i) ? null : <Captions words={words} t={timeline} y={captionY[i] ?? 1500} />}
        {snap > 0 ? <AbsoluteFill style={{ background: "#FFFFFF", opacity: 0.35 * snap }} /> : null}
        <Audio src={staticFile(audio)} />
      </AbsoluteFill>
    </TimelineContext.Provider>
  );
};
