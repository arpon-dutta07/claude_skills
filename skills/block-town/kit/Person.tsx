import React from "react";
import { checks, RBox, type V3 } from "./kit";

// A clay block person. Feet at the group origin, about 3.3 units tall.
// Proportions are our own: a big soft head (1.0 x 0.92 x 0.9), short body, chunky limbs.

export const P = {
  skin: "#D9A07C",
  skinDark: "#B97F5C",
  ink: "#2A2420",
  white: "#F4EFE6",
  blush: "#E2826E",
};

export type Hair = "short" | "spiky" | "bun" | "long" | "bald" | "cap" | "side";
export type Bottom = "pants" | "shorts" | "sari" | "lungi" | "frock";
export type Mouth = "line" | "open" | "o" | "smile" | "frown" | "shout";
export type Eyes = "dot" | "wide" | "closed" | "happy" | "wink";
export type Brow = "calm" | "angry" | "worry" | "up";

export type Look = {
  shirt: string;
  bottom?: Bottom;
  pants?: string;
  trim?: string;
  hair?: Hair;
  hairColor?: string;
  skin?: string;
  glasses?: boolean;
  gamchha?: boolean;
  moustache?: boolean;
  bindi?: boolean;
  shawl?: string;
  cap?: string;
  buttons?: boolean;
  /** Kids: shorter body, same head. */
  kid?: boolean;
};

export const CAST = {
  boy: { shirt: "#EDEBE4", bottom: "pants", pants: "#30476E", hair: "spiky", buttons: true, kid: true },
  ma: { shirt: "#E9B949", bottom: "sari", trim: "#B8322A", hair: "bun", bindi: true },
  thakuma: { shirt: "#F1EDE3", bottom: "sari", trim: "#8C8A84", hair: "bun", hairColor: "#C9C5BC", glasses: true },
  jethu: { shirt: "#EDE3CC", bottom: "pants", pants: "#EDE3CC", hair: "bald", hairColor: "#9A958C", glasses: true, moustache: true, buttons: true },
  haru: { shirt: "#7FAF95", bottom: "lungi", pants: "#3E5F95", trim: "#22355A", hair: "short", gamchha: true, moustache: true },
  dada: { shirt: "#C8463A", bottom: "pants", pants: "#2E3238", hair: "cap", cap: "#2E8C78" },
  bou: { shirt: "#E3866F", bottom: "sari", trim: "#2E8C78", hair: "long", bindi: true },
  baba: { shirt: "#4A72A8", bottom: "pants", pants: "#6C6A66", hair: "side", moustache: true, buttons: true },
  girl: { shirt: "#D45B7E", bottom: "frock", trim: "#F4EFE6", hair: "long", kid: true },
} satisfies Record<string, Look>;

export type Limb = { out?: number; fwd?: number };

export type PersonProps = {
  look: Look;
  position?: V3;
  /** Turn around the vertical axis, radians. 0 faces the camera (+z). */
  turn?: number;
  s?: number;
  armL?: Limb;
  armR?: Limb;
  legL?: number;
  legR?: number;
  /** Body lean forward (+) or back, radians. */
  lean?: number;
  /** Head tilt sideways and nod, radians. */
  tilt?: number;
  nod?: number;
  mouth?: Mouth;
  eyes?: Eyes;
  brow?: Brow;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  /** Sitting: legs forward, body lowered. */
  sit?: boolean;
};

const Arm: React.FC<{ side: -1 | 1; limb: Limb; sleeve: string; skin: string; hold?: React.ReactNode }> = ({ side, limb, sleeve, skin, hold }) => (
  <group position={[side * 0.7, 1.9, 0]} rotation={[-(limb.fwd ?? 0), 0, side * (limb.out ?? 0.08)]}>
    <RBox size={[0.36, 0.66, 0.38]} color={sleeve} position={[0, -0.3, 0]} r={0.1} />
    <RBox size={[0.32, 0.3, 0.34]} color={skin} position={[0, -0.78, 0]} r={0.1} />
    {hold ? <group position={[0, -0.92, 0.05]}>{hold}</group> : null}
  </group>
);

