'use strict';
/* Malacoma-B Birthday Poster Maker. Everything runs in the browser: no server, no database. */

// ---- Default words. Edit these to change them for everyone. ----
const DEFAULTS = {
  year: 2027,
  msg: 'May God continue to bless you with good health, joy, and peace. May His love guide you always and His grace surround you in every step of the way.',
  tag: 'Stay Happy, Healthy, and Blessed!',
  c1: 'Seventh-day Adventist Church', c2: 'Davao Mission', c3: 'Malacoma-B'
};

const $ = id => document.getElementById(id);
const W = 1240, H = 1754;
const GREEN = '#0b4a30', SCRIPT = '"Kaushan Script"', SANS = 'Outfit';
const FRAME = { x: 44, y: 286, w: 570, h: 894, r: 40 };
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const view = $('view'), vctx = view.getContext('2d'), pad = $('pad');

const art = {};          // background, front and gifts pictures
let logo = null;         // church logo
let photo = null;        // {src, cut, transparent}
let sprite = null;       // the picture that is drawn on the poster
let pos = { x: 0, y: 0, base: 1, zoom: 1, rot: 0, flip: 1 };
let job = 0;

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = src; });
const store = { get(k) { try { return localStorage.getItem('mb-' + k); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('mb-' + k) : localStorage.setItem('mb-' + k, v); } catch (e) {} } };
function status(t, bad) { $('status').textContent = t; $('status').classList.toggle('bad', !!bad); }

// ---------- Drawing ----------
function setFont(g, family, size, weight) { g.font = `${weight || 400} ${size}px ${family}`; }
function fit(g, text, family, size, weight, max) {
  setFont(g, family, size, weight);
  const w = g.measureText(text).width;
  if (w > max) { size = Math.floor(size * max / w); setFont(g, family, size, weight); }
  return size;
}
function line(g, text, x, top, lh) {   // same vertical centring as a CSS line box
  const m = g.measureText('Hg');
  g.fillText(text, x, top + (lh - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent);
}
function wrap(g, text, max) {
  const out = [];
  for (const para of text.split('\n')) {
    let cur = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = cur ? cur + ' ' + word : word;
      if (cur && g.measureText(t).width > max) { out.push(cur); cur = word; } else cur = t;
    }
    out.push(cur);
  }
  while (out.length && !out[out.length - 1]) out.pop();
  return out;
}
function rounded(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h); g.closePath(); }
const dateText = () => `${MONTHS[$('month').value]} ${+$('day').value + 0}, ${$('year').value || DEFAULTS.year}`;

