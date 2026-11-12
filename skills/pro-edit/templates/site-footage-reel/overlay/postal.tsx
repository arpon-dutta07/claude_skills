import type React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, progress, progressOut } from "../../lib/animation";
import { LYADKHOR } from "../LyadkhorBrand/brand";
import { boil, INK, PAPER, PEN, PenStroke, smoothPath, STAMP_RED } from "./ink";
import type { ChapterIcon } from "./timeline";
import { CHAPTERS, CHAPTERS_END, frameAt, out, ROUTE_ENTER, ROUTE_EXIT } from "./timeline";

/**
 * Post-office pieces: the route of five postage stamps across the top (one per part of
 * the site; the current one lifts, finished ones get a postmark), the rubber-stamped parcel
 * tag that lands when a part starts, and loose ink stamps (BORING, the BACKDATED postmark,
 * GUARANTEE).
 */

const StampIcon: React.FC<{ readonly name: ChapterIcon; readonly color: string }> = ({ name, color }) => {
  const sp = {
    fill: "none",
    stroke: color,
    strokeWidth: 6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (name) {
    case "pen":
      return (
        <>
          <path {...sp} d="M30 74 L66 24 L78 33 L42 83 L28 88 Z" />
          <path {...sp} d="M60 32 L72 41" />
          <path {...sp} d="M22 92 C40 86 56 94 78 88" />
        </>
      );
    case "send":
      return (
        <>
          <path {...sp} d="M14 50 L88 18 L66 86 L50 60 Z" />
          <path {...sp} d="M50 60 L88 18" />
        </>
      );
    case "letter":
      return (
        <>
          <rect {...sp} x={14} y={30} width={72} height={50} rx={4} />
          <path {...sp} d="M14 32 L50 60 L86 32" />
        </>
      );
    case "box":
      return (
        <>
          <rect {...sp} x={18} y={40} width={64} height={42} rx={3} />
          <path {...sp} d="M14 40 L86 40 L80 28 L20 28 Z" />
          <path {...sp} d="M50 28 L50 82" />
          <path {...sp} d="M50 28 C40 14 30 22 50 28 C70 22 60 14 50 28" />
        </>
      );
    case "diya":
    default:
      return (
        <>
          <path {...sp} d="M22 58 L70 58 L80 50 C76 66 64 74 48 74 C34 74 24 68 22 58 Z" />
          <path d="M78 22 C85 31 86 39 78 47 C70 39 71 31 78 22 Z" fill={color} />
          <path {...sp} d="M12 86 C24 80 34 92 46 86 C58 80 68 92 88 86" />
        </>
      );
  }
};

/** A postage stamp: perforated paper edge, coloured panel, line icon. */
const PostageStamp: React.FC<{
  readonly w: number;
  readonly h: number;
  readonly color: string;
  readonly icon: ChapterIcon;
  readonly cancel: number;
  readonly frame: number;
  readonly seed: string;
}> = ({ w, h, color, icon, cancel, frame, seed }) => {
  const holes: React.ReactNode[] = [];
  const r = 4.2;
  const step = 11;
  for (let x = step / 2; x < w; x += step) {
    holes.push(<circle key={`t${x}`} cx={x} cy={0} r={r} />, <circle key={`b${x}`} cx={x} cy={h} r={r} />);
  }
  for (let y = step / 2; y < h; y += step) {
    holes.push(<circle key={`l${y}`} cx={0} cy={y} r={r} />, <circle key={`r${y}`} cx={w} cy={y} r={r} />);
  }
  const b = boil(frame);
  // Postmark: a ring at the top-right corner and wavy cancellation lines across.
  const waves = [0, 1, 2].map((k) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const x = w * 0.15 + (w * 1.0 * i) / 12;
      pts.push([x, h * 0.48 + k * 11 + Math.sin(i * 1.3 + k) * 4 + Math.sin(b + i) * 0.6]);
    }
    return smoothPath(pts);
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" style={{ overflow: "visible" }}>
      <defs>
        <mask id={`perf-${seed}`}>
          <rect x={0} y={0} width={w} height={h} fill="white" />
          <g fill="black">{holes}</g>
        </mask>
      </defs>
      <g mask={`url(#perf-${seed})`}>
        <rect x={0} y={0} width={w} height={h} fill={PAPER} />
        <rect x={9} y={9} width={w - 18} height={h - 18} fill={color} />
      </g>
      <g transform={`translate(${w / 2 - 30} ${h / 2 - 34}) scale(0.6)`}>
        <StampIcon name={icon} color={PAPER} />
      </g>
      {cancel > 0 ? (
        <g opacity={0.9}>
          <PenStroke
            d={`M${w * 0.62} ${h * 0.12} m-24 0 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0`}
            draw={cancel}
            width={3.2}
            color={INK}
            outline="rgba(0,0,0,0)"
          />
          {waves.map((d, i) => (
            <PenStroke key={i} d={d} draw={cancel} width={3.2} color={INK} outline="rgba(0,0,0,0)" />
          ))}
        </g>
      ) : null}
    </svg>
  );
};

