import * as M from './model.js';
import * as W from './words.js';
import { fit, complaint } from './circle.js';
import { createWorld } from './world.js';
import { notes } from './notes.js';

const $ = q => document.querySelector(q), stage = $('#stage'), PW = 1000, PH = 640, A4 = 297;
const film = !!window.__film, still = matchMedia('(prefers-reduced-motion: reduce)').matches && !film;
let mode = 'moon', a = null, b = null, live = null, source = null, tries = { moon: [], sun: [] }, step = 'draw', world, gallery = [];
const other = () => mode === 'moon' ? 'Moon' : 'Sun';
const real = () => mode === 'moon' ? { D: M.K.moonD, s: M.K.moonR } : { D: M.K.sunD, s: M.K.sunR };

try { world = createWorld($('#world')); } catch (e) { stage.classList.add('flat'); console.warn('No WebGL here, showing numbers only'); }

/* ---------- paper ---------- */
const pad = $('#pad'), px = pad.getContext('2d'), mini = $('#mini'), mx = mini.getContext('2d');
function ink(c, w, h, k, box) { // box: a photo under the circles
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h);
  if (box) { c.fillStyle = '#fff'; c.fillRect(0, 0, PW, PH); c.drawImage(box.img, box.x, box.y, box.w, box.h); }
  c.lineCap = c.lineJoin = 'round';
  const wob = (o, fill) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const t = i / 90 * Math.PI * 2, r = o.r * (1 + Math.min(.02, .6 / o.r) * Math.sin(t * 3 + o.x)); c.lineTo(o.x + r * Math.cos(t), o.y + r * Math.sin(t)); } if (fill) { c.fillStyle = fill; c.fill(); } c.lineWidth = box ? 5 : Math.min(4.5, Math.max(2, o.r * .3)); c.strokeStyle = box ? '#d9362b' : '#2743c9'; c.stroke(); };
  const tag = (o, t) => { c.font = '600 25px Schib,sans-serif'; c.fillStyle = '#2743c9'; c.textAlign = 'center'; const y = o.y + o.r + 32; c.fillText(t, Math.min(PW - 40, Math.max(40, o.x)), y > PH - 40 ? o.y - o.r - 14 : y); };
  if (a) { wob(a, box ? null : '#2743c922'); if (!box) tag(a, 'Earth'); }
  if (b) { wob(b, box ? null : mode === 'moon' ? '#17203a14' : '#ffc12e66'); if (!box) tag(b, other()); }
  if (live) { c.beginPath(); live.forEach(p => c.lineTo(p.x, p.y)); c.lineWidth = 4; c.strokeStyle = '#2743c9'; c.stroke(); }
}
function paint() {
  const r = pad.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
  pad.width = pad.offsetWidth * d; pad.height = pad.offsetHeight * d; ink(px, PW, PH, pad.width / PW, source?.box);
}
function paintMini() { mini.width = 460; mini.height = 460 * PH / PW; ink(mx, PW, PH, .46, source?.box); $('#minicap').textContent = source ? source.credit : 'Your drawing'; }

const at = e => { const r = pad.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * PW, y: (e.clientY - r.top) / r.height * PH }; };
pad.addEventListener('pointerdown', e => { if (a && b) { if (source) return; b = null; } pad.setPointerCapture(e.pointerId); live = [at(e)]; paint(); });
pad.addEventListener('pointermove', e => { if (!live) return; for (const q of e.getCoalescedEvents?.() ?? [e]) live.push(at(q)); paint(); });
const lift = () => { if (!live) return; const line = live, c = fit(line); live = null; const no = complaint(line, c, a && !b && a.r < 40);
  if (!no) { if (!a) a = c; else b = c; } ask(); if (no) $('#padnote').textContent = no; paint(); };
const overlap = () => { if (!a || !b) return false; const d = M.read(a, b); return d.D < (1 + d.s) * 1.02; };
pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', () => { live = null; paint(); });

function ask() {
  const t = tries[mode].length;
  $('#ask').textContent = !a ? (t ? 'Draw the Earth again. Leave room.' : 'Draw the Earth.') : !b ? `Now draw the ${other()} where you think it goes.` : source ? source.title : overlap() ? `The ${other()} is touching the Earth. Nobody would be left to look.` : 'That is your drawing. Now live in it.';
  const best = 2 * A4 * .97 / (M.K.moonD + 1.3);
  $('#padnote').textContent = !a ? (t && mode === 'moon' ? `To fit on this page, the Earth can be at most ${Math.round(best / A4 * 100)} mm wide on a page 10 cm wide.` : 'One circle, with your finger, pen or mouse.') : !b ? 'Any size, any place. There is no trick.' : overlap() ? `Draw the ${other()} again, apart from the Earth.` : '';
  $('#swap').hidden = !(a && b) || !!source;
  $('#go').disabled = !(a && b) || overlap();
}
function clear() { a = b = live = source = null; ask(); paint(); }

