/* The years before the headband. One small thing most years; what you do with them adds up to
   the kind of child you were, and the friend and the bully you met are waiting on your squad. */
import { P, cl, randName, roll, rr } from "../core/helpers.js";
import { TT, eraOf, newsItem } from "../data/shinobi.js";
import { chron, echo, ECHOES } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { takenGiven } from "../core/helpers.js";
import { F } from "./arcs.js";
import { SCENES, queueScene, scenes } from "./scenes.js";
import { wayDay } from "./nindo.js";
import { onYear } from "./registry.js";

export const CHILD_KINDS = {
  bold: { n: "a bold child", d: "You went first, and found out afterwards.", s: { tai: 3, spd: 3 }, squad: "goes in ahead of everybody" },
  kind: { n: "a kind child", d: "You stopped for things.", s: { con: 3, cha: 3 }, squad: "will not leave anybody behind" },
  sharp: { n: "a sharp child", d: "You noticed, and you remembered.", s: { int: 4, gen: 2 }, squad: "has already read the room" },
  quiet: { n: "a quiet child", d: "You let other people talk, and learned a great deal.", s: { gen: 3, spd: 2, con: 1 }, squad: "is forgotten about, usefully" },
};
const add = (c, k, n) => { c.child.t[k] = (c.child.t[k] || 0) + (n || 1); };
export const childKind = (c) => { const t = (c.child && c.child.t) || {}; const k = Object.keys(CHILD_KINDS).sort((a, b) => (t[b] || 0) - (t[a] || 0))[0]; return t[k] ? k : null; };
const st = (c, k, n) => { c.stats[k] = cl(c.stats[k] + n); };

const POOL = [
  { k: "reach", a: 0, b: 1 }, { k: "word", a: 1, b: 1 }, { k: "walk", a: 1, b: 2 }, { k: "storm", a: 2, b: 3 }, { k: "spoon", a: 2, b: 3 }, { k: "lost", a: 3, b: 5 },
  { k: "dark", a: 2, b: 4 }, { k: "bird", a: 3, b: 6 }, { k: "festival", a: 4, b: 9 }, { k: "friend", a: 5, b: 7, must: 7 }, { k: "wall", a: 5, b: 9 }, { k: "foe", a: 6, b: 9, must: 9 },
  { k: "lie", a: 6, b: 10 }, { k: "grave", a: 5, b: 11 }, { k: "chakra", a: 6, b: 9 }, { k: "teacher", a: 7, b: 11 }, { k: "knife", a: 6, b: 10 }, { k: "stranger", a: 7, b: 11 }, { k: "snow", a: 3, b: 11 }, { k: "sick", a: 4, b: 10 }, { k: "promise", a: 8, b: 13 },
];

const parent = (c) => (c.parents && c.parents.m && c.parents.m.alive !== false ? "your mother" : c.parents && c.parents.f && c.parents.f.alive !== false ? "your father" : "the woman who looks after you");
const Parent = (c) => { const p = parent(c); return p.charAt(0).toUpperCase() + p.slice(1); };
const def = (k, d) => scenes({ ["child:" + k]: { who: k === "promise" ? undefined : false, head: "GROWING UP", ...d } });

/* the first years. Nobody remembers these afterwards, and they count all the same */
def("reach", { t: "Something shiny", d: (c) => "It is on the table, and the table is a very long way up. " + Parent(c) + " says it is a kunai. " + Parent(c) + " says no.",
  a: [{ t: "Reach for it", e: (c, L) => { add(c, "bold", 2); P(L, "You got one finger on it. It was cold. It was moved to a higher table.", "n"); } }, { t: "Hold your arms up to be carried", e: (c, L) => { add(c, "kind", 2); P(L, "You were carried. From up there you could see that there were four of them.", "g"); } }, { t: "Watch where it is put", e: (c, L) => { add(c, "sharp", 2); P(L, "The drawer under the window. You could not walk yet. You could wait.", "n"); } }] });
