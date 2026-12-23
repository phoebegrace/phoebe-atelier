"""Phoebe Atelier: every garment on its hanger, rendered on a transparent background in pale cloth,
plus a mask of where the cloth is, so the page can dye each piece any colour."""
import sys, math, random, json
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from lib import *

SUN = 238
SCALE, CZ = 1.36, -.63            # metres the picture is tall, and the height of its centre
ROPE_Z = -.010                    # where the line sits inside the hook

def ortho():
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = SCALE
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o)
    o.location = (0, -4, CZ); o.rotation_euler = (math.pi / 2, 0, 0); bpy.context.scene.camera = o; return o

def cloth_mesh(name, V, F, UV, mat, thick=.002, sub=2, offset=-1):
    o = mesh(name, V, F, mat, True); me = o.data
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    uvl = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices: uvl.data[li].uv = UV[me.loops[li].vertex_index]
    for p in me.polygons: p.use_smooth = True
    if thick: mod(o, 'SOLIDIFY', thickness=thick, offset=offset)
    if sub: mod(o, 'SUBSURF', levels=1, render_levels=sub)
    return o

def waves(seed, n, lo=1.2, hi=4.5):
    r = random.Random(seed); return [(r.uniform(lo, hi), r.uniform(0, 6.28), r.uniform(-1.6, 1.6), r.uniform(.5, 1)) for _ in range(n)]
def fold(K, u, t): return sum(a * math.sin(k * math.pi * u + ph + dr * t) for k, ph, dr, a in K) / len(K)

def tube_cloth(name, rings, mat, n=44, seed=1, folds=4, thick=.002, wr=.003, p=2.6, vee=False, klo=1.2, khi=4.5):
    """A garment body or sleeve: flattened loops of cloth stacked from top to hem.
    Each ring: z, hw (half width), hd (half depth), cx, A (fold depth), tilt, drop/dropb (neckline dip front/back)."""
    KF, KB = waves(seed, folds, klo, khi), waves(seed + 50, folds, klo, khi); V = []; UV = []; m = 2 * n; nr = len(rings)
    for j, r in enumerate(rings):
        t = j / (nr - 1)
        for i in range(m):
            front = i < n; q = (i if front else i - n) / n; u = -1 + 2 * q if front else 1 - 2 * q
            prof = max(0, 1 - abs(u) ** p) ** (1 / p); side = -1 if front else 1; A = r.get('A', 0)
            f = fold(KF if front else KB, u, t * 3)
            x = r.get('cx', 0) + u * r['hw']
            y = side * (r['hd'] * prof + A * (f + 1.05) * prof ** .5)
            dip = (1 - abs(u)) if vee else (1 - u * u)
            z = r['z'] + r.get('tilt', 0) * u * r['hw'] - (r.get('drop', 0) if front else r.get('dropb', 0)) * dip + A * .3 * f
            w = noise.noise(Vector((x * 7 + seed, z * 7, side * 3.1)))
            y += side * wr * (w + .3 * noise.noise(Vector((x * 23, z * 23, seed)))) * min(1, prof * 3)
            V.append((x, y, z)); UV.append((x, r['z']))
    F = [(j * m + i, (j + 1) * m + i, (j + 1) * m + (i + 1) % m, j * m + (i + 1) % m) for j in range(nr - 1) for i in range(m)]
    return cloth_mesh(name, V, F, UV, mat, thick)

def sheet(name, fn, nu, nv, mat, thick=.002, sub=2, offset=0):
    V = []; UV = []; q = nu + 1
    for j in range(nv + 1):
        for i in range(nu + 1): pt, uv = fn(i / nu * 2 - 1, j / nv); V.append(pt); UV.append(uv)
    F = [(j * q + i, j * q + i + 1, (j + 1) * q + i + 1, (j + 1) * q + i) for j in range(nv) for i in range(nu)]
    return cloth_mesh(name, V, F, UV, mat, thick, sub, offset)

