# Arpon's Claude Code skills

Video and reel pipelines for [Claude Code](https://claude.com/claude-code), one folder per skill in `skills/`.

| Skill | What it makes | Needs |
| --- | --- | --- |
| [`motion-reel`](skills/motion-reel) | Beat-synced product launch reels, promos, sizzles, social ads, made in code | Node, ffmpeg, Python 3 (numpy, scipy, soundfile, librosa, pillow), Playwright Chromium |
| [`website-promo`](skills/website-promo) | Instagram promo reel of a website you built: the real site, frame by frame, hook on frame 0 | `motion-reel` |
| [`pro-edit`](skills/pro-edit) | Raw footage to a professional edit: transcript, asset plan, HyperFrames build, captions, review, render | HyperFrames skills, Node 22+, ffmpeg |
| [`story-reel`](skills/story-reel) | Script to animated 9:16 voiceover reel: Eleven v4 voice, word timing, paper-puppet animation, MP4 | A Remotion project, ElevenLabs account, Chrome with Claude in Chrome |
| [`block-town`](skills/block-town) | Bangla "এই শহরে / In this town" reels in a 3D clay-block toy style: script first, then after your OK voice, word timing, three.js animation, MP4 | A Remotion project, `story-reel`, `@remotion/three` + `three` + `@react-three/fiber`, ElevenLabs account, Chrome with Claude in Chrome |

> `motion-reel` is the Motion Reel Kit by Lukas ([weekly10x.com](https://www.weekly10x.com)), included here with credit. The other three are mine.

## Install (the easy way)

Open Claude Code and paste this, with the skill names you want:

```
Install the Claude Code skills story-reel and pro-edit from https://github.com/arpon-dutta07/claude_skills .
Clone the repo, copy each folder from skills/<name> into ~/.claude/skills/<name>,
install what each SKILL.md says it needs, and tell me what is still missing.
```

## Install by hand

```bash
git clone https://github.com/arpon-dutta07/claude_skills.git
cp -r claude_skills/skills/story-reel ~/.claude/skills/
```

On Windows PowerShell:

```powershell
git clone https://github.com/arpon-dutta07/claude_skills.git
Copy-Item -Recurse claude_skills\skills\story-reel $HOME\.claude\skills\
```

Restart Claude Code, then type `/story-reel` (or just describe the job and Claude picks the skill).

Dependencies between skills: install `motion-reel` with `website-promo`. `pro-edit` needs the HyperFrames skills:

```bash
npx skills add heygen-com/hyperframes -g -a claude-code
```

`story-reel` copies its puppet kit (`skills/story-reel/kit/`) into your Remotion project on first run.

## Update

```bash
cd claude_skills && git pull
```

Then copy the updated folders into `~/.claude/skills/` again.

## Rules these skills follow

- No music bed unless asked; sound effects only when asked, and recorded ones.
- Your footage stays uncropped, at full resolution.
- No emoji, no watermarks, no API keys in output.
