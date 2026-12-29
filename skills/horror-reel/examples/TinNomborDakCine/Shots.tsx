import React from "react";
import { ramp, useReel, useShot } from "../../horror-kit/reel";
import { ShawlOn } from "../../horror-kit/props";
import type { Pose } from "../../horror-kit/Toon";
import { BigHand, Breath, Bus, Count, DoorDusk, DoorIn, GhostFace, Ghost, Lantern, Mist, Road, Room, Shadow, Yard } from "../../horror-kit/horror";
import { Act, Cine, Dust, L, Lit, LIGHTS, type Cam } from "../../horror-kit/cine";
import { BedWide, CaseClock, Crack, DoorOut, Ground, KanthaWide, MaBack, Post, WalkFeet } from "../../horror-kit/horror";

// তিন নম্বর ডাক, directed like the 3D reel: a cut on every beat, faces filling the frame, tilted
// frames when he is afraid, a jolt on a shock, and something close to the lens in most shots.
const MA = "মা"; // outside the door: the real one
const CH = "ছায়া"; // beside him
const BI = "বিলু";
const DA = "দাদু";
const KH = "খোকা";

const SKIN = { bilu: "#C98F69", ma: "#D3A07C", dead: "#A9B4CC", ghost: "#A3A9B8", dadu: "#A97853" };
const NIGHT = "#C3CCF2";
const COLD = "#A6B6EA";
const LAMP = "#FFE0BC";
const RED = "#C9A6BE";

const { moon, lamp, fire, dusk, ghost } = LIGHTS;

/** Shot clock plus `at(i)`: the frame of this shot on which word i is spoken. */
const useBeat = () => {
  const s = useShot();
  const { on, off } = useReel().tl;
  return { ...s, at: (i: number) => on(i) - s.start, end: (i: number) => off(i) - s.start };
};

// where the two of them lie, seen from above
const PMA: Pose = { x: 290, y: 660, s: 1.2, eyes: "closed", mouth: "line", blink: 0, look: [0, 0] };
const PBI: Pose = { x: 790, y: 680, s: 1.12, eyes: "open", mouth: "line", look: [0, 0] };
/** One face, close. */
const CU: Pose = { x: 540, y: 740, s: 2.2, look: [0, 0] };

const Bed: React.FC<{ cam: Cam; tint?: string; cold?: boolean; vig?: number; y?: number; children?: React.ReactNode; over?: React.ReactNode }> = ({ cam, tint = NIGHT, cold, vig, y = 1000, children, over }) => {
  const { f } = useShot();
  return (
    <Cine cam={cam} tint={tint} vig={vig}>
      <L d={70}>
        <BedWide cold={cold} />
      </L>
      <L>{children}</L>
      <L d={-40}>
        <KanthaWide y={y} f={f} />
      </L>
      {over}
      <L d={-420}>
        <Dust />
      </L>
    </Cine>
  );
};

const InRoom: React.FC<{ cam: Cam; tint?: string; blur?: number; vig?: number; far?: number; mid?: React.ReactNode; children?: React.ReactNode; front?: React.ReactNode; frontD?: number; frontBlur?: number }> = ({
  cam,
  tint = NIGHT,
  blur = 7,
  vig,
  far = 700,
  mid,
  children,
  front,
  frontD = -320,
  frontBlur = 12,
}) => {
  const { f } = useShot();
  return (
    <Cine cam={cam} tint={tint} vig={vig}>
      <L d={far} cover blur={blur}>
        <Room f={f} />
      </L>
      {mid}
      <L>{children}</L>
      {front ? (
        <L d={frontD} blur={frontBlur}>
          {front}
        </L>
      ) : null}
      <L d={-420}>
        <Dust />
      </L>
    </Cine>
  );
};

const AtDoor: React.FC<{ cam: Cam; sound?: number; shake?: number; feet?: number; glow?: number; children?: React.ReactNode; vig?: number }> = ({ cam, sound, shake, feet, glow, children, vig = 0.7 }) => {
  const { f } = useShot();
  return (
    <Cine cam={cam} vig={vig}>
      <L d={120} cover>
        <DoorIn f={f} sound={sound} shake={shake} feet={feet} glow={glow} />
      </L>
      {children}
      <L d={-420}>
        <Dust o={0.6} />
      </L>
    </Cine>
  );
};

const Memory: React.FC<{ cam: Cam; children?: React.ReactNode; front?: React.ReactNode; frontD?: number; frontBlur?: number; blur?: number }> = ({ cam, children, front, frontD = -300, frontBlur = 0, blur = 7 }) => {
  const { f } = useShot();
  return (
    <Cine cam={cam} tint={LAMP} vig={0.8}>
      <L d={900} cover blur={blur}>
        <Yard f={f} />
      </L>
      <L>{children}</L>
      {front ? (
        <L d={frontD} blur={frontBlur}>
          {front}
        </L>
      ) : null}
      <L d={-420}>
        <Dust c="#FFC98A" o={0.8} />
      </L>
    </Cine>
  );
};

// ---------- 1. the call ----------
export const S01: React.FC = () => {
  const { f, t } = useBeat();
  const knock = Math.max(0, Math.sin(t / 3.2)) * (t % 46 < 26 ? 1 : 0);
  return (
    <Cine cam={{ at: [560, 860], z: 0.98, push: 1.36, feel: "creep", ang: 16, angTo: 2, el: -3, roll: -2, hand: 0.5 }} tint={NIGHT} vig={0.72}>
      <L d={260} cover>
        <DoorOut f={f} shake={knock * 0.5} />
      </L>
      <L>
        <Lit light={moon} s={1.6}>
          <MaBack x={500} y={640} s={1.25} f={f} knock={knock} />
        </Lit>
      </L>
      <L d={-180} blur={4}>
        <Mist f={f * 1.5} y={1560} o={0.5} />
      </L>
      <L d={-430}>
        <Post x={-150} w={210} />
      </L>
    </Cine>
  );
};

