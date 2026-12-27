/* The Chunin Exams: a paper, five days in a forest, and a ring.
   The whole thing lives in c.chunin, so it survives closing the tab. The judges mark all
   three parts, which means you can lose in the ring and still be promoted, or win it and not. */
import { P, cl, pick, randName, roll, rr, power } from "../core/helpers.js";
import { mostAt } from "../core/grown.js";
import { newsItem } from "../data/shinobi.js";
import { VILLAGES } from "../data/villages.js";
import { chron } from "../world/chronicle.js";
import { addTitle, villageExists } from "../world/kagelines.js";
import { remember } from "../world/memory.js";
import { vName2, there } from "../world/incidents.js";
import { F, bond } from "./arcs.js";
import { odds, oddsWord, tryOdds } from "./scenes.js";
import { lucky } from "../core/luck.js";

export const PASS_MARK = 46;
const say = (E, txt, k) => { E.last = E.last || []; E.last.push({ txt, k: k || "n" }); };
const o2 = (c, stat, dc, x) => odds(c, stat, dc, x);
const chance = (c, stat, dc, x) => oddsWord(o2(c, stat, dc, x));
const hit = (c, stat, dc, x) => tryOdds(o2(c, stat, dc, x));

export function beginChunin(c) {
  const open = VILLAGES.filter((v) => there(c, v.id));
  const host = roll(45) ? c.village : pick(open).id;
  const mates = (c.team || []).filter((t) => t.alive).slice(0, 2).map((t) => ({ name: t.name, ours: true }));
  while (mates.length < 2) mates.push({ name: randName(roll(50) ? "m" : "f"), ours: true, lent: true });
  c.chunin = { stage: "brief", host, mates, score: 0, wins: 0, caught: 0, q: 0, qs: shuffle(PAPER.map((_, i) => i)).slice(0, 3), day: 1, near: 0, got: false, cond: 100, seen: [], own: roll(50) ? "Heaven" : "Earth", y: c.year };
}
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- the paper ---------- */
export const PAPER = [
  { t: "A cipher", d: "A page of a cipher that nobody your age has been taught. The examiner has given everybody an hour, and has sharpened every pencil himself, and is smiling." },
  { t: "The arc of a kunai", d: "How far does a kunai travel from a tree of this height, in this wind, thrown by somebody who is frightened? The question really does say frightened." },
  { t: "The supply line", d: "Three hundred shinobi, eleven days, one road. Who do you stop feeding first, and what do you tell them?" },
  { t: "The informant", d: "Everything he has told you so far has been true. Explain how you know that he is lying." },
  { t: "The empty question", d: "The seventh question is blank. There is a space for an answer." },
];
export const PAPER_ACTS = [
  { t: "Answer it", s: (c) => chance(c, "int", 34, 6), go: (c, E) => { const w = hit(c, "int", 34, 6); E.score += w ? 8 : 2; say(E, w ? "You answered it properly. A chunin behind you made a small noise and wrote something down." : "You wrote something. It had a great many words in it.", w ? "g" : "n"); } },
  { t: "Get it off somebody without being seen", s: (c) => chance(c, c.stats.gen > c.stats.spd ? "gen" : "spd", 30, c.eye ? 18 : 2), go: (c, E) => { const w = hit(c, c.stats.gen > c.stats.spd ? "gen" : "spd", 30, c.eye ? 18 : 2); if (w) { E.score += 9; say(E, pick(["You read it off the ceiling, in the reflection from somebody's forehead protector.", "The boy in front of you knows everything, and moves his whole arm when he writes.", "You dropped a pencil. You came back up with four answers."]), "g"); } else { E.caught += 1; say(E, "A kunai landed in your desk, between two of your fingers. That is one mark. They take three.", "b"); } } },
  { t: "Make sure your squad has it", s: "They fail together, so you pass together.", go: (c, E) => { const w = hit(c, "con", 28, 10); E.score += w ? 6 : 1; E.kind = (E.kind || 0) + 1; E.mates.forEach((m) => { const p = (c.team || []).find((t) => t.name === m.name); if (p) bond(p, 4); }); if (!w) E.caught += 1; say(E, w ? "You tapped it out on the leg of the desk. Two rows back, " + F(E.mates[0]) + " stopped chewing " + "a sleeve." : "You tapped it out on the leg of the desk. So, it turned out, was everybody else. That is one mark.", w ? "g" : "b"); } },
];
export function paperAct(c, i) {
  const E = c.chunin; E.last = []; PAPER_ACTS[i].go(c, E); E.q += 1;
  if (E.caught >= 3) { out(E, "They read out your number. It took you a moment to realise that it was yours. The other two stood up with you, because those are the rules."); return; }
  if (E.q >= 3) E.stage = "tenth";
}
export function tenth(c, stay) {
  const E = c.chunin; E.last = [];
  if (!stay) { out(E, "You put your hand up. “Next year,” the examiner said, quite kindly. Behind you, " + F(E.mates[0]) + " and " + F(E.mates[1]) + " were already getting to their feet."); return; }
  E.score += 8; E.stage = "forest"; say(E, "Nobody else moved. “Then you all pass,” the examiner said. “That was the question.” Somebody at the back burst into tears.", "e");
}

