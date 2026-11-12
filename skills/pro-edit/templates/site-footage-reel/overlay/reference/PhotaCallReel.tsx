import type React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { EASE, progress, progressOut } from "../../lib/animation";
import { arrowPaths, boil, HAND, INK, InkDefs, PAPER, PEN, PenStroke, ringPath } from "../BijoyaReel/ink";
import { InkStamp } from "../BijoyaReel/postal";
import { LYADKHOR } from "../LyadkhorBrand/brand";
import { Captions, HookTitle, Outlined } from "../PujoSiteReel/parts";
import type { Mark, StopIconName, TagCue } from "./timeline";
import {
  CAPTION_PAGES,
  CAPTION_TOP,
  CHIPS,
  COMMENT_KEYWORD,
  CTA,
  END_STICKER,
  FAR,
  frameAt,
  headAt,
  HOOK_END_SRC,
  HOOK_LINES,
  MARKS,
  NORMAL,
  out,
  ROUTE_DONE,
  ROUTE_ENTER,
  ROUTE_EXIT,
  STOPS,
  TAGS,
  TRACK,
} from "./timeline";

/**
 * Overlay for the দূরের ফোঁটা reel (phone footage of the site on a laptop), built like the বিজয়ার
 * চিঠি reel. The final video is the 2160x3840 source with the cartoons composited into the call
 * tiles (edit/build_plate.py), and this overlay rendered at --scale=2 on top. `withFootage` shows a
 * 1080p proxy underneath, for Studio and stills only.
 *
 * Layout: the wall above the laptop (y < 540) holds the hook, the route, tags and the CTA; pen marks
 * sit on the screen; captions sit on the dark keyboard at y 1486.
 */

export const photaCallReelSchema = z.object({
  withFootage: z.boolean(),
});

const POP = { damping: 13, stiffness: 190, mass: 0.7 };

const Full: React.FC<{ readonly children: React.ReactNode; readonly opacity?: number }> = ({ children, opacity }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity }}>
    {children}
  </svg>
);

/** "কপালে" points at the forehead in the site's own drawing. */
const HookArrow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = frameAt(HOOK_END_SRC, fps);
  if (frame > end) return null;
  const shaft = progress(frame, { delay: Math.round(0.3 * fps), duration: Math.round(0.4 * fps), easing: EASE.inOut });
  const head = progress(frame, { delay: Math.round(0.7 * fps), duration: 4 });
  const { shaft: d, head: h } = arrowPaths(640, 352, 268, 1118, "hook-arrow", boil(frame));
  return (
    <Full opacity={progressOut(frame, end, 6)}>
      <PenStroke d={d} draw={shaft} width={8} />
      <PenStroke d={h} draw={head} width={8} />
    </Full>
  );
};

const Sticker: React.FC<{ readonly src: string; readonly left: number; readonly top: number; readonly width: number; readonly rot?: number; readonly pop: number; readonly opacity?: number }> = ({ src, left, top, width, rot = 0, pop, opacity = 1 }) => (
  <Img
    src={staticFile(`board/phota/${src}`)}
    style={{
      position: "absolute",
      left,
      top,
      width,
      rotate: `${rot + (1 - pop) * -8}deg`,
      scale: interpolate(pop, [0, 1], [0.6, 1]),
      opacity: Math.min(1, pop * 2) * opacity,
      filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.55))",
    }}
  />
);

/** A head-and-shoulders window on a sticker, for the mini call tiles. */
const MiniTile: React.FC<{ readonly src: string; readonly left: number; readonly imgWidth: number; readonly dx: number; readonly dy: number; readonly children?: React.ReactNode }> = ({ src, left, imgWidth, dx, dy, children }) => (
  <div style={{ position: "absolute", left, top: 76, width: 418, height: 270, borderRadius: 20, overflow: "hidden", background: "#2B303C" }}>
    <Img src={staticFile(`board/phota/${src}`)} style={{ position: "absolute", left: dx, top: dy, width: imgWidth }} />
    {children}
  </div>
);