// down the bolted door to the two feet under it
export const S02: React.FC = () => {
  const { t, len, at } = useBeat();
  return (
    <AtDoor cam={{ at: [540, 600], to: [540, 1080], toAt: at(2), toDur: Math.max(20, len - at(2) - 8), z: 1.3, zTo: 1.55, ang: -11, angTo: 5, roll: 2, rollTo: -3, hand: 0.4 }} sound={ramp(t, 0, 8)}>
      <L d={-330}>
        <Post x={880} w={260} />
      </L>
    </AtDoor>
  );
};

export const S03: React.FC = () => {
  const { t, at } = useBeat();
  const up = t >= at(5) - 2;
  return (
    <Bed cam={{ at: [790, 740], z: 1.7, push: 1.16, feel: "settle", roll: 16, rollTo: 9, ang: 12, angTo: 2, hand: 0.4 }}>
      <Act who={BI} light={lamp} p={{ ...PBI, eyes: up ? "sad" : "closed", look: [0.5, -0.1], turn: up ? 0.35 : -0.1, tilt: -0.06 }} />
    </Bed>
  );
};

// the voice is behind the door: focus travels from him to it
export const S04: React.FC = () => {
  const { f, t } = useBeat();
  const k = ramp(t, 10, 22);
  return (
    <Cine cam={{ at: [560, 780], z: 1.08, push: 1.15, ang: -15, angTo: -1, roll: -3, hand: 0.5 }} tint={NIGHT}>
      <L d={620} cover blur={9 * (1 - k)}>
        <DoorIn f={f} glow={1} />
      </L>
      <L blur={8 * k}>
        <Act who={BI} light={{ ...lamp, side: 1 }} p={{ x: 190, y: 860, s: 1.75, eyes: "sad", turn: 1, look: [0.95, 0], tilt: 0.05 }} />
      </L>
    </Cine>
  );
};

export const S05: React.FC = () => {
  const { f, t } = useBeat();
  const k = 1 - (1 - ramp(t, 0, 30)) ** 3;
  return (
    <InRoom cam={{ at: [540, 980], to: [520, 800], toAt: 3, toDur: 34, z: 1.05, push: 1.16, ang: 12, angTo: -5, roll: -8, rollTo: 1, hand: 1.2 }} front={<KanthaWide y={1360} f={f} />} frontD={-160} frontBlur={3}>
      <Act who={BI} light={lamp} p={{ x: 500, y: 1080 - 320 * k, s: 1.7, eyes: "sad", turn: 0.45, nod: 0.5 - 0.5 * k, tilt: 0.16 - 0.14 * k, look: [0.5, 0.2] }} />
    </InRoom>
  );
};

/** Her arm lying over the kantha. */
const HerArm: React.FC<{ cold?: number }> = ({ cold = 0 }) => (
  <g>
    <BigHand x={590} y={1130} s={0.82} rot={30} skin={SKIN.ma} sleeve="#A3222E" bangles />
    {cold > 0 ? (
      <g opacity={cold}>
        <BigHand x={590} y={1130} s={0.82} rot={30} skin={SKIN.dead} sleeve="#7E2A3C" bangles />
      </g>
    ) : null}
  </g>
);

// his hand feels its way over the kantha, the camera with it, and lands on hers
export const S06: React.FC = () => {
  const { t, at } = useBeat();
  const k = ramp(t, 4, at(18));
  const e = 0.55 * k + 0.45 * k ** 4;
  return (
    <Bed
      cam={{ at: [920, 980], to: [590, 985], toDur: at(18) + 2, z: 1.3, push: 1.12, roll: 4, rollTo: -12, ang: 9, angTo: -5, hit: at(18), hitK: 0.7, hand: 0.4 }}
      over={
        <L d={-60}>
          <Lit light={lamp} s={1}>
            <HerArm />
          </Lit>
          <Lit light={lamp} s={1}>
            <BigHand x={1230 - 355 * e} y={1010 + 165 * e + Math.sin(t / 3) * 7 * (1 - e)} s={0.76} rot={188 - 10 * e} skin={SKIN.bilu} sleeve="#D9A02C" flip curl={0.1} />
          </Lit>
        </L>
      }
    >
      <Act who={CH} light={lamp} p={{ ...PMA, turn: 0.25, tilt: 0.05 }} still talk={false} />
    </Bed>
  );
};

// he turns; the camera whips away after his eyes
export const S07: React.FC = () => {
  const { f, t, len } = useBeat();
  const k = ramp(t, 4, len * 0.62);
  const e = k * k * (3 - 2 * k);
  return (
    <InRoom cam={{ at: [560, 760], to: [-620, 830], toAt: len - 7, toDur: 9, go: "rush", z: 1.15, push: 1.14, ang: -8, angTo: 7, roll: 2, rollTo: -5, hand: 1 }} front={<KanthaWide y={1500} f={f} />} frontD={-140} frontBlur={3}>
      <Act who={BI} light={lamp} still p={{ ...CU, x: 580, eyes: e > 0.5 ? "open" : "sad", brow: e > 0.5 ? "worry" : "calm", turn: 0.7 - 1.6 * e, nod: 0.6 * e, look: [0.4 - 1.35 * e, 0.6 * e], tilt: -0.1 * e }} />
    </InRoom>
  );
};

export const S08: React.FC = () => (
  <Bed cam={{ at: [640, 716], to: [290, 710], toAt: -2, toDur: 12, go: "whip", z: 1.95, push: 1.18, feel: "creep", roll: -4, rollTo: -14, ang: -5, hand: 0.4 }}>
    <Act who={CH} light={moon} p={{ ...PMA, turn: 0.25, tilt: 0.07 }} still talk={false} />
  </Bed>
);

// both of them, from the ceiling
export const S09: React.FC = () => {
  const { t, len } = useBeat();
  const k = ramp(t, len * 0.3, len * 0.7);
  return (
    <Bed cam={{ at: [540, 750], z: 1.5, push: 0.74, feel: "settle", roll: 10, rollTo: 3, ang: -9, angTo: 6, hand: 0.4 }}>
      <Act who={CH} light={moon} p={{ ...PMA, turn: 0.2, tilt: 0.06 }} still talk={false} />
      <Act who={BI} light={moon} tremble={1.5} still p={{ ...PBI, y: 660, eyes: "wide", brow: "worry", turn: -0.9, look: [-0.8 * k - 0.1, 0.2], tilt: -0.12, blink: 0 }} />
    </Bed>
  );
};

