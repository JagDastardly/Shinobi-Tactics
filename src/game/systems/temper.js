/* Temperament: the choice at four, and what it opens afterward. The twelve are in data/gifts.js.
   A choice with temper: "<id>" is only there for somebody like that, and one with way: "<id>" only for somebody who holds
   that Ninja Way. modals/scene.jsx says which it was. To add a moment: a scene below, and its key in MOMENTS. */
import { P, cl, pick, roll } from "../core/helpers.js";
import { TEMPERS, TRAITS } from "../data/gifts.js";
import { ask, onYear } from "./registry.js";
import { free } from "../core/leads.js";
import { queueScene, scenes } from "./scenes.js";
import { fits, isLike, secondOf, setTemper, temperOf, temperPick } from "./nature.js";
import { usualTempers } from "../core/home.js";
import { remember } from "../world/memory.js";
import { holds } from "./nindo.js";
import { F } from "./arcs.js";

const st = (c, k, n) => { c.stats[k] = cl(c.stats[k] + n); };
export function askTemper(c) { if (temperOf(c)) { if (!c.temperTwo) c.temperAsk = null; return; } if (!c.temperAsk) c.temperAsk = temperPick(null, usualTempers(c), c.child && c.child.l); }
export function chooseTemper(c, L, id) {
  if (c.temperTwo) { c.temperAsk = null; c.temperTwo = 2; if (!id) { P(L, "You are " + TRAITS[temperOf(c)].n.toLowerCase() + ", and that describes you well enough.", "n"); return; } if (!TRAITS[id] || !TRAITS[id].temper) return; c.traits.push({ id, lv: 0, xp: 0, y: c.age, from: "second" }); P(L, "People have noticed another side of you. You are " + TRAITS[temperOf(c)].n.toLowerCase() + ", and you are " + TRAITS[id].n.toLowerCase() + " too. " + TRAITS[id].d, "e"); return; }
  if (!TRAITS[id] || !TRAITS[id].temper) return; const had = temperOf(c); setTemper(c, id); c.temperAsk = null; /* the Inner Mind begins now, and what you did before is in it */ if (!had) ask("firstYears", c); if (!had) P(L, "You are " + TRAITS[id].n.toLowerCase() + ". " + TRAITS[id].d, "e"); }
/* the second side shows at fourteen. What you did as a child and since then, how you were raised, and where you live make some of them likelier. c.temperTwo: 1 asked, 2 answered */
export const SECOND = 14;
export function tends(c) {
  const t = {}, add = (l, n) => l.forEach((k) => { t[k] = (t[k] || 0) + n; }), q = (c.child && c.child.t) || {}; add(TEMPERS, 1); add(usualTempers(c), 1.5); add(c.tends || [], 5);
  add(["reckless", "blunt"], Math.min(3, (q.bold || 0) * 0.35)); add(["gentle", "merciful", "loyal"], Math.min(3, (q.kind || 0) * 0.3)); add(["curious", "suspicious", "greedy"], Math.min(3, (q.sharp || 0) * 0.3)); add(["patient", "stubborn"], Math.min(3, (q.quiet || 0) * 0.35));
  add(["charming"], Math.min(3, (c.talked || 0))); add(["reckless", "jealous"], Math.min(2, (c.kills || 0) * 0.1)); add(["stubborn"], Math.min(2, c.losses || c.brinks || 0)); return t;
}
export function secondPick(c) { const t = tends(c), a = temperOf(c); return TEMPERS.filter((k) => fits(a, k)).map((k) => [k, Math.random() ** (1 / t[k])]).sort((x, y) => y[1] - x[1]).slice(0, 3).map((x) => x[0]); }