const Leg: React.FC<{ side: -1 | 1; swing: number; color: string; h: number }> = ({ side, swing, color, h }) => (
  <group position={[side * 0.26, h, 0]} rotation={[swing, 0, 0]}>
    <RBox size={[0.44, h - 0.12, 0.46]} color={color} position={[0, -(h - 0.12) / 2, 0]} r={0.08} />
    <RBox size={[0.48, 0.2, 0.62]} color={P.ink} position={[0, -h + 0.1, 0.07]} r={0.08} />
  </group>
);

const Face: React.FC<{ mouth: Mouth; eyes: Eyes; brow: Brow; look: Look }> = ({ mouth, eyes, brow, look }) => {
  const z = 0.455;
  const eye = (x: number, right: boolean) => {
    const shut = eyes === "closed" || (eyes === "wink" && right);
    if (shut) return <RBox key={x} size={[0.17, 0.045, 0.04]} color={P.ink} position={[x, 0.05, z]} r={0.02} shadow={false} />;
    if (eyes === "happy")
      return (
        <group key={x} position={[x, 0.06, z]}>
          <RBox size={[0.09, 0.045, 0.04]} color={P.ink} position={[-0.04, -0.02, 0]} rotation={[0, 0, 0.6]} r={0.02} shadow={false} />
          <RBox size={[0.09, 0.045, 0.04]} color={P.ink} position={[0.04, -0.02, 0]} rotation={[0, 0, -0.6]} r={0.02} shadow={false} />
        </group>
      );
    const big = eyes === "wide";
    return (
      <group key={x} position={[x, 0.05, z]}>
        {big ? <RBox size={[0.24, 0.26, 0.03]} color={P.white} r={0.08} shadow={false} /> : null}
        <RBox size={[0.16, 0.24, 0.05]} color={P.ink} position={[0, 0, 0.01]} r={0.07} shadow={false} />
        <RBox size={[0.06, 0.07, 0.03]} color="#FFFFFF" position={[0.035, 0.06, 0.035]} r={0.015} shadow={false} />
      </group>
    );
  };
  const bt = { calm: 0, angry: -0.38, worry: 0.32, up: 0 }[brow];
  const by = brow === "up" ? 0.29 : 0.24;
  const mouths: Record<Mouth, React.ReactNode> = {
    line: <RBox size={[0.2, 0.045, 0.04]} color={P.ink} r={0.02} shadow={false} />,
    smile: (
      <group>
        <RBox size={[0.16, 0.05, 0.04]} color={P.ink} position={[0, -0.02, 0]} r={0.02} shadow={false} />
        <RBox size={[0.07, 0.05, 0.04]} color={P.ink} position={[-0.1, 0.01, 0]} rotation={[0, 0, -0.55]} r={0.02} shadow={false} />
        <RBox size={[0.07, 0.05, 0.04]} color={P.ink} position={[0.1, 0.01, 0]} rotation={[0, 0, 0.55]} r={0.02} shadow={false} />
      </group>
    ),
    frown: (
      <group>
        <RBox size={[0.16, 0.05, 0.04]} color={P.ink} position={[0, 0.01, 0]} r={0.02} shadow={false} />
        <RBox size={[0.07, 0.05, 0.04]} color={P.ink} position={[-0.1, -0.02, 0]} rotation={[0, 0, 0.55]} r={0.02} shadow={false} />
        <RBox size={[0.07, 0.05, 0.04]} color={P.ink} position={[0.1, -0.02, 0]} rotation={[0, 0, -0.55]} r={0.02} shadow={false} />
      </group>
    ),
    o: <RBox size={[0.12, 0.15, 0.04]} color="#5A1E1A" r={0.05} shadow={false} />,
    open: <RBox size={[0.22, 0.13, 0.04]} color="#5A1E1A" r={0.05} shadow={false} />,
    shout: (
      <group>
        <RBox size={[0.3, 0.22, 0.04]} color="#5A1E1A" r={0.07} shadow={false} />
        <RBox size={[0.22, 0.05, 0.03]} color={P.white} position={[0, 0.07, 0.02]} r={0.02} shadow={false} />
      </group>
    ),
  };
  return (
    <group>
      {eye(-0.21, false)}
      {eye(0.21, true)}
      <RBox size={[0.2, 0.05, 0.04]} color={look.hairColor ?? P.ink} position={[-0.22, by, z]} rotation={[0, 0, -bt]} r={0.02} shadow={false} />
      <RBox size={[0.2, 0.05, 0.04]} color={look.hairColor ?? P.ink} position={[0.22, by, z]} rotation={[0, 0, bt]} r={0.02} shadow={false} />
      <RBox size={[0.14, 0.08, 0.02]} color={P.blush} position={[-0.33, -0.12, z - 0.005]} r={0.03} shadow={false} rough={1} />
      <RBox size={[0.14, 0.08, 0.02]} color={P.blush} position={[0.33, -0.12, z - 0.005]} r={0.03} shadow={false} rough={1} />
      <RBox size={[0.08, 0.1, 0.06]} color={look.skin ?? P.skin} position={[0, -0.07, z + 0.01]} r={0.03} shadow={false} />
      {look.moustache ? <RBox size={[0.34, 0.07, 0.05]} color={look.hairColor ?? P.ink} position={[0, -0.16, z + 0.01]} r={0.03} shadow={false} /> : null}
      {look.bindi ? <RBox size={[0.06, 0.06, 0.03]} color="#C0262A" position={[0, 0.3, z]} r={0.03} shadow={false} /> : null}
      {look.glasses ? (
        <group position={[0, 0.05, z + 0.03]}>
          {[-0.21, 0.21].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <RBox size={[0.27, 0.035, 0.03]} color={P.ink} position={[0, 0.11, 0]} r={0.015} shadow={false} />
              <RBox size={[0.27, 0.035, 0.03]} color={P.ink} position={[0, -0.11, 0]} r={0.015} shadow={false} />
              <RBox size={[0.035, 0.25, 0.03]} color={P.ink} position={[-0.12, 0, 0]} r={0.015} shadow={false} />
              <RBox size={[0.035, 0.25, 0.03]} color={P.ink} position={[0.12, 0, 0]} r={0.015} shadow={false} />
            </group>
          ))}
          <RBox size={[0.16, 0.035, 0.03]} color={P.ink} position={[0, 0.06, 0]} r={0.015} shadow={false} />
        </group>
      ) : null}
      <group position={[0, mouth === "shout" ? -0.3 : -0.27, z]}>{mouths[mouth]}</group>
    </group>
  );
};

