import React from "react";
import { random } from "remotion";
import { Fig, ramp, talkOpen, useReel, useShot } from "./reel";
import { Glow, Grad, rr } from "./sets";
import { poseT, Shape, shadeHex, turnedEye, type Pose } from "./Toon";

// Night rooms, hands and the ghost. 1080x1920 frame, pure functions of the frame.

const INK = "#1A1016";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Lamp flame flicker, about 0.8 to 1. */
export const flick = (f: number) => 0.9 + 0.06 * Math.sin(f / 3.1) + 0.05 * Math.sin(f / 1.7 + 2);

/** Darkness closing in around one point. */
export const Gloom: React.FC<{ x?: number; y?: number; r?: number; o?: number; c?: string }> = ({ x = 540, y = 800, r = 900, o = 0.85, c = "#04050C" }) => {
  const { start } = useShot();
  const id = `gl${start}`;
  return (
    <g>
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
          <stop offset="0.3" stopColor={c} stopOpacity={0} />
          <stop offset="1" stopColor={c} stopOpacity={o} />
        </radialGradient>
      </defs>
      <rect x={-1000} y={-1000} width={3080} height={3920} fill={`url(#${id})`} />
    </g>
  );
};

/** Drifting ground mist. */
export const Mist: React.FC<{ f: number; y: number; o?: number }> = ({ f, y, o = 0.25 }) => {
  const { start } = useShot();
  const id = `mi${start}${Math.round(y)}`;
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#C9D6F2" stopOpacity={0.9} />
          <stop offset="1" stopColor="#C9D6F2" stopOpacity={0} />
        </radialGradient>
      </defs>
      {range(6).map((i) => (
        <ellipse key={i} cx={((i * 260 + f * (0.7 + (i % 3) * 0.4)) % 1560) - 240} cy={y + (i % 3) * 46} rx={340} ry={80} fill={`url(#${id})`} />
      ))}
    </g>
  );
};

export const Lantern: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const k = flick(f);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow id={`lan${Math.round(x)}`} cx={0} cy={0} r={430 * k} c="#FFB55A" o={0.55 * k} />
      <path d="M-50,-60 C-70,-170 70,-170 50,-60" stroke="#3A2A22" strokeWidth={7} fill="none" />
      <Shape d="M-34,-92 H34 L44,-62 H-44 Z" fill="#6B4A33" />
      <path d="M-38,-60 C-62,-20 -56,30 -36,56 H36 C56,30 62,-20 38,-60 Z" fill="#FFE2A0" opacity={0.75} stroke={INK} strokeWidth={3} />
      <path d={`M-14,44 C-26,14 -6,0 ${Math.sin(f / 3) * 4},${-34 * k} C8,0 26,14 14,44 Z`} fill="#FF9A2E" />
      <path d="M-7,44 C-12,24 0,16 1,2 C6,18 12,26 7,44 Z" fill="#FFF3C4" />
      <path d="M-56,-62 V60 M56,-62 V60" stroke="#3A2A22" strokeWidth={6} />
      <Shape d={rr(-60, 56, 120, 44, 12)} fill="#7A3A2A" />
    </g>
  );
};

const MudWall: React.FC<{ id: string; warm?: boolean }> = ({ id, warm }) => (
  <g>
    <defs>
      <Grad id={id} a={warm ? "#6E4A38" : "#3A3F5E"} b={warm ? "#40282A" : "#20233C"} />
    </defs>
    <rect width={1080} height={1920} fill={`url(#${id})`} />
    {range(26).map((i) => (
      <path key={i} d={`M${random(`mx${i}`) * 1080},${200 + random(`my${i}`) * 1000} q${20 + random(`ml${i}`) * 40},${-10 + random(`mk${i}`) * 20} ${50 + random(`ml${i}`) * 60},0`} stroke={warm ? "#8A5F48" : "#4B5174"} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
    ))}
    <rect y={0} width={1080} height={70} fill={warm ? "#2E1C18" : "#15162A"} />
    {range(7).map((i) => (
      <rect key={i} x={i * 180 - 20} y={0} width={34} height={130} fill={warm ? "#38231C" : "#1B1C32"} />
    ))}
  </g>
);

/** Bilu's room, the bolted door behind on the right and a barred window on the left. */
export const Room: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <MudWall id="rmw" />
    <Shape d={rr(70, 330, 270, 330, 8)} fill="#4A3426" />
    <rect x={94} y={354} width={222} height={282} fill="#152347" />
    <circle cx={250} cy={430} r={34} fill="#E9EEFF" />
    <path d="M94,600 q50,-60 110,-20 q50,-40 112,0 V636 H94 Z" fill="#0C142B" />
    {[140, 190, 240, 290].map((x) => (
      <path key={x} d={`M${x - 10},354 V636`} stroke="#4A3426" strokeWidth={9} />
    ))}
    <Shape d="M690,280 H1010 V1250 H690 Z" fill="#33241D" />
    <Shape d="M716,306 H984 V1250 H716 Z" fill="#3F5A52" />
    <path d="M850,306 V1250" stroke="#1D2C2A" strokeWidth={8} />
    {[760, 805, 895, 940].map((x) => (
      <path key={x} d={`M${x},306 V1250`} stroke="#304740" strokeWidth={4} />
    ))}
    <Shape d={rr(726, 700, 248, 34, 8)} fill="#7A5236" />
    <rect x={716} y={1240} width={268} height={8} fill="#BFD2FF" opacity={0.8} />
    <rect y={1250} width={1080} height={700} fill="#1A1526" />
    <Glow id="rml" cx={470} cy={520} r={620} c="#FFB55A" o={0.26 * flick(f)} />
  </g>
);

/**
 * The bolted door from inside. Two feet block the moonlight under it.
 * `sound` draws the call coming through, `shake` rattles the planks, `glow` brightens the gap.
 */