export const S10: React.FC = () => {
  const { f } = useBeat();
  return (
    <InRoom cam={{ at: [540, 760], z: 1.22, push: 1.3, feel: "creep", el: -8, ang: 12, angTo: 3, roll: 3, rollTo: 8, hand: 1.4, pulse: 0.6 }} front={<KanthaWide y={1420} f={f} />} frontD={-200} frontBlur={6}>
      <Act who={BI} light={moon} still tremble={2} p={{ ...CU, eyes: "wide", brow: "worry", mouth: "o", turn: -0.55, nod: 0.3, look: [-0.7, 0.6], blink: 0 }} />
    </InRoom>
  );
};

// ---------- 2. the second call ----------
export const S11: React.FC = () => {
  const { t } = useBeat();
  return <AtDoor cam={{ at: [540, 1080], to: [540, 760], toAt: 3, toDur: 18, go: "whip", z: 1.75, zTo: 1.35, push: 1.14, ang: 10, angTo: 2, roll: -5, rollTo: 0, hit: 3, hitK: 0.5, hand: 0.5 }} sound={1 - ramp(t, 20, 30)} />;
};

export const S12: React.FC = () => {
  const { t } = useBeat();
  const k = ramp(t, 2, 9);
  return (
    <InRoom cam={{ at: [540, 750], z: 1.2, push: 1.14, ang: -8, swing: [17, 1, 13], roll: -4, rollTo: 1, hand: 1.4 }}>
      <Act who={BI} light={{ ...moon, side: 1 }} still tremble={1.5} p={{ ...CU, eyes: "wide", brow: "worry", turn: -0.7 + 1.6 * k, look: [-0.6 + 1.5 * k, 0], tilt: -0.08 + 0.14 * k, blink: 0 }} />
    </InRoom>
  );
};

// over his shoulder: the door, and whoever is behind it
export const S13: React.FC = () => {
  const { f } = useBeat();
  return (
    <Cine cam={{ at: [560, 800], z: 1, push: 1.18, ang: 18, angTo: -1, roll: -3, rollTo: 0, hand: 0.8 }} tint={NIGHT}>
      <L d={700} cover>
        <DoorIn f={f} />
      </L>
      <L d={-120} blur={7}>
        <Act who={BI} light={moon} p={{ x: 250, y: 930, s: 2.1, back: true }} />
      </L>
    </Cine>
  );
};

export const S14: React.FC = () => (
  <InRoom cam={{ at: [560, 800], z: 1.6, push: 1.32, feel: "creep", wait: 6, ang: -9, angTo: -2, roll: 1, rollTo: 10, el: -5, hand: 1.2, pulse: 1 }}>
    <Act who={BI} light={moon} still tremble={2.5} p={{ ...CU, eyes: "wide", brow: "worry", mouth: "o", turn: 0.35, look: [0.5, 0], blink: 0 }} />
  </InRoom>
);

export const S15: React.FC = () => {
  const { t } = useBeat();
  const k = ramp(t, 4, 16);
  return (
    <InRoom cam={{ at: [540, 740], z: 1.5, push: 0.86, feel: "settle", ang: -10, angTo: 3, el: 0, elTo: -6, roll: 5, rollTo: 0, hand: 0.5 }}>
      <Act who={BI} light={lamp} p={{ ...CU, eyes: "open", brow: "worry", turn: 0.35 - 0.7 * k, nod: -0.7 * k, look: [0.3 - 0.8 * k, -0.7 * k], tilt: 0.05 * k }} />
    </InRoom>
  );
};

// ---------- 3. what দাদু said ----------
const shawl = <ShawlOn c="#6B4A34" border="#C9A56A" />;
const daduP: Pose = { x: 520, y: 720, s: 1.9, look: [0, 0], mouth: "line" };

// up from the lantern to his face
export const S16: React.FC = () => {
  const { f, t, len } = useBeat();
  const k = ramp(t, 0, len * 0.8);
  return (
    <Memory cam={{ at: [640, 1230], to: [500, 740], toDur: Math.round(len * 0.9), z: 1.75, zTo: 1.12, ang: 13, angTo: 2, roll: 3, rollTo: 0, hand: 0.4 }} front={<Lantern x={760} y={1190} s={1.25} f={f} />} frontD={-130} frontBlur={5 * k}>
      <Act who={DA} light={fire} held={shawl} p={{ ...daduP, eyes: "open", turn: 0.5, nod: 0.3, look: [0.4, 0.4] }} />
    </Memory>
  );
};

export const S17: React.FC = () => (
  <Memory cam={{ at: [540, 760], z: 1.3, push: 1.2, feel: "creep", ang: -13, angTo: -3, el: -5, roll: -4, hand: 0.4 }}>
    <Act who={DA} light={fire} held={shawl} p={{ ...daduP, eyes: "wide", brow: "worry", turn: -0.3, look: [-0.1, 0], blink: 0 }} />
  </Memory>
);

// someone you know, standing on the road
export const S18: React.FC = () => {
  const { f, t } = useBeat();
  const p: Pose = { x: 540, y: 610, s: 0.42, look: [0, 0] };
  return (
    <Cine cam={{ at: [540, 780], z: 0.92, push: 1.95, feel: "creep", ang: -7, angTo: 3, roll: 5, rollTo: -3, hand: 0.2 }} vig={0.85}>
      <L d={500} cover blur={1.5}>
        <Road f={f} />
      </L>
      <L>
        <Shadow>
          <Act who={CH} light={moon} p={p} still talk={false} />
        </Shadow>
        {[-1, 1].map((s) => (
          <circle key={s} cx={p.x + s * 20} cy={p.y + 4} r={3.6} fill="#F2F6FF" opacity={ramp(t, 12, 22)} />
        ))}
      </L>
      <L d={-90} blur={3}>
        <Mist f={f * 2} y={1010} o={0.7} />
      </L>
      <L d={-300}>
        <Post x={-60} w={170} c="#070A18" />
        <Post x={990} w={200} c="#070A18" />
      </L>
    </Cine>
  );
};