def("word", { t: "Your first word", d: (c) => "They have been waiting for it. They have been saying two of them at you, over and over, and there is money on it.",
  a: [{ t: "“No.”", e: (c, L) => { add(c, "bold", 2); P(L, "There was a silence, and then a great deal of laughing. You said it again, to be sure.", "g"); } }, { t: "The name of the dog", e: (c, L) => { add(c, "kind", 2); P(L, "The dog came. Nobody won the money.", "g"); } }, { t: "Nothing, for another four months", e: (c, L) => { add(c, "quiet", 2); P(L, "Then you asked for the salt, in a whole sentence.", "e"); } }] });
def("walk", { t: "Three steps", d: (c) => "You are standing up. You have let go of the chair. " + Parent(c) + " is on the other side of the room, and has gone very quiet.",
  a: [{ t: "Go", e: (c, L) => { add(c, "bold", 2); st(c, "spd", 1); P(L, "Three steps, and then the floor. You have been told about it every birthday since.", "g"); } }, { t: "Take the chair with you", e: (c, L) => { add(c, "sharp", 2); st(c, "str", 1); P(L, "It scraped the whole way. It worked, though.", "g"); } }, { t: "Sit down again, carefully", e: (c, L) => { add(c, "quiet", 2); st(c, "con", 1); P(L, "You did it that night instead, when nobody was looking.", "n"); } }] });
def("storm", { t: "Thunder", d: (c) => "The window goes white, and then the sky falls over. You are " + c.age + ". " + Parent(c) + " is in the doorway in two steps.",
  a: [{ t: "Climb onto the windowsill to see", e: (c, L) => { add(c, "bold", 2); P(L, "You counted between the light and the noise, the way you had been shown. You wanted it closer.", "g"); } }, { t: "Hide, and make room for " + "the cat", e: (c, L) => { add(c, "kind", 2); P(L, "It was dark under there and it smelled of blankets. The cat was more frightened than you were. You told it so.", "g"); } }, { t: "Ask what it is made of", e: (c, L) => { add(c, "sharp", 2); st(c, "int", 1); P(L, "“Lightning,” " + parent(c) + " said. “Some people can do that with their hands.” You looked at your hands for some time.", "e"); } }] });
def("spoon", { t: "The wrong spoon", d: () => "This is not your spoon. Everybody is behaving as if it were your spoon.",
  a: [{ t: "Throw it", e: (c, L) => { add(c, "bold", 2); st(c, "tai", 1); P(L, "It hit the clock. It was, everybody agreed later, a very good throw.", "g"); } }, { t: "Eat with your hands", e: (c, L) => { add(c, "sharp", 2); P(L, "There is always another way of doing it.", "n"); } }, { t: "Use it, and remember", e: (c, L) => { add(c, "quiet", 2); P(L, "You used it. You found your own one that evening, behind the flour, and slept with it.", "n"); } }] });
def("lost", { t: "Another person, your size", d: () => "There is a child on the step, crying, with one shoe. You have not seen many people your size. This one is louder than you had expected.",
  a: [{ t: "Give them your shoe", e: (c, L) => { add(c, "kind", 2); P(L, "Now neither of you had two. You sat there with one each until somebody's mother came.", "g"); } }, { t: "Go and find the other one", e: (c, L) => { add(c, "bold", 1); add(c, "sharp", 1); st(c, "spd", 1); P(L, "It was in the ditch. You were in the ditch, too, by the end.", "g"); } }, { t: "Sit down next to them and say nothing", e: (c, L) => { add(c, "quiet", 2); P(L, "After a while the crying stopped by itself.", "n"); } }] });
def("dark", { t: "The dark at the end of the hall", d: (c) => "You are " + c.age + ". There is a corner of the house that the lamp does not reach. Something in it creaks. " + Parent(c) + " is asleep.",
  a: [{ t: "Go and look", e: (c, L) => { add(c, "bold", 2); st(c, "spd", 1); P(L, "It was a coat. You hit it anyway.", "g"); } }, { t: "Call out to it", e: (c, L) => { add(c, "kind"); add(c, "sharp"); P(L, "You asked it whether it was cold. In the morning somebody had put a blanket over a coat.", "g"); } }, { t: "Lie very still and listen", e: (c, L) => { add(c, "quiet", 2); st(c, "gen", 1); P(L, "You listened until you knew every sound the house made. You still do.", "n"); } }] });
