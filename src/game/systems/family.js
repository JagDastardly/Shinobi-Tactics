/* A marriage that is lived in, and children who turn into somebody.
   c.spouse grows: want (what they hope the marriage will be), home (years you were there),
   last (the year you last gave it time). c.kids[i] grows: temper, path. */
import { P, cl, freshPick, loss, money, pick, roll, rr } from "../core/helpers.js";
import "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import "../world/incidents.js";
import { F, bond } from "./arcs.js";
import { ageWord, gradAge } from "./gradlaw.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { ask, onYear } from "./registry.js";

/* ---------- what a husband or wife wants ---------- */
export const WANTS = {
  home: { n: "you at the table", d: "Wants you home more nights than not.", act: "Be home for the whole of a season", said: "You were home before dark for a whole season. Nobody at the tower believed it, and nobody at home mentioned it, in case it stopped." },
  craft: { n: "work of their own", d: "Wants a workshop, and to be known for what comes out of it.", act: "Build them the workshop", cost: 30000, said: "You put the shelves up yourself. They are not level. They have been left exactly as they are." },
  road: { n: "to see the sea", d: "Has never been further than the second bridge, and keeps a list.", act: "Cross something off the list", cost: 20000, said: "It took nine days to get there. They walked straight into it up to the knees, in good clothes, and stood there laughing." },
  quiet: { n: "somewhere quiet", d: "Wants a house you cannot see the wall from.", act: "Look at a house by the river", cost: 45000, said: "It has a roof and most of a floor. You have both already decided which window is whose." },
  family: { n: "a full house", d: "Wants noise, and wet boots by the door.", act: "Fill the house for a festival", cost: 12000, said: "Thirty people, two fights and one broken door. It was the happiest you have ever seen anybody." },
};
const isF = (c) => c.gender !== "f"; /* the game writes a husband or a wife by who you are */
const they = (c) => (isF(c) ? "she" : "he"), them = (c) => (isF(c) ? "her" : "him"), their = (c) => (isF(c) ? "her" : "his");

export function spouseSetup(c) {
  const s = c.spouse; if (!s || s.want) return s;
  s.want = freshPick(Object.keys(WANTS), s.name + (c.birthYear || 0));
  s.since = s.since || c.year; s.last = c.year; s.done = 0; s.age = s.age || Math.max(16, c.age + rr(-3, 3));
  return s;
}
export const marriageWord = (s) => (s.rel >= 85 ? "Happy" : s.rel >= 65 ? "Easy, mostly" : s.rel >= 45 ? "Fine, and you have both noticed" : s.rel >= 25 ? "Polite" : "Two people in one house");

/* what you can do with a year of it. cost true means it uses an action. */
export const HOME_ACTS = {
  evening: { l: (c) => "Stay in with " + F(c.spouse), s: () => "Nothing happens. That is the point of it.", can: () => true,
    go: (c, L) => { bond(c.spouse, rr(5, 9) + (c.spouse.want === "home" ? 4 : 0)); c.health = cl(c.health + 4); P(L, pick([F(c.spouse) + " beat you at shogi twice and let you win the third. You both know which one was which.", "You cooked. It was bad. " + F(c.spouse) + " ate all of it and told you so.", "Somebody knocked for you after dark. " + F(c.spouse) + " said you were out, from behind the door, in your hearing.", "You fell asleep in the middle of a sentence, and woke up with a blanket on you."]), "g"); } },
  want: { l: (c) => WANTS[c.spouse.want].act, s: (c) => "What " + they(c) + " wants: " + WANTS[c.spouse.want].n + "." + (WANTS[c.spouse.want].cost ? " " + money(WANTS[c.spouse.want].cost) + "." : ""), can: (c) => (c.spouse.done || 0) < 2 && c.ryo >= (WANTS[c.spouse.want].cost || 0),
    go: (c, L) => { const s = c.spouse, w = WANTS[s.want]; c.ryo -= w.cost || 0; s.done = (s.done || 0) + 1; bond(s, 16); remember(c, s.name, "You gave me " + w.n, 7); P(L, s.done > 1 ? "Again, because once was not enough for either of you. " + F(s) + " has stopped asking, and has started planning." : w.said, "e"); if (s.done === 1) chron(c, { cat: "people", line: c.name, txt: c.name + " gives " + s.name + " " + w.n + "." }); } },
  talk: { l: (c) => "Say what you have both been not saying", s: (c) => oddsWord(odds(c, "int", 35, 15)), can: (c) => c.spouse.rel < 50,
    go: (c, L) => { const w = tryOdds(odds(c, "int", 35, 15)); bond(c.spouse, w ? rr(16, 24) : -4); P(L, w ? "It took most of a night. Nothing was solved. In the morning there were two cups out instead of one." : "It came out as a list. " + F(c.spouse) + " had one too.", w ? "g" : "b"); } },
};
export function homeAct(c, L, k) { spouseSetup(c); c.spouse.last = c.year; c.spouse.home = (c.spouse.home || 0) + 1; HOME_ACTS[k].go(c, L); }

