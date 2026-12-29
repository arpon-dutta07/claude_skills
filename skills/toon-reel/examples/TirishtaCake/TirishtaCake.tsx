import React from "react";
import { ToonReel } from "../../toon-kit/reel";
import { PEOPLE, type Who } from "../../toon-kit/Toon";
import { SHOTS } from "./Shots";
import { LINES, timeline } from "./timeline";

const CAST: Record<string, Who> = {
  পিউ: PEOPLE.bou,
  সৌম্য: PEOPLE.son,
  সিকিউরিটি: PEOPLE.guard,
  c1: { ...PEOPLE.husband, name: "সহকর্মী", c1: "#9C6FB0", c2: "#7E5590", glasses: true, beard: false, moustache: true },
  c2: { name: "সহকর্মী", skin: "#D8A27E", hair: "bun", hairColor: "#2E1E18", outfit: "kurti", c1: "#E39B4C", c2: "#C27A33", c3: "#F3E2B8", female: true, tag: "#C27A33" },
};

const KEYS = ["তিরিশটা", "অর্ডার", "সেক্টর", "ফাইভ", "চারতলা", "ভুল", "কান্নাটা", "এগারোটা", "স্বপ্নকে", "ঝামেলা", "কাস্টমার", "পেমেন্ট", "ডিসকাউন্ট", "পিউ'জ"];

export const TirishtaCake: React.FC = () => <ToonReel shots={SHOTS} tl={timeline} lines={LINES} cast={CAST} keys={KEYS} audio="audio/tirishta-cake-vo.mp3" />;
