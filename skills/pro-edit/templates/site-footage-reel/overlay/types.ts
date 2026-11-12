/** Shared data shapes for the Pujo website reels (part 1 and part 2). Times are in seconds. */

export type CaptionWord = { text: string; start: number; end: number };
export type CaptionPage = { start: number; end: number; words: CaptionWord[] };

export type IconName =
  | "diya"
  | "eye"
  | "dhak"
  | "alpona"
  | "lotus"
  | "comment"
  | "heart"
  | "dhunuchi"
  | "sindoor"
  | "bisorjon"
  | "follow";

export type Chapter = {
  readonly from: number;
  readonly to: number;
  readonly text: string;
  readonly icon: IconName;
  /** The closing call to action gets the filled yellow pill. */
  readonly cta?: boolean;
};

export type HookWord = {
  readonly text: string;
  /** Yellow word with the hand-drawn underline. */
  readonly accent?: boolean;
};

export type HookLine = { readonly words: readonly HookWord[]; readonly size: number };
