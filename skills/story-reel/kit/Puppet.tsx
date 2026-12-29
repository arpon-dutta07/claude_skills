import React from "react";
import { C } from "./style";

// Cut-out puppet: rigid capsule limbs on ball joints. Every joint is one rotate(),
// so a pose today is the same data the animation will interpolate later.
const SW = 7;
const line = { stroke: C.ink, strokeWidth: SW, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export type Seg = { a: number; b: number };
export type Look = "dadu" | "prof" | "wife" | "young" | "son" | "boy" | "doctor" | "bou" | "girl" | "hawker";
export type Mouth = "line" | "open" | "o" | "worry" | "smile";
export type Eyes = "dot" | "wide" | "down" | "closed";
export type Brow = "calm" | "up" | "worry" | "angry";

export type FaceProps = { look?: Look; mouth?: Mouth; eyes?: Eyes; brow?: Brow };

export type PuppetProps = FaceProps & {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  lean?: number;
  tilt?: number;
  seated?: boolean;
  armL?: Seg;
  armR?: Seg;
  legL?: Seg;
  legR?: Seg;
  handL?: React.ReactNode;
  handR?: React.ReactNode;
  front?: React.ReactNode;
  over?: React.ReactNode;
};

const sleeveFor: Record<Look, string> = {
  dadu: "url(#hCream)",
  prof: "url(#hCream)",
  wife: C.skin,
  bou: C.skin,
  young: "url(#hBrick)",
  son: "url(#hTeal)",
  boy: "url(#hCream)",
  doctor: "url(#hCream)",
  girl: C.skin,
  hawker: "url(#hKhaki)",
};
const pantFor: Record<Look, string> = {
  dadu: "url(#hCream)",
  prof: "url(#hCream)",
  wife: "url(#hCream)",
  bou: "url(#hBrick)",
  young: "url(#hTeal)",
  son: "url(#hDeep)",
  boy: "url(#hTeal)",
  doctor: "url(#hDeep)",
  girl: "url(#hCream)",
  hawker: "url(#hDeep)",
};

const Arm: React.FC<{ x: number; y: number; seg: Seg; fill: string; hand?: React.ReactNode }> = ({
  x,
  y,
  seg,
  fill,
  hand,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${seg.a})`}>
    <rect x={-31} y={-28} width={62} height={200} rx={31} fill={fill} {...line} />
    <g transform={`translate(0 166) rotate(${seg.b})`}>
      <rect x={-27} y={-26} width={54} height={188} rx={27} fill={fill} {...line} />
      <g transform="translate(0 178)">
        <circle r={30} fill={C.skin} {...line} />
        <path d="M-14 -24 q-14 8 -12 24" fill="none" {...line} strokeWidth={5} />
        {hand}
      </g>
    </g>
  </g>
);

const Leg: React.FC<{ x: number; seg: Seg; fill: string }> = ({ x, seg, fill }) => (
  <g transform={`translate(${x} 0) rotate(${seg.a})`}>
    <rect x={-52} y={-24} width={104} height={240} rx={42} fill={fill} {...line} />
    <g transform={`translate(0 196) rotate(${seg.b})`}>
      <rect x={-46} y={-20} width={92} height={214} rx={34} fill={fill} {...line} />
      <ellipse cx={10} cy={206} rx={70} ry={23} fill="url(#hDeep)" {...line} />
    </g>
  </g>
);

const Hair: React.FC<{ look: Look }> = ({ look }) => {
  if (look === "dadu") {
    return (
      <g fill={C.grey} {...line}>
        <path d="M-92 -44 C-122 -28 -124 26 -98 42 C-92 18 -82 -14 -74 -46 Z" />
        <path d="M92 -44 C122 -28 124 26 98 42 C92 18 82 -14 74 -46 Z" />
        <path d="M-14 -106 q10 -22 28 -12" fill="none" />
      </g>
    );
  }
  if (look === "prof") {
    return (
      <path
        d="M-98 6 C-132 -120 -40 -150 28 -140 C110 -130 124 -50 98 6 C92 -44 56 -74 -14 -66 C-62 -60 -92 -34 -98 6 Z"
        fill={C.grey}
        {...line}
      />
    );
  }
  if (look === "bou") {
    return (
      <g {...line}>
        <circle cx={0} cy={-128} r={46} fill={C.ink} />
        <path
          d="M-98 34 C-128 -120 -30 -140 0 -122 C30 -140 128 -120 98 34 C92 -30 40 -88 0 -96 C-40 -88 -92 -30 -98 34 Z"
          fill={C.ink}
        />
        <path d="M0 -96 V-70" fill="none" stroke={C.brick} strokeWidth={8} />
      </g>
    );
  }
  if (look === "girl") {
    /* Two short bunches, kept outside x ±100 so they never cross an eye. */
    return (
      <g {...line}>
        <circle cx={-120} cy={-44} r={36} fill={C.ink} />
        <circle cx={120} cy={-44} r={36} fill={C.ink} />
        <circle cx={-102} cy={-62} r={12} fill={C.brick} strokeWidth={5} />
        <circle cx={102} cy={-62} r={12} fill={C.brick} strokeWidth={5} />
        <path
          d="M-96 -6 C-124 -120 -30 -146 34 -134 C112 -120 118 -40 96 -6 C78 -60 30 -88 -30 -68 C-60 -60 -86 -40 -96 -6 Z"
          fill={C.ink}
        />
      </g>
    );
  }
  if (look === "hawker") {
    /* Salt-and-pepper hair, a man near fifty. */
    return (
      <g {...line}>
        <path
          d="M-96 -6 C-124 -120 -30 -146 34 -134 C112 -120 118 -40 96 -6 C78 -60 30 -88 -30 -68 C-60 -60 -86 -40 -96 -6 Z"
          fill={C.greyDark}
        />
        <path d="M-90 -40 C-80 -66 -60 -80 -40 -84 M-30 -112 C0 -122 30 -120 56 -110 M86 -40 C80 -60 70 -72 56 -80" fill="none" stroke={C.grey} strokeWidth={6} />
      </g>
    );
  }
  if (look === "wife") {
    return (
      <g {...line}>
        <circle cx={118} cy={-30} r={50} fill={C.greyDark} />
        <path
          d="M-98 34 C-128 -120 -30 -140 0 -122 C30 -140 128 -120 98 34 C92 -30 40 -88 0 -96 C-40 -88 -92 -30 -98 34 Z"
          fill={C.greyDark}
        />
      </g>
    );
  }
  return (
    <path
      d="M-96 -6 C-124 -120 -30 -146 34 -134 C112 -120 118 -40 96 -6 C78 -60 30 -88 -30 -68 C-60 -60 -86 -40 -96 -6 Z"
      fill={C.ink}
      {...line}
    />
  );
};

export const Face: React.FC<FaceProps> = ({ look = "dadu", mouth = "line", eyes = "dot", brow = "calm" }) => {
  const bare = look === "young" || look === "son" || look === "boy" || look === "doctor" || look === "bou" || look === "girl" || look === "hawker";
  const specs = !bare;
  const browY = brow === "up" ? -62 : -46;
  const browPath = (side: 1 | -1) => {
    const x = side * 42;
    if (brow === "worry") return `M${x + side * 28} -42 Q${x} -56 ${x - side * 28} -66`;
    if (brow === "angry") return `M${x + side * 28} -68 Q${x} -62 ${x - side * 28} -38`;
    return `M${x - 28} ${browY} Q${x} ${browY - 14} ${x + 28} ${browY}`;
  };
  return (
    <g>
      <circle cx={-96} cy={8} r={22} fill={C.skin} {...line} />
      <circle cx={96} cy={8} r={22} fill={C.skin} {...line} />
      <path
        d="M-94 -24 C-96 -128 96 -128 94 -24 C100 62 54 114 0 114 C-54 114 -100 62 -94 -24 Z"
        fill={C.skin}
        {...line}
      />
      <Hair look={look} />
      <circle cx={-60} cy={46} r={21} fill={C.cheek} opacity={0.75} />
      <circle cx={60} cy={46} r={21} fill={C.cheek} opacity={0.75} />
      {eyes === "closed" || eyes === "down" ? (
        <g fill="none" {...line}>
          <path d="M-58 -2 q16 12 32 0" />
          <path d="M26 -2 q16 12 32 0" />
        </g>
      ) : (
        <g fill={C.ink}>
          <circle cx={-42} cy={-4} r={eyes === "wide" ? 12 : 9} />
          <circle cx={42} cy={-4} r={eyes === "wide" ? 12 : 9} />
        </g>
      )}
      {specs ? (
        <g fill={C.cream} fillOpacity={0.3} {...line} strokeWidth={6}>
          <circle cx={-42} cy={-4} r={35} />
          <circle cx={42} cy={-4} r={35} />
          <path d="M-7 -8 q7 -7 14 0" fill="none" />
          <path d="M-77 -8 L-96 -2 M77 -8 L96 -2" fill="none" />
        </g>
      ) : null}
      <g fill="none" {...line} stroke={bare ? C.ink : C.greyDark} strokeWidth={9}>
        <path d={browPath(-1)} />
        <path d={browPath(1)} />
      </g>
      <path d="M-4 18 q-12 20 2 26" fill="none" {...line} strokeWidth={5} />
      {look === "dadu" || look === "prof" ? (
        <path d="M-44 66 Q-20 44 0 56 Q20 44 44 66 Q18 62 0 66 Q-18 62 -44 66 Z" fill={C.grey} {...line} strokeWidth={5} />
      ) : null}
      {look === "hawker" ? (
        <path d="M-46 64 Q-22 46 0 56 Q22 46 46 64 Q20 64 0 62 Q-20 64 -46 64 Z" fill={C.ink} {...line} strokeWidth={5} />
      ) : null}
      {mouth === "line" ? <path d="M-18 84 h36" fill="none" {...line} strokeWidth={6} /> : null}
      {mouth === "smile" ? <path d="M-24 80 q24 20 48 0" fill="none" {...line} strokeWidth={6} /> : null}
      {mouth === "worry" ? <path d="M-24 90 q12 -14 24 -4 t24 -2" fill="none" {...line} strokeWidth={6} /> : null}
      {mouth === "open" ? <path d="M-22 76 h44 q2 30 -22 32 q-24 -2 -22 -32 Z" fill={C.brickDark} {...line} strokeWidth={6} /> : null}
      {mouth === "o" ? <ellipse cx={0} cy={90} rx={16} ry={20} fill={C.brickDark} {...line} strokeWidth={6} /> : null}
    </g>
  );
};

const Torso: React.FC<{ look: Look }> = ({ look }) => {
  if (look === "dadu") {
    return (
      <g>
        <path d="M-122 -320 Q0 -350 122 -320 L134 6 Q0 22 -134 6 Z" fill="url(#hCream)" {...line} />
        <path d="M-112 -322 L-40 -330 L0 -216 L40 -330 L112 -322 L126 8 Q0 22 -126 8 Z" fill="url(#hMint)" {...line} />
        <g stroke={C.tealDeep} strokeWidth={5} fill="none">
          <path d="M-122 -14 Q0 2 122 -14" />
          <path d="M-123 -30 Q0 -14 123 -30" />
        </g>
      </g>
    );
  }
  if (look === "prof") {
    return (
      <g>
        <path d="M-122 -320 Q0 -350 122 -320 L140 24 Q0 40 -140 24 Z" fill="url(#hCream)" {...line} />
        <path d="M0 -320 V-170" fill="none" {...line} strokeWidth={5} />
        <circle cx={14} cy={-280} r={6} fill={C.ink} />
        <circle cx={14} cy={-240} r={6} fill={C.ink} />
        <path d="M-122 -316 L-54 -326 L-96 24 L-140 24 Z" fill="url(#hTerra)" {...line} />
      </g>
    );
  }
  if (look === "bou") {
    return (
      <g>
        <path d="M-110 -320 Q0 -350 110 -320 L120 -110 Q0 -96 -120 -110 Z" fill="url(#hMint)" {...line} />
        <path d="M-150 30 Q-136 -130 -116 -130 L116 -130 Q136 -130 150 30 Q0 50 -150 30 Z" fill="url(#hBrick)" {...line} />
        <path d="M-146 4 Q0 24 146 4" fill="none" stroke={C.teal} strokeWidth={14} />
        <path d="M-92 -320 L-26 -326 L118 -96 L66 -60 Z" fill="url(#hBrick)" {...line} />
      </g>
    );
  }
  if (look === "wife") {
    return (
      <g>
        <path d="M-110 -320 Q0 -350 110 -320 L120 -110 Q0 -96 -120 -110 Z" fill="url(#hCream)" {...line} />
        <path d="M-150 30 Q-136 -130 -116 -130 L116 -130 Q136 -130 150 30 Q0 50 -150 30 Z" fill="url(#hCream)" {...line} />
        <path d="M-92 -320 L-26 -326 L118 -96 L66 -60 Z" fill="url(#hTeal)" {...line} />
      </g>
    );
  }
  if (look === "son") {
    return (
      <g>
        <path d="M-122 -320 Q0 -350 122 -320 L134 10 Q0 24 -134 10 Z" fill="url(#hTeal)" {...line} />
        <path d="M0 -270 V-6" fill="none" {...line} strokeWidth={5} />
        <circle cx={13} cy={-226} r={6} fill={C.ink} />
        <circle cx={13} cy={-156} r={6} fill={C.ink} />
        <circle cx={13} cy={-86} r={6} fill={C.ink} />
        <path d="M-52 -336 L0 -268 L52 -336 L28 -352 L0 -326 L-28 -352 Z" fill={C.cream} {...line} />
        <path d="M-133 -14 Q0 2 133 -14" fill="none" {...line} strokeWidth={12} />
      </g>
    );
  }
  if (look === "boy") {
    return (
      <g>
        <path d="M-122 -320 Q0 -350 122 -320 L134 10 Q0 24 -134 10 Z" fill="url(#hCream)" {...line} />
        <path d="M-20 -322 L20 -322 L36 -130 L0 -92 L-36 -130 Z" fill="url(#hBrick)" {...line} strokeWidth={5} />
        <path d="M-56 -338 L0 -286 L56 -338 L30 -354 L0 -326 L-30 -354 Z" fill={C.cream} {...line} />
      </g>
    );
  }
  if (look === "girl") {
    /* A mint frock with a cream collar and a brick sash. */
    return (
      <g>
        <path d="M-110 -320 Q0 -350 110 -320 L120 -130 L160 60 Q0 82 -160 60 L-120 -130 Z" fill="url(#hMint)" {...line} />
        <path d="M-122 -134 Q0 -116 122 -134" fill="none" stroke={C.brick} strokeWidth={14} />
        <path d="M-56 -338 L0 -290 L56 -338 L30 -354 L0 -326 L-30 -354 Z" fill={C.cream} {...line} />
      </g>
    );
  }
  if (look === "hawker") {
    /* Khaki half-shirt with a pocket, a cloth jhola on a strap from the left shoulder. */
    return (
      <g>
        <path d="M-122 -320 Q0 -350 122 -320 L134 10 Q0 24 -134 10 Z" fill="url(#hKhaki)" {...line} />
        <path d="M-52 -336 L0 -276 L52 -336 L28 -352 L0 -326 L-28 -352 Z" fill={C.khaki} {...line} />
        <path d="M0 -276 V0" fill="none" {...line} strokeWidth={5} />
        <circle cx={12} cy={-226} r={6} fill={C.ink} />
        <circle cx={12} cy={-150} r={6} fill={C.ink} />
        <rect x={-96} y={-246} width={64} height={70} rx={8} fill={C.khaki} {...line} strokeWidth={5} />
        <path d="M-108 -330 L150 -60" fill="none" stroke={C.ink} strokeWidth={26} strokeLinecap="round" />
        <path d="M-108 -330 L150 -60" fill="none" stroke={C.brickDeep} strokeWidth={14} strokeLinecap="round" />
        <path d="M86 -96 L236 -96 L224 62 Q160 78 96 62 Z" fill="url(#hTerra)" {...line} />
        <rect x={104} y={-122} width={40} height={40} rx={4} fill="url(#hBrick)" {...line} strokeWidth={5} transform="rotate(-8 124 -102)" />
        <rect x={146} y={-128} width={40} height={44} rx={4} fill="url(#hMint)" {...line} strokeWidth={5} transform="rotate(6 166 -106)" />
        <rect x={186} y={-120} width={36} height={38} rx={4} fill={C.cream} {...line} strokeWidth={5} />
      </g>
    );
  }
  if (look === "doctor") {
    return (
      <g>
        <path d="M-122 -320 Q0 -350 122 -320 L140 24 Q0 40 -140 24 Z" fill="url(#hTeal)" {...line} />
        <path d="M-20 -322 L20 -322 L36 -130 L0 -92 L-36 -130 Z" fill="url(#hBrick)" {...line} strokeWidth={5} />
        <path d="M-56 -338 L0 -286 L56 -338 L30 -354 L0 -326 L-30 -354 Z" fill={C.cream} {...line} />
        <path d="M-122 -320 L-46 -336 L-34 34 L-140 24 Z" fill="url(#hCream)" {...line} />
        <path d="M122 -320 L46 -336 L34 34 L140 24 Z" fill="url(#hCream)" {...line} />
        <path d="M-62 -334 C-84 -220 -52 -160 -74 -96" fill="none" {...line} strokeWidth={9} />
        <path d="M62 -334 C84 -220 52 -160 74 -96" fill="none" {...line} strokeWidth={9} />
        <circle cx={-76} cy={-82} r={19} fill={C.grey} {...line} strokeWidth={6} />
        <circle cx={76} cy={-82} r={12} fill={C.ink} />
      </g>
    );
  }
  return <path d="M-122 -320 Q0 -350 122 -320 L134 10 Q0 24 -134 10 Z" fill="url(#hBrick)" {...line} />;
};

const Muffler: React.FC = () => (
  <g>
    <path d="M-34 -326 L-70 -130 L-16 -116 L20 -316 Z" fill="url(#hBrick)" {...line} />
    <path d="M-62 -128 l-8 26 M-44 -124 l-8 26 M-26 -120 l-8 26" fill="none" {...line} strokeWidth={5} />
    <rect x={-78} y={-368} width={156} height={58} rx={28} fill="url(#hBrick)" {...line} />
  </g>
);

export const Puppet: React.FC<PuppetProps> = ({
  x,
  y,
  s = 1,
  flip,
  lean = 0,
  tilt = 0,
  seated,
  look = "dadu",
  armL = { a: 8, b: -6 },
  armR = { a: -8, b: 6 },
  legL = { a: 0, b: 0 },
  legR = { a: 0, b: 0 },
  handL,
  handR,
  front,
  over,
  mouth,
  eyes,
  brow,
}) => {
  const sleeve = sleeveFor[look];
  const pant = pantFor[look];
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean}) scale(${flip ? -s : s} ${s})`}>
      {seated ? (
        <g>
          <rect x={-114} y={40} width={100} height={236} rx={36} fill={pant} {...line} />
          <rect x={14} y={40} width={100} height={236} rx={36} fill={pant} {...line} />
          <ellipse cx={-70} cy={272} rx={70} ry={23} fill="url(#hDeep)" {...line} />
          <ellipse cx={70} cy={272} rx={70} ry={23} fill="url(#hDeep)" {...line} />
          <rect x={-140} y={-34} width={280} height={112} rx={50} fill={pant} {...line} />
        </g>
      ) : (
        <g>
          <Leg x={-62} seg={legL} fill={pant} />
          <Leg x={62} seg={legR} fill={pant} />
        </g>
      )}
      <Torso look={look} />
      <rect x={-30} y={-386} width={60} height={70} fill={C.skin} {...line} />
      {look === "dadu" ? <Muffler /> : null}
      <g transform={`translate(0 -372) rotate(${tilt}) translate(0 -112)`}>
        <Face look={look} mouth={mouth} eyes={eyes} brow={brow} />
      </g>
      {front}
      <Arm x={-128} y={-292} seg={armL} fill={sleeve} hand={handL} />
      <Arm x={128} y={-292} seg={armR} fill={sleeve} hand={handR} />
      {over}
    </g>
  );
};
