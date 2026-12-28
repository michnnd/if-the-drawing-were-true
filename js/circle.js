// Least-squares circle through a pen line (Kasa's method). No DOM, so it can be tested.
export function fit(p) {
  const n = p.length, mxx = p.reduce((s, q) => s + q.x, 0) / n, myy = p.reduce((s, q) => s + q.y, 0) / n; let A = 0, B = 0, C = 0, D = 0, E = 0;
  for (const q of p) { const u = q.x - mxx, v = q.y - myy, z = u * u + v * v; A += u * u; B += u * v; C += v * v; D += u * z; E += v * z; }
  const det = 2 * (A * C - B * B), far = Math.max(...p.map(q => Math.hypot(q.x - p[0].x, q.y - p[0].y)));
  if (far < 5 || Math.abs(det) < 1e-6) return { x: mxx, y: myy, r: Math.max(3, far / 2) };
  const u = (D * C - E * B) / det, v = (E * A - D * B) / det, r = Math.sqrt(u * u + v * v + (A + C) / n);
  return r > far ? { x: mxx, y: myy, r: far / 2 } : { x: u + mxx, y: v + myy, r }; // an open arc: trust its width
}

// Is the line round enough to call a circle? Returns '' or what to tell the person.
export function complaint(p, c, tinyOk) {
  const far = Math.max(...p.map(q => Math.hypot(q.x - p[0].x, q.y - p[0].y)));
  if (far < 5) return tinyOk ? '' : 'That was a dot. Draw a round circle.';
  if (far < 16) return ''; // too small to judge its shape
  const off = Math.sqrt(p.reduce((s, q) => s + (Math.hypot(q.x - c.x, q.y - c.y) / c.r - 1) ** 2, 0) / p.length), seen = new Set();
  p.forEach((q, i) => { const o = p[Math.max(0, i - 1)]; for (let k = 0; k <= 8; k++) seen.add(Math.floor((Math.atan2(o.y + (q.y - o.y) * k / 8 - c.y, o.x + (q.x - o.x) * k / 8 - c.x) + Math.PI) / Math.PI * 6)); }); // which directions the pen covered, also between points of a fast line
  const long = p.reduce((s, q, i) => i ? s + Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y) : 0, 0) / (2 * Math.PI * c.r);
  return off > .24 || seen.size < 8 || long > 2.6 ? 'I could not read that as a circle. Try once more, rounder.' : '';
}
