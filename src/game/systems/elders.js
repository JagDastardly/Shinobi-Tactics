/* Playing on as your heir while the person you were is still alive. They become an elder of the family: c.elders, the newest last.
     { n, g, age, born, look, temper, nindo, ret: what they do now (RETIREMENTS), y: since when, bond, pw, stats, jutsu: [names],
       ryo, will, rec: their record, mem: [three things they remember], rel: what they are to you, alive, sick, at: year of the last lesson or visit }
   A setting, asked about once: shinobiLife.playon.v1 is "on" or "off". Left off, a life goes on until it ends, as before.
   They teach one thing a year up to what they knew, never past what your own talent allows. They have opinions. When they die you are
   given what they still had: the money, the heirloom and the last words. */
import { P, cl, loss, money, power, roll } from "../core/helpers.js";
import { MOVES } from "../data/jutsu.js";
import { RETIREMENTS } from "../life/wholelife.js";
import { potential } from "../core/growth.js";
import { fit } from "../core/know.js";
import { hasTime, spendTime } from "../core/time.js";
import { note, seen } from "../core/facts.js";
import { chron, lifeRecord } from "../world/chronicle.js";
import { newsItem } from "../data/shinobi.js";
import { TEMPERS } from "../data/gifts.js";
import { lookFor } from "../data/looks.js";
import { KEEPSAKES, OATHS, willOf } from "./heirlooms.js";
import { levels } from "../data/house.js";
import { moments } from "./lookback.js";
import { line, lines } from "./lines.js";
import { queueScene, scenes } from "./scenes.js";
import { onHeir, onYear, provide } from "./registry.js";
import { firstName } from "../core/text.js";

const KEY = "shinobiLife.playon.v1"; let mem = null;
export function playOn() { try { return localStorage.getItem(KEY) || mem; } catch (e) { return mem; } }
export function setPlayOn(v) { mem = v; try { localStorage.setItem(KEY, v); } catch (e) { /* kept while the page is open */ } }

const F = (n) => firstName(n || ""), he = (e) => (e.g === "f" ? "she" : "he"), He = (e) => (e.g === "f" ? "She" : "He"), his = (e) => (e.g === "f" ? "her" : "his"), him = (e) => (e.g === "f" ? "her" : "him");
export const eldersOf = (c) => (c.elders || []).filter((e) => e.alive);
/* ---------- who can take over ---------- */
export const heirsNow = (c) => (c.kids || []).map((k, i) => [k, i]).filter(([k]) => !k.dead && k.alive !== false && !k.hostage && !k.rogue && !k.estranged && (k.grad ? k.age >= 10 : k.path !== "civilian" && k.age >= 13));
export function handBlock(c) {
  if (c.age < 45) return "From forty-five years old"; if (c.jail) return "Not while you are in a cell"; if (c.iron && c.iron.seated) return "You cannot leave the chair of the Iron Scales to anybody"; if (c.akatsuki) return "Nobody leaves the Akatsuki to look after a family";
  return heirsNow(c).length ? null : (c.kids || []).some((k) => !k.dead && k.alive !== false) ? "None of your children can take over yet" : "You have no children";
}
export const retireWays = (c) => RETIREMENTS.filter((r) => !r.need || r.need(c));

/* the person you were, as somebody else will know them */
const I = (t) => String(t).replace(/\byourself\b/g, "myself").replace(/\bYour\b/g, "My").replace(/\byour\b/g, "my").replace(/\b(with|for|before|in|taught|let|to|of|from|behind|than|made|gave|given|told|hit|asked) you\b/g, "$1 me").replace(/\bYou were\b/g, "I was").replace(/\byou were\b/g, "I was").replace(/\bYou are\b/g, "I am").replace(/\byou are\b/g, "I am").replace(/\bYou\b/g, "I").replace(/\byou([.,;?!])/g, "me$1").replace(/\byou\b/g, "I");
export function elderFrom(old, ret, kid) {
  const tm = (old.traits || []).map((t) => t.id).find((k) => TEMPERS.includes(k)) || null;
  return { n: old.name, g: old.gender, age: old.age, born: old.birthYear, look: { ...lookFor(old) }, temper: tm, nindo: (old.nindo || {}).id || null, ret: ret || "farm", y: old.year, bond: kid ? cl(kid.bond === undefined ? 55 : kid.bond) : 50, pw: power(old), stats: { ...old.stats }, jutsu: (old.jutsu || []).slice(0, 80), rank: old.rankName, health: old.health,
    ryo: old.ryo, will: willOf(old), n0: (old.jutsu || []).length, lv: levels(old), vid: old.village, rec: lifeRecord(old), mem: moments(old, 5).slice(-4).slice(0, 3).map((m) => ({ h: m.h, t: I(m.t), a: m.a })), rel: kid && kid.relative ? "uncle" : old.gender === "f" ? "mother" : "father", alive: true };
}
const relOf = (e) => (e.rel === "uncle" ? (e.g === "f" ? "aunt" : "uncle") : e.rel);
export const jobOf = (e) => ({ teacher: "teaches at the Academy", shop: "runs a small shop", elder: "sits with the elders of the clan", advisor: "advises the Kage's office", farm: "farms", research: "writes down what " + he(e) + " knows" }[e.ret] || "is retired");