// the fingers come up at the lens, focus jumps to them
const Fingers: React.FC<{ n: number; word: number; side: 1 | -1; brow?: Pose["brow"] }> = ({ n, word, side, brow = "calm" }) => {
  const { t, at } = useBeat();
  const k = ramp(t, at(word) - 7, at(word) + 1);
  const e = 1 - (1 - k) ** 3;
  return (
    <Memory
      cam={{ at: [540, 780], z: 1.05, push: 1.18, ang: 14 * side, angTo: -1 * side, roll: -4 * side, rollTo: 2 * side, hit: at(word), hitK: 0.4, hand: 0.5 }}
      front={
        <Lit light={fire} s={1.4}>
          <Count x={540 + side * 270} y={990 + (1 - e) * 900} s={1.5} n={n} skin={SKIN.dadu} sleeve="#6B4A34" rot={side * 7} />
        </Lit>
      }
      frontD={-120}
      frontBlur={7 * (1 - e)}
    >
      <g>
        <Act who={DA} light={fire} held={shawl} p={{ ...daduP, x: 540 - side * 130, s: 1.75, brow, turn: side * 0.35, look: [side * 0.1, 0], eyes: brow === "angry" ? "wide" : "open" }} />
      </g>
    </Memory>
  );
};
export const S19: React.FC = () => <Fingers n={2} word={45} side={1} />;

// little Bilu, looked down on
export const S20: React.FC = () => {
  const { f } = useBeat();
  return (
    <Memory cam={{ at: [540, 760], z: 1.15, push: 1.2, el: 13, elTo: 7, ang: 9, angTo: -3, roll: 6, rollTo: 2, hand: 0.7 }} front={<Lantern x={120} y={1010} s={1.7} f={f} />} frontBlur={9} frontD={-200}>
      <Act who={KH} light={{ ...fire, side: -1 }} p={{ ...CU, s: 2.05, x: 570, eyes: "wide", brow: "worry", turn: -0.45, nod: -0.7, look: [-0.5, -0.6] }} />
    </Memory>
  );
};

export const S21: React.FC = () => <Fingers n={3} word={50} side={-1} brow="angry" />;

// the bolt
export const S22: React.FC = () => {
  const { f } = useBeat();
  return (
    <Cine cam={{ at: [400, 680], to: [660, 660], z: 2.3, push: 1.14, ang: -14, angTo: 8, roll: -8, rollTo: -3, hand: 0.3 }} tint="#FFD2A0" vig={0.75}>
      <L d={60}>
        <DoorIn f={f} feet={0} />
      </L>
      <L d={-300} blur={12}>
        <Lantern x={860} y={1080} s={1.2} f={f} />
      </L>
    </Cine>
  );
};

export const S23: React.FC = () => (
  <Memory cam={{ at: [540, 750], z: 1.5, push: 1.3, feel: "creep", el: -7, ang: 5, angTo: 0, roll: -3, rollTo: 3, hand: 0 }} blur={11}>
    <Act who={DA} light={fire} held={shawl} still p={{ ...daduP, x: 540, brow: "angry", eyes: "wide", blink: 0 }} />
  </Memory>
);

// ---------- 4. her hand ----------
export const S24: React.FC = () => {
  const { t, at } = useBeat();
  const k = 1 - (1 - ramp(t, at(59) - 2, at(59) + 7)) ** 3;
  return (
    <InRoom
      cam={{ at: [540, 780], z: 1.08, push: 1.18, ang: -15, angTo: 1, roll: 5, rollTo: -2, hit: at(59), hitK: 0.35, hand: 1.3 }}
      frontD={-130}
      frontBlur={5 * ramp(t, at(62), at(62) + 8)}
      front={
        <Lit light={moon} s={1.3}>
          <Count x={790 + Math.sin(t * 2.1) * 2} y={1010 + (1 - k) * 800} s={1.3} n={2} skin={SKIN.bilu} sleeve="#D9A02C" rot={6} />
        </Lit>
      }
    >
      <Act who={BI} light={moon} still tremble={2} p={{ ...CU, x: 390, s: 1.85, eyes: "wide", brow: "worry", turn: 0.55, look: [t > at(61) ? 0.95 : 0.5, 0.1], blink: 0 }} />
    </InRoom>
  );
};

// he shrinks towards her
export const S25: React.FC = () => {
  const { t, len } = useBeat();
  const k = ramp(t, 0, len);
  return (
    <Bed cam={{ at: [620, 740], to: [480, 760], z: 1.3, push: 1.18, roll: -10, rollTo: -4, ang: 11, angTo: -4, hand: 1.4 }}>
      <Act who={CH} light={moon} p={{ ...PMA, turn: 0.2, tilt: 0.06 }} still talk={false} />
      <Act who={BI} light={moon} still tremble={2.5} p={{ ...PBI, x: 780 - 130 * k, eyes: "wide", brow: "worry", turn: 0.5 - 1.1 * k, look: [0.6 - 1.3 * k, 0], tilt: -0.16 * k, blink: 0 }} />
    </Bed>
  );
};

const Grip: React.FC<{ cam: Cam; k: number; cold: number; breath?: number }> = ({ cam, k, cold, breath }) => {
  const { t } = useBeat();
  return (
    <Bed
      cam={cam}
      cold={cold > 0}
      tint={cold > 0.4 ? COLD : NIGHT}
      over={
        <L d={-60}>
          <Lit light={moon} s={1}>
            <HerArm cold={cold} />
          </Lit>
          {cold > 0 ? <path d="M640,1150 q40,34 84,34 M650,1180 q30,30 70,36 M560,1106 q30,30 60,30" stroke="#46589C" strokeWidth={5} fill="none" opacity={0.75 * cold} strokeLinecap="round" /> : null}
          <Lit light={moon} s={1}>
            <BigHand x={1010 - 140 * k + Math.sin(t * 2.1) * 2.5 * k} y={1090 + 90 * k} s={0.8} rot={176} skin={SKIN.bilu} sleeve="#D9A02C" flip curl={0.72 * k} />
          </Lit>
          {breath !== undefined ? <Breath x={690} y={1120} t={breath} /> : null}
        </L>
      }
    >
      <Act who={CH} light={moon} p={{ ...PMA, turn: 0.25, tilt: 0.05 }} still talk={false} />
    </Bed>
  );
};
export const S26: React.FC = () => {
  const { t, at } = useBeat();
  return <Grip cam={{ at: [600, 985], z: 1.3, push: 1.2, roll: -13, rollTo: -5, ang: -9, angTo: 4, hit: at(68) - 2, hitK: 0.8, hand: 0.8 }} k={ramp(t, at(66) + 4, at(68) - 2)} cold={0} />;
};
export const S27: React.FC = () => {
  const { t } = useBeat();
  return <Grip cam={{ at: [690, 1130], z: 2.1, push: 1.36, feel: "creep", roll: 7, rollTo: 14, ang: 8, angTo: -6, hand: 0.4, pulse: 0.8 }} k={1} cold={ramp(t, 8, 30)} breath={t} />;
};

