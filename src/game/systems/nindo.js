/* The Ninja Way at work: taking one, holding to it, breaking it, the promises it is tested by, and the one person a
   vengeful shinobi is looking for. The list is data/nindo.js. Nothing in here breaks a Way by itself: only breakWay()
   does, and everything that calls it has asked the player first (game.guard in ShinobiLife.jsx, breaks: on a scene). */
import { note } from "../core/facts.js";
import { P, cl, pick, randName, roll, rr } from "../core/helpers.js";
import { NINDO } from "../data/nindo.js";
import { TRAITS } from "../data/gifts.js";
import { chron } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { eraOf } from "../data/shinobi.js";
import { ask, onHeir, onYear } from "./registry.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { F } from "./arcs.js";

export const holds = (c, id) => !!(c && c.nindo && c.nindo.id === id && !c.nindo.broken);
export const canChoose = (c) => !!c && c.alive !== false && c.rank >= 2 && !c.nindo;

export function takeWay(c, L, id, motto) {
  if (!NINDO[id] || c.nindo) return false; const W = NINDO[id]; c.nindo = { id, y: c.year, m: String(motto || "").trim().slice(0, 90) || undefined }; c.nindoAsk = null;
  if (id === "vengeance") swear(c);
  P(L, "Your Ninja Way: " + W.n + "." + (c.nindo.m ? " “" + c.nindo.m + "”" : " " + W.d) + (c.nindo.t ? " The name you are looking for is " + c.nindo.t.name + ", who " + c.nindo.t.what + "." : ""), "e");
  chron(c, { cat: "people", line: c.name, txt: c.name + " takes a Ninja Way: " + W.n + "." }); return true;
}
/* who it was, and what they did */
function swear(c) { const w = ask("grievance", c); if (w) { c.nindo.t = { ...w, next: c.year + rr(2, 4) }; return; } const g = roll(50) ? "m" : "f", who = pick(["your uncle", "the woman who taught you to read", "your father's oldest friend", "the boy next door", "your first teacher"]); c.nindo.t = { name: randName(g), g, what: "killed " + who + " and walked away", who, seen: 0, next: c.year + rr(3, 6) }; }

/* everything a broken Way costs, in one place */
export function breakWay(c, L, how) {
  if (!c.nindo || c.nindo.broken) return false; const id = c.nindo.id, W = NINDO[id]; if (!W.breaks) return false;
  c.nindo.broken = { y: c.year, how: how || W.how }; const t = "broken_" + id; c.traits = (c.traits || []).filter((x) => x.id !== t).concat([{ id: t, lv: 0, xp: 0, y: c.age, from: "nindo" }]);
  P(L, "You swore “" + W.n + "”, and you have broken it. " + TRAITS[t].n + ": " + TRAITS[t].d, "b");
  (c.team || []).concat(c.sensei || [], c.spouse || []).forEach((p) => { if (p && p.alive !== false && p.rel !== undefined) { p.rel = cl(p.rel - (id === "comrades" ? 14 : 7)); remember(c, p.name, "You " + W.how, -5); } });
  chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " " + W.how + ", having sworn never to." }); return true;
}