export const DoorIn: React.FC<{ f: number; sound?: number; shake?: number; feet?: number; glow?: number }> = ({ f, sound = 0, shake = 0, feet = 1, glow = 1 }) => {
  const dx = Math.sin(f * 2.3) * 7 * shake;
  const boltY = 640 + Math.abs(Math.sin(f * 1.9)) * -8 * shake;
  return (
    <g>
      <MudWall id="dmw" />
      <Shape d="M200,150 H880 V1090 H200 Z" fill="#2C1E1A" />
      <g transform={`translate(${dx},0)`}>
        <Shape d="M246,196 H834 V1070 H246 Z" fill="#3F5A52" />
        {range(8).map((i) => (
          <path key={i} d={`M${246 + 73.5 * i},196 V1070`} stroke={i === 4 ? "#12201F" : "#2C423D"} strokeWidth={i === 4 ? 12 : 6} />
        ))}
        <path d="M540,196 V1070" stroke="#CFE0FF" strokeWidth={3} opacity={0.55 * glow} />
        {[330, 940].map((y) => (
          <g key={y}>
            <Shape d={rr(262, y - 24, 260, 48, 6)} fill="#5A4030" />
            <Shape d={rr(558, y - 24, 260, 48, 6)} fill="#5A4030" />
            {[290, 390, 490, 590, 690, 790].map((x) => (
              <circle key={x} cx={x} cy={y} r={9} fill="#16161E" />
            ))}
          </g>
        ))}
      </g>
      <Shape d={rr(286, boltY, 508, 62, 12)} fill="#8A5E3C" />
      <path d={`M310,${boltY + 22} H770 M330,${boltY + 42} H740`} stroke="#6B4529" strokeWidth={4} />
      {[340, 690].map((x) => (
        <Shape key={x} d={`M${x},612 h54 v116 h-54 Z`} fill="#2A2A33" />
      ))}
      <rect y={1090} width={1080} height={840} fill="#191526" />
      <rect x={246} y={1072} width={588} height={18} fill="#DCE8FF" opacity={glow} />
      <path d="M246,1090 H834 L1010,1500 H70 Z" fill="#9DB6F0" opacity={0.3 * glow} />
      <g opacity={feet}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <rect x={540 + s * 78 - 46} y={1070} width={92} height={22} fill="#0A0A14" />
            <path d={`M${540 + s * 78 - 46},1090 h92 l${s * 40 + 26},410 h-150 Z`} fill="#0A0A14" opacity={0.72} />
          </g>
        ))}
      </g>
      {sound > 0
        ? range(4).map((i) => {
            const k = (f / 30 + i / 4) % 1;
            return <ellipse key={i} cx={540} cy={470} rx={90 + k * 420} ry={70 + k * 330} fill="none" stroke="#CFE0FF" strokeWidth={7} opacity={(1 - k) * 0.4 * sound} />;
          })
        : null}
      <Gloom y={680} r={980} o={0.9} />
    </g>
  );
};

/** Door standing open onto dusk (the evening he let her in). */
export const DoorDusk: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <MudWall id="ddw" warm />
    <Shape d="M230,150 H850 V1240 H230 Z" fill="#2E1C16" />
    <defs>
      <Grad id="dds" a="#6A3F6E" b="#FF9A52" />
    </defs>
    <rect x={270} y={190} width={540} height={1050} fill="url(#dds)" />
    <circle cx={690} cy={760} r={64} fill="#FFD9A0" opacity={0.9} />
    <path d="M270,900 q70,-120 150,-50 q60,-110 150,-20 q80,-90 240,10 V1240 H270 Z" fill="#4A2438" />
    <path d="M330,860 V560 M330,570 q-70,-20 -56,60 M330,570 q70,-40 90,50 M330,570 q10,-80 80,-50" stroke="#38192C" strokeWidth={14} fill="none" strokeLinecap="round" />
    <Shape d="M270,190 L130,130 V1330 L270,1240 Z" fill="#3F5A52" />
    <Shape d="M810,190 L950,130 V1330 L810,1240 Z" fill="#3F5A52" />
    <path d="M200,160 V1285 M880,160 V1285" stroke="#2C423D" strokeWidth={6} />
    <rect y={1240} width={1080} height={700} fill="#2A1820" />
    <path d="M270,1240 H810 L980,1920 H100 Z" fill="#FF9A52" opacity={0.22} />
    <Mist f={f} y={1080} o={0.18} />
  </g>
);

const Palm: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke="#0A1228" fill="none" strokeLinecap="round">
    <path d="M0,0 C-16,-160 20,-300 6,-440" strokeWidth={26} />
    {[-2.7, -2.2, -1.6, -1.0, -0.5, 0.1, 3.0].map((a, i) => {
      const w = a + Math.sin(f / 28 + i) * 0.04;
      return <path key={i} d={`M6,-440 q${Math.cos(w) * 100},${Math.sin(w) * 130} ${Math.cos(w) * 220},${Math.sin(w) * 120 + 70}`} strokeWidth={20} />;
    })}
  </g>
);

const NightSky: React.FC<{ id: string; mx: number; my: number }> = ({ id, mx, my }) => (
  <g>
    <defs>
      <Grad id={id} a="#0B1330" b="#3B4F86" />
    </defs>
    <rect width={1080} height={1920} fill={`url(#${id})`} />
    {range(26).map((i) => (
      <circle key={i} cx={random(`nx${i}`) * 1080} cy={random(`ny${i}`) * 620} r={1.5 + random(`nr${i}`) * 2.5} fill="#FFFFFF" opacity={0.7} />
    ))}
    <Glow id={`${id}m`} cx={mx} cy={my} r={380} c="#DCE6FF" o={0.5} />
    <circle cx={mx} cy={my} r={78} fill="#EEF2FF" />
    <circle cx={mx - 22} cy={my - 12} r={14} fill="#CDD6EE" />
    <circle cx={mx + 24} cy={my + 22} r={20} fill="#CDD6EE" />
  </g>
);