/* ---------- the forest ---------- */
/* each day is one of these. near: closer to the tower. a fight is a real fight */
export const FOREST = {
  stream: { t: "A team at the water", d: (c, E) => "Three of them, refilling flasks, and arguing. One has a scroll sticking out of a pack. You are carrying " + E.own + ". The scroll in the pack is not " + E.own + ".",
    a: [{ t: "Take it from them", s: "A fight.", fight: { gain: true, line: "They had not finished the argument." } }, { t: "Wait for dark and lift it", s: (c) => chance(c, "spd", 36, 8), go: (c, E) => { const w = hit(c, "spd", 36, 8); if (w) { E.got = true; E.score += 6; say(E, "They were still arguing, in their sleep. You left them the pack.", "e"); } else { hurt(E, 22); say(E, "The one who had not been arguing had not been asleep.", "b"); } } }, { t: "Go round", go: (c, E) => { E.near += 1; say(E, "You went round. You are closer to the tower, and still a scroll short.", "n"); } }] },
  trap: { t: "Wire", d: (c, E) => F(E.mates[0]) + " has stopped with one foot in the air. There is a wire across the path, as fine as hair, and it is not yours.",
    a: [{ t: "Follow it to whoever laid it", s: (c) => chance(c, "int", 36, 8), go: (c, E) => { const w = hit(c, "int", 36, 8); if (w) { E.got = true; E.score += 8; say(E, "It led to a tree, and three people looking the other way. You took their scroll, and used their wire to tie them up.", "e"); } else { hurt(E, 24); say(E, "There were two wires.", "b"); } } }, { t: "Step over it", go: (c, E) => { E.near += 1; say(E, "You all stepped over it, very slowly, holding hands like small children.", "n"); } }, { t: "Re-lay it one pace further on", s: (c) => chance(c, "con", 34, 6), go: (c, E) => { const w = hit(c, "con", 34, 6); E.near += 1; if (w) { E.score += 5; if (roll(50)) { E.got = true; say(E, "It went off at midnight, on the people who were following you. They had dropped a scroll.", "e"); } else say(E, "It went off at midnight. Somebody swore, a long way behind you.", "g"); } else say(E, "You never found out whether it worked.", "n"); } }] },
  child: { t: "Somebody crying", d: () => "She is from another village and she is on her own. Her team has gone on without her, or has not gone on. She has a broken wrist. She says that she does not have a scroll, and says it too quickly.",
    a: [{ t: "Splint the wrist and take her along", go: (c, E) => { E.kind = (E.kind || 0) + 2; E.score += 8; E.near += roll(50) ? 1 : 0; E.cond = Math.max(10, E.cond - 8); if (lucky(c, 45)) { E.got = true; say(E, "On the second night she took the scroll out of her boot and gave it to you, and said that her team would only have lost it.", "e"); } else say(E, "She slowed you down. You all knew that she would. There was a masked man in a tree above you, and he wrote for some time.", "g"); } }, { t: "Take the scroll she says she does not have", go: (c, E) => { const w = roll(70); if (w) E.got = true; E.kind = (E.kind || 0) - 2; E.score -= 4; say(E, w ? "It was in her boot. She did not try to stop you. " + F(E.mates[1]) + " walked in front of you for the rest of the day." : "She had been telling the truth.", "b"); } }, { t: "Leave a flare with her and move on", go: (c, E) => { E.near += 1; E.score += 3; say(E, "You heard it go up an hour later.", "n"); } }] },
  beast: { t: "Something big", d: () => "The trees have been bent outwards. There is a smell, and there is breathing. It is between you and the tower, and it is about the size of the bathhouse.",
    a: [{ t: "Drive it off", s: (c) => chance(c, "nin", 36, 6), go: (c, E) => { const w = hit(c, "nin", 36, 6); E.near += w ? 2 : 0; E.score += w ? 7 : 1; if (!w) hurt(E, 28); say(E, w ? "It had never been set on fire before, or not by anybody so small. It left, and it left a road behind it." : "It was not impressed. You all got up a tree. You were up it for nine hours.", w ? "e" : "b"); } }, { t: "Lead it to somebody else's camp", s: (c) => chance(c, "spd", 38, 6), go: (c, E) => { const w = hit(c, "spd", 38, 6); if (w) { E.near += 1; E.got = E.got || roll(60); E.score += 5; say(E, "It was a very good plan. You could hear how good it was from half a mile away.", "g"); } else { hurt(E, 26); say(E, "It is faster than you are.", "b"); } } }, { t: "Stay downwind and wait", go: (c, E) => { E.cond = Math.min(100, E.cond + 8); say(E, "It slept for most of the day. So, in turns, did you.", "n"); } }] },
  night: { t: "Your turn on watch", d: (c, E) => "It is the coldest part of the night. " + F(E.mates[1]) + " is awake too. “If we do not make it,” " + F(E.mates[1]) + " says, “will you try again next year? With us, I mean.”",
    a: [{ t: "“With you, or not at all.”", go: (c, E) => { E.kind = (E.kind || 0) + 1; E.cond = Math.min(100, E.cond + 18); E.mates.forEach((m) => { const p = (c.team || []).find((t) => t.name === m.name); if (p) { bond(p, 8); remember(c, p.name, "What you said in the forest, on watch", 5); } }); say(E, "Nobody said anything else. It got light. You all walked better the next day.", "e"); } }, { t: "“Go to sleep. We are going to make it.”", go: (c, E) => { E.cond = Math.min(100, E.cond + 12); E.near += 1; say(E, "You started before dawn, and got further than anybody had expected, including you.", "g"); } }] },
  rival: { t: "People you know", d: (c) => (c.rival && c.rival.alive !== false ? c.rival.name + "'s team is" : "A team from your own village is") + " in the clearing, back to back, with twice as many people round them as there should be. They have not seen you. Nobody has.",
    a: [{ t: "Go in", s: "A fight. They would hate to need it.", fight: { gain: true, help: true, line: "You came out of the trees on the wrong side of everybody." } }, { t: "Take the attackers' packs while they are busy", s: (c) => chance(c, "spd", 34, 10), go: (c, E) => { const w = hit(c, "spd", 34, 10); if (w) { E.got = true; E.score += 5; } else hurt(E, 16); say(E, w ? "Four packs, one scroll, and a very good sandwich. Behind you it seemed to be going badly for somebody." : "One of them had stayed with the packs.", w ? "g" : "b"); } }, { t: "Keep walking", go: (c, E) => { E.near += 1; if (c.rival) { bond(c.rival, -12); remember(c, c.rival.name, "You walked past us in the forest", -6); } say(E, "You kept walking. One of them did see you, in the end.", "b"); } }] },
  map: { t: "The old tower road", d: () => "There are paving stones under the moss. They run straight for the tower, and they are completely in the open. It would save you a day.",
    a: [{ t: "Run it", s: (c) => chance(c, "spd", 34, 10), go: (c, E) => { const w = hit(c, "spd", 34, 10); E.near += w ? 2 : 1; if (!w) hurt(E, 20); say(E, w ? "You did not stop until your lungs hurt. Nobody had thought that anybody would be stupid enough." : "Somebody had thought that somebody would be stupid enough.", w ? "g" : "b"); } }, { t: "Use it as bait", s: "A fight, on your ground.", fight: { gain: true, adv: 1, line: "They came down the road, looking at the tower. You were on both sides of it." } }, { t: "Keep to the trees beside it", go: (c, E) => { E.near += 1; E.score += 3; say(E, "It was slow, and you were not seen, and you did not lose the way once.", "n"); } }] },
};
const hurt = (E, n) => { E.cond = Math.max(0, E.cond - n); };
export function forestCard(E) { if (!E.card) { const left = Object.keys(FOREST).filter((k) => !E.seen.includes(k)); E.card = pick(left.length ? left : Object.keys(FOREST)); E.seen.push(E.card); } return FOREST[E.card]; }
export function forestAct(c, i) { const E = c.chunin; E.last = []; FOREST[E.card].a[i].go(c, E); dayEnds(c, E); }
export function forestRest(c) { const E = c.chunin; E.last = []; E.cond = Math.min(100, E.cond + 28); say(E, "You found somewhere dry and spent the day in it. " + F(E.mates[0]) + " can snore standing up.", "n"); dayEnds(c, E); }
function dayEnds(c, E) {
  E.card = null;
  if (E.cond <= 0) { out(E, "You broke the flare open yourself. They came for you in ten minutes. You had thought that you would feel worse, and by the evening you did."); return; }
  if (E.got && E.near >= 3) { E.score += 8 + (5 - E.day) * 4 + Math.round(E.cond / 20); ring(c, E); say(E, "The door of the tower is very ordinary. You all had to push it. You were inside on day " + E.day + ", with both scrolls.", "e"); return; }
  E.day += 1; E.near += 0;
  if (E.day > 5) out(E, E.got ? "You could see the tower when the bell went. You had both scrolls. You could see the tower." : E.near >= 3 ? "You sat with your backs against the tower door, a scroll short, until somebody came to tell you that it was over." : "The bell went on the fifth evening. You had not even been close.");
  else forestCard(E);
}