function draw(g, s, preview) {
  g.setTransform(s, 0, 0, s, 0, 0);
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  g.drawImage(art.back, 0, 0, W, H);

  if (sprite) {
    const k = pos.base * pos.zoom;
    g.save();
    if (!sprite.cut) {
      rounded(g, FRAME.x - 8, FRAME.y - 8, FRAME.w + 16, FRAME.h + 8, FRAME.r + 6); g.fillStyle = '#fff'; g.fill();
      rounded(g, FRAME.x, FRAME.y, FRAME.w, FRAME.h, FRAME.r); g.clip();
    }
    g.translate(pos.x, pos.y); g.rotate(pos.rot * Math.PI / 180); g.scale(k * pos.flip, k);
    g.drawImage(sprite.img, -sprite.img.width / 2, -sprite.img.height / 2);
    g.restore();
  } else if (preview) {
    rounded(g, FRAME.x, FRAME.y, FRAME.w, FRAME.h, FRAME.r); g.fillStyle = '#dcefe3'; g.fill();
    g.fillStyle = GREEN; g.textAlign = 'center'; setFont(g, SANS, 40, 600);
    g.fillText('Add photo here', FRAME.x + FRAME.w / 2, 720);
  }

  g.drawImage(art.front, 0, 0, W, H);
  g.drawImage(art.gifts, 0, 1412, 400, 342);

  // Church
  let tx = 720;
  if (logo) { const k = Math.min(100 / logo.width, 100 / logo.height), w = logo.width * k, h = logo.height * k; g.drawImage(logo, 720 + (100 - w) / 2, 58 + (100 - h) / 2, w, h); tx = 838; }
  g.fillStyle = GREEN; g.textAlign = 'left';
  ['c1', 'c2', 'c3'].forEach((id, i) => { const t = $(id).value; fit(g, t, SANS, 26, i === 2 ? 700 : 500, W - 26 - tx); line(g, t, tx, 60 + i * 32.5, 32.5); });

  // Happy Birthday!
  g.save(); g.translate(900, 366); g.rotate(-4 * Math.PI / 180); g.textAlign = 'center'; setFont(g, SCRIPT, 146);
  line(g, 'Happy', 0, -150, 150); line(g, 'Birthday!', 0, 0, 150); g.restore();

  // Message
  g.textAlign = 'center'; g.fillStyle = '#17382a';
  let size = 30, lines;
  do { setFont(g, SANS, size, 500); lines = wrap(g, $('msg').value.trim(), 390); size--; } while (size > 17 && lines.length * (size + 1) * 1.42 > 300);
  const lh = (size + 1) * 1.42; let y = 620 + Math.max(0, (270 - lines.length * lh) / 2);
  for (const t of lines) { line(g, t, 989, y, lh); y += lh; }

  // Date
  g.fillStyle = GREEN; fit(g, dateText(), SANS, 39, 700, 392); line(g, dateText(), 1021, 944, 92);

  // Name
  const name = $('name').value.trim() || (preview ? 'Name' : '');
  g.fillStyle = GREEN; fit(g, name, SCRIPT, 264, 400, 1090); line(g, name, 620, 1130, 300);

  // Bottom line
  g.fillStyle = '#fff'; fit(g, $('tag').value, SCRIPT, 50, 400, 770); line(g, $('tag').value, 810, 1604, 70);
}
let queued = false;
function redraw() { if (queued || !art.back) return; queued = true; requestAnimationFrame(() => { queued = false; draw(vctx, view.width / W, true); }); }

// ---------- Photo ----------
function bounds(c) {
  const k = Math.min(1, 300 / Math.max(c.width, c.height)), t = canvas(c.width * k, c.height * k), g = t.getContext('2d', { willReadFrequently: true });
  g.drawImage(c, 0, 0, t.width, t.height);
  const d = g.getImageData(0, 0, t.width, t.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, clear = 0;
  for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) { const a = d[(y * t.width + x) * 4 + 3]; if (a > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (a < 20) clear++; }
  if (x1 < 0) return { empty: true, clear: 1 };
  x0 = Math.max(0, x0 - 1) / k; y0 = Math.max(0, y0 - 1) / k; x1 = Math.min(c.width, (x1 + 2) / k); y1 = Math.min(c.height, (y1 + 2) / k);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, clear: clear / (t.width * t.height) };
}
function makeSprite(keep) {
  if (!photo) { sprite = null; return redraw(); }
  const cut = photo.transparent || ($('cut').checked && photo.cut);
  if (cut) {
    const c = photo.transparent ? photo.src : photo.cut, b = bounds(c);
    // Waist-up photos fill the space; taller ones start at the head and run behind the white curve.
    const base = b.h / b.w > 1.45 ? 600 / b.w : Math.min(780 / b.w, 915 / b.h);
    const o = $('line').checked ? 9 / base : 0, p = Math.ceil(o + 2), out = canvas(b.w + 2 * p, b.h + 2 * p), g = out.getContext('2d');
    if (o) {
      const m = canvas(out.width, out.height), mg = m.getContext('2d');
      mg.drawImage(c, b.x, b.y, b.w, b.h, p, p, b.w, b.h); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = '#fff'; mg.fillRect(0, 0, m.width, m.height);
      for (let i = 0; i < 40; i++) g.drawImage(m, Math.cos(i * Math.PI / 20) * o, Math.sin(i * Math.PI / 20) * o);
    }
    g.drawImage(c, b.x, b.y, b.w, b.h, p, p, b.w, b.h);
    sprite = { img: out, cut: true }; 
    if (!keep) { const h = b.h * base, w = b.w * base; pos = { x: Math.max(w / 2 - 6, 365), y: h > 915 ? 268 + h / 2 : 1184 - h / 2, base, zoom: 1, rot: 0, flip: 1 }; }
  } else {
    const c = photo.src; keep = false; sprite = { img: c, cut: false };
    if (!keep) { const base = Math.max(FRAME.w / c.width, FRAME.h / c.height); pos = { x: FRAME.x + FRAME.w / 2, y: Math.max(FRAME.y + c.height * base / 2 - Math.max(0, c.height * base - FRAME.h) * .35, 0), base, zoom: 1, rot: 0, flip: 1 }; }
  }
  if (!keep) { $('zoom').value = 0; $('turn').value = 0; }
  $('zoom').min = sprite.cut ? -100 : 0; $('turn').closest('.slider').hidden = !sprite.cut;
  $('lineRow').hidden = !sprite.cut; pad.classList.add('on'); redraw();
}
async function openPhoto(file) {
  if (!file) return;
  const mine = ++job; status('Opening photo…');
  const url = URL.createObjectURL(file); let img;
  try { img = await load(url); } catch (e) { URL.revokeObjectURL(url); return status('This photo could not be opened. Please use a JPG or PNG.', true); }
  if (mine !== job) return URL.revokeObjectURL(url);
  const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight)), src = canvas(img.naturalWidth * k, img.naturalHeight * k);
  src.getContext('2d').drawImage(img, 0, 0, src.width, src.height); URL.revokeObjectURL(url);
  const b = bounds(src);
  if (b.empty) return status('This picture is empty. Please choose another one.', true);
  photo = { src, cut: null, transparent: b.clear > .03 };
  $('tools').hidden = false; $('photoLabel').textContent = 'Change photo'; $('cut').checked = true; $('cut').disabled = photo.transparent;
  makeSprite();
  if (photo.transparent) return status('Photo added.');
  await removeBackground(mine);
}
async function removeBackground(mine) {
  const p = photo; status('Removing the background… The first time can take a little while.'); $('cut').disabled = true;
  try {
    const c = await cutout(p.src);
    if (mine !== job) return;
    p.cut = c; status('Photo added.');
  } catch (e) {
    if (mine !== job) return;
    console.error(e); $('cut').checked = false;
    status(e.message === 'none' ? 'No person was found, so the whole photo is shown.' : 'The background could not be removed here, so the whole photo is shown.', true);
  }
  $('cut').disabled = false; makeSprite();
}

