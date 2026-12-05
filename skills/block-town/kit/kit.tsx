import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { useThree } from "@react-three/fiber";
import { CanvasTexture, Color, MeshStandardMaterial, PerspectiveCamera, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BN } from "../story-kit/style";

// Clay-toy blocks: rounded edges, matte material, soft shadows. Shared geometry and materials
// are cached so a crowd of characters stays cheap.

export type V3 = [number, number, number];

const geoCache = new Map<string, RoundedBoxGeometry>();
export const roundBox = (w: number, h: number, d: number, r = 0.06): RoundedBoxGeometry => {
  const key = `${w}|${h}|${d}|${r}`;
  let g = geoCache.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
    geoCache.set(key, g);
  }
  return g;
};

const matCache = new Map<string, MeshStandardMaterial>();
export const clay = (color: string, glow = 0, rough = 0.78): MeshStandardMaterial => {
  const key = `${color}|${glow}|${rough}`;
  let m = matCache.get(key);
  if (!m) {
    m = new MeshStandardMaterial({ color: new Color(color), roughness: rough, metalness: 0 });
    if (glow > 0) {
      m.emissive = new Color(color);
      m.emissiveIntensity = glow;
    }
    matCache.set(key, m);
  }
  return m;
};

export const RBox: React.FC<{
  size: V3;
  color: string;
  r?: number;
  position?: V3;
  rotation?: V3;
  glow?: number;
  rough?: number;
  shadow?: boolean;
  map?: Texture | null;
}> = ({ size, color, r = 0.06, position, rotation, glow = 0, rough, shadow = true, map }) => (
  <mesh geometry={roundBox(size[0], size[1], size[2], r)} position={position} rotation={rotation} castShadow={shadow} receiveShadow>
    {map ? <meshStandardMaterial color={color} map={map} roughness={rough ?? 0.78} /> : <primitive object={clay(color, glow, rough)} attach="material" />}
  </mesh>
);

/**
 * Tested 9:16 framings (fov 30). Feet at y = 0, people at z 1 to 3, houses at z -1.6.
 * Spread one: <Cam {...CAMS.medium} />. Push in: change pos[2] by -0.03 to -0.06 per frame.
 */
export const CAMS = {
  /** Whole street, three houses and their meters, people small at the bottom. */
  wide: { pos: [0, 5.0, 40] as V3, look: [0, 6.4, 0] as V3 },
  /** Street with a lamp or crowd, 2 to 4 people full body. */
  street: { pos: [0, 4.6, 26] as V3, look: [0, 4.8, 0] as V3 },
  /** Two people full body plus a meter above them. */
  medium: { pos: [0, 4.6, 22] as V3, look: [0, 4.4, 0] as V3 },
  /** One or two people, knees up. */
  close: { pos: [0, 4.0, 17] as V3, look: [0, 3.7, 0] as V3 },
  /** Looking up at the sky from a roof; heads at the bottom. */
  sky: { pos: [0, 2.6, 20] as V3, look: [0, 4.8, 0] as V3 },
};

/** Point the camera. Call inside the canvas. */
export const Cam: React.FC<{ pos: V3; look: V3; fov?: number; exposure?: number }> = ({ pos, look, fov = 30, exposure = 1.25 }) => {
  const { camera, gl } = useThree();
  gl.toneMappingExposure = exposure;
  camera.position.set(...pos);
  if (camera instanceof PerspectiveCamera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(...look);
  return null;
};

/** Checked cloth (gamchha, lungi) as a repeating canvas texture. */
const checkCache = new Map<string, CanvasTexture>();
export const checks = (a: string, b: string, n = 4): CanvasTexture => {
  const key = `${a}|${b}|${n}`;
  let t = checkCache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const g = c.getContext("2d")!;
    g.fillStyle = a;
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = b;
    g.globalAlpha = 0.85;
    g.fillRect(0, 26, 64, 12);
    g.fillRect(26, 0, 12, 64);
    t = new CanvasTexture(c);
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.repeat.set(n, n);
    t.colorSpace = SRGBColorSpace;
    checkCache.set(key, t);
  }
  return t;
};

/** Waits for the Bangla font, then draws text to a texture (signs and meters). */
export const useLabel = (text: string, opts: { bg: string; fg: string; w?: number; h?: number; size?: number; bolt?: boolean }) => {
  const [handle] = useState(() => delayRender("block3d font"));
  const [ready, setReady] = useState(false);
  const { advance } = useThree();
  useEffect(() => {
    document.fonts
      .load(`800 100px "${BN}"`)
      .then(() => setReady(true))
      .catch(() => setReady(true));
  }, []);
  useEffect(() => {
    if (!ready) return;
    // Remotion's canvas only redraws on frame changes: draw once more so the texture shows.
    const id = requestAnimationFrame(() => {
      advance(performance.now());
      continueRender(handle);
    });
    return () => cancelAnimationFrame(id);
  }, [ready, handle, advance]);
  const { bg, fg, w = 512, h = 160, size = 100, bolt } = opts;
  return useMemo(() => {
    if (!ready) return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = fg;
    g.font = `800 ${size}px "${BN}"`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const x = bolt ? w / 2 + 34 : w / 2;
    g.fillText(text, x, h / 2 + size * 0.06);
    if (bolt) {
      const bx = w / 2 - g.measureText(text).width / 2 - 20;
      g.beginPath();
      g.moveTo(bx + 12, h / 2 - 50);
      g.lineTo(bx - 18, h / 2 + 8);
      g.lineTo(bx + 2, h / 2 + 8);
      g.lineTo(bx - 10, h / 2 + 52);
      g.lineTo(bx + 24, h / 2 - 8);
      g.lineTo(bx + 4, h / 2 - 8);
      g.closePath();
      g.fill();
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [ready, text, bg, fg, w, h, size, bolt]);
};
