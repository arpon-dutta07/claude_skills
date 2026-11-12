import React from "react";
import { BN, C } from "./style";
import { Face } from "./Puppet";

const SW = 7;
const line = { stroke: C.ink, strokeWidth: SW, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export const Floor: React.FC<{ y?: number }> = ({ y = 1640 }) => (
  <g>
    <rect x={-40} y={y} width={1160} height={1960 - y} fill="url(#hFloor)" />
    <path d={`M-40 ${y} H1120`} fill="none" {...line} />
  </g>
);

export const Chair: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-190} y={56} width={44} height={214} fill="url(#hDeep)" {...line} />
    <rect x={146} y={56} width={44} height={214} fill="url(#hDeep)" {...line} />
    <rect x={-176} y={-440} width={352} height={456} rx={36} fill="url(#hDeep)" {...line} />
    <rect x={-136} y={-400} width={272} height={380} rx={20} fill={C.creamDim} {...line} strokeWidth={5} />
    <rect x={-214} y={0} width={428} height={58} rx={16} fill="url(#hTerra)" {...line} />
  </g>
);

export const ChairArms: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-222} y={-186} width={60} height={196} rx={18} fill="url(#hDeep)" {...line} />
    <rect x={162} y={-186} width={60} height={196} rx={18} fill="url(#hDeep)" {...line} />
    <rect x={-240} y={-208} width={96} height={38} rx={18} fill="url(#hTerra)" {...line} />
    <rect x={144} y={-208} width={96} height={38} rx={18} fill="url(#hTerra)" {...line} />
  </g>
);

export const Table: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x + 26} y={y + 20} width={24} height={h} fill={C.ink} />
    <rect x={x + w - 50} y={y + 20} width={24} height={h} fill={C.ink} />
    <rect x={x} y={y} width={w} height={32} rx={8} fill="url(#hTerra)" {...line} />
  </g>
);

export const Steam: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g fill="none" {...line} stroke={C.greyDark} strokeWidth={5}>
    <path d={`M${x - 18} ${y} q-14 -24 0 -46 t0 -46`} />
    <path d={`M${x + 16} ${y} q-14 -24 0 -46 t0 -46`} />
  </g>
);

export const Cup: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={82} ry={13} fill={C.cream} {...line} />
    <path d="M44 -60 q40 -6 34 22 q-6 22 -40 18" fill="none" {...line} />
    <path d="M-52 -74 H52 C52 -26 34 -8 0 -8 C-34 -8 -52 -26 -52 -74 Z" fill={C.cream} {...line} />
    <path d="M-50 -74 H50" fill="none" stroke={C.brickDeep} strokeWidth={13} />
  </g>
);

export const Rings: React.FC<{ x: number; y: number; c?: string; s?: number }> = ({ x, y, c = C.brick, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={c} strokeWidth={8} strokeLinecap="round">
    <path d="M-62 -30 q-22 30 0 60" />
    <path d="M-92 -50 q-34 50 0 100" />
    <path d="M62 -30 q22 30 0 60" />
    <path d="M92 -50 q34 50 0 100" />
  </g>
);

export const Win: React.FC<{ x: number; y: number; w: number; h: number; night?: boolean; grille?: boolean }> = ({
  x,
  y,
  w,
  h,
  night,
  grille = true,
}) => {
  const sw = w * 0.2;
  return (
    <g>
      <rect x={x - sw} y={y} width={sw} height={h} fill="url(#hMint)" {...line} />
      <rect x={x + w} y={y} width={sw} height={h} fill="url(#hMint)" {...line} />
      <rect x={x} y={y} width={w} height={h} fill={night ? C.night : C.mintPale} {...line} />
      {night ? (
        <g>
          <path
            d={`M${x + w * 0.72} ${y + h * 0.16} a${w * 0.13} ${w * 0.13} 0 1 0 ${w * 0.12} ${w * 0.2} a${w * 0.11} ${w * 0.11} 0 1 1 ${-w * 0.12} ${-w * 0.2} Z`}
            fill={C.cream}
          />
          {[
            [0.18, 0.18],
            [0.36, 0.34],
            [0.14, 0.52],
            [0.44, 0.14],
            [0.56, 0.5],
            [0.82, 0.66],
          ].map(([a, b]) => (
            <circle key={`${a}-${b}`} cx={x + w * a} cy={y + h * b} r={6} fill={C.cream} />
          ))}
        </g>
      ) : (
        <circle cx={x + w * 0.5} cy={y + h * 0.5} r={w * 0.14} fill={C.brick} opacity={0.82} />
      )}
      {grille ? (
        <g stroke={C.ink} strokeWidth={8}>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={x + w * f} y1={y} x2={x + w * f} y2={y + h} />
          ))}
          <line x1={x} y1={y + h * 0.5} x2={x + w} y2={y + h * 0.5} />
        </g>
      ) : null}
    </g>
  );
};

