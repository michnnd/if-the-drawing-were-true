import * as M from './model.js';
import * as W from './words.js';
const Q = [
  ['A poster shows the planets in a row, close together, each about the size of a coin. What does it get wrong to fit on the wall?', ['The colours of the planets', 'The gaps between them', 'The order of the planets'], 1, 'At the size of a one-dirham or one-euro coin for the Earth (about 24 mm), the Moon is 0.7 m away and the Sun is 280 m away. A poster has to squash the gaps.'],
  ['A lunar eclipse diagram shows the Earth’s shadow swallowing the Moon every time it passes behind. What should you ask first?', ['How far away is the Moon drawn?', 'What time was it drawn?', 'Is the shadow the right colour?'], 0, 'Drawn close, the Moon can hardly miss the shadow. At 60 Earth radii a small tilt of its orbit is enough to miss it most months.'],
  ['When is it fine for a drawing to be out of scale?', ['Never, it is always a mistake', 'When it tells you what it changed', 'When the real thing is very big'], 1, 'A phases diagram drawn to scale would be a dot and a smaller dot. Squashing the distance is a good choice. Hiding it is not.'],
];
const strip = (list, o) => { // one dot per diagram, log scale of "times too close"
  const Wd = 1000, L = 10, R = 990, x = v => L + (R - L) * Math.log(v / o.lo) / Math.log(o.hi / o.lo), bins = {}, r = 9; let top = 0;
  const dots = list.map(d => ({ ...d, v: Math.max(o.lo, Math.min(o.hi, d.times_too_close)) })).sort((p, q) => p.v - q.v).map(d => { const b = Math.round(x(d.v) / 19); bins[b] = (bins[b] || 0) + 1; top = Math.max(top, bins[b]); return { ...d, px: b * 19, n: bins[b] }; });
  const H = top * 20 + 78, base = H - 48;
  return `<svg id="strip" viewBox="0 0 ${Wd} ${H}" role="group" aria-label="${o.label}"><line x1="${L}" x2="${R}" y1="${base + 6}" y2="${base + 6}" stroke="#c9dcea" stroke-width="2"/>${o.ticks.map(t => `<text x="${x(t)}" y="${base + 27}" text-anchor="middle">${t === 1 ? 'true' : t.toLocaleString('en') + '×'}</text>`).join('')}<text x="${R}" y="${H - 2}" text-anchor="end">times too close</text>${dots.map(d => `<a href="${d.page_url}" aria-label="${d.title.replace(/"/g, '')}: ${W.close(d.times_too_close)}"><title>${d.title.replace(/</g, '')}: ${W.close(d.times_too_close)}</title><circle cx="${d.px}" cy="${base - 4 - (d.n - 1) * 20}" r="${r}"/></a>`).join('')}</svg>`;
};
const med = v => { v = [...v].sort((a, b) => a - b); const n = v.length; return n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2; };