/* ---------- the ring ---------- */
const STYLES = ["never blinks", "fights left-handed and hopes that you have not noticed", "apologises before every match", "has not lost since the age of nine", "is being watched by somebody important", "keeps humming", "took the forest in two days", "is much more frightened than you are"];
function ring(c, E) {
  E.stage = "ring"; E.round = 0; E.card = null;
  const list = [{ name: c.name, me: true, v: c.village, pw: power(c) }];
  if (c.rival && c.rival.alive !== false && !c.rival.chunin) list.push({ name: c.rival.name, v: c.village, pw: power(c) + rr(-6, 8), rival: true });
  E.mates.forEach((m) => { if (list.length < 4) list.push({ name: m.name, v: c.village, pw: power(c) + rr(-9, 4), mate: true }); });
  const vs = VILLAGES.filter((v) => there(c, v.id) && v.id !== c.village);
  while (list.length < 8) list.push({ name: randName(roll(50) ? "m" : "f"), v: vs.length ? pick(vs).id : c.village, pw: power(c) + rr(-10, 9) });
  list.forEach((x) => { x.st = pick(STYLES); if (!x.me) x.pw = Math.min(x.pw, Math.max(x.rival ? power(c) + 3 : 0, mostAt(Math.max(14, c.age || 0)))); });
  E.alive = shuffle(list); E.line = [];
}
export const opponent = (E) => { const i = E.alive.findIndex((x) => x.me); return i < 0 ? null : E.alive[i % 2 ? i - 1 : i + 1]; };
export const ROUND = ["Quarter-final", "Semi-final", "Final"];
export const chuninFight = (c) => {
  const E = c.chunin;
  if (E.stage === "forest") { const a = FOREST[E.card].a.find((x) => x.fight); return { key: "genin", adv: E.cond < 40 ? -1 : a.fight.adv || 0, line: a.fight.line, who: null, title: "Genin, " + vName2(pick(VILLAGES.filter((v) => there(c, v.id))).id) }; }
  const o = opponent(E); return { key: E.round === 2 ? "chunin" : "genin", adv: E.round === 0 ? 1 : E.round === 1 ? 0 : 1, line: "The proctor drops a hand. " + o.name + " " + o.st + ".", who: o.name, title: "Genin, " + vName2(o.v) };
};
/* called when a fight that belongs to the exam is over */
export function chuninFought(c, win) {
  const E = c.chunin; if (!E) return; E.last = [];
  if (E.stage === "forest") {
    const f = FOREST[E.card].a.find((x) => x.fight).fight;
    if (win) { E.score += 8; if (f.gain) E.got = true; E.near += 1; if (f.help) { E.kind = (E.kind || 0) + 2; if (c.rival) { bond(c.rival, 16); remember(c, c.rival.name, "You came out of the trees for us", 8); } } say(E, f.help ? "It was over quickly. Nobody thanked you. One of them threw you a scroll without looking at you, which was the same thing." : "It was over quickly, and there was a scroll.", "e"); }
    else { hurt(E, 38); say(E, "You lost. They took what they wanted, and it was not very much, and they left you there.", "b"); }
    dayEnds(c, E); return;
  }
  const o = opponent(E);
  if (win) { E.wins += 1; E.score += 16; E.beat = o.name; E.stage = "mercy"; say(E, o.name + " is down, and is not getting up. The proctor has not said that it is over.", "g"); }
  else { say(E, o.name + " offered you a hand up. You took it.", "n"); E.score += 4; E.lost = o.name; if (o.rival) bond(c.rival, 6); settleRing(c, E, false); E.stage = "result"; }
}
export function mercy(c, kind) {
  const E = c.chunin; E.last = []; const o = opponent(E); const p = o.rival ? c.rival : o.mate ? (c.team || []).find((t) => t.name === o.name) : null;
  if (kind) { E.kind = (E.kind || 0) + 1; E.score += 6; if (p) bond(p, 10); say(E, "You stepped back and lowered your hands, and looked at the proctor until he said it. The stands had gone quiet. It was a different kind of quiet.", "e"); }
  else { E.kind = (E.kind || 0) - 2; E.score -= 5; if (p) { bond(p, -25); remember(c, p.name, "You hit me when I was down, in front of everybody", -9); } c.infamy = cl(c.infamy + 3); say(E, "Once more, to be sure. Everybody heard it. The proctor caught your wrist.", "b"); }
  settleRing(c, E, true); E.round += 1; E.stage = E.round >= 3 ? "result" : "ring";
}
/* everybody else's matches, on their own strength */
function settleRing(c, E, iWon) {
  const next = [];
  for (let i = 0; i < E.alive.length; i += 2) {
    const a = E.alive[i], b = E.alive[i + 1]; const mine = a.me || b.me; const me = a.me ? a : b, ot = a.me ? b : a;
    const w = mine ? (iWon ? me : ot) : roll(cl(50 + (a.pw - b.pw) * 2.5, 12, 88)) ? a : b; const l = w === a ? b : a;
    E.line.push({ r: E.round, w: w.name, l: l.name, me: mine }); next.push(w);
  }
  E.alive = next;
  if (!iWon) { let r = E.round + 1; let left = next; while (left.length > 1) { const n2 = []; for (let i = 0; i < left.length; i += 2) { const w = roll(cl(50 + (left[i].pw - left[i + 1].pw) * 2.5, 12, 88)) ? left[i] : left[i + 1]; E.line.push({ r, w: w.name, l: (w === left[i] ? left[i + 1] : left[i]).name }); n2.push(w); } left = n2; r += 1; } E.champ = left[0].name; }
  else if (next.length === 1) E.champ = next[0].name;
}
function out(E, txt) { E.stage = "result"; E.failed = true; say(E, txt, "b"); }

