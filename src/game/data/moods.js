/* What somebody feels, and how much of it can be seen. Only data and a little arithmetic: ui/figureFace.js and ui/figures.js draw it.
     readFace(p, mood, r)   the face of p in that mood. r: 0 to 1, always the same for the same moment
     chances(p, mood)       every face that is possible, with its share
     restMouth(p, own)      the mouth somebody has when nothing is happening
     p.seen                 nobody hides anything here. 1: there is nobody to hide it from. 2: the text says that it can be seen, so it can be seen well
   p: { temper, hard, close, own, mask, near, alone }  hard: 0 to 1, how much a life has closed them. close: 0 to 1, how well they know who is looking. own: the mouth of their face
   A face is { mouth, brow, knit, lift, lid, shut, gx, gy, tear, sweat, dark, tilt, drop, low }
     brow: over 0 the inner ends come down (anger), under 0 they go up (worry). knit: how close together. lift: the whole brow. lid: how far the lids are down
     gx, gy: where they look. tilt: the head to one side. drop: the head hangs. low: the face is turned down
   A mouth stays shut, whatever is behind it: only a laugh opens it, and few people ever laugh. Nobody here shows all their teeth, and nobody pulls the corners of the mouth down to the chin. What is strong is in the brows, the eyes and the shoulders */

/* how easily a feeling gets out, for each of the twelve temperaments: 0 is a wall, 1 an open book */
export const EASE = { charming: 0.86, reckless: 0.8, merciful: 0.7, gentle: 0.66, curious: 0.68, loyal: 0.6, greedy: 0.52, jealous: 0.46, patient: 0.42, blunt: 0.4, stubborn: 0.32, suspicious: 0.22 };
/* the mouth of somebody who is not doing anything: the first is the usual one */
const REST = { charming: ["gentle", "smile"], loyal: ["slight", "gentle"], gentle: ["gentle", "small"], merciful: ["small", "gentle"], curious: ["slight", "small"], patient: ["flat", "slight"], reckless: ["smirk", "slight"], stubborn: ["firm", "flat"], jealous: ["pressed", "flat"], blunt: ["flat", "firm"], greedy: ["slight", "smirk"], suspicious: ["firm", "small"] };
const HARD = ["flat", "firm"];
/* a mouth that is part of who they are is never taken away while they are at rest */
const KEEP = ["straw", "stick", "fang", "fangs", "shark", "lips", "painted", "fullm", "soft"];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const easeOf = (p) => cl((EASE[p.temper] === undefined ? 0.5 : EASE[p.temper]) - (p.hard || 0) * 0.62 + ((p.close || 0) - 0.5) * 0.24 + (p.seen === 2 ? 0.3 : 0));
export const restMouth = (p, own) => { if (KEEP.includes(own)) return own; const l = (p.hard || 0) > 0.55 ? HARD : REST[p.temper] || [own || "flat"]; return l[(p.n || 0) % 3 === 2 ? 1 : 0]; };

