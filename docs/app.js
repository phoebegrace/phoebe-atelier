// Phoebe Atelier. A clothesline you can drag: every piece hangs from it, swings, and opens up close on the same page.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const peso = n => '₱' + n.toLocaleString('en-PH');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const G = window.gsap, ST = window.ScrollTrigger;          // GSAP drives the motion; without it the page still works, just plainer
if (G && ST) G.registerPlugin(ST);

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const CARE = 'Wash cool, inside out, with like colours. Dry on a line in the shade and iron while a little damp.';
const SHIP = 'Sample terms: delivery in 3 to 5 working days, free over ₱5,000. Returns within 14 days if unworn.';
// colours are [name, dye]. A piece with "pictures" has its own picture for each colour instead of a dye.
const PRODUCTS = [
  { id: 'tee', img: 'tee', name: 'The Boxy Tee', price: 1850, kind: 'Heavy cotton jersey', len: .72,
    blurb: 'Cut wide and a little short, in a jersey heavy enough to keep its shape on a hot day.',
    fabric: '260 gsm combed cotton jersey, garment washed so it will not shrink again.', fit: 'Boxy, with a dropped shoulder. Take your usual size.',
    sizes: SIZES, colours: [['Bone', '#efe9dc'], ['Sand', '#d8c4a0'], ['Clay', '#b9603f'], ['Sea', '#3d6f7c'], ['Ink', '#26282f']] },
  { id: 'longsleeve', img: 'longsleeve', name: 'The Long Sleeve', price: 2250, kind: 'Fine cotton knit', len: .78,
    blurb: 'A close knit with a neat round neck, light enough to wear alone and to layer.',
    fabric: 'Fine gauge cotton knit with ribbed cuffs.', fit: 'Easy through the body, long in the sleeve. Take your usual size.',
    sizes: SIZES, colours: [['Bone', '#efe9dc'], ['Oat', '#cdbb9c'], ['Moss', '#5f6a45'], ['Wine', '#6e2634'], ['Ink', '#26282f']] },
  { id: 'dress', img: 'dress', name: 'The Slip Dress', price: 4200, kind: 'Washed cupro', len: 1.22,
    blurb: 'Cut on the bias, so it falls in one long line and moves when you do.',
    fabric: 'Washed cupro with a soft sheen, fine straps and a clean V neck.', fit: 'Skims the body and widens to the hem. Between sizes, take the smaller.',
    sizes: SIZES.slice(0, 4), colours: [['Shell', '#ecdfd0'], ['Champagne', '#d9c08f'], ['Rose', '#c58c8c'], ['Olive', '#6b6a43'], ['Midnight', '#20253a']] },
  { id: 'trousers', img: 'trousers', name: 'The Wide Trouser', price: 3400, kind: 'Linen', len: .86,
    blurb: 'High on the waist and wide through the leg, pressed with a crease down the front.',
    fabric: 'Midweight linen that softens with every wash.', fit: 'Sits at the natural waist. Take your usual size.',
    sizes: SIZES, colours: [['Bone', '#efe9dc'], ['Flax', '#c9b48a'], ['Rust', '#a5522f'], ['Navy', '#27324a'], ['Ink', '#26282f']] },
  { id: 'scarf', img: 'scarf_red', name: 'The Patadyong Scarf', price: 2400, kind: 'Handwoven cotton', len: 1.12,
    blurb: 'Checked cloth woven by hand on a wooden loom in Bugasong, Antique, finished with a fringe.',
    fabric: 'Handwoven cotton patadyong, about 50 by 150 centimetres. Checks vary a little from loom to loom.', fit: 'One size. Wear it at the neck, over the shoulders or tied at the waist.',
    sizes: ['One size'], colours: [['Madja-as red', '#a3272f', 'scarf_red'], ['Forest', '#1f5d49', 'scarf_green'], ['Indigo', '#27386b', 'scarf_indigo']] },
  { id: 'tote', img: 'tote', name: 'The Market Tote', price: 1650, kind: 'Canvas and patadyong', len: .78,
    blurb: 'Heavy canvas, long handles and one band of handwoven check across the front.',
    fabric: 'Cotton canvas with a band of handwoven patadyong. Holds a laptop and a day of market shopping.', fit: 'One size, 38 by 40 centimetres.',
    sizes: ['One size'], colours: [['Natural', '#ebe3d2'], ['Sand', '#d8c4a0'], ['Olive', '#6b6a43'], ['Ink', '#26282f']] },
];

const state = { open: null, bag: [], step: 'bag', qty: 1 };
const hero = $('#line'), track = $('#track'), sheet = $('#sheet'), rope = $('#rope'), rx = rope.getContext('2d');

