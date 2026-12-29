# Voice: the signature narrator

## Who she is

One narrator for every story: a Bengali woman of about 28 to 40. A friend who saw it happen. Warm, clear, a little amused by people, never a newsreader, an advert or an actress. She reads all the characters herself, with a small shift in tone and no mimicry.

**The author's pick:** ElevenLabs library voice "Monika Sogam - Premium Hindi Commercial" (`f1abxvIEijusskcPWE5x`), a professional clone listed under Hindi. In Eleven v4 it reads Bengali. Fallback: "Arfa - Sweet Love Story Narrator" (`5WbDBNLwAg4h26Km0GgQ`), Bengali. Anyone else: choose with the test below. Library voices can be withdrawn, so look at the notice period in the library.

Known limit: this voice measures the same as the narrator of a popular Bangla story channel. It gives the sound the user asked for, but a listener may mix up the two channels. The writing, the pictures and the opening have to carry the identity.

## Settings (Eleven v4)

| Setting | Start | Then try |
|---|---|---|
| Stability | 50 | 35 to 40 for wider emotion, 60 if takes wander |
| Similarity | 75 | leave it |
| Clone strength | 0% | leave it |
| Language | Auto | Bengali, if words come out in Hindi |

Eleven v4 has no style, speed or speaker boost control in the editor, and no SSML, so there are no break tags. Settings for older models don't carry over. Docs: https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4

## What good looks like (measured)

Targets come from the reference narrator over 12 reels. Run `scripts/measure_voice.py take.wav` (needs numpy and librosa; 16 kHz mono WAV without music).

| Measure | Reference | Signature voice, quiet scene | Warning sign |
|---|---|---|---|
| Words a minute | 119 to 139 | 116 to 123 | under 110 drags |
| Median pitch | 204 to 219 Hz | 216 to 232 Hz | |
| Pitch spread | 8 to 12 st | 7.5 to 9 st | under 6 is flat |
| Fall at phrase end | 0.5 to 1.4 st | 0.2 to 2.5 st | over 4 closes every line |
| Typical pause | 0.30 to 0.38 s | 0.32 to 0.52 s | |

A lively hook measured higher: 260 to 272 Hz, with a 3 to 4 st fall. Numbers only sort takes. The user's ear decides.

## Testing a voice

1. One paragraph of about 230 characters with a statement, a question, a joke and a name. Same text and settings for every voice.
2. One quiet scene of about 290 characters with a reveal.
3. Measure, transcribe the takes to catch misread words, then let the user listen blind if possible.
4. Change one setting at a time.

## Generate

Through elevenlabs.io in the user's signed-in browser, or their API key if they have one that allows speech.

1. Read the balance. One credit per character here, tags included; each run gives two takes. If it's short, stop and say so.
2. If the editor holds text you didn't write, save it first.
3. Set voice, model, sliders. Paste the `.vo.txt` text. Check the character count.
4. Generate once, download both takes, compare their md5 (the second download can repeat the first).
5. Measure and transcribe both. Name the better one and why, and keep the other.
6. Free plan: no commercial licence, and audio made on it stays non-commercial after an upgrade. Say so whenever takes are delivered.

## If a library voice doesn't fit

Voice Design is the second choice; the docs recommend a suitable library voice for steady results. Prompt:

> Native Bengali, Kolkata dialect. Female, 30-38. Studio quality. Persona: close friend telling a true story. Emotion: warm, curious, restrained. Clear mid-low voice with a slight natural grain. Conversational pace with short pauses; phrase endings stay open and lead into the next line.

Use a long Bengali preview text in the same mood, listen to all three options, and test the saved voice as above.
