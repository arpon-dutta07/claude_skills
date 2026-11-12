import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSerifBengali";

const { fontFamily } = loadFont("normal", {
  weights: ["500", "700", "800"],
  subsets: ["bengali", "latin"],
});

export const BN = fontFamily;

export const C = {
  ink: "#2D2822",
  paper: "#E8DDC9",
  cream: "#F9F3E7",
  creamDim: "#E9DFCB",
  mint: "#86B69E",
  mintDark: "#6E9F87",
  mintPale: "#C9DCCB",
  teal: "#2F9A83",
  tealDeep: "#1F6F5F",
  brick: "#CC4629",
  brickDark: "#A83519",
  brickDeep: "#7E3C2C",
  terra: "#B4816C",
  terraDark: "#9A6B57",
  skin: "#E5B398",
  cheek: "#E58F7C",
  hl: "#EDB9A6",
  grey: "#C9C4B6",
  greyDark: "#8E897C",
  khaki: "#C9B583",
  khakiDark: "#AD9862",
  night: "#232B28",
} as const;

const Hatch: React.FC<{ id: string; bg: string; line: string; gap?: number; w?: number; rot?: number }> = ({
  id,
  bg,
  line,
  gap = 15,
  w = 3,
  rot = 45,
}) => (
  <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${rot})`}>
    <rect width={gap} height={gap} fill={bg} />
    <line x1={0} y1={0} x2={0} y2={gap} stroke={line} strokeWidth={w} />
  </pattern>
);

const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="wob" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves={2} seed={11} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="wobS" x="-6%" y="-10%" width="112%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={4} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <Hatch id="hMint" bg={C.mint} line={C.mintDark} />
      <Hatch id="hBrick" bg={C.brick} line={C.brickDark} />
      <Hatch id="hDeep" bg={C.brickDeep} line="#5F2B1F" gap={12} />
      <Hatch id="hTerra" bg={C.terra} line={C.terraDark} />
      <Hatch id="hCream" bg={C.cream} line="#DDD3BF" gap={13} />
      <Hatch id="hFloor" bg="#C9C0A8" line="#B3AA92" gap={20} />
      <Hatch id="hKhaki" bg={C.khaki} line={C.khakiDark} gap={13} />
      <Hatch id="hTeal" bg={C.teal} line={C.tealDeep} gap={13} />
      <Hatch id="hWall" bg="#DCD0B8" line="#CDC1A8" gap={24} rot={90} />
      <pattern id="bricks" width={180} height={104} patternUnits="userSpaceOnUse">
        <rect width={180} height={104} fill={C.brickDeep} />
        <rect x={4} y={4} width={172} height={44} rx={3} fill={C.terra} />
        <rect x={-86} y={56} width={172} height={44} rx={3} fill={C.terraDark} />
        <rect x={94} y={56} width={172} height={44} rx={3} fill={C.terra} />
      </pattern>
    </defs>
  </svg>
);

export const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(125% 74% at 50% 48%, #F0E6D3 0%, #EADFCB 48%, #DDD4BC 82%, #CDC7AE 100%)",
      }}
    />
    <AbsoluteFill
      style={{ background: "linear-gradient(to top, rgba(176,126,104,0.42) 0%, rgba(176,126,104,0) 22%)" }}
    />
    <AbsoluteFill
      style={{ background: "linear-gradient(to bottom, rgba(138,160,132,0.26) 0%, rgba(138,160,132,0) 22%)" }}
    />
    <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.46, mixBlendMode: "multiply" }}>
      <filter id="cloud" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0065" numOctaves={4} seed={23} />
        <feColorMatrix
          values="0 0 0 0 0.62  0 0 0 0 0.56  0 0 0 0 0.46  0.9 0.9 0 0 -0.62"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#cloud)" />
    </svg>
    <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.1, mixBlendMode: "multiply" }}>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={5} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Img src={staticFile("images/story-paper.jpg")} style={{ position: "absolute", width: "100%", height: "100%" }} />
      <Defs />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: "0 0",
          scale: `${width / 1080}`,
          fontFamily: BN,
          color: C.ink,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const Art: React.FC<{ children: React.ReactNode; zoom?: number; cx?: number; cy?: number }> = ({
  children,
  zoom = 1,
  cx = 540,
  cy = 1160,
}) => (
  <svg
    viewBox="0 0 1080 1920"
    width={1080}
    height={1920}
    style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
  >
    <g filter="url(#wob)">
      <g transform={`translate(${cx} ${cy}) scale(${zoom}) translate(${-cx} ${-cy})`}>{children}</g>
    </g>
  </svg>
);

export const Title: React.FC<{ y?: number; size?: number; children: React.ReactNode }> = ({
  y = 330,
  size = 86,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: 80,
      width: 920,
      top: y,
      textAlign: "center",
      fontSize: size,
      fontWeight: 800,
      lineHeight: 1.42,
    }}
  >
    {children}
  </div>
);

export const Hl: React.FC<{ children: React.ReactNode; p?: number }> = ({ children, p = 1 }) => (
  <span
    style={{
      backgroundImage: `linear-gradient(transparent 50%, ${C.hl} 50%, ${C.hl} 95%, transparent 95%)`,
      backgroundSize: `${p * 100}% 100%`,
      backgroundRepeat: "no-repeat",
      padding: "0 10px",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </span>
);

export const Tl: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = C.teal }) => (
  <span style={{ color: c }}>{children}</span>
);

export const Pill: React.FC<{ x?: number; y: number; bg?: string; size?: number; children: React.ReactNode }> = ({
  x = 540,
  y,
  bg = C.mintPale,
  size = 40,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% 0",
      background: bg,
      border: `5px solid ${C.ink}`,
      borderRadius: 44,
      padding: "6px 34px 12px",
      fontSize: size,
      fontWeight: 700,
      whiteSpace: "nowrap",
      boxShadow: "4px 5px 0 rgba(45,40,34,0.28)",
    }}
  >
    {children}
  </div>
);

export const Timer: React.FC<{ t: string; dot?: number; big?: boolean }> = ({ t, dot = 1, big }) => (
  <div
    style={{
      position: "absolute",
      left: 64,
      top: 232,
      display: "flex",
      alignItems: "center",
      gap: 14,
      background: C.cream,
      border: `5px solid ${C.ink}`,
      borderRadius: 40,
      padding: big ? "8px 34px 12px" : "4px 26px 8px",
      fontSize: big ? 50 : 36,
      fontWeight: 700,
      boxShadow: "4px 5px 0 rgba(45,40,34,0.28)",
    }}
  >
    <span
      style={{
        width: big ? 26 : 20,
        height: big ? 26 : 20,
        borderRadius: "50%",
        background: C.brick,
        opacity: dot,
        display: "inline-block",
      }}
    />
    {t}
  </div>
);

export const Bubble: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  tail?: number;
  size?: number;
  line?: string;
  children: React.ReactNode;
}> = ({ x, y, w, h, tail = 0.3, size = 52, line = C.ink, children }) => {
  const r = 48;
  const t = w * tail;
  const d = `M${r} 0 H${w - r} Q${w} 0 ${w} ${r} V${h - r} Q${w} ${h} ${w - r} ${h} H${t + 54} L${t - 6} ${h + 70} L${t} ${h} H${r} Q0 ${h} 0 ${h - r} V${r} Q0 0 ${r} 0 Z`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <svg
        viewBox={`0 0 ${w} ${h + 80}`}
        width={w}
        height={h + 80}
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <g filter="url(#wobS)">
          <path d={d} fill={C.ink} opacity={0.3} transform="translate(7 9)" />
          <path d={d} fill={C.cream} stroke={line} strokeWidth={7} strokeLinejoin="round" />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontSize: size,
          fontWeight: 700,
          lineHeight: 1.32,
          padding: "0 26px 6px",
        }}
      >
        <div>{children}</div>
      </div>
    </div>
  );
};

export const Card: React.FC<{
  y: number;
  n: string;
  icon: React.ReactNode;
  line?: string;
  children: React.ReactNode;
}> = ({ y, n, icon, line = C.ink, children }) => (
  <div
    style={{
      position: "absolute",
      left: 70,
      top: y,
      width: 800,
      height: 216,
      background: C.cream,
      border: `6px solid ${line}`,
      borderRadius: 30,
      boxShadow: "5px 7px 0 rgba(45,40,34,0.3)",
      display: "flex",
      alignItems: "center",
      gap: 34,
      padding: "0 34px",
      boxSizing: "border-box",
    }}
  >
    <div style={{ position: "absolute", left: 16, top: 6, fontSize: 34, fontWeight: 700 }}>{n}</div>
    <svg viewBox="-80 -80 160 160" width={160} height={160} style={{ overflow: "visible", flex: "none" }}>
      <g filter="url(#wobS)">{icon}</g>
    </svg>
    <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>
  </div>
);

export const Stamp: React.FC<{ x: number; y: number; rot?: number; size?: number; children: React.ReactNode }> = ({
  x,
  y,
  rot = -8,
  size = 66,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% 0",
      rotate: `${rot}deg`,
      border: `8px solid ${C.brick}`,
      borderRadius: 14,
      padding: "6px 30px 14px",
      fontSize: size,
      fontWeight: 800,
      color: C.brick,
      whiteSpace: "nowrap",
      background: "rgba(249,243,231,0.86)",
    }}
  >
    {children}
  </div>
);