export const S28: React.FC = () => {
  const { t } = useBeat();
  const k = ramp(t, 10, 18);
  return (
    <InRoom
      tint={COLD}
      cam={{ at: [540, 760], z: 1.3, push: 1.28, feel: "creep", ang: 13, angTo: -4, roll: -3, rollTo: -10, hand: 1.8 }}
      front={<Breath x={600} y={1080} t={t + 10} />}
      frontD={-90}
      frontBlur={5}
    >
      <Act who={BI} light={moon} still tremble={3} p={{ ...CU, eyes: "wide", brow: "worry", mouth: "o", turn: -0.5, nod: 0.9 - 0.6 * k, look: [-0.6, 0.9 - 0.8 * k], blink: 0 }} />
    </InRoom>
  );
};

// ---------- 5. she is awake ----------
export const S29: React.FC = () => {
  const { t } = useBeat();
  const open = t >= 9;
  return (
    <Bed cold tint={COLD} cam={{ at: [300, 670], to: [310, 740], toAt: 9, toDur: 12, go: "whip", z: 2.75, zTo: 2.0, push: 1.05, wait: 9, roll: 13, rollTo: 7, hit: 9, hitK: 0.6, hand: 0 }}>
      <Act who={CH} light={moon} still p={{ ...PMA, eyes: open ? "wide" : "closed", turn: open ? 0.3 : 0, look: [0.4, 0], tilt: 0.05, handR: [18, 128], pointR: true }} />
    </Bed>
  );
};

export const S30: React.FC = () => (
  <Bed cold tint={COLD} cam={{ at: [320, 720], z: 1.8, push: 1.2, feel: "creep", roll: -8, rollTo: -14, ang: 11, angTo: 1, hand: 0.2 }}>
    <Act who={CH} light={{ ...moon, side: 1 }} still p={{ ...PMA, eyes: "wide", turn: 0.6, look: [0.6, 0], tilt: 0.12 }} />
  </Bed>
);

export const S31: React.FC = () => {
  const { t } = useBeat();
  const k = ramp(t, 8, 18);
  return (
    <Bed cold tint={COLD} cam={{ at: [540, 760], z: 1.18, push: 1.12, roll: 5, rollTo: 9, ang: 13, angTo: -6, hand: 0.5 }}>
      <Act who={CH} light={moon} still p={{ ...PMA, eyes: "wide", turn: 0.8, look: [0.8, 0], tilt: 0.14 }} />
      <Act who={BI} light={moon} still tremble={2} p={{ ...PBI, x: 770, eyes: "wide", brow: "worry", turn: -0.7 + 1.5 * k, look: [-0.8 + 1.7 * k, 0], tilt: -0.06, blink: 0 }} />
    </Bed>
  );
};

// the smile stays too long, and the frame keeps leaning
export const S32: React.FC = () => {
  const { t, end } = useBeat();
  const k = ramp(t, end(83) - 4, end(83) + 16);
  return (
    <Bed cold tint={COLD} vig={0.85} cam={{ at: [300, 710], z: 1.9, push: 1.5, feel: "creep", roll: 3, rollTo: -17, ang: 8, angTo: -3, hand: 0.1 }}>
      <Act who={CH} light={moon} still p={{ ...PMA, eyes: "wide", mouth: "smile", turn: 0.55 - 0.55 * k, look: [0.5 - 0.5 * k, 0], tilt: 0.04 + 0.14 * k }} />
    </Bed>
  );
};

// ---------- 6. the wait ----------
const Tick: React.FC<{ cam: Cam; m: number }> = ({ cam, m }) => {
  const { f } = useBeat();
  return (
    <Cine cam={cam} tint={NIGHT} vig={0.85}>
      <L d={420} cover blur={9}>
        <Room f={f} />
      </L>
      <L>
        <Lit light={lamp} s={1.6}>
          <CaseClock x={540} y={740} m={m} f={f} />
        </Lit>
      </L>
      <L d={-350}>
        <Post x={-120} w={200} />
      </L>
    </Cine>
  );
};
export const S33: React.FC = () => {
  const { t, at } = useBeat();
  return <Tick m={17 + ramp(t, at(85), at(85) + 5)} cam={{ at: [540, 1040], to: [540, 790], z: 1.2, push: 1.1, el: -11, elTo: -3, ang: -12, angTo: 4, roll: 6, rollTo: 0, hand: 0.2 }} />;
};
export const S34: React.FC = () => {
  const { t } = useBeat();
  return <Tick m={18 + ramp(t, 3, 8)} cam={{ at: [540, 750], z: 1.65, push: 1.3, feel: "creep", roll: -3, rollTo: -10, hit: 4, hitK: 0.5, hand: 0.2 }} />;
};

// the feet are gone
export const S35: React.FC = () => {
  const { t } = useBeat();
  return <AtDoor cam={{ at: [540, 1100], z: 1.95, push: 0.64, feel: "settle", ang: -8, angTo: 6, roll: 4, rollTo: 0, hand: 0.4 }} feet={1 - ramp(t, 8, 30)} glow={0.85} />;
};

