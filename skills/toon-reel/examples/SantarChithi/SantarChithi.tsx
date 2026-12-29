import React from "react";
import { ToonReel } from "../../toon-kit/reel";
import type { Who } from "../../toon-kit/Toon";
import { SHOTS } from "./Shots";
import { LINES, timeline } from "./timeline";

const CAST: Record<string, Who> = {
  সমীর: { name: "সমীর", skin: "#C99068", hair: "grey", hairColor: "#2A1C15", outfit: "shirt", c1: "#7E9A72", c2: "#627E58", moustache: true, tag: "#2F7FC1" },
  রিনা: { name: "রিনা", skin: "#D3A07E", hair: "bun", hairColor: "#2E1C16", outfit: "kurti", c1: "#8A6BB8", c2: "#6E529A", c3: "#E9B94A", female: true, married: true, mature: true, tag: "#B2346B" },
  টুকাই: { name: "টুকাই", skin: "#D9A47E", hair: "messy", hairColor: "#2A1912", outfit: "halfshirt", c1: "#E5A93C", c2: "#C98A22", kid: true, tag: "#E08A1E" },
};

const KEYS = ["সান্তা", "দশ", "ঘুষ", "শাল", "কাঁপে", "কাঁপো", "কম্বল", "মিথ্যে", "বুঝেছে", "অ্যালার্ম", "দেখে", "শীতের", "চাদর", "টুপি"];

export const SantarChithi: React.FC = () => <ToonReel shots={SHOTS} tl={timeline} lines={LINES} cast={CAST} keys={KEYS} audio="audio/santar-chithi-vo.mp3" />;
