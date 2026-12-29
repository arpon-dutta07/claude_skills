# Direction: telling the voice how to feel

## Order of tools

1. **The words.** A line that is sad on paper is read sadly. Fix the sentence first.
2. **Punctuation.** Comma for a breath, danda for a stop, "..." for a hesitation, "?" and "!" only where a person would. A blank line for a longer breath.
3. **Splitting.** A reveal gets its own short sentence.
4. **Two takes.** Choose; don't stack directions.
5. **A tag,** when the takes keep missing the feeling.
6. **The edit.** A held silence of 0.8 to 1 s is put in afterwards. v4 can't be told an exact length.

## The direction table

For each section: emotion, intensity (1 to 5), pace, pitch, pause after, delivery in one plain sentence, tag or "লাগবে না". Pace, pitch and pause are there to judge takes; v4 has no controls for them. Rules:

- Intensity moves. Two neighbouring sections shouldn't have the same number unless the flatness is meant. One 4 or 5 per story, two at most.
- Hurt is **softer, not slower**. Shame is plain. Anger is quick and not shouted.
- The hook is lifted a little. A cold line can go lower instead.
- The last line is lighter than you think.
- One long pause per story, right after the turn.

## Tags

English in square brackets, right before the words they colour: `[soft, heavy-hearted] চার দিন দেরি হয়েছিল...` The feeling can carry on into the next sentences.

- Two or three per story. None on plain narration.
- Describe a feeling or a voice quality. A word that could be a sound effect may be performed as one.
- Safe family: `[soft, heavy-hearted]` `[quiet, ashamed]` `[warm, relieved]` `[warm, quietly proud]` `[playful]` `[hushed, tense]` `[hesitant, honest]`. Only the first three have been tried with the signature voice.
- Avoid `[crying]`, `[sobbing]`, `[dramatic]`, `[whispers]` for a whole line.

What our test showed (26 Dec 2026, signature voice, one 287-character scene, two takes each): with three tags the length didn't change (about 26 s), and the last line came out softer. With a different, male voice earlier, tags made plain Bangla flatter and slower. So test per voice.

## Pronunciation

Find a problem by transcribing the take and reading the odd words, not by guessing. Then in this order:

1. **Replace the word or name.** Free and certain. In our test পম্পা came back as প্রম্পা, পোম্পা and পাম্পা, and সায়ক once as সাহুক; মিলি was right in both takes.
2. **Respell it as it sounds,** in the `.vo.txt` only: মানত read as "মান্ত" was fixed with মানোত.
3. **IPA between slashes** in the text, which v4 supports. Results differ by voice: test on a short line.
4. **Pronunciation dictionary** (alias or phoneme), only in Studio, Dubbing Studio and the API.

Watch for:

| Risk | Example | Do |
|---|---|---|
| Final "ও" dropped | মানত, শত | respell with ো |
| Elided numbers | ছ'শো | write ছশো, ছ বছর |
| Digits, dates, amounts | 8,000 | আট হাজার |
| English words | tiffin, block | Bangla letters |
| Verb pairs with one spelling | করে / ক'রে, বলে / ব'লে | let the sentence decide; rewrite if misread |
| Stammering, laughing | এ... এ... একশো | test first; keep it respectful |

SSML phoneme and break tags don't work in v4.

Docs: https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices
