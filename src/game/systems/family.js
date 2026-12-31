/* A marriage that is lived in, and children who turn into somebody.
   c.spouse grows: want (what they hope the marriage will be), home (years you were there),
   last (the year you last gave it time). c.kids[i] grows: temper, path. */
import { P, cl, freshPick, loss, money, pick, roll, rr } from "../core/helpers.js";
import "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import "../world/incidents.js";
import { isWoman } from "../data/looks.js";
import { F, bond } from "./arcs.js";
import { ageWord, gradAge } from "./gradlaw.js";
import { odds, oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";
import { ask, onYear } from "./registry.js";

/* ---------- what a husband or wife wants ---------- */
export const WANTS = {
  home: { n: "you at home", mem: "You stayed at home for a whole season because I had asked", d: "Wants you to be at home more often than away.", act: "Be home for the whole of a season", said: "You came home before dark every evening for a whole season, and you spent all of them together." },
  craft: { n: "a workshop, and work of one's own", mem: "You built me a workshop", d: "Wants a workshop and to be known for good work.", act: "Build them the workshop", cost: 30000, said: "You built the workshop, and put up the shelves yourself. They are not level, but nobody wants them changed." },
  road: { n: "to see the sea", mem: "You took me to see the sea", d: "Has never been further than the second bridge and has a list of places to see.", act: "Cross something off the list", cost: 20000, said: "You traveled to the sea together for nine days. Neither of you had seen it before." },
  quiet: { n: "somewhere quiet", mem: "You bought the old house by the river for me", d: "Wants a house where you cannot see the village wall.", act: "Look at a house by the river", cost: 45000, said: "You bought an old house by the river. It needs a new floor, and you have started to repair it together." },
  family: { n: "a full house", mem: "You invited thirty people because I wanted a full house", d: "Wants a house full of people.", act: "Fill the house for a festival", cost: 12000, said: "You invited thirty people for a festival. It was loud, a door was broken, and everybody stayed until morning." },
};
/* who they are says it. Only for somebody from an old life, of whom nothing is known, it follows from who you are */
const isF = (c, q = c.spouse) => { const g = q && (q.gender || q.g); return g ? g === "f" : q && q.name ? isWoman(q.name) : c.gender !== "f"; };
const they = (c) => (isF(c) ? "she" : "he"), them = (c) => (isF(c) ? "her" : "him"), their = (c) => (isF(c) ? "her" : "his");

export function spouseSetup(c) {
  const s = c.spouse; if (!s || s.want) return s;
  s.want = freshPick(Object.keys(WANTS), s.name + (c.birthYear || 0));
  s.since = s.since || c.year; s.last = c.year; s.done = 0; s.age = s.age || Math.max(16, c.age + rr(-3, 3));
  return s;
}
export const marriageWord = (s) => (s.rel >= 85 ? "Happy" : s.rel >= 65 ? "Good, most of the time" : s.rel >= 45 ? "Not as close as it used to be" : s.rel >= 25 ? "Polite" : "Distant");

/* what you can do with a year of it. cost true means it uses an action. */
export const HOME_ACTS = {
  evening: { l: (c) => "Stay in with " + F(c.spouse), s: () => "Spend some evenings at home together. You both feel better for it.", can: () => true,
    go: (c, L) => { bond(c.spouse, rr(5, 9) + (c.spouse.want === "home" ? 4 : 0)); c.health = cl(c.health + 4); P(L, pick([F(c.spouse) + " played shogi with you every evening for a week and won most of the games.", "You cooked for both of you. It was not very good, but " + F(c.spouse) + " ate all of it and thanked you.", "The mission desk sent for you one evening. " + F(c.spouse) + " told the messenger that you were not at home, and you stayed in together.", "You were so tired that you fell asleep at the table. When you woke up, somebody had put a blanket over you."]), "g"); } },
  want: { l: (c) => WANTS[c.spouse.want].act, s: (c) => "What " + they(c) + " wants: " + WANTS[c.spouse.want].n + "." + (WANTS[c.spouse.want].cost ? " " + money(WANTS[c.spouse.want].cost) + "." : ""), can: (c) => (c.spouse.done || 0) < 2 && c.ryo >= (WANTS[c.spouse.want].cost || 0),
    go: (c, L) => { const s = c.spouse, w = WANTS[s.want]; c.ryo -= w.cost || 0; s.done = (s.done || 0) + 1; bond(s, 16); remember(c, s.name, w.mem, 7); P(L, s.done > 1 ? "You did it again, and it was as good as the first time. " + F(s) + " was very happy about it." : w.said, "e"); if (s.done === 1) chron(c, { cat: "people", line: c.name, txt: c.name + " gives " + s.name + " " + w.n + "." }); /* a workshop and a house are built once. After that somebody wishes for something else */ if (["craft", "quiet"].includes(s.want)) { s.had = (s.had || []).concat([s.want]); s.want = pick(Object.keys(WANTS).filter((k) => !s.had.includes(k))); s.done = 0; } } },
  talk: { l: (c) => "Talk about what is wrong between you", s: (c) => oddsWord(odds(c, "int", 35, 15)), can: (c) => c.spouse.rel < 50,
    go: (c, L) => { const w = tryOdds(odds(c, "int", 35, 15)); bond(c.spouse, w ? rr(16, 24) : -4); P(L, w ? "You talked for most of a night about everything that had gone wrong. It is not solved, but you understand each other again." : "The talk turned into an argument about whose fault it is. " + F(c.spouse) + " was hurt, and so were you.", w ? "g" : "b"); } },
};
export function homeAct(c, L, k) { spouseSetup(c); c.spouse.last = c.year; c.spouse.home = (c.spouse.home || 0) + 1; HOME_ACTS[k].go(c, L); }

/* why there is not going to be another one this year, or null */
export function kidBlock(c) { const live = (c.kids || []).filter((k) => !k.dead); return c.spouse && c.spouse.gender && c.spouse.gender === c.gender ? "The two of you can take in a child, under Wards" : c.age < 16 ? "You are too young" : c.age > 55 || (c.spouse && c.spouse.age > 55) ? "You are too old for another child" : live.length >= 6 ? "Six children are enough for one house" : live.some((k) => k.age < 2 && !k.relative) ? "Your youngest is not two years old yet" : null; }

/* ---------- mending things with a grown child ---------- */
export function kidMend(c, L, i) {
  const k = c.kids[i]; if (!k) return;
  const o = odds(c, "int", 40, 10);
  if (tryOdds(o)) { c.mended = (c.mended || 0) + 1; k.estranged = false; k.bond = 45; P(L, "You went to see " + F(k) + " and apologized. After a while " + F(k) + " let you come in.", "e"); chron(c, { cat: "people", line: c.name, txt: c.name + " and " + k.name + " are speaking again." }); }
  else { k.bond = cl((k.bond || 10) + 5); P(L, F(k) + " talked to you at the door for a while. It is better than last time.", "n"); }
}

const kT = (k) => (k.gender === "f" ? "she" : "he"), kM = (k) => (k.gender === "f" ? "her" : "him"), kR = (k) => (k.gender === "f" ? "her" : "his");
const TEMPERS = { bold: "climbs things", soft: "brings things home", sharp: "asks why", still: "watches" };

scenes({
  /* ---------- the marriage ---------- */
  "sp:first": {
    head: "THE FIRST YEAR", t: "What are we to each other?",
    d: (c, s, p) => "You have been married for a year. Last night " + F(p) + " asked you what you had hoped for when you got married, and would like an honest answer.",
    a: (c) => [
      { t: "“Somewhere to come back to.”", e: (c2, L, s, p) => { bond(p, 8); P(L, F(p) + " liked that answer, and told you what " + they(c2) + " would like most: " + WANTS[spouseSetup(c2).want].n + ".", "g"); } },
      { t: "“What do you want it to be?”", e: (c2, L, s, p) => { bond(p, 14); P(L, F(p) + " wants " + WANTS[spouseSetup(c2).want].n + ". " + F(p) + " had been thinking about it for a long time, and was very glad that you had asked.", "e"); } },
      { t: "“I hadn't thought about it.”", e: (c2, L, s, p) => { bond(p, -6); P(L, "You were honest about it. " + F(p) + " was disappointed, and told you what the answer should have been: " + WANTS[spouseSetup(c2).want].n + ".", "n"); } },
    ],
  },
  "sp:dark": {
    head: "AT HOME", t: (c, s, p) => F(p) + " has been waiting for you",
    d: (c, s, p) => "The hospital had told " + them(c) + " that you might not survive. That was eleven days ago. Now you have come home, and " + F(p) + " is still awake at the table. " + F(p) + " asks whether you go on dangerous missions because you have to or because you want to.",
    a: [
      { t: "“Want.”", s: "It is the truth, and you have never admitted it.", e: (c, L, s, p) => { bond(p, 6); c.spouse.knows = true; P(L, "“Thank you for telling me the truth,” " + F(p) + " said. It did not solve anything, but you both know now what you are talking about.", "n"); } },
      { t: "Promise to take fewer", s: "Your standing goes down a little, and your marriage gets better.", e: (c, L, s, p) => { bond(p, 18); c.standing = cl(c.standing - 5); c.health = cl(c.health + 10); c.spouse.last = c.year; P(L, "You turned down the next two missions and stayed at home. " + F(p) + " noticed it and was grateful.", "g"); } },
      { t: "“Somebody has to.”", e: (c, L, s, p) => { bond(p, -14); P(L, "“Yes,” " + F(p) + " said. “But it doesn't always have to be you.” You did not agree, and you went to bed without talking.", "b"); } },
    ],
  },
  "sp:letter": {
    head: "AT HOME", t: "A letter from an old love",
    d: (c, s, p) => F(p) + " has received a letter from somebody " + they(c) + " was in love with before you met. It is lying on the table, where you can see it. " + F(p) + " has not said anything about it, and seems to be waiting for you to ask.",
    a: [
      { t: "Ask", e: (c, L, s, p) => { bond(p, 12); P(L, "You asked. It was a farewell letter: the man is dying, and he wanted to say goodbye. " + F(p) + " cried, and you stayed up together.", "e"); } },
      { t: "Leave it there", e: (c, L, s, p) => { bond(p, -8); P(L, "You did not ask about it, and after four days the letter was gone. You both know that you saw it.", "b"); } },
      { t: "Read it", s: "You are trained to open letters without being noticed.", e: (c, L, s, p) => { const w = roll(50); bond(p, w ? -4 : -18); P(L, w ? "It was a farewell letter from somebody who is dying. You put it back and never said that you had read it." : "You read it and put it back, but " + F(p) + " noticed it. You had once taught " + them(c) + " how to tell when a letter has been opened.", "b"); } },
    ],
  },
  "sp:ten": {
    head: "TEN YEARS", t: "Your tenth wedding anniversary",
    d: (c, s, p) => "You had wanted to go out for dinner to celebrate it, but it is raining hard. You and " + F(p) + " are standing under the roof of a shop and waiting, " + (c.kids.length ? "with a child between you" : "without an umbrella") + ".",
    a: [
      { t: "Dance", s: "There is no music.", e: (c, L, s, p) => { bond(p, 16); chron(c, { cat: "people", line: c.name, txt: c.name + " and " + p.name + ", ten years married, are seen dancing in the rain." }); P(L, "You danced in the rain in front of the shop until the owner came out to look. " + F(p) + " laughed the whole time.", "e"); } },
      { t: "Tell {him} something you have never told anybody", e: (c, L, s, p) => { bond(p, 14); c.health = cl(c.health + 6); P(L, "You told the story of the first person you ever killed. " + F(p) + " had always known that there was something you could not talk about, and was glad that you finally did.", "g"); } },
      { t: "Wait for the rain to stop", e: (c, L, s, p) => { bond(p, 3); P(L, "You waited so long that the restaurant had closed. You bought dumplings on the way home and ate them together.", "n"); } },
    ],
  },
  "sp:end": {
    head: "AT HOME", t: "{He} wants to leave you",
    d: (c, s, p) => "There is a packed bag by the door. “I'm not angry,” " + F(p) + " says. “But you were at home for only nineteen evenings this year. I counted them.”",
    a: [
      { t: "Ask {him} to stay, and mean what it costs", s: (c, s, p) => oddsWord(odds(c, "int", 45, 20)), e: (c, L, s, p) => { const w = tryOdds(odds(c, "int", 45, 20)); if (w) { p.rel = 46; c.spouse.last = c.year; c.standing = cl(c.standing - 8); P(L, "You gave back two postings on the same day and promised to be at home more often. " + F(p) + " stayed, and unpacked the bag a week later.", "e"); } else part(c, L, p, F(p) + " listened to you and said that it came too late. “You should have said that three years ago,” " + they(c) + " told you, and left."); } },
      { t: "Carry the bag to the gate", e: (c, L, s, p) => { remember(c, p.name, "You carried my bag to the gate on the day I left you", 5); part(c, L, p, "You carried the bag to the corner of the street. " + F(p) + " thanked you for not making it harder, said goodbye, and left."); } },
      { t: "Let {him} go without a word", e: (c, L, s, p) => { remember(c, p.name, "I told you that I was leaving, and you did not say a word", -6); c.health = cl(c.health - 8); part(c, L, p, "You did not say anything, and went on working. When you looked up, you were alone in the house."); } },
    ],
  },
  "sp:gray": {
    head: "AT HOME", t: (c, s, p) => F(p) + " is losing memories",
    d: (c, s, p) => "It is worse on some days than on others. This morning " + F(p) + " asked you twice when you would be back from the war, which ended long ago. The medics say that it will get worse.",
    a: [
      { t: "Stop, and be there for it", s: "You give up the rest of the year.", e: (c, L, s, p) => { bond(p, 20); c.spouse.last = c.year; c.standing = cl(c.standing - 4); c.actions = Math.max(0, c.actions - 2); mark(c, c.name + " stays at home to look after " + p.name + "."); P(L, "You stayed at home for the rest of the year. On some mornings " + F(p) + " did not know who you were, and you introduced yourself again.", "e"); } },
      { t: "Find the best medic alive", s: "¥50,000", can: (c) => c.ryo >= 50000, e: (c, L, s, p) => { c.ryo -= 50000; bond(p, 10); c.spouse.span = (c.spouse.span || 80) + 3; P(L, "You found the best medic in the country. She said that it cannot be cured, but her medicine slows it down.", "g"); } },
      { felt: "me ashamed,p sad", t: "Go on working as before", e: (c, L, s, p) => { bond(p, -8); P(L, "A neighbor looks after " + them(c) + " while you work. You leave the house before it is light, so that you do not have to say goodbye.", "b"); } },
    ],
  },

  /* ---------- children ---------- */
  "kid:why": {
    head: "YOUR CHILD", t: (c, s, p) => F(p) + " asks what a headband is for",
    d: (c, s, p) => F(p) + " is " + p.age + ", " + TEMPERS[p.temper] + ", and is holding your headband. “Is it so that people know who you are,” " + kT(p) + " asks, “or so that they know who you belong to?”",
    a: [
      { t: "“So that people know who will come if somebody hurts me.”", e: (c, L, s, p) => { bond(p, 8); p.lean = "duty"; P(L, F(p) + " asked whether you would come as well if somebody hurt a child. You said yes at once.", "g"); } },
      { t: "“So that they know who I belong to. Think about that before you want one.”", e: (c, L, s, p) => { bond(p, 6); p.lean = "own"; P(L, F(p) + " put the headband down again, and has asked about other jobs since then.", "n"); } },
      { t: "“That isn't a toy. Give it back.”", e: (c, L, s, p) => { bond(p, -6); P(L, F(p) + " gave it back. The next day you found a doll with a paper headband that looked like yours.", "b"); } },
    ],
  },
  "kid:grad": {
    head: "YOUR CHILD", t: (c, s, p) => (gradAge(c) <= 9 ? "Your child may graduate now" : F(p) + " may graduate now"),
    d: (c, s, p) => "Children here become Genin at the age of " + ageWord(gradAge(c)) + ", and " + F(p) + " is " + p.age + ". The Academy has sent a letter. " + (p.lean === "own" ? F(p) + " has read it, does not look happy, and wants to know what you think about it." : F(p) + " has read it aloud to you twice and is very excited."),
    a: [
      { t: "Tie it on for {him}", e: (c, L, s, p) => { p.path = "shinobi"; p.grad = c.year; ask("teachKid", c, p, rr(4, 9)); bond(p, p.lean === "own" ? -2 : 12); P(L, "You tied the headband on for the first time. It was too large. " + F(p) + " walked down the street with " + kR(p) + " head held high so that it would not slip over " + kR(p) + " eyes.", "e"); chron(c, { cat: "people", line: c.name, txt: p.name + ", child of " + c.name + ", graduates at " + p.age + "." }); } },
      { t: "“You don't have to do this.”", e: (c, L, s, p) => { const out = p.lean === "own" || roll(30); p.grad = c.year; p.path = out ? "civilian" : "shinobi"; bond(p, 14); P(L, out ? "You could see that it was a relief for " + kM(p) + ". " + F(p) + " is learning to be a bookbinder now, and comes home with glue in " + kR(p) + " hair." : "“I know,” " + F(p) + " said. “But I want to.” " + F(p) + " put on the headband without your help.", "g"); } },
      { t: "Hold {him} back a year", s: "The council will ask you why.", e: (c, L, s, p) => { p.hold = c.year + 1; bond(p, p.lean === "duty" ? -10 : 6); c.standing = cl(c.standing - 3); P(L, p.lean === "duty" ? F(p) + " did not speak to you for a week." : "You told the Academy that " + F(p) + " was ill. " + F(p) + " was relieved, and has one more year.", "n"); } },
    ],
  },
  "kid:blood": {
    head: "YOUR CHILD", t: (c, s, p) => F(p) + " has killed somebody",
    d: (c, s, p) => F(p) + " is " + p.age + ". On the last mission somebody attacked the squad, and " + F(p) + " killed him. Since then " + kT(p) + " has not been able to sleep. " + F(p) + " asks you whether it is normal to feel like this.",
    a: [
      { t: "“Yes. Be glad it does.”", e: (c, L, s, p) => { bond(p, 14); ask("teachKid", c, p, 3); P(L, F(p) + " cried, and slept in your room that night.", "e"); } },
      { t: "Talk about the first time you killed somebody", e: (c, L, s, p) => { bond(p, 18); c.health = cl(c.health - 3); P(L, "You had never told anybody in the family about it. " + F(p) + " listened to all of it and felt less alone.", "e"); } },
      { t: "“You'll get used to it.”", e: (c, L, s, p) => { bond(p, -8); ask("teachKid", c, p, 8); p.hard = true; P(L, "And " + kT(p) + " did get used to it, more quickly than you had expected. You are not sure that this is good.", "b"); } },
    ],
  },
  "kid:leave": {
    head: "YOUR CHILD", t: (c, s, p) => F(p) + " wants to leave home",
    d: (c, s, p) => (p.path === "civilian" ? F(p) + " has been offered a shop two countries away by somebody " + kT(p) + " is in love with. " : F(p) + " has been asked to join the ANBU. It is supposed to be a secret, but " + kT(p) + " wanted you to know. ") + F(p) + " is " + p.age + ", and has already decided. " + F(p) + " hopes that you will agree.",
    a: [
      { t: "Be all right about it", e: (c, L, s, p) => { bond(p, 16); if (p.path === "civilian") p.away = true; else { p.anbu = true; ask("teachKid", c, p, 8); } P(L, "You gave your blessing, although you were worried. " + F(p) + " hugged you for a long time and left happy.", "e"); } },
      { t: "Say what you are afraid of", e: (c, L, s, p) => { bond(p, 8); const stay = roll(35); if (!stay) { if (p.path === "civilian") p.away = true; else { p.anbu = true; ask("teachKid", c, p, 8); } } P(L, stay ? F(p) + " thought about it for a week and stayed. You are not sure that this was right." : "“I'm afraid of that too,” " + F(p) + " said, and went.", "n"); } },
      { t: "Forbid it", e: (c, L, s, p) => { bond(p, -28); if (p.path === "civilian") p.away = true; else { p.anbu = true; ask("teachKid", c, p, 8); } P(L, F(p) + " went anyway, and you parted in anger.", "b"); } },
    ],
  },
});

const mark = (c, txt, big) => chron(c, { cat: "people", line: c.name, big: !!big, txt });
function part(c, L, p, txt) {
  c.exes = (c.exes || []).concat([p.name]); c.parted = { ...(c.parted || {}), [p.name]: c.year }; c.spouse = null; ask("parted", c, p); c.health = cl(c.health - 6);
  mark(c, c.name + " and " + p.name + " part, after " + Math.max(1, c.year - (p.since || c.year)) + " years.");
  P(L, txt, "b");
}

onYear("the marriage", (c, L) => {
  const s = spouseSetup(c); if (!s || c.watching) return;
  s.age += 1; const yrs = c.year - s.since; const away = c.year - (s.last || s.since);
  /* time you do not give it is time it loses */
  if (away >= 2) s.rel = cl(s.rel - Math.min(5, away) - (s.want === "home" ? 1 : 0) - (c.war ? 1 : 0)); else s.rel = cl(s.rel + 1);
  if (s.age >= 60 && s.age >= (s.span || (s.span = rr(68, 92))) && roll(35)) {
    const nm = s.name, fem = isF(c), own = their(c); mark(c, nm + ", who was married to " + c.name + " for " + yrs + " years, dies at home at " + s.age + ".", true);
    c.widowed = { name: nm, y: c.year }; c.spouse = null; loss(c, L, nm, { g: fem ? "f" : "m", how: "natural" });
    P(L, F({ name: nm }) + " died peacefully at night, in " + own + " own bed. You had been married for " + yrs + " years, and you were there.", "b"); c.health = cl(c.health - 10); return;
  }
  if (s.rel <= 16) { queueScene(c, "sp:end", { name: s.name }); return; }
  const once = (k, when) => { s.seen = s.seen || []; if (!when || s.seen.includes(k)) return false; if (!queueScene(c, k, { name: s.name })) return false; s.seen.push(k); return true; };
  if (once("sp:first", yrs >= 1 && yrs <= 4)) return;
  if (once("sp:ten", yrs >= 10 && yrs <= 13 && s.rel >= 35)) return;
  if (once("sp:dark", c.health <= 42 && c.rank >= 2 && c.age < 60)) return;
  if (once("sp:gray", s.age >= 64 && roll(18))) return;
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
      if (!queueScene(c, "kid:grad", { name: k.name }) && k.age >= gradAge(c) + 2) { k.grad = c.year; k.path = "shinobi"; P(L, k.name + " graduated and became a Genin.", "e"); }
    }
    once("kid:blood", k.path === "shinobi" && k.age >= 13 && k.age <= 19 && roll(35));
    once("kid:leave", k.age >= 18 && k.age <= 26 && roll(22));
    if (k.path === "civilian") k.pw = Math.min(k.pw, 24);
  });
});
