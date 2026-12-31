/* What the people on your squad want, and what it costs them.
   An arc is a story in three scenes, years apart. o.arc = { k, step, next, f }: which story, where
   it has got to, the year the next scene can come, and flags that earlier choices set.
   To add one: put its key and weight in ARC_KINDS, and its scenes in scenes({ ... }) as
   "arc:<key>:<step>". A choice moves it on with go(), or finishes it with end(). */
import { base, likeOf } from "../core/where.js";
import { RITE } from "../data/regions.js";
import { P, cl, freshPick, newName, pick, roll, rr } from "../core/helpers.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED_ID_OF } from "../world/pulse.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { chron, echo, ECHOES, yrsAgo } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { vName2, there } from "../world/incidents.js";
import "../world/kagelines.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { ask, onYear } from "./registry.js";
import { leads } from "../core/leads.js";
import { lucky } from "../core/luck.js";
import { firstName } from "../core/text.js";
import { isWoman } from "../data/looks.js";

export const F = (p) => firstName((p && p.name) || "");
/* parents, husbands and wives of old lives have no gender written down: then the name says it */
export const M = (p) => ((p.gender || p.g) ? (p.gender || p.g) === "f" : isWoman(p.name));
export const they = (p) => (M(p) ? "she" : "he");
export const them = (p) => (M(p) ? "her" : "him");
export const their = (p) => (M(p) ? "her" : "his");
export const bond = (p, n) => { if (p.rel !== undefined) p.rel = cl(p.rel + n); else p.bond = cl((p.bond || 50) + n); };
export const mem = (c, p, t, w, o) => remember(c, p.name, t, w, o);

export const ARC_KINDS = {
  truth: { w: "to know how their father really died", canon: false },
  vest: { w: "a Jonin's vest", canon: false },
  letters: { w: "to be with somebody from another village", canon: false },
  out: { w: "to stop being a Shinobi", canon: false },
  best: { w: "to beat you, once", canon: true },
  debt: { w: "to be out from under their family's debt", canon: false },
};
export const arcWant = (p) => (p && p.arc && !p.arc.done && ARC_KINDS[p.arc.k] ? ARC_KINDS[p.arc.k].w : null);

const go = (c, p, lo, hi, flags) => { p.arc.step += 1; p.arc.next = c.year + rr(lo, hi); Object.assign(p.arc.f, flags || {}); };
const end = (c, p, how) => { p.arc.done = how; p.arc.ended = c.year; p.arcs = (p.arcs || []).concat([{ k: p.arc.k, how, y: c.year }]); };
export const mark = (c, p, txt, big) => chron(c, { cat: "people", line: c.name, big: !!big, txt });

/* somebody who leaves your squad for good is kept, because they can come back */
export function depart(c, p, how, extra) {
  const i = (c.team || []).indexOf(p);
  if (i >= 0) c.team.splice(i, 1);
  Object.assign(p, { left: how, leftY: c.year }, extra || {});
  c.gone = (c.gone || []).filter((x) => x !== p).concat([p]).slice(-12); if (extra && extra.rogue) ask("bookMate", c, p);
}

