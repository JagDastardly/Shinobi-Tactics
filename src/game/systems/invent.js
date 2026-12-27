/* Making a technique of your own. What it can be comes from who is making it: the main skill, chakra control and
   Intellect decide how hard it can hit and how many points there are for what else it does. The prices were found by
   fighting every pair of effects against even opponents: tools/inventions.mjs checks that none of them runs away.
   A finished one belongs to the line. Children can learn it, and one made for the clan needs the clan's blood. */
import { NAME_MAX } from "../core/text.js";
import { P, cl, learn, roll } from "../core/helpers.js";
import { fit } from "../core/know.js";
import { strLevel } from "../data/house.js";
import { spendTime } from "../core/time.js";
import { JUTSU, MOVES, NC } from "../data/jutsu.js";
import { SKILL_TEXT } from "../data/skillText.js";
import { POWER_ROLES } from "../data/blood.js";
import { isOwn, makeNature, pairName, releaseOf } from "../data/natures.js";
import { setReleases } from "./clan.js";
import { ROLES } from "../data/skillRoles.js";
import { sealsFor } from "../data/techniques.js";
import { WHO } from "../data/who.js";
import { chron } from "../world/chronicle.js";
import { provide, onHeir, onYear } from "./registry.js";

import { destinyOf } from "../core/growth.js";
import { levelOf as skillLv, pointsAt } from "../core/practice.js";
export const LIMIT = 5; /* that one life can invent */
export const TYPES = {
  nin: { n: "Ninjutsu", main: "nin", word: "Ninjutsu", pay: 2.45, d: "Uses chakra. Can have a release." },
  tai: { n: "Taijutsu", main: "tai", word: "Taijutsu", pay: 2.9, d: "Uses the body. No hand seals." },
  wep: { n: "Weapon", main: "tai", word: "Taijutsu", pay: 3, d: "Uses a weapon. No hand seals." },
  gen: { n: "Genjutsu", main: "gen", word: "Genjutsu", pay: 2.6, d: "Works on the mind. Ignores guard." },
};
/* what each effect costs. Illusions can only do what an illusion could */
export const EFFECTS = { first: 6, tag: 6, echo: 5, blind: 6, ward: 4, poison: 4, fear: 4, oil: 4, bleed: 3, leech: 3, mark: 3, burn: 3, drain: 3, finish: 3, push: 3, seal: 3, snap: 3, flurry: 2, mend: 2, sunder: 2, quick: 2, thorn: 2, wind: 2, pin: 2, pull: 2, crack: 1, chill: 1, rattle: 1, numb: 1, soak: 1 };
const IN_MIND = ["blind", "fear", "seal", "pin", "rattle", "leech", "snap", "mark"], IN_BODY = ["first", "tag", "poison", "bleed", "mark", "finish", "push", "seal", "snap", "flurry", "sunder", "quick", "thorn", "wind", "pin", "pull", "crack", "rattle", "drain", "fear"];
export const effectsFor = (kind) => Object.keys(EFFECTS).filter((k) => ROLES[k] && (kind === "gen" ? IN_MIND.includes(k) : kind === "nin" ? true : IN_BODY.includes(k)));
export const MOST = 4; /* effects on one technique that anybody could ever manage */
/* two for everybody, a third for a master of the craft, and one more for somebody with ideas that other people do not have */
export const mostFx = (c, kind) => Math.min(MOST, 2 + (craftOf(c, kind) >= 64 ? 1 : 0) + (sparkOf(c) >= 2 ? 1 : 0));
/* Destiny in the workshop: 0 for most people, 1 for one in four, 2 for about one in ten, and 3 for hardly anybody */
export const sparkOf = (c) => { const d = destinyOf(c); return d >= 97 ? 3 : d >= 89 ? 2 : d >= 74 ? 1 : 0; };
export const SPARK = ["", "You have better ideas than most people who invent something.", "You see how things could be that nobody has thought of yet.", "People will study what you invent for a hundred years."];
/* what a new technique can grow out of: something that you do very well. The Rasengan became the Rasenshuriken in this way */
export const rootsOf = (c, kind) => (c.jutsu || []).filter((n) => { const m = MOVES[n]; return m && !m.op && m.pow > 0 && (["ken", "wep"].includes(m.kind) ? "tai" : m.kind) === (kind === "wep" ? "tai" : kind) && skillLv(c, n) >= 4; });
const rootPts = (c, d) => (d.root && rootsOf(c, d.kind).includes(d.root) ? (skillLv(c, d.root) >= 6 ? 4 : skillLv(c, d.root) >= 5 ? 3 : 2) : 0);
export const SHAPES = { one: { n: "Single target", d: "Up to five tiles away.", pts: 0, aim: ["one", 5, 0] }, dash: { n: "Dash", d: "You move next to the target.", pts: 0, aim: ["one", 4, 0], dash: 1 }, line: { n: "Line", d: "Everybody in a line of five.", pts: 1, aim: ["line", 5, 5] }, cone: { n: "Cone", d: "Everybody in front of you.", pts: 1, aim: ["cone", 3, 3] }, burst: { n: "Burst", d: "One tile and every tile next to it.", pts: 2, aim: ["burst", 5, 1] }, ring: { n: "Around you", d: "Everybody next to you.", pts: 1, aim: ["ring", 0, 1] },
  touch: { n: "Touch", d: "Somebody right next to you. Gives a point back.", pts: -1, aim: ["one", 1, 0] }, far: { n: "Far away", d: "One target, up to eight tiles away.", pts: 2, aim: ["one", 8, 0] }, beam: { n: "Beam", d: "Everybody in a line of eight.", pts: 3, aim: ["line", 8, 8] }, wave: { n: "Wave", d: "A wide cone, four tiles deep.", pts: 3, aim: ["cone", 4, 4] }, storm: { n: "Storm", d: "Everybody within two tiles of you.", pts: 3, aim: ["ring", 0, 2] }, field: { n: "Large area", d: "Thirteen tiles at once.", pts: 5, aim: ["burst", 5, 2] } };
