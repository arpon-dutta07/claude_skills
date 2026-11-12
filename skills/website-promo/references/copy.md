# On-screen Bangla

Read before writing a hook or a line, and again before the final render. The user reads every word, and a line that sounds wrong costs a full re-render.

## The line test

Read each line aloud, alone, with the picture off. It passes when a Bengali speaker would say it to a friend and it means something by itself.

| Rejected | Why | Shipped |
|---|---|---|
| ওর ফোনেও কপালে | No verb, and a phone has no forehead | ফোঁটা পড়ল ওর কপালে |
| মাথা ঘোরালেও কপালে | Stops halfway | মাথা নড়ালেও / কপালেই থাকবে |
| আর মিষ্টি দিলেই | Hangs, waits for a second half | মিষ্টিও খাওয়ানো যাবে |
| আসল কলে তোমাদের নিজের মুখ | Fragment, and তোমাদের needs নিজেদের | আসল কলে তোমাদের নিজেদের মুখ দেখা যাবে |

- Give a line a verb unless it sits in a list. `দুটো নাম`, `একটা লিংক`, `লগইন নেই, app নেই` work as a run because each is complete and the picture answers it.
- A line may lean on the one before it (ফোঁটা পড়ল ওর কপালে, then মাথা নড়ালেও কপালেই থাকবে). It may not lean on the picture to finish its grammar.
- Check agreement: plural owner, plural form. Check that তুই, তুমি and আপনি stay the same inside one voice.
- Check that the width fits before settling on a longer line (`references/film.md`).

## Words and spelling

- Check every word for rituals, food and objects against a Bangla dictionary or a Bengali news source, and against what the site itself says on screen. Web search for Bangla is thin, so say how thin when reporting.
- When the user overrules a dictionary, use the user's word, and say once, plainly, what the sources show. Their reel, their word. It stays open as a decision until they answer. Example: the user picked ধান দূর্ব over the dictionary's ধান-দূর্বা on the দূরের ফোঁটা reel.
- A word changed in the film also has to change in the footage if the site shows it. Grep the site's source for it, then fix or flag every place on screen.

## Voice

- Everyday Kolkata Banglish, as the site's audience types it. UI and app words stay English: Comment, Story, DM, app, Allow, follow, mention.
- No stock idioms or neat slogans: এটাই তো আসল, সত্যিকারের, মিনিটখানেক, triads, ellipsis flourishes. Concrete moments beat claims.
- On-screen text is short. Bangla reads at about 151 words a minute; the ig-* scorers are ASCII-only, so score an English gloss.

## Hooks

Offer 2 or 3, each built from the site's own world and readable on frame 0. The line and the picture have to mean the same thing; the user rejected এবার ফোঁটার আগে পরীক্ষা over a phuchka question for exactly that.

Worked: a plain chat (দিদি, এবারও বাড়ি যাওয়া হল না রে। / বেশ। ফোঁটা তাও পৌঁছবে তোর কপালে।), a twist on the ritual (এবার ফোঁটা ফ্রিতে পাবি না, with a price tag on the thala), and a dare about the site (এবার বাজি ফাটাতে ছাদে উঠতে হবে না).

Chat bubbles stay plain. The user rejected a fake WhatsApp look.

## CTA

```
Comment করো
KEYWORD
লিংক যাবে DM-এ,
তাই follow করে রাখো
```
Then, as a second small line: আর যে দূরে আছে, রিলটা আগে তাকেই পাঠাও (or the site's own version of who to send it to). If the site makes a Story card: Story-তে দিলে mention করো, রিপোস্ট করব.

One keyword per reel, because the DM automation answers on it. Taken: VIDEO (দূরের ফোঁটা), PHOTA (ফোঁটা লিস্ট), DIWALI (Kali laptop reel).
