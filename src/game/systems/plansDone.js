/* What is different in the world when somebody has done what they wanted to do with their life (data/plans.js, then). Most plans change an institution, and world/minds.js does that. The others are here: a person who is dead, a person who is new, a fight, a village that is safer.
     thenOf(c, p)       what will be different, as one sentence       done(c, L, p)   asked by world/minds.js as "planDone": it happens, and comes back as a sentence, or null
     plansNear(c, A)    at most five plans that touch your life: [{ p, x: the person, why: what they have to do with you }]       lifelong(c, p)   whether it is something that has no end yet
     You can help or stand in the way (world/minds.js, planAct). Whoever has managed it with your help owes you something, and whoever has failed because of you and knows it does not forget it */
import { YOURS } from "../data/callings.js";
import { cl, pick, power, roll, rr } from "../core/helpers.js";
import { mostAt } from "../core/grown.js";
import { firstName } from "../core/text.js";
import { PLANS } from "../data/plans.js";
import { isWoman } from "../data/looks.js";
import { clanGone, freshName } from "../data/shinobi.js";
import { fighting, frictionOf, pairsOf, press } from "../world/friction.js";
import { notables } from "../world/book.js";
import { vName2 } from "../world/incidents.js";
import { villageExists } from "../world/kagelines.js";
import { hasDefected, isDead } from "../world/named.js";
import { remember } from "../world/memory.js";
import { everywhere } from "./cast.js";
import { jot } from "./peers.js";
import { ask, provide } from "./registry.js";
import { person, taken } from "./roots.js";
import { tie } from "../core/web.js";

const she = (n) => isWoman(n), ages = (c, vid) => (villageExists(c, vid) ? vName2(vid) : "the village");
/* who a plan is about, if it is about somebody. "Avenge the dead of the war" is about the village on the other side */
const foeOf = (c, p) => { if (p.foe && p.foe !== p.vid) return p.foe; const l = pairsOf(c, p.vid).filter((x) => x.F.n >= 20); return l.length ? l[0].v.id : null; };
export function thenOf(c, p, now) { if (!now && p.then) return p.then; const D = PLANS[p.g] || {}, f = foeOf(c, p); return ((now && D.now) || D.then || "").replace(/\{v\}/g, ages(c, p.vid)).replace(/\{n\}/g, firstName(p.name)).replace(/\{foe\}/g, f ? vName2(f) : "the old enemy").replace(/\{rival\}/g, p.rival === c.name ? "you" : p.rival || "everybody"); }