// "I'm safe": then the camera slides over to who is watching him
export const S36: React.FC = () => {
  const { t, at } = useBeat();
  const ok = t >= at(92) + 12;
  return (
    <Bed cold cam={{ at: [810, 740], to: [330, 725], toAt: at(93) - 5, toDur: 19, z: 1.8, zTo: 2.05, push: 1.12, feel: "creep", roll: 7, rollTo: -10, ang: 6, angTo: -6, hand: 0.15 }}>
      <Act who={CH} light={moon} still talk={false} p={{ ...PMA, eyes: "wide", turn: 0.95, look: [0.95, 0], tilt: 0.17, mouth: "smile" }} />
      <Act who={BI} light={lamp} p={{ ...PBI, eyes: ok ? "closed" : "sad", mouth: ok ? "smile" : "line", turn: 0.15, look: [0, -0.2] }} />
    </Bed>
  );
};

// ---------- 7. the third call ----------
const Outside: React.FC<{ cam: Cam; p: Pose; children?: React.ReactNode }> = ({ cam, p, children }) => {
  const { f } = useBeat();
  return (
    <Cine cam={cam} tint="#D3DAF6" vig={0.7}>
      <L d={1100} cover blur={5}>
        <Yard f={f} />
      </L>
      <L>
        <Act who={MA} light={{ ...moon, side: 1 }} p={p} />
      </L>
      {children}
      <L d={-420}>
        <Dust />
      </L>
    </Cine>
  );
};
export const S37: React.FC = () => {
  const { t } = useBeat();
  const h = Math.abs(Math.sin(t / 3)) * 50;
  return <Outside cam={{ at: [540, 780], z: 1.22, push: 1.18, el: -8, ang: 10, angTo: 2, roll: -6, rollTo: 0, hit: 4, hand: 3 }} p={{ ...CU, s: 1.95, eyes: "wide", brow: "worry", mouth: "shout", tears: 0.6, nod: -0.2, handL: [-150, 150 + h], handR: [150, 200 - h] }} />;
};
export const S38: React.FC = () => {
  const { f, t } = useBeat();
  const knock = Math.max(0, Math.sin(t / 1.9));
  return (
    <Cine cam={{ at: [580, 800], z: 1.22, push: 1.22, ang: -18, angTo: -5, el: -3, roll: 6, rollTo: 1, hand: 3.6 }} tint={NIGHT}>
      <L d={260} cover>
        <DoorOut f={f} shake={1} />
      </L>
      <L>
        <Lit light={moon} s={1.6}>
          <MaBack x={440} y={690} s={1.35} f={f} knock={knock} />
        </Lit>
      </L>
    </Cine>
  );
};
export const S39: React.FC = () => {
  const { f, t, len } = useBeat();
  return (
    <Cine cam={{ at: [560, 800], z: 1.15, push: 0.82, ang: 13, angTo: 0, roll: -4, rollTo: 1, hand: 1 }} vig={0.75}>
      <L d={300} cover blur={1}>
        <Road f={f} />
        <Bus k={ramp(t, -10, len)} f={f} />
      </L>
      <L d={-60} blur={3}>
        <Mist f={f * 2} y={1080} o={0.45} />
        <Lit light={{ ...moon, rim: "#FF6A55" }} s={1.6}>
          <MaBack x={190} y={880} s={1.25} f={f} />
        </Lit>
      </L>
    </Cine>
  );
};
// all that way on foot: the camera is on the ground
export const S40: React.FC = () => {
  const { f, t } = useBeat();
  return (
    <Cine cam={{ at: [540, 900], z: 1.2, push: 1.26, el: 4, ang: -10, angTo: 6, roll: 5, rollTo: -4, hand: 2 }} tint={NIGHT}>
      <L d={300} cover blur={3}>
        <Ground />
      </L>
      <L>
        <Lit light={moon} s={1.6}>
          <WalkFeet t={t} />
        </Lit>
      </L>
      <L d={-250} blur={10}>
        <Mist f={f * 3} y={1500} o={0.6} />
      </L>
    </Cine>
  );
};
export const S41: React.FC = () => <Outside cam={{ at: [540, 760], z: 1.3, push: 1.18, feel: "settle", ang: -11, angTo: 2, roll: 6, rollTo: 1, hand: 1.6 }} p={{ ...CU, s: 2, eyes: "sad", brow: "worry", mouth: "talk", tears: 1, turn: 0.3, tilt: 0.08, look: [0.2, 0.1] }} />;

// ---------- 8. it was her ----------
// the room falls away behind him while his face stays put
export const S42: React.FC = () => (
  <InRoom tint={COLD} far={1100} blur={3} cam={{ at: [540, 750], z: 1.28, push: 1.12, feel: "creep", lens: 2.4, lensTo: 0.42, roll: 0, rollTo: 4, hand: 0.2, pulse: 0.6 }}>
    <Act who={BI} light={moon} still tremble={1.5} p={{ ...CU, eyes: "wide", brow: "worry", mouth: "o", turn: 0.15, look: [0.1, 0], blink: 0 }} />
  </InRoom>
);
export const S43: React.FC = () => <AtDoor cam={{ at: [540, 800], to: [540, 640], go: "rush", z: 1.15, zTo: 5, push: 1, roll: 0, rollTo: 4, hand: 1 }} shake={0.3} />;
// through the crack: one wet eye
export const S44: React.FC = () => {
  const { f, t, len } = useBeat();
  return (
    <Cine cam={{ at: [540, 760], z: 1.08, push: 1.2, ang: 7, angTo: -7, hand: 0.8 }} tint="#D3DAF6" vig={0.6}>
      <L d={500} cover blur={6}>
        <Yard f={f} />
      </L>
      <L>
        <Act who={MA} light={{ ...moon, side: 1 }} p={{ ...CU, x: 660, y: 750, s: 2.7, eyes: "sad", brow: "worry", tears: 1, look: [-0.3, 0] }} />
      </L>
      <L d={-150}>
        <Crack gap={170 + 60 * ramp(t, 0, len)} />
      </L>
    </Cine>
  );
};
export const S45: React.FC = () => <Outside cam={{ at: [540, 760], z: 1.12, push: 1.26, feel: "settle", ang: 12, angTo: -1, roll: -4, rollTo: 0, hand: 0.7 }} p={{ ...CU, s: 2.05, eyes: "sad", brow: "worry", tears: 1, tilt: 0.09, turn: -0.2, nod: 0.25, look: [-0.1, 0.1], handL: [-30, 420], handR: [30, 420] }} />;

