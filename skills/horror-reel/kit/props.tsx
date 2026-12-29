import React from "react";
import { random } from "remotion";
import { Shape, shadeHex, type Pose, type Who } from "./Toon";
import { FONT, HAND, Lying, useReel } from "./reel";
import { Glow, Grad, NightCity, rr } from "./sets";

// More rooms and props for toon reels. All drawn in the 1080x1920 frame, pure functions of the frame.

export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

// ---------- rooms ----------

/** Night corridor outside a closed bathroom door, light leaking under it. `sound` draws tap-noise arcs. */
export const Hallway: React.FC<{ f: number; sound?: boolean }> = ({ f, sound }) => (
  <g>
    <defs>
      <Grad id="hw" a="#2C3352" b="#1B2038" />
    </defs>
    <rect width={1080} height={1920} fill="url(#hw)" />
    <Shape d="M560,260 H960 V1420 H560 Z" fill="#6B4E3A" />
    <Shape d="M590,290 H930 V1400 H590 Z" fill="#8A6A4E" />
    {[380, 760, 1110].map((y) => (
      <Shape key={y} d={rr(626, y - 80, 268, 230, 10)} fill="#7C5D44" />
    ))}
    <circle cx={880} cy={860} r={16} fill="#D9B26A" />
    <rect x={590} y={1396} width={340} height={10} fill="#FFE7A8" />
    <Glow id="hwl" cx={760} cy={1420} r={420} c="#FFD98A" o={0.45} />
    {sound
      ? [0, 1, 2].map((i) => {
          const k = ((f / 18 + i / 3) % 1);
          return <path key={i} d={`M${520 - k * 160},${760 - 90 - k * 60} Q${470 - k * 200},${760} ${520 - k * 160},${760 + 90 + k * 60}`} stroke="#BFE3FA" strokeWidth={8} fill="none" strokeLinecap="round" opacity={(1 - k) * 0.8} />;
        })
      : null}
    <rect x={0} y={1420} width={1080} height={520} fill="#2A2236" />
    <path d="M0,1420 H1080" stroke="#3E3350" strokeWidth={8} />
  </g>
);

/** Back seat of a cab by day, the street sliding past the window. */
export const Cab: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <Grad id="cbs" a="#9ED3F2" b="#E6F4FB" />
      <clipPath id="cbw">
        <path d="M80,360 H1000 Q1010,360 1000,380 L960,860 H120 L80,380 Q70,360 80,360 Z" />
      </clipPath>
    </defs>
    <rect width={1080} height={1920} fill="#3B3F4A" />
    <g clipPath="url(#cbw)">
      <rect x={60} y={340} width={960} height={540} fill="url(#cbs)" />
      {Array.from({ length: 9 }).map((_, i) => {
        const w = 150 + random(`cbw${i}`) * 90;
        const h = 220 + random(`cbh${i}`) * 260;
        const x = ((i * 230 - f * 7) % 2070 + 2070) % 2070 - 300;
        const c = ["#E7B17A", "#C9D3DA", "#E9D9B6", "#B8C9A8", "#E3A6A0"][i % 5];
        return (
          <g key={i}>
            <rect x={x} y={860 - h} width={w} height={h} fill={c} />
            {Array.from({ length: Math.floor(h / 60) }).map((__, r) => (
              <rect key={r} x={x + 18} y={860 - h + 20 + r * 60} width={w - 36} height={26} fill="#FFFFFF" opacity={0.55} />
            ))}
          </g>
        );
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const x = ((i * 360 - f * 14) % 2160 + 2160) % 2160 - 200;
        return <rect key={i} x={x} y={760} width={14} height={110} fill="#4A4F58" />;
      })}
    </g>
    <path d="M80,360 H1000 Q1010,360 1000,380 L960,860 H120 L80,380 Q70,360 80,360 Z" fill="none" stroke="#23262E" strokeWidth={26} />
    <path d="M540,360 V860" stroke="#23262E" strokeWidth={22} />
    <rect x={0} y={900} width={1080} height={1020} fill="#2E3139" />
    <Shape d={rr(-40, 1260, 1160, 760, 80)} fill="#4A4E5A" />
    <path d="M0,1320 Q540,1280 1080,1320" stroke="#3C404A" strokeWidth={10} fill="none" />
  </g>
);

