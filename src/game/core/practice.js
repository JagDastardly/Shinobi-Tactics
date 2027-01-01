/* How well somebody does a technique. Knowing one is the beginning: practice makes it stronger and cheaper, and twice in its life
   it is changed in a way that the player chooses.
     c.jl = { [technique]: { p: practice, u: [upgrades] } }    c.focus: the one that is practiced a little every year
     levelOf(c, n) 1 to 6 · nextAt(n, lv) practice for the next level · capOf(c, n) how far your skills carry it · practice(c, n, pts)
     upgradesOf(m) what can be chosen for it · open(c, n) how many choices are waiting · leveled(c, m) the technique as this person does it
     studyNeed(m), studyPace: how long a new one takes. Everything here is without texts for the log; systems/practice.js writes those */
import { MOVES } from "../data/jutsu.js";
import { ROLES, rolesOf } from "../data/skillRoles.js";
import { aimOf } from "../tactics/shapes.js";
import { deedOf, formOf, formsOf } from "../data/deeds.js";
import { fit } from "../tactics/fit.js";
import { ULT_RULES } from "../battle/forms.js";
import { ANSWER, FIELDS } from "../data/discoveries.js";
import { ROOMS, levelOf as roomOf, strLevel } from "../data/house.js";
import { destinyOf } from "./growth.js";
import { GATE, gateNo } from "../data/gates.js";

export const LEVELS = ["", "Learned", "Practiced", "Skilled", "Mastered", "Perfected", "Unrivaled"], TOP = 5, BEYOND = 6; /* the sixth is only for somebody with a gift for that very technique */
/* practice that each level takes, for a technique of an ordinary rank. One training is SESSION, one fight in which you use it is one or two */
const AT = [0, 0, 4, 11, 22, 38, 62], TIER = [1, 0.6, 0.8, 1, 1.2, 1.45, 1.7]; export const SESSION = 6;
export const ruleOf = (m) => TIER[Math.min(6, (m && m.tier) || 2)];
export const pointsAt = (n, lv) => Math.round(AT[lv] * ruleOf(MOVES[n]));
/* what a fresh and what a perfected technique is worth: strength, chakra */
export const POW = [1, 0.91, 0.94, 0.97, 1.03, 1.1, 1.2], COST = [1, 1, 0.97, 0.94, 0.9, 0.86, 0.8];
export const skillFor = (m) => (["tai", "ken", "wep"].includes(m.kind) ? "tai" : m.kind === "gen" ? "gen" : m.kind === "heal" ? "con" : m.kind === "buff" ? "cha" : "nin");
const WANT = [0, 0, 14, 26, 40, 54, 70];
export const wantFor = (n, lv) => (lv < 3 ? WANT[lv] : WANT[lv] + Math.max(0, ((MOVES[n] || {}).tier || 2) - 2) * 3);
/* what your skills carry */
export const capOf = (c, n) => { const m = MOVES[n]; if (!m) return 1; const s = Math.max((c.stats || {})[skillFor(m)] || 0, m.kind === "heal" ? (c.stats || {}).int || 0 : 0); let k = 1; for (let lv = 2; lv <= highest(c, n); lv++) if (s >= wantFor(n, lv)) k = lv; return k; };

/* ---- how far people get in this place and time ----
   depthOf(c, n)  { n: 3 to 5, why: [[1, "reason"]] }. It is what an ordinary person can reach at an ordinary pace, and it grows with what the village has found out,
                  and with what the family has built. One level more is possible, but takes four times as much practice.
   giftFor(c, n)  whether this person was born for this one technique. It follows from the person and is always the same. Destiny and talent make it likelier */
