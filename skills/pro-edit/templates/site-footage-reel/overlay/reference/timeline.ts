import type { CaptionPage, HookLine } from "../PujoSiteReel/types";
import pages from "./captions.json";
import edl from "./edl.json";
import track from "./track.json";

/**
 * দূরের ফোঁটা reel (videos/reel-20261105-phota-call). Every cue below is in SOURCE seconds of the
 * voice (the times in the transcript) and moved onto the reel with `out()`, because the reel drops
 * the silences in edl.json. The picture has its own cut list (picture.json, edit/picture.py): the
 * voice never moves, and the footage under it was chosen so the site acts on the word.
 */

const snap = (t: number) => Math.round(t * 60) / 60;

export const KEEP: readonly (readonly [number, number])[] = edl.keep.map(
  ([a, b]) => [snap(a), snap(b)] as const,
);

export const REEL_SECONDS = KEEP.reduce((sum, [a, b]) => sum + (b - a), 0);

/** Source seconds -> reel seconds. A time inside a cut lands where the next kept part starts. */
export const out = (src: number): number => {
  let acc = 0;
  for (const [a, b] of KEEP) {
    if (src < a) return acc;
    if (src <= b) return acc + (src - a);
    acc += b - a;
  }
  return acc;
};

/** Source seconds -> reel frame. */
export const frameAt = (src: number, fps: number) => Math.round(out(src) * fps);

export const CAPTION_PAGES = pages as CaptionPage[];

/** The comment keyword: the DM automation only answers the English spelling. */
export const COMMENT_KEYWORD = "VIDEO";

/** Captions sit on the dark keyboard, under the screen. */
export const CAPTION_TOP = 1486;

/** Over "অনেক তো হলো normal video call করে ভাইফোঁটা দেওয়া। কিন্তু একটা কথা বলো তো". */
export const HOOK_END_SRC = 4.8;

export const HOOK_LINES: readonly HookLine[] = [
  { words: [{ text: "Video" }, { text: "call-এর" }, { text: "ফোঁটা" }], size: 88 },
  { words: [{ text: "এবার" }, { text: "সত্যিই" }, { text: "কপালে", accent: true }], size: 100 },
];

/** "ভাইটার কপালে ফোঁটাটা কি সত্যিই কখনো গিয়ে পড়েছে?" */
export const NORMAL = { enter: 5.42, smear: 7.1, stamp: 8.98, exit: 9.42 } as const;

/** "বাড়ি থেকে দূরে থাকা ভাই হোক কিংবা অন্য শহরে থাকা দিদি ... সম্ভব হয়ে ওঠে না, না?" */
export const FAR = { bhai: 10.08, noteBhai: 10.5, didi: 11.72, noteDidi: 12.1, line: 13.8, stamp: 16.44, exit: 17.5 } as const;

export type Mark = {
  readonly from: number;
  readonly to: number;
  readonly ring?: { readonly x: number; readonly y: number; readonly rx: number; readonly ry: number };
  readonly note?: {
    readonly text: string;
    readonly x: number;
    readonly y: number;
    readonly size: number;
    /** Hand-drawn arrow [x0, y0, x1, y1]. */
    readonly arrow?: readonly [number, number, number, number];
  };
};

/** Pen marks. Targets are 1080x1920 pixels measured on the footage at that moment. */
export const MARKS: readonly Mark[] = [
  // "সত্যিকারের মতো ভাইফোঁটা দেওয়া যায়"
  { from: 20.2, to: 23.4, ring: { x: 292, y: 848, rx: 222, ry: 62 }, note: { text: "সত্যিকারের মতো", x: 500, y: 410, size: 76, arrow: [420, 500, 330, 770] } },
  // "একটা নতুন website।"
  { from: 25.9, to: 27.0, ring: { x: 152, y: 672, rx: 80, ry: 34 }, note: { text: "নতুন website", x: 330, y: 400, size: 70, arrow: [250, 480, 170, 628] } },
  // "তোমার আর তোমার ভাইয়ের নাম"
  { from: 28.86, to: 30.45, ring: { x: 890, y: 1160, rx: 186, ry: 92 } },
  // the Create link press
  { from: 30.46, to: 31.95, ring: { x: 900, y: 1279, rx: 178, ry: 44 } },
  // "WhatsApp-এ ভাইকে link-টা পাঠিয়ে দাও"
  { from: 33.64, to: 35.9, ring: { x: 884, y: 994, rx: 176, ry: 40 } },
  // "share করতে পারবে"
  { from: 79.34, to: 80.7, ring: { x: 672, y: 1200, rx: 66, ry: 34 } },
];

