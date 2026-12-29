import React from "react";
import { interpolate } from "remotion";
import { Fig, FONT, HAND, ramp, Scene, useReel, useShot } from "../../toon-kit/reel";
import { rr } from "../../toon-kit/sets";
import { Alarm, Bed, Bedroom, Clock, FoldedShawl, Paper, ShawlOn, Sleeper, Stocking, WallCalendar, XmasLights, XmasTree } from "../../toon-kit/props";
import { Shape, type Pose } from "../../toon-kit/Toon";

// সান্তার চিঠি: one shot per beat. Each shot opens on the script word listed in timeline.ts.
const SA = "সমীর";
const RI = "রিনা";
const TU = "টুকাই";

const useOn = () => useReel().tl.on;

const TWO_L: Pose = { x: 300, y: 770, s: 1.42 };
const TWO_R: Pose = { x: 790, y: 800, s: 1.38 };
const CLOSE: Pose = { x: 540, y: 730, s: 1.85 };

const SHAWL_RED = "#B3202E";
const RINA_SHAWL = "#6B7F5A";

/** The ten-taka note. */
const Note10: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} fontFamily={FONT}>
    <Shape d={rr(-90, -42, 180, 84, 6)} fill="#E7B9A4" />
    <rect x={-80} y={-34} width={160} height={68} rx={4} fill="none" stroke="#B06F55" strokeWidth={3} />
    <circle cx={42} cy={0} r={22} fill="#F1D3C4" stroke="#B06F55" strokeWidth={2} />
    <text x={-28} y={16} textAnchor="middle" fontSize={44} fontWeight={900} fill="#7A3A26">
      ১০
    </text>
  </g>
);

/** A folded letter in a hand. */
const Letter: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <Shape d={rr(-70, -90, 140, 180, 6)} fill="#FFFDF4" />
    <path d="M-50,-50 H50 M-50,-20 H50 M-50,10 H40 M-50,40 H30" stroke="#24345E" strokeWidth={6} strokeLinecap="round" />
  </g>
);

const SantaHat: React.FC = () => (
  <g>
    <Shape d="M-110,-150 C-90,-250 10,-300 120,-250 C80,-240 60,-210 60,-170 Z" fill="#C8263A" />
    <circle cx={128} cy={-246} r={28} fill="#FFFFFF" />
    <Shape d={rr(-124, -176, 248, 54, 27)} fill="#FFFFFF" />
  </g>
);

const ToyCar: React.FC = () => (
  <g>
    <Shape d="M-150,380 L-120,330 L-50,300 L60,300 L120,340 L160,350 L160,420 L-150,420 Z" fill="#D7302F" />
    <path d="M-40,310 L40,310 L90,340 L-60,340 Z" fill="#BFE3FA" />
    {[-90, 100].map((x) => (
      <circle key={x} cx={x} cy={424} r={30} fill="#2B2420" />
    ))}
    <path d="M140,300 V240" stroke="#2B2420" strokeWidth={6} />
  </g>
);

const ToyDino: React.FC = () => (
  <g>
    <Shape d="M-160,420 C-170,340 -80,300 0,320 C40,260 90,220 130,240 C160,256 150,300 110,300 C90,320 90,370 60,420 Z" fill="#5BA55A" />
    <circle cx={128} cy={262} r={6} fill="#2B2420" />
    {[-120, -70, -20].map((x) => (
      <Shape key={x} d={`M${x},${330 + (x + 120) * -0.1} l18,-40 l18,40 Z`} fill="#3F8A44" />
    ))}
  </g>
);

