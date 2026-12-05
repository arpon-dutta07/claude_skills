import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Stage } from "./style";

export const FPS = 30;

/** One script word: the text and its time in the final audio, in seconds. */
export type VoWord = { w: string; s: number; e: number };

export type ReelTimeline = {
  /** First frame of script word i. */
  on: (i: number) => number;
  /** Last frame of script word i. */
  off: (i: number) => number;
  shotStart: number[];
  total: number;
};

/** A new shot arrives just before its first word lands. */
const LEAD = 5;
/** Half of a dissolve: 8 frames in all, about 0.27 s. */
export const FADE = 4;
/** Hold after the last word, so the loop does not clip it. */
const TAIL = 15;

/**
 * Every cue in a reel comes from here. `words` is vo-words.json, one entry per script word,
 * so a word's index never changes when the take changes. `shotWords` lists the script word
 * that opens each shot.
 */
export const reelTimeline = (words: VoWord[], shotWords: number[]): ReelTimeline => {
  const on = (i: number): number => Math.round(words[i].s * FPS);
  const off = (i: number): number => Math.round(words[i].e * FPS);
  return {
    on,
    off,
    shotStart: shotWords.map((w, i) => (i === 0 ? 0 : on(w) - LEAD)),
    total: off(words.length - 1) + TAIL,
  };
};

/** Exported so other kits (block-kit) can provide the same timeline to Say. */
export const TimelineContext = createContext<ReelTimeline | null>(null);

export const useTimeline = (): ReelTimeline => {
  const t = useContext(TimelineContext);
  if (!t) throw new Error("Say and other timed parts must sit inside <Reel>.");
  return t;
};

/** Paper, dissolves and the one VO track. Shots read the absolute frame, not a Sequence's. */
export const Reel: React.FC<{ shots: React.FC[]; timeline: ReelTimeline; audio: string }> = ({
  shots,
  timeline,
  audio,
}) => {
  const f = useCurrentFrame();
  return (
    <TimelineContext.Provider value={timeline}>
      <AbsoluteFill>
        <Stage>
          {shots.map((Shot, i) => {
            const start = timeline.shotStart[i];
            const end = timeline.shotStart[i + 1] ?? timeline.total + FADE;
            if (f < start - FADE || f >= end + FADE) return null;
            const opacity = interpolate(
              f,
              [start - FADE, start + FADE, end - FADE, end + FADE],
              [i === 0 ? 1 : 0, 1, 1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            return (
              <div key={start} style={{ position: "absolute", inset: 0, opacity }}>
                <Shot />
              </div>
            );
          })}
        </Stage>
        <Audio src={staticFile(audio)} />
      </AbsoluteFill>
    </TimelineContext.Provider>
  );
};
