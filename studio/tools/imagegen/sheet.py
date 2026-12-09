"""sheet.py <slug> <out.jpg> : contact sheet of photo-src/<slug>/*.png with names"""
import sys, glob, os
from PIL import Image, ImageDraw
slug, out = sys.argv[1], sys.argv[2]
files = sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'photo-src', slug, '*.png')))
H = 360; pad = 8; row_w = 1600
tiles = []
for f in files:
    im = Image.open(f).convert('RGB'); w = round(im.width * H / im.height)
    t = im.resize((w, H)); d = ImageDraw.Draw(t); d.rectangle([0, 0, 260, 26], fill=(0, 0, 0)); d.text((6, 6), os.path.basename(f), fill=(255, 255, 255))
    tiles.append(t)
rows, cur, x = [], [], 0
for t in tiles:
    if x + t.width > row_w and cur: rows.append(cur); cur, x = [], 0
    cur.append(t); x += t.width + pad
if cur: rows.append(cur)
sheet = Image.new('RGB', (row_w, len(rows) * (H + pad)), (255, 255, 255))
for r, row in enumerate(rows):
    x = 0
    for t in row: sheet.paste(t, (x, r * (H + pad))); x += t.width + pad
sheet.save(out, quality=82); print(len(files), 'images')