// ---------- Background remover (MediaPipe, bundled in vendor/selfie) ----------
let seg = null, waiting = null;
function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('script')); }; document.head.append(s); }); }
async function mask(src) {
  if (!seg) {
    if (!window.SelfieSegmentation) await script('vendor/selfie/selfie_segmentation.js');
    const s = new SelfieSegmentation({ locateFile: f => 'vendor/selfie/' + f });
    s.setOptions({ modelSelection: 0, selfieMode: false });
    s.onResults(r => { if (waiting) { const c = canvas(r.segmentationMask.width, r.segmentationMask.height); c.getContext('2d').drawImage(r.segmentationMask, 0, 0); waiting(c); waiting = null; } });
    await s.initialize(); seg = s;
  }
  const got = new Promise(ok => { waiting = ok; });
  await seg.send({ image: src });
  return got;
}
let chain = Promise.resolve();
function cutout(src) {
  const run = chain.then(() => { let t; const late = new Promise((_, no) => { t = setTimeout(() => no(new Error('slow')), 90000); }); return Promise.race([cutoutNow(src), late]).finally(() => clearTimeout(t)); });
  chain = run.catch(() => {}); return run;
}
function box(a, w, h, r) {
  const b = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let s = 0, n = 0; const q = y * w; for (let x = 0; x < Math.min(r, w); x++) { s += a[q + x]; n++; } for (let x = 0; x < w; x++) { if (x + r < w) { s += a[q + x + r]; n++; } if (x - r - 1 >= 0) { s -= a[q + x - r - 1]; n--; } b[q + x] = s / n; } }
  for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let y = 0; y < Math.min(r, h); y++) { s += b[y * w + x]; n++; } for (let y = 0; y < h; y++) { if (y + r < h) { s += b[(y + r) * w + x]; n++; } if (y - r - 1 >= 0) { s -= b[(y - r - 1) * w + x]; n--; } o[y * w + x] = s / n; } }
  return o;
}
async function cutoutNow(src) {
  const small = Math.min(1, 1024 / Math.max(src.width, src.height)), inp = canvas(src.width * small, src.height * small);
  inp.getContext('2d').drawImage(src, 0, 0, inp.width, inp.height);
  const m = await mask(inp);
  const k = Math.min(1, 800 / Math.max(src.width, src.height)), w = Math.round(src.width * k), h = Math.round(src.height * k), n = w * h;
  const read = c => { const t = canvas(w, h), g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); return g.getImageData(0, 0, w, h); };
  const pic = read(src).data, md = read(m), p = new Float32Array(n), I = new Float32Array(n);
  let opaque = 0; for (let i = 0; i < n; i++) if (md.data[i * 4 + 3] > 250) opaque++;
  const ch = opaque > n * .995 ? 0 : 3;               // the mask is in alpha on most browsers, red on some
  for (let i = 0; i < n; i++) { p[i] = md.data[i * 4 + ch] / 255; I[i] = (pic[i * 4] * .3 + pic[i * 4 + 1] * .59 + pic[i * 4 + 2] * .11) / 255; }
  // Keep only the biggest person-shaped area.
  const id = new Int32Array(n), stack = new Int32Array(n); let best = 0, bestN = 0, next = 0;
  for (let i = 0; i < n; i++) if (p[i] > .4 && !id[i]) { next++; let sp = 0, c = 0; stack[sp++] = i; id[i] = next; while (sp) { const q = stack[--sp], x = q % w; c++; if (x && p[q - 1] > .4 && !id[q - 1]) { id[q - 1] = next; stack[sp++] = q - 1; } if (x < w - 1 && p[q + 1] > .4 && !id[q + 1]) { id[q + 1] = next; stack[sp++] = q + 1; } if (q >= w && p[q - w] > .4 && !id[q - w]) { id[q - w] = next; stack[sp++] = q - w; } if (q < n - w && p[q + w] > .4 && !id[q + w]) { id[q + w] = next; stack[sp++] = q + w; } } if (c > bestN) { bestN = c; best = next; } }
  if (bestN < n * .02) throw new Error('none');
  for (let i = 0; i < n; i++) if (id[i] && id[i] !== best) p[i] = 0;
  // Snap the soft edge to the real edges of the photo.
  const r = Math.max(3, Math.round(Math.max(w, h) / 130)), eps = 4e-4, mul = (a, b) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * b[i]; return o; };
  const mi = box(I, w, h, r), mp = box(p, w, h, r), ii = box(mul(I, I), w, h, r), ip = box(mul(I, p), w, h, r), A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) { A[i] = (ip[i] - mi[i] * mp[i]) / (ii[i] - mi[i] * mi[i] + eps); B[i] = mp[i] - A[i] * mi[i]; }
  const ma = box(A, w, h, r), mb = box(B, w, h, r), out = new ImageData(w, h);
  for (let i = 0; i < n; i++) { let v = ma[i] * I[i] + mb[i]; v = p[i] > .97 ? Math.max(v, p[i]) : p[i] < .03 ? Math.min(v, p[i]) : v; v = Math.min(1, Math.max(0, (v - .45) / .35)); out.data[i * 4 + 3] = 255 * v * v * (3 - 2 * v); }
  const mc = canvas(w, h); mc.getContext('2d').putImageData(out, 0, 0);
  const c = canvas(src.width, src.height), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(mc, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.drawImage(src, 0, 0);
  return c;
}