/* ---------- steps ---------- */
function show(s) { step = s; stage.dataset.step = s; $('#draw').hidden = s !== 'draw'; $('#seen').hidden = s !== 'seen'; $('#truth').hidden = s !== 'truth'; if (s === 'draw') paint(); compose(); }
const compose = () => { if (!world) return; const on = step === 'seen'; world.frame(on ? 150 : 0, on ? $('#bar').offsetHeight : 0); };
function values(k) { // k = 0 the drawing, 1 the real thing
  const d = M.read(a, b), r = real(), mixv = (p, q) => Math.exp(Math.log(p) * (1 - k) + Math.log(q) * k); return { D: mixv(d.D, r.D), s: mixv(d.s, r.s) };
}
function facts(k) {
  const v = values(k), f = mode === 'moon' ? W.moonFacts(v.D, v.s) : W.sunFacts(v.D, v.s), who = source ? 'this diagram' : 'your drawing';
  const key = f.map(x => x.join()).join(); if (facts.key !== key) { facts.key = key; $('#facts').innerHTML = f.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join(''); }
  let line = k > .985 ? (mode === 'moon' ? 'This is our real Moon.' : 'This is our real Sun.') : k > .015 ? `Now it is ${W.close(real().D / v.D)}.` : mode === 'moon' ? W.moonLine(v.D, v.s, who) : W.sunLine(v.D, v.s, who);
  const T = tries[mode]; if (k <= .015 && !source && T.length > 1 && mode === 'moon') { const x = T.at(-1), y = T[0], w = W.wide(v.s); line = x > .75 && x < 1.34 ? (w ? `The distance is true now. The Moon is ${w}.` : `Now it is true. Your first Moon was ${W.close(y)}.`) : `This time the Moon is ${W.close(x)}. Your first was ${W.close(y)}.`; }
  $('#blend').setAttribute('aria-valuetext', line); blendAt = k;
  if ($('#line').textContent !== line) $('#line').textContent = line; return v;
}
function enter() {
  const from = $('#sheet').getBoundingClientRect(), d = M.read(a, b);
  if (!source) tries[mode].push(real().D / d.D);
  paintMini(); $('#blend').value = 0; cur = ''; $('#sub').textContent = ''; $('#mixa').textContent = source ? 'This diagram' : 'Your drawing'; show('seen'); facts(0); $('#line').focus({ preventScroll: true }); said = [];
  $('#mixb').textContent = mode === 'moon' ? 'The real Moon' : 'The real Sun';
  world?.set(mode, d.D, d.s); world?.begin(); if (world) { world.S.look = { x: 0, y: 0 }; world.S.run = true; $('#pause').textContent = 'Pause'; }
  const th = $('#thumb'), to = th.getBoundingClientRect(); if (!still && to.width && from.width) th.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width}) rotate(-.6deg)`, transformOrigin: '0 0' }, { transform: 'rotate(-2deg)', transformOrigin: '0 0' }], { duration: 1100, easing: 'cubic-bezier(.5,0,.1,1)' });
  world?.renderer.domElement.animate([{ opacity: 0 }, { opacity: 1 }], { duration: still ? 0 : 1200 });
}
$('#go').onclick = enter; $('#clear').onclick = clear; $('#swap').onclick = () => { [a, b] = [b, a]; ask(); paint(); };
$('#again').onclick = $('#retry').onclick = () => { clear(); show('draw'); idle(); };
$('#back').onclick = () => show('seen');
$('#blend').oninput = e => { cur = ''; $('#sub').textContent = ''; subT = performance.now() - 2400; const v = facts(e.target.value / 1000); world?.morph(v.D, v.s); };
$('#pause').onclick = e => { if (!world) return; world.S.run = !world.S.run; e.target.textContent = world.S.run ? 'Pause' : 'Play'; };
document.querySelectorAll('nav button').forEach(n => n.onclick = () => { mode = n.dataset.mode; document.querySelectorAll('nav button').forEach(q => q.setAttribute('aria-pressed', q === n)); $('#kd-label').textContent = `Distance of the ${other()}`; $('#ks-label').textContent = `Size of the ${other()}`; clear(); show('draw'); idle(); });
function idle() { if (!world) return; world.set('moon', M.K.moonD, M.K.moonR); world.begin(); }

/* one quiet line that says what is happening right now */
let said = [], blendAt = 0, subT = 0, cur = '';
function narrate(now) {
  if (step !== 'seen' || !world || now - subT < (cur ? 3400 : 500)) return; const S = world.S, v = values(blendAt), list = [];
  if (mode === 'moon') {
    const x = M.times(v.D), up = S.moonDir?.[1] > 0;
    if (blendAt < .015 && x > 1.12 && !/too close|times/.test($('#line').textContent)) list.push(`The ${source ? 'diagram' : 'drawing'} puts the Moon ${W.close(x)}.`);
    if (S.tear > .75) list.push('The dark gap in the ring is the Earth’s own shadow.', 'Inside this distance, Earth’s pull beats the pull that holds loose rock together.');
    else if (S.tear < .1) { if (S.water > 48) list.push('The church is under water. You are on a raft.'); else if (S.water < -25) list.push('Now the sea has left the bay. It will come back.'); if (M.month(v.D, v.s) < 23 && up) list.push('The Moon outruns the Earth’s spin, so it rises in the west.'); if (blendAt > .985) list.push('The same Moon, the same town, at the true distance.'); }
  } else if (S.temp > 1100) list.push(v.s < 60 ? 'Even a Sun this small is enough, because it is so close.' : 'Hot enough to melt rock.'); else if (S.temp > 100) list.push('Hotter than boiling water, everywhere on Earth.');
  const next = list.find(q => !said.includes(q)) ?? (list.includes(cur) ? cur : ''); if (next && next !== cur) said.push(next); if (next !== cur) { cur = next; $('#sub').textContent = next; } subT = now;
  $('#east').hidden = $('#west').hidden = mode !== 'moon';
}

/* sliders, for keyboards and for anyone who would rather not draw */
const slide = () => { source = null; const s = Math.exp(Math.log(.1) + $('#ks').value / 1000 * Math.log(mode === 'moon' ? 12 : 40)), D = (1 + s) * Math.exp($('#kd').value / 1000 * Math.log(62 / (1 + s) + 1.5)); const r = Math.min(110, (PW - 90) / (1 + D + s), (PH - 150) / 2 / Math.max(1, s)); a = { x: 45 + r, y: PH / 2, r }; b = { x: 45 + r + D * r, y: PH / 2, r: s * r }; ask(); paint(); const m = M.read(a, b); $('#kd').setAttribute('aria-valuetext', `${W.sig(m.D / 2)} Earth widths away`); $('#ks').setAttribute('aria-valuetext', `${W.sig(m.s)} times as wide as the Earth`); };
$('#kd').oninput = $('#ks').oninput = slide;

/* ---------- where it really goes ---------- */
$('#where').onclick = () => {
  show('truth'); const svg = $('#far'), r = real(), e = a.r / PW * A4, D = r.D * e, box = svg.getBoundingClientRect(), k = box.width / box.height, sheets = D / A4;
  const mm = v => v >= 1000 ? W.sig(v / 1000) + ' metres' : v >= 100 ? W.sig(v / 10) + ' cm' : W.sig(v) + ' mm', what = source ? 'If this page were A4 paper' : 'If your page were A4 paper';
  $('#tline').textContent = mode === 'moon' ? `${what}, the Moon would belong ${mm(D)} from the Earth.${sheets > 1.15 ? ` That is ${W.sig(sheets, 2)} pages away.` : ''}` : `${what}, the Sun would belong ${mm(D)} away, and be ${mm(2 * r.s * e)} wide.`;
  const ex = a.x / PW * A4, ey = a.y / PW * A4, h = A4 * PH / PW, bx = b.x / PW * A4, by = b.y / PW * A4, mxr = ex + D, R = r.s * e, right = Math.max(A4, mxr + R), left = -10;
  let kf = 0; const t0 = performance.now(), dur = still ? 0 : mode === 'moon' ? 3200 : 5200;
  const frame = now => { if (step !== 'truth') return; kf = Math.min(1, Math.max(0, (now - t0 - 500) / dur)) || (dur ? 0 : 1); const q = kf * kf * (3 - 2 * kf), w0 = Math.max(A4 * 1.1, h * 1.12 * k), w1 = Math.max(w0, (right - left) * 1.04, 2.3 * R * k), w = Math.exp(Math.log(w0) * (1 - q) + Math.log(w1) * q), y0 = h / 2 + (ey - h / 2) * q, u = w / box.width;
    const x0 = (A4 - w0) / 2 * (1 - q) + (left - (w1 - (right - left)) * .02) * q;
    svg.setAttribute('viewBox', `${x0} ${y0 - w / k / 2} ${w} ${w / k}`);
    const tx = (x, y, t, anc = 'middle') => `<text transform="translate(${x} ${y}) scale(${u})" text-anchor="${anc}" style="font-size:15px">${t}</text>`;
    svg.innerHTML = `<rect x="0" y="0" width="${A4}" height="${h}" fill="#fcfcf9"/><line x1="${ex}" y1="${ey}" x2="${mxr}" y2="${ey}" stroke="#ffc12e" stroke-width="${1.5 * u}" stroke-dasharray="${6 * u} ${6 * u}"/>
      <circle cx="${ex}" cy="${ey}" r="${Math.max(e, 2 * u)}" fill="#2743c9"/><circle cx="${bx}" cy="${by}" r="${Math.max(b.r / PW * A4, .5 * u)}" fill="none" stroke="#d9362b" stroke-width="${2 * u}"/>
      <circle cx="${mxr}" cy="${ey}" r="${Math.max(R, 2.5 * u)}" fill="${mode === 'moon' ? '#e9ecf4' : '#ffc12e'}"/>` + (kf >= 1 ? tx(Math.max(A4 / 2, 40 * u), h + 24 * u, source ? 'the diagram' : 'your page') + tx(Math.min(mxr, right - 30 * u), ey - Math.max(R, 3 * u) - 14 * u, `the ${other()}`) : '');
    if (kf < 1) requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
};

/* ---------- published diagrams ---------- */
const other_ = g => `${g.kind === 'sun' ? 'Sun' : 'Moon'} ${W.close(g.times_too_close)}`;
const lic = g => `${g.credit_short || g.author}, ${g.licence}`;
fetch('survey/gallery.json').then(r => r.ok ? r.json() : []).then(list => { gallery = list; $('#open-gallery').hidden = !list.length;
  $('#cards').innerHTML = list.map((g, i) => `<button data-i="${i}"><img loading="lazy" src="survey/${g.file}" alt=""><span><b>${g.short || g.title}</b>${other_(g)}<br>${lic(g)}</span></button>`).join('');
  $('#cards').onclick = e => { const n = e.target.closest('button'); if (n) step_into(gallery[n.dataset.i]); };
}).catch(() => { $('#open-gallery').hidden = true; });
function step_into(g) {
  const img = new Image(); img.onload = () => { const f = Math.min(PW / g.w, PH / g.h), box = { img, w: g.w * f, h: g.h * f }; box.x = (PW - box.w) / 2; box.y = (PH - box.h) / 2;
    const n = document.querySelector(`nav [data-mode=${g.kind}]`); if (mode !== g.kind) n.click(); const c = o => ({ x: box.x + o.x * f, y: box.y + o.y * f, r: o.r * f });
    source = { box, title: `The red circles mark the Earth and the ${g.kind === 'sun' ? 'Sun' : 'Moon'}.`, credit: lic(g) }; a = c(g.a); b = c(g.b); $('#gallery').hidden = true; show('draw'); ask(); paint(); $('#go').focus(); };
  img.src = 'survey/' + g.file; }
$('#open-gallery').onclick = () => { $('#gallery').hidden = false; $('#cards button')?.focus(); }; $('#close-gallery').onclick = () => { $('#gallery').hidden = true; $('#open-gallery').focus(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#gallery').hidden) $('#close-gallery').click(); });

/* ---------- look around, run ---------- */
if (world) {
  const c = $('#world'); let g = null; c.addEventListener('pointerdown', e => { g = { x: e.clientX, y: e.clientY, l: { ...world.S.look } }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (g) world.S.look = { x: g.l.x + (g.x - e.clientX) * -.0022 * -1, y: Math.max(-.4, Math.min(.9, g.l.y + (e.clientY - g.y) * .0022)) }; }); c.addEventListener('pointerup', () => g = null);
  const size = () => { world.resize(stage.clientWidth, stage.clientHeight); paint(); compose(); }; new ResizeObserver(size).observe(stage); size(); idle();
  const tag = $('#moontag'); window.tagMoon = () => { const p = step === 'seen' && mode === 'moon' && world.S.ang < 1.4 && world.S.tear < .3 && world.S.moonDir[1] > 0 ? world.where() : null; tag.hidden = !(p && p.x > 0 && p.x < innerWidth - 90 && p.y > 60 && p.y < stage.clientHeight - $('#bar').offsetHeight); if (!tag.hidden) { tag.style.left = p.x + 'px'; tag.style.top = p.y + 'px'; } };
  let last = 0, seen = true; new IntersectionObserver(x => seen = x[0].isIntersecting).observe(stage);
  const loop = n => { requestAnimationFrame(loop); if (!seen || step === 'truth' && !film) { last = n; return; } const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; world.S.speed = still ? .25 : 1; world.step(dt); tagMoon(); narrate(n); };
  if (!film) requestAnimationFrame(loop);
} else { new ResizeObserver(paint).observe(stage); }
show('draw'); ask(); document.fonts?.ready.then(paint); notes($('#notes'));
window.APP = { get world() { return world; }, get a() { return a; }, get b() { return b; }, get tries() { return tries; }, step_into: i => step_into(gallery[i]), fit, values, get gallery() { return gallery; } };
