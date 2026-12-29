import raw from "./vo-words.json";
import lines from "./lines.json";
import { reelTimeline, type Line, type VoWord } from "../../toon-kit/reel";

/** Script word that opens each shot (S01..S44 in Shots.tsx). */
const SHOT_WORDS = [0, 6, 13, 18, 26, 37, 43, 49, 51, 60, 68, 76, 82, 88, 98, 102, 110, 119, 121, 127, 129, 139, 145, 152, 155, 162, 164, 167, 171, 178, 186, 193, 200, 204, 211, 222, 233, 238, 246, 254, 261, 271, 276, 284];

export const timeline = reelTimeline(raw as VoWord[], SHOT_WORDS);
export const LINES = lines as Line[];
export const TOTAL_FRAMES = timeline.total;