const FIELD = { Teaching: 1, Chakra: 1 }, ROOM = { tai: "dojo", nin: "library", gen: "pond", con: "library", cha: "pond" };
export function depthOf(c, n) {
  const m = MOVES[n] || {}, why = [[3, "people learn this much from each other everywhere"]], S = !c.rogue && c.disc && c.disc.V ? c.disc.V[c.village] : null, found = S ? Object.keys(S.got).filter((a) => ANSWER[a] && FIELD[(FIELDS[ANSWER[a].f] || {}).n]) : [];
  if (found.length >= 4) why.push([1, "your village teaches well, because of what it has found out about teaching and chakra"]); if (found.length >= 10) why.push([1, "modern schools"]); const room = ROOM[skillFor(m)], lv = c.house && !(c.house.hurt || {})[room] ? roomOf(c, room) : 0; if (lv >= 2) why.push([1, "your family has " + String((ROOMS[room] || {}).n).replace(/^The /, "the ") + ", and it is large enough"]); if (strLevel(c, "arts") >= 5) why.push([1, "your family is good at teaching its arts"]); if (c.master && c.master.tech === n) why.push([1, "you have a teacher for it"]);
  return { n: Math.min(TOP, why.reduce((a, [k]) => a + k, 0)), why };
}
const roll01 = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export function giftOdds(c, n) { const d = destinyOf(c), m = MOVES[n] || {}; let o = d < 30 ? 0.006 : d < 60 ? 0.018 : d < 80 ? 0.045 : d < 93 ? 0.1 : 0.17; if ((c.traits || []).some((t) => ["prodigy", "genius"].includes(t.id))) o += 0.05; if (m.made && (c.own || []).some((x) => x.m.name === n)) o *= 3; else if (m.kind === c.specialty) o *= 1.4; return Math.min(0.45, o); }
export const giftFor = (c, n) => !!MOVES[n] && roll01((c.name || "") + (c.birthYear || 0) + n) < giftOdds(c, n);
/* the last level that this person can ever reach with it */
export const highest = (c, n) => (giftFor(c, n) ? BEYOND : Math.min(TOP, depthOf(c, n).n + 1));
/* what one point of practice is worth from the level somebody is at: beyond what people here know, it is slow for everybody without a gift */
export const paceAt = (c, n) => (giftFor(c, n) ? 1.25 : levelOf(c, n) >= depthOf(c, n).n ? 0.25 : 1);
export const rowOf = (c, n) => (c.jl || {})[n] || { p: 0, u: [] };
export function levelOf(c, n) { const p = rowOf(c, n).p; let lv = 1; for (let k = 2; k <= BEYOND; k++) if (p >= pointsAt(n, k)) lv = k; return lv < 2 ? lv : Math.min(lv, capOf(c, n)); }
export const nextAt = (n, lv, top) => (lv >= (top || TOP) ? null : pointsAt(n, lv + 1));
/* pts of practice. What goes beyond the level that your skills carry is kept, up to the next one */
export function practice(c, n, pts) { if (!MOVES[n] || !(c.jutsu || []).includes(n)) return null; const was = levelOf(c, n), r = rowOf(c, n), most = pointsAt(n, Math.min(highest(c, n), capOf(c, n) + 1)); c.jl = { ...(c.jl || {}), [n]: { ...r, p: Math.max(r.p, Math.min(most, Math.round((r.p + pts * paceAt(c, n)) * 10) / 10)) } }; const now = levelOf(c, n); return { was, now, up: now > was }; }