/** Office tower close-up, floors visible. `hi` (0..1) lights the fourth floor (চারতলা). */
export const Tower: React.FC<{ f: number; hi?: number }> = ({ f, hi = 0 }) => (
  <g>
    <defs>
      <Grad id="tws" a="#7FC1EA" b="#DCEFF9" />
      <Grad id="twg" a="#5E93BD" b="#3E6E98" />
    </defs>
    <rect width={1080} height={1920} fill="url(#tws)" />
    {[0, 1].map((i) => {
      const x = ((f * 0.5 + i * 560) % 1400) - 200;
      return (
        <g key={i} fill="#FFFFFF" opacity={0.9}>
          <ellipse cx={x} cy={180 + i * 90} rx={90} ry={30} />
          <ellipse cx={x + 60} cy={160 + i * 90} rx={60} ry={34} />
        </g>
      );
    })}
    <Shape d="M190,60 H890 V1500 H190 Z" fill="url(#twg)" />
    {Array.from({ length: 8 }).map((_, c) => (
      <path key={c} d={`M${190 + c * 100},60 V1500`} stroke="#9CC4E0" strokeWidth={5} />
    ))}
    {Array.from({ length: 13 }).map((_, r) => (
      <path key={r} d={`M190,${1500 - r * 120} H890`} stroke="#9CC4E0" strokeWidth={6} />
    ))}
    <path d="M190,800 L800,60 L890,60 L190,920 Z" fill="#FFFFFF" opacity={0.14} />
    {hi > 0 ? (
      <g opacity={hi}>
        <rect x={190} y={1500 - 4 * 120} width={700} height={120} fill="#FFE08A" opacity={0.75} />
        <rect x={190} y={1500 - 4 * 120} width={700} height={120} fill="none" stroke="#FF9A3D" strokeWidth={10} />
        <Shape d="M920,1080 L1030,1030 L1030,1130 Z" fill="#FF9A3D" extra={{ transform: `translate(${Math.abs(Math.sin(f / 5)) * 18},0)` }} />
      </g>
    ) : null}
    <Shape d={rr(-20, 1500, 1120, 140, 8)} fill="#EFE6D3" />
    <rect x={0} y={1640} width={1080} height={300} fill="#A9A49A" />
  </g>
);