const talk = (c, n) => { c.talked = (c.talked || 0) + (n || 1); };
scenes({
  "tm:purse": { who: false, head: "ON THE ROAD", t: "Somebody has lost a purse", d: "There is a heavy purse in the road with a name stitched into it. You do not know the name, and nobody else is on the road.",
    a: [{ t: "Hand it in at the next town", s: "Standing +3", e: (c, L) => { c.standing = cl(c.standing + 3); P(L, "You handed the purse in at the next town. Three weeks later its owner sent you a basket of pears.", "g"); } },
      { t: "Leave it where it is", e: (c, L) => { P(L, "You left the purse where it was, and only moved it out of the way of the carts.", "n"); } },
      { t: "Keep it", temper: "greedy", s: "¥18,000", e: (c, L) => { c.ryo += 18000; P(L, "You kept the purse. There was ¥18,000 in it.", "g"); } },
      { t: "Wait, and see who comes back for it", temper: "patient", s: "It may take all day.", e: (c, L) => { st(c, "int", 2); c.standing = cl(c.standing + 5); P(L, "You waited, and a girl of nine came back along the road, looking for it. It was all the money that her family had. She will never forget you.", "e"); } }] },
  "tm:door": { who: false, kage: false, head: "IN THE TOWER", t: "A door that is usually locked", d: "The door to the closed part of the archive is not locked today. A lamp is burning inside, and nobody is there.",
    a: [{ t: "Close it, and go and tell somebody", e: (c, L) => { c.standing = cl(c.standing + 2); P(L, "You closed the door and told the archivist, who thanked you twice.", "n"); } },
      { t: "Go in", temper: "curious", s: "Two years of somebody else's notes.", e: (c, L) => { st(c, "int", 3); st(c, "con", 1); if (c.study) c.study.put = (c.study.put || 0) + 14; P(L, "You went in and read for an hour. Somebody had already solved the problem that you have been working on since the spring.", "e"); } },
      { t: "Copy what you can", way: "knowledge", s: "{He} would not like it.", e: (c, L) => { st(c, "nin", 3); st(c, "int", 2); c.standing = cl(c.standing - 3); P(L, "You copied eleven pages, and you have been using them ever since.", "e"); } },
      { t: "Look at the hinges first", temper: "suspicious", s: "Something is off.", e: (c, L) => { st(c, "gen", 2); c.standing = cl(c.standing + 7); P(L, "The hinges had been oiled that same day. You hid nearby, and at midnight a thief came for one of the scrolls. The ANBU would like to know how you knew.", "e"); } }] },
  "tm:fight": { who: false, head: "OUTSIDE THE TAVERN", t: "Two men are beating up a clerk", d: "Two big men have a clerk up against a wall. Everybody in the street is pretending not to see it.",
    a: [{ t: "Fetch the watch", e: (c, L) => { P(L, "You called the guard, but when they came it was already over, and the clerk had been hurt.", "n"); } },
      { t: "Step in", s: "Health −6", e: (c, L) => { c.health = cl(c.health - 6); c.standing = cl(c.standing + 4); st(c, "tai", 1); P(L, "You stepped in. You were hit once, and they were hit more often than that, and left.", "g"); } },
      { t: "Say what they are, out loud, by name", temper: "blunt", e: (c, L) => { talk(c); c.standing = cl(c.standing + 6); P(L, "You know the mother of one of them, and you said aloud what she would think of him. The whole street was looking by then, and they left.", "e"); } },
      { t: "Buy all three of them a drink", temper: "charming", e: (c, L) => { talk(c); c.standing = cl(c.standing + 4); c.ryo = Math.max(0, c.ryo - 900); P(L, "You bought all three of them a drink. It turned out that they were quarreling about a small debt. By the second round they were playing cards together.", "e"); } },
      { t: "Hit the big one with the bench", temper: "reckless", s: "Health −12", e: (c, L) => { c.health = cl(c.health - 12); st(c, "str", 2); st(c, "tai", 2); P(L, "You hit the bigger one with a bench, and it broke. You are not allowed in the tavern until spring.", "g"); } }] },
  "tm:prisoner": { who: false, head: "THE CELL UNDER THE GATE", t: "A prisoner asks for water", d: "He killed a man you knew. He asks as if he does not expect to get any.",
    a: [{ t: "Bring it", e: (c, L) => { c.health = cl(c.health + 2); P(L, "You brought him the water. He drank all of it and thanked you.", "n"); } },
      { t: "Walk on", e: (c, L) => { P(L, "You walked on. He did not ask again, and you thought about it for a week.", "n"); } },
      { t: "Bring it, and sit down", temper: "merciful", s: "He may talk.", e: (c, L) => { talk(c); st(c, "int", 2); c.standing = cl(c.standing + 5); P(L, "You brought him the water and sat down. He talked about his brother until it was dark, and in the end he told you who had paid him for the murder.", "e"); } },
      { t: "Tell him what he took from people", temper: "gentle", s: "Without raising your voice.", e: (c, L) => { talk(c); c.health = cl(c.health + 4); P(L, "You told him who the dead man had been, and what his family is like. The next day he confessed to everything.", "e"); } },
      { t: "Ask who he learned it from", way: "strength", e: (c, L) => { st(c, "tai", 2); st(c, "nin", 2); P(L, "You asked him who had taught him to fight. He laughed and showed you how one of his counters works, and you can use it now.", "g"); } }] },
  "tm:beaten": { who: false, head: "THE TRAINING GROUND", t: "Somebody younger has just beaten your time", d: "They were a lot faster than you were, and they are looking for somebody to tell. You are the only other person there.",
    a: [{ t: "Tell {him} well done", e: (c, L) => { c.standing = cl(c.standing + 2); P(L, "You told them that they had done well. They turned red and ran home to tell somebody.", "g"); } },
      { t: "Run it again until it is yours", temper: "jealous", s: "Health −5", e: (c, L) => { c.health = cl(c.health - 5); st(c, "spd", 4); P(L, "You ran until it was dark and fell twice, but the record is yours again. You have not told anybody.", "e"); } },
      { t: "Do it again tomorrow. And the day after", temper: "stubborn", e: (c, L) => { st(c, "spd", 2); st(c, "str", 2); P(L, "You ran every day until the end of the month, and by then you were much faster than both of the old times.", "e"); } },
      { t: "Ask {him} to show you how", way: "wrong", e: (c, L) => { st(c, "spd", 3); c.standing = cl(c.standing + 2); P(L, "They showed you what they do differently. You have been putting your left foot down wrong for years.", "e"); } }] },
  "tm:wall": { who: false, kage: false, head: "ON WATCH", t: "Four hours until dawn", d: "There is probably nobody out there. The other guard went to make tea and has been gone for a long time.",
    a: [{ t: "Stay where you are", e: (c, L) => { st(c, "int", 1); P(L, "You stayed at your post. The other guard came back with cold tea, and nothing happened all night.", "n"); } },
      { t: "Walk the whole wall by yourself", way: "village", s: "Health −3", e: (c, L) => { c.health = cl(c.health - 3); c.standing = cl(c.standing + 8); P(L, "You walked the whole wall alone. On the north side you caught somebody who was cutting through the wire.", "e"); } },
      { t: "Go and look for him", temper: "loyal", e: (c, L) => { c.standing = cl(c.standing + 5); st(c, "spd", 1); P(L, "You went to look for the other guard and found him at the bottom of the stairs with a broken leg. He had been shouting, but nobody had heard him.", "e"); } },
      { t: "Do your forms on the parapet", way: "teacher", e: (c, L) => { st(c, "tai", 3); P(L, "You practiced on top of the wall, right next to the drop, until it was light. Your balance is better for it.", "g"); } }] },
  "tm:cards": { who: false, head: "A LONG WAY FROM ANYWHERE", t: "The inn has one table and one game", d: "The people at this inn have been playing the same game for so long that nobody can explain the rules. They only tell you when you have broken one.",
    a: [{ t: "Watch", e: (c, L) => { st(c, "int", 1); P(L, "You watched for the whole evening and understood about half of the rules.", "n"); } },
      { t: "Put down more than you can afford", way: "regret", s: "An even chance: ¥25,000", e: (c, L) => { const w = roll(50); c.ryo = Math.max(0, c.ryo + (w ? 25000 : -25000)); P(L, w ? "You put down everything you had, and won ¥25,000." : "You put down everything you had, and lost ¥25,000.", w ? "e" : "n"); } },
      { t: "Change one of the rules", way: "own", e: (c, L) => { talk(c); st(c, "gen", 2); P(L, "You suggested a new rule. The oldest man there put his cards down and said that nobody had suggested that for sixty years. They play it your way now.", "e"); } }] },
});
scenes({
  "tm:kin": { head: "SOMETHING SMALL", t: (c, s, p) => F(p) + " has forgotten your birthday", d: (c, s, p) => "It was yesterday. " + F(p) + " has just remembered it, and is ashamed.",
    a: [{ t: "Say that it does not matter", e: (c, L, s, p) => { p.rel = cl(p.rel + 2); P(L, "You said that it does not matter. Both of you know that it did, a little.", "n"); } },
      { t: "Laugh until {he} does", temper: "charming", e: (c, L, s, p) => { p.rel = cl(p.rel + 9); P(L, F(p) + " laughed as well in the end, and bought you dinner. " + F(p) + " has remembered every one of your birthdays since then.", "g"); } },
      { t: "Say that it did matter", temper: "blunt", e: (c, L, s, p) => { p.rel = cl(p.rel + 7); remember(c, p.name, "You told me when I had hurt you", 5); P(L, "“All right,” said " + F(p) + " after a while. “Tell me the next time as well.”", "g"); } },
      { t: "Tell {him} when {his} birthday is, to the hour", temper: "loyal", e: (c, L, s, p) => { p.rel = cl(p.rel + 8); P(L, F(p) + " had not known that you remember it, and was close to tears.", "g"); } }] },
});
const MOMENTS = ["tm:purse", "tm:door", "tm:fight", "tm:prisoner", "tm:beaten", "tm:wall", "tm:cards"];

