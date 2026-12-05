import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { CanvasTexture, Quaternion, SRGBColorSpace, Vector3, AdditiveBlending } from "three";
import { bn } from "../story-kit/anim";
import { clay, RBox, useLabel, type V3 } from "./kit";

// Kolkata para in clay blocks. Units: a person is ~3.3 tall, a storey ~3.6.

export type Light = "day" | "dusk" | "night";

const SKY: Record<Light, [string, string]> = {
  day: ["#79B3DA", "#F2DDBE"],
  dusk: ["#5D6FA8", "#F0A878"],
  night: ["#0E1530", "#2D3760"],
};
const FOG: Record<Light, string> = { day: "#EADFCB", dusk: "#C9A08E", night: "#1A2140" };

const gradCache = new Map<string, CanvasTexture>();
const gradient = (top: string, bottom: string) => {
  const key = top + bottom;
  let t = gradCache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const g = c.getContext("2d")!;
    const lg = g.createLinearGradient(0, 0, 0, 256);
    lg.addColorStop(0, top);
    lg.addColorStop(1, bottom);
    g.fillStyle = lg;
    g.fillRect(0, 0, 4, 256);
    t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    gradCache.set(key, t);
  }
  return t;
};

/** The canvas, sky, fog and base light for a shot. */
export const Stage: React.FC<{ light?: Light; fogNear?: number; fogFar?: number; children: React.ReactNode }> = ({
  light = "day",
  fogNear = 40,
  fogFar = 120,
  children,
}) => {
  const [top, bottom] = SKY[light];
  const night = light === "night";
  return (
    <ThreeCanvas width={1080} height={1920} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
      <color attach="background" args={[bottom]} />
      <fog attach="fog" args={[FOG[light], fogNear, fogFar]} />
      <mesh position={[0, 18, -60]}>
        <planeGeometry args={[260, 150]} />
        <meshBasicMaterial map={gradient(top, bottom)} fog={false} />
      </mesh>
      <hemisphereLight args={[night ? "#8095CF" : "#DDEBFF", night ? "#3A3242" : "#B49C80", night ? 1.15 : light === "dusk" ? 1.0 : 1.35]} />
      <directionalLight
        position={night ? [-8, 14, 8] : [7, 12, 9]}
        color={night ? "#9DB4FF" : light === "dusk" ? "#FFC08A" : "#FFE9CC"}
        intensity={night ? 0.7 : 2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={16}
        shadow-camera-bottom={-6}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
        shadow-radius={6}
      />
      <directionalLight position={[-6, 4, 6]} color={night ? "#6F7FC0" : "#CFE0FF"} intensity={night ? 0.4 : 0.5} />
      <directionalLight position={[1, 6, 24]} color={night ? "#C9D4FF" : "#FFF4E6"} intensity={night ? 1.1 : 0.55} />
      {children}
    </ThreeCanvas>
  );
};

/** Pavement, kerb and road. */
export const Street: React.FC<{ night?: boolean; roadZ?: number }> = ({ night, roadZ = 3.2 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[120, 120]} />
      <primitive object={clay(night ? "#4B4A52" : "#C8BDA8", 0, 0.95)} attach="material" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, roadZ + 5]} receiveShadow>
      <planeGeometry args={[120, 9]} />
      <primitive object={clay(night ? "#33343B" : "#77736C", 0, 0.95)} attach="material" />
    </mesh>
    <RBox size={[120, 0.18, 0.35]} color={night ? "#6A6870" : "#DCD4C4"} position={[0, 0.09, roadZ + 0.5]} r={0.04} />
  </group>
);

const Window: React.FC<{ position: V3; lit: number; shutter: string; night?: boolean }> = ({ position, lit, shutter, night }) => (
  <group position={position}>
    <RBox size={[1.25, 1.65, 0.16]} color="#EFE6D6" r={0.05} />
    <RBox size={[0.98, 1.38, 0.1]} color={lit > 0 ? "#FFD27A" : night ? "#1F2433" : "#3C4658"} position={[0, 0, 0.05]} glow={lit > 0 ? 1.4 * lit : 0} r={0.03} shadow={false} />
    <RBox size={[0.05, 1.38, 0.06]} color="#EFE6D6" position={[0, 0, 0.11]} r={0.02} shadow={false} />
    <RBox size={[0.5, 1.5, 0.08]} color={shutter} position={[-0.92, 0, 0.12]} rotation={[0, 0.5, 0]} r={0.03} />
    <RBox size={[0.5, 1.5, 0.08]} color={shutter} position={[0.92, 0, 0.12]} rotation={[0, -0.5, 0]} r={0.03} />
    {[0.4, 0.13, -0.13, -0.4].map((y) => (
      <RBox key={y} size={[0.94, 0.05, 0.05]} color="#5E5A55" position={[0, y, 0.14]} r={0.02} shadow={false} />
    ))}
  </group>
);