/* why there is not going to be another one this year, or null */
export function kidBlock(c) { const live = (c.kids || []).filter((k) => !k.dead); return c.age < 16 ? "You are too young" : c.age > 55 || (c.spouse && c.spouse.age > 55) ? "That time has gone by" : live.length >= 6 ? "Six is a houseful" : live.some((k) => k.age < 2 && !k.relative) ? "The last one is not sleeping yet" : null; }

/* ---------- mending things with a grown child ---------- */
export function kidMend(c, L, i) {
  const k = c.kids[i]; if (!k) return;
  const o = odds(c, "int", 40, 10);
  if (tryOdds(o)) { c.mended = (c.mended || 0) + 1; k.estranged = false; k.bond = 45; P(L, "You went to " + F(k) + "'s door and did not explain yourself. After a while " + F(k) + " moved so that there was room to come in.", "e"); chron(c, { cat: "people", line: c.name, txt: c.name + " and " + k.name + " are speaking again." }); }
  else { k.bond = cl((k.bond || 10) + 5); P(L, F(k) + " talked to you on the step, with the door nearly shut. It is further than you got last time.", "n"); }
}

const kT = (k) => (k.gender === "f" ? "she" : "he"), kM = (k) => (k.gender === "f" ? "her" : "him"), kR = (k) => (k.gender === "f" ? "her" : "his");
const TEMPERS = { bold: "climbs things", soft: "brings things home", sharp: "asks why", still: "watches" };