export const Calendar: React.FC<{ x: number; y: number; day: string; month: string; s?: number }> = ({
  x,
  y,
  day,
  month,
  s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-3)`}>
    <circle cx={0} cy={-122} r={9} fill={C.ink} />
    <rect x={-120} y={-112} width={240} height={270} rx={12} fill={C.cream} {...line} />
    <path d="M-120 -56 V-100 Q-120 -112 -108 -112 H108 Q120 -112 120 -100 V-56 Z" fill="url(#hBrick)" {...line} />
    <text x={0} y={-68} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={40} fill={C.cream}>
      {month}
    </text>
    <text x={0} y={94} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={132} fill={C.ink}>
      {day}
    </text>
  </g>
);

export const Phone: React.FC<{
  id: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  rot?: number;
  screen?: string;
  children?: React.ReactNode;
}> = ({ id, x, y, w = 420, h = 800, rot = 0, screen = C.cream, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <clipPath id={id}>
      <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} rx={34} />
    </clipPath>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={52} fill={C.ink} {...line} />
    <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} rx={34} fill={screen} />
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);

export const Officer: React.FC<{ x: number; y: number; s?: number; mouth?: "open" | "line" }> = ({
  x,
  y,
  s = 1,
  mouth = "line",
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170 330 C-170 150 -90 112 0 112 C90 112 170 150 170 330 Z" fill="url(#hKhaki)" {...line} />
    <path d="M-52 118 L0 176 L52 118" fill="none" {...line} />
    <path d="M0 176 V330" fill="none" {...line} strokeWidth={5} />
    <rect x={-120} y={196} width={74} height={22} fill={C.ink} />
    <rect x={-160} y={134} width={70} height={24} rx={6} fill={C.brickDeep} {...line} strokeWidth={5} />
    <rect x={90} y={134} width={70} height={24} rx={6} fill={C.brickDeep} {...line} strokeWidth={5} />
    <rect x={-34} y={70} width={68} height={62} fill={C.skin} {...line} />
    <path d="M-92 -18 C-94 -80 94 -80 92 -18 C98 70 54 112 0 112 C-54 112 -98 70 -92 -18 Z" fill={C.skin} {...line} />
    <path d="M-110 -44 C-110 -150 110 -150 110 -44 Z" fill="url(#hKhaki)" {...line} />
    <path d="M-120 -44 H120 Q130 -22 96 -18 H-96 Q-130 -22 -120 -44 Z" fill={C.ink} {...line} />
    <circle cx={-38} cy={14} r={9} fill={C.ink} />
    <circle cx={38} cy={14} r={9} fill={C.ink} />
    <path d="M-52 56 Q-26 34 0 48 Q26 34 52 56 Q24 60 0 56 Q-24 60 -52 56 Z" fill={C.ink} />
    {mouth === "open" ? (
      <path d="M-20 68 h40 q2 24 -20 26 q-22 -2 -20 -26 Z" fill={C.brickDark} {...line} strokeWidth={5} />
    ) : (
      <path d="M-18 76 h36" fill="none" {...line} strokeWidth={6} />
    )}
  </g>
);

export const Portrait: React.FC<{ x: number; y: number; r?: number; mouth?: "worry" | "o"; brow?: "worry" | "up" }> = ({
  x,
  y,
  r = 130,
  mouth = "worry",
  brow = "worry",
}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.mintPale} {...line} />
    <g transform={`scale(${r / 168})`}>
      <Face look="dadu" mouth={mouth} eyes="wide" brow={brow} />
    </g>
  </g>
);

export const Thought: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g fill={C.cream} {...line} strokeWidth={5}>
    <circle cx={x} cy={y} r={11} />
    <circle cx={x + 28} cy={y - 26} r={17} />
    <circle cx={x + 66} cy={y - 62} r={25} />
  </g>
);

export const QMark: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={C.brick} strokeWidth={17} strokeLinecap="round">
    <path d="M-44 -72 C-44 -130 50 -130 50 -70 C50 -30 0 -32 0 18" />
    <circle cx={0} cy={66} r={7} fill={C.brick} />
  </g>
);

export const Cross: React.FC<{ x: number; y: number; r?: number; a?: number; b?: number }> = ({
  x,
  y,
  r = 150,
  a = 1,
  b = 1,
}) => (
  <g stroke={C.brick} strokeWidth={r / 6.5} strokeLinecap="round" fill="none">
    {a > 0 ? (
      <path
        pathLength={1}
        strokeDasharray={`${a} 1`}
        d={`M${x - r} ${y - r * 0.92} Q${x} ${y - r * 0.1} ${x + r} ${y + r}`}
      />
    ) : null}
    {b > 0 ? (
      <path
        pathLength={1}
        strokeDasharray={`${b} 1`}
        d={`M${x + r} ${y - r} Q${x + r * 0.06} ${y + r * 0.06} ${x - r} ${y + r * 0.94}`}
      />
    ) : null}
  </g>
);

export const Topor: React.FC = () => (
  <g>
    <path d="M-52 52 L-14 -66 Q0 -82 14 -66 L52 52 Z" fill={C.cream} {...line} />
    <path d="M-44 28 q11 -18 22 0 q11 -18 22 0 q11 -18 22 0 q11 -18 22 0" fill="none" {...line} strokeWidth={5} />
    <path d="M-30 -8 q7 -14 15 0 q7 -14 15 0 q7 -14 15 0 q7 -14 15 0" fill="none" {...line} strokeWidth={5} />
    <rect x={-64} y={48} width={128} height={22} rx={10} fill="url(#hBrick)" {...line} />
  </g>
);

export const Saline: React.FC = () => (
  <g>
    <path d="M0 -76 V-62" fill="none" {...line} />
    <path d="M-40 -60 H40 Q50 -60 50 -48 V10 Q50 34 26 40 H-26 Q-50 34 -50 10 V-48 Q-50 -60 -40 -60 Z" fill={C.cream} {...line} />
    <path d="M-48 -14 H48 V10 Q48 30 26 36 H-26 Q-48 30 -48 10 Z" fill={C.mintPale} />
    <path d="M0 40 V62 q0 12 16 12 h34" fill="none" {...line} strokeWidth={5} />
    <path d="M-26 -40 h18 M-26 -24 h18" fill="none" {...line} strokeWidth={5} />
  </g>
);

export const MiniPhone: React.FC = () => (
  <g>
    <rect x={-40} y={-72} width={80} height={144} rx={14} fill={C.ink} {...line} />
    <rect x={-29} y={-58} width={58} height={112} rx={6} fill={C.brick} />
    <circle cx={0} cy={-6} r={12} fill={C.cream} />
    <path d="M-18 40 q18 -32 36 0" fill={C.cream} />
  </g>
);

export const FD: React.FC<{ x: number; y: number; rot?: number; label: string; tear?: number }> = ({
  x,
  y,
  rot = 0,
  label,
  tear = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M-110 -150 H110 V-8 L84 6 L58 -10 L30 8 L0 -10 L-28 8 L-56 -8 L-84 8 L-110 -6 Z" fill={C.cream} {...line} />
    <g transform={`translate(${6 * tear} ${-2 + 36 * tear}) rotate(${5 * tear})`}>
      <path d="M-110 6 L-84 -8 L-56 8 L-28 -8 L0 10 L30 -8 L58 10 L84 -6 L110 8 V150 H-110 Z" fill={C.cream} {...line} />
      <path d="M-74 60 H74 M-74 96 H30" fill="none" {...line} stroke={C.greyDark} strokeWidth={6} />
    </g>
    <text x={0} y={-74} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={58} fill={C.ink}>
      {label}
    </text>
    <path d="M-74 -46 H74" fill="none" {...line} stroke={C.greyDark} strokeWidth={6} />
  </g>
);

export const Passbook: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-150} y={-104} width={300} height={208} rx={16} fill="url(#hTeal)" {...line} />
    <path d="M-106 -104 V104" fill="none" {...line} strokeWidth={5} />
    <rect x={-62} y={-44} width={176} height={88} rx={8} fill={C.cream} {...line} strokeWidth={5} />
  </g>
);

export const Files: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${i % 2 === 0 ? -5 : 7} ${-i * 42})`}>
        <rect x={-150} y={-42} width={300} height={42} rx={5} fill={i % 2 === 0 ? "url(#hTerra)" : C.mintPale} {...line} />
        <rect x={-30} y={-30} width={60} height={18} fill={C.cream} {...line} strokeWidth={4} />
      </g>
    ))}
  </g>
);