/* ---------- what an elder can still give ---------- */
export const lessonsOf = (c, e) => {
  const tier = c.rank >= 4 ? 5 : c.rank >= 3 ? 4 : 3; const tech = e.jutsu.filter((n) => MOVES[n] && (MOVES[n].tier || 2) <= tier && (MOVES[n].tier || 2) >= 2 && !c.jutsu.includes(n) && fit(c, n) >= 1 && !/Mode|Cloak|Gate of/.test(n)).sort((a, b) => MOVES[b].tier - MOVES[a].tier).slice(0, 5).map((n) => ({ k: "t|" + n, n, d: "You learn it this year" }));
  const N = { nin: "Ninjutsu", tai: "Taijutsu", gen: "Genjutsu", cha: "Chakra", con: "Control", spd: "Speed", str: "Strength", int: "Intellect" }; const skill = Object.keys(N).filter((k) => (e.stats[k] || 0) > c.stats[k] + 3 && potential(c, k) > c.stats[k] + 1).sort((a, b) => e.stats[b] - c.stats[b] - (e.stats[a] - c.stats[a])).slice(0, 3).map((k) => ({ k: "s|" + k, n: N[k], d: "+3, as far as your own talent goes" }));
  return tech.concat(skill);
};
export const askBlock = (c, e, kind) => (e.at === c.year ? "Once a year" : !hasTime(c, kind === "teach" ? "own" : "people") ? (kind === "teach" ? "No Training actions left" : "No time for people left") : kind === "teach" && !lessonsOf(c, e).length ? "You know everything that " + F(e.n) + " can teach you" : null);
export function askElder(c, L, name, kind, x) {
  const e = eldersOf(c).find((q) => q.n === name); if (!e || askBlock(c, e, kind)) return false; if (!(c.cheats && c.cheats.infActions)) spendTime(c, kind === "teach" ? "own" : "people"); e.at = c.year;
  if (kind === "visit") { e.bond = cl(e.bond + 9); c.health = cl(c.health + 3); P(L, line(c, "elder:visit", { e }), "g"); return true; }
  const [t, v] = String(x).split("|"); if (!lessonsOf(c, e).some((q) => q.k === x)) return false; e.bond = cl(e.bond + 4);
  if (t === "t") { c.jutsu.push(v); note(c, "learned", { who: e.n, what: v }); P(L, F(e.n) + " spent the winter teaching you " + v + ", and corrected your hands until you could do it in your sleep.", "e"); }
  else { c.stats[v] = Math.min(Math.round(potential(c, v)), cl(c.stats[v] + 3)); P(L, F(e.n) + " trained with you every morning this year. " + He(e) + " cannot do it anymore the way " + he(e) + " used to, and can still see at once what you do wrong.", "g"); }
  return true;
}