/** The yard at night, as seen from the doorstep. */
export const Yard: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <NightSky id="yds" mx={850} my={300} />
    <path d="M-20,1060 q120,-190 260,-90 q100,-150 250,-40 q130,-130 260,-20 q140,-110 360,60 V1300 H-20 Z" fill="#111C3C" />
    <Palm x={150} y={1120} s={1.25} f={f} />
    <Palm x={1000} y={1140} s={0.9} f={f + 40} />
    <Shape d="M560,1000 L720,880 L880,1000 Z" fill="#0D152E" />
    <rect x={590} y={1000} width={260} height={130} fill="#141E3E" />
    <rect y={1110} width={1080} height={820} fill="#1A2342" />
    <Mist f={f} y={1090} o={0.35} />
  </g>
);

/** Village road at night, running away to the horizon at (540, 700). */
export const Road: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <NightSky id="rds" mx={240} my={270} />
    <path d="M-20,720 q200,-90 420,-30 q160,-50 300,-6 q200,-60 400,36 V900 H-20 Z" fill="#0F1938" />
    <rect y={700} width={1080} height={1230} fill="#16203F" />
    <path d="M500,700 H580 L1150,1920 H-70 Z" fill="#46507A" />
    <path d="M500,700 L-70,1920 M580,700 L1150,1920" stroke="#2C3560" strokeWidth={10} />
    {range(7).map((i) => {
      const k = i / 7;
      const y = 720 + k * k * 1100;
      return <path key={i} d={`M${540 - 8 - k * 40},${y} h${16 + k * 80}`} stroke="#5D6896" strokeWidth={4 + k * 8} strokeLinecap="round" />;
    })}
    <Palm x={330} y={800} s={0.55} f={f} />
    <Palm x={130} y={980} s={1.0} f={f + 20} />
    <Palm x={760} y={810} s={0.6} f={f + 50} />
    <Palm x={980} y={1000} s={1.1} f={f + 80} />
    <Mist f={f} y={760} o={0.4} />
  </g>
);

/** The last bus from behind, driving away: k 0 near, 1 far. */
export const Bus: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  const s = 1.0 - 0.74 * k;
  return (
    <g transform={`translate(${540 + Math.sin(f / 2) * 1.5},${1060 - 330 * k}) scale(${s})`}>
      <Glow id="busg" cx={0} cy={-40} r={420} c="#FF3A2A" o={0.4} />
      <Shape d={rr(-190, -420, 380, 430, 34)} fill="#8E2F2A" />
      <Shape d={rr(-150, -370, 300, 150, 18)} fill="#E9C27A" />
      <path d="M0,-370 V-220" stroke="#5A1D1B" strokeWidth={10} />
      <rect x={-190} y={-180} width={380} height={26} fill="#E8D7A8" />
      <circle cx={-140} cy={-90} r={28} fill="#FF4A36" />
      <circle cx={140} cy={-90} r={28} fill="#FF4A36" />
      <rect x={-60} y={-110} width={120} height={44} rx={6} fill="#F1E6C8" />
      <rect x={-166} y={0} width={70} height={54} rx={12} fill="#0E0E16" />
      <rect x={96} y={0} width={70} height={54} rx={12} fill="#0E0E16" />
    </g>
  );
};

// ---------- the bed, seen from above ----------
export const BedTop: React.FC<{ cold?: boolean }> = ({ cold }) => (
  <g>
    <rect width={1080} height={1920} fill="#14111F" />
    <Shape d={rr(20, 250, 1040, 1800, 26)} fill="#4A3226" />
    <Shape d={rr(48, 300, 984, 1800, 20)} fill={cold ? "#9AA6C4" : "#C9BDA8"} />
    {range(6).map((i) => (
      <path key={i} d={`M${90 + i * 170},340 q30,300 -10,700`} stroke={cold ? "#8492B4" : "#B5A78F"} strokeWidth={6} fill="none" opacity={0.7} />
    ))}
    {[80, 560].map((x) => (
      <g key={x}>
        <Shape d={rr(x, 400, 440, 400, 80)} fill={cold ? "#C3CBE0" : "#EADFCB"} />
        <path d={`M${x + 50},470 q30,40 10,90 M${x + 390},470 q-30,40 -10,90 M${x + 50},740 q40,-20 60,-60`} stroke={cold ? "#A3AECB" : "#D1C3A9"} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    ))}
  </g>
);

/** Nakshi kantha pulled up over two sleepers. `y` is its top edge. */
export const Kantha: React.FC<{ y: number; f: number; dip?: number }> = ({ y, f, dip = 0 }) => {
  const b = Math.sin(f / 21) * 3;
  return (
    <g transform={`translate(0,${b})`}>
      <Shape d={`M20,${y + 30} C140,${y - 26} 300,${y - 30} 420,${y + 20} Q530,${y + 60 + dip} 640,${y + 24} C780,${y - 24} 940,${y - 20} 1060,${y + 34} V2000 H20 Z`} fill="#7C2E3A" />
      <path d={`M20,${y + 84} C140,${y + 28} 300,${y + 24} 420,${y + 74} Q530,${y + 114 + dip} 640,${y + 78} C780,${y + 30} 940,${y + 34} 1060,${y + 88}`} stroke="#E2B65A" strokeWidth={12} fill="none" strokeDasharray="26 14" />
      {range(5).map((r) => (
        <g key={r}>
          <path d={`M30,${y + 190 + r * 130} H1050`} stroke="#A8525A" strokeWidth={5} strokeDasharray="16 12" />
          {range(6).map((c) => (
            <path key={c} d={`M${110 + c * 176 + (r % 2) * 80},${y + 255 + r * 130} m-26,0 q13,-26 26,0 q13,26 26,0 q-13,-26 -26,0 q-13,26 -26,0`} fill={c % 2 ? "#E2B65A" : "#5E86A8"} opacity={0.85} />
          ))}
        </g>
      ))}
    </g>
  );
};

