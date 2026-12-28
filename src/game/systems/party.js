/* Who goes with you, and what they bring.

   c.party   the names you chose, in order, or null: then the game sends the likeliest two of your squad.
   p.load    the techniques you asked somebody to bring. p.learned: the ones you taught them.

   Anybody in your life who can fight may be asked: squad, sensei, rival, old teammates, a husband or wife, a brother or
   sister, grown children and former students. The dead are simply not in the list. Whether somebody comes is
   answerOf(c, m), and it always has a reason. The fights that you take alone are listed in tactics/battle.js. */
import { sibsOf } from "../core/kin.js";
import { poolOfClan } from "../core/beastBlood.js";
import { cl, P, pick, power, roll } from "../core/helpers.js";
import { JUTSU, MOVES } from "../data/jutsu.js";
import { dice } from "../data/looks.js";
import { NEVER_IN_FIGHT } from "../battle/forms.js";
import { fightable } from "../combat/loadout.js";
import { hasTime } from "../core/time.js";
import { onHeir, onYear, provide } from "./registry.js";
import { INFLUENCE, addRespect, ageOfMate, cellOf, ensureCell, heart, mindOf, respectOf, senseiComes, soreOf, strengthOf, trustOf, warm, willing } from "./cell.js";
import { CLANS } from "../data/villages.js";
import { WHO } from "../data/who.js";
import { firstName } from "../core/text.js";

export const KIN = ["wed", "blood", "child"];
export const GROUPS = [["squad", "Your squad", ["squad", "sensei"]], ["friends", "Friends and rivals", ["rival", "friend"]], ["family", "Family", KIN], ["students", "Your students", ["student"]], ["school", "Former students", ["pupil"]]];
/* a husband or wife may be a shinobi or not. It never changes */
const fights = (p) => !!p.jonin || !!p.mind || dice("trade" + p.name).f() < 0.6;
/* everybody it could be, living: [{ p, k, who }] */
export function circle(c) {
  const out = [], seen = new Set(); const add = (p, k, who) => { if (!p || !p.name || p.alive === false || p.dead || seen.has(p.name)) return; seen.add(p.name); out.push({ p, k, who }); };
  cellOf(c).forEach((p) => add(p, "squad", "Your teammate")); add(c.sensei, "sensei", "Your sensei"); add(c.rival, "rival", "Your rival");
  (c.gone || []).forEach((p) => { if (!!p.rogue === !!c.rogue && !p.shop && !/cell/.test(p.left || "")) add(p, "friend", "Once of your squad"); }); if (c.child && c.child.friend && c.age >= 12) add(c.child.friend, "friend", "Your oldest friend");
  const g = (p, m, f, n) => ((p.gender || p.g) === "f" ? f : (p.gender || p.g) ? m : n); if (c.spouse) { if (!c.spouse.gender) c.spouse.gender = c.gender === "m" ? "f" : "m"; add(c.spouse, "wed", g(c.spouse, "Your husband", "Your wife")); }
  sibsOf(c, 12).forEach((s) => add(s, "blood", g(s, "Your brother", "Your sister", "Your sibling"))); (c.kids || []).forEach((k) => add(k, "child", k.relative ? "A child of your house" : g(k, "Your son", "Your daughter", "Your child")));
  if (!c.rogue) (c.students || []).forEach((p) => { if (p && p.b) add(p, "student", "Your student"); }); (c.formerStudents || []).forEach((p) => { if (!p.rogue) add(p, "pupil", "You taught them"); }); return out;
}
const no = (why, never) => ({ k: "no", why, never: !!never });
/* will they come, and why not. never: not this year, and not next year either */
export function answerOf(c, m) {
  const { p, k } = m, a = ageOfMate(c, p); if (c.rank < 2 && !c.rogue) return no("You are not a Genin yet", true);
  if (p.hostage) return no("Is living in another house");
  if (k === "wed" && !fights(p) || k === "child" && p.path === "civilian" || k === "blood" && (p.plain || p.st === "out")) return no("Not a shinobi", true); if (k === "child" && (a < 13 || p.path !== "shinobi")) return no(a < 13 ? "Too young" : "Not a Genin yet", true); if (a >= 68) return no("Too old for missions now", true); if (p.estranged || k === "child" && p.away) return no("You are not in touch", true);
  if (k === "student") return p.hurtY && p.hurtY >= c.year ? no("Still recovering") : { k: "yes", why: "Goes where you go" };
  if (k === "squad") return willing(c, p); if (p.hurtY && p.hurtY >= c.year) return no("Still recovering");
  if (c.rogue && !KIN.includes(k) && !p.rogue) return no("You are a missing-nin, and they are not", true); if (c.rogue && KIN.includes(k) && trustOf(p) < 75) return no("Will not leave the village for you");
  if (k === "sensei" && senseiComes(c)) return { k: "yes", why: "Still looking after you" };
  if (!KIN.includes(k) && dice("busy" + p.name + c.year).f() * 100 > 38 + trustOf(p) * 0.5) return no("Has work of their own this year"); return heart(c, p);
}
export const PLACES = 2;
/* a Jonin with students can take all three of them, as every squad goes in the series */
export const places = (c) => PLACES + (senseiComes(c) || chosen(c).some((m) => m.k === "student") ? 1 : 0);
/* the ones the game would send: the likeliest two of your squad, and a sensei while you are new to it */
function usual(c) {
  if (!c.team || !c.team.length) return []; ensureCell(c); const l = cellOf(c).filter((p) => willing(c, p).k !== "no").sort((a, b) => trustOf(b) + respectOf(b) * 0.5 - trustOf(a) - respectOf(a) * 0.5).slice(0, PLACES); if (senseiComes(c)) l.push(c.sensei); return l;
}
/* who you chose, whether or not they can come. Somebody who has died is no longer in it */
export function chosen(c) { if (!Array.isArray(c.party)) return usual(c).map((p) => circle(c).find((m) => m.p === p)).filter(Boolean); const all = circle(c); return c.party.map((n) => all.find((m) => m.p.name === n)).filter(Boolean); }
/* who is standing next to you when it starts */
export function comingOf(c) { if (!Array.isArray(c.party)) return usual(c); return chosen(c).filter((m) => answerOf(c, m).k !== "no").slice(0, places(c)).map((m) => m.p); }
export function toggle(c, name) { const now = chosen(c).map((m) => m.p.name); if (now.includes(name)) { c.party = now.filter((n) => n !== name); return true; } const m = circle(c).find((x) => x.p.name === name); if (!m || now.length >= places(c) || answerOf(c, m).k === "no") return false; c.party = now.concat(name); return true; }
export const first = (c, name) => { const now = chosen(c).map((m) => m.p.name); if (now.includes(name)) c.party = [name].concat(now.filter((n) => n !== name)); };
export const automatic = (c) => { c.party = null; };
/* who else could come this year, if you asked. This does not depend on having a squad */
export function others(c) { const now = chosen(c).map((m) => m.p.name); return circle(c).filter((m) => !now.includes(m.p.name) && answerOf(c, m).k !== "no"); }
/* old teammates who are alive and will not fight beside you again, and why */
export const retired = (c) => (c.gone || []).filter((p) => p && p.name && p.alive !== false && !p.dead).map((p) => ({ p, why: p.shop ? "retired" : /cell/.test(p.left || "") ? "in prison" : p.rogue && !c.rogue ? "a missing-nin now" : null })).filter((x) => x.why);