// ---------- Moving the photo ----------
const ptr = new Map(); let gap = 0, moved = false;
const toZoom = v => Math.pow(4, v / 100), setZoom = z => { pos.zoom = Math.min(4, Math.max(.25, z)); $('zoom').value = Math.log(pos.zoom) / Math.log(4) * 100; };
pad.addEventListener('pointerdown', e => { moved = false; if (!sprite) return; pad.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); pad.classList.add('drag'); gap = 0; });
pad.addEventListener('pointermove', e => {
  const a = ptr.get(e.pointerId); if (!a) return;
  const k = W / view.getBoundingClientRect().width / ptr.size;
  pos.x += (e.clientX - a[0]) * k; pos.y += (e.clientY - a[1]) * k; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = true;
  if (ptr.size === 2) { const [p, q] = [...ptr.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (gap) setZoom(pos.zoom * d / gap); gap = d; }
  keepNear(); redraw();
});
for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, e => { ptr.delete(e.pointerId); gap = 0; if (!ptr.size) pad.classList.remove('drag'); });
function keepNear() {
  if (sprite && !sprite.cut) {   // a framed photo always fills its frame
    pos.zoom = Math.max(1, pos.zoom); const k = pos.base * pos.zoom, w = sprite.img.width * k / 2, h = sprite.img.height * k / 2;
    pos.x = Math.min(FRAME.x + w, Math.max(FRAME.x + FRAME.w - w, pos.x)); pos.y = Math.min(FRAME.y + h, Math.max(FRAME.y + FRAME.h - h, pos.y)); return;
  }
  pos.x = Math.min(900, Math.max(-150, pos.x)); pos.y = Math.min(2200, Math.max(-300, pos.y)); }
