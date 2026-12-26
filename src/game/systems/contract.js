/* Contracts with two sides, led by a Jonin with three students. The texts are in data/contracts.js, the page in modals/contract.jsx.
     c.contractOffer  { y, id, sides }         what your village has been asked to do this year
     c.contractRun    the contract that you are on. It is saved with the life, so a reload does not lose it:
                      { id, side, way, day, places, squad, foe, next, sign, know, worn, caught, tired, last, log, meet, alive, over, end }
   A day: both leaders choose a plan at the same time. You have seen a sign of theirs the evening before, and a sign can be wrong. When an attack comes that could go either way (meet),
   you fight it yourself or leave it to your people. What happened is decided first and kept in the day's record; every sentence is made from that record, never the other way round. */
import { ASKS, CHANGED, CLASH, DAYS, FITS, GUARD, HEARD, HEARD2, KILL, LESSON, MOMENT, PLACES, SAID, SAVED, SKILLS, T, TARGETS, TURNS_TO, WHY, WORK } from "../data/contracts.js";
import { move, styleOf, weightOf } from "../core/ethos.js";
import { vName2 } from "../world/incidents.js";
import { P, cl, money, pick, power, roll, rr } from "../core/helpers.js";
import { rnd } from "../ui/paper.js";
import { lift, studentAge } from "../core/grown.js";
import { isWoman } from "../data/looks.js";
import { freshName } from "../data/shinobi.js";
import { atWarWith, landAt, landPayMult } from "../world/lands.js";
import { NEXT_TO, answerRoad, eventOf, findEvent, landName } from "./road.js";
import { CLANS } from "../data/villages.js";
import { TEMPERS, TRAITS } from "../data/gifts.js";
import { PAY } from "./cases.js";
import { F } from "./arcs.js";
import { onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { wayNow } from "./teaching.js";

export { DAYS };
export const targetOf = (M) => TARGETS.find((t) => t.id === M.id);
export const targetById = (id) => TARGETS.find((t) => t.id === id);
export const plansOf = (M) => (M.side === "guard" ? GUARD : KILL);
export const theirPlans = (M) => (M.side === "guard" ? KILL : GUARD);
export const placeAt = (M, d) => PLACES.find((p) => p.id === M.places[d]);
export const temperName = (s) => TRAITS[s.temper].n;
const pro = (g) => (g === "f" ? { he: "she", him: "her", his: "her" } : { he: "he", him: "him", his: "his" });
export const put = (t, s) => { const q = pro(s.g); return t.replace(/\{n\}/g, F(s)).replace(/\{he\}/g, q.he).replace(/\{him\}/g, q.him).replace(/\{his\}/g, q.his); };
export const heard = (M) => (M.side === "guard" ? HEARD : HEARD2)[M.foe];

/* ---------- being asked ---------- */
/* what a village takes, by how it works: how often it defends (d) and attacks (a) somebody who has done nothing wrong, somebody one can argue about, and somebody who has harmed many people.
   pay: what it gets for it, against others. end: what it thinks of the way you ended it, in standing */
const RULE = {
  kind: { d: [5, 3, 0], a: [0, 1, 5], pay: 0.8, end: { deliver: 2, court: 5, away: 4, do: -1, warn: 3 } }, paid: { d: [2, 2, 3], a: [6, 4, 1], pay: 1.2, end: { do: 4, away: -5, court: -5, fake: -3, warn: -5, tell: -2 } },
  duty: { d: [3, 3, 2], a: [2, 2, 2], pay: 1, end: { away: -5, fake: -4, court: -2, warn: -4, lost: 1 } }, need: { d: [4, 3, 0], a: [1, 2, 4], pay: 0.9, end: { away: -3, court: 2 } }, strong: { d: [3, 3, 1], a: [3, 3, 3], pay: 1, end: { do: 2, lost: -3, inside: 2 } },
};
/* a village that still works as it always has says it in its own words */
const styleHere = (c) => (WORK[c.village] ? styleOf(c, c.village) : "duty");
const workOf = (c) => { const s = styleHere(c), W = WORK[c.village]; return W && W.work === s ? W : CHANGED[s]; };
export const ruleOf = (c) => RULE[styleHere(c)];
const guilt = (t) => t.guilt || 0;
/* how your village explains the contract */
export function reasonFor(c, t, side) { const w = workOf(c), q = pro(t.g), x = guilt(t) === 2 ? (side === "guard" ? null : w.bad) : side === "guard" ? w.guard : w.kill || w.bad; const own = guilt(t) === 2 && side === "guard" ? "{n} has paid for the protection, and pays well." : x; return own ? own.replace(/\{v\}/g, c.founded ? c.founded.name : vName2(c.village)).replace(/\{n\}/g, t.n).replace(/\{him\}/g, q.him).replace(/\{he\}/g, q.he).replace(/\{He\}/g, q.he.replace(/^./, (z) => z.toUpperCase())) : ""; }
export const canLead = (c) => c.rank >= 4 && !c.rogue && !c.contractRun;
export function offerOf(c) {
  if (!canLead(c)) return null; const o = c.contractOffer; if (o && o.y === c.year) return o.done ? null : o;
  /* the same offer all year, however often somebody looks at it */
  let h = 7; (c.name + c.year).split("").forEach((x) => { h = (h * 31 + x.charCodeAt(0)) >>> 0; }); const d1 = rnd(h % 9973, 3), d2 = rnd(h % 9967, 11);
  const last = (c.journeys || []).slice(-5).map((x) => x.id), R = ruleOf(c), l = TARGETS.filter((x) => !last.includes(x.id)).map((t) => [t, R.d[guilt(t)], R.a[guilt(t)]]).filter((x) => x[1] + x[2] > 0); let n = d1 * l.reduce((a, x) => a + x[1] + x[2], 0);
  for (const [t, d, a] of l) { if (n < d + a) return { y: c.year, id: t.id, sides: d && a && d2 < 0.22 ? ["guard", "kill"] : [n < d ? "guard" : "kill"] }; n -= d + a; } return null;
}
/* your own students first. If you have fewer than three, the village lends you others */
export function squadOf(c) {
  const own = (c.students || []).filter((s) => s.alive && !(s.hurtY && c.year - s.hurtY < 1)).sort((a, b) => (a.ledC || 0) - (b.ledC || 0)).slice(0, 3), used = own.map((s) => s.skill);
  own.forEach((s) => { if (!s.g) s.g = s.gender || (isWoman(s.name) ? "f" : "m"); if (!s.skill) { s.skill = pick(SKILLS.filter((k) => !used.includes(k))); used.push(s.skill); } if (!s.temper) s.temper = pick(TEMPERS); if (s.trust === undefined) s.trust = 45; });
  const l = own.map((s) => ({ name: s.name, g: s.g, age: studentAge(c, s), skill: s.skill, temper: s.temper, trust: s.trust, pw: s.pw }));
  while (l.length < 3) { const house = roll(60) ? pick(CLANS.filter((x) => x.v === c.village && !(c.extinct || []).includes(x.n) && !l.some((q) => q.name.endsWith(x.n)))) : null, name = freshName(c, house ? house.n : null), k = pick(SKILLS.filter((q) => !l.some((x) => x.skill === q))); l.push({ name, g: isWoman(name) ? "f" : "m", age: rr(12, 15), skill: k, temper: pick(TEMPERS.filter((q) => !l.some((x) => x.temper === q))), trust: 45, pw: rr(16, 30), lent: true }); }
  return l.map((s) => ({ ...s, trust0: s.trust, hurt: false, led: 0, learned: 0, said: 0 }));
}
/* the way there: it begins in your own country, and goes on in one of its neighbors. Every place has to be possible where it is */
function route(c) {
  const home = NEXT_TO[c.village] ? c.village : "konoha", other = pick(NEXT_TO[home]), split = rr(1, 3), lands = Array.from({ length: DAYS }, (_, d) => (d < split ? home : other)), used = [], places = lands.map((v, d) => {
    if (d === split && roll(45)) { used.push("post"); return "post"; } const L = v !== "iron" && landAt(c, v), sad = L && ((L.displaced || 0) >= 8 || atWarWith(c, v).length), l = PLACES.filter((p) => !p.border && !used.includes(p.id) && (!p.lands || p.lands.includes(v)) && (!p.war || sad) && !(v === "suna" && ["fields", "forest"].includes(p.id)) && !(v === "iron" && p.id === "fields")); const p = pick(l.concat(l.filter((q) => q.lands || q.war))).id; used.push(p); return p; });
  return { lands, places };
}
export function take(c, L, side) {
  const o = offerOf(c); if (!o || !o.sides.includes(side)) return false; const t = TARGETS.find((x) => x.id === o.id);
  c.contractOffer = { ...o, done: true }; c.contractRun = { id: o.id, side, way: wayNow(c) || "show", y: c.year, day: 0, ...route(c), squad: squadOf(c), foe: pick(["patient", "reckless", "curious", "suspicious"]), know: 0, worn: 0, caught: false, tired: 0, last: null, log: [], meet: null, alive: true, over: false, end: null };
  prepare(c.contractRun); c.journeys = (c.journeys || []).concat([{ id: o.id, side, y: c.year }]);
  P(L, side === "guard" ? "You took the contract to bring " + t.n + " from " + t.from + " to " + t.to + "." : "You took the contract to stop " + t.n + " on the way to " + t.to + ".", "n"); return true;
}

/* ---------- the other side ---------- */
export const eyesOf = (M) => 0.62 + (M.squad.some((s) => s.skill === "Scout" && !s.hurt) ? 0.13 : 0) + (M.squad.some((s) => ["suspicious", "curious"].includes(s.temper) && !s.hurt) ? 0.07 : 0);
function other(M) {
  const mine = M.side === "guard", k = Object.keys(theirPlans(M)), G = placeAt(M, M.day).good, w = k.map((x) => { let n = 1;
    if (mine) { n += Math.max(0, G[x] || 0) * 24; if (x === "follow") n = M.day === 0 ? 1.1 : M.day === DAYS - 1 ? 0 : 0.35; if (["patient", "curious"].includes(M.foe) && x === "follow" && M.day < 2) n += 1.2; if (M.foe === "reckless" && x === "ambush") n += 2; if (M.foe === "suspicious" && ["poison", "inside"].includes(x)) n += 1.3; }
    else { if (M.foe === "patient" && x === "bait") n += 2; if (M.foe === "reckless" && x === "night") n += 2; if (M.foe === "curious" && x === "ahead") n += 2; if (M.foe === "suspicious" && ["check", "bait"].includes(x)) n += 1.3; }
    if (M.last) { if (M.last.theirs === x) n *= 0.55; if (mine && M.know >= 1) n *= 1 + 4 * T[x][M.last.mine]; if (!mine) n *= Math.max(0.15, 1.9 - 7 * T[M.last.mine][x]); } return Math.max(0, n); });
  let t = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < k.length; i++) { t -= w[i]; if (t <= 0) return k[i]; } return k[0];
}
function prepare(M) { M.next = other(M); const sure = M.caught; M.caught = false; M.sign = sure ? { k: M.next, sure: true } : roll(12) ? null : { k: Math.random() < eyesOf(M) ? M.next : pick(Object.keys(theirPlans(M)).filter((x) => x !== M.next)) }; }