onYear("temperament", (c) => {
  if (c.watching || c.alive === false || c.canonId === "madara") return;
  if (c.age >= 4 && !temperOf(c)) askTemper(c); else if (c.age >= SECOND && !c.temperTwo && !(c.temperAsk || []).length && !c.canonId) { c.temperTwo = 1; c.temperAsk = secondPick(c); }
  if (c.age < 13 || c.rank < 2 || !roll(9)) return;
  const seen = (c.moments = c.moments || []), left = MOMENTS.filter((k) => !seen.includes(k) && !(c.rogue && ["tm:door", "tm:prisoner", "tm:wall"].includes(k)) && !(free(c) && ["tm:door", "tm:wall"].includes(k)));
  const near = [].concat(c.team || [], c.spouse || []).filter((p) => p && p.alive !== false && p.rel >= 55);
  if (near.length && !seen.includes("tm:kin") && roll(30)) { if (queueScene(c, "tm:kin", { name: pick(near).name })) seen.push("tm:kin"); return; }
  if (left.length) { const k = pick(left); if (queueScene(c, k)) seen.push(k); }
});
/* a choice that belongs to somebody else is left out; one that is yours says why it is there */
/* what a choice says about itself on screen: why it is there, or what it would cost you */
export const optionNote = (c, o) => (o.breaks && holds(c, o.breaks) ? { k: "break", t: "This breaks your Ninja Way" } : o.temper ? { k: "you", t: temperOf(c) === o.temper || secondOf(c) === o.temper ? TRAITS[o.temper].n + " opened this choice" : "The person you have become opened this choice: " + TRAITS[o.temper].n } : o.way ? { k: "you", t: "Your Ninja Way opened this choice" } : null);
export const suits = (c, o) => (!o.temper || isLike(c, o.temper)) && (!o.way || holds(c, o.way)) && (!o.when || !!o.when(c));