pad.addEventListener('click', () => { if (!sprite) $('photo').click(); });
pad.addEventListener('wheel', e => { if (!sprite) return; e.preventDefault(); setZoom(pos.zoom * Math.exp(-e.deltaY * .0012)); keepNear(); redraw(); }, { passive: false });
pad.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') ) { e.preventDefault(); return $('photo').click(); }
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || !sprite) return;
  e.preventDefault(); const s = e.shiftKey ? 40 : 8; pos.x += d[0] * s; pos.y += d[1] * s; keepNear(); redraw();
});

// ---------- Form ----------
$('photo').addEventListener('change', e => { openPhoto(e.target.files[0]); e.target.value = ''; });
$('zoom').addEventListener('input', e => { pos.zoom = toZoom(+e.target.value); keepNear(); redraw(); });
$('turn').addEventListener('input', e => { pos.rot = +e.target.value; redraw(); });
$('flip').addEventListener('click', () => { pos.flip *= -1; redraw(); });
$('center').addEventListener('click', () => makeSprite());
$('cut').addEventListener('change', () => { if ($('cut').checked && photo && !photo.cut) removeBackground(job); else makeSprite(); });
$('line').addEventListener('change', () => makeSprite(true));
for (const id of ['name', 'msg', 'tag', 'year']) $(id).addEventListener('input', redraw);
function days() { const n = new Date(2028, +$('month').value + 1, 0).getDate(), d = Math.min(n, +$('day').value || 1); $('day').replaceChildren(...Array.from({ length: n }, (_, i) => new Option(i + 1, i + 1))); $('day').value = d; }
$('month').addEventListener('change', () => { days(); redraw(); }); $('day').addEventListener('change', redraw);
for (const id of ['c1', 'c2', 'c3']) $(id).addEventListener('input', () => { store.set(id, $(id).value); redraw(); });
$('form').addEventListener('submit', e => e.preventDefault());
$('logo').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const url = URL.createObjectURL(f);
  try { const i = await load(url), k = Math.min(1, 400 / Math.max(i.naturalWidth, i.naturalHeight)), c = canvas(i.naturalWidth * k, i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); logo = c; store.set('logo', c.toDataURL('image/png')); $('nologo').hidden = false; redraw(); }
  catch (x) { status('The logo could not be opened. Please use a JPG or PNG.', true); }
  URL.revokeObjectURL(url);
});
$('nologo').addEventListener('click', async () => { store.set('logo', null); $('nologo').hidden = true; await siteLogo(); redraw(); });
$('reset').addEventListener('click', () => {
  if ((photo || $('name').value) && !confirm('Clear this poster and start a new one?')) return;
  job++; photo = sprite = null; ptr.clear(); pad.classList.remove('on'); $('tools').hidden = true; $('photoLabel').textContent = 'Choose photo'; $('line').checked = true;
  $('name').value = ''; $('msg').value = DEFAULTS.msg; $('tag').value = DEFAULTS.tag; status('Use a clear photo from the waist up.'); redraw(); scrollTo({ top: 0 });
});
const poster = $('poster');
for (const t of ['dragenter', 'dragover']) addEventListener(t, e => { e.preventDefault(); poster.classList.add('over'); });
for (const t of ['dragleave', 'drop']) addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || !e.relatedTarget) poster.classList.remove('over'); });
addEventListener('drop', e => { const f = [...e.dataTransfer.files].find(f => f.type.startsWith('image/')); if (f) openPhoto(f); });
addEventListener('paste', e => { const f = [...e.clipboardData.files].find(f => f.type.startsWith('image/')); if (f) { e.preventDefault(); openPhoto(f); } });

