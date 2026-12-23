"""Two backdrops: the sunlit wall behind the line (with palm shadows), and a close look at the patadyong weave."""
import sys, math
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from lib import *
import garments as G
out = sys.argv[1]
if 'wall' in sys.argv:
    s = reset(); box(0, .1, -1, 14, .2, 9, plaster('#efe6d6'), 0)
    before = set(s.objects); lm = leafmat(); bk = wood('#8a7862', '#5f5141', 2, 'z', .9)
    palm(-4.6, -2.4, -4.5, 8.2, lm, bk, 3, 18, 2.6); palm(1.2, -3.2, -5.5, 10.2, lm, bk, 8, 18, 2.8); palm(5.4, -2.2, -4, 7.2, lm, bk, 12, 16, 2.4)
    for o in s.objects:
        if o not in before: o.visible_camera = False
    sky(s, 42, G.SUN, .3, 1.5, 3)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 8; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); o.location = (0, -12, 2.2); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o
    render(out + '/wall.png', 1600, 900, 20, -2.55, 6000)
if 'macro' in sys.argv:
    s = reset(); pl = G.plaid('#a3272f', '#22305c', '#e0a52c', rep=.115)
    K = G.waves(4, 4, .8, 2.6)
    def fn(u, t):
        x = u * .45; y = (t - .5) * .7; z = .035 * G.fold(K, u, t * 2) + .012 * math.sin(y * 14 + u * 3)
        return (x, y, z), (x, y)
    G.sheet('cloth', fn, 120, 120, pl, .002, 2)
    sky(s, 32, G.SUN + 20, .3, 1.5, 4); camera((.3, -.5, .36), (0, -.02, 0), 70, 9)
    render(out + '/macro.png', 1200, 800, 28, -2.2, 6000)
print('EXTRAS DONE')
