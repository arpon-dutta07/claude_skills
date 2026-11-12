# Writes storyboard/index.html: a static film strip. One cell per shot: the 9:16 frame (real site screens, the site's art,
# planned type at true proportions) with the time, the exact text and one note under it.   python3 scripts/storyboard.py
# The words live in scripts/storyboard_acts.py. Set --page, --ground and --panel to the site's own colours below.
import sys
sys.path.insert(0, 'scripts')
from storyboard_acts import ACTS, META, ASK, LEFT_OUT, AFTER, zones

CSS = '''
  /* Layout: a film strip read left to right, one row of frames per act, with the note under each frame.
     One look on purpose: the film's own kumkum ground, so frames sit on the colour they will have in the reel. */
  :root {
    --page: #4a0812;
    --ground: #8f0b20;
    --panel: #5f0c1a;
    --line: #84212f;
    --ink: #fbf4e6;
    --ink-dim: #e8cdb9;
    --gada: #f4a51c;
    --glow: #ffd98a;
    --zari: #c99a3c;
    --night: #2b1510;
    --bn: 'Baloo Da 2', 'Noto Sans Bengali', sans-serif;
    --logo: 'Galada', 'Baloo Da 2', cursive;
    --body: 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif;
    --mono: 'IBM Plex Mono', ui-monospace, Consolas, monospace;
    color-scheme: dark;
  }
  body { background: var(--page); color: var(--ink); font-family: var(--body); font-size: 16px; line-height: 1.55; }
  .wrap { max-width: 1240px; margin: 0 auto; padding-block: 40px 72px;
    padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }

  header { display: grid; gap: 10px; margin-bottom: 26px; }
  .kicker { font-family: var(--logo); color: var(--gada); font-size: 22px; margin: 0; }
  h1 { font-family: var(--bn); font-weight: 800; font-size: clamp(38px, 7vw, 66px); line-height: 1.2; margin: 0; padding-top: .08em; color: var(--ink); text-wrap: balance; }
  .meta { font-family: var(--mono); font-size: 13px; color: var(--ink-dim); display: flex; flex-wrap: wrap; gap: 6px 18px; }
  .lede { max-width: 68ch; color: var(--ink-dim); margin: 4px 0 0; }
  .status { justify-self: start; font-family: var(--mono); font-size: 12px; letter-spacing: .06em; color: var(--night); background: var(--gada); padding: 3px 10px; border-radius: 3px; }

  .ruler { margin: 6px 0 12px; }
  .ruler .bar { display: flex; height: 40px; border: 1px solid var(--line); border-radius: 4px; overflow: hidden; }
  .ruler .seg { display: flex; align-items: center; justify-content: center; min-width: 0; padding: 0 4px; font-family: var(--bn); font-weight: 600; font-size: 13px; line-height: 1.1; text-align: center;
    border-right: 1px solid var(--page); background: var(--panel); color: var(--ink-dim); text-decoration: none; overflow: hidden; }
  .ruler .seg:nth-child(even) { background: #741222; }
  .ruler .seg:hover, .ruler .seg:focus-visible { background: var(--gada); color: var(--night); outline: none; }
  .ruler .ticks { display: flex; justify-content: space-between; font-family: var(--mono); font-size: 11px; color: var(--ink-dim); margin-top: 4px; }

  .legend { display: flex; flex-wrap: wrap; gap: 8px 22px; font-size: 13px; color: var(--ink-dim); margin: 0 0 30px; }
  .legend i { display: inline-block; width: 14px; height: 14px; vertical-align: -2px; margin-right: 6px; border-radius: 2px;
    background: repeating-linear-gradient(135deg, rgba(251,244,230,.5) 0 3px, transparent 3px 6px); border: 1px solid var(--line); }
  .legend .r { border-radius: 50%; border: 2px solid #c8102e; background: rgba(251,244,230,.75); }
  .legend .n { border: 1.5px dashed var(--glow); background: none; }

  .act { display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap; margin: 34px 0 14px; padding-bottom: 6px; border-bottom: 1px solid var(--line); scroll-margin-top: 16px; }
  .act h2 { font-family: var(--bn); font-weight: 800; font-size: 30px; line-height: 1.25; margin: 0; color: var(--ink); }
  .act span { font-family: var(--mono); font-size: 13px; color: var(--gada); }
  .strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 22px 16px; align-items: start; }
  .cell { margin: 0; min-width: 0; display: grid; gap: 8px; align-content: start; }

  .frame { position: relative; aspect-ratio: 9 / 16; max-width: 100%; overflow: hidden; border-radius: 5px; container-type: inline-size;
    background: radial-gradient(120% 70% at 30% 18%, #a80f26 0%, var(--ground) 55%, #6d0818 100%); }
  .ui-zone { position: absolute; left: 0; right: 0; pointer-events: none; z-index: 6; }
  .ui-zone.top { top: 0; height: 14%; background: repeating-linear-gradient(135deg, rgba(251,244,230,.13) 0 4px, transparent 4px 9px); }
  .ui-zone.bot { bottom: 0; height: 20%; background: repeating-linear-gradient(135deg, rgba(251,244,230,.13) 0 4px, transparent 4px 9px); }
  .card { position: absolute; aspect-ratio: 9 / 16; border-radius: 4cqw; overflow: hidden; background: var(--ink); box-shadow: 0 2cqw 7cqw rgba(40,0,8,.65); z-index: 2; }
  .card img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .art { position: absolute; display: block; max-width: none; z-index: 3; filter: drop-shadow(0 1.4cqw 2.6cqw rgba(40,0,8,.5)); }
  .t { position: absolute; left: 8.9cqw; z-index: 4; font-family: var(--bn); font-weight: 800; line-height: 1.2; margin: 0; padding-top: .1em; white-space: nowrap; color: var(--ink);
    text-shadow: 0 .3cqw 1.4cqw rgba(60,0,10,.55); }
  .t em { font-style: normal; color: var(--gada); }
  .t.cta { line-height: 1; color: var(--gada); }
  .touch { position: absolute; width: 11cqw; aspect-ratio: 1; border-radius: 50%; border: .8cqw solid var(--kum, #c8102e); background: rgba(200,16,46,.18); transform: translate(-50%, -50%); }
  .dot { position: absolute; z-index: 5; width: 4.4cqw; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #1c0d08 0 17%, #fffaf2 21%); box-shadow: 0 0 0 .3cqw rgba(43,21,16,.5); transform: translate(-50%, -50%); }
  .ptag { position: absolute; z-index: 4; padding: 3cqw 2cqw 2.4cqw; background: #fffaf2; color: #c8102e; font-family: var(--bn); font-weight: 800; line-height: 1.1; text-align: center; white-space: nowrap; border-radius: 2cqw; box-shadow: 0 1.4cqw 3cqw rgba(40,0,8,.5); }
  .ptag small { display: block; font-size: .66em; font-weight: 700; color: #7a4a2a; }
  .ptag::before { content: ''; position: absolute; left: 50%; top: 1cqw; width: 1.5cqw; aspect-ratio: 1; margin-left: -.75cqw; border-radius: 50%; background: #8f0b20; }
  .ptag::after { content: ''; position: absolute; left: 50%; bottom: calc(100% - 1.8cqw); width: .5cqw; height: 6cqw; margin-left: -.25cqw; background: #fbf4e6; }
  .patch { position: absolute; left: 3.5%; right: 3.5%; top: 47%; bottom: 0; background: #fffaf2; }
  .need { position: absolute; z-index: 3; display: grid; place-content: center; gap: .4cqw; padding: 1cqw 2cqw; text-align: center; border: .5cqw dashed var(--glow); border-radius: 3cqw; color: var(--glow); background: rgba(60,0,10,.34); }
  .need b { font-family: var(--mono); font-weight: 500; font-size: 3.4cqw; }
  .need span { font-family: var(--bn); font-weight: 600; font-size: 4cqw; line-height: 1.25; }

  figcaption { display: grid; gap: 3px; min-width: 0; }
  .cap { display: flex; align-items: baseline; gap: 8px; }
  .no { font-family: var(--mono); font-size: 12px; color: var(--night); background: var(--gada); padding: 0 6px; border-radius: 3px; }
  .time { font-family: var(--mono); font-size: 12px; color: var(--glow); }
  .say { font-family: var(--bn); font-weight: 600; font-size: 16px; line-height: 1.35; margin: 0; color: var(--ink); }
  .say.none { font-family: var(--body); font-weight: 400; font-size: 14px; font-style: italic; color: var(--ink-dim); }
  .note { font-size: 14px; line-height: 1.45; margin: 0; color: var(--ink-dim); }

  .decide { margin-top: 44px; padding: 22px; border: 1px solid var(--zari); border-radius: 6px; display: grid; gap: 14px; background: var(--panel); }
  .decide h2 { font-family: var(--bn); font-weight: 800; font-size: 28px; line-height: 1.25; margin: 0; color: var(--gada); }
  .decide ol { margin: 0; padding-left: 1.3em; display: grid; gap: 12px; max-width: 76ch; }
  .decide b { color: var(--glow); font-weight: 600; }
  .foot { margin-top: 26px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; font-size: 15px; color: var(--ink-dim); }
  .foot h3 { font-family: var(--bn); font-weight: 700; font-size: 20px; margin: 0 0 6px; color: var(--ink); }
  .foot ul { margin: 0; padding-left: 1.2em; display: grid; gap: 6px; }
  .foot p { margin: 0; }
  code { font-family: var(--mono); font-size: .88em; color: var(--glow); overflow-wrap: anywhere; }

  @media (max-width: 1000px) { .strip { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 720px) {
    .strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .foot { grid-template-columns: minmax(0, 1fr); }
    .ruler .seg { font-size: 10px; }
  }
'''

