/* What the people on your squad want, and what it costs them.
   An arc is a story in three scenes, years apart. o.arc = { k, step, next, f }: which story, where
   it has got to, the year the next scene can come, and flags that earlier choices set.
   To add one: put its key and weight in ARC_KINDS, and its scenes in scenes({ ... }) as
   "arc:<key>:<step>". A choice moves it on with go(), or finishes it with end(). */
import { P, cl, freshPick, pick, roll, rr } from "../core/helpers.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED_ID_OF } from "../world/pulse.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { chron, echo, ECHOES, yrsAgo } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { vName2, there } from "../world/incidents.js";
import { villageExists } from "../world/kagelines.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { ask, onYear } from "./registry.js";
import { lucky } from "../core/luck.js";

export const F = (p) => String((p && p.name) || "").split(" ")[0];
export const M = (p) => (p.gender || p.g) === "f";
export const they = (p) => (M(p) ? "she" : (p.gender || p.g) ? "he" : "they");
export const them = (p) => (M(p) ? "her" : (p.gender || p.g) ? "him" : "them");
export const their = (p) => (M(p) ? "her" : (p.gender || p.g) ? "his" : "their");
export const bond = (p, n) => { if (p.rel !== undefined) p.rel = cl(p.rel + n); else p.bond = cl((p.bond || 50) + n); };
export const mem = (c, p, t, w) => remember(c, p.name, t, w);

