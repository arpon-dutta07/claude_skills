import type React from "react";
import { noise2D } from "@remotion/noise";
import type { IconName } from "./types";

/**
 * Hand-drawn line icons, one style for all: 100x100 viewBox, round caps, a single
 * stroke colour plus small filled accents. No emoji: they render differently on
 * every phone and read as generated.
 *
 * `draw` (0..1) reveals the strokes like a pen line; `frame` drives the flame flicker.
 */

type IconProps = {
  readonly name: IconName;
  readonly size: number;
  readonly color: string;
  readonly accent: string;
  readonly draw: number;
  readonly frame: number;
};

const strokeProps = (color: string, draw: number) =>
  ({
    fill: "none",
    stroke: color,
    strokeWidth: 6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: 1 - draw,
  }) as const;

/** Small filled marks appear once the outline is mostly drawn. */
const dotOpacity = (draw: number) => Math.min(1, Math.max(0, (draw - 0.6) / 0.4));

const Diya: React.FC<Omit<IconProps, "name" | "size">> = ({ color, accent, draw, frame }) => {
  const sp = strokeProps(color, draw);
  // Flame breathes a little, driven by deterministic noise.
  const flick = noise2D("diya-flame", frame / 9, 0);
  const flameScaleY = 1 + flick * 0.09;
  const flameSkew = noise2D("diya-flame", 0, frame / 11) * 5;
  return (
    <>
      {/* Clay bowl with the spout rising to the right, and a short foot. */}
      <path {...sp} d="M10 56 L78 56 L93 45 C89 63 72 76 50 76 C29 76 14 68 10 56 Z" />
      <path {...sp} d="M40 76 L38 86 L62 86 L60 76" />
      <g opacity={dotOpacity(draw)} fill={color}>
        <circle cx={30} cy={65} r={2.6} />
        <circle cx={45} cy={68} r={2.6} />
        <circle cx={60} cy={67} r={2.6} />
      </g>
      {/* Flame sits on the wick at the spout. */}
      <g
        opacity={dotOpacity(draw)}
        style={{
          transformOrigin: "89px 44px",
          transform: `skewX(${flameSkew}deg) scaleY(${flameScaleY})`,
        }}
      >
        <path d="M89 12 C97 23 99 33 89 44 C79 33 81 23 89 12 Z" fill={accent} />
        <path d="M89 24 C93 30 94 35 89 41 C84 35 85 30 89 24 Z" fill="#FFF3C4" />
      </g>
    </>
  );
};

const Eye: React.FC<Omit<IconProps, "name" | "size">> = ({ color, draw }) => {
  const sp = strokeProps(color, draw);
  return (
    <>
      {/* The long, lifted outer corner of a Kumartuli protima eye. */}
      <path {...sp} d="M8 56 C24 36 60 31 82 44 L96 37" />
      <path {...sp} d="M8 56 C28 69 62 68 82 46" />
      <path {...sp} strokeWidth={4.5} d="M14 32 C34 17 66 15 92 27" />
      <g opacity={dotOpacity(draw)}>
        <circle cx={46} cy={51} r={11.5} fill={color} />
        <circle cx={46} cy={51} r={5} fill="#1B1022" />
        <circle cx={42} cy={47} r={2.2} fill="#FFF6DF" />
      </g>
    </>
  );
};