def("bird", { t: "A bird with one wing", d: (c) => "It is under the hedge, and it is looking at you with the side of its head. You are " + c.age + ". You have been told not to bring things home.",
  a: [{ t: "Bring it home", e: (c, L) => { add(c, "kind", 2); st(c, "con", 1); const ok = roll(55); P(L, ok ? "It lived in a box behind the rice for five weeks. Everybody knew. It left on a Tuesday, without saying anything, which you thought was rude." : "It died in the night. " + Parent(c) + " helped you dig, and did not say that you had been told.", ok ? "g" : "n"); } }, { t: "Work out what happened to it", e: (c, L) => { add(c, "sharp", 2); st(c, "int", 1); P(L, "There were feathers on the wire over the lane. You showed somebody, and they moved the wire.", "g"); } }, { t: "Leave it", e: (c, L) => { add(c, "quiet"); P(L, "In the morning it was gone. You have never decided what that meant.", "n"); } }] });
def("festival", { t: "Festival night", d: () => "There are lanterns, and frying things, and more legs than you have ever seen. You had hold of a sleeve. This is not the sleeve you had hold of.",
  a: [{ t: "Climb something", e: (c, L) => { add(c, "bold", 2); st(c, "spd", 1); P(L, "From the roof of the fish stall you could see everybody. Everybody could see you, too. That was how you were found.", "g"); } }, { t: "Stand still and wait", e: (c, L) => { add(c, "quiet", 2); st(c, "con", 1); P(L, "You had been told: if you are lost, stop. You stopped for two hours. " + Parent(c) + " cried, and you did not know why, because you had done it right.", "g"); } }, { t: "Ask the kindest-looking stranger", e: (c, L) => { add(c, "sharp"); add(c, "kind"); st(c, "int", 1); P(L, "You picked a woman with flour on her hands. She carried you on her shoulders and let you hold the lantern.", "g"); } }] });
def("friend", { t: (c, s) => "The one who sits at the back", d: (c, s) => s.fn + " has nobody to eat with. " + s.fn + " has decided to look as if this were on purpose, and is very bad at it. You know how that feels, or you can guess.",
  a: [{ t: "Sit down next to them", e: (c, L, s) => { add(c, "kind"); make(c, s, 74); P(L, s.fn + " moved over a bit too fast. You had half of something. It was mostly rice. That was that, for the rest of your lives.", "e"); } }, { t: "Dare them to race you to the bridge", e: (c, L, s) => { add(c, "bold"); st(c, "spd", 1); make(c, s, 70); P(L, "You both fell in. There was a great deal of trouble about shoes. You have been friends ever since.", "e"); } }, { t: "Leave a drawing on their seat", e: (c, L, s) => { add(c, "quiet"); make(c, s, 72); P(L, "It was of the teacher, as a frog. The next day there was one on yours. Neither of you spoke to the other for a month, and by then you were best friends.", "e"); } }] });
def("foe", { t: (c, s) => s.fn + " has taken your place in the line", d: (c, s) => s.fn + " is bigger than you, and better at most things, and has noticed. There are eleven other children watching to see what sort of day this is going to be.",
  a: [{ t: "Push back", e: (c, L, s) => { add(c, "bold", 2); st(c, "tai", 1); foe(c, s, 24); c.health = cl(c.health - 4); P(L, "You lost. You kept getting up, though, and by the fourth time nobody was laughing, " + s.fn + " least of all.", "n"); } }, { t: "Say something true, in front of everybody", e: (c, L, s) => { add(c, "sharp", 2); st(c, "int", 1); foe(c, s, 14); P(L, "It was about " + s.fn + "'s brother. It was very quiet afterwards. You found out that day that you could do that, and did not like it as much as you had expected.", "b"); } }, { t: "Go to the back of the line", e: (c, L, s) => { add(c, "quiet", 1); add(c, "kind", 1); foe(c, s, 34); P(L, s.fn + " looked almost disappointed. You have been watching " + s.fn + " ever since, and " + s.fn + " knows it.", "n"); } }] });
