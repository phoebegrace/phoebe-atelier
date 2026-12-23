// Phoebe Atelier. A clothesline you can drag: every piece hangs from it, swings, and opens up close on the same page.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const peso = n => '₱' + n.toLocaleString('en-PH');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');          // typed text goes into the page as text, never as markup
const G = window.gsap, ST = window.ScrollTrigger;          // GSAP drives the motion; without it the page still works, just plainer
if (G && ST) G.registerPlugin(ST);

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const CARE = 'Wash cool, inside out, with like colours. Dry on a line in the shade and iron while a little damp.';
const SHIP = 'Sample terms: delivery in 3 to 5 working days, free over ₱5,000. Returns within 14 days if unworn.';
const C = { ink: '#16161a', chalk: '#f4f1e8', cobalt: '#1f3fd1', tang: '#ff6a1f', pink: '#ff4f9a', blush: '#ffc4dc', lime: '#cdee4a', emerald: '#0e7a54', lilac: '#b7a4f5', butter: '#ffdf70', tomato: '#e23d28', plum: '#5b2a5e' };
const RED = ['#a3272f', '#22305c', '#e0a52c', '#f2ecdd'], FOREST = ['#1f5d49', '#1c2b52', '#d9a441', '#f2ecdd'], INDIGO = ['#27386b', '#8f2a35', '#e7dcc0', '#f2ecdd'];
// every piece comes in several looks: [name, print, colours, settings for the print, which colour the trim takes]
const PRODUCTS = [
  { id: 'tee', img: 'tee', name: 'The Boxy Tee', price: 1850, kind: 'Heavy cotton jersey', len: .72,
    blurb: 'Cut wide and a little short, in a jersey heavy enough to carry a loud print.',
    fabric: '260 gsm combed cotton jersey, garment washed so it will not shrink again.', fit: 'Boxy, with a dropped shoulder. Take your usual size.', sizes: SIZES,
    looks: [['Colour block, tangerine and pink', 'block', [C.tang, C.pink, C.cobalt], { k: .55, at: -.36, at2: -.56 }, 2], ['Breton stripe, ink on chalk', 'stripe', [C.chalk, C.ink], { p: .034, w: .013 }, 1],
      ['Polka dot, ink on lime', 'dots', [C.lime, C.ink], { p: .062, r: .014 }, 1], ['Patadyong check, red', 'weave', RED, { rep: .115 }], ['Cobalt', 'solid', [C.cobalt]]] },
  { id: 'longsleeve', img: 'longsleeve', name: 'The Long Sleeve', price: 2250, kind: 'Fine cotton knit', len: .78,
    blurb: 'A close knit with a neat round neck, in stripes, checks or one strong colour.',
    fabric: 'Fine gauge cotton knit with ribbed cuffs. Stripes and checks are knitted in, not printed.', fit: 'Easy through the body, long in the sleeve. Take your usual size.', sizes: SIZES,
    looks: [['Breton stripe, tomato on blush', 'stripe', [C.blush, C.tomato], { p: .036, w: .014 }, 1], ['Awning stripe, cobalt and chalk', 'awning', [C.chalk, C.cobalt], { p: .07, w: .035 }, 1],
      ['Gingham, emerald', 'gingham', [C.chalk, C.emerald], { p: .036 }, 1], ['Hot pink', 'solid', [C.pink]], ['Ink', 'solid', [C.ink]]] },
  { id: 'dress', img: 'dress', name: 'The Slip Dress', price: 4200, kind: 'Washed cupro', len: 1.22,
    blurb: 'Cut on the bias, so the cloth falls in one long line and moves when you do.',
    fabric: 'Washed cupro with a soft sheen, fine straps and a clean V neck.', fit: 'Skims the body and widens to the hem. Between sizes, take the smaller.', sizes: SIZES.slice(0, 4),
    looks: [['Palm print, emerald on lilac', 'palms', [C.lilac, C.emerald, '#0a4a36'], { s: .17 }, 1], ['Polka dot, chalk on tomato', 'dots', [C.tomato, C.chalk], { p: .07, r: .017 }],
      ['Sunset block', 'block', [C.tang, C.pink, C.plum], { k: -.7, at: -.62, at2: -.92 }], ['Palm print, ink on butter', 'palms', [C.butter, C.ink, '#44444c'], { s: .17 }, 1], ['Cobalt', 'solid', [C.cobalt]]] },
  { id: 'trousers', img: 'trousers', name: 'The Wide Trouser', price: 3400, kind: 'Linen', len: .86,
    blurb: 'High on the waist and wide through the leg, pressed with a crease down the front.',
    fabric: 'Midweight linen, yarn dyed, that softens with every wash.', fit: 'Sits at the natural waist. Take your usual size.', sizes: SIZES,
    looks: [['Awning stripe, emerald and butter', 'awning', [C.butter, C.emerald], { p: .06, w: .03 }], ['Gingham, cobalt', 'gingham', [C.chalk, C.cobalt], { p: .04 }],
      ['Tomato', 'solid', [C.tomato]], ['Pinstripe, chalk on ink', 'awning', [C.ink, C.chalk], { p: .03, w: .004 }]] },
  { id: 'scarf', img: 'scarf', name: 'The Patadyong Scarf', price: 2400, kind: 'Handwoven cotton', len: 1.12,
    blurb: 'Checked cloth woven by hand on a wooden loom in Bugasong, Antique, finished with a fringe.',
    fabric: 'Handwoven cotton patadyong, about 50 by 150 centimetres. Checks vary a little from loom to loom.', fit: 'One size. Wear it at the neck, over the shoulders or tied at the waist.', sizes: ['One size'],
    looks: [['Patadyong, Madja-as red', 'weave', RED, { rep: .115 }], ['Patadyong, forest', 'weave', FOREST, { rep: .115 }], ['Patadyong, indigo', 'weave', INDIGO, { rep: .115 }], ['Patadyong, tangerine and pink', 'weave', [C.tang, C.pink, C.cobalt, C.chalk], { rep: .115 }]] },
  { id: 'tote', img: 'tote', name: 'The Market Tote', price: 1650, kind: 'Canvas and patadyong', len: .78,
    blurb: 'Heavy canvas, long handles and one band of handwoven check across the front.',
    fabric: 'Dyed cotton canvas with a band of handwoven patadyong. Holds a laptop and a day of market shopping.', fit: 'One size, 38 by 40 centimetres.', sizes: ['One size'],
    looks: [['Lime', 'solid', [C.lime]], ['Tangerine', 'solid', [C.tang]], ['Awning stripe, ink and chalk', 'awning', [C.chalk, C.ink], { p: .07, w: .035 }, 1], ['Ink', 'solid', [C.ink]]] },
];