/** টুকাই asleep in his bed. `off` slides the blanket down, `wrap` swaps it for মা's shawl. */
const KidBed: React.FC<{ off?: number; wrap?: boolean; kick?: number; eyes?: Pose["eyes"]; morning?: boolean }> = ({ off = 0, wrap, kick = 0, eyes = "closed", morning }) => (
  <g>
    <Bed x={90} y={1050} w={900} c={morning ? "#CFE3F2" : "#8FA9D6"} night={!morning} />
    <Sleeper who={TU} x={850} y={1000} s={0.62} bedX={90} bottom={1180} c={wrap ? RINA_SHAWL : "#3E6FB8"} pattern={wrap} off={wrap ? 0 : off} kick={kick} p={{ eyes, mouth: "smile", blush: 0.6 }} />
  </g>
);

// 1. hook: সমীর laughs over the letter and the ten-taka note
export const S01: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const show = ramp(f, on(6) - 6, on(6) + 4);
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.02, push: 0.06 }}>
      <Fig
        who={SA}
        p={{ ...CLOSE, eyes: "happy", mouth: f < on(2) ? "laugh" : "grin", handR: [170, 90], handL: [-170, 90 + (1 - show) * 300], blush: 0.6, look: [0, 0] }}
        held={
          <g>
            <Letter x={200} y={20} s={1.1} rot={10} />
            <g opacity={show}>
              <Note10 x={-200} y={30} s={1.1} rot={-12} />
            </g>
          </g>
        }
      />
    </Scene>
  );
};

// 2. Christmas Eve; টুকাই is asleep
export const S02: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.06, y: 1000 }}>
      <XmasLights f={f} y={150} />
      <KidBed />
      <Stocking x={1000} y={760} s={0.8} rot={4} />
    </Scene>
  );
};

// 3. out of his stocking: a folded paper and a ten-taka note
export const S03: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const k = ramp(f, on(20) - 4, on(21) + 6);
  const n = ramp(f, on(26), on(27) + 8);
  return (
    <Scene bg={<Bedroom f={f} light="night" />} blur={8} dim={0.3} cam={{ z: 1.0, push: 0.08 }}>
      <Stocking x={500} y={560} s={2.0} letter={k} rot={-3} />
      <g opacity={n} transform={`translate(0 ${(1 - n) * 60})`}>
        <Note10 x={760} y={700} s={1.5} rot={14} />
      </g>
    </Scene>
  );
};

// 4. every year সমীর plays Santa the next morning
export const S04: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const hat = ramp(f, on(37) - 6, on(37) + 6);
  return (
    <Scene bg={<Bedroom f={f} light="morning" />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={SA} p={{ ...CLOSE, s: 1.7, y: 760, eyes: "happy", mouth: "grin", handL: [-150, 470], handR: [150, 470], tilt: 0, look: [0, 0] }} held={<g opacity={hat} transform={`translate(0 ${(1 - hat) * -120})`}><SantaHat /></g>} />
    </Scene>
  );
};

// 5. memory: last year a remote car, the year before a dinosaur
export const S05: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const dino = f >= on(46) - 4;
  return (
    <Scene bg={<Bedroom f={f} light="morning" />} cam={{ z: 1.0, push: 0.05 }} memory>
      <Fig who={TU} p={{ x: 540, y: 760, s: 1.7, eyes: "happy", mouth: "grin", blush: 1, handL: [-150, 300], handR: [150, 300], look: [0, 0.3] }} held={<g transform="translate(0 -100)">{dino ? <ToyDino /> : <ToyCar />}</g>} />
    </Scene>
  );
};

// 6. সমীর starts reading, still laughing
export const S06: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={SA} p={{ ...TWO_L, handL: [-80, 410], handR: [80, 410], eyes: "happy", mouth: "grin", look: [0.1, 0.6] }} held={<Letter x={0} y={370} s={1.3} />} />
      <Fig who={RI} p={{ ...TWO_R, eyes: "open", mouth: "smile", handL: [-30, 420], handR: [30, 420], look: [-0.7, 0.2] }} />
    </Scene>
  );
};