def("wall", { t: "The wall nobody has climbed", d: (c) => "It is not very high, if you are not " + c.age + ". The others have stopped at the third stone. The fourth one is loose.",
  a: [{ t: "Climb it", e: (c, L) => { add(c, "bold", 2); const ok = roll(60); st(c, "tai", 1); if (!ok) c.health = cl(c.health - 8); P(L, ok ? "You could see the river, and three other villages, or three other farms. You did not know how to get down. You had not thought about that part." : "The fourth stone was loose. You have a scar, and it is a good one.", ok ? "g" : "n"); } }, { t: "Find the way round", e: (c, L) => { add(c, "sharp", 2); st(c, "int", 1); P(L, "There was a gate. It had been open the whole time. You sat on top of the wall and waved.", "g"); } }, { t: "Catch the ones who fall", e: (c, L) => { add(c, "kind", 2); st(c, "str", 1); P(L, "You caught two, and were landed on by a third. They were all very impressed with the wall.", "g"); } }] });
def("lie", { t: "The broken jar", d: (c) => "It belonged to " + parent(c) + "'s mother. You did not break it, or you broke it only at the end. Your cousin is being shouted at in the next room.",
  a: [{ t: "Own up", e: (c, L) => { add(c, "kind"); add(c, "bold"); st(c, "con", 1); P(L, "You walked in and said it. " + Parent(c) + " looked at you for a while, and then, for some reason, at the ceiling. You were not allowed out for a week. You felt enormous.", "g"); } }, { t: "Blame the cat", e: (c, L) => { add(c, "sharp", 2); st(c, "gen", 1); P(L, "You had put a paw print in the flour. You were very proud of the paw print. It had five toes.", "n"); } }, { t: "Say nothing", e: (c, L) => { add(c, "quiet", 2); st(c, "int", 1); P(L, "Nobody asked you, so it was not a lie. You have thought about that sentence for a long time.", "b"); } }] });
def("grave", { t: "The stone with the names", d: (c) => Parent(c) + " stops at it on the way home, always at the same place, and touches one name with two fingers. Today you are tall enough to see which.",
  a: [{ t: "Ask who it was", e: (c, L) => { add(c, "sharp"); add(c, "kind"); st(c, "con", 1); P(L, "It was a brother. He was funny. He could not whistle. You had not known there was anybody missing until you were told what he had been like.", "e"); } }, { t: "Touch it too", e: (c, L) => { add(c, "quiet", 2); st(c, "gen", 1); P(L, "Nobody said anything. After that you stopped there together.", "g"); } }, { t: "Say your name will be bigger", e: (c, L) => { add(c, "bold", 2); st(c, "cha", 1); P(L, "It was the only time you were ever slapped. It was not hard. You were both surprised.", "b"); } }] });
def("chakra", { t: "The leaf", d: () => "You are supposed to make it stick to your forehead. That is the whole lesson. The room has been silent for an hour, and somebody's stomach has just made a noise like a door.",
  a: [{ t: "Push as hard as you can", e: (c, L) => { add(c, "bold", 2); st(c, "cha", 2); P(L, "The leaf went through the window. The window had been shut.", "n"); } }, { t: "Breathe, and let it settle", e: (c, L) => { add(c, "quiet", 2); st(c, "con", 2); P(L, "It stayed. It stayed all through lunch, because nobody had told you that you could stop.", "g"); } }, { t: "Lick the leaf", e: (c, L) => { add(c, "sharp", 2); st(c, "int", 1); st(c, "gen", 1); P(L, "It stuck beautifully. The teacher walked past you twice, came back, and wrote something down.", "g"); } }] });
def("teacher", { t: "The question that is not in the book", d: () => "“If it is your friend or the mission,” the teacher says, “which?” Everybody knows the answer. It is on the wall behind him, in very good handwriting. He is looking at you.",
  a: [{ t: "“My friend.”", e: (c, L) => { add(c, "kind", 2); st(c, "con", 1); remember(c, "your old teacher", "You said your friend", 4); P(L, "He did not tell you that you were wrong. He looked at the wall for a moment and moved on to the next child. You found out much later what it had cost him to have the other answer.", "e"); } }, { t: "“The mission.”", e: (c, L) => { add(c, "quiet"); add(c, "sharp"); st(c, "int", 1); c.standing = cl(c.standing + 2); P(L, "“Good,” he said, and did not look as if it were.", "n"); } }, { t: "“I would do both.”", e: (c, L) => { add(c, "bold", 2); st(c, "cha", 1); P(L, "Everybody laughed. He did not. “People have said that to me before,” he said.", "g"); } }] });
