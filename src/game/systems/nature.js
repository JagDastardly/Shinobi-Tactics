/* What a person is made of, over a life and down a family: deeds that open walls, traits that sharpen or fade,
   Destiny, what children get, and the points a life leaves behind. The rules of growth are in core/growth.js,
   the lists in data/gifts.js. */
import { fromStore } from "../core/american.js";
import { TEMPER_LEAN, fit as leansTo } from "../core/lean.js";
import { near } from "../core/mind.js";
import { aheadOf, topAt, skillAt } from "../core/grown.js";
import { compare, note } from "../core/facts.js";
import { usualTempers } from "../core/home.js";
import { P, assignNature, cl, learn, pick, power, roll, rr } from "../core/helpers.js";
import { BEASTS, CLANS } from "../data/villages.js";
import { gradeIdx } from "../core/grades.js";
import { KEYS, RULES, aptOf, bonds, capacity, destinyOf, fxOf, grow, openTo, powersOf, becoming } from "../core/growth.js";
import { APT, BUDGET, GREAT, MAX_BACK, MAX_TRAITS, PERKS, POWERS, TEMPERS, TRAITS, boonsCost, clanCost, greatNeeds, greatOf } from "../data/gifts.js";
import { CANON_TEMPER, CANON_WAY } from "../data/nindo.js";
import { houseSum } from "../data/house.js";
import { GEAR_BONUS, ask, onHeir, onYear } from "./registry.js";
import { JUTSU, MOVES, SPECIALTIES } from "../data/jutsu.js";
import { ready } from "../data/training.js";
import { lucky, unlucky } from "../core/luck.js";
import { noteEarned } from "../data/looks.js";
import { fit } from "../core/know.js";
import { kidBirth, relCost, settleBirth, spouseNats } from "../core/affinity.js";
import { settleGenes } from "../core/kin.js";

export const STAT_N = { nin: "Ninjutsu", tai: "Taijutsu", gen: "Genjutsu", cha: "Chakra", con: "Control", spd: "Speed", str: "Strength", int: "Intellect" };
GEAR_BONUS.push((c, stat) => Math.round(fxOf(c)[stat] || 0));
const BT = (c) => { const b = (c.bt = c.bt || {}); b.n = b.n || 0; ["done", "open", "told", "frac", "strain"].forEach((k) => { b[k] = b[k] || {}; }); return b; };

/* ============================ DEEDS ============================ */
const names = (c) => new Set([...(c.defeated || []), ...(c.legendaryKills || [])]).size;
const steps = (id, at, pays, val, say) => at.map((n, i) => [id + n, pays[i], say(n), (c) => val(c) >= n]);
/* Each one is a clause that answers "why": you have earned a breakthrough, because ...
   The same words stand in the list of what is still open, on the page about breakthroughs */