// ---------- Ready-made messages (the words are in messages.js) ----------
function useMessage(t) { $('msg').value = t; redraw(); }
function listMessages() {
  const only = $('kind').value, now = $('msg').value.trim(), out = [];
  for (const [kind, all] of Object.entries(MESSAGES)) {
    if (only && only !== kind) continue;
    const h = document.createElement('h3'); h.textContent = kind; out.push(h);
    for (const t of all) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', t === now);
      b.addEventListener('click', () => { useMessage(t); $('book').close(); }); out.push(b);
    }
  }
  $('list').replaceChildren(...out); $('list').scrollTop = 0;
}
$('kind').append(new Option('All messages', ''), ...Object.keys(MESSAGES).map(k => new Option(k, k)));
$('kind').addEventListener('change', listMessages);
$('pick').addEventListener('click', () => { listMessages(); $('book').showModal(); });
$('bookClose').addEventListener('click', () => $('book').close());
$('book').addEventListener('click', e => { if (e.target === $('book')) $('book').close(); });
$('surprise').addEventListener('click', () => {   // stays in the group picked last
  const pool = ($('kind').value ? MESSAGES[$('kind').value] : Object.values(MESSAGES).flat()).filter(t => t !== $('msg').value.trim());
  if (pool.length) useMessage(pool[Math.floor(Math.random() * pool.length)]);
});

// ---------- Saving ----------
const show = () => { $('status').scrollIntoView({ block: 'center' }); return false; };
function ready() {
  if (!photo) { status('Please add a photo first.', true); return show(); }
  if ($('cut').disabled && !photo.transparent) { status('Please wait. The background is still being removed.', true); return show(); }
  if (!$('name').value.trim()) { status('Please type the name of the celebrant.', true); $('name').focus(); return false; }
  return true;
}
async function makeFile() {
  const c = canvas(W * 2, H * 2); draw(c.getContext('2d'), 2, false);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!blob) throw new Error('save');
  const n = $('name').value.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'poster';
  return new File([blob], `Birthday-${n}-${MONTHS[$('month').value]}-${$('day').value}.png`, { type: 'image/png' });
}
async function output(btn, use) {
  if (!ready()) return; btn.disabled = true;
  try { await use(await makeFile()); } catch (e) { if (e.name !== 'AbortError') { console.error(e); status('The poster could not be saved. Please try again.', true); } }
  btn.disabled = false;
}
$('save').addEventListener('click', e => output(e.currentTarget, async f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); status('Poster saved.'); }));
$('share').addEventListener('click', e => output(e.currentTarget, f => navigator.share({ files: [f] })));
try { $('share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] })); } catch (e) {}

// ---------- Start ----------
async function siteLogo() {   // logo.png in the repository is used for everyone
  logo = null;
  try { const r = await fetch('logo.png'); if (r.ok) logo = await load(URL.createObjectURL(await r.blob())); } catch (e) {}
}
(async () => {
  $('month').replaceChildren(...MONTHS.map((m, i) => new Option(m, i)));
  const now = new Date(); $('month').value = now.getMonth(); days(); $('day').value = now.getDate();
  $('year').value = Math.max(DEFAULTS.year, now.getFullYear()); $('msg').value = DEFAULTS.msg; $('tag').value = DEFAULTS.tag;
  for (const id of ['c1', 'c2', 'c3']) $(id).value = store.get(id) ?? DEFAULTS[id];
  const fonts = [new FontFace('Kaushan Script', `url(${ASSETS.kaushan})`), new FontFace('Outfit', `url(${ASSETS.outfit})`, { weight: '100 900' })];
  for (const f of fonts) document.fonts.add(f);
  await Promise.all(fonts.map(f => f.load().catch(() => {})));
  [art.back, art.front, art.gifts] = await Promise.all([load(ASSETS.back), load(ASSETS.front), load(ASSETS.gifts)]);
  redraw();
  const mine = store.get('logo');
  if (mine) { try { logo = await load(mine); $('nologo').hidden = false; } catch (e) { await siteLogo(); } } else await siteLogo();
  redraw();
})();