// 7. the letter itself
export const S07: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} blur={8} dim={0.45} cam={{ z: 1.0, push: 0.04 }}>
      <BigLetter />
      <g>
        {[
          ["সান্তা,", 56],
          ["এবার আমার গিফট লাগবে না।", 57],
          ["দশ টাকা দিলাম।", 62],
          ["মায়ের জন্য একটা শাল এনো।", 65],
          ["মা রাতে কাঁপে।", 70],
        ].map(([line, w], i) => (
          <PaperLine key={i} i={i} text={line as string} k={ramp(f, on(w as number) - 3, on(w as number) + 6)} />
        ))}
      </g>
      <Note10 x={820} y={1010} s={1.0} rot={-8} />
    </Scene>
  );
};

/** টুকাই's letter, full screen: ruled paper. Lines go on it with PaperLine. */
const BigLetter: React.FC = () => (
  <g transform="rotate(-2 540 640)">
    <rect x={124} y={274} width={860} height={720} rx={10} fill="#000" opacity={0.25} />
    <rect x={110} y={260} width={860} height={720} rx={10} fill="#FFFDF4" />
    {Array.from({ length: 5 }).map((_, i) => (
      <path key={i} d={`M140,${384 + i * 130} H940`} stroke="#BFD3EA" strokeWidth={4} />
    ))}
    <path d="M200,260 V980" stroke="#F2B8B8" strokeWidth={4} />
  </g>
);

/** One handwritten line on the big letter. */
const PaperLine: React.FC<{ i: number; text: string; k: number }> = ({ i, text, k }) => (
  <text x={220} y={366 + i * 130} fontSize={70} fontFamily={HAND} fontWeight={600} fill="#24345E" opacity={k} transform="rotate(-2 540 640)">
    {text}
  </text>
);

// 8. his laugh stops
export const S08: React.FC = () => {
  const { f, t, len } = useShot();
  const k = ramp(t, 4, len * 0.6);
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.05, push: 0.1, y: 880 }}>
      <Fig who={SA} p={{ ...CLOSE, eyes: k > 0.5 ? "open" : "happy", brow: k > 0.5 ? "worry" : "calm", mouth: k > 0.5 ? "line" : "grin", handL: [-80, 410], handR: [80, 410], look: [0, 0.4] }} held={<Letter x={0} y={370} s={1.3} />} still />
    </Scene>
  );
};

// 9. "তুমি রাতে কাঁপো?"
export const S09: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.1, push: 0.05, x: 420, y: 900 }}>
      <Fig who={SA} p={{ ...TWO_L, eyes: "open", brow: "worry", mouth: "line", handL: [-80, 410], handR: [80, 410], look: [0.8, 0] }} held={<Letter x={0} y={370} s={1.2} />} />
      <Fig who={RI} p={{ ...TWO_R, eyes: "open", mouth: "smile", handL: [-30, 420], handR: [30, 420], look: [-0.7, 0] }} />
    </Scene>
  );
};

// 10. "দূর। বাচ্চা মানুষ, কী দেখতে কী দেখেছে।"
export const S10: React.FC = () => {
  const { f } = useShot();
  const wave = Math.sin(f / 4) * 14;
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.05, push: 0.06, y: 880 }}>
      <Fig who={RI} p={{ ...CLOSE, eyes: "happy", mouth: "smile", handR: [190 + wave, 160], handL: [-40, 430], look: [-0.4, 0], tilt: -0.05 }} />
    </Scene>
  );
};

// 11. she puts the letter away in the almirah
export const S11: React.FC = () => {
  const { f, t, len } = useShot();
  const k = ramp(t, 6, len * 0.7);
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={RI} p={{ x: 620, y: 800, s: 1.4, eyes: "down", mouth: "line", handL: [-260 - 60 * k, 220], handR: [40, 430], look: [-0.8, 0.2], tilt: -0.05 }} held={<Letter x={-300 - 60 * k} y={170} s={1.0} rot={-10} />} />
    </Scene>
  );
};