export const PostalRoute: React.FC<{ readonly top: number }> = ({ top }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = width / 1080;
  const t = frame / fps;

  const enterFrame = frameAt(ROUTE_ENTER, fps);
  const exitFrame = frameAt(ROUTE_EXIT, fps);
  if (frame < enterFrame || frame > exitFrame + fps) return null;
  const exit = progressOut(frame, exitFrame + Math.round(0.35 * fps), Math.round(0.35 * fps));

  const W = 112;
  const H = 128;
  const gap = 58;
  const total = CHAPTERS.length * W + (CHAPTERS.length - 1) * gap;
  const x0 = (1080 - total) / 2;
  const starts = CHAPTERS.map((c) => out(c.at));
  const end = out(CHAPTERS_END);
  let cur = -1;
  starts.forEach((st, i) => {
    if (t >= st) cur = i;
  });
  const lineIn = progress(frame - enterFrame, { duration: Math.round(0.6 * fps), easing: EASE.inOut });

  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: top * s, height: (H + 60) * s, opacity: exit, translate: `0 ${(1 - exit) * -30 * s}px` }}>
      {/* The route: a dashed postal line behind the stamps. */}
      <svg
        viewBox="0 0 1080 40"
        style={{ position: "absolute", left: 0, top: (H / 2 - 20) * s, width: 1080 * s, height: 40 * s }}
      >
        <path
          d={`M${x0 - 40} 20 L${x0 + total + 40} 20`}
          stroke="rgba(255,246,223,0.55)"
          strokeWidth={4}
          strokeDasharray="10 12"
          strokeLinecap="round"
          opacity={lineIn}
        />
      </svg>
      {CHAPTERS.map((c, i) => {
        const drop = spring({ frame: frame - enterFrame - 3 - i * 4, fps, config: { damping: 13, stiffness: 180, mass: 0.7 } });
        const isCur = i === cur;
        const done = i < cur || t >= end;
        const doneAt = i < CHAPTERS.length - 1 ? starts[i + 1] : end;
        const cancel = done ? progress(frame - Math.round(doneAt * fps), { duration: Math.round(0.45 * fps), easing: EASE.inOut }) : 0;
        const lift = isCur ? spring({ frame: frame - Math.round(starts[i] * fps), fps, config: { damping: 12, stiffness: 160 } }) : 0;
        const upcoming = !isCur && !done;
        return (
          <div
            key={c.short}
            style={{
              position: "absolute",
              left: (x0 + i * (W + gap)) * s,
              top: 0,
              width: W * s,
              opacity: Math.min(1, drop * 1.5) * (upcoming ? 0.62 : 1),
              translate: `0 ${((1 - drop) * -50 - lift * 8) * s}px`,
              rotate: `${(i % 2 === 0 ? -1 : 1) * (3 - lift * 3)}deg`,
              scale: 1 + lift * 0.12,
              filter: upcoming ? "grayscale(0.55)" : undefined,
            }}
          >
            <div style={{ width: W * s, height: H * s, filter: `drop-shadow(0 ${6 * s}px ${10 * s}px rgba(0,0,0,0.45))` }}>
              <PostageStamp w={W} h={H} color={c.color} icon={c.icon} cancel={cancel} frame={frame} seed={c.short} />
            </div>
            <div
              style={{
                marginTop: 6 * s,
                textAlign: "center",
                fontFamily: LYADKHOR.display,
                fontWeight: 800,
                fontSize: 32 * s,
                lineHeight: 1.2,
                color: isCur ? PEN : LYADKHOR.cream,
                textShadow: `0 ${3 * s}px ${8 * s}px rgba(0,0,0,0.6)`,
                whiteSpace: "nowrap",
              }}
            >
              {c.short}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Red rubber-stamp ink box: double border, rough ink. Slams in (big -> landed) at frame 0. */
export const InkStamp: React.FC<{
  readonly text: string;
  readonly frame: number;
  readonly size: number;
  readonly rotate: number;
  readonly color?: string;
  readonly s: number;
}> = ({ text, frame, size, rotate, color = STAMP_RED, s }) => {
  if (frame < 0) return null;
  const hit = progress(frame, { duration: 4, easing: EASE.in });
  const settle = interpolate(frame, [4, 7, 11], [1, 0.97, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        display: "inline-block",
        rotate: `${rotate}deg`,
        scale: interpolate(hit, [0, 1], [1.9, 1]) * settle,
        opacity: interpolate(hit, [0, 0.4, 1], [0, 0.6, 0.95]),
        filter: "url(#bj-ink)",
      }}
    >
      <div
        style={{
          border: `${6 * s}px solid ${color}`,
          borderRadius: 14 * s,
          padding: 6 * s,
        }}
      >
        <div
          style={{
            border: `${2.5 * s}px solid ${color}`,
            borderRadius: 8 * s,
            padding: `${2 * s}px ${26 * s}px 0`,
            fontFamily: LYADKHOR.display,
            fontWeight: 800,
            fontSize: size * s,
            lineHeight: 1.15,
            letterSpacing: size * 0.04 * s,
            color,
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};

/** Round postmark: date in the middle, words around the ring. */
export const Postmark: React.FC<{
  readonly ring: string;
  readonly center: string;
  readonly frame: number;
  readonly size: number;
  readonly color?: string;
  readonly s: number;
  readonly id: string;
}> = ({ ring, center, frame, size, color = STAMP_RED, s, id }) => {
  if (frame < 0) return null;
  const hit = progress(frame, { duration: 4, easing: EASE.in });
  return (
    <div
      style={{
        width: size * s,
        height: size * s,
        scale: interpolate(hit, [0, 1], [1.8, 1]),
        opacity: interpolate(hit, [0, 0.4, 1], [0, 0.6, 0.95]),
        rotate: "-14deg",
        filter: "url(#bj-ink)",
      }}
    >
      <svg viewBox="0 0 200 200" width="100%" height="100%">
        <defs>
          <path id={`pm-${id}`} d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
        </defs>
        <circle cx={100} cy={100} r={94} fill="none" stroke={color} strokeWidth={7} />
        <circle cx={100} cy={100} r={58} fill="none" stroke={color} strokeWidth={4} />
        <text fontFamily={LYADKHOR.display} fontWeight={800} fontSize={26} letterSpacing={3} fill={color}>
          <textPath href={`#pm-${id}`} startOffset="0">
            {ring}
          </textPath>
        </text>
        <text x={100} y={114} textAnchor="middle" fontFamily={LYADKHOR.display} fontWeight={800} fontSize={40} fill={color}>
          {center}
        </text>
      </svg>
    </div>
  );
};

/** The parcel tag that lands under the route when a part of the site starts. */
export const ChapterTag: React.FC<{ readonly top: number }> = ({ top }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = width / 1080;
  const hold = Math.round(2.3 * fps);

  const active = CHAPTERS.map((c, i) => ({ c, i, f: frame - frameAt(c.at, fps) })).find((x) => x.f >= 0 && x.f < hold + 10);
  if (!active) return null;
  const { c, i, f } = active;
  const enter = spring({ frame: f, fps, config: { damping: 14, stiffness: 200, mass: 0.7 } });
  const exit = progressOut(f, hold + 8, 8);
  const tilt = i % 2 === 0 ? -4 : 3;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: top * s, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          padding: `${18 * s}px ${30 * s}px`,
          background: PAPER,
          borderRadius: 10 * s,
          boxShadow: `0 ${12 * s}px ${30 * s}px rgba(0,0,0,0.5)`,
          rotate: `${tilt}deg`,
          opacity: Math.min(1, enter * 2) * exit,
          translate: `0 ${(1 - enter) * -60 * s + (1 - exit) * -20 * s}px`,
        }}
      >
        {/* String hole of a parcel tag. */}
        <div
          style={{
            position: "absolute",
            left: 16 * s,
            top: "50%",
            width: 16 * s,
            height: 16 * s,
            marginTop: -8 * s,
            borderRadius: 999,
            background: "rgba(0,0,0,0.35)",
            border: `${3 * s}px solid #C9B98F`,
          }}
        />
        <div style={{ paddingLeft: 18 * s }}>
          <InkStamp text={c.label} frame={f - 5} size={70} rotate={-2} s={s} />
        </div>
      </div>
    </div>
  );
};