/* ---------- the end of it ---------- */
function goes(c, L, e, how) {
  e.alive = false; e.died = c.year; const cause = how || "died at home"; const p = c.parents && [c.parents.f, c.parents.m].find((q) => q && q.name === e.n); if (p) p.alive = false; const o = (c.lineage || []).find((q) => q.name === e.n); if (o) { o.died = e.age; delete o.living; }
  if (e.rec) c.ancestors = (c.ancestors || []).concat([{ ...e.rec, died: c.year, age: e.age, cause }]); chron(c, { cat: "deaths", line: e.n, big: true, kind: "life", txt: e.n + ", " + (e.rank || "shinobi") + ", " + cause + " at " + e.age + "." });
  note(c, "death", { who: "your " + relOf(e), how: "parent" }); loss(c, L, "your " + relOf(e), { g: e.g, how: "natural" });
  const sum = Math.round((e.ryo || 0) * 0.35); c.ryo += sum; const w = e.will || {}, K = KEEPSAKES[w.keep]; if (K) { c.heirlooms = (c.heirlooms || []).concat([{ k: w.keep, n: K.n({ name: e.n, gear: {} }), from: e.n, y: c.year, gens: 1 }]).slice(-5); } if (w.words) c.letter = { from: e.n, t: w.words, y: c.year, open: c.year }; if (w.oath && OATHS[w.oath]) c.oath = { k: w.oath, t: OATHS[w.oath].t({ ...c, name: e.n }), from: e.n, vid: e.vid, n: e.n0 || 0, lv: e.lv || 0, y: c.year };
  P(L, e.n + " " + cause + " at " + e.age + ". " + He(e) + " left you " + [sum > 0 ? money(sum) : null, K ? K.n({ name: e.n, gear: {} }) : null].filter(Boolean).join(" and ") + (w.words ? ", and a letter: “" + w.words + "”" : "") + (/[.!?]$/.test(w.words || "") ? "" : ".") + (c.oath && c.oath.from === e.n ? " " + He(e) + " asked you for one thing: " + c.oath.t.charAt(0).toLowerCase() + c.oath.t.slice(1) + "." : ""), "b");
  newsItem(c, e.n + " has died at " + e.age + ".", "OBITUARIES");
}
const risk = (e) => (e.age < 60 ? 0.4 : e.age < 70 ? 1.5 + (e.age - 60) * 0.45 : e.age < 80 ? 6 + (e.age - 70) * 1.3 : 19 + (e.age - 80) * 3.2) + ((e.health || 80) < 40 ? 3 : 0);
onYear("the elders of the family", (c, L) => {
  if (c.watching || c.alive === false) return;
  if (playOn() === null && !(c.elders || []).length && !handBlock(c) && !(c.scenes || []).length) queueScene(c, "elder:ask", {});
  (c.elders || []).forEach((e) => {
    if (!e.alive) return; e.age += 1; const p = c.parents && [c.parents.f, c.parents.m].find((q) => q && q.name === e.n); if (p) { p.age = e.age; if (p.alive === false) { goes(c, L, e, "was killed"); return; } }
    if (e.sick) { goes(c, L, e); return; } if (roll(risk(e))) { if ((e.bond >= 40 || c.year - (e.at || 0) <= 2) && queueScene(c, "elder:last", { n: e.n })) { e.sick = c.year; return; } goes(c, L, e); return; }
    const say = line(c, "elder:say", { e }); if (say) { P(L, say, "n"); return; } if (roll(26)) P(L, line(c, "elder:year", { e }), "n");
  });
});
/* the family goes on: whoever is still alive becomes somebody's grandparent */
onHeir("the elders of the family", (old, nc) => { nc.elders = (old.elders || []).filter((e) => e.alive).map((e) => ({ ...e, rel: "grand" + (e.g === "f" ? "mother" : "father"), at: null })); });
provide("handOver", (old, nc, ret, kid) => {
  nc.elders = (nc.elders || []).concat([elderFrom(old, ret, kid)]).slice(-3); const e = nc.elders[nc.elders.length - 1];
  if (!(kid && kid.relative)) { const k = old.gender === "f" ? "m" : "f", o = k === "f" ? "m" : "f"; nc.parents[k] = { name: old.name, alive: true, age: old.age, gender: old.gender, look: e.look, elder: 1 }; const s = old.spouse; nc.parents[o] = { name: s ? s.name : nc.parents[o].name, alive: !!s && s.alive !== false && !s.dead, age: s ? s.age || old.age - 2 : undefined, gender: s ? s.gender : undefined, look: s ? s.look : undefined }; }
  nc.heirlooms = (old.heirlooms || []).map((h) => ({ ...h, gens: (h.gens || 1) + 1 })); nc.letter = null; nc.oath = null; nc.ryo = 50000;
});

