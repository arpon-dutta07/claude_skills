import React from "react";
import { random } from "remotion";
import { Shape } from "./Toon";
import { FONT } from "./reel";

// Backgrounds for the 1080x1920 front-facing lab. Pure functions of the frame.

export const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;

export const Grad: React.FC<{ id: string; a: string; b: string }> = ({ id, a, b }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);

export const Glow: React.FC<{ id: string; cx: number; cy: number; r: number; c: string; o: number }> = ({ id, cx, cy, r, c, o }) => (
  <>
    <radialGradient id={id}>
      <stop offset="0" stopColor={c} stopOpacity={o} />
      <stop offset="1" stopColor={c} stopOpacity={0} />
    </radialGradient>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
  </>
);

export const NightCity: React.FC<{ x: number; y: number; w: number; h: number; seed: string }> = ({ x, y, w, h, seed }) => {
  const blocks = [];
  let cx = x;
  let i = 0;
  while (cx < x + w) {
    const bw = 50 + random(`${seed}w${i}`) * 70;
    const bh = h * (0.3 + random(`${seed}h${i}`) * 0.45);
    blocks.push(
      <g key={i}>
        <rect x={cx} y={y + h - bh} width={bw} height={bh} fill="#22304A" />
        {Array.from({ length: Math.floor(bh / 34) }).map((_, r) =>
          [0, 1].map((c) =>
            random(`${seed}l${i}${r}${c}`) > 0.55 ? <rect key={`${r}${c}`} x={cx + 10 + c * (bw / 2 - 4)} y={y + h - bh + 12 + r * 34} width={bw / 2 - 18} height={14} fill="#F5C66B" opacity={0.85} /> : null,
          ),
        )}
      </g>,
    );
    cx += bw + 6;
    i++;
  }
  return <g>{blocks}</g>;
};