export const DEEDS = [
  ["genin", 1, "you became a Genin", (c) => c.rank >= 2],
  ["chunin", 2, "you became a Chunin", (c) => c.rank >= 3],
  ["jonin", 3, "you became a Jonin", (c) => c.rank >= 4],
  ["elite", 2, "you reached the highest rank below the leader", (c) => c.rank >= 5],
  ["kage", 4, "you became the leader", (c) => c.rank >= 6],
  ...steps("mis", [5, 15, 30, 50, 80, 120], [1, 1, 1, 1, 2, 2], (c) => c.missions || 0, (n) => "you finished " + n + " missions"),
  ...steps("srank", [1, 5, 12], [1, 2, 2], (c) => c.sMissions || 0, (n) => (n === 1 ? "you finished an S-rank mission" : "you finished " + n + " S-rank missions")),
  ...steps("win", [3, 10, 25, 50, 90], [1, 1, 1, 1, 2], (c) => c.wins || 0, (n) => "you won " + n + " fights"),
  ...steps("upset", [1, 3, 6, 10, 16, 24], [1, 1, 2, 2, 2, 3], (c) => c.upsets || 0, (n) => (n === 1 ? "you beat somebody who is as strong as you" : "you beat " + n + " people who were as strong as you or stronger")),
  ...steps("name", [1, 3, 6, 10], [2, 2, 2, 3], names, (n) => (n === 1 ? "you beat somebody everybody knows by name" : "you beat " + n + " people everybody knows by name")),
  ...steps("brink", [1, 4], [1, 1], (c) => c.brinks || 0, (n) => (n === 1 ? "you won a fight with hardly any health left" : "you won " + n + " fights with hardly any health left")),
  ["war", 1, "you were in a war for a year", (c) => (c.warYears || 0) >= 1],
  ["war5", 1, "you were in a war for five years", (c) => (c.warYears || 0) >= 5],
  ["loss", 1, "you lost somebody who was close to you", (c) => (c.lostSomeone || 0) >= 1],
  ...steps("bond", [2, 4], [1, 1], (c) => bonds(c), (n) => (n === 2 ? "two people would do anything for you" : "four people would do anything for you")),
  ["student", 1, "one of your students has finished learning from you", (c) => (c.formerStudents || []).length >= 1],
  ...steps("jutsu", [10, 25], [1, 1], (c) => (c.jutsu || []).length, (n) => "you learned " + n + " techniques"),
  ...steps("infamy", [40, 80], [1, 2], (c) => (c.rogue ? c.infamy || 0 : 0), (n) => (n === 40 ? "you are in the Bingo Book" : "every village is looking for you")),
  ...steps("age", [30, 45], [1, 1], (c) => c.age || 0, (n) => "you have reached the age of " + n),
  ...steps("self", [1, 2, 3], [2, 2, 2], (c) => c.overcame || 0, (n) => (n === 1 ? "you got over a flaw" : "you got over " + n + " flaws")),
  ["stair", 1, "you reached step ten of the Stair", (c) => c.prove && c.prove.best >= 10],
  ["stair25", 2, "you reached step twenty-five of the Stair", (c) => c.prove && c.prove.best >= 25],
  ["plot", 1, "you own land", (c) => !!(c.house && c.house.own)],
  ["founder", 1, "you founded a clan", (c) => !!c.myClan && !c.myClan.heirs && c.myClan.good],
  ["clanwar", 2, "you won a war for your clan", (c) => (c.clanWins || 0) >= 1],
  ["saved", 3, "you saved a clan that would not exist anymore without you", (c) => (c.savedClan || 0) >= 1],
  ["raised", 1, "a child you trained became a Genin", (c) => (c.kids || []).some((k) => (k.trained || 0) >= 3 && k.grad)],
  ["married", 1, "you have been married for twenty years", (c) => c.spouse && c.spouse.since && c.year - c.spouse.since >= 20],
  ["oath", 2, "you kept the promise you had made to your parents", (c) => c.oath && c.oath.kept],
  ["late", 1, "you still won three fights after you had turned forty", (c) => (c.lateWins || 0) >= 3],
  ["react", 1, "you used one element to make another one stronger fifteen times", (c) => Object.values(c.combos || {}).reduce((a, n) => a + n, 0) >= 15],
  ["way", 3, "you reached the last step of your Ninja Way", (c) => c.way && c.way.finished],
];
const because = (l) => { const own = l.every((t) => /^you /.test(t)), q = l.map((t, i) => (i && own ? t.slice(4) : t)); return q.length < 2 ? q.join("") : q.slice(0, -1).join(", ") + " and " + q[q.length - 1]; };
export function deeds(c, L, quiet) {
  const B = BT(c); let n = 0; const got = [];
  DEEDS.forEach(([id, pay, say, ok]) => { if (B.done[id]) return; let y = false; try { y = ok(c); } catch (e) { y = false; } if (!y) return; B.done[id] = c.age || 1; if (!quiet) { n += pay; got.push(say); } });
  if (!n) return; B.n += n; B.earned = (B.earned || 0) + n;
  P(L, "You have earned " + (n === 1 ? "a breakthrough" : n + " breakthroughs") + ", because " + because(got) + "." + (c.rank >= 2 ? " You can use " + (n === 1 ? "it" : "them") + " under Character, Skills." : ""), "e");
}

/* how quickly people come round to you, and what work pays: traits and a Ninja Way lean on both, whatever the action was */
const kin = (c) => [].concat(c.team || [], c.sensei || [], c.spouse || [], c.crush || [], c.kids || []).filter((p) => p && p.name);
function leanOn(was, c) {
  const f = fxOf(c); if (f.bond) { const old = kin(was); kin(c).forEach((p) => { const q = old.find((x) => x.name === p.name), k = p.rel !== undefined ? "rel" : "bond"; if (!q || typeof q[k] !== "number" || !(p[k] > q[k])) return; p[k] = cl(p[k] + Math.round((p[k] - q[k]) * f.bond / 100)); }); }
  if (f.pay && (c.missions || 0) > (was.missions || 0) && c.ryo > was.ryo) c.ryo += Math.round((c.ryo - was.ryo) * f.pay / 100);
}
/* after every action: slow and stop what grew, then see what was earned */
export function after(was, c, L) {
  if (!was || was.name !== c.name) return; BT(c);
  leanOn(was, c); noteEarned(c);
  grow(was, c, (k, cost, at) => P(L, at ? STAT_N[k] + " cannot get any better at your age. If you train it all the same, half of that is saved for you until you are " + at + "." : "Your " + STAT_N[k] + " cannot get any better by training alone. It takes " + (cost === 1 ? "a breakthrough" : cost + " breakthroughs") + ". You earn them by what you do in your life, and use them under Character, Skills.", "n"));
  becoming(c); const had = powersOf(was).length, now = powersOf(c).length; if (now > had && c.age > 0) { if (!c.myClan || was.myClan) BT(c).n += (now - had) * 2; c.yr = c.yr || {}; c.yr.power = 1; }
  deeds(c, L); compare(was, c); ask("note", was, c); ask("talk", c);
}

/* what a fight says about you */
export function battleNote(c, b) {
  const y = (c.yr = c.yr || {}); if (!b || !b.p || !b.e) return;
  /* who you have fought, so that the next time you know more about them */
  if (b.e.named && b.e.key) { const m = (c.met = c.met || {})[b.e.key] || { w: 0, l: 0 }; c.met[b.e.key] = { w: m.w + (b.win ? 1 : 0), l: m.l + (b.win ? 0 : 1), y: c.year, saw: [...new Set((m.saw || []).concat(b.e.shown || []))].slice(-10) }; } Object.entries(b.p.did || {}).forEach(([k, n]) => { c.combos = { ...(c.combos || {}), [k]: ((c.combos || {})[k] || 0) + n }; }); if (b.win && c.age >= 40) c.lateWins = (c.lateWins || 0) + 1;
  if (b.win) { if ((b.e.lvl || 0) >= power(c) - 2) c.upsets = (c.upsets || 0) + 1; if (b.p.hp > 0 && b.p.hp < b.p.max * 0.16) { c.brinks = (c.brinks || 0) + 1; y.brink = 1; } } else if (b.fled) y.fled = (y.fled || 0) + 1; else { y.losses = (y.losses || 0) + 1; if (!c.everLost && !["proving", "exam", "chunin"].includes((b.ctx || {}).type)) { c.everLost = c.year; note(c, "loss"); } }
}

