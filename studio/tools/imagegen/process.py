"""Process generated originals into the web files PLAN-v4-photo.md 3.3 names.

    python3 -I process.py <photo-src/slug dir> <work/slug/img dir> <quality>

Originals: hero-01.png hero-01-tall.png hero-02.png hero-03.png intro-tall.png thumbs-strip.png
and the three card images (room-* or menu-*). Missing originals are skipped.
"""
import sys, os, glob
from PIL import Image

src, out, q = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(out, exist_ok=True)
CAPS = {}

def crop_ratio(im, rw, rh):
    w, h = im.size
    if w * rh > h * rw:  # too wide
        nw = h * rw // rh
        x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = w * rh // rw
    y = (h - nh) // 2
    return im.crop((0, y, w, y + nh))

def save(im, name, width, quality, cap_kb):
    w, h = im.size
    if w < width:
        width = w  # never upscale
    nh = round(h * width / w)
    r = im.resize((width, nh), Image.LANCZOS) if width != w else im
    path = os.path.join(out, f"{name}-{width}.webp")
    qq = quality
    while True:
        r.save(path, "WEBP", quality=qq, method=6)
        kb = os.path.getsize(path) / 1024
        if kb <= cap_kb or qq <= 60:
            break
        qq -= 4
    print(f"{os.path.basename(path)} {width}x{nh} {kb:.0f}KB q{qq}")
    return width

def load(name):
    p = os.path.join(src, name + ".png")
    if not os.path.exists(p):
        return None
    im = Image.open(p).convert("RGB")
    im.info.pop("exif", None)
    return im

for name in ["hero-01", "hero-02", "hero-03"]:
    im = load(name)
    if im is None: continue
    im = crop_ratio(im, 3, 2)
    save(im, name, 1536, q, 320); save(im, name, 800, q, 110)

for name, big, small, cb, cs in [("hero-01-tall", 1024, 640, 260, 110), ("intro-tall", 1024, 640, 240, 100)]:
    im = load(name)
    if im is None: continue
    im = crop_ratio(im, 2, 3)
    save(im, name, big, q, cb); save(im, name, small, q, cs)

for p in sorted(glob.glob(os.path.join(src, "room-*.png")) + glob.glob(os.path.join(src, "menu-*.png"))):
    name = os.path.splitext(os.path.basename(p))[0]
    im = crop_ratio(load(name), 3, 2)
    save(im, name, 960, q, 130); save(im, name, 560, q, 55)

im = load("thumbs-strip")
if im is not None:
    im = crop_ratio(im, 3, 2)
    w, h = im.size
    third = w // 3
    for i in range(3):
        piece = im.crop((i * third, 0, (i + 1) * third, h))
        pw, ph = piece.size
        s = min(pw, ph)
        piece = piece.crop(((pw - s) // 2, (ph - s) // 2, (pw - s) // 2 + s, (ph - s) // 2 + s))
        save(piece, f"thumb-{i + 1}", 400, q, 35)
# single thumbs generated separately (thumb-1.png ...) override the strip
for i in range(1, 4):
    im = load(f"thumb-{i}")
    if im is not None:
        save(crop_ratio(im, 1, 1), f"thumb-{i}", 400, q, 35)
