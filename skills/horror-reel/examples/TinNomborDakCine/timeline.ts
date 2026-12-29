import raw from "./vo-words.json";
import lines from "./lines.json";
import { reelTimeline, type Line, type VoWord } from "../../horror-kit/reel";

/** Script word that opens each shot (S01.. in Shots.tsx). */
const SHOT_WORDS = [0, 1, 4, 6, 9, 14, 19, 22, 23, 27, 29, 29, 30, 32, 34, 37, 39, 41, 44, 47, 50, 55, 57, 59, 63, 66, 69, 71, 73, 74, 77, 79, 84, 87, 88, 92, 95, 96, 99, 102, 104, 106, 109, 112, 114, 118, 121, 124, 126, 130, 133, 137, 139, 140, 144, 148, 151, 154];
/** Hard cuts land closer to the word than the kit's dissolves do. */
const LATER = 3;
/** Shot 12 opens inside word 29: his head snaps round once the call has been heard. */
const EXTRA: Record<number, number> = { 11: 31 };

const base = reelTimeline(raw as VoWord[], SHOT_WORDS);
export const timeline = { ...base, shotStart: base.shotStart.map((s, i) => (i === 0 ? 0 : s + LATER + (EXTRA[i] ?? 0))) };
export const LINES = lines as Line[];
export const TOTAL_FRAMES = timeline.total;
