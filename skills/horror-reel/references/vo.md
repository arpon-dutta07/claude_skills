# Voiceover

Horror is acted, not read. An even, untagged read was rejected twice ("like normal news"); this recipe was accepted.

## The recipe

- Eleven v4, stability 30, similarity 75.
- One voice per character. On the author's account: narrator and hero "Shardul K - Deep Horror Storyteller", mother or ghost "Purni - Spine-Chilling Horror", old man "Bharadwaj - Deep, Dramatic Suspense Narrator". Elsewhere, ask or pick deep horror voices; big Hindi horror voices read Bangla well in v4.
- **One generation per voice.** Give each voice only its own lines, separated by blank lines. In a multi-speaker generation the first voice bled into the others.
- An English direction tag before every phrase whose feeling changes: `[Low, hushed voice]`, `[Breath catches, sudden fear]`, `[Trembling whisper]`, `[Low voice cracking with terror]`, `[Frozen, barely breathing whisper]`, `[Exhales, shaky relief]`.
- Write fear as moments, not statements: he touches someone, he turns, he sees her.
- Generate the opening alone first and judge it before paying for the rest.
- Check doubtful Bangla words against real stories first (ঘুমের ঘোরে, not ঘুমঘোরে).
- Cut the lines out of each voice's file, join them in script order with the silences the story needs, match loudness between voices, and save the result as `take1.mp3`.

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

**Downloading from History** (2026-11-18): the download icon opens a menu (MP3, WAV, Advanced). Hover the row's right edge so the tooltip does not cover the icon. Then `find` "MP3 44.1kHz / 128kbps menuitem" and click it by ref; a coordinate click on the submenu downloaded nothing. These files are named `ElevenLabs_<UTC generation time>__s50_sim75_v4.mp3`, with no voice name, and the earlier time is Generation 1.

**Second download blocked** (2026-11-22): after the first file, Generation 2 silently never arrived, from the row icon and from the History menu alike. Probably Chrome's automatic-downloads guard, not verified. The thing to try is the user's: allow automatic downloads for elevenlabs.io in Chrome site settings. Without it, use the one take and say the other is in History.

**Two sessions, one Chrome:** the extension keeps one MCP tab group, so another session's `tabs_context` closes yours mid-task. If `ListAgents` shows another story-reel session, agree turns with `SendMessage` before opening ElevenLabs, and tell it which file times are yours.

## Word times

From the repo root, for each take:

```bash
PYTHONUTF8=1 ~/Developer/video-use/.venv/Scripts/python.exe ~/Developer/video-use/helpers/transcribe.py videos/<slug>/vo/take1.mp3 --edit-dir videos/<slug>/vo --language bn
```

Use the venv Python: system Python has no `requests`. The JSON lands in `videos/<slug>/vo/transcripts/`. If the Scribe key is out of credits, force-align instead with this skill's `scripts/align_bn.py` (torchaudio MMS_FA, Scribe-shaped JSON; about 10 minutes a take on CPU). It needs a Python with torch and torchaudio: on the author's PC that is the IndicF5 venv, `C:\Users\arpan\indicf5\venv\Scripts\python.exe -I -X utf8 align_bn.py script.txt take1.mp3 transcripts/take1.json`, run from `videos/<slug>/vo/`. Run both takes in one background command. Every word matches, so compare takes by the per-word `score` and the gaps instead of the match count. The voice runs 120 to 130 wpm, so estimate length at 120 for a long script. `vo.mjs` uses Scribe's own times for words it spelled differently (কোনও / কোনো), so only words Scribe missed are interpolated.

## Pick a take

```bash
node ~/.claude/skills/horror-reel/scripts/vo.mjs <Name> take1 --dry
node ~/.claude/skills/horror-reel/scripts/vo.mjs <Name> take2 --dry
```

Take the one with more words matched, unless its longest gap is over about 1.2 s or a word was clearly misread. A higher match means both a cleaner read and better timing. The user's ear overrules this, so keep both files and name the other take in the closing message.

## A word the voice says wrong

The Bangla voice drops the last "ও" sound from some words: মানত came out as "মান্ত". Spell it as it sounds (মানোত) in a second file, `script-spoken.txt`, and paste that into ElevenLabs. Keep the right spelling in `script.txt`, because that file is the on-screen text and the aligner reads both the same way. Try the respelling on two or three short lines first (about 100 credits), before paying for the whole script again. To check without ears, `videos/naamta-bhul/vo/vowel.py` measures the vowel: 60 to 80 ms was wrong, 100 to 160 ms was right. Cut the sentences out first; on a whole take it is slow.

## Silent beats

A held silence after the turn of the story is worth more than any effect. One or two per reel at most, about 1 s:

```bash
node ~/.claude/skills/horror-reel/scripts/vo.mjs <Name> take2 --pause "কাটলেন না।=1.0"
```

The phrase is matched against script words, punctuation included or not. `vo.mjs` cuts inside the real silence, because Scribe can stretch a word's end over the gap and a cut placed from word times once left the next word's first sound stranded in the middle of the beat. The take's own gap adds to `--pause`, so 0.8 to 0.9 gives about 1.4 s. If `silencedetect` at 0.9 s misses a beat, something is sounding inside it: check before rendering. Put something on screen in the silence: that is where the story's key action goes.

## Licence

The free plan has no commercial licence, and audio made before subscribing stays non-commercial. If the account banner still says Subscribe, treat every take as a working take: build the whole reel with it, then say in the closing message that it must be regenerated after the user subscribes. Swapping is `vo.mjs` plus a render, because every cue comes from `vo-words.json`.

## When Chrome or ElevenLabs is not available

Say so in one line. If the user has audio of their own, copy it to `videos/<slug>/vo/take1.mp3` and carry on from "Word times". Never fake word times to get past this step.
