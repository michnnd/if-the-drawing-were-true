// Every number the visitor reads is turned into words here, so tests can check them.
import * as M from './model.js';
export const sig = (v, n = 2) => { if (!isFinite(v) || v === 0) return '0'; const p = Math.pow(10, n - 1 - Math.floor(Math.log10(Math.abs(v)))); return (Math.round(v * p) / p).toLocaleString('en', { maximumFractionDigits: 6 }); };
export const factor = x => x >= 1000 ? sig(x) : x >= 10 ? Math.round(x).toLocaleString('en') : sig(x, 2);
export const metres = m => m >= 1000 ? sig(m / 1000) + ' km' : m >= 1 ? sig(m) + ' m' : Math.round(m * 100) + ' cm';
export const span = h => h < 48 ? sig(h) + ' hours' : sig(h / 24, h > 480 ? 3 : 2) + ' days';
export const close = x => x > 1.12 ? `${factor(x)} times too close` : x < .89 ? `${factor(1 / x)} times too far` : 'at the right distance';

export function moonFacts(D, s) {
  const w = M.angle(s, D - 1) / M.angle(M.K.moonR, M.K.moonD - 1), t = M.townTide(D, s), ring = M.fate(D, s) === 'ring';
  return [
    ['to the Moon', sig(D * M.K.earthKm, 3) + ' km'],
    ring ? ['it is torn into a ring', 'No Moon'] : ['as wide in the sky', factor(w) + ' ×'],
    [ring ? 'highest tide, before it breaks' : t > 100 ? 'highest tide here, roughly' : 'highest tide here', '+' + (t > 100 ? metres(+t.toPrecision(1)) : metres(t))],
    ['for one orbit', span(M.month(D, s))],
  ];
}
// What the visitor would notice first, then how far off the drawing is
export function moonLine(D, s, whose = 'your drawing') {
  const x = M.times(D), t = M.townTide(D, s);
  if (M.fate(D, s) === 'ring') return `In ${whose}, the Moon is torn into a ring.`;
  if (t > 48) return `In ${whose}, the sea covers the church.`;
  if (t > 6) return `In ${whose}, the sea floods the town.`;
  if (x > 1.12) return `In ${whose}, the Moon is ${factor(x)} times too close.`;
  if (x < .89) return `In ${whose}, the Moon is ${factor(1 / x)} times too far away.`;
  return `In ${whose}, the Moon is where it belongs.`;
}
export const wide = s => { const q = s / M.K.moonR; return q > 1.4 ? `${factor(q)} times too wide` : q < .7 ? `${factor(1 / q)} times too small` : ''; };
export function sunFacts(D, s) {
  const T = M.groundTemp(D, s), w = M.angle(s, D - 1) / M.angle(M.K.sunR, M.K.sunD - 1);
  return [
    ['to the Sun', sig(D * M.K.earthKm, 3) + ' km'],
    ['as wide in the sky', factor(w) + ' ×'],
    ['average on the ground', sig(T, 2) + ' °C'],
    ['of the real Sun’s width', sig(s / M.K.sunR * 100, 2) + ' %'],
  ];
}
export function sunLine(D, s, whose = 'your drawing') {
  const x = M.K.sunD / D, T = M.groundTemp(D, s);
  const end = T > 1100 ? 'Rock melts.' : T > 100 ? 'The seas boil away.' : T < -8 ? 'The seas freeze.' : '';
  return x > 1.12 ? `In ${whose}, the Sun is ${factor(x)} times too close. ${end}`.trim() : `In ${whose}, the Sun is about where it belongs. ${end}`.trim();
}