const strong = (c, n, lvl) => everywhere(c, n).forEach((q) => { const k = q.lvl !== undefined ? "lvl" : q.pw !== undefined ? "pw" : null; if (k) q[k] = Math.max(q[k] || 0, Math.min(q.b ? mostAt(c.year - q.b) : 92, lvl)); });
const DO = {
  peace: (c, p) => { ((c.world || {}).wars || []).forEach((w) => { if ([w.a, w.b].includes(p.vid)) w.years = Math.min(w.years, 1); }); const f = foeOf(c, p); if (f) press(c, p.vid, f, -14, firstName(p.name) + " worked for peace"); return f ? ages(c, p.vid) + " and " + vName2(f) + " have begun to talk." : null; },
  revenge: (c, p) => {
    const f = foeOf(c, p); if (!f || !villageExists(c, f)) return null; const l = notables(c, f).filter((q) => q.name !== c.name), d = l.length ? pick(l) : null; if (!d) return null; d.alive = false; d.diedY = c.year; ask("castDead", c, d.name, "was killed by " + p.name + " of " + vName2(p.vid) + ", for the dead of the war");
    press(c, f, p.vid, 18, "the killing of " + d.name + " by " + p.name, { flat: 1, grave: 1 }); frictionOf(c, f, p.vid).blood = { y: c.year, v: f, by: p.name }; return "It was " + d.name + " of " + vName2(f) + " who had to die for it. " + vName2(f) + " wants to know what " + vName2(p.vid) + " is going to do about it.";
  },
  student: (c, p) => {
    const y = rr(6, 11), b = c.year - rr(19, 27); let n = null, g = "m", lvl = rr(60, 76);
    if (p.vid === c.village) { const w = person(c, { b, vid: p.vid, keep: 1 }, taken(c)); w.rank = 4; w.lvl = lvl = Math.min(mostAt(c.year - b), lvl); n = w.name; g = w.g; tie(c, p.name, n, "teacher", firstName(p.name) + " taught " + firstName(n) + " for " + y + " years", { y: c.year - y, h: 0 }); }
    const S = (c.notable = c.notable || {}), l = (S[p.vid] = S[p.vid] || []); if (!n) { n = freshName(c, null); g = isWoman(n) ? "f" : "m"; }
    l.push({ name: n, g, b, lvl, did: "was taught by " + p.name + " for " + y + " years, and is better now", vid: p.vid, alive: true }); return n + " is the one. " + (g === "f" ? "She" : "He") + " was a Jonin at " + Math.max(17, c.year - b - 3) + ", and " + firstName(p.name) + " says that there is nothing left to teach.";
  },
  surpass: (c, p) => {
    if (p.rival === c.name) { strong(c, p.name, power(c) + 3); remember(c, p.name, "I wanted to be better than you, and now I am", 3); return "You were the one " + (she(p.name) ? "she" : "he") + " had measured " + (she(p.name) ? "herself" : "himself") + " against."; }
    const r = p.rival && everywhere(c, p.rival)[0]; strong(c, p.name, ((r && (r.lvl || r.pw)) || 60) + 3); if (r && r.log) jot(c, r, "was left behind by " + p.name, "contest"); return null;
  },
  beat: (c, p) => { if (p.rival === c.name) return null; const r = p.rival && everywhere(c, p.rival)[0]; strong(c, p.name, ((r && (r.lvl || r.pw)) || 60) + 2); if (r && r.log) jot(c, r, "lost to " + p.name + " in front of forty people", "contest"); return p.rival ? "Forty people saw it, and " + p.rival + " was the first to shake hands." : null; },
  protect: (c, p) => { const S = (c.world || {}).stability; if (S) S[p.vid] = cl((S[p.vid] || 50) + 4); c.safeY = { ...(c.safeY || {}), [p.vid]: c.year + 12 }; return "Nobody from " + (she(p.name) ? "her" : "his") + " squads has died in " + Math.max(5, c.year - p.since) + " years, and the others do it the same way now."; },
  shadowprotect: (c, p) => { const l = pairsOf(c, p.vid).filter((x) => !fighting(c, p.vid, x.v.id)), S = (c.world || {}).stability; if (S) S[p.vid] = cl((S[p.vid] || 50) + 3); if (l[0]) press(c, p.vid, l[0].v.id, -12, "somebody stopped an attack before it began"); return l[0] ? "Somebody in " + vName2(l[0].v.id) + " had planned an attack for the spring, and has given it up." : null; },
  jinchuriki: (c, p) => {
    const hosts = [].concat(c.kids || [], c.students || [], c.formerStudents || [], c.team || [], c.spouse || []).filter((q) => q && q.host && q.alive !== false && !q.dead), S = (c.world || {}).stability; hosts.forEach((q) => { q.host.hold = Math.min(100, (q.host.hold || 50) + 14); }); if (S) S[p.vid] = cl((S[p.vid] || 50) + 3);
    if (c.beast && c.village === p.vid) { c.beast.hold = Math.min(100, (c.beast.hold || 50) + 12); c.standing = cl((c.standing || 0) + 8); return "A woman you had never seen gave you a bag of plums on the market, and did not step back."; } return hosts.length ? "People greet " + firstName(hosts[0].name) + " on the street now." : null;
  },
  leave: (c, p) => { everywhere(c, p.name).forEach((q) => { q.st = "out"; q.job = pick(["lives in a house next to a lake, and does not open every letter", "keeps goats in the hills", "has a small bookshop in a harbor town"]); }); return "The headband lies in a drawer now."; },
  forcepeace: (c) => { ((c.world || {}).wars || []).forEach((w) => { w.years = 0; }); Object.values((c.world || {}).friction || {}).forEach((F) => { if (F && typeof F.n === "number") { F.truce = c.year + 6; F.n = Math.max(0, F.n - 15); } }); return "Nobody dares to send soldiers anywhere."; },
  atone: (c, p) => { const f = foeOf(c, p); if (f) press(c, p.vid, f, -14, p.name + " did something for them, and did not ask for anything"); return f ? "In " + vName2(f) + " they know the name of " + p.name + " now, and say it in another way than before." : null; },
};
/* the people of the series come to something of their own */
const resOf = (c, p) => { const r = p.canon && p.res; if (!r) return null; if (!Array.isArray(r)) return r; const [k, n] = r[0].split(":"); return (k === "gone" ? clanGone(c, n) : isDead(c, n)) ? r[1] : r[2]; };
provide("planDone", (c, L, p) => { try { const own = resOf(c, p); if (own) return own; return (DO[p.g] ? DO[p.g](c, p) : null) || (p.g === "seat" ? null : thenOf(c, p, true)) || null; } catch (e) { console.error("a plan could not be carried out: " + p.g, e); return null; } });
/* the debt of somebody who managed it with your help, and the anger of somebody who did not */
provide("planEnded", (c, p, worked) => { const Y = p.you || {}; if (worked && Y.help) remember(c, p.name, "You helped me with what I wanted most, and it worked", Math.min(9, 5 + Y.help), 1); if (!worked && Y.seen) remember(c, p.name, "I gave up what I wanted most, and you had worked against it", -7); });
provide("saferY", (c, vid) => ((c.safeY || {})[vid] || 0) > c.year);