const state = { open: null, bag: [], step: 'bag', qty: 1 };
const hero = $('#line'), track = $('#track'), sheet = $('#sheet'), rope = $('#rope'), rx = rope.getContext('2d');

/* ---------- pictures and prints ---------- */
const picture = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
const pixels = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const fr = x => x - Math.floor(x), E = .0013;          // E is about one pixel of cloth, used to soften a print's edges
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const band = (x, p, w) => { const f = fr(x / p) * p; return ss(0, 2 * E, f) * (1 - ss(w - E, w + E, f)); };     // 1 inside a stripe of width w every p metres
const seq = f => f < .30 ? 0 : f < .52 ? 1 : f < .58 ? 0 : f < .61 ? 2 : f < .66 ? 0 : f < .69 ? 3 : f < .74 ? 0 : f < .77 ? 2 : 0;
// a print is a rule: given a point on the flat cloth (u across, v down, in metres) it returns that point's colour
const PRINTS = {
  solid: (u, v, c) => c[0],
  stripe: (u, v, c, o) => mixc(c[0], c[1], band(v + 5, o.p, o.w)),
  awning: (u, v, c, o) => mixc(c[0], c[1], band(u + 5 + o.w / 2, o.p, o.w)),
  gingham: (u, v, c, o) => mixc(c[0], c[1], (band(u + 5, o.p, o.p / 2) + band(v + 5, o.p, o.p / 2)) / 2),
  dots: (u, v, c, o) => { const row = Math.floor(v / (o.p * .87)), dx = fr((u + (row & 1 ? o.p / 2 : 0)) / o.p) * o.p - o.p / 2, dy = fr(v / (o.p * .87)) * o.p * .87 - o.p * .435; return mixc(c[1], c[0], ss(o.r - E, o.r + E, Math.hypot(dx, dy))); },
  block: (u, v, c, o) => { const d = v + o.k * u; return c[2] ? mixc(mixc(c[2], c[1], ss(o.at2 - E, o.at2 + E, d)), c[0], ss(o.at - E, o.at + E, d)) : mixc(c[1], c[0], ss(o.at - E, o.at + E, d)); },
  weave: (u, v, c, o) => { const a = c[seq(fr(u / o.rep + 9.13))], b = c[seq(fr(v / o.rep + 9.4))]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; },    // warp and weft cross
  palms: (u, v, c, o) => { const s = o.s, i = Math.floor(u / s), j = Math.floor(v / s), x = u - (i + .5) * s, y = v - (j + .5) * s, a = fr(Math.sin(i * 127.1 + j * 311.7) * 43758.5453) * 6.283;
    for (const [off, L, W, k] of [[0, .46, .16, 1], [2.3, .36, .12, 2]]) { const cb = Math.cos(a + off), sb = Math.sin(a + off), lx = x * cb + y * sb - s * .06, ly = -x * sb + y * cb;
      if ((lx / (L * s)) ** 2 + (ly / (W * s)) ** 2 < 1) { if (Math.abs(ly) < s * .007) return c[0]; if (!(fr(lx / (s * .055)) < .24 && Math.abs(ly) > W * s * .22)) return c[k]; } }
    return c[0]; },
};
async function prepare(p) {
  p.meta = GARMENTS[p.img]; p.ci = 0; p.si = p.sizes.length > 1 ? 2 : 0; p.theta = 0; p.omega = 0;
  p.looks = p.looks.map(([name, print, cols, o, trim]) => ({ name, print, c: cols.map(rgb), o: o || {}, trim: trim || 0 }));
  const [im, k, uv] = await Promise.all([picture(`img/${p.img}.webp`), ...['_k', '_uv'].map(x => picture(`img/${p.img}${x}.png`).catch(() => null))]);
  p.canvas.width = im.width; p.canvas.height = im.height;
  try { p.base = pixels(im); p.mask = pixels(k).data; p.uv = pixels(uv).data; paint(p); }
  catch (err) {                      // the cloth cannot be read here (a locked-down frame, or a picture that did not arrive): the piece still hangs on the line in its plain cloth, and offers no looks
    p.base = null; console.warn('Showing', p.id, 'in plain cloth:', err);
    try { p.canvas.getContext('2d').drawImage(im, 0, 0); } catch { p.canvas.style.background = `url(img/${p.img}.webp) center/100% 100% no-repeat`; }          // and if the canvas will not even draw, the picture goes behind it
  }
}
function dress(p, li) {            // lay a look over the pale cloth: the print follows the folds, the render supplies light and shadow
  const L = p.looks[li], f = PRINTS[L.print], cols = L.c, o = L.o, trim = cols[L.trim], out = new ImageData(new Uint8ClampedArray(p.base.data), p.base.width, p.base.height), d = out.data, m = p.mask, uv = p.uv;
  for (let i = 0; i < d.length; i += 4) {
    const k = m[i] / 255; if (k < .02) continue;
    const u = ((uv[i] << 4) | (uv[i + 1] >> 4)) / 4095 * 1.4 - .7, v = (((uv[i + 1] & 15) << 8) | uv[i + 2]) / 4095 * 3 - 1.4, t = Math.min(1, m[i + 1] / 255 / k);
    let c = t > .98 ? trim : f(u, v, cols, o); if (t > .02 && t <= .98) c = mixc(c, trim, t);
    const R = d[i], G = d[i + 1], B = d[i + 2], hi = Math.max(0, (R + G + B) / 765 - .8) * 5, shine = hi * hi * 30 * (1 - (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255);
    d[i] = R + (R * c[0] / 236 + shine - R) * k; d[i + 1] = G + (G * c[1] / 236 + shine - G) * k; d[i + 2] = B + (B * c[2] / 236 + shine - B) * k;
  }
  return out;
}
function paint(p) { p.canvas.getContext('2d').putImageData(dress(p, p.ci), 0, 0); }
function swatch(L) {               // a small flat sample of a look, for its button
  const n = 48, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), f = PRINTS[L.print], mid = L.o.at ?? -.4;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const col = f((i / n - .5) * .2, mid + (.5 - j / n) * .2 * (L.print === 'block' ? 2.2 : 1), L.c, L.o), q = (j * n + i) * 4; im.data[q] = col[0]; im.data[q + 1] = col[1]; im.data[q + 2] = col[2]; im.data[q + 3] = 255; }
  x.putImageData(im, 0, 0); return c.toDataURL('image/png');
}
function thumb(p) { if (!p.base) return `img/${p.img}.webp`; const c = document.createElement('canvas'), k = 160 / p.canvas.height; c.width = Math.round(p.canvas.width * k); c.height = 160; c.getContext('2d').drawImage(p.canvas, 0, 0, c.width, c.height); return c.toDataURL('image/png'); }

