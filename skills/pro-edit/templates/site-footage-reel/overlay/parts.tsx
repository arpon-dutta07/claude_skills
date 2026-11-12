import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, progress, progressOut } from "../../lib/animation";
import { LYADKHOR } from "../LyadkhorBrand/brand";
import { LineIcon } from "./icons";
import type { CaptionPage, Chapter, HookLine } from "./types";

/**
 * Overlay building blocks shared by both Pujo website reels. Everything is laid
 * out on a 1080x1920 design canvas and scaled by `width / 1080`, so the overlay
 * renders crisp at --scale=2 over the untouched 2160x3840 phone footage.
 *
 * Layout: the purple wall above the laptop (y < ~340) holds the hook and the part
 * labels; the dark keyboard below the screen (y ~1300-1600) holds the captions,
 * clear of Instagram's bottom bar.
 */

export const INK = "#120A18";
export const CREAM = LYADKHOR.cream;
export const YELLOW = LYADKHOR.yellow;
export const FLAME = "#FF8A1E";

/** Captions read cleaner without the full stop (।) and commas; ? and ! stay. */
const captionText = (text: string) => text.replace(/[।,]+$/u, "");

/** Text with a solid outline drawn underneath the fill, so the outline never eats the letters. */
export const Outlined: React.FC<{
  readonly children: React.ReactNode;
  readonly fill: string;
  readonly outline: string;
  readonly outlineWidth: number;
  readonly shadow?: string;
}> = ({ children, fill, outline, outlineWidth, shadow }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        color: outline,
        WebkitTextStroke: `${outlineWidth}px ${outline}`,
        filter: shadow ? `drop-shadow(${shadow})` : undefined,
      }}
    >
      {children}
    </span>
    <span style={{ position: "relative", color: fill }}>{children}</span>
  </span>
);