export type TagCue = { readonly from: number; readonly to: number; readonly text: string; readonly tilt: number; readonly size?: number };

/** The paper tag under the route. */
export const TAGS: readonly TagCue[] = [
  { from: 30.16, to: 32.1, text: "নাম দিয়ে link", tilt: -3 },
  { from: 33.64, to: 35.85, text: "WhatsApp-এ পাঠিয়ে দাও", tilt: 3, size: 54 },
  { from: 41.64, to: 43.85, text: "virtual ভাইফোঁটা", tilt: -3 },
  { from: 48.48, to: 50.05, text: "চন্দনের ফোঁটা", tilt: 3 },
  { from: 52.16, to: 54.42, text: "দুব্বো ঘাস", tilt: -3 },
  { from: 55.48, to: 57.05, text: "প্রদীপ", tilt: 3 },
  { from: 59.5, to: 61.7, text: "মিষ্টি", tilt: -3 },
  { from: 67.6, to: 69.85, text: "face tracking", tilt: 3 },
  { from: 72.68, to: 73.54, text: "So no tension", tilt: -4, size: 70 },
  { from: 76.0, to: 77.6, text: "ভাইফোঁটা card ready", tilt: -3, size: 56 },
  { from: 85.66, to: 87.9, text: "এই video-টা share করে দাও", tilt: -3, size: 48 },
];

export type StopIconName = "link" | "chandan" | "grass" | "diya" | "sweet" | "card";

/** The route of six stamps; each lifts when its part starts. Source seconds. */
export const ROUTE_ENTER = 24.1;
/** Leaves together with the CTA, so the end sticker never lands on the stamps. */
export const ROUTE_EXIT = 92.66;
export const ROUTE_DONE = 85.04;
export const STOPS: readonly { readonly at: number; readonly label: string; readonly color: string; readonly icon: StopIconName }[] = [
  { at: 27.38, label: "Link", color: "#3C8A5B", icon: "link" },
  { at: 48.06, label: "চন্দন", color: "#C98A2B", icon: "chandan" },
  { at: 51.52, label: "দুব্বো", color: "#5E8A3A", icon: "grass" },
  { at: 55.48, label: "প্রদীপ", color: "#D2622A", icon: "diya" },
  { at: 58.48, label: "মিষ্টি", color: "#B5476B", icon: "sweet" },
  { at: 75.64, label: "Card", color: "#C23B2E", icon: "card" },
];

/** "ভাই মাথা নাড়ালেও ফোঁটাটা কিন্তু কপাল ছেড়ে কোথাও যাবে না।" */
export const TRACK = { enter: 67.6, note: 70.8, noteOut: 72.5, exit: 73.5 } as const;

/** Forehead on screen, 1080x1920 pixels, and head tilt in degrees. Written by edit/picture.py from pose.py. */
export const headAt = (reelSeconds: number): { readonly x: number; readonly y: number; readonly deg: number } => {
  const i = Math.round((reelSeconds - track.from) * track.fps);
  const p = i >= 0 && i < track.pts.length ? track.pts[i] : track.rest;
  return { x: p[0], y: p[1], deg: p[2] };
};

/** "Instagram, Facebook, WhatsApp-এ share করতে পারবে।" */
export const CHIPS = {
  items: [
    { text: "Instagram", at: 77.74, left: 70, top: 352, rot: -3 },
    { text: "Facebook", at: 78.34, left: 385, top: 392, rot: 2 },
    { text: "WhatsApp", at: 78.82, left: 680, top: 348, rot: -2 },
  ],
  exit: 81.0,
} as const;

/** "আর comment-এ VIDEO লিখে দাও।" */
export const CTA = { enter: 88.24, exit: 93.0 } as const;

/** "এবার দূরে থেকেও ভাইফোঁটাটা একটু কাছের হোক।" */
export const END_STICKER = 93.12;