/** সমীর lying in bed. */
const SamirBed: React.FC<{ eyes?: Pose["eyes"] }> = ({ eyes = "closed" }) => (
  <g>
    <Bed x={60} y={1080} w={960} c="#D9C7A6" />
    <Sleeper who={SA} x={850} y={1030} s={0.66} bedX={60} bottom={1210} c="#8C5A7A" p={{ eyes, mouth: "line" }} />
  </g>
);

// 12. সমীর sleeps deep; ten years, never once awake at night
export const S12: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.05, y: 1000 }}>
      <SamirBed />
      {[0, 1, 2].map((i) => {
        const k = ((f / 40 + i / 3) % 1);
        return (
          <text key={i} x={880 + k * 80} y={860 - k * 200} fontSize={40 + k * 30} fontWeight={900} fill="#C9D6EC" opacity={1 - k} fontFamily={FONT}>
            z
          </text>
        );
      })}
    </Scene>
  );
};

// 13. that night he does not sleep; eyes shut, lying still
export const S13: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" clock={[1, 10]} />} cam={{ z: 1.05, push: 0.06, y: 1000 }} dim={0.15}>
      <SamirBed />
    </Scene>
  );
};

/** A big wall clock close-up. */
const ClockShot: React.FC<{ h: number; m: number }> = ({ h, m }) => {
  const { f, t } = useShot();
  const k = interpolate(t, [0, 6, 10], [0.7, 1.05, 1], { extrapolateRight: "clamp" });
  return (
    <Scene bg={<Bedroom f={f} light="night" />} blur={8} dim={0.35} cam={{ z: 1.0, push: 0.05 }}>
      <g transform={`translate(540 720) scale(${k}) translate(-540 -720)`}>
        <Clock x={540} y={720} r={280} h={h} m={m} dark />
      </g>
    </Scene>
  );
};

// 14. two o'clock
export const S14: React.FC = () => <ClockShot h={2} m={0} />;

// 15. টুকাই kicks the blanket onto the floor
export const S15: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const off = ramp(f, on(117) - 2, on(120) + 4);
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.05, push: 0.05, y: 1000 }}>
      <KidBed off={off} kick={off > 0 && off < 1 ? off : 0} />
    </Scene>
  );
};

// 16. রিনা gets up and puts it back
export const S16: React.FC = () => {
  const { f, t, len } = useShot();
  const k = ramp(t, 10, len * 0.75);
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.05, y: 980 }}>
      <Fig who={RI} p={{ x: 420, y: 640, s: 1.1, eyes: "down", mouth: "line", handL: [-150, 330], handR: [150, 330], bodyTilt: 0.04, look: [0.3, 0.7] }} part="body" />
      <KidBed off={1 - k} />
      <Fig who={RI} p={{ x: 420, y: 640, s: 1.1, eyes: "down", mouth: "line", handL: [-150, 330], handR: [150, 330], bodyTilt: 0.04, look: [0.3, 0.7] }} part="arms" />
    </Scene>
  );
};

// 17. half past two. Again.
export const S17: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const off = ramp(f, on(128) - 4, on(128) + 10);
  return (
    <Scene bg={<Bedroom f={f} light="night" clock={[2, 30]} />} cam={{ z: 1.0, push: 0.05, y: 900 }}>
      <KidBed off={off} kick={off > 0 && off < 1 ? off : 0} />
    </Scene>
  );
};

// 18. at three she takes off her own shawl
export const S18: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const k = ramp(f, on(134), on(135) + 10);
  return (
    <Scene bg={<Bedroom f={f} light="night" clock={[3, 0]} />} cam={{ z: 1.05, push: 0.05, y: 900 }}>
      <Fig
        who={RI}
        p={{ ...CLOSE, s: 1.6, y: 780, eyes: "down", brow: "worry", mouth: "line", handL: [-150 + 40 * k, 300 + 120 * k], handR: [150 - 40 * k, 300 + 120 * k], look: [0, 0.6] }}
        held={
          <g transform={`translate(0 ${200 * k}) scale(${1 - 0.35 * k},${1 - 0.45 * k})`}>
            <ShawlOn c={RINA_SHAWL} />
          </g>
        }
      />
    </Scene>
  );
};