/* ---------- promises ---------- */
const VOWS = {
  spar: { ask: (p) => "“Before next winter, a real fight. You and me, and you don't go easy.”", s: "You will owe them a day.", keep: "Fight them, properly", ks: "Health −5", hurt: 5, no: "Say you are too busy", after: (p) => F(p) + " lost, and got up, and lost again. " + F(p) + " has not looked that happy in months." },
  family: { ask: (p) => "“If I don't come back, somebody has to go and tell my mother. Not a letter.”", s: "You will owe them a journey.", keep: "Go and see her yourself", ks: "Two days each way.", no: "Send a letter", after: (p) => "She had already heard. She made you eat something. " + F(p) + " found out later that you had gone, and did not know what to say about it." },
  money: { ask: (p) => "“I need thirty thousand by spring. I wouldn't ask.”", s: "You will owe them ¥30,000.", keep: "Bring them the money", ks: "¥30,000", cost: 30000, no: "Say you do not have it", after: (p) => F(p) + " counted it twice and wrote the number down. You are going to be paid back whether you want to be or not." },
  quiet: { ask: (p) => "“You didn't see me there. Not for the report, not for anybody.”", s: "You will owe them your silence.", keep: "Say you were alone that night", ks: "Standing −6", stand: 6, no: "Tell the Kage's office what you saw", gain: 12, after: (p) => "They asked you twice. You said you had been by yourself. " + F(p) + " was waiting outside, and walked home with you, and never explained." },
};
const V = (s) => VOWS[s.v] || VOWS.spar;
const mates = (c) => (c.team || []).concat(c.sensei || []).filter((p) => p && p.alive !== false);
export const vowsOf = (c) => (c.vows || []).filter((v) => !v.done);
scenes({
  "vow:ask": { head: "A PROMISE", t: (c, s, p) => F(p) + " wants your word on something", d: (c, s, p) => V(s).ask(p),
    a: (c, s) => [
      { t: "Give your word", s: V(s).s, e: (c2, L, s2, p) => { c2.vows = (c2.vows || []).concat([{ k: s2.v, to: p.name, y: c2.year, due: c2.year + 1 }]).slice(-12); p.rel = cl(p.rel + 5); P(L, "You gave your word. " + F(p) + " expects you to keep it by next year.", "n"); } },
      { t: "Say you cannot promise that", s: "Better now than later.", e: (c2, L, s2, p) => { p.rel = cl(p.rel - 2); P(L, "“All right,” " + F(p) + " said. “I'd rather know that now.”", "n"); } },
    ] },
  "vow:due": { head: "A PROMISE, DUE", t: (c, s, p) => "You gave " + F(p) + " your word", d: (c, s, p) => ({ spar: "Winter is nearly here. " + F(p) + " has been warming up in front of your house since it got light, and has not said a word about it.", family: "There is a name on the board this morning, and it is " + F(p) + "'s. Missing, it says, not dead. Their mother lives two days north, and nobody has gone.", money: "It is spring. " + F(p) + " has not mentioned it. " + F(p) + " has stopped eating lunch.", quiet: "There are two people from the Kage's office in your kitchen. They know that " + F(p) + " was somewhere that night. They want to hear it from you." }[VOWS[s.v] ? s.v : "spar"]),
    a: (c, s) => { const Q = V(s); return [
      { t: Q.keep, s: Q.ks, can: (c2) => !Q.cost || c2.ryo >= Q.cost, e: (c2, L, s2, p) => { vowDone(c2, s2, "kept"); if (Q.cost) c2.ryo -= Q.cost; if (Q.hurt) c2.health = cl(c2.health - Q.hurt); if (Q.stand) c2.standing = cl(c2.standing - Q.stand); c2.kept = (c2.kept || 0) + 1; p.rel = cl(p.rel + (holds(c2, "word") ? 20 : 13)); remember(c2, p.name, "You kept your word to me", 7); P(L, Q.after(p), "e"); } },
      { felt: "me ashamed,p sad", t: Q.no, s: Q.gain ? "Standing +" + Q.gain : "It is only a promise.", breaks: "word", e: (c2, L, s2, p) => { vowDone(c2, s2, "broken"); if (Q.gain) c2.standing = cl(c2.standing + Q.gain); p.rel = cl(p.rel - 18); remember(c2, p.name, "You gave me your word and broke it", -7); if (p.f) p.f.t = cl(p.f.t - 14); P(L, F(p) + " was not even surprised that you had broken your word, and that was the worst part. " + F(p) + " trusts you less now.", "b"); } },
    ]; } },
  /* ---------- vengeance ---------- */
  "venge:lead": { who: false, head: "THE ONE YOU ARE LOOKING FOR", t: (c) => "Somebody has seen " + F(c.nindo.t), d: (c, s) => ["A ferryman describes a scar you have described to every ferryman for years.", "There is a bounty office that keeps bad records and worse locks. " + F(c.nindo.t) + "'s name is in the second drawer, with a date on it from this month.", "The rumor is that " + F(c.nindo.t) + " has bought a house. People who buy houses can be found."][s.n % 3],
    a: [
      { t: "Follow it, whatever it costs", s: (c) => oddsWord(odds(c, "int", 40, 8)), e: (c, L) => { const w = tryOdds(odds(c, "int", 40, 8)); c.health = cl(c.health - rr(4, 10)); c.nindo.t.seen += w ? 2 : 1; c.nindo.t.next = c.year + rr(2, 4); ask("vowLead", c, w ? 2 : 1); P(L, w ? "You followed the trail, and were only one day late. You have never been that close." : "You followed the trail, but it was a week old. You found the room where " + F(c.nindo.t) + " had been staying, and nobody there.", w ? "e" : "n"); } },
      { t: "Write it down and wait", s: "You have waited this long.", e: (c, L) => { c.nindo.t.seen += 1; c.nindo.t.next = c.year + rr(3, 5); P(L, "You wrote it down with the other leads, and did not follow it.", "n"); } },
    ] },
  "venge:end": { who: false, ok: (c) => !(c.nindo && c.nindo.t && c.nindo.t.sid), head: "THE ONE YOU ARE LOOKING FOR", t: (c) => c.nindo.t.name, d: (c) => { const f = c.nindo.t.g === "f"; return "It is a small house with onions hanging by the door. " + F(c.nindo.t) + " is older than you had been picturing, and is mending a child's shoe. " + (f ? "She" : "He") + " looks at your face for a while. “I wondered which one of you it would be,” " + (f ? "she" : "he") + " says, and puts the shoe down."; },
    a: [
      { t: "Do what you came to do", s: "It ends today.", e: (c, L) => { const t = c.nindo.t; t.done = "killed"; c.kills = (c.kills || 0) + 1; c.bt = c.bt || {}; c.bt.n = (c.bt.n || 0) + 3; c.standing = cl(c.standing - 4); P(L, "You killed " + t.name + " in the road in front of the house. It was over quickly. What you had been training for all these years is done. Three breakthroughs.", "e"); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " finds " + t.name + ", who " + t.what.replace(/your /g, "their ") + ", and kills them." }); } },
      { t: "Pick up the shoe, and hand it back", s: "Forgive them.", breaks: "vengeance", e: (c, L) => { const t = c.nindo.t; t.done = "forgiven"; c.forgave = c.year; c.health = cl(c.health + 20); c.standing = cl(c.standing + 6); P(L, "You said the name of " + t.who + ". " + F(t) + " remembered it. " + F(t) + " had thought about it every day since. You gave the shoe back and left, and you are not looking for anybody anymore.", "e"); } },
      { t: "Leave, and say nothing", s: "You know where the house is now.", e: (c, L) => { c.nindo.t.next = c.year + rr(3, 6); P(L, "You stood there for a while and went home again without saying anything. You know where the house is.", "n"); } },
    ] },
});
function vowDone(c, s, how) { const v = (c.vows || []).find((x) => !x.done && x.k === s.v && x.to === s.name); if (v) { v.done = how; v.dy = c.year; note(c, how === "kept" ? "kept" : "broke", { who: s.name }); } }

