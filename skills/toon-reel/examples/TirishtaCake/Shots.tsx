import React from "react";
import { interpolate } from "remotion";
import { Fig, FONT, HAND, ramp, Scene, useReel, useShot } from "../../toon-kit/reel";
import { Bathroom, Kitchen, Living, OfficeGate, OrdersPhone, rr } from "../../toon-kit/sets";
import { BoxStack, bn, Cab, Cake, CakeBox, Clock, Hallway, Newspaper, Office, Paper, Phone, Row, Tower, WallCalendar, XmasLights, XmasTree } from "../../toon-kit/props";
import { Shape, type Pose } from "../../toon-kit/Toon";

// তিরিশটা কেক: one shot per beat. Each shot opens on the script word listed in timeline.ts.
const P = "পিউ";
const S = "সৌম্য";
const G = "সিকিউরিটি";

/** Frame the word with this script index starts on. */
const useOn = () => useReel().tl.on;

const paper = (y: number) => <Newspaper x={0} y={y} s={1} />;

/** Two people at home: সৌম্য left, পিউ right. */
const TWO_S: Pose = { x: 300, y: 770, s: 1.42 };
const TWO_P: Pose = { x: 790, y: 800, s: 1.38 };
const CLOSE: Pose = { x: 540, y: 730, s: 1.9 };

const Flash: React.FC<{ at: number }> = ({ at }) => {
  const { f } = useShot();
  const k = f >= at ? interpolate(f - at, [0, 2, 9], [0, 0.85, 0], { extrapolateRight: "clamp" }) : 0;
  return <rect x={-500} y={-500} width={2080} height={2920} fill="#FFFFFF" opacity={k} />;
};

const Bubble: React.FC<{ x: number; y: number; text: string; k: number; w?: number; c?: string; size?: number }> = ({ x, y, text, k, w = 520, c = "#FFFFFF", size = 40 }) => (
  <g opacity={k} transform={`translate(${x},${y + (1 - k) * 30}) scale(${0.85 + 0.15 * k})`}>
    <Shape d={rr(-w / 2, -50, w, 100, 50)} fill={c} />
    <text x={0} y={14} textAnchor="middle" fontSize={size} fontWeight={800} fill="#2B2420" fontFamily={FONT}>
      {text}
    </text>
  </g>
);

// 1. hook: পিউ shouts the news in the kitchen
export const S01: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const hop = Math.abs(Math.sin(f / 6)) * 12 * (f < on(4) ? 1 : 0.25);
  const p: Pose = { ...CLOSE, y: 720 - hop, eyes: "wide", brow: "up", mouth: f < on(2) ? "shout" : "grin", handR: [176, 60], handL: [-104, 96], blush: 1, look: [0, 0] };
  return (
    <Scene bg={<Kitchen f={f} />} cam={{ z: 1.02, push: 0.06 }}>
      <Fig who={P} p={p} />
      <g transform={`translate(${p.x},${p.y}) scale(${p.s}) translate(184,-6) rotate(8) scale(0.8)`}>
        <Shape d={rr(-64, -112, 128, 230, 20)} fill="#1C1F26" />
        <rect x={-54} y={-100} width={108} height={200} rx={12} fill="#FFF4E4" />
        <rect x={-54} y={-100} width={108} height={46} rx={12} fill="#C8563A" />
        <text x={0} y={46} textAnchor="middle" fontSize={78} fontWeight={900} fill="#C8563A" fontFamily={FONT}>
          ৩০
        </text>
        <text x={0} y={84} textAnchor="middle" fontSize={24} fontWeight={800} fill="#5A3A1A" fontFamily={FONT}>
          অর্ডার
        </text>
      </g>
    </Scene>
  );
};

// 2. সৌম্য lowers the newspaper and smiles
export const S02: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const k = ramp(f, on(9), on(11) + 6);
  const hy = 140 + 330 * k;
  const smile = f >= on(12) - 4;
  const p: Pose = { x: 540, y: 760, s: 1.62, handL: [-140, hy], handR: [140, hy], eyes: smile ? "happy" : "open", mouth: smile ? "smile" : "line", look: [0, 0], tilt: 0.04 * k };
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.04, push: 0.05 }}>
      <Fig who={S} p={p} held={paper(hy - 110)} />
    </Scene>
  );
};