// 19. wraps টুকাই and tucks the corners under the mattress
export const S19: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const tuck = ramp(f, on(141), on(143) + 6);
  const pose: Pose = { x: 420, y: 640, s: 1.1, eyes: "down", brow: "worry", mouth: "line", handL: [-260, 340 + 40 * tuck], handR: [330, 340 + 40 * tuck], bodyTilt: 0.05, look: [0.4, 0.7] };
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.05, y: 980 }}>
      <Fig who={RI} p={pose} part="body" />
      <KidBed wrap />
      <Fig who={RI} p={pose} part="arms" />
    </Scene>
  );
};

// 20. so that even if he kicks, it won't come off
export const S20: React.FC = () => {
  const { f } = useShot();
  const kick = Math.max(0, Math.sin(f / 5)) * 0.5;
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.08, push: 0.05, y: 1000 }}>
      <KidBed wrap kick={kick} />
    </Scene>
  );
};

// 21. then she curls up under a thin sheet
export const S21: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.06, push: 0.08, y: 1000 }} tint="#D2DCEF">
      <Bed x={60} y={1080} w={960} c="#D9C7A6" />
      <Sleeper who={RI} x={850} y={1030} s={0.62} bedX={60} bottom={1210} c="#E9E4DA" thin shiver={1.6} p={{ eyes: "closed", brow: "worry", mouth: "line" }} />
    </Scene>
  );
};

/** সমীর and রিনা sitting up in the dark. */
const NIGHT_SA: Pose = { ...TWO_L, y: 790 };
const NIGHT_RI: Pose = { ...TWO_R, y: 820 };

// 22. "কতদিন এরকম করছ?"
export const S22: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} dim={0.25} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={SA} p={{ ...NIGHT_SA, eyes: "open", brow: "worry", mouth: "line", handL: [-120, 460], handR: [120, 460], look: [0.8, 0] }} />
      <Fig who={RI} p={{ ...NIGHT_RI, eyes: "closed", mouth: "line", handL: [-30, 420], handR: [30, 420], look: [-0.7, 0] }} />
    </Scene>
  );
};

// 23. রিনা starts
export const S23: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} dim={0.25} cam={{ z: 1.12, push: 0.08, y: 860 }}>
      <Fig who={RI} p={{ ...CLOSE, eyes: "wide", brow: "up", mouth: "o", handL: [-30, 420], handR: [30, 420], look: [-0.5, 0] }} still />
    </Scene>
  );
};

// 24. "যেদিন থেকে ও নিজের খাটে শোয়…"
export const S24: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} dim={0.25} cam={{ z: 1.06, push: 0.06, y: 880 }}>
      <Fig who={RI} p={{ ...CLOSE, eyes: "down", mouth: "smile", handL: [-30, 420], handR: [30, 420], look: [-0.3, 0.4], tilt: -0.04 }} />
    </Scene>
  );
};

// 25. "এটা আবার বলার মতো কিছু নাকি?"
export const S25: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} dim={0.25} cam={{ z: 1.06, push: 0.05, y: 880 }}>
      <Fig who={RI} p={{ ...CLOSE, eyes: "happy", mouth: "smile", shrug: -10, handL: [-200, 300], handR: [200, 300], look: [-0.5, 0] }} />
    </Scene>
  );
};

// 26. "আর তোমার শীত?"
export const S26: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} dim={0.25} cam={{ z: 1.1, push: 0.06, y: 880 }}>
      <Fig who={SA} p={{ ...CLOSE, eyes: "open", brow: "worry", mouth: "line", handL: [-130, 470], handR: [130, 470], look: [0.5, 0] }} />
    </Scene>
  );
};