/** A narrow Kolkata house. `lit` lights every window; `meter` floats a watt sign above it. */
export const House: React.FC<{
  x: number;
  z?: number;
  w?: number;
  floors?: number;
  color: string;
  shutter?: string;
  lit?: number;
  balcony?: boolean;
  night?: boolean;
}> = ({ x, z = -1.6, w = 4.2, floors = 2, color, shutter = "#3F7F62", lit = 0, balcony = true, night }) => {
  const h = floors * 3.6 + 0.6;
  return (
    <group position={[x, 0, z]}>
      <RBox size={[w, h, 3]} color={color} position={[0, h / 2, 0]} r={0.08} />
      <RBox size={[w + 0.3, 0.35, 3.3]} color="#EFE6D6" position={[0, h + 0.1, 0]} r={0.06} />
      <RBox size={[w + 0.2, 0.3, 3.2]} color="#EFE6D6" position={[0, 3.6, 0]} r={0.06} />
      <RBox size={[1.2, 2.3, 0.2]} color="#6B4A35" position={[w > 3.4 ? -0.9 : 0, 1.15, 1.52]} r={0.04} />
      {w > 3.4 ? <Window position={[1.0, 1.9, 1.52]} lit={lit} shutter={shutter} night={night} /> : null}
      {Array.from({ length: floors - 1 }, (_, i) => (
        <group key={i} position={[0, 3.6 * (i + 1) + 1.9, 1.52]}>
          <Window position={[0, 0, 0]} lit={lit} shutter={shutter} night={night} />
          {balcony && i === 0 ? (
            <group position={[0, -1.15, 0.45]}>
              <RBox size={[2.6, 0.16, 0.9]} color="#EFE6D6" r={0.04} />
              {[-1.15, -0.77, -0.38, 0, 0.38, 0.77, 1.15].map((bx) => (
                <RBox key={bx} size={[0.07, 0.8, 0.07]} color="#3A3A3E" position={[bx, 0.45, 0.4]} r={0.02} />
              ))}
              <RBox size={[2.5, 0.07, 0.07]} color="#3A3A3E" position={[0, 0.84, 0.4]} r={0.02} />
              <RBox size={[0.36, 0.34, 0.36]} color="#B5523A" position={[1.0, 0.25, 0]} r={0.06} />
              <RBox size={[0.5, 0.4, 0.5]} color="#5E9E5A" position={[1.0, 0.6, 0]} r={0.2} />
            </group>
          ) : null}
        </group>
      ))}
      <RBox size={[0.9, 0.55, 0.45]} color="#E8E6E0" position={[w / 2 - 0.7, h - 1.6, 1.7]} r={0.06} />
    </group>
  );
};