/* ---------- the line ---------- */
let S = 500, ropeY = 150, trackW = 0, maxPan = 0, pan = 0, panV = 0, lastPan = 0, lastV = 0, vw = 0, vh = 0, dirty = true;
const sagAt = x => ropeY + 30 * 4 * clamp(x / trackW, 0, 1) * (1 - clamp(x / trackW, 0, 1));
track.innerHTML = PRODUCTS.map((p, i) => `<div class="g" data-i="${i}"><button class="g-hit" data-i="${i}" aria-label="${p.name}, ${peso(p.price)}. Open details."><canvas></canvas></button></div><p class="g-label" data-i="${i}"><b>${p.name.replace('The ', '')}</b>${peso(p.price)}</p>`).join('');
PRODUCTS.forEach((p, i) => { p.el = $(`.g[data-i="${i}"]`); p.btn = $('.g-hit', p.el); p.canvas = $('canvas', p.el); p.label = $(`.g-label[data-i="${i}"]`); p.rot = G && G.quickSetter(p.btn, 'rotation', 'deg'); });
const setTrack = G && G.quickSetter(track, 'x', 'px');
function layout() {
  vw = hero.clientWidth; vh = hero.clientHeight; const small = vw < 760;
  ropeY = small ? 104 : clamp(vh * .15, 112, 170);
  S = Math.min((vh - ropeY - (small ? 240 : 152)) / 1.25, small ? vw * 1.0 : 590);
  const gap = small ? (vw < S * 1.84 ? vw * .9 : S * .92) : S * .9, pad = small ? vw / 2 : Math.max(vw * .2, S * .62);          // a phone too narrow for two pieces shows one at a time, so no neighbour or its tag is cut by the edge
  trackW = pad * 2 + (PRODUCTS.length - 1) * gap; maxPan = Math.max(0, trackW - vw); pan = clamp(pan, 0, maxPan);
  PRODUCTS.forEach((p, i) => {
    if (!p.meta) return; const k = S / p.meta.ppm, w = p.meta.w * k, h = p.meta.h * k, px = p.meta.px * k, py = p.meta.py * k;
    p.x = pad + i * gap; p.y = sagAt(p.x) + 3; p.L = (.3 + .45 * p.len) * S;
    Object.assign(p.el.style, { left: p.x - px + 'px', top: p.y - py + 'px', width: w + 'px', height: h + 'px' });
    if (G) G.set(p.btn, { transformOrigin: `${px}px ${py}px` }); else p.btn.style.transformOrigin = `${px}px ${py}px`;
    Object.assign(p.label.style, { left: p.x + 'px', top: Math.min(p.y - py + h + 10, vh - 150) + 'px' });
  });
  const r = Math.min(devicePixelRatio || 1, 2); rope.width = vw * r; rope.height = vh * r; rx.setTransform(r, 0, 0, r, 0, 0);
  if (state.open != null) place(PRODUCTS[state.open], false);
  dirty = true;
}
function drawRope() {
  rx.clearRect(0, 0, vw, vh);
  const pts = [[-60, ropeY - 6], ...PRODUCTS.filter(p => p.meta).map(p => [p.x, p.y]), [trackW + 60, ropeY - 6]].map(([x, y]) => [x - pan, y]);
  const path = (dx, dy) => { rx.beginPath(); rx.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; rx.quadraticCurveTo((a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + 5 + dy, b[0] + dx, b[1] + dy); } };
  rx.lineCap = 'round'; rx.setLineDash([]);
  path(12, 17); rx.strokeStyle = 'rgba(61,42,20,.13)'; rx.lineWidth = 5; rx.stroke();            // the line's shadow on the wall
  path(0, 0); rx.strokeStyle = '#6b5539'; rx.lineWidth = 4.4; rx.stroke();
  rx.setLineDash([4, 5]); rx.lineDashOffset = pan; path(0, -.6); rx.strokeStyle = '#cdb68e'; rx.lineWidth = 1.7; rx.stroke(); rx.setLineDash([]);
  for (const [x, y] of [pts[0], pts[pts.length - 1]]) {                                          // the hooks in the wall
    rx.fillStyle = 'rgba(61,42,20,.16)'; rx.beginPath(); rx.arc(x + 9, y + 12, 11, 0, 7); rx.fill();
    rx.fillStyle = '#8a8378'; rx.beginPath(); rx.arc(x, y, 10, 0, 7); rx.fill(); rx.fillStyle = '#c9c3b8'; rx.beginPath(); rx.arc(x - 2, y - 2, 5, 0, 7); rx.fill();
  }
}
let last = 0, seen = true, breeze = 0;
function frame(now) {
  const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; if (!seen) return;
  if (!drag && Math.abs(panV) > 2) { pan += panV * (1 - Math.exp(-3.2 * dt)) / 3.2; panV *= Math.exp(-3.2 * dt); if (pan < 0 || pan > maxPan) { pan = clamp(pan, 0, maxPan); panV = 0; } dirty = true; }
  const v = (pan - lastPan) / dt, acc = clamp((v - lastV) / dt, -9000, 9000); lastPan = pan; lastV = v; breeze += dt;
  if (dirty) { if (G) setTrack(-pan); else track.style.transform = `translate3d(${-pan}px,0,0)`; drawRope(); dirty = false; }
  if (calm) return;
  PRODUCTS.forEach((p, i) => {
    if (!p.meta) return; const open = state.open === i;
    const wind = .012 * Math.sin(breeze * .9 + i * 1.7) + .006 * Math.sin(breeze * 2.3 + i);
    const a = -(open ? 9 : 16) * Math.sin(p.theta - wind) - (open ? 2.4 : 1.25) * p.omega + (open ? 0 : acc / p.L * .5 * Math.cos(p.theta));
    p.omega += a * dt; p.theta = clamp(p.theta + p.omega * dt, -.62, .62);
    if (Math.abs(p.theta) > .0004 || Math.abs(p.omega) > .0004) { if (G) p.rot(-p.theta * 57.2958); else p.btn.style.transform = `rotate(${-p.theta}rad)`; }
  });
}
const setPan = v => { pan = clamp(v, 0, maxPan); dirty = true; };
const glide = to => { panV = (clamp(to, 0, maxPan) - pan) * 3.2; };          // a push that coasts to rest on the given place
const bring = i => { const p = PRODUCTS[i]; if (p.x - pan < vw * .18 || p.x - pan > vw * .82) glide(p.x - vw / 2); };