// 3. "বলেছিলাম না? তোমার কেক চলবে।"
export const S03: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={S} p={{ ...TWO_S, handL: [-140, 470], handR: [140, 470], eyes: "happy", mouth: "smile", look: [0.6, 0], tilt: 0.05 }} held={paper(360)} />
      <Fig who={P} p={{ ...TWO_P, mouth: "grin", eyes: f > 40 ? "happy" : "open", blush: 1, handL: [-30, 420], handR: [30, 420], phone: "R", look: [-0.7, 0], tilt: -0.04 }} />
    </Scene>
  );
};

// 4. memory: a month earlier, পিউ shows him a cake
export const S04: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.0, push: 0.04 }} memory>
      <Fig who={S} p={{ ...TWO_S, phone: "R", handR: [120, 300], handL: [-120, 430], eyes: "down", mouth: "smile", look: [0.2, 0.5] }} talk={false} />
      <Fig who={P} p={{ ...TWO_P, cake: "L", handL: [-150, 330], handR: [60, 420], eyes: "happy", mouth: "grin", blush: 1, look: [-0.7, 0] }} />
    </Scene>
  );
};

// 5. memory: সৌম্য laughs it off
export const S05: React.FC = () => {
  const { f } = useShot();
  const wave = Math.sin(f / 5) * 18;
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.05, push: 0.05 }} memory>
      <Fig who={S} p={{ ...CLOSE, s: 1.8, eyes: "happy", mouth: "laugh", handR: [200 + wave, 220], handL: [-150, 470], tilt: 0.06 }} />
    </Scene>
  );
};

// 6. memory: পিউ laughs too, the hurt under it
export const S06: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const laugh = f >= on(41) - 4;
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.08, push: 0.07, y: 900 }} memory>
      <Fig who={P} p={{ ...CLOSE, cake: "L", handL: [-150, 330], handR: [60, 430], eyes: laugh ? "happy" : "open", brow: "worry", mouth: laugh ? "smile" : "line", look: [0.3, 0.2] }} />
    </Scene>
  );
};

// 7. night: bathroom door, the tap running
export const S07: React.FC = () => {
  const { f } = useShot();
  return <Scene bg={<Hallway f={f} sound />} blur={0} cam={{ z: 1.0, push: 0.12, x: 700, y: 900 }} tint="#C9D6EC" />;
};

// 8. পিউ cries under the noise of the tap
export const S08: React.FC = () => {
  const { f, t } = useShot();
  const sob = Math.sin(f / 3) * 2 + (f % 30 < 4 ? 3 : 0);
  return (
    <Scene bg={<Bathroom f={f} />} tint="#BFD2E6" cam={{ z: 1.05, push: 0.06 }}>
      <Fig who={P} p={{ ...CLOSE, x: 520 + sob, eyes: "closed", brow: "worry", mouth: "frown", tears: interpolate(t, [0, 30], [0.3, 1], { extrapolateRight: "clamp" }), handL: [-20, 96], tilt: -0.08, shrug: Math.abs(Math.sin(f / 7)) * 8 }} still />
    </Scene>
  );
};