// ---------- hands ----------
type P = [number, number];
const cap = (a: P, ra: number, b: P, rb: number) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / L;
  const ny = (b[0] - a[0]) / L;
  return `M${a[0] + nx * ra},${a[1] + ny * ra} L${b[0] + nx * rb},${b[1] + ny * rb} A${rb},${rb} 0 0 0 ${b[0] - nx * rb},${b[1] - ny * rb} L${a[0] - nx * ra},${a[1] - ny * ra} A${ra},${ra} 0 0 0 ${a[0] + nx * ra},${a[1] + ny * ra} Z`;
};

/** Parts drawn as one silhouette: every outline first, then every fill. */
const Merged: React.FC<{ parts: string[]; fill: string }> = ({ parts, fill }) => (
  <g>
    {parts.map((d, i) => (
      <path key={`o${i}`} d={d} fill={INK} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    ))}
    {parts.map((d, i) => (
      <path key={`f${i}`} d={d} fill={fill} />
    ))}
  </g>
);

/**
 * A hand and forearm lying flat, back of the hand up, wrist at (0,0), fingers towards +x.
 * `curl` 0..1 shortens the fingers into a grip. `claw` is the ghost's long-nailed hand.
 */
export const BigHand: React.FC<{ x: number; y: number; s?: number; rot?: number; flip?: boolean; skin: string; sleeve?: string; bangles?: boolean; curl?: number; claw?: boolean }> = ({
  x,
  y,
  s = 1,
  rot = 0,
  flip,
  skin,
  sleeve,
  bangles,
  curl = 0,
  claw,
}) => {
  const k = (claw ? 1.28 : 1) * (1 - 0.45 * curl);
  const th = claw ? 0.82 : 1;
  const F: [number, number, number][] = [
    [-42, 118, -10],
    [-13, 138, -3],
    [16, 128, 5],
    [43, 98, 14],
  ];
  const fingers = F.map(([fy, len, dy]) => cap([112, fy], 19 * th, [122 + len * k, fy + dy], 14 * th));
  const parts = [cap([-620, 14], 60, [0, 0], 44), "M-10,-44 C30,-54 80,-66 124,-60 C146,-54 148,54 124,62 C80,64 30,54 -10,44 Z", cap([24, -40], 22, [104, -98], 15), ...fingers];
  const line = shadeHex(skin, 0.62);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s},${flip ? -s : s})`}>
      <Merged parts={parts} fill={skin} />
      <path d="M124,-28 L150,-28 M124,1 L156,1 M124,30 L150,31" stroke={line} strokeWidth={5} strokeLinecap="round" />
      {F.map(([fy, len, dy], i) => (
        <g key={i}>
          <path d={`M${114 + len * k * 0.5},${fy + dy * 0.5 - 8} q6,8 0,16`} stroke={line} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          {claw ? (
            <path d={`M${122 + len * k},${fy + dy - 9} q34,2 52,10 q-20,8 -52,8 Z`} fill="#2B2430" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          ) : curl < 0.3 ? (
            <ellipse cx={126 + len * k} cy={fy + dy} rx={10} ry={8} fill={shadeHex(skin, 1.35)} stroke={line} strokeWidth={2} />
          ) : null}
        </g>
      ))}
      {claw ? <path d="M-200,-10 C-120,10 -60,-20 20,-6 C60,2 80,-24 110,-20 M-60,-12 C-20,20 40,16 100,24" stroke="#5B6685" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" /> : null}
      {sleeve ? <Shape d="M-640,-76 L-250,-68 Q-236,4 -250,82 L-640,96 Z" fill={sleeve} /> : null}
      {bangles ? (
        <g>
          <rect x={-66} y={-54} width={20} height={108} rx={10} fill="#F4EFE4" stroke={INK} strokeWidth={3} />
          <rect x={-94} y={-56} width={20} height={112} rx={10} fill="#C21F27" stroke={INK} strokeWidth={3} />
          <rect x={-122} y={-57} width={16} height={114} rx={8} fill="#E3B341" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
    </g>
  );
};

/** A raised hand counting n on its fingers, wrist at (0,0). */
export const Count: React.FC<{ x: number; y: number; s?: number; n: number; skin: string; sleeve?: string; claw?: boolean; rot?: number }> = ({ x, y, s = 1, n, skin, sleeve, claw, rot = 0 }) => {
  const r = claw ? 14 : 18;
  const up = (claw ? 1.3 : 1) * 118;
  const F: [number, number, number][] = [
    [-42, -0.14, 0.94],
    [-13, -0.02, 1.06],
    [17, 0.1, 0.98],
    [45, 0.22, 0.8],
  ];
  const tip = ([fx, a, l]: [number, number, number], i: number): P => (i < n ? [fx + Math.sin(a) * up * l, -132 - Math.cos(a) * up * l] : [fx, -146]);
  const line = shadeHex(skin, 0.62);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <Merged parts={[cap([10, 700], 62, [0, 0], 42), "M-44,6 C-58,-40 -66,-90 -62,-134 C-40,-152 44,-152 64,-128 C66,-80 54,-36 42,6 Z", ...F.map((q, i) => cap([q[0], -124], r + 1, tip(q, i), i < n ? r - 3 : r + 2))]} fill={skin} />
      {F.map((q, i) => (i < n ? null : <path key={i} d={`M${q[0] - 15},-118 q15,12 30,0`} stroke={line} strokeWidth={5} fill="none" strokeLinecap="round" />))}
      <Merged parts={[cap([-50, -44], 20, [n >= 3 ? 34 : 18, -92], 15)]} fill={skin} />
      <path d={cap([-36, -26], 17, [-26, -56], 14)} fill={skin} />
      <path d="M-30,-28 Q0,-14 26,-30" stroke={line} strokeWidth={4} fill="none" strokeLinecap="round" />
      {claw
        ? F.slice(0, n).map((q, i) => {
            const [tx, ty] = tip(q, i);
            return <path key={i} d={`M${tx - 9},${ty - 2} L${tx + Math.sin(q[1]) * 60},${ty - 52} L${tx + 9},${ty - 2} Z`} fill="#2B2430" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
          })
        : null}
      {sleeve ? <Shape d="M-72,150 Q8,132 82,150 L96,720 H-80 Z" fill={sleeve} /> : null}
    </g>
  );
};

// ---------- the ghost ----------
/** What shows when the mask slips: black eyes, a smile that goes too far. Drawn over a `still` Fig with the same pose. */
export const GhostFace: React.FC<{ p: Pose; k?: number; smile?: number; f: number }> = ({ p, k = 1, smile = 0, f }) => {
  const id = `gf${Math.round(p.x)}_${Math.round(p.y)}`;
  const glint = 0.75 + 0.25 * Math.sin(f / 5);
  return (
    <g transform={poseT(p)}>
      <g transform={`rotate(${(p.tilt ?? 0) * 57.3} 0 120)`}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0.3" stopColor="#120A18" stopOpacity={0.85} />
            <stop offset="1" stopColor="#120A18" stopOpacity={0} />
          </radialGradient>
        </defs>
        {[-1, 1].map((s) => ({ s, q: turnedEye(p, s, 49) })).map(({ s, q }) => (
          <g key={s} transform={`translate(${q.x},${10 + q.y}) scale(${s * q.k},1)`} opacity={k}>
            <ellipse rx={50} ry={40} fill={`url(#${id})`} />
            <path d="M-29,7 C-17,-15 14,-19 31,-3 C18,17 -12,21 -29,7 Z" fill="#050308" />
            <circle cx={s * (p.look?.[0] ?? 0) * 10} cy={0} r={4.6} fill="#F2F6FF" opacity={glint} />
            <path d="M-6,22 q-6,24 2,44 M12,20 q8,18 4,34" stroke="#3C3550" strokeWidth={2.6} fill="none" opacity={0.6} strokeLinecap="round" />
          </g>
        ))}
        {smile > 0
          ? [-1, 1].map((s) => (
              <path key={s} transform={`translate(${(p.turn ?? 0) * 25},${(p.nod ?? 0) * 11})`} d={`M${s * 24},105 Q${s * (30 + 24 * smile)},${106 - 4 * smile} ${s * (32 + 42 * smile)},${100 - 42 * smile}`} stroke="#3A0A14" strokeWidth={1.5 + 3.5 * smile} fill="none" strokeLinecap="round" />
            ))
          : null}
      </g>
    </g>
  );
};

