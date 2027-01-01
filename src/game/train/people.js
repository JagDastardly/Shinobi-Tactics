/* Who trains with you. They are the people of this life (your family, your squad, your teacher, your own class), and where one of them is missing, somebody else from your village stands in.
     castOf(c, seed)   { me, mom, dad, sib, sensei, mate, mate2, peer, pupil, foe, any(i), kid(i) }   each one { L: the look, n: what you call them, role, t: how they talk, g, real }
     levelOf(c)        0 a child or at the Academy, 1 a Genin, 2 a Chunin, 3 a Jonin or more
     regionOf(c)       which of the twelve countries it looks like
   A kind of life that is trained in another way (somebody without a village) only needs a line in KINDS */
import { base, likeOf } from "../core/where.js";
import { firstName } from "../core/text.js";
import { yearsOf } from "../core/building.js";
import { F_BY, M_BY } from "../data/cultureNames.js";
import { RANKS } from "../core/helpers.js";
import { TT, rankLabel } from "../data/shinobi.js";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { someLook } from "../ui/sceneView.jsx";
import { IDS } from "./region.js";

const num = (s) => { let h = 7; const t = String(s); for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
export const levelOf = (c) => ((c.rank || 0) <= 1 ? 0 : c.rank === 2 ? 1 : c.rank === 3 ? 2 : 3);
export const regionOf = (c) => { const v = likeOf(c, base(c)); return IDS.includes(v) ? v : "konoha"; };
/* before there is a village there are no headbands, no Academy and no teachers with a class. And somebody who has left has nobody from the village around */
export const kindOf = (c) => (c.rogue ? "rogue" : yearsOf(c, c.village) === "camp" ? "clan" : "village");
const KINDS = {
  village: { kid: () => "From your class", sensei: (c, lv) => (lv ? "A Jonin of your village" : "Your teacher at the Academy"), mate: (c, lv) => "Another " + String(rankLabel(c, lv + 1) || RANKS[lv + 1]), elder: () => "From your street", pupil: () => "From the Academy" },
  clan: { kid: () => "From your camp", sensei: () => "An old fighter of your camp", mate: () => "Another fighter", elder: () => "From your camp", pupil: () => "From your camp" },
  rogue: { kid: () => "From the road", sensei: () => "An old missing-nin", mate: () => "Another missing-nin", elder: () => "From the road", pupil: () => "From the road" },
};
/* how somebody talks, from what is known about them */
const TALK = [[/calculat|obsess|serious|stubborn|stern|dutiful|careful|strict|perfection/i, "strict"], [/lazy|reckless|joker|playful|wild|curious|sly|tease|cheeky/i, "teasing"], [/quiet|cold|shy|calm|silent|lonely|withdrawn/i, "quiet"], [/proud|arrogant|hot|jealous|ambitious|blunt|boast|bold|vain/i, "proud"], [/warm|gentle|kind|loyal|cheer|sweet|caring|honest|soft|friendly/i, "warm"]];
const talk = (p, or) => { const s = [p.per, p.temper, ...(Array.isArray(p.traits) ? p.traits : [])].filter(Boolean).join(" "), q = TALK.find(([r]) => r.test(s)); return q ? q[1] : or; };
const keyed = (L) => { const q = { ...L, pet: 0, stance: "none" }; return { ...q, key: "p" + num(JSON.stringify(q)).toString(36) }; };
const AWAY = ["held", "gone", "rogue", "out", "lost"], ok = (p) => !!(p && p.name && p.alive !== false && !p.dead && !p.rogue && !p.gone && !AWAY.includes(p.st)), ageOf = (c, p) => (typeof p.age === "number" ? p.age : typeof p.by === "number" ? c.year - p.by : typeof p.b === "number" ? c.year - p.b : null);
const girl = (p) => ["f", "female", "girl", "woman"].includes(String(p.gender || p.g || "").toLowerCase());

export function castOf(c, seed) {
  const lv = levelOf(c), v = regionOf(c), home = base(c), kd = KINDS[kindOf(c)], used = { [firstName(c.name)]: 1 }, S0 = num(c.name + (c.year || 0) + (seed || ""));
  /* somebody who is not in your life: they look like the people there, and have a name from there */
  const names = (g) => (g === "f" ? F_BY : M_BY)[v] || F_BY.konoha, other = (tag, role, o) => { const O = o || {}, h = num(tag + S0), g = O.g || (h % 2 ? "f" : "m"), l = names(g); let n = h % l.length, k = 0; while (used[l[n].split(" ")[0]] && k++ < 20) n = (n + 1) % l.length; const nm = l[n].split(" ")[0]; if (!O.quiet) used[nm] = 1; return { L: keyed(someLook(c, home, tag + S0 % 997, { g, age: O.age || 30, kid: O.kid || 0, nin: kindOf(c) !== "rogue" && O.nin !== 0 ? 1 : 0, rank: O.rank, loose: O.loose })), n: nm, g, role, t: ["warm", "strict", "teasing", "quiet", "proud"][(h >> 3) % 5] }; };
  const real = (p, role, t) => { const n = firstName(p.name); used[n] = 1; return { L: keyed(faceFor(c, p)), n, g: girl(p) ? "f" : "m", role, t: talk(p, t || "warm"), real: 1, full: p.name }; }, try1 = (p, role, t) => { try { return ok(p) ? real(p, role, t) : null; } catch (e) { return null; } };
  const P = c.parents || {}, A = [{ age: 9, kid: 2, rank: 1, nin: 0 }, { age: 13, kid: 1, rank: 2 }, { age: 18, rank: 3 }, { age: 30, rank: 4 }][lv], pool = (l) => l.filter(ok).filter((p) => !used[firstName(p.name)]);
  const me = { L: keyed(lookOfLife(c)), n: firstName(c.name), g: girl(c) ? "f" : "m", role: "You", t: "warm", real: 1 };
  const mom = try1(P.m, "Your mother", "warm") || other("mom", kd.elder(c, lv), { g: "f", age: 38, nin: 0 }), dad = try1(P.f, "Your father", num(c.name) % 3 ? "warm" : "strict") || other("dad", kd.elder(c, lv), { g: "m", age: 42 });
  const sibs = pool([c.sibling].concat(c.sibs || [])), sib0 = sibs[S0 % Math.max(1, sibs.length)], sib = (sib0 && try1(sib0, "Your " + (girl(sib0) ? "sister" : "brother"), "teasing")) || null;
  const sensei = (lv > 0 && try1(c.sensei, "Your " + String(TT(c, "sensei") || "teacher").toLowerCase(), "strict")) || other("sensei", kd.sensei(c, lv), { age: 36, rank: 4 });
  const team = pool(c.team || []), peers = pool(((c.peers || {}).p || []).concat(c.rival ? [c.rival] : [])).filter((p) => { const a = ageOf(c, p); return a === null || Math.abs(a - (c.age || 0)) < 6; }), close = pool([c.spouse, c.crush].concat((c.friends || []).filter((p) => typeof p === "object")));
  const mates = team.map((p) => try1(p, lv > 2 ? "From your squad" : "Your teammate")).concat(peers.slice(S0 % 3, S0 % 3 + 2).map((p) => try1(p, lv > 2 ? "From your year" : "From your class"))).filter(Boolean), stand = (i) => other("mate" + i, lv ? kd.mate(c, lv) : kd.kid(c), A);
  const mate = mates[0] || stand(0), mate2 = mates[1] || stand(1), pr = pool(peers)[0] || close[0], peer = (pr && try1(pr, c.rival && pr.name === c.rival.name ? "Your rival" : c.spouse && pr.name === c.spouse.name ? "Your " + (girl(pr) ? "wife" : "husband") : "From your year", "proud")) || mates[2] || stand(2);
  const kids = pool((c.students || []).concat((c.kids || []).filter((k) => (ageOf(c, k) || 0) >= 5))), kd0 = kids[S0 % Math.max(1, kids.length)], pupil = (kd0 && try1(kd0, (c.kids || []).includes(kd0) ? "Your " + (girl(kd0) ? "daughter" : "son") : "Your student", "teasing")) || other("pupil", kd.pupil(c, lv), { age: 9, kid: 2, rank: 1, nin: 0 });
  const many = {}, lazy = (k, f) => (i) => many[k + i] || (many[k + i] = f(i)), kid = lazy("k", (i) => other("kid" + i, "", { age: 8, kid: 2, rank: 1, nin: 0, quiet: 1 }).L), any = lazy("a", (i) => other("any" + i, "", i % 7 === 6 ? { age: 8, kid: 2, nin: 0, quiet: 1 } : { age: [24, 41, 30, 52, 19, 36][i % 6], nin: i % 3 === 1 ? 0 : 1, quiet: 1, loose: i % 2 }).L);
  return { me, mom, dad, sib: sib || { ...mate, standIn: 1 }, sensei, mate, mate2, peer, pupil, any, kid, get foe() { return many.foe || (many.foe = other("foe", "", { age: 33, nin: 0, quiet: 1 })); } };
}