let drag = null;
hero.addEventListener('pointerdown', e => {
  if (state.open != null || e.target.closest('.ui') || e.button) return;
  drag = { x: e.clientX, pan, moved: 0, hit: e.target.closest('.g-hit'), px: e.clientX, t: performance.now(), v: 0 }; panV = 0;
});
addEventListener('pointermove', e => {
  if (!drag) return; const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx));
  if (drag.moved > 6) { hero.classList.add('dragging'); setPan(drag.pan - dx); }
  const now = performance.now(), dt = Math.max(1, now - drag.t); drag.v = drag.v * .6 + (-(e.clientX - drag.px) / dt * 1000) * .4; drag.px = e.clientX; drag.t = now;
});
const drop = e => { if (!drag) return; const d = drag; drag = null; hero.classList.remove('dragging');
  if (d.moved <= 6 && d.hit && e.type === 'pointerup') openPiece(+d.hit.dataset.i); else if (d.moved > 6 && !calm) panV = clamp(d.v, -2600, 2600); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
hero.addEventListener('wheel', e => { if (state.open != null || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return; e.preventDefault(); setPan(pan + e.deltaX); }, { passive: false });
track.addEventListener('pointermove', e => { const b = e.target.closest('.g-hit'); if (!b || drag || state.open != null || e.pointerType !== 'mouse') return; PRODUCTS[+b.dataset.i].omega += clamp(e.movementX, -40, 40) * .0022; });
track.addEventListener('click', e => { const b = e.target.closest('.g-hit'); if (b && e.detail === 0) openPiece(+b.dataset.i); });    // keyboard: Enter or Space
track.addEventListener('focusin', e => { const b = e.target.closest('.g-hit'); if (b && state.open == null) bring(+b.dataset.i); });
track.addEventListener('keydown', e => { const b = e.target.closest('.g-hit'), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !d || state.open != null) return; e.preventDefault(); PRODUCTS[clamp(+b.dataset.i + d, 0, PRODUCTS.length - 1)].btn.focus({ preventScroll: true }); });
const step = d => {                   // wide screens slide most of a screenful; a phone moves one piece, counted from where the line is about to rest
  if (!maxPan) return; if (vw >= 760) return glide(pan + d * Math.max(280, vw * .6));
  const at = PRODUCTS.filter(p => p.meta).map(p => p.x - vw / 2), rest = pan + panV / 3.2, i = at.reduce((b, x, j) => Math.abs(x - rest) < Math.abs(at[b] - rest) ? j : b, 0);
  glide(at[clamp(i + d, 0, at.length - 1)]);
};
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
let lastY = scrollY;
addEventListener('scroll', () => { const dy = clamp(scrollY - lastY, -80, 80); lastY = scrollY; PRODUCTS.forEach((p, i) => { p.omega += dy * .0011 * (i % 2 ? 1 : -1); }); }, { passive: true });
new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(hero);
const bar = $('.top'); let barY = scrollY;
const solid = () => {                 // past the wall the bar gets a ground, steps aside as you read down, and returns when you scroll up
  const past = scrollY > hero.offsetHeight - $('.hint').offsetHeight - 130; bar.classList.toggle('solid', past);
  bar.classList.toggle('away', past && scrollY > barY + 4 && bag.hidden); if (Math.abs(scrollY - barY) > 4) barY = scrollY;
};
addEventListener('scroll', solid, { passive: true });
addEventListener('resize', layout);

/* ---------- a piece, up close ---------- */
function place(p, animate) {            // bring the piece off the line into the open space beside its details
  p.theta = p.omega = 0;
  if (G) { G.killTweensOf(p.el); G.set(p.el, { x: 0, y: 0, scale: 1 }); p.rot(0); }
  else { p.el.classList.toggle('fly', animate && !calm); p.el.style.transform = ''; p.btn.style.transform = ''; }
  const s = $('#slot').getBoundingClientRect(), r = p.el.getBoundingClientRect(), k = Math.min(s.width / r.width, s.height / r.height, 2.4);
  const dx = s.left + s.width / 2 - r.left - r.width / 2, dy = s.top + s.height / 2 - r.top - r.height / 2;
  if (G) G.to(p.el, { x: dx, y: dy, scale: k, duration: animate && !calm ? 1 : 0, ease: 'expo.out' });
  else p.el.style.transform = `translate(${dx}px, ${dy}px) scale(${k})`;
  if (animate) p.omega = 1.1;           // it swings once as it arrives
}
function back(p) {
  p.el.classList.remove('on');
  if (G) { G.killTweensOf(p.el); G.to(p.el, { x: 0, y: 0, scale: 1, duration: calm ? 0 : .85, ease: 'power3.inOut' }); }
  else { p.el.classList.add('fly'); p.el.style.transform = ''; }
  p.omega = (Math.random() - .5) * 1.6;
}
function openPiece(i) {
  if (state.open === i) return; if (state.open != null) back(PRODUCTS[state.open]);
  const p = PRODUCTS[i]; state.open = i; PRODUCTS.forEach((q, j) => { q.btn.tabIndex = j === i ? 0 : -1; }); state.qty = 1; panV = 0; hero.classList.add('is-open'); p.el.classList.add('on'); place(p, true);
  fill(p); sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('in')); $('#sheet h2').focus({ preventScroll: true });
  if (G && !calm) G.from('#sheet > *:not(.sheet-nav)', { y: 24, opacity: 0, duration: .6, stagger: .05, delay: .28, ease: 'power3.out', clearProps: 'all' });
}
function closePiece() {
  if (state.open == null) return; const p = PRODUCTS[state.open]; back(p); state.open = null; PRODUCTS.forEach(q => { q.btn.tabIndex = 0; }); hero.classList.remove('is-open'); sheet.classList.remove('in');
  setTimeout(() => { if (state.open == null) sheet.hidden = true; }, calm ? 0 : 700); p.btn.focus({ preventScroll: true });
}
const sizeFor = (h, build, loose, n) => clamp((h < 158 ? 0 : h < 166 ? 1 : h < 174 ? 2 : h < 182 ? 3 : 4) + build + loose, 0, n - 1);
function fill(p) {
  const one = p.sizes.length === 1, look = p.looks[p.ci];
  sheet.innerHTML = `<div class="sheet-nav"><button data-go="-1">Previous piece</button><button data-go="1">Next piece</button><button class="x" data-close>Close</button></div>
    <p class="kind">${p.kind}</p><h2 tabindex="-1">${p.name}</h2><p class="price">${peso(p.price)}</p><p class="blurb">${p.blurb}</p>
    ${p.base ? `<fieldset><legend>Look: <b id="colName">${look.name}</b></legend><div class="sw">${p.looks.map((c, j) => `<button data-c="${j}" style="background-image:url(${c.sw ||= swatch(c)})" aria-label="${c.name}" aria-pressed="${j === p.ci}"></button>`).join('')}</div></fieldset>` : ''}
    <fieldset><legend>Size${one ? '' : ': <b id="szName">' + p.sizes[p.si] + '</b>'}</legend><div class="sz">${p.sizes.map((s, j) => `<button data-s="${j}" aria-pressed="${j === p.si}">${s}</button>`).join('')}${one ? '' : '<button class="linkbtn" data-find>Find my size</button>'}</div></fieldset>
    <div class="buy"><div class="qty"><button data-q="-1" aria-label="One fewer">−</button><span id="qty" aria-live="polite">1</span><button data-q="1" aria-label="One more">+</button></div><button class="add" data-add><span>Add to bag</span><span id="addPrice">${peso(p.price)}</span></button></div>
    <details open><summary>Fabric and fit</summary><p>${p.fabric} ${p.fit}</p></details><details><summary>Care</summary><p>${CARE}</p></details><details><summary>Delivery and returns</summary><p>${SHIP}</p></details>`;
}
sheet.addEventListener('click', e => {
  e.stopPropagation();                  // a click in here must not count as a click on the wall behind
  const p = PRODUCTS[state.open], t = e.target.closest('button'); if (!p || !t) return; const d = t.dataset;
  if ('close' in d) return closePiece();
  if (d.go) return openPiece((state.open + +d.go + PRODUCTS.length) % PRODUCTS.length);
  if (d.c) { p.ci = +d.c; paint(p); $$('[data-c]', sheet).forEach(b => b.setAttribute('aria-pressed', b === t)); $('#colName').textContent = p.looks[p.ci].name; }
  if (d.s) { p.si = +d.s; $$('[data-s]', sheet).forEach(b => b.setAttribute('aria-pressed', b === t)); const n = $('#szName'); if (n) n.textContent = p.sizes[p.si]; }
  if (d.q) { state.qty = clamp(state.qty + +d.q, 1, 9); $('#qty').textContent = state.qty; $('#addPrice').textContent = peso(p.price * state.qty); }
  if ('find' in d) { const h = (told || $('#fh').value !== $('#fh').defaultValue) && height();          // only from details the visitor has given or been shown; until then, take them to the finder
    if (!h) { told = true; $('#finder').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); $('#fh').focus({ preventScroll: true }); return toast('Tell us your height here and we will suggest a size.'); }
    const i = sizeFor(h, +$('#fb').value, +$('#ff').value, p.sizes.length); p.si = i; $$('[data-s]', sheet).forEach((b, j) => b.setAttribute('aria-pressed', j === i)); $('#szName').textContent = p.sizes[i]; toast(`From your details below, we suggest ${p.sizes[i]}.`); }
  if ('add' in d) addToBag(p);
});
hero.addEventListener('click', e => { if (state.open != null && !e.target.closest('.ui,.g.on')) closePiece(); });