/* ============================ A YEAR ============================ */
const snap = (c) => ({ w: c.wins || 0, k: c.kills || 0, m: c.missions || 0, l: c.lostSomeone || 0, j: (c.jutsu || []).length, r: (c.team || []).reduce((a, t) => a + (t.rel || 0), 0) + (c.spouse ? c.spouse.rel || 0 : 0), b: c.beast ? c.beast.rel || 0 : 0, s: (c.formerStudents || []).length + (c.kids || []).reduce((a, k) => a + (k.trained || 0), 0) });
export function yearOf(c) {
  const y = c.yr || {}, a = y.at || snap(c), n = snap(c), t = y.t || {}; const o = { age: c.age, health: c.health, hurt: c.health < 45, standing: c.standing, con: c.stats.con, wins: n.w - a.w, kills: n.k - a.k, lost: n.l > a.l, work: y.work || 0, study: y.study || 0, brink: !!y.brink, fled: y.fled || 0, losses: y.losses || 0, power: !!y.power, rage: c.beast && c.beast.stage > 0 && n.b < a.b, bond: n.b - a.b > 8, close: n.r - a.r > 6, taught: n.s > a.s, peace: !c.war && n.k === a.k, t: (k) => (t[k] || 0) / 3 };
  o.idle = c.age >= 14 && !o.work && !o.study && o.wins <= 0 && n.m === a.m && (y.left === undefined || y.left >= 3); return o;
}
const NEED = 3;
const has = (c, id) => (c.traits || []).some((t) => t.id === id);
const clash = (list, id) => list.some((q) => q === id || ((TRAITS[id] || {}).un || []).includes(q) || ((TRAITS[q] || {}).un || []).includes(id));
export const LV = { gift: ["a trace of it", "clearly", "unmistakably"], mixed: ["a little", "very much so", "all the way through"], flaw: ["fading", "real", "getting worse"] };
function shift(c, L, t, better) {
  const D = TRAITS[t.id], flaw = D.kind === "flaw"; t.xp = 0;
  if (flaw ? better : !better) {
    if (t.lv > 0) { t.lv -= 1; P(L, flaw ? D.n + ": it has less of a hold on you than it did." : D.n + ": you have let it go a little. You can tell.", flaw ? "g" : "b"); return; }
    c.traits = c.traits.filter((x) => x !== t); c.hadTraits = (c.hadTraits || []).concat([t.id]);
    if (flaw) { c.overcame = (c.overcame || 0) + 1; const T2 = D.turns; const ok = T2 && !has(c, T2) && !clash(c.traits.map((x) => x.id), T2); if (ok) c.traits.push({ id: T2, lv: 0, xp: 0, y: c.age, from: t.id }); P(L, "You are not “" + D.n.toLowerCase() + "” anymore." + (ok ? " It left something behind: " + TRAITS[T2].n + "." : " Nobody can say which year it stopped being true."), "e"); }
    else P(L, "Nobody says “" + D.n + "” about you anymore. You have lost that trait.", "b");
    return;
  }
  if (t.lv < 2) { t.lv += 1; P(L, D.n + (flaw ? ": it is getting worse." : ": it has grown with you."), flaw ? "b" : "e"); }
}
onYear("nature", (c, L) => {
  if (!c.stats) return; const y = yearOf(c); c.idleYears = y.idle ? (c.idleYears || 0) + 1 : 0; const f = fxOf(c);
  if (c.age > 3) { if (f.heal) c.health = cl(c.health + Math.round(f.heal), 1); if (f.shun && c.age > 5 && !c.rogue && c.standing > 30) c.standing = cl(c.standing - Math.round(f.shun)); }
  c.bestPower = Math.max(c.bestPower || 0, gradeIdx(power(c)));
  if (c.age >= 8) (c.traits || []).slice().forEach((t) => { const D = TRAITS[t.id]; if (!D || D.temper || D.broken) return; const flaw = D.kind === "flaw"; let s = ((D.up && D.up(y, c)) || 0) - ((D.down && D.down(y, c)) || 0); if (flaw) s = -s; if (!RULES.fade) s = Math.max(0, s); const d = destinyOf(c); if (roll(d / 9)) s += 1; if (RULES.fade && roll((100 - d) / 18)) s -= 1; t.xp = Math.max(-NEED, Math.min(NEED, (t.xp || 0) + s)); if (t.xp >= NEED) { if (!flaw && t.lv >= 2) t.xp = NEED - 1; else shift(c, L, t, true); } else if (t.xp <= -NEED) { if (flaw && t.lv >= 2) t.xp = 1 - NEED; else shift(c, L, t, false); } });
  if (c.age >= 12 && (c.traits || []).filter((t) => TRAITS[t.id] && !TRAITS[t.id].temper && !TRAITS[t.id].broken).length < 8) { const mine = (c.traits || []).map((t) => t.id); const id = Object.keys(TRAITS).filter((k) => TRAITS[k].when && !mine.includes(k) && !(c.hadTraits || []).includes(k) && !clash(mine, k)).find((k) => { let w = 0; try { w = TRAITS[k].when(y, c); } catch (e) { w = 0; } return w && (TRAITS[k].kind === "flaw" ? unlucky(c, w) : lucky(c, w)); }); if (id) { c.traits = (c.traits || []).concat([{ id, lv: 0, xp: 0, y: c.age, from: "life" }]); P(L, TRAITS[id].n + ". " + TRAITS[id].d, TRAITS[id].kind === "flaw" ? "b" : "e"); } }
  
  /* a sensei who likes you shows you things, while you are still theirs to show */
  if ((c.rank === 2 || c.rank === 3) && c.sensei && c.sensei.alive !== false && !c.rogue && c.age <= 24 && lucky(c, 22 + (c.sensei.rel || 0) * 0.35)) { const got = teachable(c, c.rank); if (got.length) learn(c, L, pick(got), null); }
  c.yr = { at: snap(c), t: {} };
});
/* what somebody of this rank could be taught, and is ready for */
export function teachable(c, tier) { const out = []; ["general", ...(c.natures || [])].concat(c.specialty ? [(SPECIALTIES.find((s) => s.id === c.specialty) || {}).pool] : [], c.kg ? [c.kg] : [], c.clan === "Senju" ? ["Senju Healing"] : [], c.eye ? [c.eye.t] : []).forEach((p) => (JUTSU[p] || []).forEach(([n, t]) => { if (t <= tier && MOVES[n] && (MOVES[n].tier || 2) < 6 && fit(c, n) && !c.jutsu.includes(n) && ready(c, n) && !out.includes(n)) out.push(n); })); return out; }
/* what every Academy sends you out with */
export function schooled(c, L) { ["Substitution Jutsu", "Clone Jutsu", "Leaf Whirlwind"].forEach((n) => { if (MOVES[n] && !c.jutsu.includes(n)) c.jutsu.push(n); }); if (!(c.natures || []).length) assignNature(c, L); const own = teachable(c, 1).concat(teachable(c, 2)).filter((n) => (c.natures || []).some((k) => (JUTSU[k] || []).some((q) => q[0] === n))); if (own.length) c.jutsu.push(own[0]); P(L, "You came out of it with " + c.jutsu.length + " techniques you can do half asleep.", "g"); }