/* ---------- your plan ---------- */
/* watching is worth nothing on the last day */
export const openPlans = (M) => Object.keys(plansOf(M)).filter((k) => !(k === "follow" && M.day === DAYS - 1));
/* what a student would do, by what suits them. It is not always what is right */
export function wish(M, i) {
  const s = M.squad[i], S = plansOf(M), l = openPlans(M).filter((k) => !CLASH[s.temper].includes(k)).map((k) => [(S[k].with.includes(s.skill) ? 0.08 : 0) + (FITS[s.temper].includes(k) ? 0.05 : 0), k]).sort((a, b) => b[0] - a[0]), best = l[0][1], now = M.log[M.log.length - 1];
  if (now && now.lead === s.name && !now.good) return { best, t: "I know what I did wrong. Let me try again tomorrow." }; if (M.day >= 2 && !s.led) return { best, t: "I haven't led yet. Let me do it, and we " + SAID[best] + "." }; return { best, t: ASKS[s.temper].replace("{p}", SAID[best]) };
}
/* what speaks for a plan and for the student who leads it. Positive is good for you */
export function reasons(M, plan, lead) {
  const out = [], s = M.squad[lead], n = F(s), P0 = placeAt(M, M.day), g = P0.good[plan] || 0, t = temperName(s).toLowerCase(), S = plansOf(M);
  if (s.hurt) out.push([-0.04, n + " is injured"]); if (S[plan].with.includes(s.skill)) out.push([0.08, n + " is a " + s.skill + ", and this is work for a " + s.skill]); if (FITS[s.temper].includes(plan)) out.push([0.05, n + " is " + t + ", and that helps here"]); if (CLASH[s.temper].includes(plan)) out.push([-0.065, n + " is " + t + ", and that makes it harder"]);
  if (s.learned >= 1) out.push([0.01 * Math.min(3, s.learned), n + " has learned something on this mission"]); if (M.side === "kill" && g > 0) out.push([g, "The place is good for it: " + P0.n]); if (M.side === "guard" && g < 0) out.push([g, "The place is bad for it: " + P0.n]);
  if (M.worn) out.push([M.side === "kill" ? 0.04 * M.worn : -0.04 * M.worn, M.side === "kill" ? "Your last attack nearly worked, and the defenders are tired" : "The last attack nearly worked, and your squad is tired"]); if (M.know && M.side === "kill" && plan !== "follow") out.push([0.1 * M.know, "You have watched them, and know how they work"]); if (M.know && M.side === "guard") out.push([-0.035 * M.know, "They have watched you, and know how you work"]); if (M.sharp) out.push([0.03, "A smith has sharpened your blades"]); if (M.tired > 1) out.push([-0.02 * (M.tired - 1), "Nobody has slept enough"]); return out;
}
/* the plan is made. Without an attack, or when it cannot reach anybody, the day is over at once. Otherwise you decide who meets it */
export function plan(M, mine, lead) {
  const guard = M.side === "guard", theirs = M.next, g = guard ? mine : theirs, k = guard ? theirs : mine, R = reasons(M, mine, lead).reduce((a, x) => a + x[0], 0), home = guard ? placeAt(M, M.day).good[k] || 0 : 0;
  let p = T[k][g]; if (k !== "follow") p = Math.max(0.02, Math.min(0.6, guard ? p * 1.3 + home * 0.6 - R * 0.8 : p * 0.9 + R * 0.95)); if (M.day === 0) p *= 0.6; /* nobody knows the other side on the first day */
  const E = { day: M.day, mine, theirs, g, k, p, lead: M.squad[lead].name }; if (k !== "follow" && p >= 0.1) { M.meet = E; return E; } return settle(M, E, k !== "follow" && Math.random() < p);
}
/* the day is over. dies: whether the target does. fought: true or false if you have met the attack yourself, and won or lost it */
export function settle(M, E, dies, fought) {
  const guard = M.side === "guard", s = M.squad.find((x) => x.name === E.lead), W = M.way, hurt = (q, how) => { q.hurt = true; E.hurt = (E.hurt || []).concat([{ n: q.name, how }]); }; M.meet = null;
  Object.assign(E, { dies, fought, watched: E.k === "follow", close: E.p >= 0.24, near: E.p >= 0.12 });
  M.tired = (E.g === "night" && guard) || (E.k === "ambush" && !guard) ? M.tired + 1 : Math.max(0, M.tired - 1);
  if (E.watched) {
    if (E.g === "bait" && roll(45)) { if (guard) { M.caught = E.caught = true; } else hurt(s, "wire"); } else if (["bait", "night"].includes(E.g)) E.nothing = true; else { M.know += 1; E.learnedAll = true; }
  } else if (!dies) {
    if (fought === undefined && E.p < 0.12 && roll(34)) { if (guard) M.caught = E.caught = true; else hurt(s, "out"); } else if (fought && guard && roll(50)) M.caught = E.caught = true; else if (["ambush", "lure"].includes(E.k) && roll(guard ? 16 : 20)) hurt(s, "carried");
    if (E.close) M.worn += 1;
  }
  E.good = guard ? !dies : dies || !!E.learnedAll; if (E.hurt && !dies && !guard) E.good = false;
  /* the lesson: a Jonin teaches here in the way in which they raise children */
  s.led += 1; s.learned += E.good || W === "try" ? 1 : W === "ask" ? 0.5 : 0; s.trust += E.good ? (W === "safe" ? 6 : 4) : W === "try" ? 1 : -2; if (W === "bond") M.squad.forEach((x) => { if (x !== s) x.learned += 0.4; }); if (W === "race") M.squad.forEach((x) => { if (x !== s) x.trust -= 2; }); if (W === "try" && !s.hurt && roll(9)) hurt(s, "alone");
  E.lesson = put(pick(LESSON[W]), s); E.moment = put(E.good ? MOMENT[s.temper][0][s.said % 2] : MOMENT[s.temper][1], s); if (E.good) s.said += 1;
  M.last = { mine: E.mine, theirs: E.theirs }; M.log.push(E); M.day += 1; if (dies) { M.alive = false; M.over = true; } else if (M.day >= DAYS) M.over = true; else prepare(M); return E;
}

