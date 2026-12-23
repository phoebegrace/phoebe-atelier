"""Crops each garment to its cloth, saves it small, and writes docs/data.js with where the hook is.
python3 render/assets.py raw docs"""
import sys, json, os
from PIL import Image, ImageFilter
raw, docs = sys.argv[1], sys.argv[2]; SCALE, CZ, ROPE_Z = 1.36, -.63, -.010
os.makedirs(docs + '/img', exist_ok=True); meta = {}
for n in ['tee', 'longsleeve', 'dress', 'trousers', 'scarf_red', 'scarf_green', 'scarf_indigo', 'tote']:
    p = f'{raw}/{n}.png'
    if not os.path.exists(p): print('missing', n); continue
    im = Image.open(p).convert('RGBA'); W, H = im.size; ppm = H / SCALE
    a = im.split()[3].point(lambda v: 255 if v > 8 else 0); l, t, r, b = a.getbbox(); pad = 6
    l, t, r, b = max(0, l - pad), max(0, t - pad), min(W, r + pad), min(H, b + pad)
    im.crop((l, t, r, b)).save(f'{docs}/img/{n}.webp', quality=90, method=6)
    pivot = [W / 2 - l, (CZ + SCALE / 2 - ROPE_Z) * ppm - t]
    meta[n] = {'w': r - l, 'h': b - t, 'px': round(pivot[0], 1), 'py': round(pivot[1], 1), 'ppm': round(ppm, 2)}
    m = f'{raw}/{n}_m.png'
    if os.path.exists(m):
        mk = Image.open(m).convert('L').crop((l, t, r, b))
        if mk.getextrema()[1] > 40: mk.save(f'{docs}/img/{n}_m.png', optimize=True); meta[n]['mask'] = True     # the scarf has no dyeable cloth
if os.path.exists(raw + '/wall.png'): Image.open(raw + '/wall.png').convert('RGB').filter(ImageFilter.GaussianBlur(3)).save(docs + '/img/wall.jpg', quality=82, optimize=True)
if os.path.exists(raw + '/macro.png'): Image.open(raw + '/macro.png').convert('RGB').save(docs + '/img/macro.jpg', quality=86, optimize=True)
open(docs + '/data.js', 'w').write('// made by render/assets.py: size of each picture, where its hook meets the line, and pixels per metre\nconst GARMENTS = ' + json.dumps(meta) + ';\n')
print(meta)
