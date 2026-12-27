/* Six leanings, the one language in which people, villages, answers, prices and examiners understand each other. Ground for 22.
     Every leaning runs in both directions, and neither end is good or bad.
     leanOf({ temper, also, cares, more })   what somebody or some place leans to: { bold: 2, wait: -1 }
     fit(lean, ask)                          how well something that asks for `ask` suits them. 0 is neutral, from about 3 on it is like them
   Whoever adds a temperament or a value gives it a line here. tests/exam.cjs fails if one is missing. */
export const LEANS = { bold: ["Courage", "careful", "bold"], kind: ["Kindness", "hard", "kind"], trust: ["Trust", "guarded", "trusting"], thrift: ["Thrift", "open-handed", "careful with money"], wonder: ["Curiosity", "settled", "curious"], wait: ["Patience", "quick", "patient"] };
export const TEMPER_LEAN = {
  loyal: { trust: 2, kind: 1, bold: 1 }, stubborn: { bold: 1, wait: 1, wonder: -1, trust: -1 }, curious: { wonder: 2, wait: -1 }, merciful: { kind: 2 }, jealous: { kind: -1, trust: -1, thrift: 1 }, reckless: { bold: 2, wait: -2 },
  patient: { wait: 2, bold: -1 }, charming: { trust: 1, kind: 1, thrift: -1 }, blunt: { bold: 1, kind: -1, wait: -1 }, greedy: { thrift: 2, kind: -1 }, gentle: { kind: 2, wait: 1, bold: -1 }, suspicious: { trust: -2, wait: 1 },
};
/* what a village that cares about something likes to see in people */
export const VALUE_LEAN = {
  Community: { trust: 2, kind: 1 }, Compassion: { kind: 2, trust: 1 }, Freedom: { bold: 1, wonder: 1, wait: -1 }, Strength: { bold: 2, kind: -1 }, Secrecy: { trust: -2, wait: 1 }, Order: { wait: 1, wonder: -1, trust: 1 },
  Duty: { wait: 1, bold: 1, wonder: -1 }, Endurance: { wait: 2, thrift: 1 }, Craft: { wonder: 1, wait: 1 }, Knowledge: { wonder: 2, trust: -1 }, Trade: { thrift: 2, trust: 1 }, Faith: { kind: 1, wait: 2, bold: -1 },
};
const add = (o, m, by) => { Object.entries(m || {}).forEach(([k, n]) => { if (LEANS[k]) o[k] = (o[k] || 0) + n * (by || 1); }); return o; };
export function leanOf({ temper, also, cares, more } = {}) { const o = {}; add(o, TEMPER_LEAN[temper]); add(o, TEMPER_LEAN[also]); (cares || []).forEach((v, i) => add(o, VALUE_LEAN[v], [0.6, 0.4, 0.2][i] || 0)); (more || []).forEach((m) => add(o, m)); Object.keys(o).forEach((k) => { o[k] = Math.round(o[k] * 10) / 10; if (!o[k]) delete o[k]; }); return o; }
export const fit = (lean, ask) => Object.entries(ask || {}).reduce((a, [k, n]) => a + n * ((lean || {})[k] || 0), 0);