/* ---- what it becomes: at the third level and at the fifth. Most techniques have forms of their own there (data/deeds.js); beside them stand the plain ones ---- */
const BY_NATURE = { Fire: "burn", Water: "soak", Wind: "sunder", Lightning: "numb", Earth: "pin", "Ice Release": "chill", "Lava Release": "burn", "Boil Release": "poison", "Wood Release": "leech", "Magnet Release": "pin", "Storm Release": "numb", "Scorch Release": "burn", "Explosion Release": "crack", "Dust Release": "crack" };
const MORE = { nin: ["rattle", "push"], tai: ["flurry", "sunder", "snap"], ken: ["bleed", "crack"], wep: ["bleed", "pin"], gen: ["rattle", "leech", "fear"] };
const NAME = { burn: "Burning", soak: "Soaking", sunder: "Cutting", numb: "Numbing", pin: "Holding", chill: "Freezing", poison: "Poisonous", leech: "Draining", crack: "Breaking", rattle: "Heavy", push: "Pushing", flurry: "Many Hits", snap: "Interrupting", bleed: "Wounding", fear: "Frightening", seal: "Sealing", blind: "Blinding" };
const rule = (m) => m.rule || ULT_RULES[m.name] || {};
export const UP = {
  strong: { n: "Stronger", d: "It does a good deal more damage.", ok: (m) => m.pow > 0 && m.pow < 900 && m.kind !== "heal", go: (m) => { m.pow = Math.round(m.pow * (m.kind === "gen" ? 1.07 : 1.13)); } },
  light: { n: "Less Chakra", d: "It costs about a third less chakra.", ok: (m) => (m.cost || 0) >= 6, go: (m) => { m.cost = Math.max(1, Math.round(m.cost * 0.68)); } },
  far: { n: "Longer Reach", d: "It reaches one tile further.", ok: (m) => { const a = aimOf(m); return a.r >= 1 && a.on !== "self"; }, go: (m) => { const a = aimOf(m); m.aim = { ...a, r: a.r + 1, s: a.a === "line" ? a.s + 1 : a.s }; } },
  wide: { n: "Wider", d: "It covers more tiles, and hits each of them a little less hard.", ok: (m) => { const a = aimOf(m); return ["nin", "gen"].includes(m.kind) ? ["one", "burst", "cone", "ring"].includes(a.a) && !a.dash && a.r !== 1 && (a.s || 0) < 3 : a.a === "ring" && a.s < 2; }, go: (m) => { const a = aimOf(m); m.aim = a.a === "one" ? { ...a, a: "burst", s: 1 } : a.a === "cone" ? { ...a, r: a.r + 1, s: a.s + 1 } : { ...a, s: a.s + 1 }; if (m.pow) m.pow = Math.round(m.pow * 0.9); } },
  heal: { n: "Heals More", d: "It gives back a good deal more health.", ok: (m) => m.kind === "heal", go: (m) => { m.pow = Math.round(m.pow * 1.2); } },
  again: { n: "Once More", d: "You can use it one more time in a fight.", ok: (m) => !!rule(m).once, go: (m) => { m.more = (m.more || 0) + 1; } },
  /* what somebody can do about one of the Eight Gates (combat/gates.js) */
  gentle: { n: "Easier to Hold", d: "It costs you almost a third less health every turn.", ok: (m) => gateNo(m.name) > 0 && gateNo(m.name) < 8, go: () => {} },
  harder: { n: "More Strength", d: "Your hands and feet hit a little harder while it is the highest Gate that is open.", ok: (m) => gateNo(m.name) > 0 && gateNo(m.name) < 8, go: () => {} },
  brief: { n: "Back on Your Feet", d: "When it closes, you are weak for one turn less.", ok: (m) => gateNo(m.name) > 0 && gateNo(m.name) < 8 && GATE[gateNo(m.name)].shut[1] > 1, go: () => {} },
  soon: { n: "Ready Sooner", d: "You can use it again one turn earlier.", ok: (m) => (rule(m).cd || 0) > 1 && rule(m).cd < 90, go: (m) => { m.soon = (m.soon || 0) + 1; } },
};
/* an effect that it did not have. Its words come from data/skillRoles.js */
const role = (r) => ({ n: NAME[r], d: ROLES[r].d, role: r, ok: () => true, go: (m) => { m.roles = [...new Set(rolesOf(m).concat([r]))]; if (m.pow) m.pow = Math.round(m.pow * 0.97); } });
export const upgrade = (id, n) => (id && id.slice(0, 2) === "f:" ? formOf(MOVES[n], id) : null) || UP[id] || (id && id.startsWith("r:") && NAME[id.slice(2)] ? role(id.slice(2)) : null);
const PLAIN = ["strong", "light", "heal", "again", "soon"];
export function upgradesOf(n) {
  const m = MOVES[n]; if (!m || m.op || m.keeps) return []; const have = rolesOf(m), F = formsOf(m), out = Object.keys(UP).filter((k) => UP[k].ok(m) && !(k === "strong" && (deedOf(m) || {}).quiet) && (!F.length || PLAIN.includes(k)));
  if (F.length) return F.map((f) => "f:" + f.id).concat(out);
  if (m.pow > 0 && !["heal", "buff"].includes(m.kind) && have.length < 4) { const l = [BY_NATURE[m.nature]].concat(MORE[m.kind] || []).filter((r) => r && !have.includes(r)); l.slice(0, 2).forEach((r) => out.push("r:" + r)); } return out;
}
export const choicesAt = (lv) => (lv >= 6 ? 3 : lv >= 5 ? 2 : lv >= 3 ? 1 : 0);
/* what somebody chose before there were forms stays, and does not count against them */
const kept = (n, r) => (!formsOf(MOVES[n]).length ? 0 : r.old !== undefined ? r.old : (r.u || []).some((u) => u.slice(0, 2) === "f:") ? 0 : (r.u || []).length);
export function waiting(c, n) { const l = upgradesOf(n), r = rowOf(c, n); return l.length < 2 ? 0 : Math.max(0, Math.min(l.length, choicesAt(levelOf(c, n))) - ((r.u || []).length - kept(n, r))); }
/* what can be chosen now: the forms of the level that is due, and the plain ones. With a gift, at the sixth, anything that is left */
export function offered(c, n) { if (!waiting(c, n)) return []; const r = rowOf(c, n), k = (r.u || []).length - kept(n, r), at = [3, 5, 0][k]; return upgradesOf(n).filter((u) => !(r.u || []).includes(u) && (u.slice(0, 2) !== "f:" || !at || formOf(MOVES[n], u).at === at)); }
export function choose(c, n, id) { const r = rowOf(c, n); if (!offered(c, n).includes(id)) return false; c.jl = { ...(c.jl || {}), [n]: { ...r, old: kept(n, r), u: (r.u || []).concat([id]) } }; return true; }
/* a technique at the level at which this person does it. name stays, because everything looks for it by its name */
export function leveled(c, m0) {
  const n = m0.name; if (!MOVES[n] || m0.keeps) return m0; const lv = levelOf(c, n), r = rowOf(c, n); let m = { ...m0, lv }; if (m.pow && m.pow < 900) m.pow = Math.round(m.pow * POW[lv]); if (m.cost) m.cost = Math.max(1, Math.round(m.cost * COST[lv]));
  const u = (r.u || []).slice(0, choicesAt(lv) + kept(n, r)); if (u.length) m.ups = u; m = fit(m); u.forEach((id) => { const q = id.slice(0, 2) !== "f:" && upgrade(id, n); if (q) q.go(m); }); if (upgradesOf(n).length < 2 && lv >= 3 && m.cost) m.cost = Math.max(1, Math.round(m.cost * (lv >= 5 ? 0.7 : 0.84))); return m;
}

/* ---- learning a new one ---- */
const NEED = [14, 16, 26, 40, 60, 88, 120];
export const studyNeed = (n) => NEED[Math.min(6, ((MOVES[n] || {}).tier) || 2)];
/* work for one Training action, before a tutor, notes or a gift for it (actions/training.js) */
export const studyBase = (c, m) => 6 + (c.stats.int || 0) * 0.16 + (c.stats.con || 0) * 0.2 + (m && c.specialty && m.kind === c.specialty ? 5 : 0) + (m && (c.natures || []).includes(m.nature) ? 5 : 0);
/* a life from before there were levels: what it used is skilled already, and the rest is practiced */
export function mendPractice(c, load) { if (c.jl || !(c.jutsu || []).length) return; c.jl = {}; (c.jutsu || []).forEach((n) => { if (MOVES[n]) c.jl[n] = { p: pointsAt(n, load && load.includes(n) ? 3 : 2), u: [] }; }); }