/* [weight, how open it is from -1 to 1, the face]. need: only for somebody at least this open. An empty mouth is the one they have at rest */
export const MOODS = {
  rest: ["At rest", [[6, 0, {}], [1, -0.4, { gx: 0.5 }]]],
  /* whoever is well has no knitted brows, whatever their brows are like on other days: a smile below them is a sneer */
  content: ["Content", [[4, 0, { mouth: "gentle", lid: 0.14, brow: -0.008 }], [3, 0.6, { mouth: "smile", brow: -0.008 }], [3, -0.8, { mouth: "slight", brow: -0.006 }], [2, -1, { brow: -0.004 }]]],
  glad: ["Glad", [[4, 0.4, { mouth: "smile", lift: 0.012, brow: -0.012 }], [3, 0.7, { mouth: "smile", shut: "glad", lift: 0.012, brow: -0.012 }], [4, -0.5, { mouth: "gentle", lid: 0.12, brow: -0.01 }], [2, -1, { mouth: "slight", brow: -0.01, lift: 0.006 }], [1, 1, { mouth: "laugh", shut: "glad", lift: 0.016, brow: -0.012 }, 0.72]]],
  tender: ["Tender", [[5, 0.2, { mouth: "gentle", lid: 0.26, brow: -0.02, gy: 0.4, tilt: 0.07 }], [2, 0.8, { mouth: "smile", lid: 0.24, brow: -0.022, tilt: 0.09 }], [3, -0.9, { mouth: "slight", lid: 0.28, brow: -0.014, gy: 0.5 }], [2, -1.3, { mouth: "flat", lid: 0.26, brow: -0.012, gx: -0.5, gy: 0.4 }]]],
  relieved: ["Relieved", [[4, 0.2, { mouth: "gentle", shut: 1, brow: -0.02, lift: 0.01, low: 0.02 }], [3, 0.8, { mouth: "smile", brow: -0.024, tear: 1, lift: 0.012 }], [4, -0.8, { mouth: "small", shut: 1, lift: 0.008, drop: 0.03 }]]],
  thinking: ["Thinking", [[4, 0, { mouth: "small", gx: 0.7, gy: -0.5, brow: 0.006, knit: 0.3 }], [3, -0.5, { mouth: "flat", lid: 0.34, gy: 0.6, knit: 0.35 }]]],
  guarded: ["On their guard", [[4, -0.6, { mouth: "firm", lid: 0.3, brow: 0.014, knit: 0.3 }], [3, 0, { mouth: "flat", lid: 0.26, gx: 0.6, brow: 0.01 }], [1, 0.8, { mouth: "slight", lid: 0.22, gx: 0.5 }]]],
  resolved: ["Resolved", [[4, 0, { mouth: "firm", brow: 0.026, knit: 0.5, lid: 0.14 }], [2, 0.6, { mouth: "smirk", brow: 0.022, knit: 0.3 }], [3, -0.7, { mouth: "flat", brow: 0.018, lid: 0.2 }]]],
  angry: ["Angry", [[4, 0, { mouth: "pressed", brow: 0.044, knit: 1, lid: 0.2 }], [1, 0.9, { mouth: "grit", brow: 0.05, knit: 1 }], [4, -0.8, { mouth: "firm", brow: 0.03, knit: 0.7, lid: 0.34 }]]],
  surprised: ["Taken aback", [[4, 0, { mouth: "small", lift: 0.036 }], [2, 0.8, { mouth: "flat", lift: 0.044, brow: -0.012 }], [4, -0.8, { lift: 0.022 }]]],
  tired: ["Tired", [[4, 0, { mouth: "flat", lid: 0.5, dark: 1, low: 0.02 }], [2, 0, { mouth: "flat", shut: 1, dark: 1, drop: 0.05 }], [2, 0.7, { mouth: "slight", lid: 0.46, dark: 0.8, brow: -0.014 }]]],
  worried: ["Worried", [[5, 0.1, { mouth: "pressed", brow: -0.036, knit: 0.8, gy: 0.4 }], [3, 0.5, { mouth: "sad", brow: -0.042, knit: 0.7 }], [4, -0.8, { mouth: "firm", brow: -0.01, knit: 0.6, lid: 0.24, gy: 0.5 }]]],
  afraid: ["Afraid", [[4, 0.3, { mouth: "tremble", brow: -0.046, lift: 0.02, knit: 0.5, sweat: 1 }], [3, -0.6, { mouth: "pressed", brow: -0.026, knit: 0.6, sweat: 1 }]]],
  ashamed: ["Ashamed", [[4, 0, { mouth: "pressed", brow: -0.026, lid: 0.42, gx: -0.7, gy: 0.7, low: 0.03, tilt: -0.05 }], [3, -0.6, { mouth: "flat", lid: 0.4, gx: -0.8, gy: 0.6 }]]],
  sad: ["Sad", [[5, 0, { mouth: "sad", brow: -0.034, knit: 0.35, lid: 0.32, gy: 0.6, low: 0.02 }], [2, 0.8, { mouth: "sad", brow: -0.044, knit: 0.5, lid: 0.26, tear: 1 }], [3, -0.7, { mouth: "flat", brow: -0.014, lid: 0.42, gy: 0.7 }], [1, 0.3, { mouth: "brave", brow: -0.04, lid: 0.28, tear: 1 }]]],
  grief: ["In grief", [[4, 0.1, { mouth: "sad", shut: 1, brow: -0.044, knit: 0.9, low: 0.04, drop: 0.05 }], [3, 0.9, { mouth: "tremble", shut: 1, brow: -0.052, knit: 1, tear: 2, low: 0.03, drop: 0.05 }], [2, 0.6, { mouth: "pressed", brow: -0.046, knit: 0.9, lid: 0.3, tear: 2 }], [5, -1, { mouth: "firm", lid: 0.48, gy: 0.8, knit: 0.5, low: 0.03 }], [2, -0.8, { mouth: "flat", shut: 1, low: 0.03, drop: 0.03 }]]],
  brave: ["Being brave", [[5, 0.2, { mouth: "brave", brow: -0.036, knit: 0.3, lid: 0.22 }], [2, 0.6, { mouth: "gentle", brow: -0.044, tear: 1, lid: 0.2 }], [3, -0.8, { mouth: "slight", lid: 0.3, brow: -0.01 }]]],
  pain: ["In pain", [[4, 0, { mouth: "pressed", shut: 1, brow: -0.02, knit: 1, sweat: 1 }], [3, 0.5, { mouth: "grit", shut: 1, brow: -0.02, knit: 1, sweat: 1 }], [2, -0.8, { mouth: "firm", knit: 0.8, lid: 0.4, sweat: 1 }]]],
  asleep: ["Asleep", [[1, 0, { mouth: "small", shut: 1, lift: 0.006 }]]],
  fading: ["Fading", [[1, 0, { mouth: "small", shut: 1, brow: -0.016, knit: 0.25, dark: 1, sweat: 1 }]]],
};
/* What somebody does with a feeling that they do not want anybody to see. Most people in this world have learned one of these.
     open   it is there for everybody      anger  they fight it down, and it looks like impatience      cold   they look away, and pretend that it is nothing
     smile  a smile that stops at the mouth      duty  they stand straight, and do what has to be done
   What they hide stays hidden until it is about somebody who is close enough. Then it breaks through, and it is worse for having waited.
   Only what hurts is hidden. What is good is never turned into something else: whoever does not like to show it shows less of it */