/* ---------- what they say ---------- */
const E = (f) => f.x.e, near = (c, k, n) => seen(c, k, n === undefined ? 1 : n)[0], T = (e, ...l) => l.includes(e.temper);
const wed = (f, ok) => { const w = near(f.c, "wed"); return w && !(E(f).said || {}).wed && ok(E(f)) ? { w } : null; }; const once = (f, k) => { E(f).said = { ...(E(f).said || {}), [k]: 1 }; };
lines("elder:say", [
  ["wed1", (f) => wed(f, (e) => T(e, "blunt", "suspicious", "stubborn")), (f) => { once(f, "wed"); return F(E(f).n) + " came to your wedding, and told you afterward that you could have asked first. " + He(E(f)) + " gave " + F(f.w.who) + " a very good knife."; }, 60],
  ["wed2", (f) => wed(f, (e) => !T(e, "blunt", "suspicious", "stubborn")), (f) => { once(f, "wed"); return F(E(f).n) + " cried at your wedding, and says that it was the smoke."; }, 60],
  ["born", (f) => { const b = near(f.c, "born"); return b && { b }; }, (f) => F(E(f).n) + " has come to see " + F(f.b.who) + " every day since the birth, and always just before lunch.", 30],
  ["broke", (f) => { const b = near(f.c, "broke"); return b && { b }; }, (f) => { E(f).bond = cl(E(f).bond - 8); return F(E(f).n) + " has heard that you broke a promise. " + He(E(f)) + " did not say anything about it for a month, and then " + he(E(f)) + " said that " + he(E(f)) + " had never broken one."; }, 60],
  ["rank", (f) => { const r = near(f.c, "rank"); return r && { r }; }, (f) => { E(f).bond = cl(E(f).bond + 3); return F(E(f).n) + " has told everybody on the street that you are " + (/^[AEIOU]/.test(f.r.to) ? "an " : "a ") + f.r.to + " now. " + He(E(f)) + " told you that your sleeves are too long for it."; }, 40],
  ["refused", (f) => { const r = near(f.c, "refused"); return r && f.c.clan !== "Civilian-born" && { r }; }, (f) => T(E(f), "loyal", "stubborn") ? "You refused " + f.r.what + ". " + F(E(f).n) + " thinks that the family should come before what you want, and said so at dinner." : "You refused " + f.r.what + ". " + F(E(f).n) + " said nothing in front of the others, and squeezed your shoulder in the hall.", 40],
  ["kill", (f) => { const k = near(f.c, "kill"); return k && ["life", "mercy"].includes(E(f).nindo) && { k }; }, (f) => F(E(f).n) + " asked you whether you had been forced to kill on your last mission. " + He(E(f)) + " had sworn never to do it, and wanted to know.", 40],
  ["goal", (f) => { const g = near(f.c, "goal"); return g && { g }; }, (f) => { E(f).bond = cl(E(f).bond + 5); return "When the clan finished a step of its goal, " + F(E(f).n) + " went out to the family's graves and told them."; }, 60],
  ["hostage", (f) => { const h = near(f.c, "hostage"); return h && { h }; }, (f) => { E(f).bond = cl(E(f).bond - 10); return F(E(f).n) + " has not spoken to you since " + F(f.h.who) + " was sent away. " + He(E(f)) + " writes to " + F(f.h.who) + " every week."; }, 80],
]);
const JOB = { teacher: ["One of the children in " + "NAME's class asked whether the stories about HIM are true. HE said that the boring ones are.", "NAME caught six students of the Academy on the roof, and showed them how to do it properly."], shop: ["NAME sells tea now, and gives the best seats to people who limp.", "Three Jonin meet in NAME's shop every Thursday. HE throws them out at ten."], elder: ["NAME voted against you at the meeting of the clan. HE told you why on the way home.", "NAME has fallen asleep in a meeting of the elders again. Nobody dares to wake HIM."], advisor: ["The Kage's office sent for NAME in the middle of the night. HE came back at noon and asked for soup.", "NAME has told the Kage something that nobody else dares to say. HE was thanked for it."], farm: ["NAME brought you a sack of radishes. HE is prouder of them than of any rank HE ever had.", "NAME has built a scarecrow that has frightened two messengers so far."], research: ["NAME has written ninety pages about how to stand. HE says that it is only the introduction.", "NAME asked you to hit HIM, slowly, eleven times, for a drawing."] };
lines("elder:year", Object.entries(JOB).flatMap(([k, l]) => l.map((t, i) => [k + i, (f) => E(f).ret === k && {}, (f) => t.replace(/NAME/g, F(E(f).n)).replace(/HIM/g, him(E(f))).replace(/HE/g, He(E(f))).replace(/([a-z,] )(He|She)\b/g, (m, a, b) => a + b.toLowerCase())])), (f) => F(E(f).n) + " is " + E(f).age + " and " + jobOf(E(f)) + ".");
lines("elder:visit", [
  ["mem", (f) => (E(f).mem || []).length && !E(f).told && {}, (f) => { E(f).told = 1; return "You spent an evening with " + F(E(f).n) + ". " + He(E(f)) + " told you something that " + he(E(f)) + " had never told you before: “" + E(f).mem[0].t + "”"; }, 12],
  ["old", (f) => E(f).age >= 65 && {}, (f) => "You went for a walk with " + F(E(f).n) + ". It took twice as long as it used to, and neither of you mentioned it."],
  ["fight", (f) => f.c.rank >= 3 && {}, (f) => "You told " + F(E(f).n) + " about your last mission. " + He(E(f)) + " asked three questions, and the third one was the one that you had been asking yourself."],
], (f) => "You spent an evening with " + F(E(f).n) + ". You cooked, and " + he(E(f)) + " told you that you had done it wrong and ate two bowls.");

