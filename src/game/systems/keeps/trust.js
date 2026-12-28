/* Uchiha: how far the village trusts the clan, and the police cases that move it.
     c.keep.t       0 to 100, the trust       c.keep.case   { y, i } this year's case      c.keep.cases   how many you have settled
     c.keep.meet    the year in which the clan last met       c.keep.eye   how strong your eyes were when the village last looked */
import { P, cl, money, roll, rr } from "../../core/helpers.js";
import { MOVES } from "../../data/jutsu.js";
import { WHO } from "../../data/who.js";
import { note } from "../../core/facts.js";
import { gain } from "../strength.js";
import { ask, provide } from "../registry.js";
import { queueScene } from "../scenes.js";
import { keepIs, keepMove, keeper, begin, clanScenes } from "../keep.js";

export const trustWord = (t) => (t >= 80 ? "The village would follow an Uchiha" : t >= 60 ? "The village trusts the clan" : t >= 40 ? "The village needs the clan, and has it watched" : t >= 20 ? "The village is afraid of the clan, and has it watched" : "The village expects the clan to revolt");
/* [what it is about, what is fair, what happened, what helps the clan, what happened] */
const CASES = [
  ["A tea merchant says that an officer of the police, an Uchiha, broke his window and his arm.", "Charge the officer", "The officer lost his badge, and the merchant was paid for the window and the arm. People in the market have begun to greet the police again.", "Say that the merchant fell", "Your report says that the merchant fell. Everybody in the street had seen what happened."],
  ["A boy of eleven has been stealing food from the market. He has no parents, and he runs very fast.", "Find him a place to live", "The boy lives with a baker now, and gets up at four without being told to. The market has not lost anything since.", "Make him work for the clan", "The boy runs errands for the clan now, and hears a great deal. Nobody else had asked for him."],
  ["A house has burned down. The neighbors say that a child from your clan was playing with fire.", "Say that it is true, and pay", "You paid for a new house out of the clan's money. The neighbors had not expected you to admit it.", "Blame the lamp", "Your report says that it was a lamp. The neighbors are building again, further away from the clan."],
  ["Somebody has been taking scrolls from the archive. The trail ends at the gate of the Hyuga.", "Tell the Hyuga first", "You told the head of the Hyuga before you told the council. They found the thief themselves, and the clan owes yours a favor.", "Tell the council", "You told the council, and the Hyuga had to open every room. They will not forget who sent the guards."],
  ["Two Genin beat up a third in the street, and one of the two is your cousin.", "Punish both of them the same way", "Both of them cleaned the river bank for a month. Your cousin does not speak to you, and the other boy's father came to thank you.", "Let your cousin go home", "Your cousin was home by the evening and the other boy was not. His father has told everybody."],
  ["A man was found dead in the river with an empty purse. The last people who saw him were playing cards in a house that belongs to your clan.", "Search the house", "You found the purse under the floor. The clan has closed the house, and the family of the dead man got the money back.", "Write that he drowned", "Your report says that he drowned. The house is still open, and it brings the clan a lot of money."],
  ["Somebody has painted the clan's fan on a wall and crossed it out.", "Find out why", "It was a girl whose brother had died on a mission that an Uchiha led. You told her what had happened on that mission, because nobody else had.", "Find out who, and frighten them", "You found out who it was. The wall is white again, and there are three more in the next street."],
  ["A foreign merchant has been stopped at the gate with a list of everybody in the village who has a bloodline.", "Hand him to the ANBU with the list", "The ANBU found four others with the same list. The council has thanked the clan in writing.", "Keep a copy of the list first", "The clan has a copy of the list now. The ANBU could see that somebody had opened it."],
  ["The council wants the police to watch a teacher who has said aloud that the war was wrong.", "Refuse", "You told the council that it is not a crime to have an opinion. It has been in every teahouse, and the police are liked for it.", "Watch him", "You watched him for three months. He grows beans. The council now thinks that the police will do whatever it asks."],
  ["A drunk Jonin has told a whole inn that the Nine-Tails was sent by the Uchiha.", "Bring him home, and talk to him in the morning", "In the morning he apologized to you in front of the inn. It did more good than an arrest.", "Arrest him", "You arrested him for it. By the evening the whole village had heard what he had said."],
];
const dad = (c) => (c.parents && c.parents.f && c.parents.f.alive !== false ? "Your father" : "Your uncle");
const caseOf = (c) => CASES[(c.keep.case || {}).i || 0], meets = (c) => c.year - c.keep.meet >= 5;
const move = (c, n) => { if (!c.keep || c.keep.t === undefined) return; c.keep.t = cl(Math.round(c.keep.t + n)); };
const eyeOf = (c) => (c.eye && c.eye.t === "Sharingan" ? (c.eye.lv || 0) + (c.eye.mangekyo ? 3 : 0) : 0);