export const Specs: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill={C.cream} fillOpacity={0.5} {...line} strokeWidth={6}>
    <circle cx={-44} cy={0} r={34} />
    <circle cx={44} cy={0} r={34} />
    <path d="M-10 -4 q10 -9 20 0 M-78 -6 l-34 -16 M78 -6 l34 -16" fill="none" />
  </g>
);

export const Tally: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 8 }) => (
  <g transform={`translate(${x} ${y})`} fill="none" {...line} strokeWidth={9}>
    {[0, 32, 64, 96].map((d, i) => (i < n ? <path key={d} d={`M${d} 0 V96`} /> : null))}
    {n >= 5 ? <path d="M-16 74 L114 18" /> : null}
    {[160, 192, 224].map((d, i) => (i + 5 < n ? <path key={d} d={`M${d} 0 V96`} /> : null))}
  </g>
);

export const Lock: React.FC<{ s?: number; closed?: number }> = ({ s = 1, closed = 1 }) => (
  <g transform={`scale(${s})`}>
    <path
      d="M-34 -8 V-34 a34 34 0 0 1 68 0 V-8"
      fill="none"
      {...line}
      strokeWidth={12}
      transform={`translate(0 ${(1 - closed) * -26})`}
    />
    <rect x={-56} y={-10} width={112} height={84} rx={14} fill="url(#hTeal)" {...line} />
    <circle cx={0} cy={26} r={11} fill={C.ink} />
  </g>
);