const Dhak: React.FC<Omit<IconProps, "name" | "size">> = ({ color, draw }) => {
  const sp = strokeProps(color, draw);
  // Long, thin feathers of the plume, rooted at the drum's left shoulder and leaning out.
  const feather = "M26 52 C21 42 20 30 24 16 C30 29 31 42 26 52 Z";
  return (
    <>
      <g>
        <path {...sp} strokeWidth={4.5} d={feather} transform="rotate(-34 26 52)" />
        <path {...sp} strokeWidth={4.5} d={feather} transform="rotate(-8 26 52)" />
        <path {...sp} strokeWidth={4.5} d={feather} transform="rotate(18 26 52)" />
      </g>
      {/* A barrel lying on its side: a drum head at each end, two rope bands. */}
      <ellipse {...sp} cx={17} cy={72} rx={6} ry={17} />
      <ellipse {...sp} cx={83} cy={72} rx={6} ry={17} />
      <path {...sp} d="M17 55 C38 49 62 49 83 55" />
      <path {...sp} d="M17 89 C38 95 62 95 83 89" />
      <path {...sp} strokeWidth={4} d="M36 51 C33 64 33 80 36 93 M64 51 C67 64 67 80 64 93" />
      {/* The thin cane stick resting across the far end. */}
      <path {...sp} strokeWidth={4.5} d="M58 46 L94 26" />
      <circle cx={94} cy={26} r={4} fill={color} opacity={dotOpacity(draw)} />
    </>
  );
};

const Alpona: React.FC<Omit<IconProps, "name" | "size">> = ({ color, draw }) => {
  const sp = strokeProps(color, draw);
  const petal = "M50 41 C43 32 43 19 50 8 C57 19 57 32 50 41 Z";
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} {...sp} strokeWidth={4.5} d={petal} transform={`rotate(${i * 45} 50 50)`} />
      ))}
      <circle {...sp} strokeWidth={4.5} cx={50} cy={50} r={7} />
      <g opacity={dotOpacity(draw)} fill={color}>
        <circle cx={50} cy={50} r={2.6} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = ((i * 45 + 22.5) * Math.PI) / 180;
          return <circle key={i} cx={50 + Math.sin(a) * 33} cy={50 - Math.cos(a) * 33} r={2.8} />;
        })}
      </g>
    </>
  );
};

const Lotus: React.FC<Omit<IconProps, "name" | "size">> = ({ color, draw }) => {
  const sp = strokeProps(color, draw);
  return (
    <>
      <path {...sp} d="M50 74 C39 60 39 40 50 22 C61 40 61 60 50 74 Z" />
      <path {...sp} d="M50 74 C34 72 21 60 17 42 C33 45 45 56 50 74 Z" />
      <path {...sp} d="M50 74 C66 72 79 60 83 42 C67 45 55 56 50 74 Z" />
      <path {...sp} d="M16 82 C30 77 70 77 84 82" />
    </>
  );
};

const Comment: React.FC<Omit<IconProps, "name" | "size">> = ({ color, draw }) => {
  const sp = strokeProps(color, draw);
  return (
    <>
      <path
        {...sp}
        d="M22 18 H78 C86 18 92 24 92 32 V58 C92 66 86 72 78 72 H48 L28 88 L31 72 H22 C14 72 8 66 8 58 V32 C8 24 14 18 22 18 Z"
      />
      <g opacity={dotOpacity(draw)} fill={color}>
        <circle cx={33} cy={45} r={5} />
        <circle cx={50} cy={45} r={5} />
        <circle cx={67} cy={45} r={5} />
      </g>
    </>
  );
};

const Heart: React.FC<Omit<IconProps, "name" | "size">> = ({ color, draw }) => {
  const sp = strokeProps(color, draw);
  const d = "M50 86 C22 66 8 48 13 32 C18 16 40 13 50 30 C60 13 82 16 87 32 C92 48 78 66 50 86 Z";
  return (
    <>
      {/* Fills in once the outline is drawn. */}
      <path d={d} fill={color} opacity={dotOpacity(draw)} />
      <path {...sp} d={d} />
    </>
  );
};