// 9. four years married, she left her job; baking is her one love
export const S09: React.FC = () => {
  const { f } = useShot();
  const a = f / 4;
  const bowl = (
    <g>
      <Shape d="M-150,390 Q-140,560 0,560 Q140,560 150,390 Z" fill="#DCE3EA" />
      <ellipse cx={0} cy={390} rx={150} ry={30} fill="#F3E3C6" />
      <path d={`M${40 + Math.cos(a) * 40},${390 + Math.sin(a) * 10} L${90 + Math.cos(a) * 12},250`} stroke="#9AA3AD" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
  return (
    <Scene bg={<Kitchen f={f} />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={P} p={{ x: 540, y: 760, s: 1.6, handL: [-150, 400], handR: [90 + Math.cos(a) * 14, 250 + Math.sin(a) * 6], eyes: "down", mouth: "smile", look: [0.1, 0.6], tilt: 0.05 }} held={bowl} />
    </Scene>
  );
};

// 10. oven, flour, and photographing cakes late at night
export const S10: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.35} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={P} p={{ x: 330, y: 760, s: 1.42, phone: "R", handR: [210, 130], handL: [130, 230], eyes: "open", mouth: "smile", look: [0.7, 0.3], tilt: 0.04 }} />
      <Shape d={rr(-40, 1250, 1160, 720, 16)} fill="#B88456" />
      <rect x={0} y={1290} width={1080} height={640} fill="#8E6440" />
      <Cake x={800} y={1150} s={1.05} />
      <Flash at={on(66)} />
    </Scene>
  );
};

// 11. she opens a page before Christmas: পিউ'জ ওভেন
export const S11: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const k = ramp(f, on(74) - 4, on(74) + 6);
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.55} blur={6} cam={{ z: 1.0, push: 0.04 }}>
      <Phone title={k > 0.5 ? "পিউ'জ ওভেন" : "নতুন পেজ"} sub="বাড়িতে বানানো কেক" y={-70} s={0.92}>
        <rect x={272} y={392} width={536} height={470} rx={22} fill="#FFE9D6" />
        <Cake x={540} y={640} s={1.15} />
        <Shape d={rr(330, 900, 420, 86, 43)} fill="#C8563A" />
        <text x={540} y={956} textAnchor="middle" fontSize={38} fontWeight={800} fill="#FFFFFF" fontFamily={FONT}>
          অর্ডার নেওয়া হচ্ছে
        </text>
      </Phone>
      <XmasLights f={f} y={60} />
    </Scene>
  );
};

// 12. two days, not one order
export const S12: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.45} cam={{ z: 1.08, push: 0.05, y: 900 }}>
      <Fig who={P} p={{ ...CLOSE, phone: "R", handR: [110, 300], eyes: "down", brow: "worry", mouth: "frown", look: [0.3, 0.7], tilt: 0.1 }} />
      <Bubble x={540} y={330} text="নতুন অর্ডার: ০" k={1} w={440} c="#F3EEE4" />
    </Scene>
  );
};

// 13. from day three, four or five a day
export const S13: React.FC = () => {
  const { f, t } = useShot();
  const on = useOn();
  const at = on(85) - on(82) + 6;
  const n = Math.min(5, Math.max(0, Math.floor((t - at) / 6) + 1));
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.55} blur={6}>
      <Phone title="পিউ'জ ওভেন" sub="নতুন অর্ডার" badge={bn(n)} y={-70} s={0.92}>
        {["চকোলেট কেক", "রেড ভেলভেট", "প্লাম কেক", "ভ্যানিলা কেক", "ব্ল্যাক ফরেস্ট"].map((x, i) => (
          <Row key={i} i={i} t={t} at={at + i * 6} title={x} tag="নতুন" tagC="#C8563A" line="সেক্টর ফাইভ" />
        ))}
      </Phone>
    </Scene>
  );
};

// 14. nobody bargains; everyone pays in full, upfront
export const S14: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  return (
    <Scene bg={<Kitchen f={f} />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={P} p={{ x: 540, y: 780, s: 1.55, handL: [-170, 470], handR: [170, 470], eyes: f >= on(92) ? "happy" : "open", mouth: "grin", blush: 1, look: [0, 0.3] }} held={<CakeBox x={0} y={470} s={1.25} />} />
      <Bubble x={330} y={300} text="পুরো টাকা পেমেন্ট হয়েছে" k={ramp(f, on(94), on(94) + 8)} w={560} c="#DDF1E1" size={36} />
      <Bubble x={720} y={420} text="পেমেন্ট হয়েছে" k={ramp(f, on(96), on(96) + 8)} w={380} c="#DDF1E1" size={36} />
    </Scene>
  );
};