scenes({
  /* ---------- the marriage ---------- */
  "sp:first": {
    head: "THE FIRST YEAR", t: "Which side of the bed",
    d: (c, s, p) => "It turns out that you sleep sitting up. It turns out that " + F(p) + " leaves every cupboard open. You have been married for a year, and last night " + they(c) + " asked what you actually hoped this would be.",
    a: (c) => [
      { t: "“Somewhere to come back to.”", e: (c2, L, s, p) => { bond(p, 8); P(L, "“Then come back to it,” " + F(p) + " said. " + F(p) + " wants " + WANTS[spouseSetup(c2).want].n + ". You had not asked. Now you know.", "g"); } },
      { t: "“What do you want it to be?”", e: (c2, L, s, p) => { bond(p, 14); P(L, F(p) + " wants " + WANTS[spouseSetup(c2).want].n + ". " + F(p) + " had it ready. " + F(p) + " had clearly been waiting for somebody to ask.", "e"); } },
      { t: "“I had not thought about it.”", e: (c2, L, s, p) => { bond(p, -6); P(L, "It was honest. " + F(p) + " wants " + WANTS[spouseSetup(c2).want].n + ", and told you so, and then went to see to something in the kitchen.", "n"); } },
    ],
  },
  "sp:dark": {
    head: "AT HOME", t: (c, s, p) => F(p) + " was sitting in the dark",
    d: (c, s, p) => "They had told " + them(c) + " you might not wake up. They told " + them(c) + " twice. You came through the door on your own feet, eleven days later, and " + F(p) + " was at the table without a lamp. " + F(p) + " wants to know whether the next one is a mission you have to take or a mission you want to take.",
    a: [
      { t: "“Want.”", s: "It is the truth, and you have never said it.", e: (c, L, s, p) => { bond(p, 6); c.spouse.knows = true; P(L, "“Thank you,” " + F(p) + " said at last. It was not forgiveness, but it was the first time in a long while that you had both been in the same room.", "n"); } },
      { t: "Promise to take fewer", s: "Your standing will slip. Something else will not.", e: (c, L, s, p) => { bond(p, 18); c.standing = cl(c.standing - 5); c.health = cl(c.health + 10); c.spouse.last = c.year; P(L, "You turned down the next two. The world did not end. You were surprised, and " + F(p) + " was careful not to be.", "g"); } },
      { t: "“Somebody has to.”", e: (c, L, s, p) => { bond(p, -14); P(L, "“Yes,” " + F(p) + " said. “I know. Somebody always does.”", "b"); } },
    ],
  },
  "sp:letter": {
    head: "AT HOME", t: "A letter with no name on it",
    d: (c, s, p) => "It is addressed to " + F(p) + ", it is from somebody who knew " + them(c) + " before you did, and it has been read more than once. " + F(p) + " put it on the table where you would see it. " + F(p) + " has not said anything about it, so you can guess that " + they(c) + " is waiting.",
    a: [
      { t: "Ask", e: (c, L, s, p) => { bond(p, 12); P(L, "It was an old friend, and it was a goodbye. He was ill, and he wanted somebody to know that he had been happy once. " + F(p) + " cried and you held the lamp.", "e"); } },
      { t: "Leave it there", e: (c, L, s, p) => { bond(p, -8); P(L, "It was on the table for four days. Then it was not. You both know that you walked past it.", "b"); } },
      { t: "Read it", s: "You are trained for this.", e: (c, L, s, p) => { const w = roll(50); bond(p, w ? -4 : -18); P(L, w ? "It was a goodbye from somebody who was dying. You put it back exactly as it was, and carried it around with you for a month." : "You put it back exactly as it was. " + F(p) + " had left a hair across the fold. You taught " + them(c) + " that.", "b"); } },
    ],
  },
  "sp:ten": {
    head: "TEN YEARS", t: "Ten years, and it is raining",
    d: (c, s, p) => "You had a table booked somewhere with cloth napkins. The river is over the road. You and " + F(p) + " are under the awning of a shop that sells rope, " + (c.kids.length ? "with a child's coat over both your heads" : "with one umbrella that does not open") + ".",
    a: [
      { t: "Dance", s: "There is no music.", e: (c, L, s, p) => { bond(p, 16); chron(c, { cat: "people", line: c.name, txt: c.name + " and " + p.name + ", ten years married, are seen dancing in the rain outside a rope shop." }); P(L, "The rope seller came out to complain, watched for a bit, and went back in. " + F(p) + " still cannot follow and you still cannot lead.", "e"); } },
      { t: "Tell them something you have never told anybody", e: (c, L, s, p) => { bond(p, 14); c.health = cl(c.health + 6); P(L, "It was about the first person you killed. " + F(p) + " had always known there was something, and had built a room around it, and now you were both in it.", "g"); } },
      { t: "Wait for the rain to stop", e: (c, L, s, p) => { bond(p, 3); P(L, "It stopped. The place had closed. You ate dumplings walking home, and it was fine.", "n"); } },
    ],
  },
  "sp:end": {
    head: "AT HOME", t: "There is a bag by the door",
    d: (c, s, p) => "It is not a large bag. “I am not angry,” " + F(p) + " says, and that is the worst part. “I counted. You have been here for nineteen evenings this year. I started counting because I wanted to be wrong.”",
    a: [
      { t: "Ask them to stay, and mean what it costs", s: (c, s, p) => oddsWord(odds(c, "int", 45, 20)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "int", 45, 20)); if (w) { p.rel = 46; c.spouse.last = c.year; c.standing = cl(c.standing - 8); P(L, "You gave back two postings the same afternoon, in front of " + them(c) + ". The bag stayed by the door for a week, and then somebody put it away.", "e"); } else part(c, L, p, F(p) + " listened to all of it. “That is what you should have said three years ago,” " + they(c) + " told you, gently, and picked up the bag."); } },
      { t: "Carry the bag to the gate", e: (c, L, s, p) => { remember(c, p.name, "You let me go kindly", 5); part(c, L, p, "You carried it as far as the corner. " + F(p) + " fixed your collar, out of habit, and you both noticed, and then " + they(c) + " went."); } },
      { t: "Let them go without a word", e: (c, L, s, p) => { remember(c, p.name, "You did not say anything", -6); c.health = cl(c.health - 8); part(c, L, p, "You were looking at a map. When you looked up the house was very tidy."); } },
    ],
  },
  "sp:grey": {
    head: "AT HOME", t: (c, s, p) => F(p) + " forgets the word for lamp",
    d: (c, s, p) => "It comes and goes. This morning " + F(p) + " knew the name of every dog on the street in the year you met, and asked you twice when you would be back from the war. There is still time. There is less of it than there was.",
    a: [
      { t: "Stop, and be there for it", s: "Give up the year.", e: (c, L, s, p) => { bond(p, 20); c.spouse.last = c.year; c.standing = cl(c.standing - 4); c.actions = Math.max(0, c.actions - 2); mark(c, c.name + " puts everything down to look after " + p.name + "."); P(L, "You learned all the names of the dogs. Some mornings " + F(p) + " introduced you to them.", "e"); } },
      { t: "Find the best medic alive", s: "¥50,000", can: (c) => c.ryo >= 50000, e: (c, L, s, p) => { c.ryo -= 50000; bond(p, 10); c.spouse.span = (c.spouse.span || 80) + 3; P(L, "She could not stop it. She could slow it. She told you both the truth, in small words, and would not take the last of the money.", "g"); } },
      { t: "Keep working. It is what you know how to do.", e: (c, L, s, p) => { bond(p, -8); P(L, "A neighbour sits with " + them(c) + ". You leave before it is light, so that you do not have to be asked when you are coming back.", "b"); } },
    ],
  },

  /* ---------- children ---------- */
  "kid:why": {
    head: "YOUR CHILD", t: (c, s, p) => F(p) + " asks what it is for",
    d: (c, s, p) => F(p) + " is " + p.age + ", " + TEMPERS[p.temper] + ", and has got hold of your headband. “Is it so that people know who you are,” " + kT(p) + " asks, “or so that they know whose you are?”",
    a: [
      { t: "“So they know who will come if they hurt me.”", e: (c, L, s, p) => { bond(p, 8); p.lean = "duty"; P(L, F(p) + " thought about it. “Would you come if they hurt me?” You said yes before the question was finished.", "g"); } },
      { t: "“Whose. You should know that before you want one.”", e: (c, L, s, p) => { bond(p, 6); p.lean = "own"; P(L, F(p) + " put it down very carefully, as if it were hot, and has not picked it up again.", "n"); } },
      { t: "“Give that here.”", e: (c, L, s, p) => { bond(p, -6); P(L, F(p) + " gave it to you. The next day there was one drawn on a strip of paper, tied round a doll.", "b"); } },
    ],
  },
  "kid:grad": {
    head: "YOUR CHILD", t: (c, s, p) => (gradAge(c) <= 9 ? "They have sent a headband. It is too big." : F(p) + " is old enough"),
    d: (c, s, p) => "The age here is " + ageWord(gradAge(c)) + ", and " + F(p) + " is " + p.age + ". The letter came this morning. " + (p.lean === "own" ? F(p) + " has read it and has not said anything, and is looking at you to see what your face does." : F(p) + " has read it out loud to you, twice, and once to the cat."),
    a: [
      { t: "Tie it on for them", e: (c, L, s, p) => { p.path = "shinobi"; p.grad = c.year; ask("teachKid", c, p, rr(4, 9)); bond(p, p.lean === "own" ? -2 : 12); P(L, "You had to double the knot. " + F(p) + " went down the street with " + kR(p) + " chin up so that it would not slip over " + kR(p) + " eyes.", "e"); chron(c, { cat: "people", line: c.name, txt: p.name + ", child of " + c.name + ", graduates at " + p.age + "." }); } },
      { t: "“You do not have to.”", e: (c, L, s, p) => { const out = p.lean === "own" || roll(30); p.grad = c.year; p.path = out ? "civilian" : "shinobi"; bond(p, 14); P(L, out ? "It was as if you had taken something heavy off " + kM(p) + ". " + F(p) + " is apprenticed to a bookbinder, and comes home with glue in " + kR(p) + " hair." : "“I know,” " + F(p) + " said. “That is why I want to.” " + F(p) + " tied it on without help.", "g"); } },
      { t: "Hold them back a year", s: "The tower will ask why.", e: (c, L, s, p) => { p.hold = c.year + 1; bond(p, p.lean === "duty" ? -10 : 6); c.standing = cl(c.standing - 3); P(L, p.lean === "duty" ? F(p) + " did not speak to you for a week, and then only to ask whether it was a year exactly." : "You wrote that " + F(p) + " had a cough. " + F(p) + " coughed at the clerk, very badly.", "n"); } },
    ],
  },
  "kid:blood": {
    head: "YOUR CHILD", t: (c, s, p) => F(p) + " came home quiet",
    d: (c, s, p) => F(p) + " is " + p.age + ". There was a job, and there was somebody in the way, and " + F(p) + " has washed " + kR(p) + " hands so many times that the knuckles have opened. " + F(p) + " wants to know if it is supposed to feel like this.",
    a: [
      { t: "“Yes. Be glad it does.”", e: (c, L, s, p) => { bond(p, 14); ask("teachKid", c, p, 3); P(L, F(p) + " slept in your doorway that night, like a much smaller child. Neither of you has mentioned it.", "e"); } },
      { t: "Tell them about yours", e: (c, L, s, p) => { bond(p, 18); c.health = cl(c.health - 3); P(L, "You had never told anybody in the family. " + F(p) + " listened to all of it, and then made the tea.", "e"); } },
      { t: "“You will get used to it.”", e: (c, L, s, p) => { bond(p, -8); ask("teachKid", c, p, 8); p.hard = true; P(L, "And " + kT(p) + " did. You were right. You have wondered since whether that was a thing to be right about.", "b"); } },
    ],
  },
  "kid:leave": {
    head: "YOUR CHILD", t: (c, s, p) => F(p) + " has something to tell you",
    d: (c, s, p) => (p.path === "civilian" ? F(p) + " has been offered a shop, two countries away, by somebody " + kT(p) + " would like you to meet. " : F(p) + " has been offered a mask. It does not have a name on the back, and " + kT(p) + " is not supposed to have told you. ") + F(p) + " is " + p.age + ", and has already decided. " + F(p) + " is telling you, and would like very much for you to be all right about it.",
    a: [
      { t: "Be all right about it", e: (c, L, s, p) => { bond(p, 16); if (p.path === "civilian") p.away = true; else { p.anbu = true; ask("teachKid", c, p, 8); } P(L, "You were very nearly convincing. " + F(p) + " hugged you anyway, hard, and for slightly too long.", "e"); } },
      { t: "Say what you are afraid of", e: (c, L, s, p) => { bond(p, 8); const stay = roll(35); if (!stay) { if (p.path === "civilian") p.away = true; else { p.anbu = true; ask("teachKid", c, p, 8); } } P(L, stay ? F(p) + " thought about it for a week, and stayed. You are not sure that you did the right thing." : "“I know,” " + F(p) + " said. “I learned it from you.” And went.", "n"); } },
      { t: "Forbid it", e: (c, L, s, p) => { bond(p, -28); if (p.path === "civilian") p.away = true; else { p.anbu = true; ask("teachKid", c, p, 8); } P(L, F(p) + " went anyway. You have forbidden people to do things for a living, and none of them ever looked at you like that.", "b"); } },
    ],
  },
});