onYear("the ninja way", (c, L) => {
  if (c.watching || c.alive === false) return;
  if (c.nindo && c.nindo.id === "vengeance" && !c.nindo.broken && c.nindo.t && !c.nindo.t.done && c.age >= 16 && c.year >= c.nindo.t.next && !(c.nindo.t.sid && ask("vowReady", c))) queueScene(c, c.nindo.t.seen >= 4 && !c.nindo.t.sid ? "venge:end" : "venge:lead", { n: c.nindo.t.seen });
  /* promises fall due, and somebody asks for one now and then: more often if you are known for keeping them */
  (c.vows || []).filter((v) => !v.done && c.year >= v.due).forEach((v) => { const p = mates(c).find((x) => x.name === v.to); if (!p) { v.done = "void"; return; } queueScene(c, "vow:due", { name: v.to, v: v.k }); });
  if (!c.rogue && c.rank >= 2 && !vowsOf(c).length && mates(c).length && roll(holds(c, "word") ? 12 : 4)) { const p = pick(mates(c)), had = (c.vows || []).map((v) => v.k + v.to), k = pick(Object.keys(VOWS).filter((x) => !had.includes(x + p.name) && !(eraOf(c).hideVillages && x === "quiet"))); if (k) queueScene(c, "vow:ask", { name: p.name, v: k }); }
});
/* the next life swears for itself */
onHeir("the ninja way", (old, nc) => { nc.nindo = null; nc.vows = []; nc.nindoAsk = nc.rank >= 2 ? 1 : null; });
/* on the day of the headband */
export function wayDay(c, L) { if (c.nindo) return; if (c.canonWay && NINDO[c.canonWay]) { takeWay(c, L, c.canonWay); return; } c.nindoAsk = 1; }