// 15. then she noticed something
export const S15: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.2} cam={{ z: 1.12, push: 0.12, y: 860 }}>
      <Fig who={P} p={{ ...CLOSE, phone: "R", handR: [150, 160], handL: [-90, 300], eyes: "open", brow: "angry", mouth: "line", look: [0.5, 0.4], tilt: 0.06 }} still />
    </Scene>
  );
};

// 16. thirty orders, one address: Sector Five
export const S16: React.FC = () => {
  const { f, t } = useShot();
  const on = useOn();
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.6} blur={6} cam={{ z: 1.0, push: 0.03 }}>
      <g transform="translate(540 620) scale(0.9) translate(-540 -700)">
        <OrdersPhone f={t} font={FONT} hot={f >= on(106) - 3 ? 1 : 0} />
      </g>
    </Scene>
  );
};

// 17. a note: "no eggs please. সৌম্যদা told us."
export const S17: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const mark = ramp(f, on(116), on(116) + 8);
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.6} blur={6} cam={{ z: 1.0, push: 0.05 }}>
      <rect x={130} y={760} width={600 * mark} height={86} rx={10} fill="#FFE08A" opacity={0.85} transform="rotate(-3 540 760)" />
      <Paper x={110} y={560} w={860} t={f} at={on(113)} step={on(116) - on(113)} lines={["ডিম ছাড়া দেবেন।", "সৌম্যদা বলে দিয়েছেন।"]} size={76} />
      <text x={120} y={510} fontSize={48} fontWeight={800} fill="#FFE2C2" fontFamily={FONT}>
        অর্ডারের নোট
      </text>
    </Scene>
  );
};

// 18. "সৌম্যদা কে?"
export const S18: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.12, push: 0.05, x: 680, y: 900 }}>
      <Fig who={S} p={{ ...TWO_S, handL: [-140, 470], handR: [140, 470], eyes: "down", mouth: "line", look: [0.2, 0.6] }} held={paper(360)} />
      <Fig who={P} p={{ ...TWO_P, phone: "L", handL: [-200, 200], handR: [40, 430], eyes: "open", brow: "up", mouth: "line", look: [-0.8, 0], tilt: -0.05 }} />
    </Scene>
  );
};

// 19. "সেক্টর ফাইভে কত সৌম্য আছে জানো?"
export const S19: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.05, push: 0.05 }}>
      <Fig who={S} p={{ ...CLOSE, s: 1.75, handL: [-150, 470], handR: [150, 470], shrug: -10 + Math.abs(Math.sin(f / 9)) * 6, eyes: "open", mouth: "smile", look: [-0.7, -0.1], tilt: -0.06 }} held={paper(360)} />
    </Scene>
  );
};

// 20. 24 December
export const S20: React.FC = () => {
  const { f, t } = useShot();
  const k = interpolate(t, [0, 6, 10], [0.6, 1.06, 1], { extrapolateRight: "clamp" });
  return (
    <Scene bg={<Living f={f} />} dim={0.25} blur={6} cam={{ z: 1.0, push: 0.04 }}>
      <XmasLights f={f} y={120} />
      <g transform={`translate(540 760) scale(${k}) translate(-540 -760)`}>
        <WallCalendar x={540} y={520} month="ডিসেম্বর" day="২৪" s={1.5} />
      </g>
    </Scene>
  );
};

// 21. she delivers them herself: thirty boxes in a cab
export const S21: React.FC = () => {
  const { f } = useShot();
  const bump = Math.abs(Math.sin(f / 4)) * 4;
  return (
    <Scene bg={<Cab f={f} />} blur={1} cam={{ z: 1.0, push: 0.04 }}>
      <Fig who={P} p={{ x: 760, y: 900 - bump, s: 1.32, handL: [-180, 380], handR: [40, 430], eyes: "open", mouth: "smile", look: [-0.6, -0.1], tilt: -0.04 }} />
      <BoxStack x={330} y={1560 - bump} n={6} s={0.95} wob={Math.sin(f / 4)} />
    </Scene>
  );
};