const mark = (c, txt, big) => chron(c, { cat: "people", line: c.name, big: !!big, txt });
function part(c, L, p, txt) {
  c.exes = (c.exes || []).concat([p.name]); c.spouse = null; c.health = cl(c.health - 6);
  mark(c, c.name + " and " + p.name + " part, after " + Math.max(1, c.year - (p.since || c.year)) + " years.");
  P(L, txt, "b");
}

onYear("the marriage", (c, L) => {
  const s = spouseSetup(c); if (!s || c.watching) return;
  s.age += 1; const yrs = c.year - s.since; const away = c.year - (s.last || s.since);
  /* time you do not give it is time it loses */
  if (away >= 2) s.rel = cl(s.rel - Math.min(5, away) - (s.want === "home" ? 1 : 0) - (c.war ? 1 : 0)); else s.rel = cl(s.rel + 1);
  if (s.age >= 60 && s.age >= (s.span || (s.span = rr(68, 92))) && roll(35)) {
    const nm = s.name; mark(c, nm + ", who was married to " + c.name + " for " + yrs + " years, dies at home at " + s.age + ".", true);
    c.widowed = { name: nm, y: c.year }; c.spouse = null; loss(c, L, nm, { g: isF(c) ? "f" : "m", how: "natural" });
    P(L, F({ name: nm }) + " died in the night, in " + their(c) + " own bed, after " + yrs + " years. You sat there until somebody came to open the shutters. Every cupboard in the kitchen was open.", "b"); c.health = cl(c.health - 10); return;
  }
  if (s.rel <= 16) { queueScene(c, "sp:end", { name: s.name }); return; }
  const once = (k, when) => { s.seen = s.seen || []; if (!when || s.seen.includes(k)) return false; if (!queueScene(c, k, { name: s.name })) return false; s.seen.push(k); return true; };
  if (once("sp:first", yrs >= 1 && yrs <= 4)) return;
  if (once("sp:ten", yrs >= 10 && yrs <= 13 && s.rel >= 35)) return;
  if (once("sp:dark", c.health <= 42 && c.rank >= 2 && c.age < 60)) return;
  if (once("sp:grey", s.age >= 64 && roll(18))) return;
  if (once("sp:letter", yrs >= 3 && s.rel < 70 && roll(14))) return;
});

onYear("the children", (c, L) => {
  if (c.watching) return;
  (c.kids || []).forEach((k) => {
    if (k.dead) return;
    if (!k.temper) k.temper = freshPick(Object.keys(TEMPERS), k.name);
    /* children from saves made before the law could move */
    if (!k.grad && k.age > 13 && !k.hold) { k.grad = c.year; k.path = k.path || "shinobi"; }
    k.seen = k.seen || [];
    const once = (key, when) => { if (when && !k.seen.includes(key) && queueScene(c, key, { name: k.name })) k.seen.push(key); };
    once("kid:why", k.age >= 4 && k.age <= 7);
    if (!k.grad && k.age >= gradAge(c) && (!k.hold || c.year >= k.hold)) {
      if (!queueScene(c, "kid:grad", { name: k.name }) && k.age >= gradAge(c) + 2) { k.grad = c.year; k.path = "shinobi"; P(L, k.name + " graduated and took a forehead protector.", "e"); }
    }
    once("kid:blood", k.path === "shinobi" && k.age >= 13 && k.age <= 19 && roll(35));
    once("kid:leave", k.age >= 18 && k.age <= 26 && roll(22));
    if (k.path === "civilian") k.pw = Math.min(k.pw, 24);
  });
});