/** The ghost in one piece, speaking পাশের মা's lines. */
export const Ghost: React.FC<{ p: Pose; smile?: number; part?: "body" | "arms" }> = ({ p, smile = 0.6, part }) => {
  const r = useReel();
  const { f } = useShot();
  const open = talkOpen(r, "ছায়া", f);
  const pose: Pose = { look: [0, 0], blink: 0, eyes: "wide", mouth: open > 0 ? "talk" : "smile", open, ...p };
  return (
    <g>
      <Fig who="ভূত" p={pose} still part={part} talk={false} />
      {part !== "arms" ? <GhostFace p={pose} smile={smile} f={f} /> : null}
    </g>
  );
};

/** Everything inside turned into a flat dark shape. */
export const Shadow: React.FC<{ children: React.ReactNode; c?: P3; o?: number }> = ({ children, c = [0.03, 0.04, 0.09], o = 1 }) => {
  const { start } = useShot();
  const id = `sh${start}`;
  return (
    <g>
      <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feColorMatrix values={`0 0 0 0 ${c[0]} 0 0 0 0 ${c[1]} 0 0 0 0 ${c[2]} 0 0 0 1 0`} />
      </filter>
      <g filter={`url(#${id})`} opacity={o}>
        {children}
      </g>
    </g>
  );
};
type P3 = [number, number, number];

/** Breath in cold air. */
export const Breath: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const { start } = useShot();
  const id = `br${start}`;
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#E6EEFF" stopOpacity={0.6} />
          <stop offset="1" stopColor="#E6EEFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      {range(4).map((i) => {
        const k = ((t + i * 11) % 44) / 44;
        return <ellipse key={i} cx={x + k * 90 * (i % 2 ? 1 : -0.6)} cy={y - k * 150} rx={40 + k * 110} ry={26 + k * 70} fill={`url(#${id})`} opacity={(1 - k) * ramp(t, 0, 10)} />;
      })}
    </g>
  );
};

// ---------- sets drawn past the frame edges, for a tilted or travelling camera ----------