/** The clay dhunuchi: a bowl on a short stem, embers at the rim, smoke curling up. */
const Dhunuchi: React.FC<Omit<IconProps, "name" | "size">> = ({ color, accent, draw, frame }) => {
  const sp = strokeProps(color, draw);
  const drift = noise2D("dhunuchi-smoke", frame / 20, 0) * 4;
  return (
    <>
      <path {...sp} d="M14 52 H86 C82 68 68 76 50 76 C32 76 18 68 14 52 Z" />
      <path {...sp} d="M43 76 L41 86 M57 76 L59 86 M32 89 H68" />
      <g opacity={dotOpacity(draw)} fill={accent}>
        <circle cx={34} cy={49} r={4} />
        <circle cx={50} cy={47} r={5} />
        <circle cx={66} cy={49} r={4} />
      </g>
      <g style={{ translate: `${drift}px 0` }}>
        <path {...sp} strokeWidth={4.5} d="M42 42 C33 34 49 27 41 18 C37 13 41 8 46 5" />
        <path {...sp} strokeWidth={4.5} d="M60 42 C69 34 53 26 62 16" />
      </g>
    </>
  );
};

/** An open sindoor bowl with a heap of red powder and a few specks in the air. */
const Sindoor: React.FC<Omit<IconProps, "name" | "size">> = ({ color, draw }) => {
  const sp = strokeProps(color, draw);
  const red = "#E63946";
  return (
    <>
      <g opacity={dotOpacity(draw)} fill={red}>
        <path d="M24 56 C30 36 70 36 76 56 Z" />
        <circle cx={34} cy={26} r={3.5} />
        <circle cx={52} cy={18} r={4} />
        <circle cx={68} cy={28} r={3} />
      </g>
      <ellipse {...sp} cx={50} cy={58} rx={36} ry={8} />
      <path {...sp} d="M14 58 C16 78 32 88 50 88 C68 88 84 78 86 58" />
    </>
  );
};

/** Bisorjon: a lit diya floating away on the water. */
const Bisorjon: React.FC<Omit<IconProps, "name" | "size">> = ({ color, accent, draw, frame }) => {
  const sp = strokeProps(color, draw);
  const bob = Math.sin(frame / 14) * 2;
  const flick = 1 + noise2D("bisorjon-flame", frame / 9, 0) * 0.09;
  return (
    <>
      <g style={{ translate: `0 ${bob}px` }}>
        <path {...sp} d="M24 58 H70 L80 50 C77 63 65 70 50 70 C36 70 27 65 24 58 Z" />
        <g opacity={dotOpacity(draw)} style={{ transformOrigin: "76px 48px", transform: `scaleY(${flick})` }}>
          <path d="M76 22 C83 31 85 39 76 48 C67 39 69 31 76 22 Z" fill={accent} />
          <path d="M76 32 C79 37 80 41 76 45 C72 41 73 37 76 32 Z" fill="#FFF3C4" />
        </g>
      </g>
      <path {...sp} strokeWidth={4.5} d="M6 78 C14 72 22 84 30 78 C38 72 46 84 54 78 C62 72 70 84 78 78 C86 72 92 80 96 78" />
      <path {...sp} strokeWidth={4.5} d="M22 90 C30 85 38 95 46 90 C54 85 62 95 70 90" />
    </>
  );
};

/** Follow: a person with a plus. */
const Follow: React.FC<Omit<IconProps, "name" | "size">> = ({ color, draw }) => {
  const sp = strokeProps(color, draw);
  return (
    <>
      <circle {...sp} cx={38} cy={34} r={15} />
      <path {...sp} d="M10 86 C10 66 22 56 38 56 C54 56 66 66 66 86" />
      <path {...sp} d="M82 30 V54 M70 42 H94" />
    </>
  );
};

const ICONS: Record<IconName, React.FC<Omit<IconProps, "name" | "size">>> = {
  diya: Diya,
  eye: Eye,
  dhak: Dhak,
  alpona: Alpona,
  lotus: Lotus,
  comment: Comment,
  heart: Heart,
  dhunuchi: Dhunuchi,
  sindoor: Sindoor,
  bisorjon: Bisorjon,
  follow: Follow,
};

export const LineIcon: React.FC<IconProps> = ({ name, size, ...rest }) => {
  const Icon = ICONS[name];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", flexShrink: 0 }}>
      <Icon {...rest} />
    </svg>
  );
};