/* the exams of Update 22 have judges instead of a mark: systems/chuninExam.js puts its rule in here */
let judges = null; export const judgedBy = (f) => { judges = f; };
export const verdict = (E) => (E.v === 2 && judges ? judges(E).up : !E.failed && E.score >= PASS_MARK);
export const openRing = (c, E) => ring(c, E);
/* what the rest of the year hears about it. finishExam does the promotion itself */
export function closeChunin(c, L) {
  const E = c.chunin; const pass = verdict(E);
  const won = E.champ === c.name;
  if (won) { addTitle(c, "Winner of the Chunin Exams"); c.standing = cl(c.standing + 10); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " wins the Chunin Exams in " + vName2(E.host) + "." }); newsItem(c, c.name + " of " + vName2(c.village) + " won the Chunin Exams in " + vName2(E.host) + ". The stands were still full an hour later.", "THE VILLAGES", true); }
  else if (E.champ) newsItem(c, E.champ + " won this year's Chunin Exams in " + vName2(E.host) + ".", "THE VILLAGES");
  if (pass && !won && E.lost) P(L, "You lost to " + E.lost + ", but they promoted you anyway, because of how you had fought.", "e");
  if (!pass && E.wins >= 2) P(L, "You won your matches, but they did not promote you. The report says that you make bad decisions.", "b");
  if ((E.kind || 0) >= 4) { addTitle(c, "The One Who Stopped"); c.standing = cl(c.standing + 4); }
  E.mates.concat(c.rival ? [{ name: c.rival.name }] : []).forEach((m) => { const p = (c.team || []).find((t) => t.name === m.name) || (c.rival && c.rival.name === m.name ? c.rival : null); if (p && !p.chunin && !((p.rank || 0) >= 3) && !E.failed && roll(E.champ === p.name ? 90 : 40)) { p.chunin = true; if (p.rank) p.rank = Math.max(3, p.rank); P(L, p.name + " has passed as well, and is a Chunin now.", "g"); } });
  c.chunin = null;
  return pass;
}
