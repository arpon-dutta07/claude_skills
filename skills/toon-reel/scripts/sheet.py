"""Tile numbered frames into 8-up contact sheets: sheet.py <dir> <frame> <frame> ..."""
import sys

from PIL import Image, ImageDraw

folder, *frames = sys.argv[1:]
W, H, COLS, GAP, PER = 400, 711, 4, 8, 8

for n, at in enumerate(range(0, len(frames), PER), start=1):
    chunk = frames[at : at + PER]
    rows = (len(chunk) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * W + (COLS + 1) * GAP, rows * H + (rows + 1) * GAP), (30, 30, 30))
    draw = ImageDraw.Draw(sheet)
    for i, frame in enumerate(chunk):
        x = GAP + (i % COLS) * (W + GAP)
        y = GAP + (i // COLS) * (H + GAP)
        sheet.paste(Image.open(f"{folder}/{int(frame):04d}.jpg").resize((W, H)), (x, y))
        draw.rectangle([x, y, x + 64, y + 20], fill=(0, 0, 0))
        draw.text((x + 4, y + 4), frame, fill=(255, 255, 0))
    path = f"{folder}/sheet-{n}.jpg"
    sheet.save(path, quality=85)
    print(path)