/** পিউ at the gate carrying three boxes. */
const PiuWithBoxes: React.FC<{ p: Pose }> = ({ p }) => (
  <Fig
    who={P}
    p={{ ...p, handL: [-190, 520], handR: [190, 520] }}
    held={
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Shape d={rr(-176 + i * 6, 500 - i * 92, 352, 92, 10)} fill={i % 2 ? "#F7D9E3" : "#FFFFFF"} />
            <rect x={-176 + i * 6} y={534 - i * 92} width={352} height={22} fill="#D4475E" opacity={0.85} />
          </g>
        ))}
        <text x={10} y={366} textAnchor="middle" fontSize={34} fontWeight={800} fill="#C8563A" fontFamily={FONT}>
          পিউ&apos;জ ওভেন
        </text>
      </g>
    }
  />
);

// 22. the guard sees the boxes and laughs
export const S22: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const laugh = f >= on(143) - 3;
  return (
    <Scene bg={<OfficeGate f={f} />} cam={{ z: 1.0, push: 0.04 }}>
      <Fig who={G} p={{ x: 290, y: 770, s: 1.42, eyes: laugh ? "happy" : "open", mouth: laugh ? "laugh" : "smile", open: laugh ? 0.8 : 0, handL: [-130, 460], handR: [130, 460], look: [0.6, 0.3], tilt: laugh ? 0.06 : 0 }} />
      <PiuWithBoxes p={{ x: 800, y: 800, s: 1.36, eyes: "open", mouth: "smile", look: [-0.6, 0] }} />
    </Scene>
  );
};

// 23. "সৌম্যবাবুর কেক তো? চারতলা। উনি বলে রেখেছেন।"
export const S23: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const up = f >= on(148) - 4;
  return (
    <Scene bg={<OfficeGate f={f} />} cam={{ z: 1.18, push: 0.05, x: 420, y: 880 }}>
      <Fig who={G} p={{ x: 290, y: 770, s: 1.42, eyes: "happy", mouth: "talk", handR: up ? [190 + Math.sin(f / 8) * 5, -120] : [130, 460], pointR: up, handL: [-130, 460], look: [0.5, -0.3], tilt: 0.05 }} />
      <PiuWithBoxes p={{ x: 800, y: 800, s: 1.36, eyes: "wide", brow: "up", mouth: "o", look: [-0.6, 0] }} />
    </Scene>
  );
};

// 24. the fourth floor is সৌম্য's office
export const S24: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  return <Scene bg={<Tower f={f} hi={ramp(f, on(153), on(153) + 8)} />} blur={0} cam={{ z: 1.05, push: 0.08, y: 1000 }} />;
};

// 25. that night she asks one question
export const S25: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.0, push: 0.06 }}>
      <Fig who={S} p={{ ...TWO_S, handL: [-120, 460], handR: [120, 460], eyes: "down", brow: "worry", mouth: "line", look: [0.4, 0.4] }} />
      <Fig who={P} p={{ ...TWO_P, handL: [-30, 420], handR: [30, 420], eyes: "open", brow: "worry", mouth: "line", look: [-0.8, 0] }} />
    </Scene>
  );
};

// 26. "দয়া করছিলে?"
export const S26: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.1, push: 0.08, y: 880 }}>
      <Fig who={P} p={{ ...CLOSE, eyes: "sad", brow: "worry", mouth: "frown", tears: 0.55, handL: [-30, 430], handR: [30, 430], look: [-0.5, 0] }} />
    </Scene>
  );
};

// 27. "না। ভুল শোধরাচ্ছিলাম।"
export const S27: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.1, push: 0.08, y: 880 }}>
      <Fig who={S} p={{ ...CLOSE, s: 1.8, eyes: "down", brow: "worry", mouth: "line", handL: [-130, 470], handR: [130, 470], look: [0.4, 0.5], tilt: 0.06 }} />
    </Scene>
  );
};