export const Sim: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-120 -170 H64 L120 -114 V170 H-120 Z" fill={C.cream} {...line} />
    <rect x={-74} y={-36} width={148} height={148} rx={18} fill="url(#hKhaki)" {...line} />
    <path d="M-74 2 H-24 V74 H-74 M74 2 H24 V74 H74 M-24 38 H24 M0 -36 V2 M0 74 V112" fill="none" {...line} strokeWidth={5} />
  </g>
);

export const Houses: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={-30} y={y - 500} width={310} height={500} fill="url(#hTerra)" {...line} />
    <rect x={280} y={y - 380} width={250} height={380} fill="url(#hMint)" {...line} />
    {[
      [30, 440],
      [150, 440],
      [30, 290],
      [150, 290],
      [330, 310],
      [430, 310],
      [330, 180],
      [430, 180],
    ].map(([a, b]) => (
      <rect key={`${a}-${b}`} x={a} y={y - b} width={70} height={100} fill={C.cream} {...line} strokeWidth={5} />
    ))}
    <path d={`M-40 ${y - 620} Q320 ${y - 520} 1120 ${y - 640}`} fill="none" {...line} strokeWidth={5} />
    <path d={`M-40 ${y - 590} Q360 ${y - 480} 1120 ${y - 600}`} fill="none" {...line} strokeWidth={5} />
  </g>
);