/* the surgeon is somebody as well. The name is written down with the story, so that it is the same one before the operation and after it */
const cutter = (c, p) => { const f = p.arc.f; if (!f.sn) { f.sn = newName(c, "f"); f.sg = "f"; } if (!(c.met || {})[f.sn]) c.met = { ...(c.met || {}), [f.sn]: { g: f.sg || "f", k: "surgeon", b: c.year - 57, vid: c.village } }; return { n: f.sn, g: f.sg || "f" }; };
const up = (t) => t.charAt(0).toUpperCase() + t.slice(1), self = (p) => (them(p) === "her" ? "herself" : them(p) === "him" ? "himself" : "themselves");
scenes({
  /* ---------- the truth about a father ---------- */
  "arc:truth:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " asks for a favor",
    d: (c, s, p) => F(p) + "'s father died at the border when " + they(p) + " was four. The report about it is one page long, and " + F(p) + " does not believe it. There is a second report in the archive, but it is sealed, and " + they(p) + " can only see it if a Shinobi with a good name signs for it.",
    a: [
      { t: "Sign for it", s: "Your name will be in the archive's book. Standing −4.", e: (c, L, s, p) => { bond(p, 14); c.standing = cl(c.standing - 4); go(c, p, 1, 2, { signed: true }); mem(c, p, "You signed for my father's file", 6); P(L, "You signed, and " + F(p) + " has the report. " + up(they(p)) + " did not want to open it in front of you.", "g"); } },
      { t: "Tell {him} to ask the Kage's office", when: (c) => !leads(c), s: "It will take months.", e: (c, L, s, p) => { bond(p, -5); go(c, p, 2, 3, {}); P(L, F(p) + " asked the Kage's office. After four months the answer came: no, without a reason.", "n"); } },
      { t: "Tell {him} to leave it alone", s: "{He} will think that you know something.", e: (c, L, s, p) => { bond(p, -12); go(c, p, 2, 4, { cold: true }); mem(c, p, "You told me not to ask how my father died", -5); P(L, "“You already know what's in it,” said " + F(p) + ". You had only guessed it, but " + they(p) + " does not believe you, and is angry with you.", "b"); } },
    ],
  },
  "arc:truth:1": {
    head: "WHAT THE FILE SAID", t: (c, s, p) => (p.arc.f.signed ? "The sealed report" : F(p) + " has been caught in the archive"),
    d: (c, s, p) => (p.arc.f.signed ? F(p) + "'s father was not killed by an enemy patrol. He had refused an order, and the village sent somebody to kill him. The name of that person has been cut out of the paper. " + F(p) + " has not slept, and asks you what " + they(p) + " should do now." : "The ANBU found " + F(p) + " in the locked part of the archive at three in the morning. " + F(p) + " has told them nothing. They are asking you whether you knew about it."),
    a: (c, s, p) => (p.arc.f.signed ? [
      { t: "Stand beside {him} and ask the Kage's office", when: (c) => !leads(c), s: "In the daytime, so that everybody can see it. Standing −6.", e: (c2, L, s2, q) => { bond(q, 16); c2.standing = cl(c2.standing - 6); go(c2, q, 2, 3, { open: true }); mem(c2, q, "You stood beside me in front of the Kage's office", 9); P(L, "The two of you asked at the Kage's office, and did not get an answer. But it is on record now that you asked, and that two people know about it.", "g"); } },
      { t: "Open the file", when: leads, s: "The council will not like it. Standing −6.", e: (c2, L, s2, q) => { bond(q, 16); c2.standing = cl(c2.standing - 6); go(c2, q, 2, 3, { open: true }); mem(c2, q, "You opened my father's file, although the council was against it", 9); P(L, "You had the file opened. The council was against it, and your standing has suffered. " + F(q) + " read it in your office, with the door closed, and thanked you.", "g"); } },
      { t: "Burn it with {him}", s: "Nobody will ever find out that {he} has read it.", e: (c2, L, s2, q) => { bond(q, 6); go(c2, q, 3, 5, { burned: true }); P(L, "You burned the report together. " + F(q) + " knows the truth now, and nobody else will find out about it.", "n"); } },
      { t: "Tell the Kage's office what {he} has", when: (c) => !leads(c), s: "Standing +12. {He} will know it was you.", e: (c2, L, s2, q) => { bond(q, -45); c2.standing = cl(c2.standing + 12); go(c2, q, 1, 2, { betrayed: true }); mem(c2, q, "You told the Kage's office about my father's file", -10); P(L, "The ANBU took the report away from " + F(q) + " in front of other people. " + up(they(q)) + " knows that it was you, and hates you for it. Your standing has improved.", "b"); } },
    ] : [
      { t: "“I sent {him}.”", s: "It is a lie, and {he} knows that. Standing −10.", e: (c2, L, s2, q) => { bond(q, 22); c2.standing = cl(c2.standing - 10); go(c2, q, 2, 3, { open: true }); mem(c2, q, "You lied to ANBU for me", 9, 1); P(L, "The ANBU did not believe you, but could not prove that you were lying, and let both of you go. " + F(q) + " will not forget it. Your standing has suffered.", "g"); } },
      { t: "“{He} lost {his} father. Leave it.”", s: (c2) => oddsWord(odds(c2, "int", 45, 10)), e: (c2, L, s2, q) => { const w = tryOdds(odds(c2, "int", 45, 10)); bond(q, w ? 12 : 3); go(c2, q, 2, 4, { burned: w }); P(L, w ? "They accepted that, and did not punish " + F(q) + "." : F(q) + " was confined to quarters for a month. You had tried to help, and " + they(q) + " knew it.", w ? "g" : "n"); } },
      { t: "“I had no idea.”", s: "{He} will hear it.", e: (c2, L, s2, q) => { bond(q, -14); go(c2, q, 1, 3, { cold: true }); P(L, "You said that you had not known anything about it. " + F(q) + " was in the next room, heard you, and is disappointed in you.", "b"); } },
    ]),
  },
  "arc:truth:2": {
    head: "THE GATE", t: (c, s, p) => (p.arc.f.open || p.arc.f.burned ? "A name on the memorial stone" : F(p) + " wants to leave the village"),
    d: (c, s, p) => (p.arc.f.open || p.arc.f.burned ? "The name of " + F(p) + "'s father is on the memorial stone now, with the year he really died. Nobody in the Kage's office has said anything about it. " + F(p) + " asks whether you would come and look at it." : "It is the middle of the night, it is raining, and you are on watch. " + F(p) + " is walking out of the gate with a full pack, because the village killed " + their(p) + " father. " + F(p) + " has seen you, and stops."),
    a: (c, s, p) => (p.arc.f.open || p.arc.f.burned ? [
      { t: "Go with {him}", e: (c2, L, s2, q) => { bond(q, 20); end(c2, q, "peace"); mem(c2, q, "You came to the stone with me", 8); mark(c2, q, q.name + "'s father is on the memorial stone. " + c2.name + " was standing there when " + they(q) + " saw it."); P(L, "You went there together, and stayed until it was dark. " + F(q) + " told you a story about " + their(q) + " father, and is at peace with it now.", "e"); } },
      { t: "Let {him} go alone", e: (c2, L, s2, q) => { bond(q, 6); end(c2, q, "peace"); P(L, F(q) + " went to the stone alone, and has been much calmer since then.", "g"); } },
    ] : [
      { t: "Let {him} go", s: "{He} will be hunted. You would say that you saw nobody.", e: (c2, L, s2, q) => { bond(q, 18); end(c2, q, "left"); mem(c2, q, "You let me walk out of the gate", 9, 1);
        chron(c2, { cat: "outlaws", line: c2.name, big: true, txt: q.name + " leaves " + vName2(c2.village) + " at night and is a missing-nin now. " + c2.name + " was on watch, and let " + them(q) + " go." }); const root = c2.chronNo;
        depart(c2, q, "missing-nin", { rogue: true }); echo(c2, "oldSquad", rr(6, 11), { who: q.name, root, good: true });
        newsItem(c2, q.name + " of " + vName2(c2.village) + " has been marked a missing-nin.", "BINGO BOOK"); P(L, F(q) + " has left the village, and is a missing-nin now. In the morning you reported that nothing had happened.", "e"); } },
      { t: "Talk to {him}", s: (c2, s2, q) => oddsWord(odds(c2, "int", 55, (q.rel || 40) * 0.5 - 12)), e: (c2, L, s2, q) => { const w = tryOdds(odds(c2, "int", 55, (q.rel || 40) * 0.5 - 12));
        if (w) { bond(q, 14); end(c2, q, "stayed"); mem(c2, q, "You talked me back through the gate", 7); P(L, F(q) + " listened to you, and came back inside. Nobody else knows about it.", "g"); }
        else { end(c2, q, "left"); const root = chron(c2, { cat: "outlaws", line: c2.name, txt: q.name + " leaves " + vName2(c2.village) + " and is a missing-nin now. " + c2.name + " tried to talk " + them(q) + " out of it." }); depart(c2, q, "missing-nin", { rogue: true }); echo(c2, "oldSquad", rr(6, 11), { who: q.name, root, good: (q.rel || 0) >= 40 }); P(L, F(q) + " listened to you, thanked you, and left the village all the same. " + up(they(q)) + " is a missing-nin now.", "b"); } } },
      { t: "Stop {him}", s: "A fight. {He} will not forgive you. Standing +10.", e: (c2, L, s2, q) => { c2.health = cl(c2.health - rr(8, 18)); c2.standing = cl(c2.standing + 10); end(c2, q, "taken"); mem(c2, q, "You put me in a cell", -10); mark(c2, q, c2.name + " arrests " + q.name + ", who wanted to leave the village at night."); depart(c2, q, "in a cell", {}); P(L, "You won, and " + F(q) + " is in a cell under the Kage's office. " + up(they(q)) + " will not forgive you. Your standing has improved.", "b"); } },
    ]),
  },

  /* ---------- the vest ---------- */
  "arc:vest:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " wants to be a Jonin",
    d: (c, s, p) => F(p) + " tells you on the way back from a mission. " + F(p) + " was nominated once before and turned down, and had not told anybody. Now " + they(p) + " asks whether you would train with " + them(p) + " every morning before sunrise, until it works.",
    a: [
      { t: "Train with {him} every morning", s: "Both of you become better. Health −3.", e: (c, L, s, p) => { bond(p, 14); c.stats.tai = cl(c.stats.tai + 3); c.stats.spd = cl(c.stats.spd + 2); c.health = cl(c.health - 3); go(c, p, 1, 2, { trained: true }); mem(c, p, "You got up in the dark for me, every day", 6); P(L, "You trained together every morning for five months, and you both became better.", "g"); } },
      { t: "Come whenever you can", e: (c, L, s, p) => { bond(p, 4); go(c, p, 2, 3, {}); P(L, "You came about one morning in four, and " + F(p) + " was there every time. " + up(they(p)) + " has become a little better.", "n"); } },
      { t: "Tell {him} {he} is not ready", s: "It would hurt {him}, and it may help.", e: (c, L, s, p) => { bond(p, -9); p.arc.f.told = true; go(c, p, 1, 3, { told: true }); P(L, F(p) + " was hurt, but asked you what is missing, and is working on exactly that now.", "n"); } },
    ],
  },
  "arc:vest:1": {
    head: "THE NOMINATION", t: (c, s, p) => "The council asks you about " + F(p),
    d: (c, s, p) => F(p) + " has been nominated again. On a mission last winter a client was killed, and " + F(p) + " wrote in the report that it had been " + their(p) + " own mistake. You were there. The council wants to know from you whether that is true.",
    a: [
      { t: "“It was {his} mistake, and {he} said so.”", s: "It is the truth.", e: (c, L, s, p) => { const w = roll(p.arc.f.trained ? 82 : p.arc.f.told ? 74 : 55); bond(p, w ? 10 : 4); go(c, p, 1, 2, { pass: w }); mem(c, p, "You told the council the truth about me", 5); P(L, w ? "Your honesty convinced the council, and they will support the promotion." : "The council thanked you for your honesty, but it did not help.", w ? "g" : "n"); } },
      { t: "“It wasn't. {He} was covering for somebody.”", s: "It is a lie, and it would probably work.", e: (c, L, s, p) => { const w = roll(78); bond(p, w ? 2 : -8); c.standing = cl(c.standing - (w ? 0 : 8)); go(c, p, 1, 2, { pass: w, lied: true }); P(L, w ? "They believed you, and will support the promotion. " + F(p) + " does not know yet that you lied for " + them(p) + "." : "The council had already questioned the other man, and knew that you were lying. Your standing has suffered, and they will not support the promotion.", w ? "n" : "b"); } },
      { t: "“Ask somebody else.”", e: (c, L, s, p) => { bond(p, -10); go(c, p, 1, 2, { pass: lucky(c, 35) }); P(L, "You refused to give an opinion, and the council will decide without you.", "b"); } },
    ],
  },
  "arc:vest:2": {
    head: "THE VEST", t: (c, s, p) => (p.arc.f.pass ? F(p) + " is a Jonin" : F(p) + " has not been promoted"),
    d: (c, s, p) => (p.arc.f.pass ? F(p) + " is standing at your door in the new vest." + (p.arc.f.lied ? " " + F(p) + " has read what you told the council. “You said that it wasn't my fault,” " + they(p) + " says." : " " + F(p) + " wanted you to be the first one to see it.") : "The names of the new Jonin were read out today, and " + F(p) + "'s was not one of them. " + F(p) + " is sitting on the steps of the Kage's office."),
    a: (c, s, p) => (p.arc.f.pass ? [
      { t: p.arc.f.lied ? "“I'd do it again.”" : "“It's about time.”", e: (c2, L, s2, q) => { bond(q, q.arc.f.lied ? -6 : 14); q.jonin = true; end(c2, q, "jonin"); mark(c2, q, q.name + " makes Jonin. " + c2.name + " spoke for " + them(q) + "."); newsItem(c2, q.name + " of " + vName2(c2.village) + " has been raised to Jonin.", "THE VILLAGES"); P(L, q.arc.f.lied ? F(q) + " is a Jonin now, but would rather have been promoted without a lie, and does not thank you for it." : F(q) + " is a Jonin now, and very happy. " + up(they(q)) + " knows that you spoke for " + them(q) + ".", q.arc.f.lied ? "n" : "e"); } },
      { t: "Take {him} out for noodles", s: "¥2,000", e: (c2, L, s2, q) => { bond(q, 16); c2.ryo = Math.max(0, c2.ryo - 2000); q.jonin = true; end(c2, q, "jonin"); mark(c2, q, q.name + " makes Jonin. " + c2.name + " spoke for " + them(q) + "."); P(L, F(q) + " is a Jonin now, and the two of you went out for noodles to celebrate it.", "e"); } },
    ] : [
      { t: "Sit down next to {him}", e: (c2, L, s2, q) => { bond(q, 16); q.teacher = true; end(c2, q, "teacher"); mem(c2, q, "You sat on the steps with me", 7); mark(c2, q, q.name + " takes a class at the Academy instead of a Jonin's vest, and turns out to be better at it than anybody."); P(L, "You sat with " + them(q) + " until it was dark. " + F(q) + " has given up on the promotion, and has been teaching at the Academy since the spring. " + up(they(q)) + " is very good at it, and happier than before.", "e"); } },
      { t: "“There's always next year.”", e: (c2, L, s2, q) => { bond(q, 2); if (roll(45)) { q.jonin = true; end(c2, q, "jonin"); P(L, F(q) + " tried it again, and was promoted to Jonin on the third attempt.", "g"); } else { end(c2, q, "chunin"); P(L, F(q) + " tried it twice more and was never promoted. " + up(they(q)) + " has stopped applying.", "n"); } } },
    ]),
  },

  /* ---------- letters over a border ---------- */
  "arc:letters:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " is in love with somebody from " + vName2(p.arc.f.vid),
    d: (c, s, p) => { const v = p.arc.f.vid; return "You were looking for a bandage in " + F(p) + "'s pack, and found eleven love letters from " + vName2(v) + ". “It's been two years,” " + they(p) + " says. Nobody knows about it, because the Kage's office would call it treason. " + (leads(c) ? "You are going to " : "You are being sent to ") + vName2(v) + " next month, and " + F(p) + " asks whether you would take a letter along."; },
    a: [
      { t: "Take the letter", s: "If somebody finds it, you are both in trouble.", e: (c, L, s, p) => { bond(p, 14); p.arc.f.met = true; go(c, p, 1, 3, { carried: true }); mem(c, p, "You carried my letter over the border", 7); P(L, "You gave the letter to somebody at a tea stall in " + vName2(p.arc.f.vid) + ", and brought an answer back. Nobody noticed it, and " + F(p) + " will not forget that you did it.", "g"); } },
      { t: "Put them back and say nothing", e: (c, L, s, p) => { bond(p, 5); go(c, p, 2, 3, {}); P(L, "You put the letters back. " + F(p) + " noticed that somebody had touched them, knows that it was you, and is glad that you have told nobody.", "n"); } },
      { t: "Tell {him} to stop", s: "{He} could go to prison for it.", e: (c, L, s, p) => { bond(p, -10); go(c, p, 1, 3, { warned: true }); P(L, "“I know that it's dangerous,” said " + F(p) + ". " + up(they(p)) + " has not stopped, and hides the letters from you now.", "b"); } },
    ],
  },
  "arc:letters:1": {
    head: "AN INSPECTION", t: "Somebody has opened a letter",
    d: (c, s, p) => "A clerk has opened one of " + F(p) + "'s letters from " + vName2(p.arc.f.vid) + ". There is nothing secret in it, only the weather and a joke about a goat. " + F(p) + " has to explain it at a hearing on Thursday, and you are allowed to speak there.",
    a: [
      { t: "Read the whole letter aloud", s: (c) => oddsWord(odds(c, "int", 40, 15)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "int", 40, 15)); bond(p, w ? 16 : 8); go(c, p, 1, 3, { clear: w }); P(L, w ? "You read the whole letter aloud. It was so harmless that the examiners started to laugh, and they closed the case." : "You read the whole letter aloud, and it did not help. " + F(p) + " lost a year of seniority, and the letters were taken away.", w ? "g" : "b"); } },
      { t: "Say that {he} was sending false information", s: "They will only believe it if your standing is good.", e: (c, L, s, p) => { const w = c.standing >= 55; bond(p, 10); c.standing = cl(c.standing - 7); go(c, p, 1, 3, { clear: w }); P(L, w ? "They believed you, and closed the case. There is a file now which says that you have an agent in " + vName2(p.arc.f.vid) + "." : "They did not believe you, and your standing has suffered. The case is still open.", w ? "g" : "b"); } },
      { t: "Stay out of it", e: (c, L, s, p) => { bond(p, -16); go(c, p, 1, 2, { clear: lucky(c, 35) }); mem(c, p, "You did not speak at my hearing", -5); P(L, "You did not come to the hearing, although you had been invited to speak. Everybody noticed it.", "b"); } },
    ],
  },
  "arc:letters:2": {
    head: "HOW IT ENDS", t: (c, s, p) => (p.arc.f.clear ? F(p) + " is getting married" : F(p) + " has to choose"),
    d: (c, s, p) => (p.arc.f.clear ? "The two villages have allowed it. The wedding is " + (RITE[likeOf(c, base(c))] || RITE.konoha)[0] + ". Half of the guests are from " + vName2(p.arc.f.vid) + ", and everybody has left their weapons at home, or says so. " + F(p) + " would like you to stand next to " + them(p) + " at the wedding." : F(p) + " could live in " + vName2(p.arc.f.vid) + ", with the one who wrote the letters. If " + they(p) + " goes, " + they(p) + " cannot come back. " + F(p) + " asks you what you would do."),
    a: (c, s, p) => (p.arc.f.clear ? [
      { t: "Stand next to {him}", e: (c2, L, s2, q) => { bond(q, 18); c2.health = cl(c2.health + 5); end(c2, q, "wed"); mark(c2, q, q.name + " marries somebody from " + vName2(q.arc.f.vid) + ". " + c2.name + " is the witness."); newsItem(c2, "A wedding between " + vName2(c2.village) + " and " + vName2(q.arc.f.vid) + " passed off without incident. There was a goat.", "THE VILLAGES"); P(L, "You stood next to " + F(q) + " and gave a speech, and it went well. " + up(they(q)) + " is married now, and very happy.", "e"); } },
      { t: "Stay at the back", e: (c2, L, s2, q) => { bond(q, 4); end(c2, q, "wed"); P(L, F(q) + " is married now. " + up(they(q)) + " had hoped that you would stand next to " + them(q) + ", and brought you a plate of food.", "g"); } },
    ] : [
      { t: "“Go.”", e: (c2, L, s2, q) => { bond(q, 14); end(c2, q, "away"); mem(c2, q, "You told me to go and live abroad with the one I love", 8); const root = chron(c2, { cat: "people", line: c2.name, txt: q.name + " leaves " + vName2(c2.village) + " to live in " + vName2(q.arc.f.vid) + " with somebody " + they(q) + " loves." }); depart(c2, q, "living in " + vName2(q.arc.f.vid), { vid: q.arc.f.vid }); echo(c2, "oldSquad", rr(8, 14), { who: q.name, root, good: true, home: q.arc.f.vid }); P(L, F(q) + " lives in " + vName2(q.arc.f.vid) + " now, with somebody " + they(q) + " loves. You went with " + them(q) + " as far as the border, and said goodbye there.", "e"); } },
      { t: "“Stay. We need you.”", e: (c2, L, s2, q) => { bond(q, -4); end(c2, q, "stayed"); q.sad = true; P(L, F(q) + " stayed, and there are no more letters. " + up(they(q)) + " is unhappy, and partly blames you.", "n"); } },
    ]),
  },

  /* ---------- wanting out ---------- */
  "arc:out:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " does not want to be a Shinobi anymore",
    d: (c, s, p) => "The two of you are on a roof and watching a warehouse. “I don't want to do this anymore,” " + F(p) + " says. " + up(they(p)) + " does not mean the warehouse. " + up(they(p)) + " means all of it.",
    a: [
      { t: "“What would you do instead?”", e: (c, L, s, p) => { bond(p, 14); go(c, p, 1, 2, { heard: true }); mem(c, p, "You asked me what I wanted instead", 6); P(L, F(p) + " would like to have a tea shop, with the cakes that " + their(p) + " grandmother used to make. Nobody had ever asked " + them(p) + " that before.", "g"); } },
      { t: "“Everybody feels like that.”", e: (c, L, s, p) => { bond(p, -5); go(c, p, 2, 3, {}); P(L, F(p) + " does not feel understood, and has not talked about it since then.", "n"); } },
      { t: "Report it", s: "Doubts can get people killed. Standing +6.", e: (c, L, s, p) => { bond(p, -30); c.standing = cl(c.standing + 6); go(c, p, 1, 2, { reported: true }); mem(c, p, "You reported what I said on the roof", -8); P(L, F(p) + " was moved to a desk for three months, and then sent back to the squad. " + up(they(p)) + " knows that it was you who reported it.", "b"); } },
    ],
  },
  "arc:out:1": {
    head: "THE DISCHARGE", t: "A form that needs a witness",
    d: (c, s, p) => "The only honest way to leave the service before forty is an injury. " + F(p) + " has an old one in the knee, and has made it look worse on the form than it is. It needs the signature of somebody who was there, and that was you.",
    a: [
      { t: "Sign it", s: "It is not quite true.", e: (c, L, s, p) => { bond(p, 18); go(c, p, 1, 2, { free: true }); mem(c, p, "You signed me out", 9); P(L, "You signed, and the clerk accepted it. " + F(p) + " can leave the service, and will never forget what you did.", "g"); } },
      { t: "Sign it, and pay for the shop", s: "¥60,000", can: (c) => c.ryo >= 60000, e: (c, L, s, p) => { bond(p, 26); c.ryo -= 60000; go(c, p, 1, 1, { free: true, paid: true }); mem(c, p, "You signed me out and paid for the window", 10); P(L, "You signed, and paid for the shop as well. " + F(p) + " did not want to take the money at first, and insists on paying it back. " + up(they(p)) + " can leave the service now.", "e"); } },
      { t: "Refuse", s: "It is not true, and you were there.", e: (c, L, s, p) => { bond(p, -14); go(c, p, 2, 4, { free: false }); cutter(c, p); P(L, F(p) + " accepted it. “No. You're right,” " + they(p) + " said. " + up(they(p)) + " has to stay in the service, and is disappointed in you.", "b"); } },
    ],
  },
  "arc:out:2": {
    head: "AFTER", t: (c, s, p) => (p.arc.f.free ? F(p) + " has opened a tea shop" : F(p) + " is dying"),
    d: (c, s, p) => (p.arc.f.free ? "It is on the corner by the baths, and there is a list of cakes on the wall, in the handwriting that you know from the reports. " + F(p) + " has put on a little weight, and has kept a chair for you with a view of both doors." : F(p) + " wanted to leave the service in the spring. On an ordinary C-rank mission " + they(p) + " was too slow by half a step, and a blade went in under the ribs. The medics have stopped the bleeding, and cannot do more than that. Without an operation " + they(p) + " will not live until the morning."),
    a: (c, s, p) => (p.arc.f.free ? [
      { t: "Sit down", s: "You can always come back here.", e: (c2, L, s2, q) => { bond(q, 14); c2.health = cl(c2.health + 8); end(c2, q, "shop"); mark(c2, q, q.name + " puts down the headband and opens a tea shop in " + vName2(c2.village) + "."); depart(c2, q, "keeping a tea shop", { shop: true }); P(L, F(q) + " has left the service, and is happy with the shop. You can rest there whenever you like, and your health will improve a little every year.", "e"); } },
    ] : [
      { t: (c2, s2, q) => "Send for " + cutter(c2, q).n, s: (c2, s2, q) => "¥150,000. " + up(cutter(c2, q).g === "f" ? "she" : "he") + " is the best surgeon in " + vName2(c2.village) + ". It is a long operation, and " + oddsWord(60) + ".", can: (c2) => c2.ryo >= 150000, e: (c2, L, s2, q) => { const z = cutter(c2, q), it = z.g === "f" ? "she" : "he"; s2.sn = z.n; s2.sg = z.g; s2.end = "cut"; c2.ryo -= 150000; if (roll(60)) { bond(q, 20); end(c2, q, "shop"); mark(c2, q, q.name + " leaves the service on one good leg and opens a tea shop in " + vName2(c2.village) + "."); depart(c2, q, "keeping a tea shop", { shop: true }); P(L, z.n + " operated for nine hours, and " + F(q) + " lived. " + up(they(q)) + " walks with a stick now, has left the service, and has opened a tea shop.", "e"); } else { end(c2, q, "died"); q.alive = false; c2.lostSomeone = (c2.lostSomeone || 0) + 1; mark(c2, q, q.name + " dies on the operating table in " + vName2(c2.village) + ", a season short of leaving."); P(L, z.n + " could not save " + F(q) + ". " + up(it) + " came out in the morning to tell you so, and did not take any money for it.", "b"); c2.ryo += 150000; } } },
      { t: "Stay with {him}, and talk about the shop", s: "{He} will not live until the morning.", lean: { kind: 0.8 }, e: (c2, L, s2, q) => { s2.end = "talk"; end(c2, q, "died"); q.alive = false; c2.lostSomeone = (c2.lostSomeone || 0) + 1; mark(c2, q, q.name + " dies of wounds in " + vName2(c2.village) + ", a season short of leaving."); P(L, "You talked about the shop all night: where the window would be, and which cakes there would be. " + F(q) + " died shortly before it got light.", "b"); } },
    ]),
  },

  /* ---------- to beat you once ---------- */
  "arc:best:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " wants a real fight against you",
    d: (c, s, p) => F(p) + " wants a fight with rules, a ring and somebody who holds the watch. “You always hold back at the end,” " + they(p) + " says. “I've been counting. This time I want all of it.”",
    a: [
      { t: "Fight as hard as you can", s: (c) => oddsWord(odds(c, "tai", 40, 12)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "tai", 40, 12)); bond(p, 10); c.stats.tai = cl(c.stats.tai + 2); go(c, p, 2, 4, { won: !w }); P(L, w ? "You won, and did not hold back this time. " + F(p) + " was happy about it. “Finally,” " + they(p) + " said." : F(p) + " won, although you did not hold back, and was very happy about it.", w ? "g" : "n"); } },
      { t: "Hold back again", s: "{He} would win, and be happy, if {he} does not notice.", e: (c, L, s, p) => { const seen = roll(60); bond(p, seen ? -14 : 8); go(c, p, 1, 3, { pulled: seen }); P(L, seen ? F(p) + " won, but noticed that you had held back. “You did it again,” " + they(p) + " said, and is angry with you." : F(p) + " won, and is very happy about it. " + up(they(p)) + " has not noticed that you held back.", seen ? "b" : "n"); } },
      { t: "Say no", e: (c, L, s, p) => { bond(p, -5); go(c, p, 2, 3, {}); P(L, F(p) + " was disappointed. “One day, then,” " + they(p) + " said, and goes on training for it.", "n"); } },
    ],
  },
  "arc:best:1": {
    head: "YOUR TEAM", t: (c, s, p) => F(p) + " has learned something new",
    d: (c, s, p) => F(p) + " spent a season at a post in the mountains that nobody else had wanted, and has come back with a scar and a new way to fight. “I found somebody to teach me,” " + they(p) + " says. “I'd like you to see it before I use it against you.”",
    a: [
      { t: "Ask {him} to teach you", e: (c, L, s, p) => { bond(p, 12); c.stats.spd = cl(c.stats.spd + 3); c.stats.tai = cl(c.stats.tai + 2); go(c, p, 2, 4, { shared: true }); P(L, F(p) + " was glad that you asked, and taught you the technique. You have become faster, and better at taijutsu.", "g"); } },
      { t: "Look for a weakness in it", e: (c, L, s, p) => { bond(p, 3); c.stats.int = cl(c.stats.int + 3); go(c, p, 2, 4, { studied: true }); P(L, "You noticed that the technique leaves the left side open for a moment. You did not tell " + F(p) + ".", "n"); } },
    ],
  },
  "arc:best:2": {
    head: "THE LAST ONE", t: "The last fight",
    d: (c, s, p) => "It is the same field as years ago, and this time nobody is watching. “Whatever happens,” " + F(p) + " says, “I got this good because of you.”",
    a: [
      { t: "Fight as hard as you can", s: (c, s, p) => oddsWord(odds(c, "tai", 55, p.arc.f.studied ? 18 : 4)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "tai", 55, p.arc.f.studied ? 18 : 4)); bond(p, 18); end(c, p, w ? "lost" : "won"); mem(c, p, w ? "You beat me fairly, and stayed to talk" : "I beat you, once", 7); mark(c, p, (w ? c.name + " and " + p.name + " fight each other as hard as they can, for the first time. " + c.name + " wins, but only just." : p.name + " beats " + c.name + " in a fight that both of them had taken seriously for years, and tells nobody.")); c.stats.tai = cl(c.stats.tai + 3); P(L, w ? "You won, but only just. “Good,” said " + F(p) + ". “I'd have hated for it to be easy.” The two of you are closer than ever." : F(p) + " won. “I thought I'd want to tell people,” " + they(p) + " said, and has told nobody. The two of you are closer than ever.", "e"); } },
      { t: "“You're better than me already.”", s: "You mean it, and there is no fight.", e: (c, L, s, p) => { bond(p, 14); end(c, p, "won"); P(L, F(p) + " saw that you meant it, and does not need to fight you anymore. The two of you had a drink together instead.", "g"); } },
    ],
  },

  /* ---------- the debt ---------- */
  "arc:debt:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + "'s family is in debt",
    d: (c, s, p) => F(p) + " has been going on twice as many missions since the autumn, and has been giving away " + their(p) + " rations. " + up(their(p)) + " mother owes money to a lender who raises the interest whenever he likes. " + F(p) + " needs ¥40,000 by the end of the month, and would never ask you for it.",
    a: [
      { t: "Give {him} the money", s: "¥40,000", can: (c) => c.ryo >= 40000, e: (c, L, s, p) => { c.ryo -= 40000; bond(p, 18); go(c, p, 1, 2, { lent: true }); mem(c, p, "You paid it before I asked", 8); P(L, F(p) + " did not want to take the money, but had no other choice. " + up(they(p)) + " is grateful, and will pay it back.", "g"); } },
      { t: "Go and see the lender", s: (c) => oddsWord(odds(c, "str", 35, 15)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "str", 35, 15)); bond(p, 8); if (!w) c.health = cl(c.health - 12); go(c, p, 1, 2, { leaned: w }); P(L, w ? "The lender was afraid of you, and has agreed to drop the interest. " + F(p) + " is grateful." : "The lender had four men with him, and they beat you. He has raised the interest.", w ? "g" : "b"); } },
      { t: "Say that you have noticed it", e: (c, L, s, p) => { bond(p, -3); go(c, p, 1, 2, {}); P(L, "“I'll deal with it myself,” said " + F(p) + ". " + up(they(p)) + " still does not have the money.", "n"); } },
    ],
  },
  "arc:debt:1": {
    head: "THE LENDER", t: "The lender does not want money anymore",
    d: (c, s, p) => "The debt has been bought by a smuggler. He does not want money: he wants to know when the east road is patrolled. " + F(p) + " has not answered him yet, and has come to you first.",
    a: [
      { t: "Give him the wrong times", s: (c) => oddsWord(odds(c, "int", 42, 10)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "int", 42, 10)); bond(p, 14); c.standing = cl(c.standing + (w ? 10 : -4)); go(c, p, 1, 2, { caught: w }); P(L, w ? "The smuggler believed you. He and eight of his men walked into an ambush and were arrested, and your standing has improved." : "The smuggler asked somebody else for the times of the patrols, and knows now that you lied to him. Your standing has suffered.", w ? "e" : "b"); } },
      { t: "Take it to the Kage's office together", e: (c, L, s, p) => { bond(p, 8); c.standing = cl(c.standing + 5); go(c, p, 1, 2, { caught: roll(70) }); P(L, "The two of you reported it, and the Kage's office will wait for the smuggler on the east road. " + F(p) + " is grateful that you came along. Your standing has improved.", "g"); } },
      { t: "Say that it is none of your business", e: (c, L, s, p) => { bond(p, -15); go(c, p, 1, 2, { sold: true }); mem(c, p, "I came to you first, and you looked away", -7); P(L, F(p) + " did not know what else to do, and gave the smuggler the times. A caravan was attacked on the east road that week, and three people were killed.", "b"); } },
    ],
  },
  "arc:debt:2": {
    head: "PAID", t: (c, s, p) => (p.arc.f.sold ? F(p) + " has been arrested" : "The debt has been paid"),
    d: (c, s, p) => (p.arc.f.sold ? "Three people were killed in the attack on the east road, and after a year the ANBU have found out who gave the times to the smuggler. They arrested " + F(p) + " this morning. " + F(p) + " has not told them that you knew about it." : F(p) + " is standing at your door with an envelope. The lender has been paid, and " + (p.arc.f.lent ? "this is what " + they(p) + " still owes you, with a list of dates." : "this is for the help that you gave " + them(p) + ".")),
    a: (c, s, p) => (p.arc.f.sold ? [
      { t: "Tell the court that you knew", s: "Standing −15", e: (c2, L, s2, q) => { c2.standing = cl(c2.standing - 15); bond(q, 26); end(c2, q, "spared"); mem(c2, q, "You stood up and said you knew", 10); mark(c2, q, c2.name + " tells the tribunal that " + q.name + " asked for help first."); P(L, "The court believed you, and " + F(q) + " only has to go to prison for two years. " + up(they(q)) + " will never forget that you said it. Your standing has suffered.", "e"); } },
      { t: "Say nothing", lean: { trust: -0.8, kind: -0.4 }, e: (c2, L, s2, q) => { end(c2, q, "taken"); depart(c2, q, "in a cell", {}); P(L, F(q) + " was found guilty, and is in a cell. You did not say anything, and " + they(q) + " knows that.", "b"); } },
    ] : [
      { t: "Take it", s: "It matters to {him}.", e: (c2, L, s2, q) => { if (q.arc.f.lent) c2.ryo += 40000; bond(q, 14); end(c2, q, "clear"); P(L, "You took it. " + F(q) + " does not owe anybody anything anymore, and is very relieved.", "e"); } },
      { t: "Give it back", e: (c2, L, s2, q) => { bond(q, 4); end(c2, q, "clear"); P(L, F(q) + " did not want it back, and neither did you. In the end you put it into a jar for emergencies. The debt is settled.", "g"); } },
    ]),
  },

  /* ---------- years later ---------- */
  "old:squad": {
    head: "AFTER ALL THIS TIME", t: (c, s, p) => F(p),
    d: (c, s, p) => (p.rogue ? "Somebody has been following you for two days, and has just been thrown into the river by somebody else. It is " + p.name + ", who left the village " + yrsAgo(c, p.leftY) + " and has gray hair now. “You still take the obvious road,” " + they(p) + " says." : p.name + " is standing at the gate, with a foreign headband and a bag of roasted chestnuts. " + up(they(p)) + " left " + yrsAgo(c, p.leftY) + ", and has come to visit you with two children. One of them has your first name."),
    a: [
      { t: "Spend the evening together", e: (c, L, s, p) => { bond(p, 12); c.health = cl(c.health + 10); chron(c, { cat: "people", line: c.name, cause: s.root || null, big: true, txt: p.rogue ? c.name + " meets " + p.name + " on the road, and tells nobody about it." : p.name + " comes back to " + vName2(c.village) + " to visit, and brings the children." }); P(L, "You talked until the morning, mostly about people who are dead. It was the best evening that you have had for a long time.", "e"); } },
      { t: "Ask whether {he} regrets it", e: (c, L, s, p) => { bond(p, 6); c.stats.int = cl(c.stats.int + 3); P(L, F(p) + " thought about it. “Sometimes,” " + they(p) + " said. “But I'd do it again.”", "n"); } },
      { t: (c, s, p) => (p.rogue ? "Arrest {him}" : "Say that you have no time"), s: (c, s, p) => (p.rogue ? "It is your duty. {He} has just helped you. Standing +12." : "People are watching."), e: (c, L, s, p) => { bond(p, -30); if (p.rogue) { c.standing = cl(c.standing + 12); p.alive = false; ask("ownBeaten", c, p.name); (c.booked || []).forEach((x) => { if (x.name === p.name) x.dead = true; }); chron(c, { cat: "outlaws", line: c.name, cause: s.root || null, big: true, txt: c.name + " hands over " + p.name + " for the bounty, although " + they(p) + " had just helped " + (c.gender === "f" ? "her" : "him") + "." }); P(L, "You arrested " + F(p) + " and got the bounty. " + up(they(p)) + " did not defend " + self(p) + ", and was executed. Your standing has improved.", "b"); } else P(L, "You said that you had no time. " + F(p) + " left you the chestnuts, and is hurt.", "b"); } },
    ],
  },
});

