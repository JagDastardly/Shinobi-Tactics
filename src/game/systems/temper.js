/* Temperament: the choice at four, and what it opens afterwards. The twelve are in data/gifts.js.
   A choice with temper: "<id>" is only there for somebody like that, and one with way: "<id>" only for somebody who holds
   that Ninja Way. modals/scene.jsx says which it was. To add a moment: a scene below, and its key in MOMENTS. */
import { P, cl, pick, roll } from "../core/helpers.js";
import { TRAITS } from "../data/gifts.js";
import { onYear } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";
import { setTemper, temperOf, temperPick } from "./nature.js";
import { remember } from "../world/memory.js";
import { holds } from "./nindo.js";
import { F } from "./arcs.js";

const st = (c, k, n) => { c.stats[k] = cl(c.stats[k] + n); };
export function askTemper(c) { if (temperOf(c)) { c.temperAsk = null; return; } if (!c.temperAsk) c.temperAsk = temperPick(null); }
export function chooseTemper(c, L, id) { if (!TRAITS[id] || !TRAITS[id].temper) return; const had = temperOf(c); setTemper(c, id); c.temperAsk = null; if (!had) P(L, "You are " + TRAITS[id].n.toLowerCase() + ". " + TRAITS[id].d, "e"); }

const talk = (c, n) => { c.talked = (c.talked || 0) + (n || 1); };
scenes({
  "tm:purse": { who: false, head: "ON THE ROAD", t: "A purse, in the road", d: "It is heavy, and there is a name stitched into it. It is not a name you know. There is nobody in either direction.",
    a: [{ t: "Hand it in at the next town", s: "Standing +3", e: (c, L) => { c.standing = cl(c.standing + 3); P(L, "The clerk wrote your name down with a good deal of ceremony. Three weeks later there was a basket of pears.", "g"); } },
      { t: "Leave it where it is", e: (c, L) => { P(L, "You moved it to the side, so that a cart would not go over it.", "n"); } },
      { t: "Keep it", temper: "greedy", s: "¥18,000", e: (c, L) => { c.ryo += 18000; P(L, "Eighteen thousand. You unpicked the name on the way, and it took you as far as the bridge.", "g"); } },
      { t: "Wait, and see who comes back for it", temper: "patient", s: "It may take all day.", e: (c, L) => { st(c, "int", 2); c.standing = cl(c.standing + 5); P(L, "It was a girl of nine, running, and then not running. She will be telling people about you until she is ninety.", "e"); } }] },
  "tm:door": { who: false, head: "IN THE TOWER", t: "A door that is usually locked", d: "It is open by about a hand. There are shelves. There is a lamp lit, and nobody under it.",
    a: [{ t: "Close it, and go and tell somebody", e: (c, L) => { c.standing = cl(c.standing + 2); P(L, "The archivist went a strange colour and thanked you twice.", "n"); } },
      { t: "Go in", temper: "curious", s: "Two years of somebody else's notes.", e: (c, L) => { st(c, "int", 3); st(c, "con", 1); if (c.study) c.study.put = (c.study.put || 0) + 14; P(L, "You had an hour. You read standing up. Somebody had worked out something you have been stuck on since spring, and had drawn a small duck next to it.", "e"); } },
      { t: "Copy what you can", way: "knowledge", s: "They would not like it.", e: (c, L) => { st(c, "nin", 3); st(c, "int", 2); c.standing = cl(c.standing - 3); P(L, "Eleven pages, in very small writing. You have been using them ever since.", "e"); } },
      { t: "Look at the hinges first", temper: "suspicious", s: "Something is off.", e: (c, L) => { st(c, "gen", 2); c.standing = cl(c.standing + 7); P(L, "They had been oiled that day. You waited in the stairwell, and at midnight a man came for the third shelf. ANBU would like to know how you knew.", "e"); } }] },
  "tm:fight": { who: false, head: "OUTSIDE THE TAVERN", t: "Two of them, and one of him", d: "He is a clerk. They are not. Nobody in the street is looking, in the way that people do not look when they have seen it already.",
    a: [{ t: "Fetch the watch", e: (c, L) => { P(L, "By the time they came it was over. He had kept hold of his hat.", "n"); } },
      { t: "Step in", s: "Health −6", e: (c, L) => { c.health = cl(c.health - 6); c.standing = cl(c.standing + 4); st(c, "tai", 1); P(L, "You took one on the ear. They took rather more than that, and left.", "g"); } },
      { t: "Say what they are, out loud, by name", temper: "blunt", e: (c, L) => { talk(c); c.standing = cl(c.standing + 6); P(L, "You knew the taller one's mother. You said so, and what you thought she would say. The whole street was looking by then. They went.", "e"); } },
      { t: "Buy all three of them a drink", temper: "charming", e: (c, L) => { talk(c); c.standing = cl(c.standing + 4); c.ryo = Math.max(0, c.ryo - 900); P(L, "It was about a debt. It was a small debt. By the second round the clerk was teaching them a card game.", "e"); } },
      { t: "Hit the big one with the bench", temper: "reckless", s: "Health −12", e: (c, L) => { c.health = cl(c.health - 12); st(c, "str", 2); st(c, "tai", 2); P(L, "The bench did not survive. You are not allowed in there until spring.", "g"); } }] },
  "tm:prisoner": { who: false, head: "THE CELL UNDER THE GATE", t: "A prisoner asks for water", d: "He killed a man you had met. He asks as though it does not matter to him whether you bring it.",
    a: [{ t: "Bring it", e: (c, L) => { c.health = cl(c.health + 2); P(L, "He drank all of it and gave you the cup back clean.", "n"); } },
      { t: "Walk on", e: (c, L) => { P(L, "He did not ask again. You thought about the cup on and off for a week.", "n"); } },
      { t: "Bring it, and sit down", temper: "merciful", s: "He may talk.", e: (c, L) => { talk(c); st(c, "int", 2); c.standing = cl(c.standing + 5); P(L, "He talked about his brother until it got dark. Somewhere in the middle of it was the name of the man who had paid him.", "e"); } },
      { t: "Tell him what he took from people", temper: "gentle", s: "Without raising your voice.", e: (c, L) => { talk(c); c.health = cl(c.health + 4); P(L, "You told him the man's name, and what he had liked for breakfast. He put his face against the wall. The next day he signed everything.", "e"); } },
      { t: "Ask who he learned it from", way: "strength", e: (c, L) => { st(c, "tai", 2); st(c, "nin", 2); P(L, "He laughed, and then he told you. It is a good counter. You have it now.", "g"); } }] },
  "tm:beaten": { who: false, head: "THE TRAINING GROUND", t: "Somebody younger has just beaten your time", d: "By a good way. They are looking around for somebody to tell, and the only person there is you.",
    a: [{ t: "Tell them well done", e: (c, L) => { c.standing = cl(c.standing + 2); P(L, "They went the colour of a plum, and ran home.", "g"); } },
      { t: "Run it again until it is yours", temper: "jealous", s: "Health −5", e: (c, L) => { c.health = cl(c.health - 5); st(c, "spd", 4); P(L, "It was dark, and you had fallen twice. It is yours again. You have not told anybody that you checked.", "e"); } },
      { t: "Do it again tomorrow. And the day after", temper: "stubborn", e: (c, L) => { st(c, "spd", 2); st(c, "str", 2); P(L, "It took until the end of the month. By then you had forgotten whose time it was.", "e"); } },
      { t: "Ask them to show you how", way: "wrong", e: (c, L) => { st(c, "spd", 3); c.standing = cl(c.standing + 2); P(L, "It was the left foot. It had been the left foot for years.", "e"); } }] },
  "tm:wall": { who: false, head: "ON WATCH", t: "Four hours until dawn", d: "Nothing is out there. You are nearly sure of it. The other watchman has gone to see about tea, and has been gone for some time.",
    a: [{ t: "Stay where you are", e: (c, L) => { st(c, "int", 1); P(L, "The tea came. It was cold. Nothing was out there.", "n"); } },
      { t: "Walk the whole wall by yourself", way: "village", s: "Health −3", e: (c, L) => { c.health = cl(c.health - 3); c.standing = cl(c.standing + 8); P(L, "On the north side somebody had cut the wire, that night, and was still holding the cutters.", "e"); } },
      { t: "Go and look for him", temper: "loyal", e: (c, L) => { c.standing = cl(c.standing + 5); st(c, "spd", 1); P(L, "He was at the bottom of the east stair with his leg under him. He had been shouting for a while, into the wind.", "e"); } },
      { t: "Do your forms on the parapet", way: "teacher", e: (c, L) => { st(c, "tai", 3); P(L, "All of them, in order, a hand's width from the drop. Your teacher would have shouted. Your teacher used to do it too.", "g"); } }] },
  "tm:cards": { who: false, head: "A LONG WAY FROM ANYWHERE", t: "The inn has one table and one game", d: "They have played it here for so long that nobody can tell you the rules, only when you have broken one.",
    a: [{ t: "Watch", e: (c, L) => { st(c, "int", 1); P(L, "You worked out about half of it. The half you did not work out seems to be the point.", "n"); } },
      { t: "Put down more than you can afford", way: "regret", s: "An even chance: ¥25,000", e: (c, L) => { const w = roll(50); c.ryo = Math.max(0, c.ryo + (w ? 25000 : -25000)); P(L, w ? "You turned it over, and the whole room made a noise. Twenty-five thousand." : "You turned it over. Twenty-five thousand. You slept extremely well.", w ? "e" : "n"); } },
      { t: "Change one of the rules", way: "own", e: (c, L) => { talk(c); st(c, "gen", 2); P(L, "There was a silence. Then the oldest man there put his cards down, and said that in sixty years nobody had asked.", "e"); } }] },
});
scenes({
  "tm:kin": { head: "SOMETHING SMALL", t: (c, s, p) => F(p) + " has forgotten your birthday", d: (c, s, p) => "It was yesterday. " + F(p) + " has just realised, from something somebody else said, and is standing very still.",
    a: [{ t: "Say that it does not matter", e: (c, L, s, p) => { p.rel = cl(p.rel + 2); P(L, "You both knew that it did, slightly.", "n"); } },
      { t: "Laugh until they do", temper: "charming", e: (c, L, s, p) => { p.rel = cl(p.rel + 9); P(L, F(p) + " bought dinner. " + F(p) + " has not forgotten since, and is unbearable about it.", "g"); } },
      { t: "Say that it did matter", temper: "blunt", e: (c, L, s, p) => { p.rel = cl(p.rel + 7); remember(c, p.name, "You told me when I had hurt you", 5); P(L, "“All right,” said " + F(p) + ", after a bit. “Good. Say so next time as well.”", "g"); } },
      { t: "Tell them when theirs is, to the hour", temper: "loyal", e: (c, L, s, p) => { p.rel = cl(p.rel + 8); P(L, F(p) + " had to go outside for a minute.", "g"); } }] },
});
const MOMENTS = ["tm:purse", "tm:door", "tm:fight", "tm:prisoner", "tm:beaten", "tm:wall", "tm:cards"];

