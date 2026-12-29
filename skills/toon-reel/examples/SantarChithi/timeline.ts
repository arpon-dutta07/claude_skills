import raw from "./vo-words.json";
import lines from "./lines.json";
import { reelTimeline, type Line, type VoWord } from "../../toon-kit/reel";

/** Script word that opens each shot (S01..S40 in Shots.tsx). */
const SHOT_WORDS = [0, 10, 16, 30, 40, 50, 56, 73, 77, 80, 87, 93, 103, 113, 115, 122, 127, 129, 136, 145, 152, 163, 170, 173, 186, 192, 195, 200, 204, 215, 218, 227, 235, 245, 249, 256, 269, 283, 289, 302];

export const timeline = reelTimeline(raw as VoWord[], SHOT_WORDS);
export const LINES = lines as Line[];
export const TOTAL_FRAMES = timeline.total;