// 27. "মায়েদের অত শীত লাগে না।"
export const S27: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} dim={0.25} cam={{ z: 1.06, push: 0.05, y: 880 }}>
      <Fig who={RI} p={{ ...CLOSE, eyes: "happy", mouth: "smile", handL: [-30, 420], handR: [30, 420], look: [0.6, 0], tilt: 0.05 }} />
    </Scene>
  );
};

// 28. সমীর knows it is a lie
export const S28: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} dim={0.25} cam={{ z: 1.12, push: 0.1, y: 860 }}>
      <Fig who={SA} p={{ ...CLOSE, eyes: "sad", brow: "worry", mouth: "frown", handL: [-130, 470], handR: [130, 470], look: [0.4, 0.2] }} still />
    </Scene>
  );
};

// 29. and that his eight-year-old saw it first
export const S29: React.FC = () => {
  const { f } = useShot();
  const pose: Pose = { x: 760, y: 620, s: 1.08, eyes: "sad", brow: "worry", mouth: "line", handL: [-150, 330], handR: [100, 420], look: [-0.5, 0.7], tilt: -0.06 };
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.06, y: 960 }}>
      <Fig who={SA} p={pose} part="body" />
      <KidBed wrap />
      <Fig who={SA} p={pose} part="arms" />
    </Scene>
  );
};

// 30. Christmas morning
export const S30: React.FC = () => {
  const { f, t } = useShot();
  const k = interpolate(t, [0, 6, 10], [0.6, 1.06, 1], { extrapolateRight: "clamp" });
  return (
    <Scene bg={<Bedroom f={f} light="morning" />} blur={6} dim={0.15} cam={{ z: 1.0, push: 0.04 }}>
      <XmasLights f={f} y={120} />
      <g transform={`translate(540 760) scale(${k}) translate(-540 -760)`}>
        <WallCalendar x={540} y={520} month="ডিসেম্বর" day="২৫" s={1.5} />
      </g>
    </Scene>
  );
};

// 31. by his stocking, a thick red shawl
export const S31: React.FC = () => {
  const { f, t } = useShot();
  const k = ramp(t, 6, 20);
  return (
    <Scene bg={<Bedroom f={f} light="morning" />} cam={{ z: 1.0, push: 0.06, y: 1000 }}>
      <XmasTree x={860} y={700} s={1.1} f={f} />
      <Stocking x={330} y={500} s={1.4} rot={-3} />
      <g opacity={k} transform={`translate(0 ${(1 - k) * 40})`}>
        <FoldedShawl x={520} y={1060} s={1.3} c={SHAWL_RED} />
      </g>
    </Scene>
  );
};

// 32. and a note: "Santa, returning your ten taka."
export const S32: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  return (
    <Scene bg={<Bedroom f={f} light="morning" />} blur={8} dim={0.3} cam={{ z: 1.0, push: 0.05 }}>
      <Paper x={140} y={400} w={800} t={f} at={on(230)} step={on(231) - on(230)} lines={["সান্তা,", "দশ টাকা ফেরত দিলাম।"]} size={86} color="#3A2A22" rot={2} />
      <g opacity={ramp(f, on(233) - 6, on(233) + 6)}>
        <Note10 x={720} y={820} s={1.4} rot={-10} />
      </g>
    </Scene>
  );
};

// 33. from that night সমীর sets alarms: two and three
export const S33: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const a = ramp(f, on(239) - 4, on(239) + 6);
  const b = ramp(f, on(244) - 4, on(244) + 6);
  return (
    <Scene bg={<Bedroom f={f} light="night" />} blur={8} dim={0.4} cam={{ z: 1.0, push: 0.04 }}>
      <g opacity={a}>
        <Alarm x={330} y={720} s={1.25} time="২:০০" ring={a >= 1 ? f / 6 : 0} />
      </g>
      <g opacity={b}>
        <Alarm x={750} y={720} s={1.25} time="৩:০০" ring={b >= 1 ? f / 6 : 0} />
      </g>
    </Scene>
  );
};