/* ---------- in words ---------- */
const HURT = { wire: "{n} is caught in the wire and injured, and you get away without having learned anything.", out: "{n} is injured on the way out.", carried: "{n} is injured, and has to be carried for a day.", alone: "{n} tried something that you would not have allowed, and is injured." };
/* the reasons say "the defenders" and "the attackers". Whichever of them you lead becomes "your people" */
const yours = (M, t) => t.replace(M.side === "guard" ? /\b(t)he defenders/gi : /\b(t)he attackers/gi, (m) => (m[0] === "T" ? "Your people" : "your people"));
export function story(M, E) {
  const guard = M.side === "guard", t = targetOf(M), s = M.squad.find((x) => x.name === E.lead), out = ["You chose " + plansOf(M)[E.mine].n + ", and they chose " + theirPlans(M)[E.theirs].n + ".", yours(M, WHY[E.k][E.g])];
  if (E.dies) { if (E.fought === false && guard) out.push("You lost the fight against them."); if (E.fought && !guard) out.push("You beat the defenders."); out.push(guard ? t.n + " is killed." : "You are standing in front of " + t.n + "."); }
  else if (!E.watched) { if (E.fought === true) out.push("You met them yourself, and drove them away."); else if (E.fought === false) out.push("The defenders beat you, and you had to retreat."); else { out.push(guard ? (E.close ? "Their attack nearly works." : "Their attack fails.") : E.close ? "Your attack nearly works." : "Your attack fails."); if (E.near) out.push(guard ? put(SAVED[s.skill], s) : why(M, E, s)); } }
  if (E.caught) out.push(M.day < DAYS && !M.over ? "You catch one of them alive, and hear what they are planning for tomorrow." : "You catch one of them alive."); if (E.learnedAll) out.push(guard ? "Somebody has been watching you today." : "You now know when the guards change, and which of them drinks."); if (E.nothing) out.push(guard ? "Nobody has learned anything about you today." : "You have learned nothing today.");
  (E.hurt || []).forEach((h) => out.push(put(HURT[h.how], M.squad.find((x) => x.name === h.n)))); return out.join(" ");
}
const why = (M, E, s) => (CLASH[s.temper].includes(E.mine) ? F(s) + " is too " + temperName(s).toLowerCase() + " for this." : !M.know ? "You did not know when their guards change." : !KILL[E.mine].with.includes(s.skill) ? "A " + KILL[E.mine].with[0] + " would have done it better than a " + s.skill + "." : "One of the defenders was a little faster than " + F(s) + ".");
/* ---------- what else happens on the road (systems/road.js) ---------- */
const roadOf = (c, M) => ({ c, M, land: M.lands[Math.min(DAYS - 1, M.day)], name: landName(M.lands[Math.min(DAYS - 1, M.day)]), here: placeAt(M, Math.min(DAYS - 1, M.day)), squad: M.squad, t: targetOf(M) });
export const landNow = (M, d) => landName((M.lands || [])[d === undefined ? Math.min(DAYS - 1, M.day) : d]);
/* on the way to the next place somebody or something may be waiting, twice in a journey at most */
export function meetRoad(c) { const M = c.contractRun; if (!M || M.over || M.meet || M.event || M.day < 1 || M.looked === M.day || (M.ran || []).length >= 2) return; M.looked = M.day; if (!roll(62)) return; const e = findEvent(roadOf(c, M), M.ran); if (e) { M.event = e; M.ran = (M.ran || []).concat([e.k]); } }
export const roadEvent = (c) => { const M = c.contractRun; return M && M.event ? eventOf(roadOf(c, M), M.event) : null; };
export function answerEvent(c, L, i, ok) { const M = c.contractRun, ev = M && M.event; if (!ev || M.event.out) return; const q = roadEvent(c); const X = roadOf(c, M); ev.head = q.t; ev.did = q.a[i].t; ev.out = answerRoad(X, L, ev, i, ok); if (M.caught && M.sign && !M.sign.sure) { M.caught = false; M.sign = { k: M.next, sure: true, told: true }; } else if (M.caught && !M.sign) { M.caught = false; M.sign = { k: M.next, sure: true, told: true }; } M.squad.forEach((s) => { s.trust = cl(s.trust); }); P(L, q.t + ". " + ev.out, "n"); }
export function eventDone(c) { if (c.contractRun) c.contractRun.event = null; }
export function eventFight(c, M, i, face) { const q = roadEvent(c).a[i], E = M.event; E.fighting = i; const f = fightAs(M, face); return [q.fight[0], f, 0, q.t + ".", q.fight[1] ? { name: q.fight[1], auto: true } : null]; }
export const signText = (M) => (!M.sign ? "You have found no sign of what they are planning." : M.sign.sure ? (M.sign.told ? "You have been told what they will do tomorrow: " : "Your prisoner has told you what they will do tomorrow: ") + theirPlans(M)[M.sign.k].n + "." : theirPlans(M)[M.sign.k].sign + " That would fit " + theirPlans(M)[M.sign.k].n + ".");