export const Kitchen: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <Grad id="kw" a="#35506A" b="#1F3044" />
      <clipPath id="kwin">
        <rect x={104} y={324} width={352} height={472} />
      </clipPath>
    </defs>
    <rect width={1080} height={1920} fill="url(#kw)" />
    <Shape d={rr(80, 300, 400, 520, 16)} fill="#E8DCC4" />
    <g clipPath="url(#kwin)">
      <rect x={104} y={324} width={352} height={472} fill="#141F36" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <circle key={i} cx={130 + random(`ks${i}`) * 300} cy={350 + random(`kt${i}`) * 200} r={2 + random(`kr${i}`) * 2} fill="#FFF7DE" opacity={0.5 + 0.5 * Math.sin(f / 9 + i)} />
      ))}
      <circle cx={380} cy={420} r={36} fill="#F6EDC9" />
      <circle cx={368} cy={412} r={36} fill="#141F36" opacity={0.0} />
      <NightCity x={96} y={560} w={380} h={240} seed="k" />
    </g>
    <path d="M280,324 V796 M104,560 H456" stroke="#E8DCC4" strokeWidth={16} />
    {/* shelf + jars */}
    <Shape d={rr(640, 600, 400, 24, 6)} fill="#A9744B" />
    {[
      [680, "#E7C07A", 92],
      [770, "#D9785B", 120],
      [870, "#9DC3A6", 84],
      [960, "#EFE7D6", 110],
    ].map(([x, c, h], i) => (
      <g key={i}>
        <Shape d={rr(x as number, 600 - (h as number), 70, h as number, 14)} fill={c as string} />
        <Shape d={rr((x as number) + 6, 590 - (h as number), 58, 18, 6)} fill="#7B5236" />
      </g>
    ))}
    {/* pendant lamp */}
    <path d="M800,0 V230" stroke="#151E2B" strokeWidth={6} />
    <Glow id="klamp" cx={800} cy={300} r={420} c="#FFD79A" o={0.42} />
    <Shape d="M730,300 Q800,200 870,300 Z" fill="#E6A44A" />
    <ellipse cx={800} cy={302} rx={40} ry={10} fill="#FFF2C8" />
    {/* tiles and counter */}
    <rect x={0} y={1160} width={1080} height={300} fill="#3E5A72" />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M${i * 96},1160 V1460`} stroke="#33495E" strokeWidth={4} />
    ))}
    {[1240, 1320, 1400].map((y) => (
      <path key={y} d={`M0,${y} H1080`} stroke="#33495E" strokeWidth={4} />
    ))}
    <Shape d={rr(-20, 1450, 1120, 60, 10)} fill="#B88456" />
    <rect x={0} y={1510} width={1080} height={420} fill="#2A3B4F" />
    {/* oven */}
    <Shape d={rr(770, 1040, 290, 410, 18)} fill="#D7DCE0" />
    <Shape d={rr(800, 1150, 230, 220, 14)} fill="#2A2420" />
    <rect x={812} y={1162} width={206} height={196} rx={10} fill="#F08A2E" opacity={0.75 + 0.15 * Math.sin(f / 7)} />
    <Glow id="kov" cx={915} cy={1260} r={260} c="#FF9A3C" o={0.35} />
    {[830, 900, 970].map((x) => (
      <circle key={x} cx={x} cy={1090} r={16} fill="#5D646B" />
    ))}
    {/* cake on the counter */}
    <ellipse cx={180} cy={1452} rx={130} ry={16} fill="#E7EBF0" />
    <Shape d="M90,1450 V1370 Q180,1346 270,1370 V1450 Q180,1466 90,1450 Z" fill="#F4D7AE" />
    <Shape d="M90,1370 Q180,1346 270,1370 Q180,1394 90,1370 Z" fill="#6E3A28" />
    <path d="M90,1404 Q180,1426 270,1404" stroke="#E7A6B8" strokeWidth={12} fill="none" />
  </g>
);

export const Living: React.FC<{ f: number; night?: boolean }> = ({ f, night }) => {
  const wall = night ? ["#353D5E", "#232842"] : ["#F4E6C9", "#E8D2A8"];
  return (
    <g>
      <defs>
        <Grad id={`lw${night ? "n" : "d"}`} a={wall[0]} b={wall[1]} />
        <Grad id={`ls${night ? "n" : "d"}`} a={night ? "#0F1830" : "#8FCDF0"} b={night ? "#24345A" : "#D9F0FB"} />
        <clipPath id="lwin">
          <rect x={640} y={330} width={340} height={540} />
        </clipPath>
      </defs>
      <rect width={1080} height={1920} fill={`url(#lw${night ? "n" : "d"})`} />
      {!night ? <path d="M640,330 L980,330 L700,1500 L300,1500 Z" fill="#FFF6DA" opacity={0.35} /> : null}
      <Shape d={rr(620, 310, 380, 580, 14)} fill={night ? "#C9BDA6" : "#FBF4E6"} />
      <g clipPath="url(#lwin)">
        <rect x={640} y={330} width={340} height={540} fill={`url(#ls${night ? "n" : "d"})`} />
        {night ? (
          <>
            <circle cx={900} cy={420} r={34} fill="#F6EDC9" />
            <NightCity x={630} y={640} w={360} h={230} seed="l" />
          </>
        ) : (
          <>
            {[0, 1].map((i) => {
              const x = 660 + ((f * 0.6 + i * 200) % 420) - 60;
              return (
                <g key={i} fill="#FFFFFF" opacity={0.95}>
                  <ellipse cx={x} cy={420 + i * 90} rx={60} ry={24} />
                  <ellipse cx={x + 40} cy={406 + i * 90} rx={40} ry={26} />
                </g>
              );
            })}
            <path d="M630,760 Q700,700 760,740 Q820,690 880,740 Q940,700 1000,760 V880 H630 Z" fill="#7FB487" />
          </>
        )}
      </g>
      <path d="M810,330 V870 M640,600 H980" stroke={night ? "#C9BDA6" : "#FBF4E6"} strokeWidth={14} />
      {/* curtains */}
      {[-1, 1].map((s) => {
        const x0 = s < 0 ? 600 : 1020;
        const sway = Math.sin(f / 25 + s) * 6;
        return <Shape key={s} d={`M${x0 - 40},290 H${x0 + 40} C${x0 + 30 + sway},600 ${x0 + 50},800 ${x0 + 36 + sway},940 H${x0 - 36 + sway} C${x0 - 50},800 ${x0 - 30 + sway},600 ${x0 - 40},290 Z`} fill={night ? "#7A3E3A" : "#C9643E"} />;
      })}
      <Shape d={rr(560, 270, 500, 26, 13)} fill="#6B4A33" />
      {/* clock + photo */}
      <circle cx={240} cy={400} r={78} fill={night ? "#C9BDA6" : "#FFFDF6"} stroke="#6B4A33" strokeWidth={10} />
      <path d={`M240,400 L${240 + 40 * Math.sin(f / 60)},${400 - 40 * Math.cos(f / 60)} M240,400 L270,420`} stroke="#2B2420" strokeWidth={7} strokeLinecap="round" />
      <Shape d={rr(110, 560, 250, 190, 10)} fill="#8A5A3A" />
      <rect x={128} y={578} width={214} height={154} fill={night ? "#6F7F86" : "#B9D6C9"} />
      <path d="M128,732 L200,650 L250,700 L290,660 L342,732 Z" fill={night ? "#4C5C58" : "#6E9F86"} />
      {night ? <Glow id="llamp" cx={150} cy={1050} r={520} c="#FFC978" o={0.45} /> : null}
      {night ? (
        <g>
          <path d="M150,1080 V1500" stroke="#2A2420" strokeWidth={10} />
          <Shape d="M70,1080 L110,950 H190 L230,1080 Z" fill="#E9B96A" />
        </g>
      ) : null}
      {/* plant */}
      <g>
        {[-0.6, -0.25, 0.1, 0.45, 0.8].map((a, i) => (
          <Shape key={i} d={`M960,1260 Q${960 + Math.sin(a + Math.sin(f / 30) * 0.03) * 120},${1060 - i * 10} ${960 + Math.sin(a) * 200},${1000 + Math.abs(a) * 100} Q${960 + Math.sin(a) * 90},${1140} 960,1260 Z`} fill={night ? "#3F6B57" : "#5E9C70"} />
        ))}
        <Shape d="M890,1250 H1030 L1010,1400 H910 Z" fill="#C96F45" />
      </g>
      {/* sofa back */}
      <Shape d={rr(-40, 1380, 1160, 600, 60)} fill={night ? "#7E6233" : "#D9A441"} />
      <path d="M540,1400 V1920" stroke={night ? "#6A5129" : "#C08E33"} strokeWidth={8} />
    </g>
  );
};