/* ============================ BIRTH ============================ */
/* how often somebody is born with one, against the others of its kind: the more it changes a life, the rarer. What costs
   most at creation is rarest at birth. w: on a trait says otherwise */
export const weightOf = (id) => { const t = TRAITS[id]; return t.w !== undefined ? t.w : [0, 10, 10, 7, 4, 3][Math.min(5, Math.abs(t.cost || 1))]; };
const wpick = (list) => { const tot = list.reduce((a, id) => a + weightOf(id), 0); let x = Math.random() * tot; for (const id of list) { x -= weightOf(id); if (x <= 0) return id; } return list[list.length - 1]; };
/* one birth in a hundred, whatever their Destiny: the trait must not give the number away */
const isProdigy = () => roll(1);
export const rarityOf = (id) => { const t = TRAITS[id]; if (!t || !t.born) return null; if (t.rare) return "About one birth in a hundred"; const w = weightOf(id); return w >= 10 ? "Common" : w >= 7 ? "Fairly common" : w >= 3 ? "Uncommon" : "Rare"; };
const pool = (kind) => Object.keys(TRAITS).filter((k) => TRAITS[k].born && !TRAITS[k].rare && TRAITS[k].kind === kind && k !== "host");
export function rollGifts(destiny, few) { void destiny;
  const list = [], apt = {}; const add = (id) => { if (id && !clash(list, id)) list.push(id); };
  if (isProdigy()) add("prodigy"); else if (roll(few ? 32 : 62)) add(wpick(roll(16) ? pool("mixed") : pool("gift")));
  if (roll(few ? 8 : 20)) add(wpick(pool("gift"))); if (roll(few ? 24 : 50)) add(wpick(pool("flaw"))); if (roll(few ? 5 : 14)) add(wpick(pool("flaw")));
  const born = few ? list : bornWith(list); if (!few && born.length === 2 && roll(18)) add2(born, roll(50) ? "gift" : "flaw");
  const ks = KEYS.slice().sort(() => Math.random() - 0.5); if (roll(few ? 25 : 65)) apt[ks[0]] = roll(12) ? 2 : 1; if (roll(few ? 8 : 30)) apt[ks[1]] = 1; if (roll(few ? 15 : 50)) apt[ks[2]] = -1; if (roll(20)) apt[ks[3]] = -1;
  return { traits: born, apt };
}
/* one more of a kind, if there is one that fits with the rest */
function add2(list, kind) { const l = pool(kind).filter((k) => k !== "vessel" && !clash(list, k)); if (l.length) list.push(wpick(l)); }
/* everybody is born with something good and something bad. Fills in whichever is missing */
export function bornWith(traits, noFlaw) { const list = traits.slice(), kind = (k) => list.some((id) => TRAITS[id] && TRAITS[id].kind === k && TRAITS[id].born); if (!kind("gift") && !list.some((id) => ["late", "hot", "host", "vessel"].includes(id))) add2(list, "gift"); if (!noFlaw && !kind("flaw")) add2(list, "flaw"); return list; }
/* what somebody is like: temperOf is the temperament from the age of four, secondOf the one that shows at fourteen, if there is one */
export const temperOf = (c) => { const t = (c.traits || []).find((x) => TRAITS[x.id] && TRAITS[x.id].temper && x.from !== "second"); return t ? t.id : null; };
export const secondOf = (c) => { const t = (c.traits || []).find((x) => TRAITS[x.id] && TRAITS[x.id].temper && x.from === "second"); return t ? t.id : null; };
export const isLike = (c, id) => temperOf(c) === id || secondOf(c) === id || near(c, id);
/* two that nobody can be at the same time */
const CLASH = [["reckless", "patient"], ["blunt", "charming"]];
export const fits = (a, b) => a !== b && !CLASH.some((p) => p.includes(a) && p.includes(b));
/* three to choose from. A child may see one of their parent's among them */
/* usual: temperaments that are common where the child grows up (systems/customs.js). They are twice as likely to be among the three */
/* so: leanings that somebody has shown already (c.child.l). Two of the three go with what they have done, as far as there are two that do. The third is open: one of a parent, or any */
export function temperPick(from, usual, so) {
  const u = usual || [], fit = (k) => Math.max(0, leansTo(TEMPER_LEAN[k], so)), l = TEMPERS.map((k) => [k, Math.random() ** (1 / (1 + (u.includes(k) ? 1 : 0) + fit(k) * 1.8))]).sort((a, b) => b[1] - a[1]).map((x) => x[0]), own = l.filter((k) => fit(k) > 0).slice(0, 2), kin = from && TEMPERS.includes(from) && !own.includes(from) && roll(65) ? [from] : [];
  return own.concat(kin, l.filter((k) => !own.includes(k) && !kin.includes(k))).slice(0, 3).sort(() => Math.random() - 0.5);
}
export function setTemper(c, id) { c.traits = (c.traits || []).filter((t) => !(TRAITS[t.id] && TRAITS[t.id].temper && t.from !== "second")).concat([{ id, lv: 0, xp: 0, y: c.age, from: "temper" }]); }
export function giftCost(g, clan) { const great = greatOf(g.traits); const t = (g.traits || []).map((id) => (great && TRAITS[id].kind === "flaw" ? 0 : GREAT[id] || TRAITS[id].cost)); const a = Object.values(g.apt || {}).map((n) => APT[n][1]); const all = t.concat(a, relCost(g.rel, clan)); const back = all.filter((n) => n < 0).reduce((x, n) => x - n, 0); return { spent: all.filter((n) => n > 0).reduce((x, n) => x + n, 0) + clanCost(clan), back: Math.min(MAX_BACK, back), over: Math.max(0, back - MAX_BACK) }; }
export const giftLeft = (g, clan, extra) => { const k = giftCost(g, clan); return BUDGET + (extra || 0) + k.back - k.spent; };
/* why this one cannot be picked, or null */
export function giftBlock(g, id, left, free, clan) { const list = g.traits || []; if (list.includes(id)) return null; const by = list.find((q) => clash([q], id)); if (by) return "Not together with " + TRAITS[by].n; if (free) return null; if (GREAT[id]) { const other = greatOf(list); if (other) return "One Great Gift to a person"; const no = greatNeeds(list); if (no) return no; }
  if (TRAITS[id].kind !== "flaw" && countGifts(list) >= MAX_TRAITS) return "Six gifts is the most anybody has"; const after = giftCost({ ...g, traits: list.concat([id]) }, clan === undefined ? null : clan); const now = giftCost(g, clan === undefined ? null : clan); if (left - (after.spent - after.back) + (now.spent - now.back) < 0) return "Not enough points"; return null; }