/* ---------- the last decision ---------- */
export function ends(M) {
  const t = targetOf(M), q = pro(t.g), He = q.he.replace(/^./, (x) => x.toUpperCase());
  if (M.side === "kill") return !M.alive ? [{ id: "do", t: "Do what you were paid for", d: t.n + " dies. You get the whole reward, and your students are there when it happens." }, { id: "fake", t: "Let " + q.him + " go, and say that " + q.he + " is dead", d: "You get the whole reward. If anybody recognizes " + q.him + " later, your village has broken a contract." }, { id: "away", t: "Give the money back, and let " + q.him + " go", d: "There is no reward, and the client will complain to your village." }].concat(t.court ? [{ id: "court", t: "Bring " + q.him + " to a court", d: "The client wanted " + t.n + " dead, so you get half of the reward." }] : [])
    : [{ id: "lost", t: "Go home, and tell the client yourself", d: "You have failed. Your village gives the money back." }, { id: "inside", t: "Try once more in the night after the arrival", d: "It works in 35 of 100 cases. If it does not, one of your students is injured, and everybody knows which village has sent you." }, { id: "warn", t: "Tell " + q.him + " who has paid", d: "There is no reward, and the client will hear of it." }];
  if (!M.alive) return [{ id: "lost", t: "Bring the body home", d: "All four of you go. The family will want to know how it happened." }, { id: "hunt", t: "Follow the attackers", d: "You find them in 55 of 100 cases. If you do not, one of your students may be injured, and it does not bring anybody back." }, { id: "learn", t: "Go home at once, and go through all four days with your students", d: "Your students learn the most from this. Another squad brings the body home, and the family will mind that." }];
  if (guilt(t) === 2) return [{ id: "deliver", t: "Say goodbye at the gate", d: "You get the whole reward, and " + t.n + " goes on as before." }, { id: "court", t: "Bring " + q.him + " to a court", d: "There is no reward, and your village has broken its word." }];
  return t.truth ? [{ id: "deliver", t: "Deliver " + q.him + ", as agreed", d: "You get the whole reward. What you have found out stays between you and your students." }, { id: "tell", t: "Deliver " + q.him + ", and report what you know", d: "Your village learns it, and " + t.n + " will not hire you again." }, { id: "talk", t: "Ask " + q.him + " about it before you arrive", d: He + " can explain it or change " + q.his + " mind. You do not know which." }] : [{ id: "deliver", t: "Say goodbye at the gate", d: "The mission is over, and you get the whole reward." }];
}
/* how the students see it: who likes it, and who does not */
const GLAD = { deliver: [["greedy", "patient"], "says that you have done what you were paid for"], tell: [["blunt", "suspicious"], "is glad that you have reported it"], talk: [["curious", "gentle"], "wants to hear every word that was said"], away: [["merciful", "gentle", "loyal"], "walks next to you the whole way home"], fake: [["charming", "curious", "merciful"], "is relieved, and asks where {t} will live now"], do: [["greedy", "patient"], "asks when the next mission is"], warn: [["merciful", "gentle", "blunt"], "thinks that you were right"], hunt: [["reckless", "jealous"], "would have gone alone if you had not"], learn: [["curious", "patient"], "writes everything down"], court: [["merciful", "loyal", "blunt", "gentle"], "is proud of it, and says so"], lost: [["loyal", "merciful"], "goes with you to talk to them"], inside: [["reckless", "stubborn"], "wanted to try it again, too"] };
const SOUR = { warn: [["greedy", "loyal"], "says that you have broken a contract"], inside: [["gentle", "patient"], "says that you should have gone home"], hunt: [["merciful", "gentle"], "did not want revenge, and says so"], learn: [["merciful", "loyal"], "would have gone to the family"], do: [["merciful", "gentle", "loyal"], "does not speak to you on the way home"], fake: [["blunt"], "says that you should not have lied to the client"], away: [["greedy", "jealous"], "says that all of you have worked four days for nothing"], tell: [["loyal"], "thinks that you have betrayed {t}"], talk: [["suspicious"], "says that you should have reported it"], court: [["greedy", "reckless"], "thinks that all of this took far too long"] };
export function finish(c, L, id) {
  const M = c.contractRun; if (!M || !M.over || M.end || !ends(M).some((e) => e.id === id)) return false; const t = targetOf(M), q = pro(t.g), out = [], R = { id };
  if (id === "fake") R.found = roll(28); if (id === "inside") { R.worked = roll(35); if (!R.worked) M.squad[2].hurt = true; } if (id === "hunt") { R.worked = roll(55); if (!R.worked && roll(50)) { R.slip = true; M.squad[1].hurt = true; } } if (id === "talk") R.moved = roll(50); if (["fake", "away", "court"].includes(id)) M.alive = true; if (id === "inside" && R.worked) M.alive = false; if (id === "learn") M.squad.forEach((s) => { s.learned += 1; });
  out.push({ do: () => t.n + " dies. You take different roads home, so that nobody can follow you.", fake: () => t.n + " takes another name and moves far away. You tell the client that it is done.", away: () => t.n + (t.id === "heir" ? " never goes to his capital. A carpenter in the next country has a new apprentice." : " arrives a day late.") + " The client writes to your village and complains.", inside: () => (R.worked ? "You climb over the wall in the second night. " + t.n + " dies, and nobody has seen you." : "The alarm bell rings before you have reached the house. " + F(M.squad[2]) + " is injured, and one of the guards recognizes your headband."), warn: () => t.n + " thanks you, and tells everybody who had paid.",
    hunt: () => (R.worked ? "You find them asleep on the second morning, and bring three prisoners home. One of them says who paid." : "You lose their tracks at a river." + (R.slip ? " " + F(M.squad[1]) + " slips on the stones and is injured." : "")), learn: () => "You go through the four days hour by hour. " + F(M.squad[0]) + " finds the mistake before you do. " + (t.kin || t.n + "'s family") + " hears that you were not at the funeral.", lost: () => (M.side === "kill" ? "You tell the client that the mission has failed, and your village gives the money back." : (t.kin || t.n + "'s family") + " asks many questions, and thanks you for coming yourselves."), deliver: () => t.n + " reaches " + t.to + "." + (t.truth ? " You do not mention what you have found out." : ""), tell: () => t.n + " reaches " + t.to + ". " + t.tell, court: () => t.court, talk: () => t.talk[R.moved ? 0 : 1] + " " + t.n + " reaches " + t.to + "." }[id]());
  const paid = ["deliver", "tell", "talk", "do", "fake"].includes(id) || (id === "inside" && R.worked), share = paid ? 1 : id === "court" && M.side === "kill" ? 0.5 : 0, W = ruleOf(c), pay = Math.round(rr(...PAY.A) * landPayMult(c) * W.pay * share); c.ryo += pay; R.pay = pay; c.missions += 1;
  c.standing = cl(c.standing + { deliver: 7, tell: 9, talk: R.moved ? 9 : 7, do: 4, fake: 4, away: -5, inside: R.worked ? 3 : -9, warn: -6, hunt: R.worked ? 1 : -5, learn: -4, lost: -3, court: M.side === "kill" ? 5 : -4 }[id] + (W.end[id] || 0)); if (id === "do" || (id === "inside" && R.worked)) c.kills = (c.kills || 0) + 1;
  M.squad.forEach((s) => { const notes = [], no = SOUR[id] && SOUR[id][0].includes(s.temper), yes = GLAD[id] && GLAD[id][0].includes(s.temper), say = (x) => x.replace("{t}", t.n); if (no) { s.trust -= 9; notes.push(say(SOUR[id][1])); } else if (yes) { s.trust += 6; notes.push(say(GLAD[id][1])); } if (s.learned >= 2) notes.push("has learned a lot on this mission"); else if (s.learned >= 1) notes.push("has learned something"); if (!s.led) { s.trust -= 3; notes.push("has not led once, and would have liked to"); } if (s.hurt) notes.push("stays at home for a season because of the injury"); s.notes = notes;
    const own = (c.students || []).find((x) => x.name === s.name); if (own) { own.trust = cl(s.trust); own.ledC = (own.ledC || 0) + s.led; if (s.hurt) own.hurtY = c.year; lift(own, Math.round(3 + s.learned * 3), studentAge(c, own), { by: power(c) }); } });
  /* what a village sends its people to do, and how they end it, changes what it cares about */
  const bad = guilt(t) === 0; move(c, c.village, { do: bad ? { Compassion: -3, Strength: 2, Secrecy: 1 } : { Order: 1, Strength: 1 }, inside: R.worked && bad ? { Compassion: -3, Strength: 2 } : {}, court: { Compassion: 2, Order: 2 }, away: { Compassion: 2, Duty: -1 }, fake: { Compassion: 1, Duty: -1 }, warn: { Compassion: 1, Duty: -1 }, deliver: { Duty: 1, Compassion: M.side === "guard" && bad ? 1 : 0 }, tell: { Duty: 1, Order: 1 }, talk: { Freedom: 1 }, learn: { Knowledge: 1 }, hunt: { Strength: 1 }, lost: { Community: 1 } }[id], weightOf(c));
  const J = (c.journeys || []).slice().reverse().find((q) => q.id === M.id && !q.end); if (J) { J.end = id; J.dead = !M.alive; }
  M.end = id; M.result = out.join(" "); M.res = R; if (R.found) c.contractSeen = { n: t.n, id: t.id, y: c.year + rr(2, 5) };
  P(L, "The contract about " + t.n + ". " + M.result + (pay ? " +" + money(pay) : ""), share ? "g" : "b"); return true;
}
export const won = (M) => (M.side === "guard" ? M.alive : ["do", "fake", "court"].includes(M.end) || (M.end === "inside" && !M.alive));
export function leave(c) { c.contractRun = null; }