export const DRAWBACKS = { hurts: { n: "Costs health", d: "Every use takes some of your health.", pts: 2 }, heavy: { n: "High chakra cost", d: "Costs over a third more.", pts: 2 }, slow: { n: "Slow", d: "It lands on your next turn, and can be stopped.", pts: 2 }, rest: { n: "Needs a rest", d: "You cannot use it again for three turns.", pts: 2 }, once: { n: "Once a fight", d: "You can use it only once in a fight.", pts: 4 }, cornered: { n: "Only when hurt", d: "You need to be below half of your health.", pts: 3 } };
export const MOST_DRAW = 3;
export const LOOKS = ["#e0603a", "#e0a03a", "#d9c95a", "#6ea84f", "#3fae9a", "#59a2d6", "#5a6fc0", "#9a5fc0", "#d46a9a", "#e9e4d8", "#7a7f8c", "#3a3346"];

const st = (c, k) => (c.stats || {})[k] || 0;
export const craftOf = (c, kind) => 0.55 * st(c, TYPES[kind].main) + 0.25 * st(c, "con") + 0.2 * st(c, "int");
export const pointsOf = (c, kind) => 2 + Math.floor(craftOf(c, kind) / 14) + (craftOf(c, kind) >= 66 ? 1 : 0) + (craftOf(c, kind) >= 80 ? 1 : 0) + (strLevel(c, "arts") >= 5 ? 1 : 0) + sparkOf(c);
export const limitOf = (c) => LIMIT + (strLevel(c, "arts") >= 8 ? 1 : 0) + (sparkOf(c) >= 2 ? 1 : 0);
export const spentOn = (d) => (d.fx || []).reduce((a, k) => a + Math.max(0, EFFECTS[k] - (d.tie && d.free === k ? 3 : 0)), 0) + (SHAPES[d.shape] || SHAPES.one).pts + (d.nature && d.nature2 && d.nature2 !== d.nature ? 1 : 0);
/* ---- tied to the blood ---- an eye, a body, a release or whatever else a family has. It gives one effect for nothing, and
   nobody outside the family can ever use the technique */