scenes({
  "elder:ask": { who: false, ok: (c) => !handBlock(c), head: "THE FAMILY", t: "Somebody else could carry this", d: (c) => { const l = heirsNow(c).map(([k]) => F(k.name)); return "You are " + c.age + ", and " + (l.length === 1 ? l[0] + " is" : l.slice(0, -1).join(", ") + " and " + l[l.length - 1] + " are") + " old enough to work for the village. You could hand the family over one day, live on as an elder, and go on playing as one of them. Or you play this life until it ends. You can change this later under Options."; },
    a: [
      { t: "I may want to hand over while I am alive", s: "The Clan and Relationships pages will offer it when you want it.", e: (c, L) => { setPlayOn("on"); P(L, "You have begun to think about handing the family over. You will find it under Relationships whenever you are ready.", "n"); } },
      { t: "I play every life until it ends", s: "Nothing changes.", e: (c, L) => { setPlayOn("off"); P(L, "You are not finished yet, and nobody has suggested it twice.", "n"); } },
    ] },
  "elder:last": { who: false, ok: (c, s) => eldersOf(c).some((e) => e.n === s.n), head: "AT HOME", t: (c, s) => F(s.n) + " would like to talk", d: (c, s) => { const e = eldersOf(c).find((q) => q.n === s.n), m = e.mem || []; return F(e.n) + " is " + e.age + " and has not been out of bed for a week. The medic told you to come today. " + (m.length ? He(e) + " is awake, and " + he(e) + " wants to talk about the old days. " + m.map((q) => "“" + q.t + "”").join(" ") : He(e) + " is awake, and glad that you came."); },
    a: (c, s) => { const e = eldersOf(c).find((q) => q.n === s.n), end = (c2, L, t, b) => { const q = eldersOf(c2).find((z) => z.n === s.n); q.bond = cl(q.bond + b); P(L, t, "e"); goes(c2, L, q, "died at home, with you beside " + him(q)); }; return [
      { t: "Ask what " + he(e) + " would do differently", e: (c2, L) => { c2.stats.int = cl(c2.stats.int + 2); end(c2, L, F(e.n) + " thought about it for a long time. “I'd have come home earlier,” " + he(e) + " said. “Not always. Some evenings.”", 5); } },
      { t: "Thank " + him(e), e: (c2, L) => { c2.health = cl(c2.health + 5); end(c2, L, "You thanked " + F(e.n) + ". " + He(e) + " told you not to be silly, and held on to your hand until it was dark.", 10); } },
      { t: "Say nothing, and stay", e: (c2, L) => { c2.stats.con = cl(c2.stats.con + 2); end(c2, L, "You sat with " + F(e.n) + " until the morning. At some point " + he(e) + " fell asleep, and you noticed only later that it was something else.", 8); } },
    ]; } },
});