export const ARC_KINDS = {
  truth: { w: "to know how their father really died", canon: false },
  vest: { w: "a jonin's vest", canon: false },
  letters: { w: "somebody in another village", canon: false },
  out: { w: "out", canon: false },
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

scenes({
  /* ---------- the truth about a father ---------- */
  "arc:truth:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " asks for a favour",
    d: (c, s, p) => F(p) + "'s father died on the border when " + they(p) + " was four. The report is one page long. " + F(p) + " has read it so many times that the fold has worn through. There is a second copy, sealed, and it takes a signature that is not " + their(p) + " own to see it.",
    a: [
      { t: "Sign for it", s: "Your name goes in the archive ledger.", e: (c, L, s, p) => { bond(p, 14); c.standing = cl(c.standing - 4); go(c, p, 1, 2, { signed: true }); mem(c, p, "You signed for my father's file", 6); P(L, "You signed. The archivist looked at the name on the file, then at you, and stamped it without a word. " + F(p) + " put it inside " + their(p) + " jacket and did not open it in front of you.", "g"); } },
      { t: "Tell them to ask the Kage's office", s: "There is a form. There is always a form.", e: (c, L, s, p) => { bond(p, -5); go(c, p, 2, 3, {}); P(L, F(p) + " handed in the request. After four months it came back refused, without a reason.", "n"); } },
      { t: "Tell them to let it lie", s: "You think you know what is in it.", e: (c, L, s, p) => { bond(p, -12); go(c, p, 2, 4, { cold: true }); mem(c, p, "You told me to let my father lie", -5); P(L, "“You already know what is in it,” " + F(p) + " said. You had only guessed it, but " + they(p) + " could see from your face that it is something bad.", "b"); } },
    ],
  },
  "arc:truth:1": {
    head: "WHAT THE FILE SAID", t: (c, s, p) => (p.arc.f.signed ? "The second page" : "Caught in the archive"),
    d: (c, s, p) => (p.arc.f.signed
      ? "It was not a border patrol. " + F(p) + "'s father refused an order, and the village sent somebody after him. The name of whoever carried it out has been cut out of the paper with a very sharp knife. " + F(p) + " has not slept, and is asking what you think " + they(p) + " should do."
      : "The ANBU found " + F(p) + " in the locked part of the archive at three in the morning. " + F(p) + " has told them nothing. They are asking you whether you knew about it."),
    a: (c, s, p) => (p.arc.f.signed ? [
      { t: "Stand beside them and ask the Kage's office", s: "Openly, in daylight, both of you.", e: (c2, L, s2, q) => { bond(q, 16); c2.standing = cl(c2.standing - 6); go(c2, q, 2, 3, { open: true }); mem(c2, q, "You stood beside me in front of the Kage's office", 9); P(L, "You both stood in front of the desk and asked. You did not get an answer, but it is on record now that you asked, and that two people know about it.", "g"); } },
      { t: "Burn it with them", s: "Some doors only open on more doors.", e: (c2, L, s2, q) => { bond(q, 6); go(c2, q, 3, 5, { burned: true }); P(L, "You burned the file together behind the training ground. " + F(q) + " watched until there was nothing left of it.", "n"); } },
      { t: "Tell the Kage's office what they have", s: "Standing +12. They will know it was you.", e: (c2, L, s2, q) => { bond(q, -45); c2.standing = cl(c2.standing + 12); go(c2, q, 1, 2, { betrayed: true }); mem(c2, q, "You told the Kage's office about my father's file", -10); P(L, "The council thanked you. They took the file away from " + F(q) + " in front of other people. " + F(q) + " knows that it was you.", "b"); } },
    ] : [
      { t: "“I sent them.”", s: "A lie, and they will know it is one.", e: (c2, L, s2, q) => { bond(q, 22); c2.standing = cl(c2.standing - 10); go(c2, q, 2, 3, { open: true }); mem(c2, q, "You lied to ANBU for me", 9); P(L, "The ANBU did not believe you, but they could not prove that you were lying. They wrote down your name next to " + F(q) + "'s and let you both go home.", "g"); } },
      { t: "“They lost their father. Leave it.”", s: (c2) => oddsWord(odds(c2, "int", 45, 10)), e: (c2, L, s2, q) => { const w = tryOdds(odds(c2, "int", 45, 10)); bond(q, w ? 12 : 3); go(c2, q, 2, 4, { burned: w }); P(L, w ? "They accepted that, and did not punish " + F(q) + "." : F(q) + " was confined to quarters for a month. You had tried to help, and " + they(q) + " knew it.", w ? "g" : "n"); } },
      { t: "“I had no idea.”", s: "True, or close enough.", e: (c2, L, s2, q) => { bond(q, -14); go(c2, q, 1, 3, { cold: true }); P(L, "You said that you had not known anything about it, and that was true. " + F(q) + " was in the next room and heard you.", "b"); } },
    ]),
  },
  "arc:truth:2": {
    head: "THE GATE", t: (c, s, p) => (p.arc.f.open || p.arc.f.burned ? "A name on the stone" : F(p) + " at the gate, at night"),
    d: (c, s, p) => (p.arc.f.open || p.arc.f.burned
      ? "There is a new line on the memorial stone. Nobody announced it. It is " + F(p) + "'s father's name, spelled correctly, in the year he actually died. " + F(p) + " asks whether you would come and look at it."
      : "It is raining. You are on the wall, and somebody is walking out through the gate with a pack on and no lamp. You would know that walk anywhere. " + F(p) + " stops when " + they(p) + " sees you, and does not reach for anything."),
    a: (c, s, p) => (p.arc.f.open || p.arc.f.burned ? [
      { t: "Go with them", e: (c2, L, s2, q) => { bond(q, 20); end(c2, q, "peace"); mem(c2, q, "You came to the stone with me", 8); mark(c2, q, q.name + "'s father is on the memorial stone. " + c2.name + " was standing there when " + they(q) + " saw it."); P(L, "You stood there until the light went. " + F(q) + " said the name out loud, once. Walking back, " + they(q) + " told you a story about him you had never heard.", "e"); } },
      { t: "Let them go alone", e: (c2, L, s2, q) => { bond(q, 6); end(c2, q, "peace"); P(L, F(q) + " went to the stone alone, and came back late. Since then " + they(q) + " has been much calmer, and has not been late once.", "g"); } },
    ] : [
      { t: "Let them walk", s: "You saw nobody.", e: (c2, L, s2, q) => { bond(q, 18); end(c2, q, "left"); mem(c2, q, "You let me walk out of the gate", 9);
        chron(c2, { cat: "outlaws", line: c2.name, big: true, txt: q.name + " walks out of " + vName2(c2.village) + " at night and is marked a missing-nin. Somebody on the wall saw nothing." }); const root = c2.chronNo;
        depart(c2, q, "missing-nin", { rogue: true }); echo(c2, "oldSquad", rr(6, 11), { who: q.name, root, good: true });
        newsItem(c2, q.name + " of " + vName2(c2.village) + " has been marked a missing-nin.", "BINGO BOOK"); P(L, F(q) + " nodded to you and left the village for good. In the morning you reported that nothing had happened.", "e"); } },
      { t: "Talk them back inside", s: (c2, s2, q) => oddsWord(odds(c2, "int", 55, (q.rel || 40) * 0.5 - 12)), e: (c2, L, s2, q) => { const w = tryOdds(odds(c2, "int", 55, (q.rel || 40) * 0.5 - 12));
        if (w) { bond(q, 14); end(c2, q, "stayed"); mem(c2, q, "You talked me back through the gate", 7); P(L, "You talked until the rain stopped. " + F(q) + " came back inside, and neither of you has ever talked about it again.", "g"); }
        else { end(c2, q, "left"); const root = chron(c2, { cat: "outlaws", line: c2.name, txt: q.name + " walks out of " + vName2(c2.village) + " while " + c2.name + " is still talking." }); depart(c2, q, "missing-nin", { rogue: true }); echo(c2, "oldSquad", rr(6, 11), { who: q.name, root, good: (q.rel || 0) >= 40 }); P(L, F(q) + " listened to all of it. Then " + they(q) + " thanked you, and went.", "b"); } } },
      { t: "Stop them", s: "It will be quick, and it will not be forgiven.", e: (c2, L, s2, q) => { c2.health = cl(c2.health - rr(8, 18)); c2.standing = cl(c2.standing + 10); end(c2, q, "taken"); mem(c2, q, "You put me in a cell", -10); mark(c2, q, c2.name + " stops " + q.name + " at the gate."); depart(c2, q, "in a cell", {}); P(L, "You fought for less than a minute and won. " + F(q) + " is now in a cell under the Kage's office. The village praised you for it.", "b"); } },
    ]),
  },

  /* ---------- the vest ---------- */
  "arc:vest:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " wants to be a jonin",
    d: (c, s, p) => F(p) + " says it on the way back from a job, as if it were about the weather. " + F(p) + " has been turned down once already and did not tell anybody. " + F(p) + " wants to train with you every morning before it is light, for as long as it takes.",
    a: [
      { t: "Every morning", s: "It will cost you sleep, and make you both better.", e: (c, L, s, p) => { bond(p, 14); c.stats.tai = cl(c.stats.tai + 3); c.stats.spd = cl(c.stats.spd + 2); c.health = cl(c.health - 3); go(c, p, 1, 2, { trained: true }); mem(c, p, "You got up in the dark for me, every day", 6); P(L, "You trained together every morning for five months, and you both became better.", "g"); } },
      { t: "When you can", e: (c, L, s, p) => { bond(p, 4); go(c, p, 2, 3, {}); P(L, "You made about one morning in four. " + F(p) + " was there for all of them.", "n"); } },
      { t: "Tell them they are not ready", s: "Somebody should.", e: (c, L, s, p) => { bond(p, -9); p.arc.f.told = true; go(c, p, 1, 3, { told: true }); P(L, F(p) + " did not argue. " + F(p) + " asked what was missing, wrote it down, and has been working through the list ever since.", "n"); } },
    ],
  },
  "arc:vest:1": {
    head: "THE NOMINATION", t: (c, s, p) => "They ask you about " + F(p),
    d: (c, s, p) => "The council has " + F(p) + "'s name in front of it again. There was a mission last winter. A client died, and " + F(p) + " wrote in the report that it was " + their(p) + " own mistake. They want to know, from somebody who has bled with " + them(p) + ", whether it was.",
    a: [
      { t: "“It was. That is why you want them.”", s: "The truth, all of it.", e: (c, L, s, p) => { const w = roll(p.arc.f.trained ? 82 : p.arc.f.told ? 74 : 55); bond(p, w ? 10 : 4); go(c, p, 1, 2, { pass: w }); mem(c, p, "You told the council the truth about me", 5); P(L, w ? "Your honesty convinced the council, and they will support the promotion." : "The council thanked you for your honesty, but it did not help.", w ? "g" : "n"); } },
      { t: "“It was not. They were covering for somebody.”", s: "A lie that would work.", e: (c, L, s, p) => { const w = roll(78); bond(p, w ? 2 : -8); c.standing = cl(c.standing - (w ? 0 : 8)); go(c, p, 1, 2, { pass: w, lied: true }); P(L, w ? "They believed you. " + F(p) + " will find out how it was done, one day." : "The council had already questioned the other man, and knew that you were lying. It has made everything worse.", w ? "n" : "b"); } },
      { t: "“Ask somebody else.”", e: (c, L, s, p) => { bond(p, -10); go(c, p, 1, 2, { pass: lucky(c, 35) }); P(L, "You refused to give an opinion, and the council will decide without you.", "b"); } },
    ],
  },
  "arc:vest:2": {
    head: "THE VEST", t: (c, s, p) => (p.arc.f.pass ? F(p) + " in green" : "The list goes up without them"),
    d: (c, s, p) => (p.arc.f.pass ? F(p) + " is standing outside your door in a jonin's vest that has not been worn in yet." + (p.arc.f.lied ? " " + F(p) + " has read the minutes. “You told them it was not my fault.”" : " " + F(p) + " has been standing there for some time, by the look of the rain on it.")
      : F(p) + " read the list from the top, then from the bottom. Now " + they(p) + " is sitting on the steps of the Kage's office with " + their(p) + " elbows on " + their(p) + " knees."),
    a: (c, s, p) => (p.arc.f.pass ? [
      { t: p.arc.f.lied ? "“I would do it again.”" : "“It is about time.”", e: (c2, L, s2, q) => { bond(q, q.arc.f.lied ? -6 : 14); q.jonin = true; end(c2, q, "jonin"); mark(c2, q, q.name + " makes jonin. " + c2.name + " spoke for " + them(q) + "."); newsItem(c2, q.name + " of " + vName2(c2.village) + " has been raised to jonin.", "THE VILLAGES"); P(L, q.arc.f.lied ? "“I know you would,” " + F(q) + " said. " + F(q) + " wears it well. " + F(q) + " does not thank you for it." : F(q) + " laughed, and was close to tears.", q.arc.f.lied ? "n" : "e"); } },
      { t: "Take them out for noodles", s: "¥2,000", e: (c2, L, s2, q) => { bond(q, 16); c2.ryo = Math.max(0, c2.ryo - 2000); q.jonin = true; end(c2, q, "jonin"); mark(c2, q, q.name + " makes jonin. " + c2.name + " spoke for " + them(q) + "."); P(L, "You went out for noodles together to celebrate it. The cook did not want any money.", "e"); } },
    ] : [
      { t: "Sit down next to them", e: (c2, L, s2, q) => { bond(q, 16); q.teacher = true; end(c2, q, "teacher"); mem(c2, q, "You sat on the steps with me", 7); mark(c2, q, q.name + " takes a class at the Academy instead of a jonin's vest, and turns out to be better at it than anybody."); P(L, "You sat there until the lamps were lit. In spring " + F(q) + " took a class at the Academy. " + F(q) + " is better at it than " + they(q) + " ever was at the other thing, and will tell you so.", "e"); } },
      { t: "Tell them there is next year", e: (c2, L, s2, q) => { bond(q, 2); if (roll(45)) { q.jonin = true; end(c2, q, "jonin"); P(L, "There was. " + F(q) + " made it on the third attempt and slept for two days.", "g"); } else { end(c2, q, "chunin"); P(L, "There was a next year, and another one after that, but the promotion never came. " + F(q) + " has stopped applying.", "n"); } } },
    ]),
  },

  /* ---------- letters over a border ---------- */
  "arc:letters:0": {
    head: "SOMETHING THEY WANT", t: "The letters",
    d: (c, s, p) => { const v = p.arc.f.vid; return "You were looking for a bandage in " + F(p) + "'s pack and found eleven letters tied with fishing line. The paper is from " + vName2(v) + ". " + F(p) + " is standing in the doorway. “It has been two years,” " + they(p) + " says. “You are going there next month. Would you take one?”"; },
    a: [
      { t: "Take the letter", s: "It is not treason. It is not nothing.", e: (c, L, s, p) => { bond(p, 14); p.arc.f.met = true; go(c, p, 1, 3, { carried: true }); mem(c, p, "You carried my letter over the border", 7); P(L, "You handed it to somebody at a tea stall who had clearly been waiting there every day. They read it standing up. They gave you one back, and a paper bag of roasted chestnuts.", "g"); } },
      { t: "Put them back and say nothing", e: (c, L, s, p) => { bond(p, 5); go(c, p, 2, 3, {}); P(L, "You put them back in the right order. " + F(p) + " noticed that somebody had touched them, and knows that it was you.", "n"); } },
      { t: "Tell them to stop", s: "You both know what happens to people for less.", e: (c, L, s, p) => { bond(p, -10); go(c, p, 1, 3, { warned: true }); P(L, "“I know that it is dangerous,” " + F(p) + " said, and has been hiding the letters from you since then.", "b"); } },
    ],
  },
  "arc:letters:1": {
    head: "AN INSPECTION", t: "They found one",
    d: (c, s, p) => "A clerk opened a letter that was not addressed to him. There is nothing in it but weather, and a joke about a goat, and it came from " + vName2(p.arc.f.vid) + ". " + F(p) + " has a hearing on Thursday. You are allowed to speak at it.",
    a: [
      { t: "Read the letter out loud to them", s: (c) => oddsWord(odds(c, "int", 40, 15)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "int", 40, 15)); bond(p, w ? 16 : 8); go(c, p, 1, 3, { clear: w }); P(L, w ? "You read the whole letter aloud. It was so harmless that the examiners started to laugh, and they closed the case." : "You read the whole letter aloud, and it did not help. " + F(p) + " lost a year of seniority, and the letters were taken away.", w ? "g" : "b"); } },
      { t: "Say you were passing them false information", s: "Your standing carries it, or does not.", e: (c, L, s, p) => { const w = c.standing >= 55; bond(p, 10); c.standing = cl(c.standing - 7); go(c, p, 1, 3, { clear: w }); P(L, w ? "They looked at your record and decided to believe you. There is now a file that says you run an agent in " + vName2(p.arc.f.vid) + ". You will have to remember that." : "They did not believe you, and it has damaged your reputation.", w ? "g" : "b"); } },
      { t: "Stay out of it", e: (c, L, s, p) => { bond(p, -16); go(c, p, 1, 2, { clear: lucky(c, 35) }); mem(c, p, "You did not speak at my hearing", -5); P(L, "You did not come to the hearing, although you had been invited to speak. Everybody noticed it.", "b"); } },
    ],
  },
  "arc:letters:2": {
    head: "HOW IT ENDS", t: (c, s, p) => (p.arc.f.clear ? "A wedding with two flags" : F(p) + " has to choose"),
    d: (c, s, p) => (p.arc.f.clear ? "It has taken a treaty clause and a daimyo's cousin, but they are allowed. Half the guests are from " + vName2(p.arc.f.vid) + " and nobody has brought a weapon, or everybody has been polite about it. " + F(p) + " wants you to stand up with " + them(p) + "."
      : F(p) + " has been offered papers in " + vName2(p.arc.f.vid) + ". If " + they(p) + " goes, " + they(p) + " cannot come back. " + F(p) + " has asked what you would do."),
    a: (c, s, p) => (p.arc.f.clear ? [
      { t: "Stand up with them", e: (c2, L, s2, q) => { bond(q, 18); c2.health = cl(c2.health + 5); end(c2, q, "wed"); mark(c2, q, q.name + " marries somebody from " + vName2(q.arc.f.vid) + ". " + c2.name + " stands up with " + them(q) + "."); newsItem(c2, "A wedding between " + vName2(c2.village) + " and " + vName2(q.arc.f.vid) + " passed off without incident. There was a goat.", "THE VILLAGES"); P(L, "You gave a speech at the wedding, and it went well.", "e"); } },
      { t: "Stay at the back", e: (c2, L, s2, q) => { bond(q, 4); end(c2, q, "wed"); P(L, F(q) + " noticed that you were standing at the back and brought you a plate of food.", "g"); } },
    ] : [
      { t: "“Go.”", e: (c2, L, s2, q) => { bond(q, 14); end(c2, q, "away"); mem(c2, q, "You told me to go", 8); const root = chron(c2, { cat: "people", line: c2.name, txt: q.name + " leaves " + vName2(c2.village) + " for " + vName2(q.arc.f.vid) + ", and somebody there." }); depart(c2, q, "living in " + vName2(q.arc.f.vid), { vid: q.arc.f.vid }); echo(c2, "oldSquad", rr(8, 14), { who: q.name, root, good: true, home: q.arc.f.vid }); P(L, "You walked " + F(q) + " to the border and said goodbye there. You may not see each other again. " + F(q) + " looked back twice.", "e"); } },
      { t: "“Stay. We need you.”", e: (c2, L, s2, q) => { bond(q, -4); end(c2, q, "stayed"); q.sad = true; P(L, F(q) + " stayed. There are no more letters. " + F(q) + " volunteers for every mission that goes the other way.", "n"); } },
    ]),
  },

  /* ---------- wanting out ---------- */
  "arc:out:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " says it on a roof",
    d: (c, s, p) => "You are both supposed to be watching a warehouse. “I do not want to do this any more,” " + F(p) + " says. It takes you a moment to see that " + they(p) + " does not mean the warehouse.",
    a: [
      { t: "“What would you do instead?”", e: (c, L, s, p) => { bond(p, 14); go(c, p, 1, 2, { heard: true }); mem(c, p, "You asked me what I wanted instead", 6); P(L, "Nobody had ever asked. It was a shop. Tea, and the kind of cakes that " + their(p) + " grandmother made. " + F(p) + " had already thought about where the window would go.", "g"); } },
      { t: "“Everybody feels like that.”", e: (c, L, s, p) => { bond(p, -5); go(c, p, 2, 3, {}); P(L, "“Really?” " + F(p) + " said, and did not mention it again.", "n"); } },
      { t: "Report it", s: "A shinobi who hesitates gets people killed. Standing +6.", e: (c, L, s, p) => { bond(p, -30); c.standing = cl(c.standing + 6); go(c, p, 1, 2, { reported: true }); mem(c, p, "You reported what I said on the roof", -8); P(L, F(p) + " was moved to a desk for a season, to think about it. Then they moved " + them(p) + " back.", "b"); } },
    ],
  },
  "arc:out:1": {
    head: "THE DISCHARGE", t: "A form that needs a witness",
    d: (c, s, p) => "There is one honest way out before forty, and it is an injury. " + F(p) + " has an old one, in the knee. On the form it is worse than it is. It needs the signature of somebody who was there.",
    a: [
      { t: "Sign it", s: "The knee is bad enough for you.", e: (c, L, s, p) => { bond(p, 18); go(c, p, 1, 2, { free: true }); mem(c, p, "You signed me out", 9); P(L, "You wrote that you had seen the leg give way twice, although it had happened only once. The clerk accepted it.", "g"); } },
      { t: "Sign it, and pay for the shop", s: "¥60,000", can: (c) => c.ryo >= 60000, e: (c, L, s, p) => { bond(p, 26); c.ryo -= 60000; go(c, p, 1, 1, { free: true, paid: true }); mem(c, p, "You signed me out and paid for the window", 10); P(L, F(p) + " would not take it. Then " + they(p) + " did, and wrote you a receipt, and has been paying you back in cake ever since.", "e"); } },
      { t: "Refuse", s: "It is not true, and you were there.", e: (c, L, s, p) => { bond(p, -14); go(c, p, 2, 4, { free: false }); P(L, F(p) + " folded the form up small. “No. You are right,” " + they(p) + " said, and got " + their(p) + " kit together, because you were due out at six.", "b"); } },
    ],
  },
  "arc:out:2": {
    head: "AFTER", t: (c, s, p) => (p.arc.f.free ? "The shop on the corner" : "The one they did not come back from"),
    d: (c, s, p) => (p.arc.f.free ? "It has a window. There is a bell on the door, and a list of cakes in handwriting you know from mission reports. " + F(p) + " has put on a little weight, and has kept a chair for you by the wall, where you can see both exits."
      : F(p) + " was due out in the spring. It was an ordinary job, a C-rank, and " + F(p) + " was slow by half a step. " + F(p) + " is in the hospital and is not going to leave it. " + F(p) + " would like to talk about cakes."),
    a: (c, s, p) => (p.arc.f.free ? [
      { t: "Sit down", s: "You can come back here. You will.", e: (c2, L, s2, q) => { bond(q, 14); c2.health = cl(c2.health + 8); end(c2, q, "shop"); mark(c2, q, q.name + " puts down the headband and opens a tea shop in " + vName2(c2.village) + "."); depart(c2, q, "keeping a tea shop", { shop: true }); P(L, "You stayed until closing time. Your friend looks after your wounds from now on, so you will recover better every year.", "e"); } },
    ] : [
      { t: "Send for the best surgeon there is", s: "¥150,000. It is a long operation: 60%.", can: (c2) => c2.ryo >= 150000, e: (c2, L, s2, q) => { c2.ryo -= 150000; if (roll(60)) { bond(q, 20); end(c2, q, "shop"); mark(c2, q, q.name + " leaves the service on one good leg and opens a tea shop in " + vName2(c2.village) + "."); depart(c2, q, "keeping a tea shop", { shop: true }); P(L, "The best surgeon in the country operated for nine hours, and it was a success. " + F(q) + " walks with a stick now.", "e"); } else { end(c2, q, "died"); q.alive = false; c2.lostSomeone = (c2.lostSomeone || 0) + 1; mark(c2, q, q.name + " dies on the operating table in " + vName2(c2.village) + ", a season short of leaving."); P(L, "The surgeon could not save your friend. She did not take any money for it.", "b"); c2.ryo += 150000; } } },
      { t: "Talk about cakes", s: "They will not see the morning.", e: (c2, L, s2, q) => { end(c2, q, "died"); q.alive = false; c2.lostSomeone = (c2.lostSomeone || 0) + 1; c2.stats.cha = cl(c2.stats.cha + 3); mark(c2, q, q.name + " dies of wounds in " + vName2(c2.village) + ", a season short of leaving."); P(L, "You talked about the shop until the morning: where the window would be and which cakes there would be. " + F(q) + " died soon after that.", "b"); } },
    ]),
  },

  /* ---------- to beat you once ---------- */
  "arc:best:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " wants a real one",
    d: (c, s, p) => "Not a spar. " + F(p) + " wants the ring, the marker on the ground and somebody holding the watch. “All of it,” " + they(p) + " says. “You always pull the last one. I have been counting.”",
    a: [
      { t: "Give them all of it", s: (c) => oddsWord(odds(c, "tai", 40, 12)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "tai", 40, 12)); bond(p, 10); c.stats.tai = cl(c.stats.tai + 2); go(c, p, 2, 4, { won: !w }); P(L, w ? "You did not pull the last one. " + F(p) + " lay there looking at the sky and started laughing. “Finally,” " + they(p) + " said." : "You gave it everything and " + F(p) + " was better. " + F(p) + " offered you a hand up and could not stop grinning.", w ? "g" : "n"); } },
      { t: "Pull it again", s: "They will win, and be happy, if they do not notice.", e: (c, L, s, p) => { const seen = roll(60); bond(p, seen ? -14 : 8); go(c, p, 1, 3, { pulled: seen }); P(L, seen ? F(p) + " stood over you with the match won and knew. “You did it again,” " + they(p) + " said, and walked off the field." : F(p) + " won, and told everybody about it. You said nothing.", seen ? "b" : "n"); } },
      { t: "Say no", e: (c, L, s, p) => { bond(p, -5); go(c, p, 2, 3, {}); P(L, "“One day, then,” " + F(p) + " said, and went back to the post and hit it until dark.", "n"); } },
    ],
  },
  "arc:best:1": {
    head: " said, and went back to training alone.", t: (c, s, p) => F(p) + " comes back different",
    d: (c, s, p) => F(p) + " took a posting nobody wanted, in the mountains, and has come back with a scar through one eyebrow and a way of standing that you do not recognise. “I found somebody to teach me,” " + they(p) + " says. “I would like you to see it, before I use it on you.”",
    a: [
      { t: "Ask to be taught it too", e: (c, L, s, p) => { bond(p, 12); c.stats.spd = cl(c.stats.spd + 3); c.stats.tai = cl(c.stats.tai + 2); go(c, p, 2, 4, { shared: true }); P(L, F(p) + " looked at you as if you had given " + them(p) + " something, and then taught you until your arms would not lift.", "g"); } },
      { t: "Watch, and work out how to beat it", e: (c, L, s, p) => { bond(p, 3); c.stats.int = cl(c.stats.int + 3); go(c, p, 2, 4, { studied: true }); P(L, "You watched closely and saw that the technique leaves the left side open for a moment. You did not mention it.", "n"); } },
    ],
  },
  "arc:best:2": {
    head: "THE LAST ONE", t: "The same ring",
    d: (c, s, p) => "It is the same field, and there is grass over the marker. You are both older, and there is nobody holding the watch. “Whatever happens,” " + F(p) + " says, “I got this good because of you.”",
    a: [
      { t: "Everything you have", s: (c, s, p) => oddsWord(odds(c, "tai", 55, p.arc.f.studied ? 18 : 4)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "tai", 55, p.arc.f.studied ? 18 : 4)); bond(p, 18); end(c, p, w ? "lost" : "won"); mem(c, p, w ? "You beat me fairly, and stayed to talk" : "I beat you, once", 7); mark(c, p, (w ? c.name + " and " + p.name + " settle it. " + c.name + " wins by a quarter of a second." : p.name + " beats " + c.name + " in a field outside " + vName2(c.village) + ", and tells nobody.")); c.stats.tai = cl(c.stats.tai + 3); P(L, w ? "You won, by nothing at all. " + F(p) + " sat down in the grass. “Good,” " + they(p) + " said. “I would have hated for it to be easy.”" : F(p) + " won. There was a long silence. “I thought I would want to tell people,” " + they(p) + " said, and never has.", "e"); } },
      { t: "“You already have.”", s: "You mean it.", e: (c, L, s, p) => { bond(p, 14); end(c, p, "won"); P(L, F(p) + " looked for the trick in it and did not find one. You sat on the wall and shared a bottle instead, and that was the end of it.", "g"); } },
    ],
  },

  /* ---------- the debt ---------- */
  "arc:debt:0": {
    head: "SOMETHING THEY WANT", t: (c, s, p) => F(p) + " is not eating",
    d: (c, s, p) => F(p) + " has been taking double missions since autumn, and giving away " + their(p) + " rations as if " + they(p) + " were not hungry. It is " + their(p) + " mother's debt, to people who add to it when they feel like it. " + F(p) + " needs ¥40,000 by the end of the month and would rather bite through " + their(p) + " tongue than ask.",
    a: [
      { t: "Give it to them", s: "¥40,000", can: (c) => c.ryo >= 40000, e: (c, L, s, p) => { c.ryo -= 40000; bond(p, 18); go(c, p, 1, 2, { lent: true }); mem(c, p, "You paid it before I asked", 8); P(L, "You put it in " + their(p) + " boot, where " + they(p) + " would find it alone. " + F(p) + " did not say anything for two days, then handed you a piece of paper with a payment plan on it.", "g"); } },
      { t: "Go and see the lender", s: (c) => oddsWord(odds(c, "str", 35, 15)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "str", 35, 15)); bond(p, 8); if (!w) c.health = cl(c.health - 12); go(c, p, 1, 2, { leaned: w }); P(L, w ? "You went to the lender and made it clear who you are. He has agreed to drop the interest." : "You went to the lender, but he had four men with him and was not impressed. He has raised the interest.", w ? "g" : "b"); } },
      { t: "Say you noticed, and leave it there", e: (c, L, s, p) => { bond(p, -3); go(c, p, 1, 2, {}); P(L, "“I will deal with it myself,” " + F(p) + " said, but it did not work.", "n"); } },
    ],
  },
  "arc:debt:1": {
    head: "THE LENDER", t: "They want something else now",
    d: (c, s, p) => "The debt now belongs to a smuggler who does not want money. He wants to know when the east road is patrolled. " + F(p) + " has come to you before answering him. " + F(p) + " wants you to know that.",
    a: [
      { t: "Feed him the wrong times", s: (c) => oddsWord(odds(c, "int", 42, 10)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "int", 42, 10)); bond(p, 14); c.standing = cl(c.standing + (w ? 10 : -4)); go(c, p, 1, 2, { caught: w }); P(L, w ? "You gave the smuggler the wrong times. He and eight of his men walked into an ambush and were arrested." : "The smuggler compared your times with somebody else's and knows that you lied to him.", w ? "e" : "b"); } },
      { t: "Take it to the Kage's office together", e: (c, L, s, p) => { bond(p, 8); c.standing = cl(c.standing + 5); go(c, p, 1, 2, { caught: roll(70) }); P(L, "The two of you reported it. " + F(p) + " had to answer the same questions three times, and you waited outside.", "g"); } },
      { t: "Pretend you did not hear it", e: (c, L, s, p) => { bond(p, -15); go(c, p, 1, 2, { sold: true }); mem(c, p, "I came to you first, and you looked away", -7); P(L, F(p) + " saw that you did not want to help, and gave the smuggler the times because " + they(p) + " had no other choice. A caravan was attacked on the east road that week.", "b"); } },
    ],
  },
  "arc:debt:2": {
    head: "PAID", t: (c, s, p) => (p.arc.f.sold ? "Somebody checked the patrol logs" : "The last payment"),
    d: (c, s, p) => (p.arc.f.sold ? "Three people died on the east road, and it has taken a year to find out why. They came for " + F(p) + " this morning. " + F(p) + " has not told them that you knew."
      : F(p) + " comes to your door with an envelope. It is what is left of what you are owed, in small notes, with a list of dates. There is nobody else on the list."),
    a: (c, s, p) => (p.arc.f.sold ? [
      { t: "Tell them that you knew", s: "Standing −15", e: (c2, L, s2, q) => { c2.standing = cl(c2.standing - 15); bond(q, 26); end(c2, q, "spared"); mem(c2, q, "You stood up and said you knew", 10); mark(c2, q, c2.name + " tells the tribunal that " + q.name + " asked for help first."); P(L, "It halved the sentence. " + F(q) + " will be out in two years, and will never understand why you did it, and will never forget it.", "e"); } },
      { t: "Say nothing", e: (c2, L, s2, q) => { end(c2, q, "taken"); depart(c2, q, "in a cell", {}); c2.stats.cha = cl(c2.stats.cha - 3); P(L, F(q) + " looked across the room at you when they read it out, and then at the floor.", "b"); } },
    ] : [
      { t: "Take it", s: "They need you to.", e: (c2, L, s2, q) => { if (q.arc.f.lent) c2.ryo += 40000; bond(q, 14); end(c2, q, "clear"); P(L, "You counted it, because " + they(q) + " wanted it counted. “That is all of it,” " + F(q) + " said. " + F(q) + " looked ten years younger.", "e"); } },
      { t: "Give it back", e: (c2, L, s2, q) => { bond(q, 4); end(c2, q, "clear"); P(L, F(q) + " would not take it. You argued on the step for some time. It is in a jar between your two houses, and neither of you will touch it.", "g"); } },
    ]),
  },

  /* ---------- years later ---------- */
  "old:squad": {
    head: "AFTER ALL THIS TIME", t: (c, s, p) => F(p),
    d: (c, s, p) => (p.rogue ? "You are two days from anywhere, and the man who has been following you since the river has just been dropped into it by somebody else. " + p.name + " walked out of the gate " + yrsAgo(c, p.leftY) + ". There is grey in " + their(p) + " hair. “You always did take the obvious road,” " + they(p) + " says."
      : "There is somebody at the gate with a foreign headband and a bag of roasted chestnuts, asking for you by a name nobody has called you in years. " + p.name + " left " + yrsAgo(c, p.leftY) + ". There are two children behind " + them(p) + ", and one of them has your first name."),
    a: [
      { t: "Share a fire", e: (c, L, s, p) => { bond(p, 12); c.health = cl(c.health + 10); chron(c, { cat: "people", line: c.name, cause: s.root || null, big: true, txt: p.rogue ? c.name + " meets " + p.name + " on the road, and nobody hears about it." : p.name + " comes back to " + vName2(c.village) + " to visit, and brings the children." }); P(L, "You talked until it was light. Most of it was about people who are dead, and it was still the best night you have had in a long time.", "e"); } },
      { t: "Ask whether they would do it again", e: (c, L, s, p) => { bond(p, 6); c.stats.int = cl(c.stats.int + 3); P(L, "“Every day,” " + F(p) + " said. And then, after some time: “Not every day.”", "n"); } },
      { t: (c, s, p) => (p.rogue ? "Bring them in" : "Keep it short"), s: (c, s, p) => (p.rogue ? "It is still your job. Standing +12." : "People are watching."), e: (c, L, s, p) => { bond(p, -30); if (p.rogue) { c.standing = cl(c.standing + 12); p.alive = false; ask("ownBeaten", c, p.name); (c.booked || []).forEach((x) => { if (x.name === p.name) x.dead = true; }); chron(c, { cat: "outlaws", line: c.name, cause: s.root || null, big: true, txt: c.name + " brings in " + p.name + ", who had just saved " + c.name + "'s life." }); P(L, F(p) + " did not fight you very hard. The bounty was good.", "b"); } else P(L, "You were polite. " + F(p) + " left the chestnuts on the wall.", "b"); } },
    ],
  },
});

/* the ones who left come back, in person, if they are still alive to */
ECHOES.oldSquad = (c, L, e) => { const p = (c.gone || []).find((x) => x.name === e.who); if (p && p.alive !== false && !c.watching) queueScene(c, p.rogue && !p.owes && ((p.f || {}).s >= 25 || (p.rel || 50) < 38) ? "old:foe" : "old:squad", { name: p.name, root: e.root }); };

function startArc(c, p) {
  const canon = !!NAMED_ID_OF(p.name);
  if (!p.gender && !p.g) p.gender = /^(Sakura Haruno|Hinata Hyuga|Ino Yamanaka|Tenten|Temari|Rin Nohara|Tsunade|Sarada Uchiha|Konan|Himawari)/.test(p.name) ? "f" : "m";
  const had = (p.arcs || []).map((x) => x.k); const busy = (c.team || []).map((x) => x.arc && !x.arc.done && x.arc.k);
  const ks = Object.keys(ARC_KINDS).filter((k) => (!canon || ARC_KINDS[k].canon) && !had.includes(k) && !busy.includes(k) && !(k === "letters" && eraOf(c).hideVillages) && !(k === "truth" && eraOf(c).hideVillages));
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