/* ---------- pictures and dye ---------- */
const picture = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
const pixels = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
async function prepare(p) {
  p.meta = GARMENTS[p.img]; p.ci = 0; p.si = p.sizes.length > 1 ? 2 : 0; p.theta = 0; p.omega = 0; p.pics = {};
  const im = await picture(`img/${p.img}.webp`);
  p.canvas.width = im.width; p.canvas.height = im.height; p.pics[p.img] = im;
  if (p.meta.mask) { p.base = pixels(im); p.mask = pixels(await picture(`img/${p.img}_m.png`)).data; }
  paint(p);
}
async function paint(p) {
  const x = p.canvas.getContext('2d'), col = p.colours[p.ci];
  if (col[2]) { const im = p.pics[col[2]] ||= await picture(`img/${col[2]}.webp`); if (p.colours[p.ci] !== col) return; x.clearRect(0, 0, p.canvas.width, p.canvas.height); x.drawImage(im, 0, 0, p.canvas.width, p.canvas.height); return; }
  if (!p.base) return;
  const out = new ImageData(new Uint8ClampedArray(p.base.data), p.base.width, p.base.height), d = out.data, m = p.mask, [r, g, b] = rgb(col[1]), dark = 1 - (r * .3 + g * .59 + b * .11) / 255;
  for (let i = 0; i < d.length; i += 4) {           // multiply the pale cloth by the dye, and keep a little shine on dark colours
    const k = m[i] / 255; if (!k) continue;
    const R = d[i], G = d[i + 1], B = d[i + 2], hi = Math.max(0, (R + G + B) / 765 - .8) * 5, shine = hi * hi * 30 * dark;
    d[i] = R + (R * r / 236 + shine - R) * k; d[i + 1] = G + (G * g / 236 + shine - G) * k; d[i + 2] = B + (B * b / 236 + shine - B) * k;
  }
  x.putImageData(out, 0, 0);
}
function thumb(p) { const c = document.createElement('canvas'), k = 160 / p.canvas.height; c.width = Math.round(p.canvas.width * k); c.height = 160; c.getContext('2d').drawImage(p.canvas, 0, 0, c.width, c.height); return c.toDataURL('image/png'); }