// his eyes go back to the bed
export const S46: React.FC = () => {
  const { t, len } = useBeat();
  const k = ramp(t, len * 0.3, len * 0.75);
  return (
    <InRoom tint={COLD} vig={0.9} cam={{ at: [560, 775], z: 1.4, push: 1.28, feel: "creep", ang: -8, swing: [15, 14, 24], roll: 2, rollTo: -9, hand: 1.2, pulse: 1 }}>
      <Act who={BI} light={moon} still tremble={2} p={{ ...CU, x: 560, eyes: "wide", brow: "worry", tears: 0.5, turn: 0.35 - 0.95 * k, nod: 0.3 * k, look: [0.3 - 1.25 * k, 0.4 * k], blink: 0 }} />
    </InRoom>
  );
};
export const S47: React.FC = () => {
  const { f, t } = useBeat();
  const k = ramp(t, 8, 16);
  const p: Pose = { ...PMA, eyes: "wide", mouth: "smile", tilt: 0.05 + 0.12 * ramp(t, 4, 30), turn: 0.3 - 0.3 * k };
  return (
    <Bed cold tint={RED} vig={0.95} cam={{ at: [300, 705], z: 1.75, push: 1.6, feel: "creep", wait: 6, roll: 6, rollTo: -15, hit: 10, hitK: 0.9, hand: 0.1 }}>
      <Act who={CH} light={ghost} still talk={false} p={p} over={(pose) => <GhostFace p={pose} k={k} smile={k * 0.7} f={f} />} />
    </Bed>
  );
};

// ---------- 9. the hand ----------
export const S48: React.FC = () => {
  const { f, t } = useBeat();
  const k = 1 - (1 - ramp(t, 0, 16)) ** 2;
  return (
    <InRoom tint={COLD} cam={{ at: [520, 920], to: [600, 800], toAt: 2, toDur: 18, z: 1.18, push: 1.14, ang: 16, angTo: 3, roll: -9, rollTo: -2, hand: 2.4 }} front={<KanthaWide y={1420 + 160 * k} f={f} />} frontD={-180} frontBlur={4}>
      <Act who={BI} light={moon} still tremble={1.5} p={{ x: 480 + 110 * k, y: 930 - 180 * k, s: 1.85, eyes: "wide", brow: "worry", turn: 0.9, look: [0.9, 0], bodyTilt: 0.08 * k, blink: 0 }} />
    </InRoom>
  );
};
// focus slides past him to what is getting up
export const S49: React.FC = () => {
  const { t } = useBeat();
  const k = ramp(t, 3, 24);
  const r = ramp(t, 6, 14);
  const g: Pose = { x: 330, y: 960 - 330 * k, s: 1.5, look: [0, 0], tilt: 0.12 };
  return (
    <InRoom
      tint={COLD}
      vig={0.9}
      cam={{ at: [500, 790], z: 1.1, push: 1.1, feel: "creep", ang: 9, angTo: 5, roll: 0, rollTo: 5, hand: 0 }}
      frontD={-60}
      frontBlur={6 * r}
      front={<Act who={BI} light={ghost} still p={{ x: 760, y: 860, s: 1.6, eyes: "wide", brow: "worry", turn: 0.95, look: [0.9, 0], blink: 0 }} />}
      mid={
        <L d={260} blur={7 * (1 - r)}>
          <Shadow c={[0.035, 0.035, 0.09]}>
            <Act who="ভূত" light={ghost} p={g} still talk={false} />
          </Shadow>
          {[-1, 1].map((s) => (
            <circle key={s} cx={g.x + s * 73} cy={g.y + 16 + s * 9} r={8} fill="#F2F6FF" opacity={ramp(t, 10, 16)} />
          ))}
        </L>
      }
    >
      {null}
    </InRoom>
  );
};

/** Bilu held from behind; k brings the cold hand in from the right, 1 = over his mouth. */
const Held: React.FC<{ p: Pose; k: number }> = ({ p, k }) => {
  const { f } = useBeat();
  const q: Pose = { eyes: "wide", brow: "worry", mouth: "o", blink: 0, ...p };
  return (
    <g>
      <Act who={BI} light={ghost} still tremble={2} p={q} />
      <Lit light={{ ...ghost, side: 1 }} s={p.s * 0.8}>
        <BigHand x={p.x + (205 + 330 * (1 - k)) * p.s + (p.turn ?? 0) * 20 * p.s} y={p.y + (108 - 40 * (1 - k)) * p.s + Math.sin(f * 1.3) * 1.5} s={p.s * 0.84} rot={183 - 12 * (1 - k)} skin={SKIN.ghost} claw flip />
      </Lit>
    </g>
  );
};