/** Open-plan office: windows with the city, a long desk at the bottom. */
export const Office: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <Grad id="ofw" a="#E9EEF2" b="#D3DCE3" />
      <Grad id="ofs" a="#8FCDF0" b="#D9F0FB" />
    </defs>
    <rect width={1080} height={1920} fill="url(#ofw)" />
    <rect x={60} y={260} width={960} height={620} fill="url(#ofs)" />
    {Array.from({ length: 8 }).map((_, i) => {
      const h = 160 + random(`of${i}`) * 260;
      return <rect key={i} x={70 + i * 120} y={880 - h} width={100} height={h} fill={i % 2 ? "#B8C9D6" : "#A6BBCB"} />;
    })}
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${60 + i * 320},260 V880`} stroke="#F7F9FB" strokeWidth={18} />
    ))}
    <rect x={60} y={250} width={960} height={20} fill="#F7F9FB" />
    <rect x={60} y={870} width={960} height={20} fill="#F7F9FB" />
    <ellipse cx={540 + Math.sin(f / 40) * 6} cy={180} rx={260} ry={28} fill="#FFFFFF" opacity={0.6} />
    <rect x={0} y={1300} width={1080} height={640} fill="#C7B79C" />
  </g>
);

/** Bedroom with a window, a wardrobe (আলমারি) and a wall clock. light: night, dawn or morning. */
export const Bedroom: React.FC<{ f: number; light?: "night" | "morning"; clock?: [number, number] }> = ({ f, light = "night", clock }) => {
  const night = light === "night";
  return (
    <g>
      <defs>
        <Grad id={`bw${light}`} a={night ? "#2F3A5E" : "#F3E2C4"} b={night ? "#1D2440" : "#E6CDA2"} />
        <Grad id={`bs${light}`} a={night ? "#0E1630" : "#FFD9A0"} b={night ? "#22335A" : "#FFF4DA"} />
        <clipPath id={`bwin${light}`}>
          <rect x={660} y={330} width={320} height={460} />
        </clipPath>
      </defs>
      <rect width={1080} height={1920} fill={`url(#bw${light})`} />
      <Shape d={rr(640, 310, 360, 500, 12)} fill={night ? "#9C8F7A" : "#FBF4E6"} />
      <g clipPath={`url(#bwin${light})`}>
        <rect x={660} y={330} width={320} height={460} fill={`url(#bs${light})`} />
        {night ? (
          <>
            <circle cx={900} cy={420} r={36} fill="#F6EDC9" />
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={690 + i * 60} cy={380 + ((i * 47) % 90)} r={3} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 15 + i))} />
            ))}
            <NightCity x={650} y={600} w={340} h={190} seed="br" />
          </>
        ) : (
          <>
            <circle cx={760} cy={460} r={70} fill="#FFE7A0" />
            <path d="M650,700 Q740,640 820,690 Q900,650 1000,700 V800 H650 Z" fill="#9CC29A" />
          </>
        )}
      </g>
      <path d="M820,310 V810 M640,560 H1000" stroke={night ? "#9C8F7A" : "#FBF4E6"} strokeWidth={12} />
      {!night ? <path d="M660,330 L980,330 L760,1500 L300,1500 Z" fill="#FFF3D0" opacity={0.3} /> : null}
      {night ? <rect width={1080} height={1920} fill="#5A78B8" opacity={0.08} /> : null}
      {/* wardrobe */}
      <Shape d={rr(60, 300, 380, 1000, 10)} fill={night ? "#5A4230" : "#8A6240"} />
      <path d="M250,320 V1280" stroke={night ? "#3F2E22" : "#6B4A30"} strokeWidth={8} />
      <circle cx={228} cy={800} r={10} fill="#D9B26A" />
      <circle cx={272} cy={800} r={10} fill="#D9B26A" />
      <Shape d={rr(100, 360, 120, 300, 8)} fill={night ? "#7A8AA0" : "#BFD3DE"} extra={{ opacity: 0.6 }} />
      {/* clock */}
      {clock ? <Clock x={540} y={250} r={70} h={clock[0]} m={clock[1]} dark={night} /> : null}
      <rect x={0} y={1420} width={1080} height={520} fill={night ? "#2A2338" : "#B98E62"} />
      <path d="M0,1420 H1080" stroke={night ? "#3C3250" : "#A07848"} strokeWidth={8} />
    </g>
  );
};

/** Christmas living room touches: fairy lights along the top and a small tree. */
export const XmasLights: React.FC<{ f: number; y?: number }> = ({ f, y = 230 }) => (
  <g>
    <path d={`M-20,${y} Q270,${y + 70} 540,${y} Q810,${y + 70} 1100,${y}`} stroke="#2B3A2A" strokeWidth={4} fill="none" />
    {Array.from({ length: 16 }).map((_, i) => {
      const x = -20 + i * 75;
      const k = (x + 20) / 1120;
      const yy = y + Math.sin(k * Math.PI * 2) * -1 + 70 * 4 * ((k * 2) % 1) * (1 - ((k * 2) % 1)) * 1;
      const c = ["#FF5E5E", "#FFD23F", "#5EC8FF", "#7CE08A"][i % 4];
      const on = 0.5 + 0.5 * Math.abs(Math.sin(f / 9 + i));
      return (
        <g key={i}>
          <circle cx={x} cy={yy + 14} r={22} fill={c} opacity={on * 0.35} />
          <ellipse cx={x} cy={yy + 14} rx={8} ry={12} fill={c} opacity={0.6 + 0.4 * on} />
        </g>
      );
    })}
  </g>
);