/* flaws are not counted. A set that has a Great Gift has to keep its drawbacks */
export const countGifts = (list) => (list || []).filter((id) => TRAITS[id] && TRAITS[id].kind !== "flaw").length;
export const setHolds = (list) => countGifts(list) <= MAX_TRAITS && (list || []).filter((id) => GREAT[id]).length <= 1 && (!greatOf(list) || !greatNeeds(list));

const CANON = { naruto: ["vessel", "outcast", "hot"], sasuke: ["genius", "spark"], sakura: ["control", "mind"], hinata: ["timid", "control"], shikamaru: ["mind"], neji: ["genius", "body"], gaara: ["reserves", "outcast"], kakashiY: ["genius", "quick"], madara: ["prodigy", "vessel"], hashirama: ["prodigy", "iron"], narutoK: ["vessel", "beloved", "reserves"], minatoK: ["genius", "feet"] };
/* again: how many more times it is rolled. The best is kept */
export const newDestiny = (again) => { let d = rr(1, 100); for (let i = 0; i < (+again || 0); i++) d = Math.max(d, rr(1, 100)); return d; };
/* a child of a strong clan may be rolled a second time, and keeps the better one. power: 0 to 100. Nothing below 45, certain from 80.
   It still leaves about one in twenty-five of them in the lowest fifth: every great family has somebody it does not talk about */