export const Bathroom: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <Grad id="bw" a="#5C7B8E" b="#3A5264" />
    </defs>
    <rect width={1080} height={1920} fill="url(#bw)" />
    {Array.from({ length: 13 }).map((_, i) => (
      <path key={`v${i}`} d={`M${i * 90},0 V1920`} stroke="#4E6B7D" strokeWidth={4} />
    ))}
    {Array.from({ length: 22 }).map((_, i) => (
      <path key={`h${i}`} d={`M0,${i * 90} H1080`} stroke="#4E6B7D" strokeWidth={4} />
    ))}
    <Shape d="M300,240 h480 a40,40 0 0 1 40,40 v440 a40,40 0 0 1 -40,40 h-480 a40,40 0 0 1 -40,-40 v-440 a40,40 0 0 1 40,-40 Z" fill="#C9D6DD" />
    <rect x={286} y={266} width={508} height={488} rx={28} fill="#8FA9B6" />
    <path d="M330,300 L420,300 L330,420 Z M720,700 L760,640 L760,700 Z" fill="#FFFFFF" opacity={0.35} />
    <Glow id="bbulb" cx={540} cy={180} r={460} c="#CFE6FF" o={0.25} />
    <Shape d={rr(500, 150, 80, 40, 18)} fill="#E8F1F6" />
    {/* sink and tap with running water */}
    <Shape d="M700,1160 H1080 V1250 Q890,1330 700,1250 Z" fill="#E5ECEF" />
    <Shape d={rr(860, 1040, 30, 110, 10)} fill="#B9C3C9" />
    <Shape d={rr(860, 1040, 110, 28, 12)} fill="#B9C3C9" />
    <path d={`M956,1068 V1196`} stroke="#BFE3FA" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
    <path d={`M956,${1068 + ((f * 9) % 40)} V1196`} stroke="#FFFFFF" strokeWidth={4} strokeDasharray="16 24" opacity={0.8} />
    <ellipse cx={956} cy={1200} rx={30 + 4 * Math.sin(f / 2)} ry={8} fill="#DFF2FF" opacity={0.8} />
  </g>
);

