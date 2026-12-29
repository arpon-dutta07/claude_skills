# Caption for a story reel

Write it after the render, from the final script. Keep it short on purpose: a hook, one ask, a label and five tags. Never post it; the user pastes it by hand.

## Shape

```
<hook: one or two sentences that set up the story and stop before the payoff>

<one ask: send it to one named kind of person>

<label: what it is, plus an English line>

#tag1 #tag2 #tag3 #tag4 #tag5
```

1. **Hook.** Use the story's own premise or a concrete detail from the script: a number, an object, a moment. Stop before the twist ("তারপর মায়ের ফোনের নোটস খুলল।"). Don't explain the moral, and don't ask a question the reel answers in its first line.
2. **One ask, and it's a send.** Name the person: "বাবাকে কোনওদিন জড়িয়ে ধরেনি যে, তাকে পাঠান।", "আপনার শেষ বেঞ্চের বন্ধুটাকে পাঠান।". Sends weigh more than likes, especially from non-followers. Use one ask only: no "like, share, follow, comment".
3. The hook and the ask together fit in the **first 125 characters**, which is what shows before "... more".
4. **Label.**
   - Fiction: `<who> আর <who>-এর গল্প। A Bengali short story.` Keep the word গল্প, and never call fiction সত্যি ঘটনা.
   - A tribute without characters: say কথা, not গল্প.
   - A true story: name the source and date in the caption ("পুলিশ সূত্রে (VARINDIA, ৩ ফেব্রুয়ারি ২০২৬)"). Add the safety line if there is one (for example, the cyber helpline 1930).
5. **Five hashtags, no more.** Instagram caps them at 5, and tags label a post rather than adding reach. The usual mix:
   - a story tag (`#BengaliStories`);
   - `#bengali`;
   - 2 topic tags: the relationship or theme (`#fatherlove`, `#mothersonlove`, `#backbencher`, `#jobloss`);
   - 1 mood or occasion tag (`#emotionalstory`, `#kalipuja`).

   Never use `#viral`, `#fyp`, `#explorepage` or `#trending`. Leave out giant tags such as `#motivation` (2.3B) and `#kolkata` (130M).

Also:
- No emoji, no links, no channel handle, no em dashes, no curly quotes and no invisible characters.
- Write like a person, not AI Bangla: no stock idioms, and the words people in Kolkata actually use.

## Time-bound reels

If the script has time words ("গত মাসে", "কালীপুজোতে", "সবই তো শেষ হয়ে গেল"), add a note above the caption block, for example "Post before <date>: the reel opens on ...". Say the same in the closing message.

## Checking tag sizes (optional, logged out)

In a browser tab on instagram.com, fetch `/popular/<tag>/` and read the page title ("Maa • 7.7M reels on Instagram"). A login redirect, or a title with no number, means no number. It doesn't mean the tag is dead. These numbers show size, not trend. Prefer tags from about 100K to 15M reels that name the topic exactly. Log the counts you read, with the date, in the project's captions file if it has one.

## Lint

Run `/ig-caption`'s `caption.py` if it's installed. On Bangla, two of its WARNs are always false, because the linter reads ASCII only:
- "HOOK IS CONCRETE": the numbers are written in Bangla;
- "ONE ASK": পাঠান isn't in its English list.

Its FAILs still count. The `/ig-human` score means nothing on Bangla text. Check for em dashes, curly quotes and invisible characters by hand instead (a regex for `[\u2014\u2013\u201C\u201D\u200B-\u200F\uFEFF]`).

## Examples that went out

```
সাতশো বিশটা দিন ছেলে মায়ের ফোন ধরেনি। তারপর মায়ের ফোনের নোটস খুলল।

বাইরে চাকরি করে যে, তাকে আজ ন'টার আগে পাঠান।

মা আর ছেলের গল্প। A Bengali short story.

#BengaliStories #bengali #mothersonlove #maa #emotionalstory
```

```
আট দিন ধরে গ্রেফতার। নিজের বাড়িতে, নিজের ফোনে।

বাবা-মাকে আজই পাঠান। ভিডিও কলে পুলিশ কাউকে গ্রেফতার করে না।

হাওড়ার ডিজিটাল অ্যারেস্টের ঘটনা, পুলিশ সূত্রে (VARINDIA, ৩ ফেব্রুয়ারি ২০২৬)। এমন ফোন এলে কেটে দিন। সাইবার হেল্পলাইন ১৯৩০।

#digitalarrest #scamawareness #cyberawareness #howrah #bengali
```