export const clanLuck = (power) => Math.max(0, Math.min(1, ((power || 0) - 45) / 35));
const bornInto = (c) => (Math.random() < clanLuck(ask("clanPower", c)) ? 1 : 0);
/* a new life, from what was picked on the creation screen or from nothing at all */
export function begun(ch, draft, cs) {
  const boons = (draft && draft.boons) || {}; ch.mode = draft && draft.mode === "unleashed" ? "unleashed" : "normal"; ch.traits = []; ch.apt = {}; ch.destiny = newDestiny((boons.star || 0) + bornInto(ch)); ch.fateMode = draft && draft.fateMode === "naruto" ? "naruto" : "neji";
  if (cs && cs.era) { const s = cs.stats || {}; KEYS.forEach((k) => { const v = s[k] || 0; ch.apt[k] = v >= 85 ? 3 : v >= 60 ? 2 : v >= 42 ? 1 : 0; }); ch.traits = (CANON[cs.id] || (cs.role === "kage" ? ["genius", "reserves"] : ["quick"])).map((id) => ({ id, lv: 1, xp: 0, y: 0, from: "birth" })); ch.destiny = rr(88, 100); if (CANON_TEMPER[cs.id]) setTemper(ch, CANON_TEMPER[cs.id]); if (CANON_WAY[cs.id]) ch.canonWay = CANON_WAY[cs.id]; }
  else {
    const g = (draft && draft.gifts) || rollGifts(ch.destiny); ch.apt = { ...(g.apt || {}) }; ch.traits = bornWith(g.traits || [], ch.mode === "unleashed" && (g.traits || []).length > 0).map((id) => ({ id, lv: 1, xp: 0, y: 0, from: "birth" }));
    if (has(ch, "host") && !ch.beast) { const local = BEASTS.filter((b) => b.v === ch.village); if (local.length && (ch.year || 0) >= 905) { const b = pick(local); ch.beast = { id: b.id, name: b.name, tails: b.tails, nat: b.nat, stage: 0, rel: 0 }; } else ch.traits = ch.traits.map((t) => (t.id === "host" ? { ...t, id: "vessel" } : t)); }
    KEYS.forEach((k) => { ch.stats[k] = cl(ch.stats[k] + aptOf(ch, k) * 3, 3); });
    const cost = boonsCost(boons); if (cost && spendPoints(cost, "new" + Date.now())) { if (boons.vessel) ch.kin = { vessel: 1 }; BT(ch).n += boons.walls || 0; givePerks(ch, boons); }
    /* points nobody spent become a head start in what they are best at */
    if (draft && draft.gifts && ch.mode === "normal") { const over = Math.min(6, giftLeft(g, ch.takenIn ? { n: ch.clan } : CLANS.find((x) => x.n === ch.clan), boons.gift || 0)); if (over > 0) { const k = KEYS.slice().sort((a, b) => aptOf(ch, b) - aptOf(ch, a) || ch.stats[b] - ch.stats[a])[0]; ch.stats[k] = cl(ch.stats[k] + over); } }
    KEYS.forEach((k) => { ch.stats[k] = Math.min(44, ch.stats[k]); }); /* nobody is born better than C at anything */
    if (!(draft && draft.gifts)) hideProdigy(ch);
  }
  settleBirth(ch, cs && cs.era ? null : ((draft && draft.gifts) || {}).rel || null); ch.destiny0 = ch.destiny; if (!(cs && cs.era)) ask("bornLucky", ch); if (Math.random() < 0.005) ch.rareBorn = 1; /* one in two hundred, for no reason at all */ BT(ch); deeds(ch, [], true); ch.yr = { at: snap(ch), t: {} };
}
/* perks that last one life: what they are is in data/gifts.js, what they do is read where it matters */
export function givePerks(ch, b) { const got = {}; PERKS.forEach((id) => { if (b[id]) got[id] = b[id]; }); if (!Object.keys(got).length) return; ch.kin = { ...(ch.kin || {}), perks: got }; if (got.wealth) ch.ryo = (ch.ryo || 0) + 60000 * got.wealth; if (got.name) ch.standing = cl((ch.standing || 0) + 7 * got.name); }
/* nobody knows it of a baby. It shows at about eight, so there is nothing to restart for */
export function hideProdigy(ch) { if ((ch.age || 0) >= 7 || !has(ch, "prodigy")) return; ch.traits = ch.traits.filter((t) => t.id !== "prodigy"); ch.later = { id: "prodigy", at: rr(7, 9) }; if (!ch.traits.some((t) => TRAITS[t.id].kind === "gift")) bornWith(ch.traits.map((t) => t.id)).forEach((id) => { if (!ch.traits.some((t) => t.id === id)) ch.traits.push({ id, lv: 1, xp: 0, y: 0, from: "birth" }); }); }
/* children and whoever you married: what they were born with is written down once, and stays */
onYear("what the children were born with", (c) => { settleGenes(c); if (c.spouse && !c.spouse.nats) c.spouse.nats = spouseNats(c.spouse, c.village); (c.kids || []).forEach((k) => { if (!k.nats && !k.dead) { const b = kidBirth(c, k); k.nats = b.nats; k.yy = b.lean; } }); });
onYear("what nobody had noticed", (c, L) => { const w = c.later; if (!w || c.age < w.at) return; delete c.later; if (has(c, w.id)) return; c.traits = (c.traits || []).filter((t) => !clash([t.id], w.id)).concat([{ id: w.id, lv: 1, xp: 0, y: c.age, from: "birth" }]); P(L, "A visiting Jonin watched you practice for a morning, sent for somebody else, and they both watched. You are a " + TRAITS[w.id].n + ". Nobody in the village has seen one since before you were born.", "e"); });
/* a life that began before any of this. It keeps all it has */
export function graft(c) {
  if (c.destiny) return; c.destiny = newDestiny(); c.apt = c.apt || {}; KEYS.forEach((k) => { const v = c.stats[k] || 0; c.apt[k] = v >= 88 ? 2 : v >= 62 ? 1 : 0; });
  c.traits = c.traits || rollGifts(Math.min(97, c.destiny), true).traits.filter((id) => TRAITS[id].kind !== "flaw").map((id) => ({ id, lv: 1, xp: 0, y: 0, from: "birth" })); c.bear0 = powersOf(c).length; c.mode = c.mode || "normal"; deeds(c, [], true); const B = BT(c); KEYS.forEach((k) => { B.open[k] = gradeIdx(c.stats[k] || 0); }); if (c.alive !== false && c.age >= 12) B.n += 3; c.yr = { at: snap(c), t: {} };
}