/* ---------- what they know, and what they bring ---------- */
const BASE = { blade: ["Leaf Whirlwind", "Silent Killing"], medic: ["Mystical Palm Jutsu", "Chakra Scalpel"], scout: ["Dancing Leaf Shadow", "Pressure Point Strike"],
  caster: { Fire: ["Fire Style: Fireball Jutsu", "Fire Style: Phoenix Flower"], Water: ["Water Style: Water Dragon Bullet", "Water Style: Rising Tide"], Wind: ["Wind Style: Great Breakthrough", "Wind Style: Vacuum Bullet"], Earth: ["Earth Style: Mud Wall", "Earth Style: Mountain Uplift"], Lightning: ["Lightning Style: Lightning Blade", "Lightning Style: False Darkness"] } };
const ALSO = { blade: ["tai", "ken"], medic: ["med"], scout: ["wep", "tai"], caster: ["nin"] }; const BLOOD = Object.fromEntries(CLANS.filter((x) => x.kg && !x.celestial && x.n !== "Senju" && x.n !== "Uchiha").map((x) => [x.n, x.kg]));
const usable = (n) => !!MOVES[n] && !NEVER_IN_FIGHT.includes(n) && ["tai", "ken", "wep", "nin", "gen", "heal", "buff", "guard"].includes(MOVES[n].kind) && !["izanagi", "baryon"].includes(MOVES[n].eff);
/* the hardest technique they could manage */
export const reachOf = (c, p) => { const s = strengthOf(c, p); return s < 38 ? 2 : s < 54 ? 3 : 4; };
export const kitSlots = (c, p) => reachOf(c, p);
const pool = (k, t) => (JUTSU[k] || []).filter((x) => x[1] <= t).map((x) => x[0]);
export function arsenal(c, p) {
  const m = mindOf(c, p), t = reachOf(c, p), base = m.role === "caster" ? BASE.caster[m.nature] : BASE[m.role]; return [...new Set(base.concat(p.learned || [], p.jutsu || [], ALSO[m.role].flatMap((k) => pool(k, t)), pool(m.nature, m.role === "caster" ? t : t - 1), BLOOD[m.clan] ? pool(BLOOD[m.clan], t) : [], m.clan && m.clan !== "Civilian-born" ? pool(m.clan, t).concat(pool(poolOfClan(m.clan), t)) : [], ["Substitution Jutsu"]))].filter(usable);
}
export function kitOf(c, p) { const all = arsenal(c, p), n = kitSlots(c, p); const l = (p.load || []).filter((x) => all.includes(x)); return l.concat(all.filter((x) => !l.includes(x))).slice(0, n); }
export function setKit(c, name, out, put) { const m = circle(c).find((x) => x.p.name === name); if (!m) return; const l = kitOf(c, m.p); if (!l.includes(out) || l.includes(put) || !arsenal(c, m.p).includes(put)) return; m.p.load = l.map((x) => (x === out ? put : x)); }
export const usualKit = (c, name) => { const m = circle(c).find((x) => x.p.name === name); if (m) m.p.load = null; };
/* what you could teach them: something you know, that they could manage, and that is not in your blood or theirs */
const TAUGHT = ["general", "nin", "tai", "gen", "med", "ken", "wep"];
export function lessons(c, p) { const t = reachOf(c, p), nat = mindOf(c, p).nature, has = arsenal(c, p); const can = new Set(TAUGHT.concat(nat).flatMap((k) => pool(k, t))); return fightable(c).filter((n) => can.has(n) && usable(n) && !has.includes(n) && !(WHO[n] && WHO[n].only)); }
export const lessonOdds = (c, p, n) => Math.round(cl(INFLUENCE.teach.o(c, p) - ((MOVES[n].tier || 2) - 1) * 7, 10, 95));
export function lesson(c, L, name, n) {
  const m = circle(c).find((x) => x.p.name === name); if (!m || m.p.teachY === c.year || !hasTime(c, "own") || !lessons(c, m.p).includes(n)) return false; const p = m.p, f = firstName(p.name); p.teachY = c.year;
  if (roll(lessonOdds(c, p, n))) { p.learned = (p.learned || []).concat(n); addRespect(p, 6); warm(c, p, 3); P(L, f + " can do " + n + " now, in a slightly different way from you.", "g"); } else P(L, f + " could not get " + n + " to work this year.", "n"); return true;
}