/** An ordinary video call on the wall: the chandan stays on the glass, nowhere near his forehead. */
const NormalCall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = frameAt(NORMAL.enter, fps);
  const end = frameAt(NORMAL.exit, fps);
  if (frame < at || frame > end) return null;
  const enter = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
  const fade = progressOut(frame, end, 5);
  const smearAt = frameAt(NORMAL.smear, fps);
  const smear = progress(frame - smearAt, { duration: Math.round(0.3 * fps), easing: EASE.out });
  const drip = progress(frame - smearAt, { delay: Math.round(0.28 * fps), duration: Math.round(0.8 * fps), easing: EASE.inOut });
  const hit = frame - frameAt(NORMAL.stamp, fps);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        width: 900,
        top: 150,
        height: 368,
        background: "rgba(14,12,20,0.94)",
        border: "2px solid rgba(255,246,223,0.16)",
        borderRadius: 28,
        boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
        opacity: Math.min(1, enter * 2) * fade,
        translate: `0 ${(1 - enter) * -70}px`,
      }}
    >
      <div style={{ position: "absolute", left: 30, top: 16, fontFamily: LYADKHOR.display, fontWeight: 700, fontSize: 38, color: LYADKHOR.cream }}>normal video call</div>
      <MiniTile src="bhai.webp" left={24} imgWidth={236} dx={40} dy={8}>
        <svg viewBox="0 0 418 270" style={{ position: "absolute", inset: 0 }}>
          <g style={{ transformBox: "fill-box", transformOrigin: "center" }} transform={`translate(336 110) scale(${smear}) translate(-336 -110)`}>
            <path d="M318 96 C330 84 352 88 358 102 C364 116 346 132 330 126 C314 122 308 106 318 96 Z" fill="#F4E9D2" />
          </g>
          {drip > 0 ? <path d="M336 128 C338 150 334 170 338 186" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drip} stroke="#F4E9D2" strokeWidth={7} strokeLinecap="round" fill="none" /> : null}
        </svg>
      </MiniTile>
      <MiniTile src="didi.webp" left={458} imgWidth={250} dx={84} dy={8} />
      {/* Hangs off the card's bottom edge, clear of her chin. */}
      {hit >= 0 ? <PaperTag text="পড়েছে?" tilt={-5} size={72} top={326} f={hit + 5} /> : null}
    </div>
  );
};

/** The brother and the sister at the two ends of the wall. */
const FarApart: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = frameAt(FAR.bhai, fps);
  const end = frameAt(FAR.exit, fps);
  if (frame < start || frame > end) return null;
  const fade = progressOut(frame, end, 6);
  const pop = (src: number) => spring({ frame: frame - frameAt(src, fps), fps, config: POP });
  const line = progress(frame - frameAt(FAR.line, fps), { duration: Math.round(0.7 * fps), easing: EASE.inOut });
  const hit = frame - frameAt(FAR.stamp, fps);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade }}>
      <Full>
        <path d="M300 340 C440 300 640 380 790 330" stroke={PEN} strokeWidth={7} strokeDasharray="4 22" strokeLinecap="round" fill="none" opacity={line > 0 ? 1 : 0} style={{ clipPath: `inset(0 ${(1 - line) * 100}% 0 0)` }} />
      </Full>
      {frame >= frameAt(FAR.bhai, fps) ? <Sticker src="bhai.webp" left={90} top={130} width={230} rot={-4} pop={pop(FAR.bhai)} /> : null}
      {frame >= frameAt(FAR.didi, fps) ? <Sticker src="didi.webp" left={760} top={130} width={240} rot={4} pop={pop(FAR.didi)} /> : null}
      {frame >= frameAt(FAR.noteBhai, fps) ? <Note x={205} y={490} text="বাড়ি থেকে দূরে" size={46} pop={pop(FAR.noteBhai)} /> : null}
      {frame >= frameAt(FAR.noteDidi, fps) ? <Note x={880} y={490} text="অন্য শহরে" size={46} rot={3} pop={pop(FAR.noteDidi)} /> : null}
      {hit >= 0 ? <PaperTag text="সম্ভব হয়ে ওঠে না" tilt={-4} size={50} top={222} f={hit + 5} /> : null}
    </div>
  );
};