/* ---------- the line ---------- */
let S = 500, ropeY = 150, trackW = 0, maxPan = 0, pan = 0, panV = 0, lastPan = 0, lastV = 0, vw = 0, vh = 0, dirty = true;
const sagAt = x => ropeY + 30 * 4 * clamp(x / trackW, 0, 1) * (1 - clamp(x / trackW, 0, 1));
track.innerHTML = PRODUCTS.map((p, i) => `<div class="g" data-i="${i}"><button class="g-hit" data-i="${i}" aria-label="${p.name}, ${peso(p.price)}. Open details."><canvas></canvas></button></div><p class="g-label" data-i="${i}"><b>${p.name}</b>${peso(p.price)}</p>`).join('');
PRODUCTS.forEach((p, i) => { p.el = $(`.g[data-i="${i}"]`); p.btn = $('.g-hit', p.el); p.canvas = $('canvas', p.el); p.label = $(`.g-label[data-i="${i}"]`); p.rot = G && G.quickSetter(p.btn, 'rotation', 'deg'); });
const setTrack = G && G.quickSetter(track, 'x', 'px');
function layout() {
  vw = hero.clientWidth; vh = hero.clientHeight; const small = vw < 760;
  ropeY = small ? 104 : clamp(vh * .15, 112, 170);
  S = Math.min((vh - ropeY - (small ? 172 : 152)) / 1.25, small ? vw * 1.0 : 590);
  const gap = small ? Math.min(vw * .9, S * .92) : S * .9, pad = small ? vw / 2 : Math.max(vw * .2, S * .62);
  trackW = pad * 2 + (PRODUCTS.length - 1) * gap; maxPan = Math.max(0, trackW - vw); pan = clamp(pan, 0, maxPan);
  PRODUCTS.forEach((p, i) => {
    if (!p.meta) return; const k = S / p.meta.ppm, w = p.meta.w * k, h = p.meta.h * k, px = p.meta.px * k, py = p.meta.py * k;
    p.x = pad + i * gap; p.y = sagAt(p.x) + 3; p.L = (.3 + .45 * p.len) * S;
    Object.assign(p.el.style, { left: p.x - px + 'px', top: p.y - py + 'px', width: w + 'px', height: h + 'px' });
    if (G) G.set(p.btn, { transformOrigin: `${px}px ${py}px` }); else p.btn.style.transformOrigin = `${px}px ${py}px`;
    Object.assign(p.label.style, { left: p.x + 'px', top: Math.min(p.y - py + h + 12, vh - 62) + 'px' });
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
  if (!drag && Math.abs(panV) > 2) { pan += panV * dt; panV *= Math.exp(-3.2 * dt); if (pan < 0 || pan > maxPan) { pan = clamp(pan, 0, maxPan); panV = 0; } dirty = true; }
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
const glide = to => { panV = (clamp(to, 0, maxPan) - pan) * 3.2; };          // a push that coasts to about the right place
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
$('#prev').onclick = () => glide(pan - Math.max(280, vw * .6)); $('#next').onclick = () => glide(pan + Math.max(280, vw * .6));
let lastY = scrollY;
addEventListener('scroll', () => { const dy = clamp(scrollY - lastY, -80, 80); lastY = scrollY; PRODUCTS.forEach((p, i) => { p.omega += dy * .0011 * (i % 2 ? 1 : -1); }); }, { passive: true });
new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(hero);
const bar = $('.top'); let barY = scrollY;
const solid = () => {                 // past the wall the bar gets a ground, steps aside as you read down, and returns when you scroll up
  const past = scrollY > hero.offsetHeight - 70; bar.classList.toggle('solid', past);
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
  const p = PRODUCTS[i]; state.open = i; state.qty = 1; panV = 0; hero.classList.add('is-open'); p.el.classList.add('on'); place(p, true);
  fill(p); sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('in')); $('#sheet h2').focus({ preventScroll: true });
  if (G && !calm) G.from('#sheet > *:not(.sheet-nav)', { y: 24, autoAlpha: 0, duration: .6, stagger: .05, delay: .28, ease: 'power3.out', clearProps: 'all' });
}
function closePiece() {
  if (state.open == null) return; const p = PRODUCTS[state.open]; back(p); state.open = null; hero.classList.remove('is-open'); sheet.classList.remove('in');
  setTimeout(() => { if (state.open == null) sheet.hidden = true; }, calm ? 0 : 700); p.btn.focus({ preventScroll: true });
}
const sizeFor = (h, build, loose, n) => clamp((h < 158 ? 0 : h < 166 ? 1 : h < 174 ? 2 : h < 182 ? 3 : 4) + build + loose, 0, n - 1);
function fill(p) {
  const one = p.sizes.length === 1, col = p.colours[p.ci];
  sheet.innerHTML = `<div class="sheet-nav"><button data-go="-1">Previous piece</button><button data-go="1">Next piece</button><button class="x" data-close>Close</button></div>
    <p class="kind">${p.kind}</p><h2 tabindex="-1">${p.name}</h2><p class="price">${peso(p.price)}</p><p class="blurb">${p.blurb}</p>
    <fieldset><legend>Colour: <b id="colName">${col[0]}</b></legend><div class="sw">${p.colours.map((c, j) => `<button data-c="${j}" style="--c:${c[1]}" aria-label="${c[0]}" aria-pressed="${j === p.ci}"></button>`).join('')}</div></fieldset>
    <fieldset><legend>Size${one ? '' : ': <b id="szName">' + p.sizes[p.si] + '</b>'}</legend><div class="sz">${p.sizes.map((s, j) => `<button data-s="${j}" aria-pressed="${j === p.si}">${s}</button>`).join('')}${one ? '' : '<button class="linkbtn" data-find>Find my size</button>'}</div></fieldset>
    <div class="buy"><div class="qty"><button data-q="-1" aria-label="One fewer">−</button><span id="qty" aria-live="polite">1</span><button data-q="1" aria-label="One more">+</button></div><button class="add" data-add><span>Add to bag</span><span id="addPrice">${peso(p.price)}</span></button></div>
    <details open><summary>Fabric and fit</summary><p>${p.fabric} ${p.fit}</p></details><details><summary>Care</summary><p>${CARE}</p></details><details><summary>Delivery and returns</summary><p>${SHIP}</p></details>`;
}
sheet.addEventListener('click', e => {
  e.stopPropagation();                  // a click in here must not count as a click on the wall behind
  const p = PRODUCTS[state.open], t = e.target.closest('button'); if (!p || !t) return; const d = t.dataset;
  if ('close' in d) return closePiece();
  if (d.go) return openPiece((state.open + +d.go + PRODUCTS.length) % PRODUCTS.length);
  if (d.c) { p.ci = +d.c; paint(p); $$('[data-c]', sheet).forEach(b => b.setAttribute('aria-pressed', b === t)); $('#colName').textContent = p.colours[p.ci][0]; }
  if (d.s) { p.si = +d.s; $$('[data-s]', sheet).forEach(b => b.setAttribute('aria-pressed', b === t)); const n = $('#szName'); if (n) n.textContent = p.sizes[p.si]; }
  if (d.q) { state.qty = clamp(state.qty + +d.q, 1, 9); $('#qty').textContent = state.qty; $('#addPrice').textContent = peso(p.price * state.qty); }
  if ('find' in d) { const i = sizeFor(+$('#fh').value || 165, +$('#fb').value, +$('#ff').value, p.sizes.length); p.si = i; $$('[data-s]', sheet).forEach((b, j) => b.setAttribute('aria-pressed', j === i)); $('#szName').textContent = p.sizes[i]; toast(`From your details below, we suggest ${p.sizes[i]}.`); }
  if ('add' in d) addToBag(p);
});
hero.addEventListener('click', e => { if (state.open != null && !e.target.closest('.ui,.g.on')) closePiece(); });

/* ---------- the bag ---------- */
const bag = $('#bag'), scrim = $('#scrim');
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('in'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('in'), 2600); }
function addToBag(p) {
  const key = `${p.id}|${p.ci}|${p.si}`, it = state.bag.find(x => x.key === key);
  if (it) it.qty = Math.min(9, it.qty + state.qty); else state.bag.push({ key, id: p.id, name: p.name, colour: p.colours[p.ci][0], size: p.sizes[p.si], price: p.price, qty: state.qty, thumb: thumb(p) });
  count(); toast(`${p.name} in ${p.colours[p.ci][0]} added to your bag.`);
}
const total = () => state.bag.reduce((s, x) => s + x.price * x.qty, 0), ship = () => total() >= 5000 || !state.bag.length ? 0 : 180;
function count() { $('#bagN').textContent = state.bag.reduce((s, x) => s + x.qty, 0); }
function openBag() { state.step = 'bag'; drawBag(); bag.hidden = scrim.hidden = false; requestAnimationFrame(() => bag.classList.add('in')); $('#bag .x').focus(); }
function closeBag() { bag.classList.remove('in'); scrim.hidden = true; setTimeout(() => { bag.hidden = true; }, calm ? 0 : 500); $('#bagBtn').focus(); }
function summary(name, town) {
  return `Phoebe Atelier order ${state.ref}\n${name ? 'For ' + name + (town ? ', ' + town : '') + '\n' : ''}\n` + state.bag.map(x => `${x.qty} x ${x.name}, ${x.colour}, ${x.size}: ${peso(x.price * x.qty)}`).join('\n') + `\n\nDelivery: ${ship() ? peso(ship()) : 'free'}\nTotal: ${peso(total() + ship())}`;
}
function drawBag() {
  const head = t => `<div class="bag-head"><h2>${t}</h2><button class="x" data-close>Close</button></div>`;
  if (state.step === 'done') { bag.innerHTML = head('Order ready') + `<p>This is a concept shop, so nothing was charged or sent. Here is the order as it would go to the studio.</p><div class="order" id="order" tabindex="0">${summary(state.name, state.town)}</div><button class="add" data-copy><span>Copy the order</span></button><button class="linkbtn" data-new>Start a new bag</button>`; return; }
  if (!state.bag.length) { bag.innerHTML = head('Your bag') + '<p class="empty">Nothing here yet. Take something off the line.</p>'; return; }
  const sums = `<div class="sum"><div><span>Subtotal</span><span>${peso(total())}</span></div><div><span>Delivery</span><span>${ship() ? peso(ship()) : 'Free'}</span></div><div class="tot"><span>Total</span><span>${peso(total() + ship())}</span></div></div>`;
  if (state.step === 'details') { bag.innerHTML = head('Your details') + `<div class="items" style="border:0"><label>Your name<input id="oName" autocomplete="name"></label><label>Town or city<input id="oTown" autocomplete="address-level2"></label><p class="small">No payment is taken. This step only writes up your order.</p></div>${sums}<button class="add" data-place><span>Write up my order</span><span>${peso(total() + ship())}</span></button><button class="linkbtn" data-back>Back to the bag</button>`; return; }
  bag.innerHTML = head('Your bag') + `<div class="items">${state.bag.map((x, i) => `<div class="item"><img src="${x.thumb}" alt=""><div><b>${x.name}</b><small>${x.colour}, ${x.size}</small><div class="qty"><button data-i="${i}" data-q="-1" aria-label="One fewer ${x.name}">−</button><span>${x.qty}</span><button data-i="${i}" data-q="1" aria-label="One more ${x.name}">+</button></div></div><div><span>${peso(x.price * x.qty)}</span><button class="rm" data-i="${i}" data-rm>Remove</button></div></div>`).join('')}</div>${sums}<p class="small">${ship() ? `Add ${peso(5000 - total())} more for free delivery.` : 'Delivery is free on this order.'}</p><button class="add" data-next><span>Check out</span><span>${peso(total() + ship())}</span></button>`;
}
bag.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if ('close' in d) return closeBag();
  if (d.q) { const it = state.bag[+d.i]; it.qty += +d.q; if (it.qty < 1) state.bag.splice(+d.i, 1); else it.qty = Math.min(9, it.qty); }
  if ('rm' in d) state.bag.splice(+d.i, 1);
  if ('next' in d) state.step = 'details';
  if ('back' in d) state.step = 'bag';
  if ('place' in d) { state.name = $('#oName').value.trim(); state.town = $('#oTown').value.trim(); state.ref = 'PA-' + String(1000 + (total() * 7 + state.bag.length * 131) % 9000); state.step = 'done'; }
  if ('copy' in d) { try { await navigator.clipboard.writeText($('#order').textContent); toast('Order copied.'); } catch { const r = document.createRange(); r.selectNodeContents($('#order')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('Order selected. Copy it from here.'); } return; }
  if ('new' in d) { state.bag = []; state.step = 'bag'; }
  count(); drawBag();
});
$('#bagBtn').onclick = openBag; scrim.onclick = closeBag;
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!bag.hidden) closeBag(); else closePiece(); });
solid();