export const Thana: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-250} y={-400} width={500} height={400} fill="url(#hCream)" {...line} />
    <path d="M-290 -400 L0 -560 L290 -400 Z" fill="url(#hBrick)" {...line} />
    <rect x={-60} y={-190} width={120} height={190} rx={8} fill="url(#hDeep)" {...line} />
    <rect x={-200} y={-200} width={90} height={110} fill={C.mintPale} {...line} strokeWidth={5} />
    <rect x={110} y={-200} width={90} height={110} fill={C.mintPale} {...line} strokeWidth={5} />
    <rect x={-130} y={-372} width={260} height={92} rx={10} fill={C.cream} {...line} />
    <text x={0} y={-304} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={62} fill={C.ink}>
      থানা
    </text>
  </g>
);

export const Impact: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 300 }) => (
  <g stroke={C.brick} strokeWidth={13} strokeLinecap="round">
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      return (
        <line
          key={a}
          x1={x + Math.cos(a) * r}
          y1={y + Math.sin(a) * r * 1.2}
          x2={x + Math.cos(a) * (r + 62)}
          y2={y + Math.sin(a) * (r + 62) * 1.2}
        />
      );
    })}
  </g>
);

/** A door at the frame's right edge, seen from inside. Draw DoorEdge after anyone walking out through it. */
export const Door: React.FC<{ open?: number; sky?: string; outside?: React.ReactNode }> = ({
  open = 0,
  sky = C.mintPale,
  outside,
}) => {
  const fx = 1042 + (700 - 1042) * open;
  const ty = 842 + 58 * open;
  const a = 812 + (fx - 812) * 0.16;
  const b = 812 + (fx - 812) * 0.84;
  const py = (y: number, u: number): number => y + ((ty - 842) * u * (1640 - y)) / 798;
  const panel = (y0: number, y1: number): string =>
    `M${a} ${py(y0, 0.16)} L${b} ${py(y0, 0.84)} V${py(y1, 0.84)} L${a} ${py(y1, 0.16)} Z`;
  return (
    <g>
      <rect x={776} y={806} width={300} height={834} fill="url(#hDeep)" {...line} />
      <rect x={812} y={842} width={230} height={798} fill={sky} {...line} />
      {outside}
      <path d={`M812 842 L${fx} ${ty} V1640 H812 Z`} fill="url(#hTerra)" {...line} />
      <path d={`${panel(950, 1190)} ${panel(1270, 1560)}`} fill="none" {...line} strokeWidth={5} />
      <circle cx={812 + (fx - 812) * 0.9} cy={1230} r={11} fill={C.ink} />
    </g>
  );
};

export const DoorEdge: React.FC = () => <rect x={1042} y={806} width={40} height={834} fill="url(#hDeep)" {...line} />;

/** `m` may run past 60, so a spin through the hours is one interpolate. */
export const WallClock: React.FC<{ x: number; y: number; r?: number; h: number; m: number }> = ({ x, y, r = 84, h, m }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.cream} {...line} />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
      <path
        key={i}
        d={`M0 ${-r + 12} V${-r + (i % 3 === 0 ? 28 : 20)}`}
        transform={`rotate(${i * 30})`}
        fill="none"
        {...line}
        strokeWidth={5}
      />
    ))}
    <path d={`M0 0 V${-r * 0.52}`} transform={`rotate(${(h + m / 60) * 30})`} fill="none" {...line} strokeWidth={10} />
    <path d={`M0 0 V${-r * 0.76}`} transform={`rotate(${m * 6})`} fill="none" {...line} stroke={C.brick} strokeWidth={7} />
    <circle r={9} fill={C.ink} />
  </g>
);