/* ---------- the bag ---------- */
const bag = $('#bag'), scrim = $('#scrim');
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('in'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('in'), 2600); }
function addToBag(p) {
  const key = `${p.id}|${p.ci}|${p.si}`, it = state.bag.find(x => x.key === key), look = p.base ? p.looks[p.ci].name : '';
  const n = Math.min(state.qty, 9 - (it ? it.qty : 0));          // a bag takes up to nine of one piece, and says so when it cannot take them all
  if (it) it.qty += n; else state.bag.push({ key, id: p.id, name: p.name, colour: look, size: p.sizes[p.si], price: p.price, qty: n, thumb: thumb(p) });
  state.order = null; count(); toast(n < state.qty ? `A bag takes up to 9 of one piece${n ? `, so we added ${n}.` : '. Yours already has 9.'}` : `${[p.name, look].filter(Boolean).join(', ')}, added to your bag.`);
}
const total = () => state.bag.reduce((s, x) => s + x.price * x.qty, 0), ship = () => total() >= 5000 || !state.bag.length ? 0 : 180;
function count() { $('#bagN').textContent = state.bag.reduce((s, x) => s + x.qty, 0); }
const behind = on => { $$('.top,#line,main,footer').forEach(el => { el.inert = on; }); };          // while the bag is open the page behind it is out of reach
for (const el of [bag, scrim]) for (const type of ['wheel', 'touchmove']) el.addEventListener(type, e => { const box = e.target.closest('.items,.order'); if (!box || box.scrollHeight <= box.clientHeight) e.preventDefault(); }, { passive: false });
function openBag() { clearTimeout(closeBag.t); $('#toast').classList.remove('in'); behind(true); state.step = state.order ? 'done' : 'bag'; drawBag(); bag.hidden = scrim.hidden = false; requestAnimationFrame(() => bag.classList.add('in')); $('#bag .x').focus(); }
function closeBag() { bag.classList.remove('in'); scrim.hidden = true; behind(false); clearTimeout(closeBag.t); closeBag.t = setTimeout(() => { bag.hidden = true; }, calm ? 0 : 500); $('#bagBtn').focus(); }
function summary(name, town) {
  return `Phoebe Atelier order ${state.ref}\n${name || town ? 'For ' + [name, town].filter(Boolean).join(', ') + '\n' : ''}\n` + state.bag.map(x => `${x.qty} x ${[x.name, x.colour, x.size].filter(Boolean).join(', ')}: ${peso(x.price * x.qty)}`).join('\n') + `\n\nDelivery: ${ship() ? peso(ship()) : 'free'}\nTotal: ${peso(total() + ship())}`;
}
function drawBag() {
  const head = t => `<div class="bag-head"><h2>${t}</h2><button class="x" data-close>Close</button></div>`;
  if (state.step === 'done') { bag.innerHTML = head('Order ready') + `<p>This is a concept shop, so nothing was charged or sent. Here is the order as it would go to the studio.</p><div class="order" id="order" tabindex="0">${esc(state.order)}</div><button class="add" data-copy><span>Copy the order</span></button><button class="linkbtn" data-new>Start a new bag</button>`; return; }
  if (!state.bag.length) { bag.innerHTML = head('Your bag') + '<p class="empty">Nothing here yet. Take something off the line.</p>'; return; }
  const sums = `<div class="sum"><div><span>Subtotal</span><span>${peso(total())}</span></div><div><span>Delivery</span><span>${ship() ? peso(ship()) : 'Free'}</span></div><div class="tot"><span>Total</span><span>${peso(total() + ship())}</span></div></div>`;
  if (state.step === 'details') { bag.innerHTML = head('Your details') + `<div class="items" style="border:0"><label>Your name<input id="oName" autocomplete="name" value="${esc(state.name || '')}"></label><label>Town or city<input id="oTown" autocomplete="address-level2" value="${esc(state.town || '')}"></label><p class="small">No payment is taken. This step only writes up your order.</p></div>${sums}<button class="add" data-place><span>Write up my order</span><span>${peso(total() + ship())}</span></button><button class="linkbtn" data-back>Back to the bag</button>`; return; }
  bag.innerHTML = head('Your bag') + `<div class="items">${state.bag.map((x, i) => `<div class="item"><img src="${x.thumb}" alt=""><div><b>${x.name}</b><small>${[x.colour, x.size].filter(Boolean).join(', ')}</small><div class="qty"><button data-i="${i}" data-q="-1" aria-label="One fewer ${x.name}">−</button><span>${x.qty}</span><button data-i="${i}" data-q="1" aria-label="One more ${x.name}">+</button></div></div><div><span>${peso(x.price * x.qty)}</span><button class="rm" data-i="${i}" data-rm>Remove</button></div></div>`).join('')}</div>${sums}<p class="small">${ship() ? `Add ${peso(5000 - total())} more for free delivery.` : 'Delivery is free on this order.'}</p><button class="add" data-next><span>Check out</span><span>${peso(total() + ship())}</span></button>`;
}
bag.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, was = state.step, n = state.bag.length;
  if ('close' in d) return closeBag();
  if (performance.now() - (bag.t || 0) < 350) return;          // the second half of a double click must not land on whatever was just drawn under the pointer
  if (d.q) { const it = state.bag[+d.i]; it.qty += +d.q; if (it.qty < 1) state.bag.splice(+d.i, 1); else it.qty = Math.min(9, it.qty); }
  if ('rm' in d) state.bag.splice(+d.i, 1);
  if ('next' in d) state.step = 'details';
  if ('back' in d) { state.name = $('#oName').value.trim(); state.town = $('#oTown').value.trim(); state.step = 'bag'; }
  if ('place' in d) { state.name = $('#oName').value.trim(); state.town = $('#oTown').value.trim(); state.ref = 'PA-' + String(1000 + (total() * 7 + state.bag.length * 131) % 9000); state.order = summary(state.name, state.town); state.bag = []; state.step = 'done'; }          // once written up, the order leaves the bag
  if ('copy' in d) { try { await navigator.clipboard.writeText($('#order').textContent); toast('Order copied.'); } catch { const r = document.createRange(); r.selectNodeContents($('#order')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('Order selected. Copy it from here.'); } return; }
  if ('new' in d) { state.order = null; state.step = 'bag'; }
  if (state.step !== was || state.bag.length !== n) bag.t = performance.now();
  const y = $('#bag .items')?.scrollTop; count(); drawBag(); if (state.step === was && $('#bag .items')) $('#bag .items').scrollTop = y;
  (d.q && $(`#bag [data-i="${d.i}"][data-q="${d.q}"]`) || $('#oName') || $('#order') || $('#bag [data-next]') || $('#bag .x')).focus();          // the redraw must not drop keyboard focus
});
bag.addEventListener('mousedown', e => { if (performance.now() - (bag.t || 0) < 350) e.preventDefault(); });          // nor may it pull focus out of the field it was just given
$('#bagBtn').onclick = openBag; scrim.onclick = closeBag;
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!bag.hidden) closeBag(); else closePiece(); });
solid();