def over_bar(zb, r, Lf, Lb, hw0, hw1, A, seed, nfold=5, shift=0, wr=.002, crease=0, klo=1.5, khi=5.5):
    """Cloth folded over a bar: a front length, the turn over the bar, a back length."""
    Lt = Lf + math.pi * r + Lb; K = waves(seed, nfold, klo, khi); K2 = waves(seed + 9, nfold, klo, khi)
    def fn(u, t):
        s = t * Lt
        if s < Lf: d = Lf - s; y = -r; z = zb - d; side = -1; down = d / Lf
        elif s < Lf + math.pi * r: a = (s - Lf) / r; y = -r * math.cos(a); z = zb + r * math.sin(a); side = 0; down = 0
        else: d = s - Lf - math.pi * r; y = r; z = zb - d; side = 1; down = d / Lb
        w = hw0 + (hw1 - hw0) * down; f = fold(K if side < 0 else K2, u, down * 2.5); amp = A * min(1, down * 2.2)
        x = u * w + shift * down + amp * .25 * math.cos(u * 9 + seed)
        y += side * amp * (f + 1.1) + side * wr * noise.noise(Vector((x * 9, z * 9, seed)))
        if crease and side: y += side * crease * math.exp(-(u * w / .007) ** 2)
        z += amp * .22 * f * (1 if side else 0)
        return (x, y, z), (u * hw1, s)
    return fn

def plaid(base, wide, thin, white='#f2ecdd', rep=.115, kind='UV', rot=(0, 0, 0)):
    """Patadyong: the same stripes in warp and weft, crossing into checks."""
    m = Mat('plaid', base, .9); m.set('Sheen Weight', .3); m.set('Sheen Roughness', .5)
    sp = m.node('SeparateXYZ'); m.link(m.coord((1 / rep, 1 / rep, 1 / rep), kind, rot), sp.inputs[0]); cols = []
    for ax in (0, 1):
        fr = m.node('Math', operation='FRACT'); m.link(sp.outputs[ax], fr.inputs[0])
        r = m.ramp(fr.outputs[0], [(0, base), (.30, wide), (.52, base), (.58, thin), (.61, base), (.66, white), (.69, base), (.74, thin), (.77, base)])
        r.node.color_ramp.interpolation = 'CONSTANT'; cols.append(r)
    m.link(m.mix(cols[0], cols[1], .5, 'MIX'), m.b.inputs['Base Color'])
    v = m.coord(); w1 = m.node('TexWave', bands_direction='X'); w2 = m.node('TexWave', bands_direction='Z')
    for w in (w1, w2): w.inputs['Scale'].default_value = 120; w.inputs['Distortion'].default_value = 1.5; w.inputs['Detail'].default_value = 2; m.link(v, w.inputs['Vector']); m.bump(w.outputs['Fac'], .35, .001)
    return m.m

def hanger(kind, wd, mt):
    arc = [(.022 * math.cos(math.radians(d)), 0, -.022 + .022 * math.sin(math.radians(d))) for d in range(-40, 181, 20)]
    if kind == 's':                # an S hook for the tote
        tube(arc + [(-.022, 0, -.034), (-.012, 0, -.05), (.012, 0, -.062), (.022, 0, -.078)] + [(.022 * math.cos(math.radians(d)), 0, -.09 + .022 * math.sin(math.radians(d))) for d in range(-20, -221, -20)], .0026, mt, 16); return
    tube(arc + [(-.021, 0, -.034), (-.011, 0, -.052), (0, 0, -.064), (0, 0, -.092)], .0022, mt, 16)
    o = tube([(x, 0, -.088 - .062 * (abs(x) / .21) ** 1.5) for x in [i / 12 * .42 - .21 for i in range(13)]], .012, wd, 16); o.scale = (1, .5, 1)
    if kind == 'bar':
        tube([(-.2, 0, -.238), (.2, 0, -.238)], .008, wd)
        for sx in (-1, 1): tube([(sx * .208, 0, -.15), (sx * .206, 0, -.2), (sx * .2, 0, -.238)], .002, mt)
    if kind == 'notch':
        for sx in (-1, 1): lathe(sx * .1, 0, -.118, rprof(.004, .012, .001), mt, 10)

