/* The funeral of somebody who was close to you. It is asked for by a death, whatever the cause was: at most one a year, and only for somebody who mattered.
     c.graves   { name: year } of everybody whose death has been noticed. In an old life everybody who is already dead counts as noticed
   Who comes follows from who knew them (circleOf in systems/afterward.js), and what each of them shows from who they are (ui/decisionPic.jsx, farePic) */
import { P, cl, roll } from "../core/helpers.js";
import { homeOf, likeOf } from "../core/where.js";
import { REST } from "../data/regions.js";
import { andList, firstName } from "../core/text.js";
import { moved } from "../core/mind.js";
import { remember } from "../world/memory.js";
import { M as woman, bond, their, them, they } from "./arcs.js";
import { circleOf } from "./afterward.js";
import { nearTo } from "./feelings.js";
import { everyPeer } from "./peers.js";
import { odds, oddsWord, personOf, queueScene, scenes } from "./scenes.js";
import { onYear } from "./registry.js";

const F = (p) => firstName(p.name), up = (t) => t.charAt(0).toUpperCase() + t.slice(1), gone = (p) => !!p && (p.alive === false || !!p.dead);
const known = (c) => [c.spouse, c.sibling, c.sensei, (c.parents || {}).m, (c.parents || {}).f].concat(c.team || [], c.gone || [], c.sibs || [], c.kids || [], c.students || [], c.formerStudents || [], everyPeer(c), (c.folk || {}).past || []).filter((p, i, l) => p && p.name && l.indexOf(p) === i);
export function atRest(c) {
  const dead = known(c).filter(gone); ["m", "f"].forEach((k) => { const q = (c.parents || {})[k]; if (q && !q.gender) q.gender = k === "m" ? "f" : "m"; }); /* in a life from before the funerals, only whoever died this year is still to be buried */ if (!c.graves) { c.graves = {}; dead.forEach((p) => { if ((p.diedY || p.died) !== c.year && !(p.log || []).some((e) => e.k === "death" && e.y === c.year)) c.graves[p.name] = c.year - 1; }); }
  const l = dead.filter((p) => c.graves[p.name] === undefined); l.forEach((p) => { c.graves[p.name] = c.year; }); if (c.rogue || c.jail || c.age < 6 || c.alive === false) return;
  const p = l.filter((q) => nearTo(c, q) >= 0.52 && !q.rogue && q.st !== "rog").sort((a, b) => nearTo(c, b) - nearTo(c, a))[0]; if (!p) return; const come = circleOf(c, p).slice(0, 5); if (queueScene(c, "fare", { d: p.name, by: come.map((x) => x.p.name) })) { /* first the funeral, then what people say about it */ const i = c.scenes.findIndex((s) => s.k === "fare"); c.scenes.unshift(...c.scenes.splice(i, 1)); }
}
onYear("farewells", atRest);
const comers = (c, s) => (s.by || []).map((n) => personOf(c, n)).filter((q) => q && !gone(q));
/* what happened, in the words that are already written down about them */
const YOU = (c, p) => { const P = c.parents || {}; return p === P.m ? "Your mother " : p === P.f ? "Your father " : c.spouse && c.spouse.name === p.name ? (woman(p) ? "Your wife " : "Your husband ") : (c.widowed || {}).name === p.name ? (woman(p) ? "Your wife " : "Your husband ") : (c.kids || []).includes(p) ? (woman(p) ? "Your daughter " : "Your son ") : c.sibling === p || (c.sibs || []).includes(p) ? (woman(p) ? "Your sister " : "Your brother ") : c.sensei === p ? "Your sensei " : ""; };
const how = (c, p) => { const e = (p.log || []).filter((x) => x.k === "death").slice(-1)[0], a = typeof p.age === "number" ? p.age : typeof p.b === "number" ? c.year - p.b : null; const w = String(e && e.t && !/^died$/.test(e.t) ? e.t : p.how && /^(was|died|fell|drowned|did not)/.test(p.how) ? p.how : "has died").replace(/[.]$/, ""); return YOU(c, p) + p.name + " " + w + (a && !/\bat \d/.test(w) ? ", at the age of " + a : "") + "."; };
scenes({
  fare: { who: false, once: true, head: "ON THE HILL", ok: (c, s) => !!personOf(c, s.d), t: (c, s) => "The funeral of " + firstName(s.d),
    d: (c, s) => { const p = personOf(c, s.d), l = comers(c, s); return how(c, p) + " " + up(they(p)) + (they(p) === "they" ? " are" : " is") + " buried " + (REST[likeOf(c, homeOf(c, p))] || REST.konoha).slice(0, 2).join(", and ") + ". " + (l.length ? andList(l.map((q) => q.name)) + (l.length === 1 ? " has" : " have") + " come." : "Nobody else has come."); },
    a: (c, s) => { const p = personOf(c, s.d), l = comers(c, s), M = l[0], o = odds(c, "int", 34, 12); return [
      { t: "Stay until everybody has gone", s: "You will be alone with " + them(p) + ".", lean: { trust: 0.4 }, e: (c2, L, s2) => { s2.end = "stay"; const m = comers(c2, s2)[0]; if (m) bond(m, 3); remember(c2, p.name, "You stayed until everybody had gone", 6); P(L, "You stayed at the grave until it was dark. You told " + F(p) + " what you had never said while " + they(p) + (they(p) === "they" ? " were" : " was") + " alive.", "n"); } },
      { t: "Say something about {him}".replace("{him}", them(p)), s: (l.length > 1 ? "In front of everybody. " : M ? "In front of " + F(M) + ". " : "Only the priest is there. ") + oddsWord(o) + ".", e: (c2, L, s2) => { s2.end = "say"; if (roll(o)) { comers(c2, s2).forEach((q) => bond(q, 5)); c2.standing = cl((c2.standing || 0) + 2); P(L, "You told them what " + F(p) + " was like when nobody was watching. They will remember it, and trust you more.", "g"); } else { comers(c2, s2).forEach((q) => bond(q, 2)); P(L, "You had prepared something, and after two sentences you could not go on. Nobody thought less of you for it.", "n"); } } },
      M && { t: "Stand next to " + F(M), s: up(they(M)) + (they(M) === "they" ? " have" : " has") + " nobody beside " + them(M) + ".", lean: { kind: 0.8 }, e: (c2, L, s2) => { s2.end = "next"; const m = comers(c2, s2)[0] || M; bond(m, 12); remember(c2, m.name, "You stood next to me at the funeral of " + F(p), 8); P(L, "You stood next to " + F(m) + " and put a hand on " + their(m) + " shoulder. " + up(they(m)) + " will not forget that you were there.", "g"); } },
      { t: "Leave before it is over", s: "People will notice.", lean: { trust: -0.6 }, e: (c2, L, s2) => { s2.end = "leave"; comers(c2, s2).forEach((q) => bond(q, -4)); moved(c2, "trust", -0.3, "You left the funeral of " + p.name + " early"); P(L, "You left while the priest was still speaking. The others saw it, and do not know what to think of you.", "b"); } },
    ].filter(Boolean); } },
});