keeper("trust", {
  from: 7, scene: "keep:fireball",
  n: "The village's trust", one: "The Uchiha run the village police. Every year you settle one case, fairly or in favor of the clan. If the village stops trusting the Uchiha, it will one day turn on them.",
  need: (c) => (meets(c) ? "The clan is meeting this year. Decide what you say there." : "Settle this year's police case."),
  make: (c) => ({ t: 50, case: { y: c.year, i: 0 }, cases: 0, meet: c.year, eye: eyeOf(c) }),
  late(c, L) { P(L, "The Uchiha run the police of the village, and you are old enough to settle cases for them. How far the village trusts the clan is on the clan page.", "e"); },
  level: (c) => c.keep.t / 20,
  show: (c) => [["The village's trust in the clan", "bar:" + c.keep.t, trustWord(c.keep.t)], ["Police cases settled", c.keep.cases || 0], ["The next clan meeting", (meets(c) ? "This year" : 5 - (c.year - c.keep.meet) === 1 ? "Next year" : "In " + (5 - (c.year - c.keep.meet)) + " years") + ". You have to take a side there"]],
  acts(c) {
    const young = c.age < 12 ? "From twelve years old" : c.rogue ? "You have left the village" : null;
    if (meets(c)) return [{ id: "meet", n: "The clan meets in the shrine", d: "It takes the place of this year's case. Your family will remember which side you took.", main: true, no: young, pick: [{ k: "village", n: "Speak for the village", d: "The village trusts you more, and the clan less" }, { k: "clan", n: "Speak for the clan", d: "The clan thinks more of you, and the village hears about it" }, { k: "quiet", n: "Say nothing", d: "Nobody is angry, and everybody noticed" }], go(c2, L, x) {
      c2.keep.meet = c2.year; if (x === "village") { move(c2, 12); c2.clanStanding = cl((c2.clanStanding || 0) - 8); P(L, "At the clan's meeting you said that the clan has more to lose than anybody else if it turns against the village. It was very quiet afterward, and two of your uncles left without a word.", "g"); }
      if (x === "clan") { move(c2, -12); c2.clanStanding = cl((c2.clanStanding || 0) + 12); gain(c2, L, "name", 3); P(L, "At the clan's meeting you said that the village has taken the clan's help for sixty years and has never given it a seat. They cheered. Somebody told the Kage's office about it the same night.", "n"); }
      if (x === "quiet") P(L, "The clan argued for four hours about the village, and you did not say anything. On the way home your mother asked you what you think, and you did not tell her either.", "n"); } }];
    const K = caseOf(c); return [
      { id: "case", n: "This year's case", d: K[0], cost: "duty", main: true, no: young, pick: [{ k: "fair", n: K[1], d: "Fair. Trust +9, and your standing +3" }, { k: "clan", n: K[3], d: "In favor of the clan. Trust −9, standing in the clan +6, and " + money(25000) }], go(c2, L, x) { const q = caseOf(c2); c2.keep.cases = (c2.keep.cases || 0) + 1; if (x === "fair") { move(c2, 9); c2.standing = cl(c2.standing + 3); P(L, q[0] + " " + q[2], "g"); if (/gate of the Hyuga/.test(q[0])) ask("clanHears", c2, "Hyuga", "You came to us before you went to the council", 9); } else { move(c2, -9); c2.clanStanding = cl((c2.clanStanding || 0) + 6); c2.ryo += 25000; gain(c2, L, "wealth", 2); gain(c2, L, "name", 1); P(L, q[0] + " " + q[4], "n"); if (/gate of the Hyuga/.test(q[0])) ask("clanHears", c2, "Hyuga", "You let the guards into every room of our house", -9); } } },
      { id: "release", n: "Release a prisoner", d: "Once in three years. You get something for it, and the village may trust the clan less.", no: young || (c.keep.out && c.year - c.keep.out < 3 ? "Again in " + (3 - (c.year - c.keep.out)) + " years" : null), pick: [{ k: "smuggler", n: "A smuggler with rich friends", d: money(60000) + ", and 6 trust less" }, { k: "drunk", n: "A drunk who hit the wrong person", d: "His street is grateful: standing goes up" }, { k: "spy", n: "A frightened spy who would rather work for you", d: "You learn who is watching your clan: 4 trust less" }], go(c2, L, x) { c2.keep.out = c2.year; if (x === "smuggler") { move(c2, -6); c2.ryo += 60000; P(L, "You let a smuggler out of the cells before his trial. His friends sent " + money(60000) + ", and a clerk noticed that his page is missing.", "n"); } if (x === "drunk") { c2.standing = cl(c2.standing + 4); move(c2, 1); P(L, "You let a drunk go home who had hit a Jonin's brother. His whole street came to thank you, and he has not touched a cup since.", "g"); } if (x === "spy") { move(c2, -4); c2.spied = c2.year; if (c2.watch) c2.watch.n = cl((c2.watch.n || 0) - 8); P(L, "You let a spy go, and she works for you now. She has told you who has been asking about your clan's eyes.", "g"); } } },
    ];
  },
  moves(c, bt) { if (!c.eye || c.eye.t !== "Sharingan" || !bt) return []; const foes = bt.mode === "grid" ? (bt.units || []).filter((u) => u.team === "e") : [bt.e]; const m = foes.map((u) => u && MOVES[u.last]).filter((q) => q && q.pow && ["nin", "tai", "gen"].includes(q.kind) && !(WHO[q.name] || {}).only && (q.tier || 2) < 6)[0]; return m ? [{ name: "Copied Technique", kind: m.kind, nature: m.nature, pow: Math.round(m.pow * 0.95), cost: Math.round((m.cost || 12) * 0.8), roles: m.roles, aim: m.aim, copy: m.name }] : []; },
  year(c, L) {
    const k = c.keep; k.case = { y: c.year, i: (((k.case || {}).i || 0) + rr(1, CASES.length - 1)) % CASES.length }; if (!c.rogue && c.rank >= 6) move(c, 2); else if ((c.infamy || 0) > 35) move(c, -3); else if (k.t > 55 && roll(40)) move(c, -1); else if (k.t < 45 && roll(30)) move(c, 1);
    const e = eyeOf(c); if (e > (k.eye || 0) && !c.rogue && c.age >= 9) { k.eye = e; queueScene(c, "keep:eyes", { lv: e }); }
    if (k.t < 20 && !k.low) { k.low = c.year; P(L, "The Kage's office has begun to send people who are not from the clan into the police station. They say that they are there to learn. The village trusts the Uchiha less than it has for a generation.", "b"); } if (k.t >= 30) k.low = null;
  },
  heir: (old, nc) => ({ t: Math.round(50 + (old.keep.t - 50) * 0.8), case: { y: nc.year, i: rr(0, CASES.length - 1) }, cases: 0, meet: nc.year - rr(0, 3), eye: 0, low: null, out: null }),
});
provide("uchihaTrust", (c) => (keepIs(c, "trust") ? c.keep.t : null)); provide("moveTrust", (c, n) => { if (keepIs(c, "trust")) move(c, n); });
keepMove("Copied Technique", { kind: "nin", pow: 40, cost: 18 }, "Your eyes saw how they did it. You do the same thing back to them.", { once: 2 });