def build(which, variant=0):
    s = reset(); s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'
    white = fabric('#f3f0e9', .93, 800, .2, .22, .97); wd = wood('#c9a474', '#a98152', 1.4, 'x', .5); mt = metal('#b9b4aa', .28); cloth = []; trim = []
    if which == 'tee':
        hanger('top', wd, mt); g = [1, .9, .75, .5, .25, 0, 0, 0, 0, 0, 0]
        R = [(-.086, .086, .012, 0), (-.102, .132, .013, 0), (-.122, .187, .014, 0), (-.147, .237, .016, 0), (-.178, .262, .02, 0), (-.225, .268, .03, .004),
             (-.31, .262, .046, .012), (-.43, .258, .05, .019), (-.55, .26, .052, .026), (-.66, .262, .052, .032), (-.715, .264, .05, .034)]
        rings = [dict(z=z, hw=hw, hd=hd, A=A, drop=.072 * g[i], dropb=.014 * g[i]) for i, (z, hw, hd, A) in enumerate(R)]
        cloth.append(tube_cloth('body', rings, white, seed=3, wr=.0035))
        top = rings[0]; cloth.append(tube([(u * top['hw'], -sd * (top['hd'] * max(0, 1 - abs(u) ** 2.6) ** (1 / 2.6)) , top['z'] - (top['drop'] if sd > 0 else top['dropb']) * (1 - u * u)) for sd, us in ((1, [i / 16 * 2 - 1 for i in range(17)]), (-1, [1 - i / 16 * 2 for i in range(1, 16)])) for u in us], .0065, white, 8, True))
        for sx in (-1, 1):
            S = [(-.176, .214, .048, .01, 0, 0), (-.205, .226, .076, .018, 0, .1), (-.262, .262, .093, .024, .004, .3), (-.322, .297, .098, .026, .006, .45), (-.37, .326, .098, .026, .007, .56)]
            cloth.append(tube_cloth('sleeve', [dict(z=z, cx=sx * cx, hw=hw, hd=hd, A=A, tilt=sx * tl) for z, cx, hw, hd, A, tl in S], white, n=28, seed=7 + sx, folds=3, wr=.003))
    if which == 'longsleeve':
        hanger('top', wd, mt); g = [1, .9, .75, .5, .25, 0, 0, 0, 0, 0, 0]
        R = [(-.086, .1, .012, 0), (-.102, .14, .013, 0), (-.122, .187, .014, 0), (-.147, .228, .016, 0), (-.178, .245, .02, 0), (-.225, .248, .03, .004),
             (-.31, .242, .044, .011), (-.43, .236, .048, .018), (-.55, .238, .05, .024), (-.64, .24, .05, .028), (-.685, .24, .046, .028)]
        rings = [dict(z=z, hw=hw, hd=hd, A=A, drop=.04 * g[i], dropb=.012 * g[i]) for i, (z, hw, hd, A) in enumerate(R)]
        cloth.append(tube_cloth('body', rings, white, seed=11, wr=.003))
        top = rings[0]; cloth.append(tube([(u * top['hw'], -sd * (top['hd'] * max(0, 1 - abs(u) ** 2.6) ** (1 / 2.6)), top['z'] - (top['drop'] if sd > 0 else top['dropb']) * (1 - u * u)) for sd, us in ((1, [i / 16 * 2 - 1 for i in range(17)]), (-1, [1 - i / 16 * 2 for i in range(1, 16)])) for u in us], .0055, white, 8, True))
        for sx in (-1, 1):
            S = [(-.174, .2, .046, .01, 0, 0), (-.205, .202, .075, .018, 0, .08), (-.28, .234, .082, .024, .004, .15), (-.4, .262, .074, .025, .006, .16), (-.52, .286, .064, .023, .006, .16), (-.64, .306, .055, .021, .005, .16), (-.735, .32, .047, .019, .003, .16), (-.77, .325, .044, .018, .002, .16)]
            cloth.append(tube_cloth('sleeve', [dict(z=z, cx=sx * cx, hw=hw, hd=hd, A=A, tilt=sx * tl) for z, cx, hw, hd, A, tl in S], white, n=24, seed=17 + sx, folds=3, wr=.006))
    if which == 'dress':
        hanger('notch', wd, mt); silk = fabric('#f3f0e9', .5, 2400, .5, .06, .98); g = [1, .8, .5, .2, 0, 0, 0, 0, 0, 0]
        R = [(-.262, .118, .02, 0), (-.3, .152, .04, 0), (-.36, .168, .055, 0), (-.46, .16, .05, .002), (-.56, .158, .05, .005), (-.7, .186, .055, .011), (-.86, .212, .06, .019), (-1.02, .242, .065, .029), (-1.16, .266, .07, .037), (-1.225, .276, .07, .041)]
        rings = [dict(z=z, hw=hw, hd=hd, A=A, drop=.095 * g[i], dropb=.07 * g[i]) for i, (z, hw, hd, A) in enumerate(R)]
        cloth.append(tube_cloth('dress', rings, silk, seed=23, folds=3, wr=.002, vee=True, klo=1., khi=3.2, thick=.0012))
        for sx in (-1, 1): cloth.append(tube([(sx * .1, .004, -.112), (sx * .101, -.006, -.1), (sx * .102, -.012, -.16), (sx * .104, -.016, -.273)], .0026, silk, 8)); cloth.append(tube([(sx * .1, .004, -.112), (sx * .1, .014, -.16), (sx * .1, .018, -.3)], .0026, silk, 8))
    if which == 'trousers':
        hanger('bar', wd, mt); linen = fabric('#f3f0e9', .95, 620, .2, .42, .95)
        cloth.append(sheet('leg', over_bar(-.238, .016, .64, .5, .15, .168, .006, 31, 4, wr=.004, crease=.004), 30, 70, linen, .011))
        cloth.append(sheet('leg2', lambda u, t: (lambda q: ((q[0][0] + .012, q[0][1] + .013 if q[0][1] > 0 else q[0][1] + .012, q[0][2] - .016 * (1 if t < .5 else 0)), q[1]))(over_bar(-.238, .0165, .64, .5, .15, .17, .006, 37, 4, wr=.004)(u, t)), 30, 70, linen, .011))
    if which == 'scarf':
        hanger('bar', wd, mt); cols = [('#a3272f', '#22305c', '#e0a52c'), ('#1f5d49', '#1c2b52', '#d9a441'), ('#27386b', '#8f2a35', '#e7dcc0'), None][variant]
        pl = plaid(*cols) if cols else fabric('#f3f0e9', .93, 700, .25, .3, .97); fr = fabric(cols[0], .95, 400) if cols else pl
        fnA = over_bar(-.238, .011, .55, .82, .15, .22, .03, 41 , 5, shift=-.02); fnB = None
        cloth_o = sheet('scarf', fnA, 60, 150, pl, .0025); strands = []
        r = random.Random(5)
        for t_end in (0, 1):
            for i in range(120):
                u = i / 119 * 2 - 1; (x, y, z), _ = fnA(u, t_end); L = r.uniform(.04, .058); strands.append((x + r.uniform(-.001, .001), y, z - L, .0022, .0022, L + .004, r.uniform(0, 3)))
        fringe = boxes(strands, fr)
        if not cols: cloth.append(cloth_o); trim.append(fringe)
    if which == 'tote':
        hanger('s', wd, mt); canvas = fabric('#f3f0e9', .96, 760, .12, .3, .96)
        R = [(-.375, .186, .03, 0, .014), (-.41, .189, .04, 0, 0), (-.47, .19, .046, 0, 0), (-.6, .19, .05, 0, 0), (-.7, .189, .046, 0, 0), (-.745, .187, .024, 0, 0), (-.76, .185, .004, 0, 0)]
        body = tube_cloth('tote', [dict(z=z, hw=hw, hd=hd, A=A, drop=dp, dropb=dp) for z, hw, hd, A, dp in R], canvas, seed=53, folds=3, thick=.003, wr=.0012, p=5); cloth.append(body)
        band = bpy.data.objects.new('band', body.data.copy()); link(band); bm = bmesh.new(); bm.from_mesh(band.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if not (-.6 <= f.calc_center_median().z <= -.47)], context='FACES'); bm.to_mesh(band.data); bm.free()
        band.data.materials.clear(); band.data.materials.append(plaid('#a3272f', '#22305c', '#e0a52c', rep=.085, kind='Object', rot=(math.pi / 2, 0, 0)))
        mod(band, 'SOLIDIFY', thickness=.004, offset=1); mod(band, 'SUBSURF', levels=1, render_levels=2)
        for sy, sd in ((-.036, 53), (.036, 57)):
            path = [(-.088, -.375), (-.07, -.3), (-.035, -.17), (-.012, -.1), (0, -.086), (.012, -.1), (.035, -.17), (.07, -.3), (.088, -.375)]; V = []; UV = []
            for k, (x, z) in enumerate(path):
                a = path[max(0, k - 1)]; b = path[min(len(path) - 1, k + 1)]; tx, tz = b[0] - a[0], b[1] - a[1]; L = math.hypot(tx, tz); nx, nz = -tz / L, tx / L; yy = sy * abs(x) / .088
                V += [(x - nx * .014, yy, z - nz * .014), (x + nx * .014, yy, z + nz * .014)]; UV += [(0, k), (1, k)]
            cloth.append(cloth_mesh('strap', V, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(path) - 1)], UV, canvas, .003, 2, 0))
    # mask colours: red is dyeable cloth, red plus green is trim (collars, straps, fringe) that takes the look's main colour
    for o in s.objects: o.color = (1, 1, 0, 1) if (o in trim or (o in cloth and (o.type == 'CURVE' or o.name.startswith('strap')))) else (1, 0, 0, 1) if o in cloth else (0, 0, 0, 1)
    sky(s, 40, SUN, .3, 1.5, 4); ortho(); return s