def("knife", { t: "The first blade", d: (c) => "It is a practice one, blunt as a spoon, and it is yours. " + Parent(c) + " has put it into your hands with the handle towards you, and has not let go of the other end yet.",
  a: [{ t: "Take it", e: (c, L) => { add(c, "bold"); st(c, "tai", 2); P(L, "You slept with it. There is still a mark in the bed frame, at exactly the height of a small and very fierce person.", "g"); } }, { t: "Ask what it is for", e: (c, L) => { add(c, "sharp"); st(c, "int", 1); P(L, "“For coming home,” " + parent(c) + " said. You have never heard it put better.", "e"); } }, { t: "Give it back", e: (c, L) => { add(c, "kind", 2); st(c, "con", 1); P(L, "It was put on a shelf where you could reach it. You reached for it in the spring. Nobody mentioned the winter.", "n"); } }] });
def("stranger", { t: "The man by the well", d: () => "He has walked a long way, and there is a line scratched through the metal on his headband. He asks you for some water. Nobody else is looking.",
  a: [{ t: "Give him water", e: (c, L) => { add(c, "kind", 2); st(c, "con", 1); echo(c, "wellMan", rr(12, 20), { n: 1 }); P(L, "He drank all of it, and thanked you by bowing properly, as if you were somebody. He told you to forget his face, and so you have remembered it.", "e"); } }, { t: "Shout for the guard", e: (c, L) => { add(c, "sharp"); add(c, "bold"); c.standing = cl(c.standing + 4); P(L, "They gave you a sweet, and somebody patted your head. You heard them bring him past the house that night. You could tell it was him from the way he walked.", "n"); } }, { t: "Follow him", e: (c, L) => { add(c, "quiet", 2); st(c, "spd", 2); P(L, "He knew within ten steps. He let you follow him to the edge of the trees, and turned round, and put one finger to his lips, and was not there.", "g"); } }] });
ECHOES.wellMan = (c, L) => { if (c.watching || c.rank < 2) return; c.health = cl(c.health + 12); P(L, "Three of them had you, on a road a long way from home. Then they did not. The man who had done it was old, and there was a line through his headband. “You gave me water once,” he said. He would not tell you his name this time, either.", "e"); chron(c, { cat: "people", line: c.name, big: true, txt: "An old missing-nin saves " + c.name + " on the road, and will only say that it is for a cup of water." }); };
def("snow", { t: "Snow", d: () => "It has come down all night and nobody has stepped in it yet. There is no school. The whole street has gone the kind of quiet that is waiting for somebody.",
  a: [{ t: "Start a war", e: (c, L) => { add(c, "bold", 2); st(c, "tai", 1); P(L, "It had sides, and prisoners, and a treaty that was broken at once. An old man from two doors down fought for both armies.", "g"); } }, { t: "Build something", e: (c, L) => { add(c, "sharp"); add(c, "kind"); st(c, "int", 1); P(L, "It was going to be the Kage's tower. It was a lump with a door. Six of you fitted inside.", "g"); } }, { t: "Walk all the way across it, alone, first", e: (c, L) => { add(c, "quiet", 2); st(c, "con", 1); P(L, "You looked back at your own footprints for a long time. It is the first thing you remember that was only yours.", "e"); } }] });
def("sick", { t: "The fever", d: (c) => "It is the fourth day. The ceiling is coming down very slowly and going back up again. " + Parent(c) + " has been sitting there the whole time and has not taken off " + (parent(c) === "your father" ? "his" : "her") + " work clothes.",
  a: [{ t: "Tell them to go to sleep", e: (c, L) => { add(c, "kind", 2); st(c, "con", 1); c.health = cl(c.health + 4); P(L, "It got a laugh that turned into something else. You were better in the morning. " + Parent(c) + " slept for fourteen hours.", "g"); } }, { t: "Refuse to be ill", e: (c, L) => { add(c, "bold", 2); st(c, "str", 1); P(L, "You got as far as the door. You were carried back. You got as far as the door again.", "n"); } }, { t: "Count the cracks in the ceiling", e: (c, L) => { add(c, "quiet"); add(c, "sharp"); st(c, "int", 1); P(L, "There are thirty-one. You could still draw them.", "n"); } }] });