// 34. now he puts the blanket back
export const S34: React.FC = () => {
  const { f, t, len } = useShot();
  const k = ramp(t, 4, len * 0.8);
  const pose: Pose = { x: 420, y: 640, s: 1.1, eyes: "down", mouth: "smile", handL: [-150, 330], handR: [150, 330], bodyTilt: 0.04, look: [0.3, 0.7] };
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.05, y: 980 }}>
      <Fig who={SA} p={pose} part="body" />
      <KidBed off={1 - k} />
      <Fig who={SA} p={pose} part="arms" />
    </Scene>
  );
};

// 35. children see everything; we think they're asleep
export const S35: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  const peek = f >= on(250) - 2 && f < on(254) + 4;
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.35, push: 0.06, x: 780, y: 1000 }}>
      <KidBed wrap eyes={peek ? "open" : "closed"} />
    </Scene>
  );
};

// 36. mothers never mention their own cold
export const S36: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="morning" />} cam={{ z: 1.05, push: 0.06, y: 880 }}>
      <Fig who={RI} p={{ ...CLOSE, eyes: "happy", mouth: "smile", handL: [-60, 400], handR: [60, 400], look: [0.3, 0], tilt: 0.04 }} held={<ShawlOn c={SHAWL_RED} />} />
    </Scene>
  );
};

// 37. send this to whoever pulls the blanket over everyone at night
export const S37: React.FC = () => {
  const { f } = useShot();
  const pose: Pose = { x: 420, y: 640, s: 1.1, eyes: "happy", mouth: "smile", handL: [-150, 340], handR: [150, 340], bodyTilt: 0.04, look: [0.3, 0.7] };
  return (
    <Scene bg={<Bedroom f={f} light="night" />} cam={{ z: 1.0, push: 0.06, y: 980 }}>
      <Fig who={RI} p={pose} part="body" held={<ShawlOn c={SHAWL_RED} />} />
      <KidBed />
      <Fig who={RI} p={pose} part="arms" />
    </Scene>
  );
};

// 38. next year, টুকাই's letter is even shorter
export const S38: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} blur={6} cam={{ z: 1.0, push: 0.07 }}>
      <XmasLights f={f} y={150} />
      <Stocking x={540} y={560} s={2.0} letter={1} rot={-3} />
    </Scene>
  );
};

// 39. "Santa, Ma has her shawl. Baba gets up at night now. Bring Baba a cap."
export const S39: React.FC = () => {
  const { f } = useShot();
  const on = useOn();
  return (
    <Scene bg={<Bedroom f={f} light="night" />} blur={8} dim={0.45} cam={{ z: 1.0, push: 0.04 }}>
      <BigLetter />
      {[
        ["সান্তা,", 289],
        ["মায়ের শাল আছে।", 290],
        ["বাবা এখন রাতে ওঠে।", 293],
        ["বাবার জন্য একটা টুপি এনো।", 297],
      ].map(([line, w], i) => (
        <PaperLine key={i} i={i} text={line as string} k={ramp(f, on(w as number) - 3, on(w as number) + 6)} />
      ))}
    </Scene>
  );
};

// 40. "বাবার মাথায় চুল কম।"
export const S40: React.FC = () => {
  const { f } = useShot();
  const rub = Math.sin(f / 3) * 14;
  return (
    <Scene bg={<Bedroom f={f} light="morning" />} cam={{ z: 1.0, push: 0.05 }}>
      <Fig who={SA} p={{ ...TWO_L, eyes: "happy", mouth: "grin", handR: [60 + rub, -150], handL: [-120, 430], blush: 1, look: [0.5, 0] }} held={<Letter x={-110} y={420} s={1.0} rot={-8} />} />
      <Fig who={RI} p={{ ...TWO_R, eyes: "happy", mouth: "laugh", open: 0.7, handL: [-60, 160], handR: [30, 420], look: [-0.7, 0], tilt: -0.05 }} held={<ShawlOn c={SHAWL_RED} />} />
    </Scene>
  );
};

export const SHOTS = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38, S39, S40];