export const XmasTree: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-16} y={260} width={32} height={60} fill="#7A5236" />
    {[0, 1, 2].map((i) => (
      <Shape key={i} d={`M0,${i * 80} L${110 + i * 40},${140 + i * 80} H${-110 - i * 40} Z`} fill={i % 2 ? "#3E7D4E" : "#2F6B40"} />
    ))}
    {[
      [-40, 120],
      [50, 170],
      [-70, 250],
      [80, 260],
      [0, 210],
    ].map(([bx, by], i) => (
      <circle key={i} cx={bx} cy={by} r={12} fill={["#FF5E5E", "#FFD23F", "#5EC8FF"][i % 3]} opacity={0.7 + 0.3 * Math.sin(f / 8 + i)} />
    ))}
    <Shape d="M0,-34 L10,-8 L36,-8 L15,8 L23,34 L0,18 L-23,34 L-15,8 L-36,-8 L-10,-8 Z" fill="#FFD23F" />
  </g>
);

// ---------- props ----------

export const Clock: React.FC<{ x: number; y: number; r: number; h: number; m: number; dark?: boolean }> = ({ x, y, r, h, m, dark }) => {
  const ha = ((h % 12) + m / 60) * 30 * (Math.PI / 180);
  const ma = m * 6 * (Math.PI / 180);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={dark ? "#C9BDA6" : "#FFFDF6"} stroke="#6B4A33" strokeWidth={r * 0.13} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <circle key={i} cx={x + Math.sin(a) * r * 0.78} cy={y - Math.cos(a) * r * 0.78} r={r * 0.04} fill="#6B4A33" />;
      })}
      <path d={`M${x},${y} L${x + Math.sin(ha) * r * 0.5},${y - Math.cos(ha) * r * 0.5}`} stroke="#2B2420" strokeWidth={r * 0.1} strokeLinecap="round" />
      <path d={`M${x},${y} L${x + Math.sin(ma) * r * 0.72},${y - Math.cos(ma) * r * 0.72}`} stroke="#2B2420" strokeWidth={r * 0.07} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r * 0.07} fill="#2B2420" />
    </g>
  );
};

/** A big phone filling the middle of the frame. Rows go in children, starting at y 400. */
export const Phone: React.FC<{ title: string; sub?: string; badge?: string; children?: React.ReactNode; x?: number; y?: number; s?: number; rot?: number }> = ({
  title,
  sub,
  badge,
  children,
  x = 0,
  y = 0,
  s = 1,
  rot = 0,
}) => (
  <g transform={`translate(${x},${y}) rotate(${rot} 540 700) translate(540 700) scale(${s}) translate(-540 -700)`} fontFamily={FONT}>
    <Shape d={rr(230, 150, 620, 1110, 70)} fill="#14161C" />
    <rect x={252} y={172} width={576} height={1066} rx={52} fill="#F3EEE4" />
    <rect x={470} y={186} width={140} height={30} rx={15} fill="#14161C" />
    <rect x={252} y={232} width={576} height={130} fill="#C8563A" />
    <circle cx={318} cy={297} r={38} fill="#FFE2C2" />
    <text x={318} y={312} textAnchor="middle" fontSize={40} fontWeight={800} fill="#C8563A">
      পি
    </text>
    <text x={372} y={292} fontSize={40} fontWeight={800} fill="#FFFFFF">
      {title}
    </text>
    {sub ? (
      <text x={372} y={336} fontSize={28} fill="#FFE7D9">
        {sub}
      </text>
    ) : null}
    {badge ? (
      <g>
        <rect x={680} y={262} width={124} height={70} rx={35} fill="#FFFFFF" />
        <text x={742} y={310} textAnchor="middle" fontSize={42} fontWeight={800} fill="#C8563A">
          {badge}
        </text>
      </g>
    ) : null}
    {children}
  </g>
);