// 28. সৌম্য lowers his head
export const S28: React.FC = () => {
  const { f, t, len } = useShot();
  const k = ramp(t, 0, len * 0.6);
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.06, push: 0.05, y: 900 }}>
      <Fig who={S} p={{ ...CLOSE, s: 1.8, y: 730 + 26 * k, eyes: k > 0.5 ? "closed" : "down", brow: "worry", mouth: "frown", shrug: 10 * k, tilt: 0.06 + 0.1 * k, handL: [-130, 470], handR: [130, 470], look: [0.2, 0.8] }} still />
    </Scene>
  );
};

// 29. memory: he stood outside the bathroom door and heard her
export const S29: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Hallway f={f} sound />} blur={0} cam={{ z: 1.0, push: 0.06 }} memory>
      <Fig who={S} p={{ x: 330, y: 800, s: 1.35, handR: [230, 120], handL: [-120, 460], eyes: "sad", brow: "worry", mouth: "frown", look: [0.8, 0], tilt: 0.08 }} talk={false} still />
    </Scene>
  );
};

// 30. "বলা কথা তো আর ফেরত নেওয়া যায় না।"
export const S30: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={S} p={{ ...TWO_S, handL: [-120, 460], handR: [180, 330], eyes: "sad", brow: "worry", mouth: "line", look: [0.7, 0] }} />
      <Fig who={P} p={{ ...TWO_P, eyes: "sad", brow: "worry", mouth: "frown", tears: 0.6, handL: [-30, 420], handR: [30, 420], look: [-0.8, 0] }} />
    </Scene>
  );
};

// 31. he bought all thirty and fed the whole office
export const S31: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Office f={f} />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who="c1" p={{ x: 200, y: 860, s: 1.15, cake: "R", handR: [120, 330], handL: [-100, 430], eyes: "happy", mouth: "grin", look: [0.6, 0] }} />
      <Fig who="c2" p={{ x: 880, y: 870, s: 1.12, cake: "L", handL: [-120, 330], handR: [100, 430], eyes: "happy", mouth: "smile", blush: 1, look: [-0.6, 0] }} />
      <Fig who={S} p={{ x: 540, y: 800, s: 1.3, handL: [-170, 470], handR: [170, 470], eyes: "happy", mouth: "smile", look: [0, 0] }} held={<CakeBox x={0} y={470} s={1.2} />} talk={false} />
      <BoxStack x={200} y={1330} n={2} s={0.8} />
      <BoxStack x={880} y={1330} n={2} s={0.8} />
    </Scene>
  );
};

// 32. "আর আমি ভাবছিলাম, আমি ভাইরাল হয়ে গেছি।"
export const S32: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.08, push: 0.06, y: 880 }}>
      <Fig who={P} p={{ ...CLOSE, eyes: "happy", brow: "worry", mouth: "laugh", tears: 0.7, handL: [-60, 160], handR: [30, 430], tilt: -0.06 }} />
    </Scene>
  );
};

// 33. 26 December, ten in the morning
export const S33: React.FC = () => {
  const { f, t } = useShot();
  const k = interpolate(t, [0, 6, 10], [0.6, 1.06, 1], { extrapolateRight: "clamp" });
  return (
    <Scene bg={<Living f={f} />} dim={0.2} blur={6} cam={{ z: 1.0, push: 0.04 }}>
      <g transform={`translate(540 760) scale(${k}) translate(-540 -760)`}>
        <WallCalendar x={360} y={560} month="ডিসেম্বর" day="২৬" s={1.15} />
        <Clock x={790} y={760} r={150} h={10} m={0} />
      </g>
    </Scene>
  );
};

// 34. message after message: eleven new orders
export const S34: React.FC = () => {
  const { f, t } = useShot();
  const on = useOn();
  const at = on(206) - on(204) + 6;
  const n = Math.min(11, Math.max(0, Math.floor((t - at) / 4) + 1));
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.45} blur={6}>
      <Phone title="পিউ'জ ওভেন" sub="নতুন অর্ডার" badge={bn(n)} y={-70} s={0.92} rot={Math.sin(t / 2) * (t > at && t < at + 40 ? 1.5 : 0)}>
        {["চকোলেট কেক", "রেড ভেলভেট", "প্লাম কেক", "ভ্যানিলা কেক", "ব্ল্যাক ফরেস্ট"].map((x, i) => (
          <Row key={i} i={i} t={t} at={at + i * 5} title={x} tag="নতুন" tagC="#C8563A" />
        ))}
      </Phone>
    </Scene>
  );
};

