# One reel frame: the chosen desk photo, the site on its screen, the room's coloured backlight retinted by the screen,
# the logo hook on top and the comment CTA. Everything from look.json and reel.json.
import json, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(__file__)); from warp import polygon, inverse_map, sample
W, H = 1080, 1920
L = json.load(open('look.json')); R = json.load(open('reel.json'))
SW, SH = round(R['screen']['w'] * R['screen']['dpr']), round(R['screen']['h'] * R['screen']['dpr'])
P = L['pts']
base = Image.open(L['base']).convert('RGB').resize((W, H), Image.LANCZOS); B = np.asarray(base).astype(np.float32)
try:
    d = np.load('assets/map.npz'); assert d['k'].tolist() == [SW, SH] + sum(P, []); MX, MY = d['x'], d['y']
except Exception:
    MX, MY = inverse_map(P, W, H, SW, SH); os.makedirs('assets', exist_ok=True)
    np.savez_compressed('assets/map.npz', x=MX, y=MY, k=np.array([SW, SH] + sum(P, []), float))
m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(polygon(P), fill=255)
if L.get('whiteScreen'):    # an AI-made screen is plain white: follow its exact edge
    lum = np.asarray(base.convert('L')); grow = m.filter(ImageFilter.MaxFilter(9))
    m = Image.fromarray(((lum > 200) & (np.asarray(grow) > 0)).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
SCREEN = np.asarray(m.filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)[..., None] / 255
hsv = np.asarray(base.convert('HSV')).astype(np.float32); hue = hsv[..., 0] * 360 / 255; sat = hsv[..., 1] / 255; val = hsv[..., 2] / 255
h0, h1 = L.get('glowHue', [4, 48])
inh = (hue > h0) & (hue < h1) if h0 < h1 else (hue > h0) | (hue < h1)
g = inh * np.clip((sat - 0.35) / 0.3, 0, 1) * np.clip((val - 0.12) / 0.3, 0, 1) * (1 - SCREEN[..., 0])
GLOW = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
VAL = B.max(2, keepdims=True); GS = L.get('glowStrength', 0.8)

def _shadowed(layer, a=0.55, r=8):
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.putalpha(layer.getchannel('A').point(lambda v: int(v * a)))
    return Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(r)), layer)

def make_header():
    h = L['head']; T = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(T)
    f = ImageFont.truetype(L['font'], 40); fb = ImageFont.truetype(L['fontBold'], 44); LS, gap = 50, 12
    parts = []
    for i, (logo, word) in enumerate(h.get('logos', [])):
        if i: parts.append(('t', '  +  '))
        parts += [('logo', logo), ('t', word)]
    if not parts and h.get('line1'): parts = [('t', h['line1'])]
    ws = [LS + gap if k == 'logo' else d.textlength(v, font=f) for k, v in parts]; x = (W - sum(ws)) / 2
    for (k, v), w in zip(parts, ws):
        if k == 'logo': T.alpha_composite(Image.open(f'assets/logos/{v}.png').convert('RGBA').resize((LS, LS), Image.LANCZOS), (int(x), int(h['y1'] - LS / 2)))
        else: d.text((x, h['y1']), v, font=f, fill=(255, 255, 255, 245), anchor='lm')
        x += w
    if h.get('line2'): d.text((W / 2, h['y2']), h['line2'], font=fb, fill=(255, 255, 255, 255), anchor='mm')
    return _shadowed(T)
HEADER = make_header()
def make_cta():
    T = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(T); f = ImageFont.truetype(L['fontBold'], 60)
    for i, s in enumerate(L['cta']): d.text((W / 2, L['ctaY'] + i * 76), s, font=f, fill=(255, 255, 255, 255), anchor='mm')
    return _shadowed(T, 0.65, 10)
CTA = make_cta()

def screen_tint(S):
    s = S[::8, ::8].reshape(-1, 3); w = (s.max(1) - s.min(1)) / 255 + 0.02
    t = 0.65 * (s * w[:, None]).sum(0) / w.sum() + 0.35 * s.mean(0)
    return t / max(t.max(), 1), float(s.mean() / 255)

def frame(site, t, total, tint=None):
    S = np.asarray(site.convert('RGB') if site.size == (SW, SH) else site.convert('RGB').resize((SW, SH), Image.BICUBIC)).astype(np.float32)
    col, br = tint if tint is not None else screen_tint(S)
    out = B * (1 - GS * GLOW) + VAL * np.asarray(col)[None, None] * (0.5 + 0.6 * br) * GS * GLOW
    out = out * (1 - SCREEN) + (sample(S, MX, MY) * 0.95 + 5) * SCREEN
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert('RGBA'); img.alpha_composite(HEADER)
    a = min(1, max(0, (t - L['ctaIn'] * total) / 0.5))
    if a > 0: c = CTA.copy(); c.putalpha(c.getchannel('A').point(lambda v: int(v * a))); img.alpha_composite(c)
    return img.convert('RGB')