/** The bed from above, headboard at the top, window light falling across it. */
export const BedWide: React.FC<{ cold?: boolean }> = ({ cold }) => (
  <g>
    <defs>
      <Grad id="bwf" a="#2A1A18" b="#120D16" />
      <Grad id="bws" a={cold ? "#A9B6D6" : "#D8CBB2"} b={cold ? "#6E7CA6" : "#A3947F"} />
    </defs>
    <rect x={-900} y={-900} width={2900} height={4000} fill="url(#bwf)" />
    {range(12).map((i) => (
      <path key={i} d={`M-900,${-820 + i * 90} H2000`} stroke="#0F0A10" strokeWidth={6} opacity={0.7} />
    ))}
    <Shape d={rr(-160, 180, 1400, 190, 40)} fill="#5A3A28" />
    {range(13).map((i) => (
      <Shape key={i} d={rr(-120 + i * 104, 214, 60, 122, 22)} fill="#3C261C" />
    ))}
    <Shape d={rr(-130, 340, 1340, 2600, 30)} fill="url(#bws)" />
    {range(9).map((i) => (
      <path key={i} d={`M${-90 + i * 160},390 q34,360 -12,800`} stroke={cold ? "#7F8DB4" : "#A89A82"} strokeWidth={6} fill="none" opacity={0.65} />
    ))}
    {[40, 540].map((x) => (
      <g key={x}>
        <Shape d={`M${x + 60},410 Q${x + 240},378 ${x + 420},410 Q${x + 486},420 ${x + 476},500 Q${x + 460},620 ${x + 478},740 Q${x + 484},820 ${x + 410},822 Q${x + 240},846 ${x + 66},822 Q${x - 2},818 ${x + 8},740 Q${x + 24},620 ${x + 6},500 Q${x},418 ${x + 60},410 Z`} fill={cold ? "#C6CFE6" : "#EFE5D2"} />
        <path d={`M${x + 40},450 q50,50 30,120 M${x + 440},450 q-50,50 -30,120 M${x + 50},780 q60,-24 80,-90 M${x + 436},780 q-60,-24 -80,-90`} stroke={cold ? "#98A5C8" : "#CDBFA5"} strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
    ))}
    <g fill="#E6EEFF" opacity={0.16}>
      {range(4).map((i) => (
        <path key={i} d={`M${560 + i * 150},-200 h96 l-420,1900 h-150 Z`} />
      ))}
    </g>
  </g>
);