/* ---------- a fight that you have chosen to fight yourself ---------- */
const KIND = { Scout: "scout", Blade: "blade", Trapper: "scout", Healer: "medic", Deceiver: "caster", Speaker: "caster" };
const fightAs = (M, face) => ({ type: "contract", key: "A", contract: true, with: M.squad.filter((s) => !s.hurt).map((s) => ({ n: s.name, k: KIND[s.skill], lvl: Math.max(24, (s.pw || 20) + 14), young: true, lookData: face ? face(s) : undefined })) });
export function fightFor(M, face) { const E = M.meet, t = targetOf(M), guard = M.side === "guard", adv = guard ? (E.p < 0.18 ? 1 : E.p > 0.32 ? -1 : 0) : E.p > 0.32 ? 1 : E.p < 0.18 ? -1 : 0; return [guard ? { patient: "hunter", reckless: "swordsman", curious: "chunin", suspicious: "missing" }[M.foe] : "jonin", fightAs(M, face), adv, yours(M, WHY[E.k][E.g]) + " " + (guard ? "They are coming for " + t.n + "." : "The defenders are in your way.")]; }
provide("contractFought", (c, L, b) => { const M = c.contractRun; if (!M) return; const won1 = !!b.win; if (M.event && M.event.fighting !== undefined && !M.event.out) { if (won1) c.wins += 1; c.health = cl(c.health - (won1 ? rr(3, 10) : rr(10, 20)), 3); answerEvent(c, L, M.event.fighting, won1); return; } if (!M.meet) return; const win = !!b.win, guard = M.side === "guard"; if (win) c.wins += 1; c.health = cl(c.health - (win ? rr(3, 10) : rr(12, 26)), 3);
  (b.units || []).filter((u) => u.team === "p" && u.down).forEach((u) => { const s = M.squad.find((x) => x.name === u.name); if (s && !s.hurt && roll(50)) s.hurt = true; }); settle(M, M.meet, guard ? !win : win, win); meetRoad(c); P(L, win ? "You won the fight on the road." : "You lost the fight on the road.", win ? "g" : "b"); });