/** One message or order row on the Phone, sliding in at frame `at`. */
export const Row: React.FC<{ i: number; t: number; at: number; title: string; tag?: string; tagC?: string; line?: string; hot?: boolean }> = ({ i, t, at, title, tag, tagC = "#2D7A43", line, hot }) => {
  const k = Math.max(0, Math.min(1, (t - at) / 8));
  const y = 392 + i * 138 + (1 - k) * 40;
  return (
    <g opacity={k} fontFamily={FONT}>
      <rect x={272} y={y} width={536} height={122} rx={20} fill="#FFFFFF" stroke="#E2D8C6" strokeWidth={3} />
      <text x={296} y={y + 48} fontSize={32} fontWeight={800} fill="#2B2420">
        {title}
      </text>
      {tag ? (
        <g>
          <rect x={612} y={y + 16} width={178} height={42} rx={21} fill={tagC === "#2D7A43" ? "#DDF1E1" : "#FCE3DA"} />
          <text x={701} y={y + 45} textAnchor="middle" fontSize={25} fontWeight={800} fill={tagC}>
            {tag}
          </text>
        </g>
      ) : null}
      {line ? (
        <g>
          <rect x={292} y={y + 66} width={360} height={42} rx={21} fill={hot ? "#FFE08A" : "#EFE8DA"} />
          <text x={312} y={y + 96} fontSize={27} fontWeight={700} fill="#5A3A1A">
            {line}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** A paper note or letter with handwritten lines, revealed line by line from frame `at`. */
export const Paper: React.FC<{ x: number; y: number; w: number; lines: string[]; t: number; at?: number; step?: number; rot?: number; size?: number; color?: string; ruled?: boolean; folds?: boolean }> = ({
  x,
  y,
  w,
  lines,
  t,
  at = 0,
  step = 18,
  rot = -3,
  size = 50,
  color = "#24345E",
  ruled = true,
  folds,
}) => {
  const lh = size * 1.55;
  const h = lines.length * lh + size * 1.6;
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x + 10} y={y + 14} width={w} height={h} rx={8} fill="#000" opacity={0.25} />
      <rect x={x} y={y} width={w} height={h} rx={8} fill="#FFFDF4" />
      {ruled ? lines.map((_, i) => <path key={i} d={`M${x + 30},${y + size * 1.2 + i * lh + 14} H${x + w - 30}`} stroke="#BFD3EA" strokeWidth={3} />) : null}
      {folds ? <path d={`M${x},${y + h / 2} H${x + w} M${x + w / 2},${y} V${y + h}`} stroke="#E6DCC6" strokeWidth={3} /> : null}
      {lines.map((l, i) => {
        const k = Math.max(0, Math.min(1, (t - at - i * step) / 10));
        return (
          <text key={i} x={x + 34} y={y + size * 1.15 + i * lh} fontSize={size} fontFamily={HAND} fontWeight={600} fill={color} opacity={k}>
            {l}
          </text>
        );
      })}
    </g>
  );
};

export const CakeBox: React.FC<{ x: number; y: number; s?: number; c?: string; label?: boolean }> = ({ x, y, s = 1, c = "#FFFFFF", label = true }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Shape d={rr(-130, -70, 260, 140, 10)} fill={c} />
    <rect x={-130} y={-12} width={260} height={24} fill="#D4475E" opacity={0.9} />
    <rect x={-12} y={-70} width={24} height={140} fill="#D4475E" opacity={0.9} />
    <path d="M0,-70 C-40,-110 -70,-80 -30,-70 M0,-70 C40,-110 70,-80 30,-70" stroke="#D4475E" strokeWidth={10} fill="none" />
    {label ? (
      <text x={-70} y={54} textAnchor="middle" fontSize={18} fontWeight={800} fill="#C8563A" fontFamily={FONT}>
        পিউ&apos;জ ওভেন
      </text>
    ) : null}
  </g>
);

/** A stack of n cake boxes, bottom centre at (x, y). */
export const BoxStack: React.FC<{ x: number; y: number; n: number; s?: number; wob?: number }> = ({ x, y, n, s = 1, wob = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <CakeBox key={i} x={x + Math.sin(i * 1.9) * 10 * s + wob * Math.sin(i) * 4} y={y - 70 * s - i * 132 * s} s={s} c={i % 2 ? "#F7D9E3" : "#FFFFFF"} label={i % 3 === 0} />
    ))}
  </g>
);