// 35. the same Sector Five, but different names, different amounts
export const S35: React.FC = () => {
  const { f, t } = useShot();
  const on = useOn();
  const rows = [
    ["রুমকি দত্ত", "৬৫০ টাকা"],
    ["অয়ন সাহা", "৪৫০ টাকা"],
    ["শ্রেয়া পাল", "৮০০ টাকা"],
    ["দীপ মিত্র", "৫৫০ টাকা"],
    ["তনুশ্রী ঘোষ", "৭০০ টাকা"],
  ];
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.55} blur={6}>
      <Phone title="পিউ'জ ওভেন" sub="সেক্টর ফাইভ" badge="১১" y={-70} s={0.92}>
        {rows.map(([name, amt], i) => (
          <Row key={i} i={i} t={t} at={4 + i * 4} title={name} tag={amt} line="সেক্টর ফাইভ" hot={f >= on(218) - 3 + i * 3} />
        ))}
      </Phone>
    </Scene>
  );
};

// 36. "ate a piece at the office; want a whole one for my daughter's birthday"
export const S36: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const b = (i: number) => ramp(f, on(i) - 2, on(i) + 8);
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.55} blur={6}>
      <Phone title="পিউ'জ ওভেন" sub="নতুন মেসেজ" y={-70} s={0.92}>
        <g fontFamily={HAND} opacity={b(224)}>
          <Shape d={rr(276, 410, 520, 200, 30)} fill="#FFFFFF" />
          <text x={304} y={490} fontSize={54} fontWeight={600} fill="#2B2420">
            অফিসে একটা পিস
          </text>
          <text x={304} y={570} fontSize={54} fontWeight={600} fill="#2B2420">
            খেয়েছিলাম।
          </text>
        </g>
        <g fontFamily={HAND} opacity={b(228)}>
          <Shape d={rr(276, 640, 520, 200, 30)} fill="#FFFFFF" />
          <text x={304} y={720} fontSize={54} fontWeight={600} fill="#2B2420">
            মেয়ের জন্মদিনে
          </text>
          <text x={304} y={800} fontSize={54} fontWeight={600} fill="#2B2420">
            গোটা একটা চাই।
          </text>
        </g>
      </Phone>
    </Scene>
  );
};

// 37. she turns the phone toward সৌম্য
export const S37: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const k = ramp(f, on(236) - 6, on(237) + 6);
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={S} p={{ ...TWO_S, handL: [-120, 460], handR: [120, 460], eyes: k > 0.6 ? "wide" : "open", brow: k > 0.6 ? "up" : "calm", mouth: k > 0.6 ? "o" : "line", look: [0.7, 0.1] }} />
      <Fig who={P} p={{ ...TWO_P, phone: "L", handL: [-60 - 160 * k, 360 - 160 * k], handR: [40, 430], eyes: "happy", mouth: "grin", blush: 1, look: [-0.8, 0], tilt: -0.05 }} />
    </Scene>
  );
};

// 38. "প্রথম তিরিশটা আমার কেনা। এই এগারোটা পুরো তোমার।"
export const S38: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.08, push: 0.06, y: 880 }}>
      <Fig who={S} p={{ ...CLOSE, s: 1.8, eyes: "happy", mouth: "smile", tears: 0.35, blush: 1, handL: [-130, 470], handR: [130, 470], look: [0.4, 0], tilt: 0.05 }} />
    </Scene>
  );
};

// 39. a dream called a bother takes one second
export const S39: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Kitchen f={f} />} dim={0.45} tint="#C9D3EA" cam={{ z: 1.05, push: 0.06, y: 900 }}>
      <Fig who={P} p={{ ...CLOSE, cake: "L", handL: [-150, 330], handR: [60, 430], eyes: "down", brow: "worry", mouth: "line", look: [0.3, 0.6] }} still />
    </Scene>
  );
};

