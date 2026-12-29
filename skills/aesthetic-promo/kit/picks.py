# Background picks: put the site on the monitor of each candidate photo, as 1080x1920 mockups.
#   python scripts/picks.py plan              reads picks/setups.json, writes picks/plan.json, prints the shots.mjs commands
#   python scripts/picks.py render <pos>      picks/mock-<name>.jpg from picks/site-<w>x<h>-<pos>.png
#   python scripts/picks.py choose <name>     the chosen photo -> bg/chosen.jpg, its screen -> look.json, viewport -> reel.json
# setups.json: {"<name>": {"img": "picks/src/x.jpg", "pts": [[TLx,TLy],[TMx,TMy],[TRx,TRy],[BLx,BLy],[BMx,BMy],[BRx,BRy]],
#               "x0": <crop left, image px, optional>}}   pts = inner screen corners and edge middles in full-image pixels.
import json, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(__file__)); from warp import bez, sub, polygon, inverse_map, sample
W, H = 1080, 1920
def geom(c):
    im = Image.open(c['img']); ch = im.height; cw = round(ch * 9 / 16)
    if cw > im.width: cw = im.width; ch = round(cw * 16 / 9)
    P = np.array(c['pts'], float); cx = (P[0][0] + P[2][0]) / 2
    x0 = int(max(0, min(im.width - cw, c.get('x0', cx - cw / 2)))); y0 = int(max(0, min(im.height - ch, c.get('y0', 0))))
    k = W / cw; Q = [((p[0] - x0) * k, (p[1] - y0) * k) for p in P]
    us = np.linspace(0, 1, 2001); xs = (bez(*Q[:3], us)[:, 0] + bez(*Q[3:], us)[:, 0]) / 2
    inside = (xs >= 0) & (xs <= W); ua, ub = float(us[inside][0]), float(us[inside][-1])
    V = sub(Q, ua, ub)
    wpx = np.hypot(*(np.array(V[2]) - V[0])); hpx = (np.hypot(*(np.array(V[3]) - V[0])) + np.hypot(*(np.array(V[5]) - V[2]))) / 2
    return dict(box=[x0, y0, x0 + cw, y0 + ch], pts=V, vw=int(round(720 * wpx / hpx / 2) * 2), vh=720)
cmd = sys.argv[1]
if cmd == 'plan':
    S = json.load(open('picks/setups.json')); G = {n: geom(c) for n, c in S.items()}
    json.dump(G, open('picks/plan.json', 'w'), indent=1)
    for vw in sorted({g['vw'] for g in G.values()}):
        print(f"node scripts/shots.mjs {vw} 720 1.5 picks/site-{vw}x720 <pos>   # {', '.join(n for n, g in G.items() if g['vw'] == vw)}")
elif cmd == 'render':
    pos = sys.argv[2]; S = json.load(open('picks/setups.json')); G = json.load(open('picks/plan.json'))
    for n, g in G.items():
        im = Image.open(S[n]['img']).convert('RGB').crop(g['box']).resize((W, H), Image.LANCZOS)
        site = np.asarray(Image.open(f"picks/site-{g['vw']}x720-{pos}.png").convert('RGB')).astype(np.float32)
        mx, my = inverse_map(g['pts'], W, H, site.shape[1], site.shape[0])
        m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(polygon(g['pts']), fill=255)
        m = np.asarray(m.filter(ImageFilter.GaussianBlur(0.9))).astype(np.float32)[..., None] / 255
        scr = sample(site, mx, my) * 0.94 + 6
        out = np.asarray(im).astype(np.float32) * (1 - m) + scr * m
        Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f'picks/mock-{n}.jpg', quality=92); print('picks/mock-' + n + '.jpg')
elif cmd == 'choose':
    n = sys.argv[2]; S = json.load(open('picks/setups.json')); g = geom(S[n]); os.makedirs('bg', exist_ok=True)
    Image.open(S[n]['img']).convert('RGB').crop(g['box']).resize((W, H), Image.LANCZOS).save('bg/chosen.jpg', quality=95)
    L = json.load(open('look.json')); L['base'] = 'bg/chosen.jpg'; L['pts'] = [[round(a, 1) for a in p] for p in g['pts']]
    L['whiteScreen'] = S[n].get('whiteScreen', False); json.dump(L, open('look.json', 'w'), indent=1)
    R = json.load(open('reel.json')); R['screen'] = {'w': g['vw'], 'h': 720, 'dpr': 1.5}; json.dump(R, open('reel.json', 'w'), indent=1)
    print('bg/chosen.jpg; look.json pts and reel.json screen', g['vw'], 'x 720 set')