export const Cake: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={110} rx={200} ry={34} fill="#E9E2D6" />
    <Shape d="M-160,0 H160 V100 Q0,130 -160,100 Z" fill="#6B3A2A" />
    <Shape d="M-160,0 Q0,-40 160,0 Q160,30 130,40 Q100,20 80,44 Q50,22 20,46 Q-10,22 -40,46 Q-70,22 -100,44 Q-130,22 -160,36 Z" fill="#F6E3D0" />
    <ellipse cx={0} cy={0} rx={160} ry={34} fill="#F6E3D0" />
    {[-90, -30, 30, 90].map((cx, i) => (
      <circle key={i} cx={cx} cy={-8 + (i % 2) * 6} r={16} fill="#C8263A" />
    ))}
  </g>
);

export const WallCalendar: React.FC<{ x: number; y: number; month: string; day: string; s?: number; flip?: number }> = ({ x, y, month, day, s = 1, flip = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fontFamily={FONT}>
    <Shape d={rr(-150, -20, 300, 360, 14)} fill="#FFFDF6" />
    <rect x={-150} y={-20} width={300} height={90} rx={14} fill="#C8263A" />
    <text x={0} y={42} textAnchor="middle" fontSize={44} fontWeight={800} fill="#FFFFFF">
      {month}
    </text>
    <text x={0} y={250} textAnchor="middle" fontSize={170} fontWeight={900} fill="#2B2420">
      {day}
    </text>
    {[-90, -30, 30, 90].map((cx) => (
      <rect key={cx} x={cx - 6} y={-36} width={12} height={40} rx={6} fill="#5A5A5A" />
    ))}
    {flip > 0 ? <Shape d={`M-150,${70} H150 V${70 + 270 * (1 - flip)} H-150 Z`} fill="#F1EADC" extra={{ opacity: 1 - flip * 0.6 }} /> : null}
  </g>
);

export const Newspaper: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) scale(${0.4 + 0.6 * open},1)`}>
    <Shape d="M-200,0 L200,0 L190,240 L-190,240 Z" fill="#F1EEE6" />
    <path d="M0,0 V240" stroke="#C9C3B6" strokeWidth={4} />
    <rect x={-175} y={20} width={150} height={64} fill="#3C3C3C" />
    {[110, 140, 170, 200].map((yy) => (
      <path key={yy} d={`M-175,${yy} H-25 M25,${yy - 90} H175 M25,${yy} H175`} stroke="#B9B3A6" strokeWidth={8} />
    ))}
  </g>
);

/** Bed seen from the side and a little above: mattress band with a pillow at the right end. */
export const Bed: React.FC<{ x: number; y: number; w: number; c?: string; night?: boolean; pillowAt?: "left" | "right" }> = ({ x, y, w, c = "#E9D9C2", night = true, pillowAt = "right" }) => {
  const wood = night ? "#4E3A2A" : "#7A5236";
  const px = pillowAt === "right" ? x + w - 200 : x + 30;
  return (
    <g>
      <Shape d={rr(x - 20, y - 20, w + 40, 2000 - y, 20)} fill={wood} />
      {[0, 1].map((i) => (
        <g key={i}>
          <Shape d={rr(x + 20 + (i * w) / 2, y + 170, w / 2 - 40, 220, 12)} fill={shadeHex(wood, 1.12)} />
          <rect x={x + (w / 4) * (1 + 2 * i) - 40} y={y + 270} width={80} height={14} rx={7} fill={shadeHex(wood, 0.7)} />
        </g>
      ))}
      <Shape d={rr(x, y, w, 130, 30)} fill={night ? shadeHex(c, 0.7) : c} />
      <Shape d={rr(px, y - 70, 170, 100, 46)} fill={night ? "#B8BCD0" : "#FFFFFF"} />
      <Shape d={rr(x - 30, y - 220, 50, 480, 16)} fill={wood} />
      <Shape d={rr(x + w - 20, y - 160, 50, 420, 16)} fill={wood} />
    </g>
  );
};

/** Blanket over a lying sleeper, from (x0, y) to (x1, y). `off` 0..1 slides it down to the floor. */
export const Blanket: React.FC<{ x0: number; x1: number; y: number; c: string; off?: number; thin?: boolean; pattern?: boolean }> = ({ x0, x1, y, c, off = 0, thin, pattern }) => {
  const dy = off * 300;
  const dx = off * 60;
  const h = thin ? 70 : 120;
  return (
    <g transform={`translate(${-dx},${dy}) rotate(${off * -8} ${x0} ${y})`} opacity={1 - off * 0.15}>
      <Shape d={`M${x0},${y - h * 0.4} Q${(x0 + x1) / 2},${y - h * 0.9} ${x1},${y - h * 0.5} Q${x1 + 30},${y + h * 0.3} ${x1 + 10},${y + h} L${x0 - 10},${y + h} Q${x0 - 30},${y + h * 0.3} ${x0},${y - h * 0.4} Z`} fill={c} />
      {pattern ? (
        <path d={`M${x0 + 20},${y + h * 0.55} H${x1 - 10}`} stroke={shadeHex(c, 1.35)} strokeWidth={12} strokeDasharray="30 18" />
      ) : (
        <path d={`M${x0 + 40},${y - h * 0.1} Q${(x0 + x1) / 2},${y - h * 0.4} ${x1 - 30},${y - h * 0.1}`} stroke={shadeHex(c, 0.8)} strokeWidth={5} fill="none" />
      )}
    </g>
  );
};

/** Bedcovers over a sleeper, covering everything from `top` down to the mattress edge. */
export const Covers: React.FC<{ x0: number; x1: number; top: number; bottom: number; c: string; off?: number; pattern?: boolean; thin?: boolean }> = ({ x0, x1, top, bottom, c, off = 0, pattern, thin }) => {
  const m = x0 + (x1 - x0) * 0.42;
  const d = `M${x0 - 18},${bottom} L${x0 - 10},${top + 34} Q${x0 - 6},${top + 4} ${x0 + 40},${top + 6} C${m - 120},${top + 8} ${m - 60},${top - 16} ${m},${top - 14} C${m + 70},${top - 12} ${m + 120},${top + 6} ${x1 - 40},${top + 2} Q${x1 + 10},${top} ${x1 + 14},${top + 40} L${x1 + 26},${bottom} Z`;
  return (
    <g transform={`translate(${-90 * off},${300 * off}) rotate(${-5 * off} ${x0} ${bottom})`}>
      <Shape d={d} fill={c} />
      {pattern ? (
        <>
          <path d={`M${x0 + 10},${bottom - 40} H${x1 + 10}`} stroke="#E9B94A" strokeWidth={12} strokeDasharray="30 16" />
          <path d={`M${x0 + 10},${top + 40} H${x1}`} stroke={shadeHex(c, 1.3)} strokeWidth={6} strokeDasharray="12 18" />
        </>
      ) : (
        <path d={`M${x0 + 60},${top + 60} Q${m},${top + 30} ${x1 - 40},${top + 70}`} stroke={shadeHex(c, 0.82)} strokeWidth={thin ? 3 : 6} fill="none" />
      )}
      {thin ? <path d={`M${x0 + 30},${bottom - 20} H${x1}`} stroke={shadeHex(c, 0.85)} strokeWidth={3} /> : null}
    </g>
  );
};

/** Outer shoulder half-width, the same numbers Toon.tsx uses. */
const shoulderOf = (w: Who) => (w.kid ? 128 : w.female ? 152 : w.old ? 200 : 214);

/**
 * Someone asleep on a Bed: the body lying with its head on the pillow to the right, under covers.
 * (x, y) is the middle of the face; the covers run from the bed's left edge up to the neck.
 */
export const Sleeper: React.FC<{ who: string; x: number; y: number; s: number; bedX: number; bottom: number; c: string; p?: Partial<Pose>; off?: number; pattern?: boolean; thin?: boolean; shiver?: number; kick?: number }> = ({
  who,
  x,
  y,
  s,
  bedX,
  bottom,
  c,
  p,
  off,
  pattern,
  thin,
  shiver,
  kick = 0,
}) => {
  const top = y - shoulderOf(useReel().cast[who]) * s - 24;
  const x1 = x + 20 * s - 200 * s;
  return (
    <g>
      <Lying who={who} x={x} y={y} s={s} p={p} shiver={shiver} fromX={bedX} talk={false} />
      <g transform={`translate(${Math.sin(kick * 9) * 10 * kick},${-Math.abs(Math.sin(kick * 9)) * 14 * kick})`}>
        <Covers x0={bedX + 6} x1={x1} top={top} bottom={bottom} c={c} off={off} pattern={pattern} thin={thin} />
      </g>
    </g>
  );
};

/** Christmas stocking hanging from a nail, optional folded letter sticking out. */
export const Stocking: React.FC<{ x: number; y: number; s?: number; letter?: number; rot?: number }> = ({ x, y, s = 1, letter = 0, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,-40 V0" stroke="#6B4A33" strokeWidth={6} />
    {letter > 0 ? (
      <g transform={`translate(${30 * letter},${-60 * letter}) rotate(${-12 * letter})`}>
        <Shape d={rr(-40, -40, 90, 120, 4)} fill="#FFFDF4" />
        <path d="M-30,-14 H40 M-30,8 H40 M-30,30 H30" stroke="#24345E" strokeWidth={4} />
        <rect x={-10} y={50} width={80} height={36} rx={3} fill="#9AC28C" />
      </g>
    ) : null}
    <Shape d="M-60,10 H60 V150 Q60,190 100,200 Q150,214 140,260 Q128,300 70,290 L-10,270 Q-60,256 -60,200 Z" fill="#C8263A" />
    <Shape d={rr(-72, -4, 144, 56, 22)} fill="#FFFFFF" />
  </g>
);

/** A shawl draped over a standing figure's shoulders, drawn in the figure's pose space. */
export const ShawlOn: React.FC<{ c: string; border?: string }> = ({ c, border = "#E9B94A" }) => (
  <g>
    <Shape d="M-170,250 C-120,206 -60,214 0,250 C60,214 120,206 170,250 L200,700 C140,730 60,720 0,690 C-60,720 -140,730 -200,700 Z" fill={c} />
    <path d="M-196,690 C-140,716 -60,708 0,680 C60,708 140,716 196,690" stroke={border} strokeWidth={14} fill="none" />
    <path d="M-120,260 L-150,640 M120,260 L150,640" stroke={shadeHex(c, 0.8)} strokeWidth={6} />
  </g>
);

/** A folded shawl lying on its own (a gift by the stocking). */
export const FoldedShawl: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#B3202E" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Shape d={rr(-180, -40, 360, 90, 20)} fill={shadeHex(c, 0.85)} />
    <Shape d={rr(-170, -90, 340, 90, 22)} fill={c} />
    <path d="M-160,-20 H160" stroke="#E9B94A" strokeWidth={10} strokeDasharray="20 12" />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M${-150 + i * 37},50 v22`} stroke={shadeHex(c, 0.75)} strokeWidth={6} strokeLinecap="round" />
    ))}
  </g>
);

/** A phone lock-screen alarm. */
export const Alarm: React.FC<{ x: number; y: number; s?: number; time: string; ring?: number }> = ({ x, y, s = 1, time, ring = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${Math.sin(ring * 3) * 4 * (ring > 0 ? 1 : 0)}) scale(${s})`} fontFamily={FONT}>
    <Shape d={rr(-120, -220, 240, 440, 34)} fill="#14161C" />
    <rect x={-106} y={-206} width={212} height={412} rx={24} fill="#1F2A44" />
    <text x={0} y={-40} textAnchor="middle" fontSize={78} fontWeight={900} fill="#FFFFFF">
      {time}
    </text>
    <text x={0} y={20} textAnchor="middle" fontSize={30} fontWeight={800} fill="#FFD23F">
      অ্যালার্ম
    </text>
    {ring > 0 ? [1, 2].map((k) => <circle key={k} cx={0} cy={-60} r={140 + k * 30 + (ring % 1) * 20} fill="none" stroke="#FFD23F" strokeWidth={4} opacity={0.4 / k} />) : null}
  </g>
);