const Note: React.FC<{ readonly x: number; readonly y: number; readonly text: string; readonly size: number; readonly rot?: number; readonly pop: number }> = ({ x, y, text, size, rot = -4, pop }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% 0",
      rotate: `${interpolate(pop, [0, 1], [rot - 6, rot])}deg`,
      scale: interpolate(pop, [0, 1], [0.6, 1]),
      opacity: Math.min(1, pop * 2),
      fontFamily: HAND,
      fontSize: size,
      lineHeight: 1.15,
      whiteSpace: "nowrap",
    }}
  >
    <Outlined fill={PEN} outline={INK} outlineWidth={11} shadow="0 6px 12px rgba(0,0,0,0.6)">
      {text}
    </Outlined>
  </div>
);

const MarkView: React.FC<{ readonly m: Mark; readonly seed: string }> = ({ m, seed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = frameAt(m.from, fps);
  const end = frameAt(m.to, fps);
  const f = frame - start;
  const b = boil(frame);
  const ring = progress(f, { delay: 1, duration: Math.round(0.4 * fps), easing: EASE.inOut });
  const pop = spring({ frame: f, fps, config: { damping: 13, stiffness: 200, mass: 0.6 } });
  const shaft = progress(f, { delay: 4, duration: Math.round(0.3 * fps), easing: EASE.inOut });
  const head = progress(f, { delay: 4 + Math.round(0.3 * fps), duration: 4 });
  const { ring: r, note } = m;
  const arrow = note?.arrow ? arrowPaths(note.arrow[0], note.arrow[1], note.arrow[2], note.arrow[3], seed, b) : null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: progressOut(frame, end, 6) }}>
      <Full>
        {r ? <PenStroke d={ringPath(r.x, r.y, r.rx, r.ry, seed, b)} draw={ring} width={7} /> : null}
        {arrow ? (
          <>
            <PenStroke d={arrow.shaft} draw={shaft} width={7} />
            <PenStroke d={arrow.head} draw={head} width={7} />
          </>
        ) : null}
      </Full>
      {note ? <Note x={note.x} y={note.y} text={note.text} size={note.size} pop={pop} /> : null}
    </div>
  );
};

const Marks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {MARKS.map((m, i) => (frame >= frameAt(m.from, fps) && frame <= frameAt(m.to, fps) ? <MarkView key={m.from} m={m} seed={`mark-${i}`} /> : null))}
    </>
  );
};

/** Parcel tag: paper with a string hole and a red rubber stamp on it. `f` counts from the tag's start. */
const PaperTag: React.FC<{ readonly text: string; readonly tilt: number; readonly size: number; readonly top: number; readonly f: number; readonly fade?: number }> = ({ text, tilt, size, top, f, fade = 1 }) => {
  const { fps } = useVideoConfig();
  const enter = spring({ frame: f, fps, config: { damping: 14, stiffness: 200, mass: 0.7 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          padding: "16px 28px",
          background: PAPER,
          borderRadius: 10,
          boxShadow: "0 12px 30px rgba(0,0,0,0.5)",
          rotate: `${tilt}deg`,
          opacity: Math.min(1, enter * 2) * fade,
          translate: `0 ${(1 - enter) * -60 + (1 - fade) * -20}px`,
        }}
      >
        <div style={{ position: "absolute", left: 16, top: "50%", width: 16, height: 16, marginTop: -8, borderRadius: 999, background: "rgba(0,0,0,0.35)", border: "3px solid #C9B98F" }} />
        <div style={{ paddingLeft: 18 }}>
          <InkStamp text={text} frame={f - 5} size={size} rotate={-2} s={1} />
        </div>
      </div>
    </div>
  );
};

const Tag: React.FC<{ readonly cue: TagCue }> = ({ cue }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = frameAt(cue.to, fps);
  return <PaperTag text={cue.text} tilt={cue.tilt} size={cue.size ?? 62} top={340} f={frame - frameAt(cue.from, fps)} fade={progressOut(frame, end, 8)} />;
};

const Tags: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <>{TAGS.map((c) => (frame >= frameAt(c.from, fps) && frame <= frameAt(c.to, fps) ? <Tag key={c.from} cue={c} /> : null))}</>;
};

