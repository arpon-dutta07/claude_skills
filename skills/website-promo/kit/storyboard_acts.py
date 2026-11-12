# The shots of the storyboard, one cell per frame. Sizes are in cqw of the 9:16 frame (1 cqw = 10.8 px at 1080).
import html

def zones():
    return '<div class="ui-zone top"></div><div class="ui-zone bot"></div>'

def phone(img, alt, top=27, left=6, w=78, extra='', inner=''):
    return (f'<div class="card" style="left:{left}cqw;width:{w}cqw;top:{top}%;{extra}">'
            f'<img src="shots/{img}.jpg" alt="{html.escape(alt)}">{inner}</div>')

def label(lines, top=14.6, size=8.6, cls=''):
    return f'<p class="t {cls}" style="top:{top}%;font-size:{size}cqw">{"<br>".join(lines)}</p>'

def art(name, alt, left, top, w, extra=''):
    return f'<img class="art" src="art/{name}.webp" alt="{html.escape(alt)}" style="left:{left}cqw;top:{top}%;width:{w}cqw;{extra}">'

def touch(left, top):
    return f'<span class="touch" style="left:{left}%;top:{top}%"></span>'

def need(name, what, left, top, w, h):
    return (f'<div class="need" style="left:{left}cqw;top:{top}%;width:{w}cqw;height:{h}cqw">'
            f'<b>{name}</b><span>{what}</span></div>')

def dot(left, top):
    return f'<span class="dot" style="left:{left}cqw;top:{top}%"></span>'

def ptag(small, big, left, top, w, size=6.6, rot=-7):
    return (f'<div class="ptag" style="left:{left}cqw;top:{top}%;width:{w}cqw;font-size:{size}cqw;rotate:{rot}deg">'
            f'<small>{small}</small>{big}</div>')

PATCH = '<span class="patch"></span>'   # the sticker leaves the screen, so its place on the phone is empty
G = lambda s: f'<em>{s}</em>'

META = {
    'title': 'Site Reel Storyboard',
    'kicker': 'সাইটের নাম',
    'meta': ['60 s', '9:16 · 1080×1920', 'no music', '1 review round'],
    'lede': 'Every phone screen here is the real site, run on your machine with a scripted finger.',
    'status': 'DRAFT 1 · WAITING FOR YOUR OK',
}
ASK = [('Keyword.', 'Comment KEYWORD, ready for the DM automation.')]
LEFT_OUT = ['What was dropped from the site and why.']
AFTER = 'Build, the agreed review rounds, then the final render. Say how long.'

# (title, time span, seconds, cells). A cell: (number, time, exact on-screen line or 'none added', one note, frame html).
ACTS = [
 ('হুক', '0–4 s', 4, [
  ('1', '0.0', 'হুক লাইন, ফ্রেম ০ থেকেই', 'Why this picture goes with this line.',
   label(['হুক লাইন', G('ফ্রেম ০ থেকেই')], size=10.4) + phone('01_home', 'Site home', top=29)),
 ]),
]