/* ============================ CHILDREN ============================ */
/* a child of two people. Yours counts for more, because it is your line that is being followed. s: the other one, if
   anybody knows what they carry: { clan, gift: { traits, apt } } */
export function childOf(p, s) {
  const o = s === undefined ? p.spouse : s, og = (o && o.gift) || { traits: [], apt: {} }; const apt = {}; KEYS.forEach((k) => { const mineA = aptOf(p, k), theirs = Math.max(-1, Math.min(2, og.apt[k] || 0)), a = theirs > mineA && roll(38) ? theirs : theirs < mineA && roll(14) ? theirs : mineA, top = Math.max(gradeIdx(p.stats[k] || 0), ((p.bt || {}).open || {})[k] || 0); let n = a > 0 && roll(55) ? a : a < 0 && roll(25) ? -1 : 0; if (n < 2 && roll(top >= 6 ? 60 : top >= 5 ? 45 : top >= 4 ? 25 : 0)) n += 1; if (n > 2 && !roll(25)) n = 2; if (n) apt[k] = n; });
  const list = [], from = {}; (p.traits || []).forEach((t) => { const D = TRAITS[t.id]; if (!D || !D.born || t.id === "host") return; if ((D.kind === "flaw" ? unlucky : lucky)(p, D.rare ? 10 : D.kind === "flaw" ? 26 : 30 + t.lv * 10 + houseSum(p, "kin") * 7) && !clash(list, t.id)) list.push(t.id); });
  og.traits.forEach((id) => { const D = TRAITS[id]; if (D && D.born && countGifts(list) < MAX_TRAITS && roll(D.kind === "flaw" ? 24 : 32) && !clash(list, id)) { list.push(id); from[id] = 1; } });
  rollGifts(50, true).traits.forEach((id) => { if (countGifts(list) < MAX_TRAITS && !clash(list, id) && (id !== "prodigy" || roll(30))) list.push(id); });
  return { apt, traits: list.map((id) => ({ id, lv: roll(60) ? 0 : 1, xp: 0, y: 0, from: (p.traits || []).some((t) => t.id === id) ? "family" : from[id] ? "other" : "birth" })), half: o && o.clan && o.clan !== "Civilian-born" && o.clan !== p.clan ? o.clan : null };
}
export const bequestCost = boonsCost;
export const bestGifts = (c) => (c.traits || []).filter((t) => TRAITS[t.id] && TRAITS[t.id].born && TRAITS[t.id].kind !== "flaw" && t.id !== "host").sort((a, b) => TRAITS[b.id].cost * (b.lv + 1) - TRAITS[a.id].cost * (a.lv + 1));
/* the best grade of power a life reached, so that growing old does not cost the children anything */
const best = (c) => Math.max(gradeIdx(power(c)), c.bestPower || 0);
/* An heir is as strong as the family page said they were the day before, and no stronger than anybody can be at that age. Two lives
   in, a boy of thirteen used to start with every skill at the top of C, and a woman of thirty started weaker than she had been */