/* ---------- the looks: three outfits that re-dress the whole line ---------- */
const LOOKBOOK = [
  { title: 'Market morning', note: 'Dots, gingham and a tote that can take a kilo of mangoes.', bg: C.tang, fg: C.ink, wear: [['tee', 2], ['trousers', 1], ['tote', 2]] },
  { title: 'Long lunch', note: 'Palm print, a scarf in sunset colours and nowhere to be.', bg: C.cobalt, fg: C.chalk, wear: [['dress', 0], ['scarf', 3], ['tote', 0]] },
  { title: 'After the rain', note: 'Stripes over pinstripes, with indigo at the neck.', bg: C.lime, fg: C.ink, wear: [['longsleeve', 1], ['trousers', 3], ['scarf', 2]] },
];
const byId = id => PRODUCTS.find(p => p.id === id);
function lookbook() {
  const can = l => l.wear.every(([id]) => byId(id).base), n = LOOKBOOK.filter(can).length;          // a look is only offered if all of its pieces can be dressed; with none, the section steps aside
  $('#looks').hidden = !n; $$('.top nav a[href="#looks"]').forEach(a => { a.hidden = !n; });
  if (n && n < LOOKBOOK.length) $('#looks h2').textContent = `${['One way', 'Two ways'][n - 1]} to wear the line`;          // and the heading counts only the looks on offer
  $('#lookRow').innerHTML = LOOKBOOK.map((l, i) => `<article class="look rv"${can(l) ? '' : ' hidden'} style="--bg:${l.bg};--fg:${l.fg}"><canvas width="720" height="760" role="img" aria-label="${l.title}: ${l.wear.map(([id, li]) => byId(id).name + ', ' + byId(id).looks[li].name).join('; ')}"></canvas><div><h3>${l.title}</h3><p>${l.note}</p><ul>${l.wear.map(([id, li]) => `<li>${byId(id).name}, ${byId(id).looks[li].name.toLowerCase()}</li>`).join('')}</ul><button data-look="${i}">Dress the line like this</button></div></article>`).join('');
  const cards = $$('#lookRow canvas'), jobs = []; LOOKBOOK.forEach((l, i) => l.wear.forEach((w, k) => jobs.push([i, k])));
  const tmp = document.createElement('canvas'), tx = tmp.getContext('2d');
  cards.forEach((cv, i) => { const x = cv.getContext('2d'); x.strokeStyle = LOOKBOOK[i].fg; x.globalAlpha = .7; x.lineWidth = 3; x.beginPath(); x.moveTo(-10, 40); x.quadraticCurveTo(360, 62, 730, 40); x.stroke(); x.globalAlpha = 1; });
  const next = () => { const job = jobs.shift(); if (!job) return; const [i, k] = job, [id, li] = LOOKBOOK[i].wear[k], p = byId(id); if (!p.base) return next();
    const im = dress(p, li); tmp.width = im.width; tmp.height = im.height; tx.putImageData(im, 0, 0);            // one piece at a time, so the page never stalls
    const s = 500 / p.meta.ppm, x = cards[i].getContext('2d'), cx = [150, 370, 585][k], top = 44 + [6, 12, 6][k];
    x.save(); x.shadowColor = 'rgba(20,12,4,.28)'; x.shadowBlur = 22; x.shadowOffsetX = 12; x.shadowOffsetY = 16; x.drawImage(tmp, cx - p.meta.px * s, top - p.meta.py * s, im.width * s, im.height * s); x.restore(); setTimeout(next, 30); };
  setTimeout(next, 600);
}
$('#lookRow').addEventListener('click', e => { const b = e.target.closest('[data-look]'); if (!b) return; const l = LOOKBOOK[+b.dataset.look];
  if (state.open != null) closePiece();
  l.wear.forEach(([id, li]) => { const p = byId(id); if (!p.base) return; p.ci = li; paint(p); p.omega += (Math.random() - .5) * 2.4; });
  scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); const first = byId(l.wear[0][0]); setTimeout(() => glide(first.x - vw * (vw < 760 ? .5 : .3)), calm ? 0 : 500);
  toast(`The line is dressed for ${l.title.toLowerCase()}.`); });