/** Floating watt sign. Value in Bangla digits. */
export const Meter: React.FC<{ position: V3; value: number; on?: boolean; hot?: boolean; s?: number }> = ({ position, value, on = true, hot, s = 1 }) => {
  const bg = !on ? "#2B2F3A" : hot ? "#D9472B" : "#F6C945";
  const fg = !on ? "#9AA0AE" : hot ? "#FFF6E0" : "#2A2420";
  const tex = useLabel(`${bn(value)} W`, { bg, fg, bolt: true });
  return (
    <group position={position} scale={s}>
      {on ? (
        <mesh position={[0, 0, -0.1]}>
          <planeGeometry args={[2.5, 1.2]} />
          <meshBasicMaterial color={hot ? "#FF6A3D" : "#FFE48A"} transparent opacity={0.35} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
      <RBox size={[2.0, 0.72, 0.2]} color={bg} r={0.14} glow={on ? 0.25 : 0} shadow={false} />
      {tex ? (
        <mesh position={[0, 0, 0.105]}>
          <planeGeometry args={[1.76, 0.55]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

export const Lamp: React.FC<{ x: number; z?: number; on?: boolean }> = ({ x, z = 2.4, on = true }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 3.4, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.13, 6.8, 8]} />
      <primitive object={clay("#3E4A44")} attach="material" />
    </mesh>
    <RBox size={[1.4, 0.12, 0.14]} color="#3E4A44" position={[0.65, 6.7, 0]} r={0.04} />
    <RBox size={[0.6, 0.22, 0.4]} color={on ? "#FFE2A0" : "#555"} position={[1.2, 6.55, 0]} glow={on ? 2 : 0} r={0.06} shadow={false} />
    {on ? (
      <>
        <pointLight position={[1.2, 6.2, 0.3]} color="#FFC56E" intensity={60} distance={14} decay={1.6} castShadow shadow-mapSize={[1024, 1024]} />
        <mesh position={[1.2, 3.2, 0]}>
          <coneGeometry args={[2.4, 6.4, 24, 1, true]} />
          <meshBasicMaterial color="#FFD88A" transparent opacity={0.07} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      </>
    ) : null}
  </group>
);

/** Corner tea stall: counter, awning, kettle, glasses, bench, bulb. */
export const TeaStall: React.FC<{ x: number; z?: number; bulb?: boolean }> = ({ x, z = -0.4, bulb = true }) => (
  <group position={[x, 0, z]}>
    <RBox size={[4.4, 3.6, 2.4]} color="#7A4A34" position={[0, 1.8, -0.4]} r={0.06} />
    <RBox size={[4.2, 1.3, 1.0]} color="#9C6040" position={[0, 0.65, 1.2]} r={0.06} />
    <RBox size={[4.4, 0.14, 1.2]} color="#D8C7A8" position={[0, 1.36, 1.2]} r={0.04} />
    {Array.from({ length: 7 }, (_, i) => (
      <RBox key={i} size={[0.66, 0.16, 1.9]} color={i % 2 ? "#F1EAD8" : "#C8392E"} position={[-1.98 + i * 0.66, 3.95, 0.9]} rotation={[0.32, 0, 0]} r={0.03} />
    ))}
    <RBox size={[0.55, 0.5, 0.45]} color="#8E8B85" position={[-1.2, 1.7, 1.2]} r={0.16} rough={0.4} />
    <RBox size={[0.3, 0.08, 0.08]} color="#8E8B85" position={[-0.85, 1.78, 1.2]} rotation={[0, 0, 0.5]} r={0.03} />
    {[0, 0.35, 0.7].map((dx) => (
      <mesh key={dx} position={[0.2 + dx, 1.58, 1.25]} castShadow>
        <cylinderGeometry args={[0.1, 0.08, 0.3, 10]} />
        <meshStandardMaterial color="#E6D9BE" roughness={0.3} />
      </mesh>
    ))}
    <RBox size={[2.6, 0.16, 0.7]} color="#6B4A35" position={[0.6, 0.8, 2.6]} r={0.04} />
    <RBox size={[0.16, 0.8, 0.5]} color="#6B4A35" position={[-0.5, 0.4, 2.6]} r={0.03} />
    <RBox size={[0.16, 0.8, 0.5]} color="#6B4A35" position={[1.7, 0.4, 2.6]} r={0.03} />
    {bulb ? (
      <>
        <RBox size={[0.3, 0.36, 0.3]} color="#FFE6A6" position={[0.4, 3.3, 1.0]} glow={2.2} r={0.12} shadow={false} />
        <pointLight position={[0.4, 3.0, 1.4]} color="#FFB85C" intensity={40} distance={11} decay={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      </>
    ) : null}
  </group>
);

/** Pole transformer; heat 0..1 turns the tank from grey to hot red. */
export const Transformer: React.FC<{ x: number; z?: number; heat?: number }> = ({ x, z = 0, heat = 0 }) => {
  const tank = heat > 0.5 ? "#B3402C" : heat > 0.2 ? "#8C5A4A" : "#6E7480";
  return (
    <group position={[x, 0, z]}>
      {[-0.9, 0.9].map((dx) => (
        <mesh key={dx} position={[dx, 4.2, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.17, 8.4, 8]} />
          <primitive object={clay("#5B5650")} attach="material" />
        </mesh>
      ))}
      <RBox size={[2.6, 0.16, 1.2]} color="#3A3A3E" position={[0, 4.3, 0]} r={0.03} />
      <RBox size={[1.7, 2.0, 1.1]} color={tank} position={[0, 5.4, 0]} r={0.14} glow={heat > 0.5 ? 0.3 : 0} />
      {[-0.55, -0.18, 0.18, 0.55].map((dx) => (
        <RBox key={dx} size={[0.14, 1.7, 1.2]} color={tank} position={[dx, 5.4, 0]} r={0.05} />
      ))}
      {[-0.5, 0, 0.5].map((dx) => (
        <RBox key={dx} size={[0.18, 0.5, 0.18]} color="#EDE8DC" position={[dx, 6.65, 0]} r={0.06} />
      ))}
      <RBox size={[3.0, 0.14, 0.14]} color="#3A3A3E" position={[0, 7.8, 0]} r={0.03} />
    </group>
  );
};

/** Blocky fire: pyramid flame tips on a glowing base, with smoke blocks. Flickers with the frame; size 0 hides it. */
export const Fire: React.FC<{ position: V3; size: number; f: number }> = ({ position, size, f }) => {
  if (size <= 0.02) return null;
  const flames: [number, number, number, number, string][] = [
    [-0.75, 0.1, 0.55, 1.3, "#C92A16"],
    [0.75, -0.1, 0.55, 1.4, "#C92A16"],
    [-0.35, 0.25, 0.6, 2.1, "#E04E1A"],
    [0.4, 0.2, 0.6, 1.9, "#E04E1A"],
    [0, 0.0, 0.75, 2.6, "#EE7A1C"],
    [-0.15, 0.45, 0.45, 1.5, "#F7A928"],
    [0.25, 0.5, 0.4, 1.2, "#FFD34E"],
  ];
  return (
    <group position={position} scale={size}>
      <RBox size={[2.0, 0.35, 1.0]} color="#FF8A2A" glow={1.4} position={[0, 0.15, 0]} r={0.12} shadow={false} />
      {flames.map(([dx, dz, w, h, c], i) => {
        const k = 0.82 + 0.18 * Math.sin(f * 0.75 + i * 2.1);
        const sway = Math.sin(f * 0.35 + i) * 0.08;
        return (
          <group key={i} position={[dx, 0.2, dz]} rotation={[0, i * 0.35, sway]}>
            <mesh position={[0, (h * k) / 2, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[w, h * k, 4, 1]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.9} roughness={1} flatShading />
            </mesh>
          </group>
        );
      })}
      {[0, 1, 2].map((i) => {
        const t = ((f * 0.02 + i / 3) % 1);
        return <RBox key={`s${i}`} size={[0.7 + t, 0.7 + t, 0.7 + t]} color="#55525A" position={[Math.sin(i * 2) * 0.4, 2.8 + t * 3, -0.3]} rotation={[t, t * 2, 0]} r={0.2} shadow={false} rough={1} />;
      })}
      <pointLight position={[0, 1.4, 1.4]} color="#FF7A2E" intensity={45 * (0.9 + 0.1 * Math.sin(f * 1.3))} distance={14} decay={1.5} />
    </group>
  );
};

export const Stars: React.FC<{ f: number; n?: number }> = ({ f, n = 60 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const x = ((i * 37.7) % 60) - 30;
      const y = 8 + ((i * 13.3) % 26);
      const tw = 0.6 + 0.4 * Math.abs(Math.sin(f / 10 + i));
      return <RBox key={i} size={[0.22 * tw, 0.22 * tw, 0.05]} color="#FFF1C2" position={[x, y, -40]} rotation={[0, 0, 0.78]} glow={2.5} r={0.04} shadow={false} />;
    })}
  </group>
);

export const Moon: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh>
      <sphereGeometry args={[2.2, 24, 24]} />
      <meshBasicMaterial color="#FFF0C4" fog={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0, -0.5]}>
      <circleGeometry args={[4.5, 40]} />
      <meshBasicMaterial color="#8FA0E0" transparent opacity={0.12} blending={AdditiveBlending} depthWrite={false} fog={false} />
    </mesh>
  </group>
);

/** A cable between two points, the overhead wire mess of a para. */
export const Cable: React.FC<{ a: V3; b: V3; sag?: number; color?: string; glow?: number }> = ({ a, b, sag = 0.6, color = "#232323", glow = 0 }) => {
  const segs = useMemo(() => {
    const pts: Vector3[] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      pts.push(new Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t));
    }
    return pts.slice(1).map((p, i) => {
      const q = pts[i];
      const dir = new Vector3().subVectors(p, q);
      const len = dir.length();
      const quat = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
      const mid = new Vector3().addVectors(p, q).multiplyScalar(0.5);
      return { mid, quat, len };
    });
  }, [a, b, sag]);
  return (
    <group>
      {segs.map((s, i) => (
        <mesh key={i} position={s.mid} quaternion={s.quat}>
          <cylinderGeometry args={[0.035, 0.035, s.len + 0.02, 6]} />
          <primitive object={clay(color, glow)} attach="material" />
        </mesh>
      ))}
    </group>
  );
};

/** Roof with a parapet, a black water tank and a clothesline. People stand at y = 0. */
export const Rooftop: React.FC<{ night?: boolean }> = ({ night }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <primitive object={clay(night ? "#5A5864" : "#BDB4A4", 0, 0.95)} attach="material" />
    </mesh>
    <RBox size={[30, 1.1, 0.4]} color={night ? "#6D6A78" : "#E5DCCB"} position={[0, 0.55, 3.6]} r={0.06} />
    <RBox size={[30, 1.1, 0.4]} color={night ? "#6D6A78" : "#E5DCCB"} position={[0, 0.55, -4]} r={0.06} />
    <mesh position={[-4.2, 1.5, -2.5]} castShadow>
      <cylinderGeometry args={[1.1, 1.1, 3.0, 20]} />
      <meshStandardMaterial color="#1F2022" roughness={0.6} />
    </mesh>
    <Cable a={[-6, 2.6, -1]} b={[6, 2.6, -1]} sag={0.3} color="#DDD" />
    {[
      [-2.5, "#C8392E"],
      [-1.4, "#3F6FA8"],
      [1.6, "#E9B949"],
      [2.8, "#F1EAD8"],
    ].map(([x, c]) => (
      <RBox key={String(x)} size={[0.8, 1.0, 0.06]} color={String(c)} position={[Number(x), 1.95, -1]} r={0.03} />
    ))}
  </group>
);

/** Inside the boy's room: wall, floor, window, desk with a book, hanging bulb. */
export const Room: React.FC<{ bulb?: number; wall?: string }> = ({ bulb = 1, wall = "#9CC4B0" }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <primitive object={clay("#B79A74", 0, 0.9)} attach="material" />
    </mesh>
    <RBox size={[20, 12, 0.4]} color={wall} position={[0, 6, -3]} r={0.04} />
    <RBox size={[0.4, 12, 20]} color={wall} position={[-6, 6, 4]} r={0.04} />
    <group position={[3, 4.2, -2.75]}>
      <RBox size={[2.4, 2.8, 0.2]} color="#EFE6D6" r={0.05} />
      <RBox size={[2.0, 2.4, 0.1]} color="#1B2240" position={[0, 0, 0.08]} r={0.03} />
    </group>
    <RBox size={[3.2, 0.2, 1.6]} color="#7A5236" position={[-2.2, 2.0, -1.8]} r={0.05} />
    <RBox size={[0.2, 2.0, 1.4]} color="#7A5236" position={[-3.6, 1.0, -1.8]} r={0.04} />
    <RBox size={[0.2, 2.0, 1.4]} color="#7A5236" position={[-0.8, 1.0, -1.8]} r={0.04} />
    <RBox size={[0.9, 0.16, 0.7]} color="#E9E2D0" position={[-2.0, 2.18, -1.7]} r={0.03} />
    <mesh position={[0, 8.6, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 3.2, 4]} />
      <meshBasicMaterial color="#222" />
    </mesh>
    <RBox size={[0.45, 0.55, 0.45]} color={bulb > 0 ? "#FFE6A6" : "#888"} position={[0, 6.8, 0]} glow={2.4 * bulb} r={0.18} shadow={false} />
    {bulb > 0 ? <pointLight position={[0, 6.3, 0.4]} color="#FFC870" intensity={70 * bulb} distance={18} decay={1.5} castShadow shadow-mapSize={[1024, 1024]} /> : null}
  </group>
);