/* a hard technique that somebody could have learned alone: from their release, their clan, or what they are best at (systems/peers.js) */
provide("highArt", (c, p) => { const m = mindOf(c, p), has = arsenal(c, p), l = [m.nature].concat(ALSO[m.role], m.clan && m.clan !== "Civilian-born" ? [m.clan] : []).flatMap((k) => (JUTSU[k] || []).filter((x) => x[1] >= 3 && x[1] <= 4).map((x) => x[0])).filter((n) => usable(n) && !has.includes(n) && !(p.learned || []).includes(n) && !(WHO[n] && WHO[n].only)); return l.length ? pick(l) : null; });
/* somebody beside you, as a fight sees them. Half of it is them, and half is keeping up with you */
export function allyOf(c, p) {
  const m = circle(c).find((x) => x.p === p) || { p, k: "squad" }, w = answerOf(c, m), M = mindOf(c, p), t = trustOf(p); const pr = (c.pairs || []).find((x) => x.who === p.name);
  const lvl = 12 + (power(c) * 0.55 + strengthOf(c, p) * 0.45) * 0.62 + t * 0.08 + (respectOf(p) - 45) * 0.05 - (w.k === "slow" ? 6 : 0);
  return { n: p.name, k: M.role, lvl: Math.max(6, lvl), rel: t, slow: w.k === "slow", nature: M.nature, moves: kitOf(c, p), shield: t >= 82 && respectOf(p) >= 55 && soreOf(p) < 20, pair: pr ? pr.n : null, mate: true, sensei: m.k === "sensei" };
}
onYear("the ones who came along", (c) => { if (!Array.isArray(c.party)) return; chosen(c).forEach(({ p, k }) => { if (k !== "squad" && p.f) p.f.s = cl(p.f.s * 0.8); }); });
onHeir("who goes with you", (old, nc) => { nc.party = null; });
provide("circle", circle);