/* a technique made for a Mangekyo eye does what that eye does */
const EYE_ROLE_OF = { black: "burn", shape: "burn", dream: "fear", warp: "pull", phase: "snap", bind: "seal", sun: "pull", steel: "bleed", cross: "push", storm: "numb", frost: "pin", mirror: "thorn", dance: "pull", mend: "mend", crow: "mark" };
const EYE_ROLE = { Sharingan: "snap", Byakugan: "seal", Rinnegan: "pull" }, HOUSE_ROLE = { Nara: "pin", Akimichi: "crack", Yamanaka: "rattle", Inuzuka: "flurry", Aburame: "leech", Uzumaki: "pin", Senju: "mend", Sarutobi: "sunder", Hatake: "snap", Kazekari: "bleed", Hozuki: "push", Hoshigaki: "leech", Yotsuki: "snap", Kamizuru: "mark", Tsuchigumo: "pin", Otsutsuki: "drain" }, KG_ROLE = { "Ice Release": "pin", "Lava Release": "sunder", "Storm Release": "snap", "Boil Release": "sunder", "Scorch Release": "finish", "Explosion Release": "rattle", "Magnet Release": "mark", "Wood Release": "mend", "Dust Release": "sunder", "Crystal Release": "thorn", "Steel Release": "thorn", "Swift Release": "quick", "Mud Release": "pin", Shikotsumyaku: "bleed", "Sealing Chains": "pin" };
export function tieOf(c) {
  const kg = (c.myClan || {}).kg; if (kg && c.clan === c.myClan.name) { const eye = kg.kind === "dojutsu", r = (POWER_ROLES[kg.power] || []).find((k) => EFFECTS[k] && EFFECTS[k] <= 4) || "rattle"; return { n: kg.name, what: eye ? "your clan's eyes" : kg.kind === "body" ? "your clan's body" : "your clan's blood", role: r, own: true, nats: kg.nats || [], look: kg.look || {} }; }
  if (c.eye && c.eye.t) return { n: c.eye.t, what: "the " + c.eye.t, role: EYE_ROLE_OF[c.eye.mangekyo && c.eye.power] || EYE_ROLE[c.eye.t] || "snap" }; if (c.kg) return { n: c.kg, what: c.kg, role: KG_ROLE[c.kg] || "rattle", nature: (c.natures || []).includes(c.kg) ? c.kg : null }; if (c.clan && HOUSE_ROLE[c.clan]) return { n: c.clan, what: "the arts of the " + c.clan, role: HOUSE_ROLE[c.clan] }; return null;
}
/* the nature a design ends up with: one, two worked together, or the blood itself */
/* a pair has to exist before anything can ask what beats it */
const made2 = (a, b) => { const n = pairName(a, b); if (!isOwn(n)) { makeNature(n, [a, b]); NC[n] = NC[a]; } return n; };
export function natureOf(c, d) { if (d.kind === "gen" && !d.tie) return null; const t = d.tie ? tieOf(c) : null; if (t && t.own && (t.nats.length || (d.nats || []).length)) return t.n; if (!d.nature) return null; if (d.nature2 && d.nature2 !== d.nature) { const n = releaseOf([d.nature, d.nature2]); return n && (c.natures || []).includes(n) ? n : made2(d.nature, d.nature2); } return d.nature; }
export const extraFrom = (d) => (d.draw || []).reduce((a, k) => a + DRAWBACKS[k].pts, 0);
export const pointsAll = (c, d) => pointsOf(c, d.kind) + extraFrom(d) + rootPts(c, d);
export const pointsLeft = (c, d) => pointsAll(c, d) - spentOn(d);
/* the technique this design would be, made by this person today. Points nobody spent make it stronger, and a master
   wastes less chakra on it */
