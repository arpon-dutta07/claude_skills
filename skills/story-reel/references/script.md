# Script

Read this when Claude writes the script, or when a user's script states facts about real people or events.

## Writing one

1. **Research first.** Search for what Bangla audiences are listening to and for real, recent, close-to-home events. Use `standard` web search, sent in one turn. Prefer a case with named places, dates and numbers, reported by more than one outlet. Note a fallback case.
2. **Pick one true story with one turn in it.** One person, one mistake or choice, one thing the viewer can do tonight. If the story has two ideas, it is two reels.
3. **Shape, 60 to 90 s, about 190 words at this voice's 130 wpm:**
   - Hook: the thing the viewer already believes, said out loud. It is readable on frame 0.
   - Stake: why it could be their own family.
   - Story: dated, specific, in order. One new fact per line.
   - Turn: the moment the person does something unexpected. Give it a silent beat.
   - Wider: one more case or number, so it is not a one-off.
   - Payoff: the one line the viewer should repeat to someone, then the last line that echoes the hook.
4. **Language:** everyday Kolkata Bangla, the way a person tells this at home. Short sentences. No stock idioms, no moralising, no "আসুন জেনে নিই", no rhetorical triplets. Read every line aloud in your head; a line that nobody would say goes.
5. **Every line must carry meaning.** Delete any line that only sets mood. If removing it loses no fact and no feeling, remove it.
6. The hook scorers in `/ig-reel` are ASCII-only, so score an English gloss of the hook if you use them, and time Bangla from words at 130 wpm, not from `beats.py`.

## The user's own script

Use it word for word. Do not rewrite, tighten or "improve" it. Report likely typos and an over-length estimate in one line, and carry on. If a fix is obvious and changes no meaning, still ask in the closing message rather than doing it.

The exception is a request to check the script. If the user asks for the Bangla or the meaning to be reviewed, read every line for logic, grammar and how it sounds aloud, change only what fails, keep their words everywhere else, and list each change with its reason in `references/<slug>-reel-script.md` and in chat before spending credits. Do not stop for approval. Say which calls rest on reading alone when the web has nothing on them.

## Fact check

For any true story, Claude's or the user's, keep a table in `references/<slug>-reel-script.md`:

| Line | Status | Source |
| --- | --- | --- |

Status is one of: confirmed by two or more outlets, single source, or not reported. Rules:

- Never add a detail that no source states: what someone felt, whether they lived alone, what exactly made them suspicious.
- A single-source case keeps its attribution ("পুলিশ সূত্রে") and gets a source line on the last frame and in the caption.
- Passive wording when the actor is not reported ("সিম সরানো হলো").
- Time words such as "গত মাসে" depend on the post date. Flag them in the closing message.
- A claim that cannot be checked in a user's script stays in, flagged. A claim that the sources contradict stops the build: tell the user before spending credits.

Also save the caption-ready sources in that file. Write the caption only when asked, with `/ig-caption`.