def cell(n, time, say, note, frame):
    say_html = f'<p class="say none">{say}</p>' if say == 'none added' else f'<p class="say">{say}</p>'
    return (f'<figure class="cell" id="s{n}"><div class="frame">{frame}{zones()}</div>'
            f'<figcaption><div class="cap"><span class="no">{n}</span><span class="time">{time} s</span></div>{say_html}<p class="note">{note}</p></figcaption></figure>')

ruler = ''.join(f'<a class="seg" href="#a{i}" style="flex:{a[2]} 1 0">{a[0]}</a>' for i, a in enumerate(ACTS))
total = sum(a[2] for a in ACTS)
ticks = ''.join(f'<span>{round(total * i / 6)}{" s" if i == 0 else ""}</span>' for i in range(7))
strips = ''
for i, (title, span, _, cells) in enumerate(ACTS):
    strips += f'<div class="act" id="a{i}"><h2>{title}</h2><span>{span}</span></div><div class="strip">' + ''.join(cell(*c) for c in cells) + '</div>'
meta = ''.join(f'<span>{m}</span>' for m in META['meta'])
ask = ''.join(f'<li><b>{k}</b> {v}</li>' for k, v in ASK)
left = ''.join(f'<li>{x}</li>' for x in LEFT_OUT)

PAGE = f'''<title>{META['title']}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Da+2:wght@600;700;800&family=Galada&family=Hind+Siliguri:wght@400;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>{CSS}</style>

<div class="wrap">
  <header>
    <p class="kicker">{META['kicker']}</p>
    <h1>প্রোমো রিলের storyboard</h1>
    <div class="meta">{meta}</div>
    <p class="lede">{META['lede']}</p>
    <span class="status">{META['status']}</span>
  </header>

  <div class="ruler" aria-label="Timeline by act">
    <div class="bar">{ruler}</div>
    <div class="ticks">{ticks}</div>
  </div>
  <div class="legend">
    <span><i></i>Instagram covers this area (top 14 %, bottom 20 %): no text goes here</span>
    <span><i class="r"></i>scripted finger</span>
    <span><i class="n"></i>art still needed</span>
  </div>

  {strips}

  <section class="decide">
    <h2>তোমার থেকে যা লাগবে</h2>
    <ol>{ask}</ol>
  </section>

  <div class="foot">
    <div>
      <h3>Left out on purpose</h3>
      <ul>{left}</ul>
    </div>
    <div>
      <h3>After your OK</h3>
      <p>{AFTER}</p>
    </div>
  </div>
</div>
'''
open('storyboard/index.html', 'w', encoding='utf8').write(PAGE)
print('written', len(PAGE))