export const OfficeGate: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <Grad id="os" a="#7FC1EA" b="#DCEFF9" />
      <Grad id="og" a="#5E93BD" b="#3E6E98" />
      <clipPath id="otower">
        <rect x={150} y={150} width={780} height={1100} />
      </clipPath>
    </defs>
    <rect width={1080} height={1920} fill="url(#os)" />
    {[0, 1, 2].map((i) => {
      const x = ((f * 0.5 + i * 420) % 1400) - 200;
      return (
        <g key={i} fill="#FFFFFF" opacity={0.9}>
          <ellipse cx={x} cy={160 + i * 70} rx={90} ry={30} />
          <ellipse cx={x + 60} cy={140 + i * 70} rx={60} ry={34} />
        </g>
      );
    })}
    <Shape d="M150,150 H930 V1250 H150 Z" fill="url(#og)" />
    <g clipPath="url(#otower)">
      {Array.from({ length: 9 }).map((_, c) => (
        <path key={`c${c}`} d={`M${150 + c * 97.5},150 V1250`} stroke="#9CC4E0" strokeWidth={5} />
      ))}
      {Array.from({ length: 14 }).map((_, r) => (
        <path key={`r${r}`} d={`M150,${150 + r * 82} H930`} stroke="#9CC4E0" strokeWidth={5} />
      ))}
      <path d="M150,700 L700,150 L820,150 L150,820 Z" fill="#FFFFFF" opacity={0.16} />
      <path d="M380,1250 L930,700 L930,780 L460,1250 Z" fill="#FFFFFF" opacity={0.12} />
    </g>
    {/* trees */}
    {[
      [40, 1060],
      [1040, 1080],
    ].map(([x, y], i) => (
      <g key={i}>
        <rect x={x - 14} y={y} width={28} height={260} fill="#7A5236" />
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx={x + Math.cos(k * 1.7) * 70} cy={y - 40 + Math.sin(k * 1.7) * 50 + Math.sin(f / 20 + k) * 3} r={95} fill={k % 2 ? "#5C9B5A" : "#4C8A4E"} />
        ))}
      </g>
    ))}
    {/* boundary wall, gate, barrier, sign */}
    <Shape d={rr(-20, 1180, 1120, 170, 8)} fill="#EFE6D3" />
    <path d="M0,1210 H1080" stroke="#D8CBB0" strokeWidth={6} />
    <Shape d={rr(330, 196, 420, 100, 16)} fill="#2F5F8C" />
    <text x={540} y={266} textAnchor="middle" fontSize={50} fontWeight={800} fill="#FFFFFF" fontFamily={FONT}>
      সেক্টর ফাইভ
    </text>
    <rect x={0} y={1350} width={1080} height={600} fill="#A9A49A" />
    <path d="M0,1350 H1080" stroke="#8D887E" strokeWidth={8} />
  </g>
);

/** Full-screen order list on a phone (scene 4). */
export const OrdersPhone: React.FC<{ f: number; font: string; hot: number }> = ({ f, font, hot }) => {
  const bn = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  const count = Math.min(30, 12 + Math.floor(f / 4));
  const items = ["চকোলেট কেক", "রেড ভেলভেট", "প্লাম কেক", "ভ্যানিলা কেক", "চকোলেট কেক", "ব্ল্যাক ফরেস্ট"];
  return (
    <g fontFamily={font}>
      <Shape d={rr(230, 150, 620, 1110, 70)} fill="#14161C" />
      <rect x={252} y={172} width={576} height={1066} rx={52} fill="#F3EEE4" />
      <rect x={470} y={186} width={140} height={30} rx={15} fill="#14161C" />
      <rect x={252} y={232} width={576} height={130} fill="#C8563A" />
      <circle cx={318} cy={297} r={38} fill="#FFE2C2" />
      <text x={318} y={312} textAnchor="middle" fontSize={40} fontWeight={800} fill="#C8563A">
        পি
      </text>
      <text x={372} y={292} fontSize={40} fontWeight={800} fill="#FFFFFF">
        পিউ&apos;জ ওভেন
      </text>
      <text x={372} y={336} fontSize={28} fill="#FFE7D9">
        নতুন অর্ডার
      </text>
      <rect x={680} y={262} width={124} height={70} rx={35} fill="#FFFFFF" />
      <text x={742} y={310} textAnchor="middle" fontSize={42} fontWeight={800} fill="#C8563A">
        {bn(count)}
      </text>
      {items.map((it, i) => {
        const t = Math.max(0, Math.min(1, (f - 6 - i * 7) / 8));
        const y = 392 + i * 138 + (1 - t) * 40;
        return (
          <g key={i} opacity={t}>
            <rect x={272} y={y} width={536} height={122} rx={20} fill="#FFFFFF" stroke="#E2D8C6" strokeWidth={3} />
            <text x={296} y={y + 46} fontSize={32} fontWeight={800} fill="#2B2420">
              {it}
            </text>
            <rect x={640} y={y + 16} width={150} height={40} rx={20} fill="#DDF1E1" />
            <text x={715} y={y + 45} textAnchor="middle" fontSize={24} fontWeight={700} fill="#2D7A43">
              পেমেন্ট হয়েছে
            </text>
            <rect x={292} y={y + 66} width={300} height={42} rx={21} fill={hot > 0 ? "#FFE08A" : "#EFE8DA"} />
            <text x={312} y={y + 96} fontSize={27} fontWeight={700} fill="#5A3A1A">
              সেক্টর ফাইভ, টাওয়ার সাত
            </text>
          </g>
        );
      })}
    </g>
  );
};
