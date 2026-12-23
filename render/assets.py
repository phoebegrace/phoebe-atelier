"""Crops each garment to its cloth, saves it small, and writes docs/data.js with where the hook is.
For each piece it also saves a mask (red: cloth that takes a print, green: trim) and a map of where every pixel sits
on the flat cloth, so the page can lay any print over the folds.     python3 render/assets.py raw docs"""
import sys, json, os
from PIL import Image, ImageFilter
import numpy as np
raw, docs = sys.argv[1], sys.argv[2]; SCALE, CZ, ROPE_Z = 1.36, -.63, -.010
os.makedirs(docs + '/img', exist_ok=True); meta = {}
for n in ['tee', 'longsleeve', 'dress', 'trousers', 'scarf', 'tote']:
    p = f'{raw}/{n}.png'
    if not os.path.exists(p): print('missing', n); continue
    im = Image.open(p).convert('RGBA'); W, H = im.size; ppm = H / SCALE
    a = im.split()[3].point(lambda v: 255 if v > 8 else 0); l, t, r, b = a.getbbox(); pad = 6
    l, t, r, b = max(0, l - pad), max(0, t - pad), min(W, r + pad), min(H, b + pad); box = (l, t, r, b)
    im.crop(box).save(f'{docs}/img/{n}.webp', quality=90, method=6)
    meta[n] = {'w': r - l, 'h': b - t, 'px': round(W / 2 - l, 1), 'py': round((CZ + SCALE / 2 - ROPE_Z) * ppm - t, 1), 'ppm': round(ppm, 2)}
    Image.open(f'{raw}/{n}_k.png').convert('RGB').crop(box).save(f'{docs}/img/{n}_k.png', optimize=True)
    # cloth coordinates arrive as high byte + low byte per axis; pack both axes at 12 bits each into one picture
    def axis(f):
        d = np.asarray(Image.open(f).convert('RGB').crop(box)).astype(np.float64); return np.clip(np.rint((d[..., 0] + d[..., 1] / 255) / 255 * 4095), 0, 4095).astype(np.uint16)
    u, v = axis(f'{raw}/{n}_u.png'), axis(f'{raw}/{n}_v.png')
    Image.fromarray(np.dstack([u >> 4, ((u & 15) << 4) | (v >> 8), v & 255]).astype(np.uint8), 'RGB').save(f'{docs}/img/{n}_uv.png', optimize=True)
if os.path.exists(raw + '/wall.png'): Image.open(raw + '/wall.png').convert('RGB').filter(ImageFilter.GaussianBlur(3)).save(docs + '/img/wall.jpg', quality=82, optimize=True)
if os.path.exists(raw + '/macro.png'): Image.open(raw + '/macro.png').convert('RGB').save(docs + '/img/macro.jpg', quality=86, optimize=True)
open(docs + '/data.js', 'w').write('// made by render/assets.py: size of each picture, where its hook meets the line, and pixels per metre\nconst GARMENTS = ' + json.dumps(meta) + ';\n')
print(list(meta))
