/* Reading people: what you bring, what hides them, and what is left. data/senses.js has the tables.

     clear = your sense x how good it is at this fact - what hides them from it - the weather, the distance and your state
     and the best sense wins, a little sharper when a second one agrees with it

   -26, -4, 16 and 40 are the steps between nothing, a rough idea, a fair one, a good one and everything. */
import { clearEyes } from "./clearEyes.js";
import { NAMED } from "../data/shinobi.js";
import { STYLES } from "../data/fighters.js";
import { BORN, BY_MOVE, EYES, FACTS, SENSES } from "../data/senses.js";
import { gearVal } from "../core/helpers.js";

export const KEYS = Object.keys(SENSES);
const eyeOf = (e) => (!e || !e.t ? null : e.tenseigan ? "Tenseigan" : e.rinnegan || e.rinne || /Rinne/.test(e.t) ? "Rinnegan" : EYES[e.t] ? e.t : "Sharingan");
/* what somebody brings, before anybody is in front of them */
export function sensesOf(c) {
  const s = c.stats || {}, v = (k) => s[k] || 0, born = BORN[c.clan] || {}, kind = eyeOf(c.eye), E = kind && EYES[kind], my = c.myClan && c.myClan.kg; const sensor = c.specialty === "sen";
  let seen = 0;
  if (E) {
    seen = E.see + v("con") * E.grow + (born.seen || 0) + (sensor ? 10 : 0) + Math.min(6, (c.missions || 0) / 10);
    if (kind === "Sharingan") seen += Math.min(3, c.eye.lv || 0) * 6 + (c.eye.mangekyo ? 10 : 0) + (c.eye.eternal ? 6 : 0) - (c.eye.blind || 0) * 0.35;
  }
  /* a bloodline of your own that asks for sight (data/blood.js) takes a little of it each time it grows (systems/clan.js) */
  const worn = Math.min(3, c.eyeStrain || 0); if (E) seen -= worn * 7;
  const blood = my && my.kind === "sensory" ? 18 + (my.stage || 0) * 8 : 0;
  const felt = v("con") * 0.24 + v("cha") * 0.06 + (sensor ? 46 + v("int") * 0.1 : 0) + (born.felt || 0) + blood + (c.sage ? 8 : 0);
  /* half of it is a good head, and the other half is how many fights you have come out of */
  const judged = v("int") * 0.46 + (born.judged || 0) + (sensor ? 12 : 0) + Math.min(12, Math.sqrt(c.wins || 0) * 1.9) + Math.min(4, Math.max(0, (c.age || 0) - 16) * 0.3) + gearVal(c, "read") - worn * 6;
  const known = v("int") * 0.24 + Math.min(8, (c.rank || 0) * 2);
  return { seen: Math.round(seen), felt: Math.round(felt), judged: Math.round(judged), known: Math.round(known), eye: kind, range: E ? Math.round(E.range + v("con") * 0.06 + (born.seen ? 1 : 0)) : 0, sensor: sensor || blood > 0 || felt >= 34, sensorSpec: sensor };
}
/* somebody beside you can call out what they see. Not as good as seeing it yourself */
function friend(b, p) {
  if (!b || !b.units) return null; const o = { seen: 0, felt: 0, judged: 0, known: 0 }; let who = null, eye = null;
  b.units.forEach((u) => { if (u.team !== "p" || u.hero || u === p || u.hp <= 0 || u.bound || ["puppet", "clone", "beast", "civil"].includes(u.kind)) return; const born = BORN[String(u.name).split(" ").pop()] || {}; const l = u.lvl || 20;
    const q = { seen: born.seen ? (born.seen > 8 ? 34 + l * 0.25 : 14 + l * 0.2) : 0, felt: (born.felt || 0) + l * 0.12 + (u.kind === "scout" ? 16 : 0), judged: l * (u.kind === "scout" ? 0.5 : 0.36), known: 0 };
    Object.keys(o).forEach((k) => { if (q[k] * 0.8 > o[k]) { o[k] = q[k] * 0.8; if (k !== "judged") who = u.name; if (k === "seen") eye = born.seen > 8 ? "Byakugan" : "Sharingan"; } }); });
  return { ...o, who, eye };
}
const FOGGY = { fog: 1, sand: 1, snow: 0.5, rain: 0.2, storm: 0.3 };
/* what stands between you and them, for each sense */
export function hiding(p, e, b, eye, range) {
  const l = e.lvl || 30, W = (STYLES[e.style] || {}).w || {}, fx = p.fx || {}; const plain = (W.tai || 1) > 1.2 && (W.nin === undefined ? 1 : W.nin) < 0.9; const sly = e.style === "trickster";
  const clear = clearEyes(p), E = EYES[eye] || { dark: 1 }; const far = b && b.units && p.x !== undefined && e.x !== undefined ? Math.abs(p.x - e.x) + Math.abs(p.y - e.y) : 0; const mist = clear ? 0 : (b && b.weather && FOGGY[b.weather] ? FOGGY[b.weather] : 0) + (b && b.field && b.field.k === "mist" ? 1 : 0);
  const dim = (fx.blind > 0 ? 40 : 0) + Math.min(1, mist) * 14; const held = (fx.held || 0) * 10; const sharp = (fx.acc > 0 ? 26 : 0) + (fx.sage > 0 ? 8 : 0);
  return {
    seen: l * 0.4 + (sly ? 5 : 0) + dim * E.dark + held * 0.5 + Math.max(0, far - (range || 4)) * 6 - sharp * 0.5,
    /* loud chakra carries. The strongest people alive are the easiest to feel, and hardly anybody hides it well */
    felt: l * 0.42 + (sly ? 16 : 0) + (plain ? 10 : 0) + held - (fx.sage > 0 ? 34 : 0),
    judged: l * 0.42 + (sly ? 14 : 0) + dim + held + Math.max(0, far - 6) * 2 - sharp,
    known: l * 0.28,
  };
}
const steps = (n) => (n < -26 ? 0 : n < -4 ? 1 : n < 16 ? 2 : n < 40 ? 3 : 4);
/* every fact: { lv 0-4, by: which sense, who: a friend who called it out } */
export function readAll(p, e, c, b) {
  const S = p.sen || { seen: 0, felt: 0, judged: p.read || 0, known: 0 }; const F = friend(b, p); const met = c && c.met && e.key && c.met[e.key]; const o = {};
  const own = hiding(p, e, b, S.eye, S.range), theirs = F && hiding({ ...p, fx: {} }, e, b, F.eye, 7); const fame = (NAMED[e.key] ? 12 + S.known * 0.5 : 0) + (met ? Math.min(40, 12 + (met.w + met.l) * 9) : 0) + Math.min(12, (e.shown || []).length * 4);
  const loud = Math.max(0, (e.lvl || 30) - 64) * (S.felt >= 26 ? 0.8 : 0.35); const E = EYES[S.eye];
  Object.keys(FACTS).forEach((f) => {
    const A = FACTS[f].by; const list = [];
    KEYS.forEach((k, i) => {
      if (k === "seen" ? S.seen > 0 : true) { const raw = k === "known" ? (fame > 0 ? S.known + fame : 0) : S[k]; const skill = A[i] * (k === "seen" && BY_MOVE.includes(f) ? E.move * 1.25 : 1); if (raw > 0 && skill > 0) list.push([raw * skill - own[k] + (k === "felt" && f === "strength" ? loud : 0), k, null]); }
      if (F && F[k] > 0 && A[i] > 0) list.push([F[k] * A[i] - theirs[k], k, F.who]);
    });
    list.sort((x, y) => y[0] - x[0]); const top = list[0] || [-99, "judged", null]; const next = list.find((x) => x[1] !== top[1]); const n = top[0] + (next && next[0] > -4 ? Math.min(8, (next[0] + 4) * 0.2) : 0);
    o[f] = { lv: steps(n), n: Math.round(n), by: top[1], who: top[2] };
  });
  return o;
}
/* the whole of it, as one word */
export function overall(R) { const v = Object.values(R).map((x) => x.lv), m = v.reduce((a, x) => a + x, 0) / v.length; return m >= 3.6 && Math.min(...v) >= 3 ? 4 : Math.min(3, Math.round(m)); }
/* what they are about to do: a body is followed, chakra is seen gathering. n is on the same scale as above */
export function planOf(p, e, m, b) {
  const S = p.sen || {}; const E = EYES[S.eye]; const chakra = m && m.nature || m && ["nin", "gen"].includes(m.kind); const h = hiding(p, e, b, S.eye, S.range); const base = (S.judged === undefined ? p.read || 0 : S.judged + (S.sensorSpec ? 48 : 0)) - h.judged;
  const eye = E ? S.seen * (chakra ? 1 : E.move) - h.seen : -99; const felt = chakra ? (S.felt || 0) * 0.8 - h.felt : -99; return Math.max(base, eye, felt);
}