export const MASKS = {
  open: ["Shows it", null, []],
  anger: ["Turns it into anger", ["angry"], [[5, 0, { mouth: "pressed", brow: 0, knit: 1, lid: 0.3, gx: -0.7, gy: 0.5, low: 0.015 }], [4, 0, { mouth: "firm", brow: 0.01, knit: 1, lid: 0.34, gy: 0.4 }], [1, 0, { mouth: "grit", brow: 0.02, knit: 1, lid: 0.3, gx: -0.5 }]]],
  cold: ["Pretends it is nothing", ["cold"], [[5, 0, { mouth: "flat", lid: 0.4, gx: -0.9 }], [4, 0, { mouth: "firm", lid: 0.34, gx: -0.8, gy: -0.3 }], [2, 0, { mouth: "flat", shut: 1 }]]],
  smile: ["Smiles over it", ["smile"], [[5, 0, { mouth: "brave", brow: -0.02, lid: 0.14 }], [3, 0, { mouth: "gentle", shut: "glad", brow: -0.018 }], [2, 0, { mouth: "slight", brow: -0.026, gx: -0.6 }]]],
  duty: ["Does what has to be done", ["duty"], [[5, 0, { mouth: "firm", lid: 0.32, brow: -0.018, knit: 0.35, gy: 0.4 }], [3, 0, { mouth: "flat", lid: 0.46, brow: -0.012, gy: 0.8, low: 0.02 }]]],
};
/* what comes through when it breaks, for each of them */
const BROKEN = {
  anger: [[5, 0, { mouth: "grit", brow: 0.03, knit: 1, lid: 0.24, tear: 2, low: 0.03, drop: 0.03 }], [3, 0, { mouth: "grit", shut: 1, brow: 0.01, knit: 1, tear: 2, low: 0.04, drop: 0.06 }]],
  cold: [[5, 0, { mouth: "tremble", brow: -0.034, knit: 0.5, lid: 0.34, tear: 2, gy: 0.6 }], [4, 0, { mouth: "flat", lid: 0.4, brow: -0.012, tear: 2, gy: 0.6 }]],
  smile: [[5, 0, { mouth: "brave", brow: -0.05, knit: 0.8, tear: 2, lid: 0.18 }], [4, 0, { mouth: "tremble", shut: 1, brow: -0.05, knit: 1, tear: 2, drop: 0.05, low: 0.03 }]],
  duty: [[5, 0, { mouth: "tremble", shut: 1, brow: -0.02, knit: 1, tear: 2, low: 0.03, drop: 0.04 }], [3, 0, { mouth: "firm", lid: 0.4, brow: -0.016, tear: 2, gy: 0.7 }]],
};
const HIDDEN = ["worried", "afraid", "ashamed", "sad", "grief", "pain"], SOFT = ["tender", "relieved"];
/* the habit that goes with a temperament, for somebody whose life has not given them another one */
export const MASK_OF = { charming: "smile", loyal: "open", gentle: "open", merciful: "open", curious: "open", patient: "duty", reckless: "anger", stubborn: "anger", jealous: "anger", blunt: "duty", greedy: "smile", suspicious: "cold" };
export const maskOf = (p) => (p.seen ? "open" : p.mask) || ((p.hard || 0) > 0.75 && (MASK_OF[p.temper] || "open") === "open" ? "duty" : MASK_OF[p.temper] || "open");
/* 0 to 1: how far it has broken through. near: how much this one means to them, from 0 for a stranger to 1 for the one person they could not lose. alone: nobody is watching */
export const breaks = (p, mood) => { if (maskOf(p) === "open") return 1; const need = 0.62 + (p.hard || 0) * 0.32 - (p.alone ? 0.14 : 0) - (mood === "grief" ? 0 : -0.24); return 1 / (1 + Math.exp((need - (p.near === undefined ? 0.4 : p.near)) * 16)); };