/** The nakshi kantha over both sleepers, wide enough for a tilted camera. `y` is the top edge. */
export const KanthaWide: React.FC<{ y: number; f: number }> = ({ y, f }) => {
  const b = Math.sin(f / 21) * 3;
  const top = (o: number) => `M-900,${y + 60 + o} C-300,${y + 50 + o} -60,${y + 40 + o} 60,${y + 10 + o} C180,${y - 34 + o} 340,${y - 34 + o} 440,${y + 18 + o} Q540,${y + 64 + o} 640,${y + 22 + o} C760,${y - 26 + o} 900,${y - 26 + o} 1010,${y + 20 + o} C1200,${y + 70 + o} 1500,${y + 60 + o} 2000,${y + 60 + o}`;
  return (
    <g transform={`translate(0,${b})`}>
      <defs>
        <Grad id={`kw${y}`} a="#8C3342" b="#4A1626" />
      </defs>
      <Shape d={`${top(0)} V3000 H-900 Z`} fill={`url(#kw${y})`} />
      <path d={top(26)} stroke="#D9C7A8" strokeWidth={34} fill="none" />
      <path d={top(26)} stroke="#A3222E" strokeWidth={7} fill="none" strokeDasharray="22 14" />
      <path d={`M250,${y + 70} q-30,240 10,700 M800,${y + 70} q30,240 -10,700 M540,${y + 120} q-14,260 6,640`} stroke="#3C1020" strokeWidth={16} fill="none" opacity={0.45} strokeLinecap="round" />
      {range(9).map((r) => (
        <g key={r}>
          <path d={`M-880,${y + 170 + r * 120} H1980`} stroke="#B9626B" strokeWidth={5} strokeDasharray="16 12" opacity={0.8} />
          {range(17).map((c) => {
            const x = -860 + c * 172 + (r % 2) * 86;
            const yy = y + 230 + r * 120;
            return (
              <g key={c} transform={`translate(${x},${yy})`} fill={(c + r) % 3 ? "#E2B65A" : "#7FA6C8"} opacity={0.85}>
                {range(6).map((i) => (
                  <ellipse key={i} rx={6} ry={13} transform={`rotate(${i * 60}) translate(0,-15)`} />
                ))}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};

/** Outside, on the doorstep: mud wall, bolted double door, moonlight from the left. */
export const DoorOut: React.FC<{ shake?: number; f: number }> = ({ shake = 0, f }) => {
  const dx = Math.sin(f * 2.3) * 6 * shake;
  return (
    <g>
      <defs>
        <Grad id="dow" a="#4C557F" b="#232845" />
        <linearGradient id="dom">
          <stop offset="0" stopColor="#CBD9FF" stopOpacity={0.35} />
          <stop offset="0.6" stopColor="#05060D" stopOpacity={0.35} />
          <stop offset="1" stopColor="#05060D" stopOpacity={0.7} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#dow)" />
      {range(34).map((i) => (
        <path key={i} d={`M${random(`ox${i}`) * 1080},${random(`oy${i}`) * 1300} q30,-8 ${40 + random(`ol${i}`) * 80},0`} stroke="#6A74A2" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.45} />
      ))}
      <Shape d="M0,0 H1080 V120 L540,60 L0,120 Z" fill="#1B1626" />
      {range(28).map((i) => (
        <path key={i} d={`M${i * 40},${96 - Math.abs(i - 14) * -2} l${random(`th${i}`) * 16 - 8},${54 + random(`tk${i}`) * 40}`} stroke="#3A3040" strokeWidth={10} strokeLinecap="round" />
      ))}
      <Shape d="M210,210 H870 V1330 H210 Z" fill="#2A1C1C" />
      <g transform={`translate(${dx},0)`}>
        <Shape d="M258,258 H822 V1320 H258 Z" fill="#3B5C58" />
        {range(8).map((i) => (
          <path key={i} d={`M${258 + 70.5 * i},258 V1320`} stroke={i === 4 ? "#0E1A1B" : "#274240"} strokeWidth={i === 4 ? 13 : 6} />
        ))}
        {[400, 1140].map((y) => (
          <g key={y}>
            <Shape d={rr(270, y, 256, 50, 6)} fill="#4E392F" />
            <Shape d={rr(554, y, 256, 50, 6)} fill="#4E392F" />
          </g>
        ))}
        {[-1, 1].map((s) => (
          <circle key={s} cx={540 + s * 60} cy={790} r={34} fill="none" stroke="#14141C" strokeWidth={13} />
        ))}
      </g>
      <Shape d="M120,1330 H960 L1010,1420 H70 Z" fill="#4A5072" />
      <rect y={1420} width={1080} height={500} fill="#1B2140" />
      <rect width={1080} height={1920} fill="url(#dom)" />
    </g>
  );
};

/** মা from behind: hair in a bun, white saree with the red border, bag on her shoulder. (x, y) is the middle of the head. */
export const MaBack: React.FC<{ x: number; y: number; s: number; f: number; knock?: number }> = ({ x, y, s, f, knock = 0 }) => {
  const b = Math.sin(f / 21) * 3;
  const h = -40 * knock;
  const hy = 96 + h;
  return (
    <g transform={`translate(${x},${y + b}) scale(${s})`}>
      <path d={`M138,330 L262,${262 + h * 0.4} L236,${hy + 20}`} stroke="#1A1016" strokeWidth={56} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M262,${262 + h * 0.4} L236,${hy + 20}`} stroke="#D3A07C" strokeWidth={38} strokeLinecap="round" fill="none" />
      <path d={`M138,330 L236,${277 + h * 0.35}`} stroke="#A3222E" strokeWidth={50} strokeLinecap="round" fill="none" />
      <path d={`M218,${hy + 48} l44,-6`} stroke="#F4EFE4" strokeWidth={10} strokeLinecap="round" />
      <path d={`M220,${hy + 63} l44,-6`} stroke="#C21F27" strokeWidth={10} strokeLinecap="round" />
      <Shape d={`M206,${hy + 22} C196,${hy - 4} 198,${hy - 34} 212,${hy - 40} C232,${hy - 48} 262,${hy - 44} 268,${hy - 28} C274,${hy - 6} 268,${hy + 18} 258,${hy + 28} Z`} fill="#D3A07C" />
      <path d={`M222,${hy - 38} l-2,30 M238,${hy - 42} l0,32 M253,${hy - 38} l2,28`} stroke="#8A5A3C" strokeWidth={4} strokeLinecap="round" />
      <Shape d="M-36,90 V200 C-40,222 -90,226 -124,246 H124 C90,226 40,222 36,200 V90 Z" fill="#C08E6B" />
      <Shape d="M-60,226 C-110,232 -152,250 -156,300 C-162,400 -160,480 -164,560 H164 C160,480 162,400 156,300 C152,250 110,232 60,226 Q0,262 -60,226 Z" fill="#A3222E" />
      <Shape d="M-62,224 C-112,232 -154,252 -158,304 L-168,620 L-190,1500 H190 L160,560 C110,470 20,330 -20,244 Q-44,238 -62,224 Z" fill="#E6DDCB" />
      <path d="M-20,244 C20,330 110,470 160,560" stroke="#A3222E" strokeWidth={24} fill="none" strokeLinecap="round" />
      <path d="M-34,262 C4,344 92,486 150,584" stroke="#D9A93A" strokeWidth={6} fill="none" />
      <path d="M-120,300 C-128,520 -140,800 -140,1100 M-70,310 C-40,520 -50,800 -46,1100 M-20,380 C30,560 60,800 56,1100" stroke="#B9AC95" strokeWidth={7} fill="none" strokeLinecap="round" />
      <Shape d="M0,-170 C70,-170 120,-116 120,-34 C122,30 112,86 70,122 C40,146 -40,146 -70,122 C-112,86 -122,30 -120,-34 C-120,-116 -70,-170 0,-170 Z" fill="#2A1A15" />
      <path d="M0,-168 V-40" stroke="#B9886A" strokeWidth={4} />
      <path d="M-24,-160 C-84,-120 -104,-20 -52,66 M24,-160 C84,-120 104,-20 52,66 M-60,-140 C-112,-80 -112,20 -72,92 M60,-140 C112,-80 112,20 72,92" stroke="#5A3D31" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Shape d="M0,28 C50,28 72,62 70,96 C68,134 38,156 0,156 C-38,156 -68,134 -70,96 C-72,62 -50,28 0,28 Z" fill="#33211A" />
      <path d="M-46,84 C-30,50 34,48 46,86 C50,118 8,136 -14,114 C-28,96 0,78 16,96" stroke="#6A4838" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M130,262 L-150,640" stroke="#4A3324" strokeWidth={18} />
      <Shape d="M-262,610 h180 l26,240 h-232 Z" fill="#7A5236" />
      <path d="M-262,680 h188" stroke="#4A3324" strokeWidth={8} />
    </g>
  );
};

/** Wall clock in a wooden case, with a swinging pendulum. */
export const CaseClock: React.FC<{ x: number; y: number; m: number; f: number }> = ({ x, y, m, f }) => {
  const a = Math.sin(f / 9.5) * 13;
  const hand = (deg: number, l: number) => `M0,0 L${Math.sin((deg * Math.PI) / 180) * l},${-Math.cos((deg * Math.PI) / 180) * l}`;
  return (
    <g transform={`translate(${x},${y})`}>
      <Shape d="M-300,-330 L0,-460 L300,-330 Z" fill="#4A2A1C" />
      <Shape d={rr(-270, -330, 540, 1120, 24)} fill="#3A2016" />
      <Shape d={rr(-210, 280, 420, 440, 14)} fill="#150C0E" />
      <g transform={`translate(0,250) rotate(${a})`}>
        <path d="M0,0 V330" stroke="#C99A3E" strokeWidth={12} />
        <circle cy={350} r={62} fill="#D9A93A" stroke="#1A1016" strokeWidth={5} />
        <circle cx={-16} cy={334} r={18} fill="#FFE9A8" opacity={0.8} />
      </g>
      <circle r={236} fill="#E9DDC2" stroke="#B98A35" strokeWidth={26} />
      {range(12).map((i) => (
        <text key={i} x={Math.sin((i * Math.PI) / 6) * 182} y={-Math.cos((i * Math.PI) / 6) * 182 + 16} fontSize={46} fontWeight={800} textAnchor="middle" fill="#2B1A14">
          {["১২", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "১০", "১১"][i]}
        </text>
      ))}
      <path d={hand((2 + m / 60) * 30, 104)} stroke="#1A1016" strokeWidth={18} strokeLinecap="round" />
      <path d={hand(m * 6, 158)} stroke="#1A1016" strokeWidth={12} strokeLinecap="round" />
      <path d={hand(f * 6, 178)} stroke="#B3121F" strokeWidth={5} strokeLinecap="round" />
      <circle r={14} fill="#1A1016" />
    </g>
  );
};

/** Bare, dusty feet walking towards the camera under a saree hem. */
export const WalkFeet: React.FC<{ t: number }> = ({ t }) => {
  const a = Math.sin(t / 6);
  const foot = (s: number) => {
    const l = Math.max(0, s * a);
    return (
      <g key={s}>
        <ellipse cx={540 + s * 118} cy={1112} rx={120 - l * 26} ry={24 - l * 6} fill="#060A1C" opacity={0.75 - l * 0.3} />
        <g transform={`translate(${540 + s * 118},${1000 - l * 64}) rotate(${-l * 8 * s}) scale(${s * 1.15},1)`}>
        <Shape d="M-44,-190 L-40,-40 C-66,0 -74,60 -52,104 C-30,130 44,130 60,96 C72,40 56,0 44,-40 L46,-190 Z" fill="#B98A68" />
        {[-40, -16, 6, 26, 44].map((x, i) => (
          <Shape key={x} d={rr(x - 11, 92 - Math.abs(i - 1) * 5, 23 - i, 34, 11)} fill="#B98A68" />
        ))}
        <path d="M-46,70 q50,26 96,0 M-30,30 l24,14 M20,20 l18,20" stroke="#6E4A38" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M-46,64 q-10,30 4,38 M20,52 q14,10 30,8" stroke="#5A4A44" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      </g>
    );
  };
  return (
    <g>
      {(a > 0 ? [1, -1] : [-1, 1]).map(foot)}
      <g transform="translate(0,92)">
      <Shape d={`M170,-500 H910 L${930 + a * 26},850 Q${740 + a * 20},${902 + a * 18} 540,868 Q${340 + a * 20},${904 - a * 18} ${150 + a * 26},850 Z`} fill="#D8CFBC" />
      <path d={`M${150 + a * 26},838 Q${340 + a * 20},${892 - a * 18} 540,856 Q${740 + a * 20},${890 + a * 18} ${930 + a * 26},838`} stroke="#8E1D29" strokeWidth={34} fill="none" />
      <path d="M330,-300 Q300,300 340,860 M560,-300 Q590,300 540,850 M760,-300 Q800,300 760,870" stroke="#A89C86" strokeWidth={10} fill="none" />
      </g>
    </g>
  );
};

/** Bare road close to the ground, for the walking insert. */
export const Ground: React.FC = () => (
  <g>
    <defs>
      <Grad id="grd" a="#2E3A6E" b="#7F8AB8" />
    </defs>
    <rect width={1080} height={1920} fill="#0C1433" />
    <Glow id="grm" cx={820} cy={180} r={520} c="#DCE6FF" o={0.5} />
    <path d="M0,620 q200,-70 420,-10 q300,-60 660,10 V800 H0 Z" fill="#0A1130" />
    <rect y={700} width={1080} height={1220} fill="url(#grd)" />
    {range(46).map((i) => {
      const k = random(`gy${i}`) ** 1.4;
      return <ellipse key={i} cx={random(`gx${i}`) * 1080} cy={730 + k * 1150} rx={8 + k * 34} ry={3 + k * 11} fill={i % 2 ? "#2B3566" : "#8791BE"} opacity={0.6} />;
    })}
  </g>
);

/** The crack between two door leaves, `gap` wide, seen from right against the wood. */
export const Crack: React.FC<{ gap: number }> = ({ gap }) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${540 + (s * gap) / 2},0) scale(${s},1)`}>
        <Shape d="M0,-900 H1700 V3000 H0 Z" fill="#1E3230" />
        <path d="M250,-900 V3000 M520,-900 V3000 M800,-900 V3000" stroke="#0D1817" strokeWidth={16} />
        <path d="M60,-900 q30,900 0,1800 t10,2000 M150,-900 q-40,1200 10,2200 M380,-900 q40,900 -10,2100 M650,-900 q-30,900 10,2100" stroke="#2C4743" strokeWidth={8} fill="none" />
        <path d="M5,-900 V3000" stroke="#CFE0FF" strokeWidth={9} opacity={0.85} />
      </g>
    ))}
  </g>
);

/** Out of focus wood right in front of the lens. */
export const Post: React.FC<{ x: number; w?: number; c?: string }> = ({ x, w = 220, c = "#0B0910" }) => (
  <g>
    <linearGradient id={`po${x}`}>
      <stop offset="0" stopColor={c} stopOpacity={0} />
      <stop offset="0.2" stopColor={c} />
      <stop offset="0.72" stopColor={c} />
      <stop offset="0.84" stopColor="#3A4674" stopOpacity={0.8} />
      <stop offset="1" stopColor="#3A4674" stopOpacity={0} />
    </linearGradient>
    <rect x={x} y={-1200} width={w} height={4400} fill={`url(#po${x})`} />
  </g>
);