/* somebody who should be dead is recognized */
scenes({ "contract:seen": { who: false, head: "A Contract from the Past", ok: (c, s) => !!s.n, t: (c, s) => "The Return of " + s.n, d: (c, s) => "Somebody has recognized " + s.n + " at a market. You had told your client that " + s.n + " was dead. The client has written to your village, and wants to know what happened.",
  a: () => [
    { t: "Tell your village the truth", s: "It costs you standing, and nobody has to be afraid of you.", e: (c, L, s) => { c.standing = cl(c.standing - 6); P(L, "You told the council that you had let " + s.n + " go. They were not pleased, and paid the client back.", "n"); } },
    { t: "Say that it must be somebody else", s: (c) => "They believe you in " + Math.round(cl(35 + c.stats.int * 0.5, 20, 85)) + " of 100 cases.", e: (c, L, s) => { if (roll(cl(35 + c.stats.int * 0.5, 20, 85))) P(L, "You said that " + s.n + " was dead, and that many people look alike. The client did not write again.", "g"); else { c.standing = cl(c.standing - 14); P(L, "You said that " + s.n + " was dead. The client had already sent somebody to ask " + s.n + ", and now your village knows that you lied twice.", "b"); } } },
    { t: "Pay the client yourself", s: "180,000 ryo, and nobody asks any more questions.", can: (c) => c.ryo >= 180000, e: (c, L, s) => { c.ryo -= 180000; P(L, "You paid the client 180,000 ryo. " + s.n + " has moved to another town again, and has sent you a letter without a name on it.", "n"); } }] } });
/* a journey that was put aside, and the year is over */
onYear("a journey that was broken off", (c, L) => { const M = c.contractRun; if (!M || M.y === c.year) return; if (!M.end) { const t = targetOf(M); c.standing = cl(c.standing - 6); const J = (c.journeys || []).slice().reverse().find((q) => q.id === M.id && !q.end); if (J) { J.end = "lost"; J.dead = false; } P(L, "You broke off the mission about " + t.n + ". Your village gave the money back.", "b"); } c.contractRun = null; });
/* everybody notices when the village begins to work in another way */
onYear("how the village works", (c, L) => { if (!WORK[c.village] || c.rogue || c.age < 10) return; const s = styleOf(c, c.village), W = c.ethosWas || (c.ethosWas = {}), was = W[c.village] || WORK[c.village].work; W[c.village] = s; if (was !== s) P(L, TURNS_TO[s].replace("{v}", vName2(c.village)), s === "kind" ? "g" : "n"); });
onYear("a contract from the past", (c) => { const s = c.contractSeen; if (s && c.year >= s.y && queueScene(c, "contract:seen", { n: s.n, name: s.n })) c.contractSeen = null; });
