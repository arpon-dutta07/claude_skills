import React from "react";
import { random, spring, useCurrentFrame } from "remotion";
import { progress } from "../lib/animation";
import { FPS, useTimeline } from "./reel";
import { C, Hl } from "./style";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export const bn = (n: number): string =>
  String(n)
    .split("")
    .map((d) => BN_DIGITS[Number(d)])
    .join("");

/** Entrance with a small overshoot, like the paper object landing. */
export const pop = (f: number, at: number): number =>
  f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 210, mass: 0.6 } });

export const rise = (f: number, at: number, duration = 10): number => progress(f, { delay: at, duration });

export const blinking = (f: number, seed: string): boolean => {
  const period = 92 + Math.floor(random(seed) * 50);
  return (f + Math.floor(random(`${seed}o`) * period)) % period < 3;
};

/** Cut-out mouth: swaps shape every 3 frames while the voice is on this character. */
export const talking = (f: number, from: number, to: number, seed: string): "open" | "line" =>
  f >= from && f <= to && random(`${seed}${Math.floor(f / 3)}`) > 0.4 ? "open" : "line";

export const sway = (f: number, period = 110, phase = 0): number => Math.sin((f / period) * Math.PI * 2 + phase);

export const pulse = (f: number): number => 0.35 + 0.65 * Math.abs(Math.sin(f * 0.22));

/** Short decaying hit, for stamps and impacts. */
export const hit = (f: number, at: number, amount = 12, frames = 9): number =>
  f < at || f >= at + frames ? 0 : (1 - (f - at) / frames) * amount * Math.sin((f - at) * 2.6);

export const PopDiv: React.FC<{ at: number; ox?: number; oy?: number; children: React.ReactNode }> = ({
  at,
  ox = 540,
  oy = 960,
  children,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = pop(f, at);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        transformOrigin: `${ox}px ${oy}px`,
        scale: `${p}`,
        opacity: Math.min(1, p * 2),
      }}
    >
      {children}
    </div>
  );
};

/** `soft` keeps big objects from overshooting into the text above them. */
export const PopG: React.FC<{ at: number; x: number; y: number; soft?: boolean; children: React.ReactNode }> = ({
  at,
  x,
  y,
  soft,
  children,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = pop(f, at);
  return (
    <g
      transform={`translate(${x} ${y}) scale(${soft ? 0.88 + 0.12 * p : p}) translate(${-x} ${-y})`}
      opacity={Math.min(1, p * 2)}
    >
      {children}
    </g>
  );
};

/** Cards fade and rise, as in the reference. */
export const Rise: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = rise(f, at, 12);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: p, translate: `0 ${(1 - p) * 46}px` }}>
      {children}
    </div>
  );
};

export const Fade: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const a = rise(f, from, 6);
  const b = to === undefined ? 1 : 1 - rise(f, to - 5, 5);
  if (a * b <= 0) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: a * b }}>{children}</div>;
};

const Word: React.FC<{ tok: string; at: number }> = ({ tok, at }) => {
  const f = useCurrentFrame();
  const mark = tok[0];
  const body = tok.replace(/^[*~^]/, "").replace(/[*]$/, "");
  const p = rise(f, at, 7);
  const style: React.CSSProperties = { display: "inline-block", opacity: p, translate: `0 ${(1 - p) * 14}px` };
  if (mark === "*") {
    return (
      <span style={style}>
        <Hl p={rise(f, at + 3, 9)}>{body}</Hl>
      </span>
    );
  }
  const color = mark === "~" ? C.teal : mark === "^" ? C.brick : undefined;
  return <span style={{ ...style, color }}>{body}</span>;
};

/**
 * Text that lands word by word on the voice. `from` is the script index of the first word,
 * each space-separated token is the next script word. "|" breaks the line.
 * Prefix a token with * to highlight, ~ for teal, ^ for brick.
 * `still` shows every word at once, for a hook that must read on frame 0.
 */
export const Say: React.FC<{
  from: number;
  text: string;
  y?: number;
  size?: number;
  weight?: number;
  align?: "center" | "left";
  still?: boolean;
  font?: string;
  color?: string;
}> = ({ from, text, y, size = 84, weight = 800, align = "center", still, font, color }) => {
  const { on } = useTimeline();
  let i = 0;
  return (
    <div
      style={{
        position: y === undefined ? "relative" : "absolute",
        left: y === undefined ? undefined : 80,
        width: y === undefined ? undefined : 920,
        top: y,
        textAlign: align,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.42,
        fontFamily: font,
        color,
      }}
    >
      {text.split("|").map((line) => (
        <div key={line}>
          {line.split(" ").map((tok, n) => {
            const at = still ? -30 : on(from + i);
            i += 1;
            return (
              <React.Fragment key={`${n}${tok}`}>
                {n > 0 ? " " : null}
                <Word tok={tok} at={at} />
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};