def uvmat(axis):
    """Writes where each point of cloth sits on the flat fabric, as a 16-bit number split over the red and green channels."""
    m = Mat('uv'); e = m.node('Emission'); e.inputs[1].default_value = 1
    c = m.node('TexCoord'); sp = m.node('SeparateXYZ'); m.link(c.outputs['UV'], sp.inputs[0])
    n = m.node('Math', operation='MULTIPLY_ADD'); m.link(sp.outputs[axis], n.inputs[0]); n.inputs[1].default_value = 1 / 1.4 if axis == 0 else 1 / 3; n.inputs[2].default_value = .5 if axis == 0 else 1.4 / 3
    k = m.node('Math', operation='MULTIPLY'); m.link(n.outputs[0], k.inputs[0]); k.inputs[1].default_value = 255
    fl = m.node('Math', operation='FLOOR'); m.link(k.outputs[0], fl.inputs[0]); hi = m.node('Math', operation='DIVIDE'); m.link(fl.outputs[0], hi.inputs[0]); hi.inputs[1].default_value = 255
    fr = m.node('Math', operation='FRACT'); m.link(k.outputs[0], fr.inputs[0])
    cb = m.node('CombineXYZ'); m.link(hi.outputs[0], cb.inputs[0]); m.link(fr.outputs[0], cb.inputs[1]); m.link(cb.outputs[0], e.inputs[0]); m.link(e.outputs[0], m.out.inputs[0]); return m.m

if __name__ == '__main__' and sys.argv[1] == 'passes':        # python garments.py passes OUT W H name...: mask and cloth-coordinate passes only
    out, w, h = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    for name in sys.argv[5:]:
        s = build(name, 3 if name == 'scarf' else 0); s.render.resolution_x = w; s.render.resolution_y = h; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.render.image_settings.file_format = 'PNG'
        if name == 'scarf': render(f'{out}/scarf.png', w, h, 30, -2.3, 6000)
        flat(f'{out}/{name}_k.png', override('mask'), 100); flat(f'{out}/{name}_u.png', uvmat(0), 100, True); flat(f'{out}/{name}_v.png', uvmat(1), 100, True)
        print('PASSES', name, flush=True)
    sys.exit()
if __name__ == '__main__':
    out, w, h, sa, ex = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
    for name in sys.argv[6:]:
        which, _, var = name.partition('_'); v = {'': 0, 'red': 0, 'green': 1, 'indigo': 2}[var]
        build(which, v); render(f'{out}/{name}.png', w, h, sa, ex, 6000)
        if not var or var == 'red': flat(f'{out}/{name}_m.png', override('mask'), 100)
        print('DONE', name, flush=True)