// 40. sometimes it takes thirty cakes to bring it back
export const S40: React.FC = () => {
  const { f, t } = useShot();
  const boxes = [];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 5; c++) {
      const i = r * 5 + c;
      const k = interpolate(t - 6 - i * 2, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      if (k > 0) boxes.push(<CakeBox key={i} x={240 + c * 150} y={1150 - r * 82 - (1 - k) * 60} s={0.56} c={i % 2 ? "#F7D9E3" : "#FFFFFF"} label={false} />);
    }
  }
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={S} p={{ x: 540, y: 560, s: 1.2, eyes: "happy", mouth: "smile", handL: [-120, 460], handR: [120, 460], look: [0, 0] }} talk={false} />
      {boxes}
      <text x={540} y={300} textAnchor="middle" fontSize={120} fontWeight={900} fill="#FFFFFF" stroke="#0D0A12" strokeWidth={14} paintOrder="stroke" fontFamily={FONT}>
        {bn(Math.min(30, Math.max(0, Math.floor((t - 6) / 2) + 1)))}
      </text>
    </Scene>
  );
};

// 41. send this to the one who quietly became your first customer
export const S41: React.FC = () => {
  const { f, t, len } = useShot();
  const lean = ramp(t, 10, len * 0.5);
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.04, push: 0.05 }}>
      <Fig who={S} p={{ ...TWO_S, eyes: lean > 0.5 ? "closed" : "happy", mouth: "smile", handL: [-120, 460], handR: [120, 460], tilt: 0.1 * lean, look: [0.5, 0] }} />
      <Fig who={P} p={{ ...TWO_P, x: 790 - lean * 60, eyes: lean > 0.5 ? "closed" : "happy", mouth: "smile", blush: 1, look: [-0.8, 0], tilt: -0.2 * lean, bodyTilt: -0.05 * lean, handL: [-30, 420], handR: [30, 420] }} />
    </Scene>
  );
};

// 42. a year later, Christmas again
export const S42: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.0, push: 0.08 }}>
      <XmasLights f={f} y={150} />
      <XmasTree x={760} y={760} s={1.45} f={f} />
    </Scene>
  );
};

// 43. সৌম্য places an order; "সাড়ে চারশো। আগে পেমেন্ট।"
export const S43: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const ask = f >= on(280) - 4;
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.0, push: 0.05 }}>
      <XmasLights f={f} y={150} />
      <XmasTree x={980} y={900} s={0.9} f={f} />
      <Fig who={S} p={{ ...TWO_S, phone: "R", handR: [150, 230], handL: [-120, 460], eyes: "happy", mouth: "grin", look: [0.6, 0] }} />
      <Fig who={P} p={{ ...TWO_P, handL: ask ? [-230, 300] : [-30, 420], handR: [30, 420], eyes: "open", brow: ask ? "angry" : "calm", mouth: "smile", look: [-0.8, 0], tilt: -0.04 }} />
    </Scene>
  );
};

// 44. "আমি তোমার প্রথম কাস্টমার!" "সেই জন্যই তো। ডিসকাউন্ট নেই।"
export const S44: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const done = f > on(292) + 12;
  return (
    <Scene bg={<Living f={f} night />} cam={{ z: 1.0, push: 0.06 }}>
      <XmasLights f={f} y={150} />
      <XmasTree x={980} y={900} s={0.9} f={f} />
      <Fig who={S} p={{ ...TWO_S, handL: [-160, 250], handR: [160, 250], eyes: done ? "happy" : "wide", brow: "up", mouth: done ? "laugh" : "o", look: [0.6, 0] }} />
      <Fig who={P} p={{ ...TWO_P, handL: [-30, 420], handR: [30, 420], eyes: done ? "happy" : "open", brow: done ? "calm" : "angry", mouth: done ? "laugh" : "smile", blush: 1, look: [-0.8, 0], tilt: -0.05 }} />
    </Scene>
  );
};

export const SHOTS = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38, S39, S40, S41, S42, S43, S44];