const HairPiece: React.FC<{ look: Look }> = ({ look }) => {
  const c = look.hairColor ?? P.ink;
  switch (look.hair ?? "short") {
    case "bald":
      return (
        <group>
          <RBox size={[0.12, 0.36, 0.6]} color={c} position={[-0.52, -0.02, -0.1]} r={0.05} />
          <RBox size={[0.12, 0.36, 0.6]} color={c} position={[0.52, -0.02, -0.1]} r={0.05} />
        </group>
      );
    case "spiky":
      return (
        <group>
          <RBox size={[1.06, 0.26, 0.96]} color={c} position={[0, 0.38, -0.02]} r={0.08} />
          {[-0.36, -0.12, 0.12, 0.36].map((x, i) => (
            <RBox key={x} size={[0.26, 0.3, 0.3]} color={c} position={[x, 0.52 + (i % 2) * 0.06, 0.2 - (i % 2) * 0.25]} rotation={[0.3, 0, (x > 0 ? -1 : 1) * 0.35]} r={0.06} />
          ))}
          <RBox size={[1.0, 0.16, 0.12]} color={c} position={[0, 0.27, 0.43]} r={0.05} />
        </group>
      );
    case "bun":
      return (
        <group>
          <RBox size={[1.07, 0.3, 0.97]} color={c} position={[0, 0.36, -0.02]} r={0.12} />
          <RBox size={[0.46, 0.4, 0.42]} color={c} position={[0, 0.55, -0.42]} r={0.18} />
          <RBox size={[1.08, 0.5, 0.2]} color={c} position={[0, 0.1, -0.4]} r={0.08} />
        </group>
      );
    case "long":
      return (
        <group>
          <RBox size={[1.08, 0.3, 0.98]} color={c} position={[0, 0.36, -0.02]} r={0.12} />
          <RBox size={[1.12, 1.25, 0.26]} color={c} position={[0, -0.25, -0.4]} r={0.1} />
          <RBox size={[0.16, 0.9, 0.5]} color={c} position={[-0.54, -0.12, -0.08]} r={0.06} />
          <RBox size={[0.16, 0.9, 0.5]} color={c} position={[0.54, -0.12, -0.08]} r={0.06} />
        </group>
      );
    case "cap":
      return (
        <group>
          <RBox size={[1.08, 0.34, 0.98]} color={look.cap ?? "#2E8C78"} position={[0, 0.4, -0.02]} r={0.12} />
          <RBox size={[0.9, 0.06, 0.4]} color={look.cap ?? "#2E8C78"} position={[0, 0.27, 0.6]} r={0.03} />
        </group>
      );
    case "side":
      return (
        <group>
          <RBox size={[1.06, 0.26, 0.96]} color={c} position={[0, 0.38, -0.02]} r={0.1} />
          <RBox size={[0.6, 0.16, 0.14]} color={c} position={[-0.2, 0.27, 0.43]} rotation={[0, 0, 0.12]} r={0.05} />
          <RBox size={[0.12, 0.4, 0.7]} color={c} position={[-0.52, 0.1, -0.1]} r={0.05} />
          <RBox size={[0.12, 0.4, 0.7]} color={c} position={[0.52, 0.1, -0.1]} r={0.05} />
        </group>
      );
    default:
      return (
        <group>
          <RBox size={[1.06, 0.26, 0.96]} color={c} position={[0, 0.38, -0.02]} r={0.1} />
          <RBox size={[1.0, 0.13, 0.12]} color={c} position={[0, 0.27, 0.43]} r={0.05} />
          <RBox size={[0.12, 0.4, 0.7]} color={c} position={[-0.52, 0.1, -0.1]} r={0.05} />
          <RBox size={[0.12, 0.4, 0.7]} color={c} position={[0.52, 0.1, -0.1]} r={0.05} />
        </group>
      );
  }
};