export async function notes(el) {
  el.innerHTML = `
<section><h2>Every drawing makes a claim</h2><div>
<p>A textbook has to fit the Moon on the page, so it moves it closer. That is a fair thing to do. But if the picture does not say so, a reader cannot know which parts to believe.</p>
<p>In 2011 two researchers measured 30 Earth and Moon pictures from eight middle school textbooks. The typical one put the Moon <b>23 times too close</b>, near enough for Earth’s pull to tear loose rock apart. Two of the 30 carried a warning about scale. When 35 sixth graders were asked to draw it to scale, their typical Moon was <b>16 times too close</b>. <a href="#sources">Taylor and Grundstrom, 2011</a></p>
<p>This page takes any such drawing at its word. The same laws run in every world here. Only the distance and size come from the paper.</p></div></section>

<section><h2>We measured more of them</h2><div id="survey-text"><p>Loading the measurements.</p></div><div class="wide" id="survey"></div></section>

<section><h2>Now read one without us</h2><div id="quiz"></div></section>

<section><h2>In a classroom, 20 minutes</h2><div><ol>
<li><b>Draw, 3 min.</b> Everyone draws the Earth and Moon on paper, to scale, as well as they can. No hints.</li>
<li><b>Predict, 3 min.</b> In pairs: if this drawing were exactly right, what would the night look like? The sea? Write one sentence.</li>
<li><b>Step in, 5 min.</b> Copy the drawing here and look. Was the prediction right?</li>
<li><b>Move it back, 4 min.</b> Measure the drawn Earth with a ruler. The Moon belongs 30 of those widths away. Walk there.</li>
<li><b>Judge, 5 min.</b> Open any page of the textbook. What did the artist change to fit the page? Does the caption say so?</li></ol>
<p><a href="sheet.html">Printable worksheet, one page</a>. No sign-in, nothing is stored or sent, and it works with a finger, a mouse or two sliders.</p></div></section>

<section><h2>How we would find out if it works</h2><div>
<p>It has not been tried with students yet, so we do not claim that it teaches. This is the trial we would run, and what would count as failing.</p>
<ol><li><b>Two groups, drawn by lot within each class.</b> Both draw first. One steps into its own drawing. The other sees its drawing beside the correct one, for the same time. So the test is against good teaching, not against nothing.</li>
<li><b>Two weeks later, all draw again,</b> and mark what is out of scale in a picture they have never seen, from another subject.</li>
<li><b>Main measure:</b> how many times too close the second Moon is, on a log scale. A computer measures it, blind to group.</li>
<li><b>Size:</b> 300 students in each group, allowing for 15% who miss the second drawing, would show a difference of 0.25 standard deviations 8 times in 10. We chose 0.25 as the smallest gain worth a teacher’s 20 minutes. A 2025 review found about 0.35 for comparing a drawing with a given one <i>against no such help</i>, so beating that help should be harder.</li>
<li><b>First, a pilot</b> with two classes, to find out where the instructions fail.</li>
<li><b>It fails if</b> the second drawings are no better than the comparison group’s, or if students now say that every picture is wrong.</li></ol></div></section>

<section><h2>What the engine does, and does not</h2><div>
<p>It reads two circles. The drawn Earth is the ruler. Everything else follows from distance and size.</p></div>
<div class="wide scroll"><table><thead><tr><th>What you see</th><th>Rule</th><th>Check: the real Moon and Sun</th><th>Known value</th></tr></thead><tbody>
<tr><td>Width in the sky</td><td>Geometry, from where you stand</td><td>${M.REAL_ANGLE.toFixed(2)}°</td><td>about 0.52°</td></tr>
<tr><td>One orbit</td><td>Kepler’s third law</td><td>${(M.month(M.K.moonD) / 24).toFixed(1)} days</td><td>27.3 days</td></tr>
<tr><td>Tide</td><td>Height the sea would settle at, without the shortcut that assumes a far Moon</td><td>${W.metres(M.tideRange(M.K.moonD, M.K.moonR).range)} from low to high</td><td>about 54 cm</td></tr>
<tr><td>A torn Moon</td><td>Roche limit for a body with no strength, 2.44 ∛(density ratio)</td><td>${(Math.round(M.FLUID * M.K.earthKm / 100) * 100).toLocaleString('en')} km</td><td>about 18,400 km</td></tr>
<tr><td>Ground temperature</td><td>Balance of sunlight and heat, plus today’s 33 °C of greenhouse warming</td><td>${Math.round(M.groundTemp(M.K.sunD, M.K.sunR))} °C</td><td>about 15 °C</td></tr></tbody></table></div>
<div></div><div><ul>
<li>The drawn Moon keeps the real Moon’s density, so a bigger circle is a heavier Moon. The drawn Sun keeps the real surface temperature.</li>
<li>The tide on screen is for the town, at 45° north. Real seas slosh, lag and hit coasts, so for a very close Moon it is only a rough size, and the screen says so.</li>
<li>A real Moon has some strength. Inside the limit it might hold for a while. We show it torn, as loose rock would be. A “Moon” drawn almost as heavy as the Earth is left whole, because the rule no longer fits.</li>
<li>The ring forms in seconds here. In nature it would take far longer.</li>
<li>In a tilted view the distance on paper is not the distance meant. Our data marks the five tilted ones; without them the typical values change little.</li>
<li>The town, the season and the time of night are chosen so that there is something to see.</li></ul></div></section>

<section id="sources"><h2>Sources</h2><div><ul>
<li>Taylor and Grundstrom (2011). Diagrammatic Representational Constraints of Spatial Scale in Earth–Moon System Astronomy Instruction. <i>Astronomy Education Review</i> 10, 010104. <a href="https://doi.org/10.3847/AER2009075">doi.org/10.3847/AER2009075</a></li>
<li>Leutner and Biele (2025), on support for drawing to learn. <a href="https://doi.org/10.1007/s10648-025-10067-7">doi.org/10.1007/s10648-025-10067-7</a></li>
<li>Galano and others (2018), on how textbook images feed wrong models. <a href="https://doi.org/10.1103/PhysRevPhysEducRes.14.010145">doi.org/10.1103/PhysRevPhysEducRes.14.010145</a></li>
<li>NASA fact sheets: <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html">Moon</a>, <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html">Sun</a>. Moon map: <a href="https://svs.gsfc.nasa.gov/4720">NASA’s Scientific Visualization Studio</a>.</li>
<li>Close relatives: <a href="https://www.colorado.edu/atlas/orbitsim">OrbitSim</a> reads drawn bodies to teach orbits, <a href="https://arxiv.org/abs/2405.18614">Augmented Physics</a> animates what a textbook diagram means, and <a href="https://joshworth.com/dev/pixelspace/pixelspace_solarsystem.html">If the Moon Were Only 1 Pixel</a> shows the true distances. We found none that takes the scale of a drawing literally and shows what follows.</li>
<li>Code and data: <a href="https://github.com/michnnd/if-the-drawing-were-true">github.com/michnnd/if-the-drawing-were-true</a>. Made by Mosab.</li></ul></div></section>`;

  el.querySelector('#quiz').innerHTML = Q.map(([q, a], i) => `<fieldset class="quiz"><legend>${q}</legend>${a.map((t, k) => `<button data-q="${i}" data-k="${k}">${t}</button>`).join('')}<p aria-live="polite"></p></fieldset>`).join('');
  el.querySelector('#quiz').onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = Q[b.dataset.q], ok = +b.dataset.k === q[2]; b.className = ok ? 'right' : 'wrong'; b.parentNode.querySelector('p').textContent = ok ? q[3] : 'Look again.'; };
  try {
    const d = await (await fetch('survey/survey.json')).json(), m = d.filter(q => q.kind === 'moon'), s = d.filter(q => q.kind === 'sun'), note = d.filter(q => q.scale_note && !/^none$/i.test(q.scale_note)).length, tm = m.map(q => q.times_too_close), ts = s.map(q => q.times_too_close);
    const over = tm.filter(q => q > 1.12);
    el.querySelector('#survey-text').innerHTML = `<p>We searched Wikimedia Commons, wrote down the rule first, ran six searches, took the first five Earth and Moon diagrams from each that met it, and measured the circles. The typical one puts the Moon <b>${W.factor(med(tm))} times too close</b>. ${tm.length - over.length} of the ${m.length} are drawn to scale. In ${tm.filter(q => M.K.moonD / q < M.FLUID).length}, Earth’s pull would tear loose rock apart.</p><p>Five of them explain the tides. Taken at their word, at least three would raise the sea by several kilometres.</p><p>In ${s.length} Earth and Sun diagrams, the typical Sun is ${W.factor(med(ts))} times too close. Of all ${d.length}, only ${note} say anything about scale in the picture, its title or its description. Each dot is one diagram and opens its page.</p><p><a href="https://github.com/michnnd/if-the-drawing-were-true/blob/main/survey/METHOD.md">Rule, exclusions and error check</a> · <a href="survey/survey.json">Data</a></p>`;
    el.querySelector('#survey').innerHTML = strip(m, { lo: .8, hi: 60, ticks: [1, 2, 5, 10, 20, 50], label: 'How many times too close the Moon is in each diagram' });
  } catch { el.querySelector('#survey-text').innerHTML = '<p>The measurements could not be loaded.</p>'; }
}
