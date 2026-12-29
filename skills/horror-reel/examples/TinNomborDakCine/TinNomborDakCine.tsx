import React from "react";
import { HorrorReel } from "../../horror-kit/reel";
import { PEOPLE, type Who } from "../../horror-kit/Toon";
import { SHOTS } from "./Shots";
import { LINES, timeline } from "./timeline";

const MA: Who = { ...PEOPLE.ma, skin: "#D3A07C", hairColor: "#2A1A15", c1: "#EDE3D0", c2: "#A3222E" };
const BILU: Who = { name: "বিলু", skin: "#C98F69", hair: "messy", hairColor: "#24160F", outfit: "halfshirt", c1: "#D9A02C", c2: "#B8841F", kid: true, tag: "#D9A02C" };

// The names carry a no-break space: the kit uses the name inside url(#...), where a plain space breaks it.
const CAST: Record<string, Who> = {
  /** Outside the door, bag on her shoulder: the real one. */
  মা: { ...MA, name: "বাইরের\u00A0মা", strap: true, tag: "#3C6FB0" },
  /** In the bed next to Bilu. */
  ছায়া: { ...MA, name: "পাশের\u00A0মা", tag: "#B3121F" },
  /** ছায়া with the mask off. Never named on screen. */
  ভূত: { ...MA, name: "ভূত", skin: "#A3A9B8", hair: "long", hairColor: "#15121A", c1: "#C9C6C4", c2: "#5A141C", tag: "#B3121F" },
  বিলু: BILU,
  /** Bilu some years back, in the memory of দাদু. */
  খোকা: { ...BILU, name: "খোকা", c1: "#5F8F6A", c2: "#4A7355" },
  দাদু: { name: "দাদু", skin: "#A97853", hair: "grey", hairColor: "#D2CEC6", outfit: "halfshirt", c1: "#ECE4D2", c2: "#C8B48A", glasses: true, moustache: true, old: true, tag: "#C98A3A" },
};

const KEYS = ["ঠেকল", "পাশেই", "নিশি", "দুবার", "তিন", "বরফের", "ঠান্ডা", "চুপ", "আসল", "মুখ"];

/** Words that end a caption: the voice stops there, and the next words must not show early. */
const BREAKS = [5, 21, 22, 24, 31, 54, 69, 73, 78, 87, 101, 113, 117, 120, 125, 130, 138, 146, 150, 153];

/** Shots that arrive in a dissolve: into the memory of দাদু, and into that evening. */
const DISSOLVE = [15, 54];

export const TinNomborDakCine: React.FC = () => <HorrorReel shots={SHOTS} tl={timeline} lines={LINES} cast={CAST} keys={KEYS} breaks={BREAKS} cuts={{ dissolve: DISSOLVE }} audio="audio/tin-nombor-dak-toon-vo.mp3" />;
