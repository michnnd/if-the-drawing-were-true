// What a drawing says, taken literally. Pure functions, no DOM. Lengths in Earth radii.
export const K = {
  earthKm: 6371, moonD: 60.34, moonR: 0.2727, mu: 0.0123, month: 27.3217, // days
  rhoE: 5513, rhoM: 3344, sunD: 23481, sunR: 109.2, sunT: 5772, albedo: 0.294, greenhouse: 33,
  day: 24, lat: 45,
};
export const FLUID = 2.44 * Math.cbrt(K.rhoE / K.rhoM);   // a body with no strength tears here
export const RIGID = 1.26 * Math.cbrt(K.rhoE / K.rhoM);   // a perfectly stiff one, resting loose rock on it

// Circles on the page -> distance and size, using the drawn Earth as the ruler.
export function read(a, b) {
  const D = Math.hypot(b.x - a.x, b.y - a.y) / a.r, s = b.r / a.r;
  return { D, s, touching: D < 1 + s };
}

/* EARTH AND MOON. The drawn Moon keeps the real Moon's density. */
export const mass = s => K.mu * (s / K.moonR) ** 3;           // in Earths
export const angle = (s, dist) => 2 * Math.asin(Math.min(1, s / dist)) * 180 / Math.PI;
export const REAL_ANGLE = angle(K.moonR, K.moonD);            // from Earth's centre, about 0.52 degrees
export function month(D, s = K.moonR) {                       // hours for one orbit (Kepler)
  return K.month * 24 * Math.sqrt((D / K.moonD) ** 3 * (1 + K.mu) / (1 + mass(s)));
}
// Height the sea would settle at, in metres, for a Moon at zenith angle z (radians).
// Full expression, not the far-away approximation; water's own pull and coasts are ignored.
export function tide(D, s, z) {
  const rho = Math.sqrt(1 + D * D - 2 * D * Math.cos(z));
  return mass(s) * (1 / rho - 1 / D - Math.cos(z) / (D * D)) * K.earthKm * 1000;
}
export function tideRange(D, s) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= 180; i++) { const h = tide(D, s, i * Math.PI / 180); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  return { lo, hi, range: hi - lo };
}
export const moonlight = (D, s) => ((s / (D - 1)) / (K.moonR / (K.moonD - 1))) ** 2; // full Moon overhead
// Highest sea at the town itself (45 degrees north), on a day when the Moon is over the equator
export function townTide(D, s) { let hi = -Infinity; for (let i = 0; i < 180; i++) hi = Math.max(hi, tide(D, s, Math.acos(Math.cos(K.lat * Math.PI / 180) * Math.cos(i * Math.PI / 90)))); return hi; }
// A "Moon" drawn nearly as heavy as the Earth is no longer a small body in its grip, so the limit does not apply
export const fate = (D, s = K.moonR) => D < FLUID && mass(s) < .5 ? 'ring' : 'whole';

/* SUN AND EARTH. The drawn Sun keeps the real Sun's surface temperature. */
export function groundTemp(D, s) { // degrees C, planet average
  return K.sunT * Math.sqrt(s / (2 * D)) * (1 - K.albedo) ** 0.25 + K.greenhouse - 273.15;
}

/* THE SKY from latitude 45, looking south. Returns unit vectors as (right = west, up, back = north). */
const rad = Math.PI / 180;
const local = v => { // equatorial (x to the meridian, y east, z north pole) -> screen axes
  const p = K.lat * rad;
  const up = v[0] * Math.cos(p) + v[2] * Math.sin(p), north = -v[0] * Math.sin(p) + v[2] * Math.cos(p);
  return [-v[1], up, north];
};
export function moonAt(t, D, s, t0 = 0, th0 = START) { // t in hours
  const th = 2 * Math.PI * ((t - t0) / month(D, s) - (t - t0) / K.day) + th0, de = -14 * rad * Math.min(1, Math.max(0, (D - 16) / 14)); // the night we show: a far Moon rides lower, so it stays in view
  const M = [D * Math.cos(de) * Math.cos(th), D * Math.cos(de) * Math.sin(th), D * Math.sin(de)];
  const p = K.lat * rad, O = [Math.cos(p), 0, Math.sin(p)];
  const v = [M[0] - O[0], M[1] - O[1], M[2] - O[2]], len = Math.hypot(...v), L = Math.hypot(...M);
  const z = Math.acos((M[0] * O[0] + M[2] * O[2]) / L);
  return { dir: local(v.map(q => q / len)), dist: len, zenith: z, angle: angle(s, len), th };
}
export const START = 0.55;
export function sunAt(t) {
  const th = -2 * Math.PI * (t / K.day) + Math.PI * 0.62;
  return { dir: local([Math.cos(th), Math.sin(th), 0]), th };
}
export const times = (D) => K.moonD / D;

// A good moment to look up. th is the hour angle: + is east (left), - is west (right).
export function opening(mode, D, s, ahead = .8) {
  const at = th => ((Math.PI * .62 - th) / (2 * Math.PI) * K.day + 48) % K.day; // time when the Sun is at th
  if (mode === 'sun') return { t: at(.62), th: 0 };
  const fast = month(D, s) < K.day;                 // it outruns our spin, so it rises in the west
  return fast ? { t: at(-Math.PI * 1.02), th: -ahead } : { t: at(-Math.PI * .6), th: ahead };
}