const StopIcon: React.FC<{ readonly name: StopIconName }> = ({ name }) => {
  const sp = { fill: "none", stroke: PAPER, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "link":
      return (
        <>
          <path {...sp} d="M44 56 L30 70 C20 80 34 94 44 84 L58 70" />
          <path {...sp} d="M56 44 L70 30 C80 20 94 34 84 44 L70 58" />
          <path {...sp} d="M40 60 L60 40" />
        </>
      );
    case "chandan":
      return (
        <>
          <path {...sp} d="M16 48 L84 48 C82 70 68 82 50 82 C32 82 18 70 16 48 Z" />
          <path {...sp} d="M30 48 C34 36 44 40 50 34 C56 40 66 36 70 48" />
        </>
      );
    case "grass":
      return (
        <>
          <path {...sp} d="M50 88 C48 62 42 42 26 24" />
          <path {...sp} d="M50 88 C50 60 52 38 54 14" />
          <path {...sp} d="M50 88 C54 64 62 46 80 30" />
          <path {...sp} d="M36 88 L66 88" />
        </>
      );
    case "diya":
      return (
        <>
          <path {...sp} d="M18 60 L68 60 L82 50 C78 68 64 78 48 78 C32 78 20 70 18 60 Z" />
          <path d="M78 18 C86 28 87 36 78 45 C69 36 70 28 78 18 Z" fill={PAPER} />
        </>
      );
    case "sweet":
      return (
        <>
          <circle {...sp} cx={50} cy={54} r={32} />
          <path {...sp} d="M34 46 C38 38 44 34 52 34" />
        </>
      );
    case "card":
    default:
      return (
        <>
          <rect {...sp} x={22} y={14} width={56} height={72} rx={4} />
          <rect {...sp} x={32} y={24} width={36} height={36} rx={2} />
          <path {...sp} d="M36 74 L64 74" />
        </>
      );
  }
};