def("promise", { t: (c, s, p) => "The roof of the bathhouse, with " + F(p), d: (c, s, p) => F(p) + " has stolen two buns, and is sharing them evenly, which takes some time. You will both have headbands soon. “Promise me something,” " + F(p) + " says, “and then never say it again, so that it stays true.”",
  a: [{ t: "“I will come and get you. Wherever it is.”", e: (c, L, s, p) => { add(c, "kind"); p.rel = cl(p.rel + 14); c.child.vow = "come"; remember(c, p.name, "You promised to come and get me", 9); P(L, F(p) + " nodded, and ate the rest of the bun, and neither of you ever said it again.", "e"); } }, { t: "“We will both be famous.”", e: (c, L, s, p) => { add(c, "bold"); p.rel = cl(p.rel + 8); c.child.vow = "famous"; remember(c, p.name, "You promised we would both be famous", 5); P(L, "“You can be famous,” " + F(p) + " said. “I will be rich.” You shook hands on it. It was sticky.", "g"); } }, { t: "“I will tell you the truth. Always.”", e: (c, L, s, p) => { add(c, "sharp"); p.rel = cl(p.rel + 11); c.child.vow = "truth"; remember(c, p.name, "You promised me the truth", 7); P(L, F(p) + " thought about it. “That one is going to be horrible,” " + F(p) + " said, and shook your hand.", "g"); } }] });

const person = (c, s, rel) => ({ name: s.pn, gender: s.g, rel, alive: true, per: s.per, since: c.year, childhood: true });
function make(c, s, rel) { c.child.friend = person(c, s, rel); chron(c, { cat: "people", line: c.name, txt: c.name + " and " + s.pn + " meet, at " + c.age + "." }); }
function foe(c, s, rel) { c.child.foe = person(c, s, rel); }

onYear("growing up", (c, L) => {
  if (c.watching || c.canonId === "madara" || c.age < 1 || c.rank >= 2 || c.age > 13) return;
  if (!c.child) c.child = { t: {}, seen: [] };
  const C = c.child;
  if (c.scenes && c.scenes.length) return;
  const open = POOL.filter((x) => c.age >= x.a && c.age <= x.b && !C.seen.includes(x.k) && (x.k !== "promise" || C.friend));
  /* a canon squad already has its own friends and its own rival */
  const usable = open.filter((x) => !(c.squadLocked && ["friend", "foe", "promise"].includes(x.k)));
  const must = usable.find((x) => x.must === c.age);
  /* before four there is nothing else in a year, so there is always something */
  if (!must && (!usable.length || (c.age >= 4 && !roll(72)))) return;
  const pickOne = must || usable[Math.floor(Math.random() * usable.length)];
  const data = {};
  if (pickOne.k === "friend" || pickOne.k === "foe") { const g = roll(50) ? "m" : "f"; let n = randName(g); for (let i = 0; i < 8 && takenGiven(c).includes(n.split(" ")[0]); i++) n = randName(g); Object.assign(data, { pn: n, fn: n.split(" ")[0], g, per: pickOne.k === "friend" ? ["loyal", "cheerful", "quiet", "reckless"][rr(0, 3)] : ["arrogant", "cold", "hot-headed"][rr(0, 2)] }); }
  if (pickOne.k === "promise") data.name = C.friend.name;
  if (queueScene(c, "child:" + pickOne.k, data)) C.seen.push(pickOne.k);
});

/* a life that starts at four: the years before it, answered for you, and written down with everything else */
export function earlyYears(c, L) {
  if (!c.child) c.child = { t: {}, seen: [] }; const C = c.child, was = c.age;
  [1, 2, 3].forEach((age) => { const l = POOL.filter((x) => age >= x.a && age <= x.b && !C.seen.includes(x.k) && !x.must && !["bird", "dark", "snow", "lost"].includes(x.k)); if (!l.length) return; const k = l[Math.floor(Math.random() * l.length)].k, D = SCENES["child:" + k]; c.age = age; const out = []; const a = D.a[Math.floor(Math.random() * D.a.length)]; a.e(c, out, {}, null); C.seen.push(k); out.forEach((x) => L.push({ ...x, age, txt: "At " + ["one", "two", "three"][age - 1] + ". " + x.txt })); });
  c.age = was;
}

