import React from "react";
import { spring } from "remotion";
import { BN } from "../story-kit/style";
import { FPS } from "../story-kit/reel";

// 2D layer over the 3D shot: captions, hook card, stamp, speech bubble. Sticker style:
// heavy Bangla type, ink stroke, a hard offset shadow, no glow.

const INK = "#231C18";
const land = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 220, mass: 0.6 } }));

const sticker = (size: number, color = "#FFFFFF"): React.CSSProperties => ({
  fontFamily: BN,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.3,
  color,
  WebkitTextStroke: `${Math.round(size * 0.16)}px ${INK}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${Math.round(size * 0.07)}px 0 ${INK}`,
});

/** Word caption: words so far, the current one in yellow. Static version for stills; BlockReel3D drives it from VO. */
export const Caption: React.FC<{ words: string[]; current: number; y?: number; f?: number; at?: number[] }> = ({ words, current, y = 1500, f, at }) => (
  <div style={{ position: "absolute", left: 40, width: 1000, top: y, textAlign: "center" }}>
    {words.map((w, i) => {
      const k = f !== undefined && at ? land(f, at[i]) : 1;
      if (k <= 0) return null;
      return (
        <span key={i} style={{ ...sticker(104, i === current ? "#FFD23F" : "#FFFFFF"), display: "inline-block", margin: "0 16px", scale: `${0.55 + 0.45 * k}` }}>
          {w}
        </span>
      );
    })}
  </div>
);

export const HookCard: React.FC<{ lines: string[]; y?: number; accent?: number }> = ({ lines, y = 190, accent }) => (
  <div style={{ position: "absolute", left: 0, width: 1080, top: y, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
    {lines.map((l, i) => (
      <div
        key={l}
        style={{
          fontFamily: BN,
          fontWeight: 800,
          fontSize: i === 0 ? 92 : 78,
          color: INK,
          background: i === accent ? "#FFD23F" : "#FFF8EA",
          border: `8px solid ${INK}`,
          borderRadius: 22,
          padding: "4px 38px 14px",
          boxShadow: `0 12px 0 ${INK}`,
          rotate: `${i % 2 ? 1.2 : -1.2}deg`,
        }}
      >
        {l}
      </div>
    ))}
  </div>
);

export const Stamp: React.FC<{ text: string; x?: number; y: number; f: number; at: number; rot?: number; color?: string }> = ({ text, x = 540, y, f, at, rot = -8, color = "#D93A2B" }) => {
  const k = land(f, at);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", rotate: `${rot}deg`, scale: `${1.7 - 0.7 * k} ${k}`, opacity: Math.min(1, k * 2) }}>
      <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 120, color, background: "#FFF8EA", border: `12px solid ${color}`, borderRadius: 20, padding: "0 46px 14px", boxShadow: `0 14px 0 ${INK}`, whiteSpace: "nowrap" }}>
        {text}
      </div>
    </div>
  );
};

export const Bubble: React.FC<{ text: string; x: number; y: number; f: number; at: number; tail?: "left" | "right" | "down"; shout?: boolean; size?: number }> = ({
  text,
  x,
  y,
  f,
  at,
  tail = "down",
  shout,
  size = 84,
}) => {
  const k = land(f, at);
  if (k <= 0) return null;
  const bg = shout ? "#FFD23F" : "#FFF8EA";
  const tailX = tail === "left" ? "22%" : tail === "right" ? "78%" : "50%";
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: `${k}`, transformOrigin: `${tailX} 120%` }}>
      <div style={{ position: "relative", fontFamily: BN, fontWeight: 800, fontSize: size, color: INK, background: bg, border: `9px solid ${INK}`, borderRadius: shout ? 14 : 60, padding: "6px 46px 18px", boxShadow: `0 12px 0 ${INK}`, whiteSpace: "nowrap" }}>
        {text}
        <div style={{ position: "absolute", left: tailX, bottom: -46, translate: "-50% 0", width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: `46px solid ${INK}` }} />
        <div style={{ position: "absolute", left: tailX, bottom: -30, translate: "-50% 0", width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: `30px solid ${bg}` }} />
      </div>
    </div>
  );
};

/** Film finish over the 3D: soft vignette and fine grain, so it reads as one graded image. */
export const Finish: React.FC = () => (
  <>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 75% at 50% 45%, rgba(0,0,0,0) 58%, rgba(20,12,6,0.32) 100%)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
      <filter id="b3-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#b3-grain)" />
    </svg>
  </>
);