$('#ticker').innerHTML = Array(6).fill('Prints that talk back<i>✶</i>Woven in Antique<i>✶</i>Hung out to dry<i>✶</i>').join('');

/* ---------- sizing and questions ---------- */
const T = [['XS', 96, 68, 62, 72], ['S', 102, 74, 64, 74], ['M', 108, 80, 66, 76], ['L', 114, 86, 68, 78], ['XL', 120, 92, 70, 80]];
let told = false;                     // has the visitor given the finder their own details yet?
const height = () => { const h = +$('#fh').value; return h >= 140 && h <= 205 ? h : 0; };          // no height, or one off the chart, gets no guess
function finder() { const h = height(), i = h ? sizeFor(h, +$('#fb').value, +$('#ff').value, 5) : -1;
  $('#sizeRows').innerHTML = T.map((r, j) => `<tr class="${j === i ? 'pick' : ''}">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join(''); $('#fr').textContent = h ? `We suggest size ${T[i][0]}.` : 'Enter a height from 140 to 205 centimetres and we will suggest a size.'; }
$('#finder').addEventListener('input', () => { told = true; finder(); }); $('#finder').addEventListener('submit', e => e.preventDefault()); finder();
$('#faq').innerHTML = [
  ['Is the patadyong really woven by hand?', 'Yes. Patadyong is woven on wooden looms in Barangay Bagtason, Bugasong, in the province of Antique. Because it is made by hand, the checks on your scarf or tote will differ a little from the picture.'],
  ['Will the colours run?', 'Wash dark colours on their own the first two times, in cool water. After that they are settled.'],
  ['How long does delivery take?', 'In this sample shop, 3 to 5 working days anywhere in the Philippines, and free on orders over ₱5,000.'],
  ['Can I return something?', 'Sample terms: within 14 days, unworn, with its tag. Scarves and totes included.'],
  ['Do you make other sizes?', 'Most of the line runs from XS to XL. The slip dress stops at L, and the scarf and the tote come in one size. If you need a length taken up or let down, tell us when you order.'],
].map(q => `<details class="rv"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('');

/* ---------- motion ---------- */
function motion() {
  if (!G || !ST) return; const mm = G.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    G.timeline({ defaults: { ease: 'expo.out' } })                       // the opening: the clothes drop onto the line once their pictures are in
      .from(PRODUCTS.map(p => p.el), { y: -110, duration: 1.15, ease: 'back.out(1.5)', stagger: .08 }, .12)
      .from('.hint', { y: 26, duration: .9 }, .7);
    G.to('.shout', { yPercent: -28, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    // each block starts its rise just before it comes into view, so it is never seen, taken away and faded back in; opacity alone, so a field inside keeps its focus
    ST.batch('.rv', { start: 'top bottom+=20', once: true, onEnter: els => G.from(els, { y: 38, opacity: 0, duration: .95, stagger: .08, ease: 'power3.out', clearProps: 'transform,opacity' }) });
    G.from('footer .word', { yPercent: 45, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: 'footer', start: 'top 88%' } });
    G.to('#ticker', { xPercent: -50, duration: 36, ease: 'none', repeat: -1 });
  });
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {      // the cloth holds still while its four steps arrive
    const sec = $('.cloth'), fits = sec.offsetHeight <= innerHeight + 2;
    const tl = G.timeline({ scrollTrigger: { trigger: sec, start: fits ? 'top top' : 'top 70%', end: fits ? '+=110%' : 'bottom 60%', pin: fits, scrub: .6 } });
    tl.fromTo('.cloth-pic img', { scale: 1.28 }, { scale: 1, ease: 'none', duration: 1 }, 0).from('.steps li', { autoAlpha: .15, x: 30, stagger: .2, duration: .25, ease: 'none' }, .1);
  });
  mm.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', () => {
    G.fromTo('.cloth-pic img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cloth', start: 'top bottom', end: 'top top', scrub: true } });
    G.from('.steps li', { autoAlpha: 0, x: 24, stagger: .12, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.steps', start: 'top 85%' } });
  });
}

/* ---------- start ---------- */
if (G && !calm) G.from('.shout .ln span', { yPercent: 108, duration: 1.3, stagger: .13, ease: 'expo.out' });          // the words rise straight away, once; they do not wait for the pictures
Promise.all(PRODUCTS.map(p => prepare(p).catch(err => console.warn('Could not load', p.id, err)))).then(() => {
  layout(); track.classList.add('ready'); if (G) G.ticker.add(() => frame(performance.now())); else (function loop() { frame(performance.now()); requestAnimationFrame(loop); })();
  if (!calm) PRODUCTS.forEach((p, i) => { p.omega = (i % 2 ? 1 : -1) * (.5 + .12 * i); });
  lookbook(); motion(); if (ST) ST.refresh();
});
window.__atelier = { PRODUCTS, LOOKBOOK, state, openPiece, closePiece, get pan() { return pan; }, get maxPan() { return maxPan; } };
}