/* ---------- the plans that touch your life ---------- */
/* people who are called yours and may hardly know you */
const DISTANT = [YOURS.year, YOURS.fought, YOURS.street, YOURS.daimyo];
export function plansNear(c, A) {
  const out = [], put = (p, w, why) => { const x = A[p.name] || null; out.push({ p, x, w, why }); };
  Object.values((c.ag || {}).plans || {}).forEach((p) => {
    if (p.status !== "active" || p.name === c.name || ask("planLives", c, p) === false) return; const x = A[p.name], as = x && x.as && x.as[0], rel = x && x.p && typeof x.p.rel === "number" ? x.p.rel : 0, mine = !c.rogue && p.vid === c.village && !(p.ids && p.ids.some((id) => hasDefected(c, id)));
    if (p.rival === c.name) return put(p, 100, "It is about you"); if (p.foe && p.foe === c.village && p.vid !== c.village && ["feud", "peace", "revenge"].includes(p.g)) return put(p, 78, "It is about your village"); if (as && ((/^Your /.test(as) && !DISTANT.includes(as)) || (!x.id && rel >= 30))) return put(p, 88 + rel / 20, as); if (p.kind === "kage" && mine) return put(p, 80, "Leads your village"); if (mine && (c.kages || {})[c.village] && c.kages[c.village].name === p.name) return put(p, 80, "Leads your village");
    if (c.clan && x && x.clan === c.clan && c.clan !== "Civilian-born") return put(p, 70, "Of your clan"); if (mine) return put(p, 40 + (p.prog || 0) / 10, "From your village"); const F = !c.rogue && c.village && villageExists(c, p.vid) ? frictionOf(c, c.village, p.vid).n : 0; if (p.kind === "kage" && F >= 45) put(p, 50, "Leads " + vName2(p.vid) + ", and the two villages get on badly");
  });
  out.sort((a, b) => b.w - a.w); const own = out.filter((x) => x.w >= 70); return own.slice(0, 5).concat(out.filter((x) => x.w < 70).slice(0, own.length >= 4 ? 0 : 2)).slice(0, 5);
}
/* some people of the story work on something for as long as they live, or are only done with it in a certain year. Whoever helps them does not wait for the end of it (world/minds.js, planAct) */
export const lifelong = (c, p) => !!p.canon && ask("planOpen", c, p) === true;
/* a season of help changes something at once, a little */
provide("planStep", (c, p) => {
  const f = foeOf(c, p), S = (c.world || {}).stability; if (["quiet", "peace", "feud", "atone", "shadowprotect"].includes(p.g) && f) { press(c, p.vid, f, -4, "you helped " + firstName(p.name) + " to keep the peace"); return ages(c, p.vid) + " and " + vName2(f) + " get on a little better."; }
  if (p.g === "academy") { ask("school", c, p.vid, 2, "you helped " + firstName(p.name) + " with it"); return "The Academy is a little better than before."; } if (S && ["hospital", "mind", "institutions", "law", "protect", "jinchuriki", "memorial", "intel"].includes(p.g)) { S[p.vid] = cl((S[p.vid] || 50) + 1); return "Life in " + ages(c, p.vid) + " is a little safer."; } return null;
});