export const HookTitle: React.FC<{
  readonly lines: readonly HookLine[];
  readonly endSeconds: number;
  /** Frame the first word starts popping in. Negative = already landing on frame 0. */
  readonly firstWordFrame?: number;
}> = ({ lines, endSeconds, firstWordFrame = 2 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = width / 1080;
  const end = Math.round(endSeconds * fps);
  if (frame > end + fps) return null;

  const exit = progressOut(frame, end, Math.round(0.3 * fps));
  // Underline brush stroke under the accent word, drawn after the words land.
  const underline = progress(frame, {
    delay: Math.round(0.45 * fps),
    duration: Math.round(0.5 * fps),
    easing: EASE.inOut,
  });

  let index = 0;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        top: 128 * s,
        opacity: exit,
        translate: `0 ${(1 - exit) * -40 * s}px`,
      }}
    >
      {lines.map((line, li) => (
        <div
          key={li}
          style={{
            display: "flex",
            gap: 22 * s,
            fontFamily: LYADKHOR.display,
            fontWeight: 800,
            fontSize: line.size * s,
            lineHeight: 1.12,
            whiteSpace: "nowrap",
          }}
        >
          {line.words.map((w) => {
            const delay = firstWordFrame + index++ * 3;
            const pop = spring({ frame: frame - delay, fps, config: { damping: 13, stiffness: 190, mass: 0.7 } });
            return (
              <span
                key={w.text}
                style={{
                  position: "relative",
                  display: "inline-block",
                  opacity: Math.min(1, pop * 2),
                  scale: interpolate(pop, [0, 1], [0.55, 1]),
                  translate: `0 ${(1 - pop) * 30 * s}px`,
                }}
              >
                <Outlined
                  fill={w.accent ? YELLOW : "#FFFFFF"}
                  outline={INK}
                  outlineWidth={14 * s}
                  shadow={`0 ${8 * s}px ${18 * s}px rgba(0,0,0,0.55)`}
                >
                  {w.text}
                </Outlined>
                {w.accent ? (
                  <svg
                    viewBox="0 0 300 30"
                    preserveAspectRatio="none"
                    style={{
                      position: "absolute",
                      left: "2%",
                      bottom: -6 * s,
                      width: "96%",
                      height: 22 * s,
                      overflow: "visible",
                    }}
                  >
                    <path
                      d="M4 20 C70 8 160 6 296 14"
                      fill="none"
                      stroke={FLAME}
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray={1}
                      strokeDashoffset={1 - underline}
                      vectorEffect="non-scaling-stroke"
                      style={{ strokeWidth: 9 * s }}
                    />
                  </svg>
                ) : null}
              </span>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const ChapterPill: React.FC<{
  readonly chapter: Chapter;
  readonly durationInFrames: number;
  /** The last label holds to the end instead of fading out. */
  readonly isLast: boolean;
}> = ({ chapter, durationInFrames, isLast }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = width / 1080;
  const cta = chapter.cta ?? false;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 170, mass: 0.8 } });
  const exit = isLast ? 1 : progressOut(frame, durationInFrames, Math.round(0.25 * fps));
  const draw = progress(frame, { delay: Math.round(0.1 * fps), duration: Math.round(0.7 * fps), easing: EASE.inOut });
  // The call to action breathes so the eye goes to it.
  const pulse = cta ? 1 + 0.035 * Math.sin((frame / fps) * Math.PI * 2 * 0.9) * Math.min(1, frame / fps) : 1;

  const fontSize = (cta ? 52 : 56) * s;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: (cta ? 196 : 206) * s }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18 * s,
          padding: `${14 * s}px ${34 * s}px ${14 * s}px ${24 * s}px`,
          borderRadius: 999,
          background: cta ? YELLOW : "rgba(18, 10, 24, 0.66)",
          border: cta ? `${3 * s}px solid ${INK}` : `${2.5 * s}px solid rgba(255, 199, 44, 0.6)`,
          boxShadow: `0 ${10 * s}px ${30 * s}px rgba(0,0,0,0.45)`,
          opacity: Math.min(1, enter * 1.6) * exit,
          scale: interpolate(enter, [0, 1], [0.7, 1]) * pulse,
          translate: `0 ${(1 - enter) * -24 * s + (1 - exit) * -20 * s}px`,
          whiteSpace: "nowrap",
        }}
      >
        <LineIcon
          name={chapter.icon}
          size={(cta ? 62 : 66) * s}
          color={cta ? INK : YELLOW}
          accent={FLAME}
          draw={draw}
          frame={frame}
        />
        <span
          style={{
            fontFamily: LYADKHOR.display,
            fontWeight: 700,
            fontSize,
            lineHeight: 1.25,
            color: cta ? INK : CREAM,
            translate: `0 ${3 * s}px`,
          }}
        >
          {chapter.text}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{
  readonly pages: readonly CaptionPage[];
  /** A word people must type exactly (a comment keyword): drawn as a yellow tag. */
  readonly keyword?: string;
  /** Top of the caption line on the 1080x1920 canvas. */
  readonly top?: number;
}> = ({ pages, keyword, top = 1372 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = width / 1080;
  const t = frame / fps;

  const page = pages.find((p) => t >= p.start && t < p.end);
  if (!page) return null;

  const pageStart = Math.round(page.start * fps);
  const enter = spring({ frame: frame - pageStart, fps, config: { damping: 15, stiffness: 260, mass: 0.6 } });

  // The word being spoken (or the last one spoken, while the page holds).
  let active = -1;
  page.words.forEach((w, i) => {
    if (t >= w.start - 0.03) active = i;
  });

  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: top * s }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: 28 * s,
          rowGap: 4 * s,
          maxWidth: 880 * s,
          fontFamily: LYADKHOR.display,
          fontWeight: 800,
          fontSize: 82 * s,
          lineHeight: 1.18,
          opacity: Math.min(1, enter * 2),
          scale: interpolate(enter, [0, 1], [0.86, 1]),
          translate: `0 ${(1 - enter) * 16 * s}px`,
        }}
      >
        {page.words.map((w, i) => {
          const on = i === active;
          const since = frame - Math.round(w.start * fps);
          const pop = on
            ? interpolate(since, [0, 3, 7], [1, 1.1, 1.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
            : 1;
          const text = captionText(w.text);
          if (keyword && text === keyword) {
            return (
              <span
                key={`${w.start}-${w.text}`}
                style={{
                  display: "inline-block",
                  scale: pop,
                  rotate: "-3deg",
                  fontSize: "0.82em",
                  padding: `${2 * s}px ${14 * s}px 0`,
                  borderRadius: 16 * s,
                  background: YELLOW,
                  border: `${5 * s}px solid ${INK}`,
                  color: INK,
                  boxShadow: `0 ${8 * s}px ${18 * s}px rgba(0,0,0,0.55)`,
                }}
              >
                {text}
              </span>
            );
          }
          return (
            <span key={`${w.start}-${w.text}`} style={{ display: "inline-block", scale: pop }}>
              <Outlined
                fill={on ? YELLOW : "#FFFFFF"}
                outline={INK}
                outlineWidth={15 * s}
                shadow={`0 ${7 * s}px ${16 * s}px rgba(0,0,0,0.6)`}
              >
                {text}
              </Outlined>
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
