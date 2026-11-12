# Voiceover

## The recipe

Model Eleven v4. Voice "Subhajit - Grounded Bengali Storyteller". Stability 50, similarity 75, clone strength low, language Auto. No direction tags: on Bangla they flatten the read and slow it. Punctuation and short sentences do the work. The user picked this voice by ear; do not change it unless they ask.

The ElevenLabs key in `~/Developer/video-use/.env` is speech-to-text only. Generation goes through elevenlabs.io in the user's signed-in Chrome (Claude in Chrome, not the built-in browser).

## Prepare the text

- `videos/<slug>/vo/script.txt` is the reading copy and the source of every word index. Keep it word for word what the voice reads. One script word per space-separated token, so `বাবা-মাকে` stays one token.
- Write numbers the way they are spoken ("কুড়ি জানুয়ারি", not "20 Jan") or the voice may read them in English.
- Short sentences with dandas. A blank line gives a longer breath.

## Generate

1. Open `https://elevenlabs.io/app/speech-synthesis/text-to-speech` in a new tab.
2. Read what is in the editor first. If it holds anything else, save it to `videos/<slug>/vo/elevenlabs-editor-backup.txt` before replacing it, and mention that in the closing message.
3. Check model, voice and sliders against the recipe. Use `find` for the controls. Coordinates change with the layout.
4. Read the balance:

   ```js
   const t = document.body.innerText;
   JSON.stringify({ counter: (t.match(/[\d,]+\s*\/\s*10,000 characters/)||[null])[0], credits: (t.match(/[\d,]+ credits remain\w*/)||[null])[0] })
   ```

   It costs 1 credit per character and each run returns 2 takes. If the balance is short, stop and tell the user. Never buy, upgrade or enter payment details.
5. Replace the text. `execCommand('selectAll')` alone appends, so clear it with real input first: click the editor, ctrl+a, Delete. Then paste:

   ```js
   const vo = `...script...`;
   const ed = document.querySelector('.tiptap.ProseMirror');
   ed.focus();
   const dt = new DataTransfer(); dt.setData('text/plain', vo);
   ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
   await new Promise(r => setTimeout(r, 800));
   ({ len: ed.innerText.length, want: vo.length, head: ed.innerText.slice(0, 80), tail: ed.innerText.slice(-60) })
   ```

   Confirm the length and both ends before generating. `ed.innerText` also holds the speaker name, the placeholder and "Add speaker", about 131 extra characters, so read the on-page character counter for the exact count (`find` it; the regex in step 4 can return null, the credits one still works).
6. Click Generate. A 117 s script took about 50 s; wait until two Generation rows show. One charge of about 1 credit per character covers both takes.
7. Download both generations with the download icon beside each Generation row. Pause playback first: `document.querySelectorAll('audio,video').forEach(a=>a.pause())`.
   The second row can hand back the first take: icons, the player and a scripted click all gave the same file on 2026-11-05. Check the md5 of both downloads. If they match, say so and use the one take; the other stays in History.
8. The files land in the user's Downloads folder (`~/Downloads`) as `ElevenLabs_<timestamp>_Subhajit - Grounded Bengali Storyteller_pvc_s50_sim75_v4.mp3` and the same name with ` (1)`. Copy them to `videos/<slug>/vo/take1.mp3` and `take2.mp3`. Close the tab.

## Word times

From the repo root, for each take:

```bash
PYTHONUTF8=1 ~/Developer/video-use/.venv/Scripts/python.exe ~/Developer/video-use/helpers/transcribe.py videos/<slug>/vo/take1.mp3 --edit-dir videos/<slug>/vo --language bn
```

Use the venv Python: system Python has no `requests`. The JSON lands in `videos/<slug>/vo/transcripts/`. The voice runs 120 to 130 wpm, so estimate length at 120 for a long script. `vo.mjs` uses Scribe's own times for words it spelled differently (কোনও / কোনো), so only words Scribe missed are interpolated.

## Pick a take

```bash
node ~/.claude/skills/story-reel/scripts/vo.mjs <Name> take1 --dry
node ~/.claude/skills/story-reel/scripts/vo.mjs <Name> take2 --dry
```

Take the one with more words matched, unless its longest gap is over about 1.2 s or a word was clearly misread. A higher match means both a cleaner read and better timing. The user's ear overrules this, so keep both files and name the other take in the closing message.

## Silent beats

A held silence after the turn of the story is worth more than any effect. One or two per reel at most, about 1 s:

```bash
node ~/.claude/skills/story-reel/scripts/vo.mjs <Name> take2 --pause "কাটলেন না।=1.0"
```

The phrase is matched against script words, punctuation included or not. `vo.mjs` cuts inside the real silence, because Scribe can stretch a word's end over the gap and a cut placed from word times once left the next word's first sound stranded in the middle of the beat. The take's own gap adds to `--pause`, so 0.8 to 0.9 gives about 1.4 s. If `silencedetect` at 0.9 s misses a beat, something is sounding inside it: check before rendering. Put something on screen in the silence: that is where the story's key action goes.

## Licence

The free plan has no commercial licence, and audio made before subscribing stays non-commercial. If the account banner still says Subscribe, treat every take as a working take: build the whole reel with it, then say in the closing message that it must be regenerated after the user subscribes. Swapping is `vo.mjs` plus a render, because every cue comes from `vo-words.json`.

## When Chrome or ElevenLabs is not available

Say so in one line. If the user has audio of their own, copy it to `videos/<slug>/vo/take1.mp3` and carry on from "Word times". Never fake word times to get past this step.