/** Seat top at y. A seated Puppet at y - 72 with s 0.92 sits on it. */
export const Bench: React.FC<{ x?: number; y?: number; w?: number }> = ({ x = 540, y = 1432, w = 800 }) => {
  const l = x - w / 2;
  return (
    <g>
      <rect x={l + 56} y={y + 24} width={30} height={1640 - y - 24} fill={C.ink} />
      <rect x={l + w - 86} y={y + 24} width={30} height={1640 - y - 24} fill={C.ink} />
      <rect x={l + 62} y={y - 240} width={20} height={250} fill={C.ink} />
      <rect x={l + w - 82} y={y - 240} width={20} height={250} fill={C.ink} />
      <rect x={l} y={y - 250} width={w} height={48} rx={12} fill="url(#hTerra)" {...line} />
      <rect x={l} y={y - 182} width={w} height={48} rx={12} fill="url(#hTerra)" {...line} />
      <rect x={l - 16} y={y} width={w + 32} height={40} rx={12} fill="url(#hTerra)" {...line} />
    </g>
  );
};

export const Tree: React.FC<{ x: number; y: number; s?: number; fill?: string }> = ({ x, y, s = 1, fill = "url(#hMint)" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 0 Q-20 -200 -26 -350 H26 Q20 -200 34 0 Z" fill="url(#hDeep)" {...line} />
    <path
      d="M0 -760 C120 -780 200 -680 170 -600 C260 -560 250 -420 150 -400 C120 -320 -100 -320 -140 -400 C-250 -430 -250 -570 -170 -600 C-200 -690 -100 -790 0 -760 Z"
      fill={fill}
      {...line}
    />
  </g>
);

/** Wall blackboard. x, y are the top left. */
export const Blackboard: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode }> = ({
  x,
  y,
  w,
  h,
  children,
}) => (
  <g>
    <rect x={x - 22} y={y - 22} width={w + 44} height={h + 44} rx={12} fill="url(#hDeep)" {...line} />
    <rect x={x} y={y} width={w} height={h} rx={6} fill={C.tealDeep} {...line} />
    {children}
    <rect x={x + 30} y={y + h + 10} width={w - 60} height={20} rx={8} fill="url(#hTerra)" {...line} strokeWidth={5} />
  </g>
);

/** A school desk seen from the front, its top tilted to show what lies on it. y is the far edge of the top. */
export const SchoolDesk: React.FC<{ x: number; y: number; w: number; h?: number; depth?: number }> = ({
  x,
  y,
  w,
  h = 200,
  depth = 130,
}) => {
  const l = x - w / 2;
  const r = x + w / 2;
  const front = y + depth;
  return (
    <g>
      <rect x={l + 44} y={front} width={36} height={h + 30} fill={C.ink} />
      <rect x={r - 80} y={front} width={36} height={h + 30} fill={C.ink} />
      <rect x={l + 30} y={front + 24} width={w - 60} height={h * 0.56} fill="url(#hDeep)" {...line} />
      <path d={`M${l + 70} ${y} H${r - 70} L${r} ${front} H${l} Z`} fill="url(#hTerra)" {...line} />
      <rect x={l} y={front} width={w} height={32} rx={8} fill="url(#hTerra)" {...line} />
    </g>
  );
};

/** Lying flat. `open` 0 shut, 1 open, the cover swinging on the spine; `sy` squashes it for a desk seen from the front. */
export const Book: React.FC<{ x: number; y: number; s?: number; sy?: number; open?: number; cover?: string }> = ({
  x,
  y,
  s = 1,
  sy = 1,
  open = 0,
  cover = "url(#hTeal)",
}) => {
  const k = 1 - 2 * open;
  const page = (
    <g>
      <rect x={0} y={-124} width={186} height={248} rx={6} fill={C.cream} {...line} />
      <path
        d="M26 -88 H156 M26 -54 H156 M26 -20 H156 M26 14 H124 M26 48 H156 M26 82 H98"
        fill="none"
        {...line}
        stroke={C.greyDark}
        strokeWidth={6}
      />
    </g>
  );
  return (
    <g transform={`translate(${x - (1 - open) * 93 * s} ${y}) scale(${s} ${s * sy})`}>
      {open > 0 ? page : null}
      <g transform={`scale(${k} 1)`}>
        {k > 0 ? (
          <g>
            <rect x={0} y={-124} width={186} height={248} rx={8} fill={cover} {...line} />
            <path d="M26 -124 V124" fill="none" {...line} strokeWidth={5} />
          </g>
        ) : (
          page
        )}
      </g>
    </g>
  );
};

/** A hurricane lamp. y is the base, `flame` scales the fire, `flicker` is a -1 to 1 frame-driven wobble. */
export const Lantern: React.FC<{ x: number; y: number; s?: number; flame?: number; flicker?: number }> = ({
  x,
  y,
  s = 1,
  flame = 1,
  flicker = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-62 -228 Q0 -306 62 -228" fill="none" {...line} strokeWidth={6} />
    <path d="M-44 -64 C-76 -112 -66 -172 -32 -204 H32 C66 -172 76 -112 44 -64 Z" fill={C.cream} fillOpacity={0.6} {...line} />
    <rect x={-44} y={-222} width={88} height={22} rx={8} fill="url(#hTeal)" {...line} />
    <path d="M-62 -214 V-40 M62 -214 V-40" fill="none" {...line} strokeWidth={5} />
    <rect x={-76} y={-62} width={152} height={62} rx={16} fill="url(#hTeal)" {...line} />
    <g transform={`translate(0 -72) scale(${flame * (1 + flicker * 0.05)} ${flame * (1 + flicker * 0.09)})`}>
      <path d="M0 -92 C38 -48 38 -6 0 0 C-38 -6 -38 -48 0 -92 Z" fill={C.brick} {...line} strokeWidth={4} />
      <path d="M0 -54 C18 -32 18 -6 0 -3 C-18 -6 -18 -32 0 -54 Z" fill={C.khaki} />
    </g>
  </g>
);

/** Two-storey school front. y is the ground, x the centre. */
export const School: React.FC<{ x: number; y: number; sign?: string }> = ({ x, y, sign = "উচ্চ বিদ্যালয়" }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-430} y={-520} width={860} height={520} fill="url(#hCream)" {...line} />
    <path d="M-462 -520 H462 L430 -566 H-430 Z" fill="url(#hBrick)" {...line} />
    {[-340, -210, 210, 340].flatMap((a) =>
      [-446, -210].map((b) => (
        <g key={`${a}${b}`}>
          <path d={`M${a - 46} ${b + 130} V${b + 30} Q${a} ${b - 34} ${a + 46} ${b + 30} V${b + 130} Z`} fill={C.mintPale} {...line} />
          <path d={`M${a} ${b} V${b + 130} M${a - 46} ${b + 66} H${a + 46}`} fill="none" {...line} strokeWidth={5} />
        </g>
      )),
    )}
    <rect x={-120} y={-420} width={240} height={420} fill="url(#hTerra)" {...line} />
    <path d="M-150 -420 L0 -520 L150 -420 Z" fill="url(#hBrick)" {...line} />
    <path d="M-66 0 V-180 Q0 -270 66 -180 V0 Z" fill="url(#hDeep)" {...line} />
    <rect x={-200} y={-352} width={400} height={84} rx={10} fill={C.cream} {...line} />
    <text x={0} y={-292} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={52} fill={C.ink}>
      {sign}
    </text>
    <path d="M0 -520 V-700" fill="none" {...line} />
  </g>
);

/** Flags on a string, `show` 0 to 1 running along it. */
export const Bunting: React.FC<{ x0: number; y0: number; x1: number; y1: number; sag?: number; n?: number; show?: number }> = ({
  x0,
  y0,
  x1,
  y1,
  sag = 70,
  n = 13,
  show = 1,
}) => {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 + sag * 2;
  const at = (t: number): [number, number] => [
    (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1,
    (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1,
  ];
  const fills = ["url(#hBrick)", "url(#hTeal)", "url(#hKhaki)", C.cream];
  return (
    <g>
      <path d={`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`} fill="none" {...line} strokeWidth={5} />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        if (t > show) return null;
        const [a, b] = at(t);
        return <path key={i} d={`M${a - 26} ${b} H${a + 26} L${a} ${b + 58} Z`} fill={fills[i % 4]} {...line} strokeWidth={5} />;
      })}
    </g>
  );
};