/* the people a child has time for, until there is a squad: [kind, what it says, about it] */
export function kidPeople(c) {
  if (c.rank >= 2 || c.rogue || c.age < 4 || c.age > 15) return []; const out = [], p = c.parents || {};
  if (p.m && p.m.alive !== false) out.push(["mother", "Spend the day with your mother", p.m.name]); if (p.f && p.f.alive !== false) out.push(["father", "Spend the day with your father", p.f.name]);
  const C = c.child || {}; if (C.friend) out.push(["pal", "Play with " + F(C.friend), "Your friend"]); else if (!c.squadLocked && !(C.seen || []).includes("friend")) out.push(["newpal", "Look for somebody to play with", "Every street has one"]);
  if (!out.length) out.push(["elder", "Sit with the woman who looks after you", "She has stories"]); return out;
}
const DAY = {
  mother: [["You helped her hang the washing. You hung most of it on the cat.", "con"], ["She taught you to fold a paper bird, and then a better one.", "con"], ["You went to the market. She let you do the arguing.", "int"], ["She drew you the whole village from memory, and then made you do it.", "int"]],
  father: [["He put you on his shoulders, and you steered.", "spd"], ["You carried the other end of something heavy. He says you did.", "str"], ["He showed you how to fall. You did it forty times.", "tai"], ["You fished until it was dark. Neither of you caught anything, or minded.", "con"]],
  elder: [["She told you the one about the fox. You asked for it again.", "int"], ["She taught you the breathing her teacher taught her.", "cha"]],
};
export function kidTime(c, L, k) {
  if (!c.child) c.child = { t: {}, seen: [] }; const C = c.child;
  if (k === "pal" && C.friend) { C.friend.rel = cl((C.friend.rel || 60) + rr(5, 9)); add(c, "kind"); st(c, ["spd", "tai", "gen"][rr(0, 2)], rr(1, 2)); P(L, "You and " + F(C.friend) + [" built a dam. It held until lunch.", " were a two-person army, all day, and lost to a goose.", " found a place nobody else knows about. It is behind the bathhouse."][rr(0, 2)], "g"); return; }
  if (k === "newpal") { const g = roll(50) ? "m" : "f"; let n = randName(g); for (let i = 0; i < 8 && takenGiven(c).includes(n.split(" ")[0]); i++) n = randName(g); C.seen.push("friend"); if (queueScene(c, "child:friend", { pn: n, fn: n.split(" ")[0], g, per: ["loyal", "cheerful", "quiet", "reckless"][rr(0, 3)] })) P(L, "You went to see who was about.", "n"); return; }
  const d = (DAY[k] || DAY.elder)[rr(0, (DAY[k] || DAY.elder).length - 1)]; st(c, d[1], rr(1, 2)); c.health = cl(c.health + 3); P(L, d[0], "g");
}

/* the day you get the headband: who you were, and who you are standing next to */
export function childhoodEnds(c, L) {
  wayDay(c, L);
  const C = c.child; if (!C || C.over) return; C.over = c.year;
  const k = childKind(c);
  if (k) { C.kind = k; const K = CHILD_KINDS[k]; Object.keys(K.s).forEach((x) => st(c, x, K.s[x])); P(L, "You were " + K.n + ". " + K.d + " On a squad, you are the one who " + K.squad + ".", "e"); }
  if (C.friend && c.team && c.team.length && !c.squadLocked) {
    const f = C.friend; C.friend = null; c.team[0] = { ...f, rel: cl(f.rel + 6) };
    P(L, "They read out the squads. You had both stopped breathing. " + f.name + " is on yours.", "e");
  }
  if (C.foe && !c.rival) { c.rival = { ...C.foe, rel: C.foe.rel }; C.foe = null; P(L, c.rival.name + " is on the squad across the field, and is already looking at you.", "n"); }
  if (c.age <= 9 && !eraOf(c).hideVillages) { newsItem(c, c.name + " has graduated " + TT(c, "school") + " at " + c.age + ". The headband had to be taken in.", "THE VILLAGES"); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " is a genin at " + c.age + "." }); if (!c.titles.includes("The Child Genin")) c.titles.push("The Child Genin"); }
}