clanScenes("trust", {
  "keep:fireball": { who: false, head: "AT THE LAKE", t: "You show the clan the Great Fireball", d: (c) => "In your family nobody counts as grown until they can breathe a great ball of fire over the lake. " + dad(c) + " has practiced it with you for a week. Today half of the clan has come to watch.",
    a: (c) => [
      { t: "Breathe in as deep as you can", s: Math.round(cl(35 + (c.stats.cha || 0), 25, 90)) + "% that it works the first time", e: (c2, L) => { const ok = roll(Math.round(cl(35 + (c2.stats.cha || 0), 25, 90))); begin(c2, L, { t: 50 }); if (ok) { if (!c2.jutsu.includes("Fire Style: Fireball Jutsu")) c2.jutsu.push("Fire Style: Fireball Jutsu"); c2.clanStanding = cl((c2.clanStanding || 0) + 8); P(L, "The fire went halfway across the lake. " + dad(c2) + " put a hand on your back and said that you are one of them now. You can use the Fireball Jutsu now.", "e"); } else { c2.stats.cha = cl(c2.stats.cha + 2); P(L, "A small flame came out, and somebody laughed. " + dad(c2) + " sent everybody home and practiced with you until it was dark. It will work next time.", "n"); } } },
      { t: "Say that you are not ready", s: "Control goes up a little. The clan will wait.", e: (c2, L) => { begin(c2, L, { t: 52 }); c2.stats.con = cl(c2.stats.con + 3); P(L, "You told the clan that you are not ready yet. " + dad(c2) + " was angry until your grandmother said that it is the first sensible thing anybody has said at that lake.", "n"); } },
    ] },
  "keep:eyes": { who: false, head: "YOUR EYES", t: "The village wants to know what has changed", d: (c, s) => "Your Sharingan has become stronger" + (s.lv >= 4 ? ", and everybody knows what an Uchiha has to lose for that." : ".") + " Somebody from the Kage's office has come to ask what it can do now, and to write it down.",
    a: [
      { t: "Tell them everything", s: "The village trusts the clan more. The clan will be angry with you.", e: (c, L) => { move(c, 8); c.clanStanding = cl((c.clanStanding || 0) - 6); P(L, "You told the Kage's office exactly what your eyes can do. They thanked you. The elders of the clan have heard about it, and say that it was not yours to tell.", "g"); } },
      { t: "Tell them half of it", s: "55% that they notice.", e: (c, L) => { if (roll(55)) { move(c, -7); P(L, "You told the Kage's office only half of what your eyes can do. They had already heard the other half from somebody else, and wrote down that you had left it out.", "b"); } else { move(c, 2); P(L, "You told the Kage's office only half of what your eyes can do, and they believed that it was everything.", "g"); } } },
      { t: "Say that it is the clan's business", s: "The clan thinks more of you, and the village trusts you less.", e: (c, L) => { move(c, -9); c.clanStanding = cl((c.clanStanding || 0) + 8); note(c, "refused", { what: "to tell the village about your eyes" }); P(L, "You told the Kage's office that your eyes are the clan's business. They wrote that down as well.", "n"); } },
    ] },
});