onYear("temperament", (c) => {
  if (c.watching || c.alive === false || c.canonId === "madara") return;
  if (c.age >= 4 && !temperOf(c)) askTemper(c);
  if (c.age < 13 || c.rank < 2 || !roll(9)) return;
  const seen = (c.moments = c.moments || []), left = MOMENTS.filter((k) => !seen.includes(k) && !(c.rogue && ["tm:door", "tm:prisoner", "tm:wall"].includes(k)));
  const near = [].concat(c.team || [], c.spouse || []).filter((p) => p && p.alive !== false && p.rel >= 55);
  if (near.length && !seen.includes("tm:kin") && roll(30)) { if (queueScene(c, "tm:kin", { name: pick(near).name })) seen.push("tm:kin"); return; }
  if (left.length) { const k = pick(left); if (queueScene(c, k)) seen.push(k); }
});
/* a choice that belongs to somebody else is left out; one that is yours says why it is there */
/* what a choice says about itself on screen: why it is there, or what it would cost you */
export const optionNote = (c, o) => (o.breaks && holds(c, o.breaks) ? { k: "break", t: "This breaks your Ninja Way" } : o.temper ? { k: "you", t: TRAITS[o.temper].n + " opened this choice" } : o.way ? { k: "you", t: "Your Ninja Way opened this choice" } : null);
export const suits = (c, o) => (!o.temper || temperOf(c) === o.temper) && (!o.way || holds(c, o.way)) && (!o.when || !!o.when(c));