const best0 = (c) => Math.max(power(c), 40);
export function heirAim(old, nc, kid) { const own = kid && !kid.relative && kid.path !== "civilian", floor = topAt(nc, nc.age, { clan: old.clan && old.clan !== "Civilian-born", by: best0(old) }) * (own ? 0.72 : 0.8); return Math.max(14, Math.min(76, Math.max(floor, kid ? kid.pw || 0 : 0))); }
export const heirRank = (age, aim) => (age >= 22 && aim >= 56 ? 4 : age >= 15 && aim >= 30 ? 3 : 2);
export function heirStrength(old, nc, kid) {
  const aim = heirAim(old, nc, kid), most = Math.min(84, aim + 10, skillAt(nc.age, aheadOf(nc)));
  /* a grown child has been working all this time */
  if (nc.age > 18 && kid && kid.path !== "civilian") { nc.missions = Math.max(nc.missions || 0, (nc.age - 15) * 4); nc.wins = Math.max(nc.wins || 0, (nc.age - 15) * 2); }
  for (let i = 0; i < 24; i++) { const p = power(nc); if (Math.abs(p - aim) < 1) break; const f = Math.max(0.8, Math.min(1.25, aim / Math.max(1, p))); KEYS.forEach((k) => { nc.stats[k] = Math.max(6, Math.min(most, Math.round(nc.stats[k] * f + (f > 1 ? 0.5 : -0.2)))); }); }
}
onHeir("nature", (old, nc) => {
  const kid = (old.kids || []).find((k) => k.name === nc.name); const g = (kid && kid.gift) || childOf(old); const parent = temperOf(old); let B = old.bequest || {}; if (!Object.keys(B).length || !spendPoints(bequestCost(B), "heir:" + idOf(old))) B = {};
  nc.mode = old.mode; nc.apt = { ...g.apt }; nc.traits = g.traits.map((t) => ({ ...t }));
  nc.traits = nc.traits.filter((t) => TRAITS[t.id] && !TRAITS[t.id].temper && !TRAITS[t.id].broken);
  nc.temperAsk = temperPick(parent, usualTempers(nc));
  if (B.clean) nc.traits = nc.traits.filter((t) => TRAITS[t.id].kind !== "flaw");
  bornWith(nc.traits.map((t) => t.id), !!B.clean).forEach((id) => { if (!nc.traits.some((t) => t.id === id)) nc.traits.push({ id, lv: 0, xp: 0, y: 0, from: "birth" }); });
  bestGifts(old).slice(0, B.whole || 0).reverse().forEach((t) => { nc.traits = nc.traits.filter((x) => x.id !== t.id && !clash([x.id], t.id)).concat([{ id: t.id, lv: t.lv, xp: 0, y: 0, from: "family" }]); });
  const top = KEYS.slice().sort((a, b) => (old.stats[b] || 0) - (old.stats[a] || 0)); for (let i = 0; i < (B.apt || 0); i++) { const k = top.find((q) => (nc.apt[q] || 0) < 2); if (k) nc.apt[k] = (nc.apt[k] || 0) + 1; }
  nc.destiny = newDestiny((B.star || 0) + bornInto(old)); const kin = old.kin || {}; nc.kin = { pot: Math.min(12, (kin.pot || 0) + [0, 0, 0, 1, 2, 3, 4, 4][best(old)]), vessel: B.vessel || kin.vessel ? 1 : 0 };
  heirStrength(old, nc, kid); nc.bt = null; const bt = BT(nc); deeds(nc, [], true); bt.n = 2 + (B.walls || 0); nc.yr = { at: snap(nc), t: {} };
  const held = powersOf(nc).length; if (held > capacity(nc)) nc.bear0 = held;
});

/* ============================ LEGACY POINTS ============================ */
const KEY = "shinobiLife.legacy.v1";
export const idOf = (c) => [c.name, c.birthYear, c.village, (c.lineage || []).length].join("|");
export function ledger() { try { const v = fromStore(localStorage.getItem(KEY) || "null"); if (v && typeof v.n === "number") return { n: v.n, all: v.all || v.n, seen: v.seen || [] }; } catch (e) { /* a private window: points last as long as the page */ } return mem; }
let mem = { n: 0, all: 0, seen: [] };
function put(v) { mem = { ...v, seen: v.seen.slice(-300) }; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* kept in mem */ } }
export function spendPoints(n, key) { const v = ledger(); if (v.seen.includes(key)) return true; if (v.n < n) return false; put({ ...v, n: v.n - n, seen: v.seen.concat([key]) }); return true; }
export function tally(c) {
  const best = Math.max(...KEYS.map((k) => gradeIdx(c.stats[k] || 0))); const B = c.bt || { done: {} }; const fresh = Object.keys(B.done || {}).length; const rows = [
    ["Rank", [0, 0, 1, 2, 4, 6, 9][c.rank] || 0], ["Deeds", Math.floor(fresh / 5)], ["The best of what you could do", [0, 0, 0, 1, 2, 3, 5, 9][best]],
    ["Famous names beaten", Math.min(5, names(c))], ["What you overcame in yourself", (c.overcame || 0) * 2], ["People you raised", Math.min(4, (c.formerStudents || []).length + (c.kids || []).filter((k) => (k.trained || 0) >= 3).length)],
    ["A long life", c.age >= 75 ? 3 : c.age >= 60 ? 2 : c.age >= 45 ? 1 : 0], ["A village of your own", c.founded ? 4 : 0], ["A clan of your own", c.myClan ? (c.myClan.heirs ? 1 : 4) : 0], ["The end of the road", c.way && c.way.finished ? 4 : 0], ["The sixth chair", c.iron && c.iron.seated ? 2 : 0], ["A name mothers use", c.rogue && c.infamy >= 80 ? 3 : 0], ["The shrine", houseSum(c, "points")], ["A clan that is still there", (c.savedClan || 0) * 3], ["Wars your clan won", Math.min(3, c.clanWins || 0)], ["Steps of the clan's goal", (c.goalSteps || 0) * 2], ["A promise kept", c.oath && c.oath.kept ? 4 : 0], ["The line before you", Math.min(4, (c.lineage || []).length)],
  ].filter(([, n]) => n > 0);
  let sum = rows.reduce((a, [, n]) => a + n, 0); const ch = c.cheats || {}; const why = ch.god || ch.oneShot || ch.infActions || c.cheated ? "This life was helped along, so it leaves none." : c.mode === "unleashed" ? "Unleashed lives leave half." : null;
  if (ch.god || ch.oneShot || ch.infActions || c.cheated) sum = 0; else if (c.mode === "unleashed") sum = Math.floor(sum / 2); return { rows, sum, why };
}
export function bank(c) { const v = ledger(), id = "life:" + idOf(c); if (v.seen.includes(id)) return false; const t = tally(c); put({ n: v.n + t.sum, all: v.all + t.sum, seen: v.seen.concat([id]) }); return true; }
export { CLANS, POWERS, openTo };