/* the ones who left come back, in person, if they are still alive to */
ECHOES.oldSquad = (c, L, e) => { const p = (c.gone || []).find((x) => x.name === e.who); if (p && p.alive !== false && !c.watching) queueScene(c, p.rogue && !p.owes && ((p.f || {}).s >= 25 || (p.rel || 50) < 38) ? "old:foe" : "old:squad", { name: p.name, root: e.root }); };

function startArc(c, p) {
  const canon = !!NAMED_ID_OF(p.name);
  if (!p.gender && !p.g) p.gender = /^(Sakura Haruno|Hinata Hyuga|Ino Yamanaka|Tenten|Temari|Rin Nohara|Tsunade|Sarada Uchiha|Konan|Himawari)/.test(p.name) ? "f" : "m";
  const had = (p.arcs || []).map((x) => x.k); const busy = (c.team || []).map((x) => x.arc && !x.arc.done && x.arc.k);
  const ks = Object.keys(ARC_KINDS).filter((k) => (!canon || ARC_KINDS[k].canon) && !had.includes(k) && !busy.includes(k) && !(k === "letters" && (eraOf(c).hideVillages || (typeof p.age === "number" ? p.age : c.age) < 20)) && !(k === "truth" && eraOf(c).hideVillages));
  if (!ks.length) return;
  const k = freshPick(ks, p.name + c.birthYear);
  const f = {};
  if (k === "letters") { const vs = VILLAGES.filter((v) => v.id !== c.village && there(c, v.id)); if (!vs.length) return; f.vid = pick(vs).id; }
  p.arc = { k, step: 0, next: c.year + rr(0, 2), f };
}

onYear("squad stories", (c) => {
  if (!c.team || c.rogue || c.watching || c.rank < 2) return;
  c.team.forEach((p) => {
    if (!p.alive) return;
    if (!p.arc && c.age >= 14) startArc(c, p);
    else if (p.arc && p.arc.done && (p.arcs || []).length < 2 && c.year - p.arc.ended >= 7) startArc(c, p);
    const a = p.arc;
    if (a && !a.done && c.year >= a.next) { if (queueScene(c, "arc:" + a.k + ":" + a.step, { name: p.name })) a.next = c.year + 1; }
  });
});
/* the tea shop, every year it is there */
onYear("the shop", (c) => { if ((c.gone || []).some((p) => p.shop && p.alive !== false) && !c.rogue) c.health = cl(c.health + 4); });