export function forge(c, d) {
  const T0 = TYPES[d.kind] || TYPES.nin, left = Math.max(0, pointsLeft(c, d)), craft = craftOf(c, d.kind); const base = Math.max(24, Math.min(122, -23 + 1.56 * craft)); const pow = Math.round(base * (1 + Math.min(5, left) * 0.06) * (d.kind === "gen" ? 0.92 : 1) * (d.tie ? 0.95 : 1)); const S = SHAPES[d.shape] || SHAPES.one;
  const tier = pow < 50 ? 2 : pow < 65 ? 3 : pow < 82 ? 4 : 5; const m = { name: d.n, tier, kind: d.kind, nature: natureOf(c, d), pow, cost: Math.max(6, Math.round(pow / (T0.pay * (1 + Math.max(0, Math.min(0.6, (craft - 55) / 65)))) * ((d.draw || []).includes("heavy") ? 1.36 : 1))), eff: null, roles: (d.fx || []).slice(0, mostFx(c, d.kind)), aim: { a: S.aim[0], r: S.aim[1], s: S.aim[2], sight: true, on: S.aim[0] === "ring" ? "self" : "foe", ...(S.dash ? { dash: true } : {}) }, tint: d.tint || LOOKS[0], made: true, look: { ...(d.el ? { el: d.el } : {}), form: d.form || "none", tint2: d.tint2 || null, size: d.size || null } };
  if ((d.draw || []).includes("hurts")) m.self = Math.max(4, Math.round(pow * 0.13)); if ((d.draw || []).includes("slow")) m.big = true; if ((d.draw || []).includes("once")) m.rule = { once: 1 }; else if ((d.draw || []).includes("rest")) m.rule = { cd: 3 }; if ((d.draw || []).includes("cornered")) m.cornered = true; if (d.root && rootPts(c, d)) m.root = d.root; m.seals = sealsFor(m); return m;
}
export const tidyName = (n) => String(n || "").replace(/[^\p{L}\p{N}' :\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
export const nameOf = (d) => { const n = tidyName(d.n); return n; };
/* why this one cannot be begun, or null */
export function blockOf(c, d) {
  const n = nameOf(d); if (c.rank < 3 && !c.rogue) return "A Chunin can invent. A Genin is still learning what there is"; if (made(c).length >= limitOf(c)) return ["", "", "", "Three", "Four", "Five", "Six", "Seven"][limitOf(c)] + " in a lifetime. The rest is for whoever is next"; if (made(c).some((x) => !x.done)) return "Finish the one you are working on first";
  if (n.length < 3) return "Give it a name"; if (MOVES[n]) return "There is already a technique called that"; if (!TYPES[d.kind]) return "Choose what it is"; if ((d.fx || []).length > mostFx(c, d.kind)) return "Too many effects"; if ((d.draw || []).length > MOST_DRAW) return "Three drawbacks at most"; if ([d.nature, d.nature2].some((x) => x && !(c.natures || []).includes(x))) return "Not a release of yours"; if (d.tie) { const t = tieOf(c); if (!t) return "There is nothing in your blood to tie it to"; if (!(d.fx || []).includes(t.role)) return "It has to do what your blood does"; if (t.own && !t.nats.length && !(d.nats || []).length) return "Choose a release or two for your bloodline"; } if (pointsLeft(c, d) < 0) return "Too much for what you can do. Take something out, or accept a drawback"; return null;
}
export const made = (c) => c.own || [];
/* sessions it takes. A sharp mind gets there sooner */
export const workOf = (c, m) => Math.max(2, Math.round((1 + m.tier) * 1.25 - st(c, "int") / 40));

/* every invention anybody in this line has made, so that fights, menus and scrolls know them */
export function register(c) {
  made(c).concat(c.houseArts || []).forEach((x) => { const m = x.m; if (!m || !m.name) return; if (m.nature && / and /.test(m.nature) && !isOwn(m.nature)) makeNature(m.nature, m.nature.split(" and ")); MOVES[m.name] = { ...m, pow: x.done ? m.pow : Math.round(m.pow * 0.75) }; SKILL_TEXT[m.name] = x.by && x.by !== c.name ? "Invented by " + x.by + "." : x.done ? "Your own work." + (m.root ? " It grew out of " + m.root + "." : "") : "Your own work, and not finished yet."; if (x.blood) WHO[m.name] = { only: true, house: x.blood }; if (m.nature && !NC[m.nature]) NC[m.nature] = m.tint; });
  JUTSU["the family"] = (c.houseArts || []).map((x) => [x.m.name, x.m.tier]);
}
export function begin(c, L, d) {
  if (blockOf(c, d) || !spendTime(c, "own")) return false; if (d.tie && (tieOf(c) || {}).own && !tieOf(c).nats.length) setReleases(c, L, d.nats); const m = forge(c, { ...d, n: nameOf(d) }); const need = workOf(c, m);
  c.own = made(c).concat([{ m, d: { ...d, n: m.name }, put: 1, need, done: false, y: c.year, by: c.name, blood: (d.blood || d.tie) && c.clan && c.clan !== "Civilian-born" ? c.clan : null, tie: d.tie ? tieOf(c).n : null }]); c.yr = c.yr || {}; c.yr.study = (c.yr.study || 0) + 1; register(c);
  P(L, "You have an idea for a technique of your own, and are calling it " + m.name + ". You spent most of the season finding out how it cannot work.", "g"); return true;
}
/* one more session. The last one is a trial: it comes together, or it comes apart and shows you why */
export const trialOdds = (c, x) => Math.round(cl(38 + sparkOf(c) * 6 + craftOf(c, x.m.kind) * 0.55 + (x.tries || 0) * 14, 40, 96));
export function work(c, L) {
  const x = made(c).find((q) => !q.done); if (!x || !spendTime(c, "own")) return false; c.yr = c.yr || {}; c.yr.study = (c.yr.study || 0) + 1; const half = Math.ceil(x.need / 2);
  if (x.put + 1 < x.need) { x.put += 1; if (x.put >= half && !(c.jutsu || []).includes(x.m.name)) { c.jutsu.push(x.m.name); register(c); P(L, x.m.name + " works, although it is not finished yet. You can already use it in a fight.", "e"); } else P(L, "You worked on your own technique for another season: " + x.m.name + ". " + (x.need - x.put === 1 ? "You could finish it next time." : "You are getting closer."), "g"); return true; }
  if (roll(trialOdds(c, x))) finish(c, L, x); else { x.tries = (x.tries || 0) + 1; c.health = cl(c.health - 6); P(L, x.m.name + " went wrong when you tried it. You know why, and your chances will be better next time.", "b"); } return true;
}
function finish(c, L, x) {
  x.done = true; x.put = x.need; x.doneY = c.year; c.jl = { ...(c.jl || {}), [x.m.name]: { p: Math.max(pointsAt(x.m.name, 3), ((c.jl || {})[x.m.name] || {}).p || 0), u: ((c.jl || {})[x.m.name] || {}).u || [] } }; /* whoever made it is skilled in it already */ if (!(c.jutsu || []).includes(x.m.name)) c.jutsu.push(x.m.name); c.arts = { ...(c.arts || {}), [x.m.name]: Math.max(9, ((c.arts || {})[x.m.name] || 0)) }; register(c); c.standing = cl((c.standing || 0) + (x.m.tier >= 5 ? 5 : 2));
  P(L, x.m.name + " is finished, and it does everything that you had wanted. Nobody else in the world can do this.", "e"); chron(c, { cat: "people", line: c.name, big: x.m.tier >= 5, txt: c.name + " finishes a technique nobody has seen before, and calls it " + x.m.name + "." });
}
/* stronger than when it was made? Then it can be made again, better. Never worse */
export function better(c, x) { if (!x.done) return null; const m = forge(c, x.d); return m.pow >= x.m.pow + 5 ? m : null; }
export function refine(c, L, name) {
  const x = made(c).find((q) => q.m.name === name), m = x && better(c, x); if (!m || !spendTime(c, "own")) return false; c.yr = c.yr || {}; c.yr.study = (c.yr.study || 0) + 1; x.re = (x.re || 0) + 1; if (x.re < 2) { P(L, "You took " + name + " apart to see what you would do differently today.", "g"); return true; }
  x.re = 0; x.m = m; register(c); P(L, name + " is stronger now. You had to throw away half of the old version for it.", "e"); return true;
}
export function abandon(c, L) { const x = made(c).find((q) => !q.done); if (!x) return; c.own = made(c).filter((q) => q !== x); c.jutsu = (c.jutsu || []).filter((n) => n !== x.m.name); P(L, "You gave up on " + x.m.name + " and burned the notes.", "n"); }

/* what a person was the first to do goes to the family */
onHeir("what they invented", (old, nc) => { const seen = new Set(); nc.own = []; nc.houseArts = made(old).filter((x) => x.done).map((x) => ({ m: { ...x.m }, by: x.by, y: x.y, done: true, blood: x.blood })).concat(old.houseArts || []).filter((x) => !seen.has(x.m.name) && seen.add(x.m.name)).slice(0, 18); register(nc); });
onYear("inventions", (c) => { if ((c.own && c.own.length) || (c.houseArts && c.houseArts.length)) register(c); });
provide("inventions", register);
export const familyArts = (c) => (c.houseArts || []).filter((x) => !(c.jutsu || []).includes(x.m.name) && fit(c, x.m.name) > 0);
void learn;
