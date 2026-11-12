import { loadFont as loadBaloo } from "@remotion/google-fonts/BalooDa2";
import { loadFont as loadNotoBengali } from "@remotion/google-fonts/NotoSansBengali";
import { fonts } from "../../config/theme";

const baloo = loadBaloo("normal", {
  weights: ["700", "800"],
  subsets: ["bengali", "latin"],
});
// Instagram renders Bengali bios in a Noto-style system font; the preview uses it too.
const notoBengali = loadNotoBengali("normal", {
  weights: ["400", "700"],
  subsets: ["bengali"],
});

/** ল্যাদখোর কোডার: Kolkata taxi yellow, ink, and the red border of a lal-paar saree. */
export const LYADKHOR = {
  yellow: "#FFC72C",
  ink: "#17171B",
  red: "#E63946",
  cream: "#FFF6DF",
  display: baloo.fontFamily,
  ui: `${fonts.sans}, ${notoBengali.fontFamily}, sans-serif`,
  name: "ল্যাদখোর কোডার",
  handle: "@lyadkhor.coder",
} as const;

export const HIGHLIGHT_ICONS = ["kaj", "dam", "tools", "repo", "faq"] as const;
export type HighlightIconName = (typeof HIGHLIGHT_ICONS)[number];

/** Highlight label (typed into Instagram, shown under the circle) for each icon. */
export const HIGHLIGHT_LABELS: Record<HighlightIconName, string> = {
  kaj: "কাজ",
  dam: "দাম",
  tools: "Tools",
  repo: "Repo",
  faq: "FAQ",
};