export const Person: React.FC<PersonProps> = ({
  look,
  position = [0, 0, 0],
  turn = 0,
  s = 1,
  armL = {},
  armR = {},
  legL = 0,
  legR = 0,
  lean = 0,
  tilt = 0,
  nod = 0,
  mouth = "line",
  eyes = "dot",
  brow = "calm",
  holdR,
  holdL,
  sit,
}) => {
  const skin = look.skin ?? P.skin;
  const bottom = look.bottom ?? "pants";
  const kid = look.kid ? 0.82 : 1;
  const legH = 0.98 * kid;
  const lift = legH - 0.98;
  const skirt = bottom === "sari" || bottom === "lungi" || bottom === "frock";
  return (
    <group position={position} rotation={[0, turn, 0]} scale={s}>
      <group position={[0, sit ? -0.55 : 0, 0]} rotation={[lean, 0, 0]}>
        <group position={[0, lift, 0]}>
          {skirt ? (
            <group>
              <RBox size={[0.46, 0.18, 0.6]} color={P.ink} position={[-0.25, 0.09 - lift, 0.1]} r={0.07} />
              <RBox size={[0.46, 0.18, 0.6]} color={P.ink} position={[0.25, 0.09 - lift, 0.1]} r={0.07} />
            </group>
          ) : (
            <group position={[0, -lift, 0]}>
              <Leg side={-1} swing={sit ? -1.45 : legL} color={bottom === "shorts" ? skin : look.pants ?? "#30476E"} h={legH} />
              <Leg side={1} swing={sit ? -1.45 : legR} color={bottom === "shorts" ? skin : look.pants ?? "#30476E"} h={legH} />
            </group>
          )}
          {bottom === "sari" ? (
            <group>
              <mesh position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.78, 0.98, 1.0, 4, 1]} />
                <meshStandardMaterial color={look.shirt} roughness={0.85} flatShading />
              </mesh>
              <mesh position={[0, 0.16, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <cylinderGeometry args={[0.93, 0.995, 0.22, 4, 1]} />
                <meshStandardMaterial color={look.trim ?? "#B8322A"} roughness={0.85} flatShading />
              </mesh>
            </group>
          ) : null}
          {bottom === "lungi" ? <RBox size={[1.08, 0.92, 0.66]} color="#ffffff" position={[0, 0.5, 0]} r={0.06} map={checks(look.pants ?? "#3E5F95", look.trim ?? "#22355A", 3)} /> : null}
          {bottom === "frock" ? (
            <mesh position={[0, 0.62, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.72, 0.98, 0.6, 4, 1]} />
              <meshStandardMaterial color={look.shirt} roughness={0.85} flatShading />
            </mesh>
          ) : null}
          <RBox size={[1.08, 1.0, 0.62]} color={look.shirt} position={[0, 1.48, 0]} r={0.1} />
          {look.buttons ? (
            <group position={[0, 1.48, 0.315]}>
              <RBox size={[0.3, 0.14, 0.04]} color={look.shirt === "#EDEBE4" ? "#D8D5CC" : P.white} position={[0, 0.42, 0]} r={0.03} shadow={false} />
              {[0.18, -0.06, -0.3].map((y) => (
                <RBox key={y} size={[0.06, 0.06, 0.03]} color="#8A8478" position={[0, y, 0.01]} r={0.025} shadow={false} />
              ))}
            </group>
          ) : null}
          {bottom === "sari" ? (
            <group>
              <RBox size={[0.26, 1.3, 0.07]} color={look.trim ?? "#B8322A"} position={[-0.06, 1.5, 0.33]} rotation={[0, 0, 0.62]} r={0.03} />
              <RBox size={[0.3, 0.5, 0.66]} color={look.trim ?? "#B8322A"} position={[-0.44, 1.86, 0]} r={0.06} />
            </group>
          ) : null}
          {look.gamchha ? <RBox size={[0.24, 1.3, 0.07]} color="#ffffff" map={checks("#C23B2E", "#F4EFE6", 1)} position={[-0.06, 1.55, 0.33]} rotation={[0, 0, 0.62]} r={0.03} /> : null}
          {look.shawl ? <RBox size={[1.16, 0.5, 0.7]} color={look.shawl} position={[0, 1.78, 0]} r={0.12} /> : null}
          <Arm side={-1} limb={armL} sleeve={look.shirt} skin={skin} hold={holdL} />
          <Arm side={1} limb={armR} sleeve={look.shirt} skin={skin} hold={holdR} />
          <RBox size={[0.34, 0.16, 0.34]} color={look.skin ? look.skin : P.skinDark} position={[0, 2.02, 0]} r={0.05} />
          <group position={[0, 2.54, 0]} rotation={[nod, 0, tilt]}>
            <RBox size={[1.0, 0.92, 0.9]} color={skin} r={0.16} />
            <HairPiece look={look} />
            <Face mouth={mouth} eyes={eyes} brow={brow} look={look} />
          </group>
        </group>
      </group>
    </group>
  );
};