export const S50: React.FC = () => {
  const { t, len } = useBeat();
  const k = ramp(t, 2, len);
  return (
    <InRoom tint={COLD} vig={0.92} cam={{ at: [680, 830], to: [600, 790], toDur: Math.round(len * 0.9), z: 1.42, zTo: 1.2, push: 1.08, ang: 9, angTo: -5, roll: 8, rollTo: 1, hand: 0.3 }}>
      <Held p={{ ...CU, x: 460, y: 740, s: 1.95, mouth: "line", turn: k > 0.35 ? 0.35 : 0, look: [k > 0.3 ? 0.9 : 0, 0.3] }} k={0.1 + 0.58 * k} />
    </InRoom>
  );
};
export const S51: React.FC = () => {
  const { t } = useBeat();
  const k = ramp(t, 3, 8);
  return (
    <InRoom tint={RED} vig={0.95} cam={{ at: [540, 750], z: 1.28, push: 1.24, ang: -9, angTo: 3, roll: -3, rollTo: -11, hit: 8, hitK: 1.2, hand: 2.6 }}>
      <Held p={{ ...CU, x: 530, tears: 0.9 }} k={0.68 + 0.32 * k * k} />
    </InRoom>
  );
};
// up from his eyes to the face above him
export const S52: React.FC = () => {
  const { t, len } = useBeat();
  const k = ramp(t, 6, len * 0.8);
  return (
    <InRoom
      tint={RED}
      vig={0.92}
      cam={{ at: [420, 1010], to: [600, 700], toAt: 4, toDur: Math.round(len * 0.72), z: 1.8, zTo: 1.14, push: 1.06, ang: -13, angTo: 7, roll: -8, rollTo: 7, hand: 0.6 }}
      mid={
        <L d={120}>
          <Lit light={ghost} s={1.6}>
            <Ghost p={{ x: 730, y: 560, s: 1.6, tilt: -0.08 - 0.16 * k, turn: -0.55, nod: 0.4, look: [-0.6, 0.3] }} smile={0.5} />
          </Lit>
        </L>
      }
    >
      <Held p={{ x: 390, y: 960, s: 1.45, look: [0.8, -0.6], tears: 1, turn: 0.2 }} k={1} />
    </InRoom>
  );
};
export const S53: React.FC = () => {
  const { t } = useBeat();
  const k = ramp(t, 4, 26);
  return (
    <InRoom tint={RED} blur={12} vig={0.95} cam={{ at: [540, 815], z: 1.32, push: 1.6, feel: "creep", el: -5, ang: 8, angTo: -4, roll: 12, rollTo: -9, hit: 1, hitK: 0.5, hand: 0.5, pulse: 0.8 }}>
      <Lit light={ghost} s={2.2}>
        <Ghost p={{ ...CU, tilt: 0.14 - 0.26 * k, turn: -0.3 + 0.3 * k }} smile={0.45 + 0.55 * k} />
      </Lit>
    </InRoom>
  );
};
// into his eye, and out into that evening
export const S54: React.FC = () => {
  const { t } = useBeat();
  return (
    <InRoom tint={COLD} blur={12} vig={0.9} cam={{ at: [530, 770], to: [440, 762], go: "rush", z: 1.45, zTo: 3.8, push: 1.1, roll: -4, rollTo: 7, hand: 0.8 }}>
      <Held p={{ ...CU, x: 530, y: 740, tears: 1, look: [0, t > 12 ? -0.5 : 0] }} k={1} />
    </InRoom>
  );
};

// ---------- 10. that evening ----------
// over his shoulder: the door is open and she is standing in it
export const S55: React.FC = () => {
  const { f } = useBeat();
  return (
    <Cine cam={{ at: [560, 780], z: 1, push: 1.22, ang: -17, angTo: -1, roll: 3, rollTo: 0, hand: 0.4 }} tint="#FFDCC0" vig={0.8}>
      <L d={320} cover blur={1.5}>
        <DoorDusk f={f} />
      </L>
      <L d={120}>
        <Act who={CH} light={dusk} still talk={false} p={{ x: 570, y: 560, s: 0.95, eyes: "open", mouth: "smile", look: [-0.2, 0.3], turn: -0.25, blink: 0 }} />
      </L>
      <L d={-160} blur={7}>
        <Act who={BI} light={dusk} p={{ x: 210, y: 1000, s: 1.7, back: true }} />
      </L>
    </Cine>
  );
};
// she steps in, and fills the door
export const S56: React.FC = () => {
  const { f, t, len } = useBeat();
  const k = ramp(t, 0, len);
  return (
    <Cine cam={{ at: [540, 780], z: 1.25, push: 0.88, el: -8, ang: 8, angTo: -3, roll: -4, rollTo: 6, hand: 0.3 }} tint="#FFD0B0" vig={0.85}>
      <L d={420} cover blur={3}>
        <DoorDusk f={f} />
      </L>
      <L>
        <Act who={CH} light={{ ...dusk, k: 0.5 + 0.35 * k }} still talk={false} p={{ x: 540 + Math.sin(t / 6) * 8, y: 640 + 90 * k - Math.abs(Math.sin(t / 6)) * 8, s: 1.1 + 0.75 * k, eyes: "open", mouth: "smile", nod: 0.3, blink: 0 }} />
      </L>
      <L d={-330}>
        <Post x={-130} w={230} c="#1A0C0C" />
      </L>
    </Cine>
  );
};
export const S57: React.FC = () => {
  const { f, t, len } = useBeat();
  const k = ramp(t, len * 0.45, len * 0.85);
  const p: Pose = { ...CU, s: 2.1, eyes: "wide", mouth: "smile", tilt: 0.16 * k, turn: 0.35 - 0.35 * k, blink: 0 };
  return (
    <Cine cam={{ at: [540, 800], z: 1.25, push: 1.42, feel: "creep", wait: 8, ang: 6, angTo: -2, roll: 0, rollTo: -11, hand: 0 }} tint="#EDB79C" vig={0.95}>
      <L d={600} cover blur={9}>
        <DoorDusk f={f} />
      </L>
      <L>
        <Act who={CH} light={{ ...ghost, rim: "#FF8A4A", shade: "#1C0612" }} still talk={false} p={p} over={(pose) => <GhostFace p={pose} k={k} smile={0.55 * k} f={f} />} />
      </L>
    </Cine>
  );
};
// exactly twice. Cut to black
export const S58: React.FC = () => {
  const { t, at, end } = useBeat();
  if (t >= end(155) + 12) return <div style={{ position: "absolute", inset: 0, background: "#000" }} />;
  const k = 1 - (1 - ramp(t, at(155) - 7, at(155) + 1)) ** 3;
  return (
    <InRoom
      tint="#E0A0AC"
      blur={12}
      vig={0.95}
      cam={{ at: [540, 780], z: 1.12, push: 1.3, feel: "creep", el: -6, ang: 9, angTo: -4, roll: -9, rollTo: 6, hit: at(155), hand: 0.2 }}
      frontD={-150}
      frontBlur={0}
      front={
        <Lit light={{ ...ghost, side: 1 }} s={1.5}>
          <Count x={775} y={1010 + (1 - k) * 800} s={1.5} n={2} skin={SKIN.ghost} sleeve="#5A141C" claw rot={7} />
        </Lit>
      }
    >
      <Lit light={ghost} s={2}>
        <Ghost p={{ ...CU, x: 410, y: 730, s: 1.9, tilt: -0.12, turn: 0.2, mouth: "smile", open: 0 }} smile={0.5 + 0.5 * ramp(t, 8, 22)} />
      </Lit>
    </InRoom>
  );
};

export const SHOTS = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38, S39, S40, S41, S42, S43, S44, S45, S46, S47, S48, S49, S50, S51, S52, S53, S54, S55, S56, S57, S58];