const Stamp: React.FC<{ readonly w: number; readonly h: number; readonly color: string; readonly icon: StopIconName; readonly tick: number; readonly seed: string }> = ({ w, h, color, icon, tick, seed }) => {
  const holes: React.ReactNode[] = [];
  const r = 4.2;
  const step = 11;
  for (let x = step / 2; x < w; x += step) holes.push(<circle key={`t${x}`} cx={x} cy={0} r={r} />, <circle key={`b${x}`} cx={x} cy={h} r={r} />);
  for (let y = step / 2; y < h; y += step) holes.push(<circle key={`l${y}`} cx={0} cy={y} r={r} />, <circle key={`r${y}`} cx={w} cy={y} r={r} />);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" style={{ overflow: "visible" }}>
      <defs>
        <mask id={`perf-${seed}`}>
          <rect x={0} y={0} width={w} height={h} fill="white" />
          <g fill="black">{holes}</g>
        </mask>
      </defs>
      <g mask={`url(#perf-${seed})`}>
        <rect x={0} y={0} width={w} height={h} fill={PAPER} />
        <rect x={9} y={9} width={w - 18} height={h - 18} fill={color} />
      </g>
      <g transform={`translate(${w / 2 - 30} ${h / 2 - 32}) scale(0.6)`}>
        <StopIcon name={icon} />
      </g>
      {tick > 0 ? (
        <path
          d={`M${w * 0.22} ${h * 0.56} L${w * 0.44} ${h * 0.76} L${w * 0.84} ${h * 0.24}`}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - tick}
          fill="none"
          stroke={INK}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
};

/** The six things the site does, as stamps along a dotted route, like the Bijoya reel's route. */
const Route: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enterFrame = frameAt(ROUTE_ENTER, fps);
  const exitFrame = frameAt(ROUTE_EXIT, fps);
  if (frame < enterFrame || frame > exitFrame + fps) return null;
  const exit = progressOut(frame, exitFrame + Math.round(0.35 * fps), Math.round(0.35 * fps));
  const W = 100;
  const H = 116;
  const gap = 42;
  const total = STOPS.length * W + (STOPS.length - 1) * gap;
  const x0 = (1080 - total) / 2;
  const starts = STOPS.map((c) => frameAt(c.at, fps));
  const doneFrame = frameAt(ROUTE_DONE, fps);
  let cur = -1;
  starts.forEach((st, i) => {
    if (frame >= st) cur = i;
  });
  if (frame >= doneFrame) cur = STOPS.length;
  const line = progress(frame - enterFrame, { duration: Math.round(0.6 * fps), easing: EASE.inOut });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 128, height: H + 60, opacity: exit, translate: `0 ${(1 - exit) * -30}px` }}>
      <svg viewBox="0 0 1080 40" style={{ position: "absolute", left: 0, top: H / 2 - 20, width: 1080, height: 40 }}>
        <path d={`M${x0 - 30} 20 L${x0 + total + 30} 20`} stroke="rgba(255,246,223,0.55)" strokeWidth={4} strokeDasharray="10 12" strokeLinecap="round" opacity={line} />
      </svg>
      {STOPS.map((c, i) => {
        const drop = spring({ frame: frame - enterFrame - 3 - i * 4, fps, config: POP });
        const isCur = i === cur;
        const done = i < cur;
        const upcoming = i > cur;
        const doneAt = i + 1 < starts.length ? starts[i + 1] : doneFrame;
        const tick = done ? progress(frame - doneAt, { duration: Math.round(0.4 * fps), easing: EASE.inOut }) : 0;
        const lift = isCur ? spring({ frame: frame - starts[i], fps, config: { damping: 12, stiffness: 160 } }) : 0;
        return (
          <div
            key={c.label}
            style={{
              position: "absolute",
              left: x0 + i * (W + gap),
              top: 0,
              width: W,
              opacity: Math.min(1, drop * 1.5) * (upcoming ? 0.62 : 1),
              translate: `0 ${(1 - drop) * -50 - lift * 8}px`,
              rotate: `${(i % 2 === 0 ? -1 : 1) * (3 - lift * 3)}deg`,
              scale: 1 + lift * 0.12,
              filter: upcoming ? "grayscale(0.55)" : undefined,
            }}
          >
            <div style={{ width: W, height: H, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.45))" }}>
              <Stamp w={W} h={H} color={c.color} icon={c.icon} tick={tick} seed={c.label} />
            </div>
            <div
              style={{
                marginTop: 6,
                textAlign: "center",
                fontFamily: LYADKHOR.display,
                fontWeight: 800,
                fontSize: 30,
                lineHeight: 1.2,
                color: isCur ? PEN : LYADKHOR.cream,
                textShadow: "0 3px 8px rgba(0,0,0,0.6)",
                whiteSpace: "nowrap",
              }}
            >
              {c.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Yellow tracking corners that stay on his head while it moves, and the note about the dot. */
const FaceTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = frameAt(TRACK.enter, fps);
  const end = frameAt(TRACK.exit, fps);
  if (frame < at || frame > end) return null;
  const head = headAt(frame / fps);
  const enter = spring({ frame: frame - at, fps, config: POP });
  const x = head.x - 122;
  const y = head.y - 175;
  const w = 400;
  const h = 420;
  const c = 54;
  const d = `M0 ${c} L0 0 L${c} 0 M${w - c} 0 L${w} 0 L${w} ${c} M${w} ${h - c} L${w} ${h} L${w - c} ${h} M${c} ${h} L0 ${h} L0 ${h - c}`;
  const noteAt = frameAt(TRACK.note, fps);
  const noteEnd = frameAt(TRACK.noteOut, fps);
  const f = frame - noteAt;
  const showNote = frame >= noteAt && frame <= noteEnd;
  const arrow = showNote ? arrowPaths(640, 520, head.x + 12, head.y - 44, "stay", boil(frame)) : null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: progressOut(frame, end, 6) }}>
      <Full>
        <g transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${-head.deg}) scale(${interpolate(enter, [0, 1], [1.25, 1])}) translate(${-w / 2} ${-h / 2})`} opacity={Math.min(1, enter * 2)}>
          <path d={d} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.8} />
          <path d={d} fill="none" stroke={PEN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Full>
      {arrow ? (
        <div style={{ position: "absolute", inset: 0, opacity: progressOut(frame, noteEnd, 6) }}>
          <Full>
            <PenStroke d={arrow.shaft} draw={progress(f, { delay: 4, duration: Math.round(0.3 * fps), easing: EASE.inOut })} width={7} />
            <PenStroke d={arrow.head} draw={progress(f, { delay: 4 + Math.round(0.3 * fps), duration: 4 })} width={7} />
          </Full>
          <Note x={690} y={430} text="কপাল ছেড়ে কোথাও যাবে না" size={56} pop={spring({ frame: f, fps, config: POP })} />
        </div>
      ) : null}
    </div>
  );
};

const Chips: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = frameAt(CHIPS.exit, fps);
  if (frame > end) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: progressOut(frame, end, 8) }}>
      {CHIPS.items.map((c) => {
        const at = frameAt(c.at, fps);
        if (frame < at) return null;
        const pop = spring({ frame: frame - at, fps, config: POP });
        return (
          <div
            key={c.text}
            style={{
              position: "absolute",
              left: c.left,
              top: c.top,
              rotate: `${c.rot}deg`,
              scale: interpolate(pop, [0, 1], [0.6, 1]),
              opacity: Math.min(1, pop * 2),
              padding: "8px 26px",
              borderRadius: 999,
              background: "rgba(18,10,24,0.85)",
              border: "3px solid rgba(255,199,44,0.8)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
              fontFamily: LYADKHOR.display,
              fontWeight: 800,
              fontSize: 46,
              lineHeight: 1.2,
              color: LYADKHOR.cream,
              whiteSpace: "nowrap",
            }}
          >
            {c.text}
          </div>
        );
      })}
    </div>
  );
};

/** "Comment করো VIDEO" and the follow reminder. */
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = frameAt(CTA.enter, fps);
  const end = frameAt(CTA.exit, fps);
  if (frame < at || frame > end) return null;
  const enter = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 180, mass: 0.7 } });
  const note = spring({ frame: frame - at - Math.round(0.5 * fps), fps, config: { damping: 12, stiffness: 180, mass: 0.7 } });
  const pulse = 1 + 0.03 * Math.sin(((frame - at) / fps) * Math.PI * 2 * 0.9) * Math.min(1, (frame - at) / fps);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 322, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: progressOut(frame, end, 6) }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "10px 18px 10px 30px",
          borderRadius: 999,
          background: PEN,
          border: `3px solid ${INK}`,
          boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
          opacity: Math.min(1, enter * 1.6),
          scale: interpolate(enter, [0, 1], [0.6, 1]) * pulse,
          fontFamily: LYADKHOR.display,
          fontWeight: 800,
          fontSize: 50,
          lineHeight: 1.2,
          color: INK,
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ translate: "0 3px" }}>Comment করো</span>
        <span style={{ padding: "4px 16px 0", borderRadius: 14, background: INK, color: PEN, rotate: "-3deg", letterSpacing: 2 }}>{COMMENT_KEYWORD}</span>
      </div>
      <div
        style={{
          padding: "8px 26px",
          borderRadius: 999,
          background: "rgba(18,10,24,0.8)",
          border: "2.5px solid rgba(255,199,44,0.75)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          opacity: Math.min(1, note * 1.6),
          scale: interpolate(note, [0, 1], [0.6, 1]),
          fontFamily: LYADKHOR.display,
          fontWeight: 700,
          fontSize: 38,
          lineHeight: 1.25,
          color: LYADKHOR.cream,
          whiteSpace: "nowrap",
        }}
      >
        Follow না করলে link DM-এ যাবে না
      </div>
    </div>
  );
};

const EndSticker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = frameAt(END_STICKER, fps);
  if (frame < at) return null;
  return <Sticker src="together-phone.webp" left={250} top={110} width={580} pop={spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 150, mass: 0.8 } })} />;
};

export const PhotaCallReel: React.FC<z.infer<typeof photaCallReelSchema>> = ({ withFootage }) => {
  const { width } = useVideoConfig();
  const s = width / 1080;
  return (
    <AbsoluteFill>
      {withFootage ? <OffthreadVideo src={staticFile("footage/phota-proxy.mp4")} muted /> : null}
      <InkDefs />
      {/* The first words are already landing on frame 0: no empty first frame. */}
      <HookTitle lines={HOOK_LINES} endSeconds={out(HOOK_END_SRC)} firstWordFrame={-6} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, scale: s, transformOrigin: "0 0" }}>
        <HookArrow />
        <NormalCall />
        <FarApart />
        <Route />
        <Marks />
        <Tags />
        <FaceTrack />
        <Chips />
        <Cta />
        <EndSticker />
      </div>
      <Captions pages={CAPTION_PAGES} keyword={COMMENT_KEYWORD} top={CAPTION_TOP} />
    </AbsoluteFill>
  );
};