export const moodName = (k) => (MOODS[k] || MOODS.rest)[0];
export function chances(p, mood) {
  const mk = maskOf(p), e = Math.max(0, easeOf(p) - (SOFT.includes(mood) && mk !== "open" ? 0.3 * (1 - (p.near === undefined ? 0.4 : p.near)) : 0)), l = (MOODS[mood] || MOODS.rest)[1].filter((o) => !o[3] || e >= o[3]), w = l.map(([n, open]) => n * Math.exp(open * (e - 0.5) * 5)), all = w.reduce((a, b) => a + b, 0);
  const face = (o) => ({ ...o[2], mouth: o[2].mouth || restMouth(p, p.own) });
  if (HIDDEN.includes(mood) && mk !== "open") { const b = breaks(p, mood), part = (q, n) => { const t = q.reduce((a, o) => a + o[0], 0); return q.map((o) => ({ share: (n * o[0]) / t, face: face(o), hid: q === MASKS[mk][2], broke: q !== MASKS[mk][2] })); }; return part(MASKS[mk][2], 1 - b).concat(part(BROKEN[mk], b)).filter((o) => o.share > 0.004).sort((a, c) => c.share - a.share); }
  return l.map((o, i) => ({ share: w[i] / all, face: { ...o[2], mouth: o[2].mouth || restMouth(p, p.own) } })).sort((a, b) => b.share - a.share);
}
export function readFace(p, mood, r) { let q = cl(r === undefined ? 0 : r, 0, 0.9999); const l = chances(p, mood); for (const o of l) { q -= o.share; if (q < 0) return o.face; } return l[0].face; }