/* ---------- sizing and questions ---------- */
const T = [['XS', 96, 68, 62, 72], ['S', 102, 74, 64, 74], ['M', 108, 80, 66, 76], ['L', 114, 86, 68, 78], ['XL', 120, 92, 70, 80]];
function finder() { const i = sizeFor(+$('#fh').value || 165, +$('#fb').value, +$('#ff').value, 5);
  $('#sizeRows').innerHTML = T.map((r, j) => `<tr class="${j === i ? 'pick' : ''}">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join(''); $('#fr').textContent = `We suggest size ${T[i][0]}.`; }
$('#finder').addEventListener('input', finder); $('#finder').addEventListener('submit', e => e.preventDefault()); finder();
$('#faq').innerHTML = [
  ['Is the patadyong really woven by hand?', 'Yes. Patadyong is woven on wooden looms in Barangay Bagtason, Bugasong, in the province of Antique. Because it is made by hand, the checks on your scarf or tote will differ a little from the picture.'],
  ['Will the colours run?', 'Wash dark colours on their own the first two times, in cool water. After that they are settled.'],
  ['How long does delivery take?', 'In this sample shop, 3 to 5 working days anywhere in the Philippines, and free on orders over ₱5,000.'],
  ['Can I return something?', 'Sample terms: within 14 days, unworn, with its tag. Scarves and totes included.'],
  ['Do you make other sizes?', 'The line runs from XS to XL. If you need a length taken up or let down, tell us when you order.'],
].map(q => `<details class="rv"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('');

/* ---------- motion ---------- */
function motion() {
  if (!G || !ST) return; const mm = G.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    G.timeline({ defaults: { ease: 'expo.out' } })                       // the opening: the words rise, the clothes drop onto the line
      .from('.shout .ln span', { yPercent: 108, duration: 1.3, stagger: .13 })
      .from(PRODUCTS.map(p => p.el), { y: -110, duration: 1.15, ease: 'back.out(1.5)', stagger: .08 }, .12)
      .from('.hint', { y: 26, duration: .9 }, .7);
    G.to('.shout', { yPercent: -28, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    ST.batch('.rv', { start: 'top 90%', once: true, onEnter: els => G.from(els, { y: 38, autoAlpha: 0, duration: .95, stagger: .08, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }) });
    G.from('footer .word', { yPercent: 45, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: 'footer', start: 'top 88%' } });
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
Promise.all(PRODUCTS.map(p => prepare(p).catch(err => console.warn('Could not load', p.id, err)))).then(() => {
  layout(); if (G) G.ticker.add(() => frame(performance.now())); else (function loop() { frame(performance.now()); requestAnimationFrame(loop); })();
  if (!calm) PRODUCTS.forEach((p, i) => { p.omega = (i % 2 ? 1 : -1) * (.5 + .12 * i); });
  motion(); if (ST) ST.refresh();
});
window.__atelier = { PRODUCTS, state, openPiece, closePiece, get pan() { return pan; }, get maxPan() { return maxPan; } };
}
