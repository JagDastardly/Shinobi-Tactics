/* Falkor. Everybody sees a small dog. He is a luck dragon, and only the people he has chosen know it.
     c.luck   = { by: "destiny" | "blood" | "press" | "name", y }     he has chosen somebody and comes when they are old enough
     c.falkor = { y, by, born, seen, told, days }           he is there. y: the year he came. born: from the first day on. seen: the year in which they saw who he is. told: the last age that was mentioned
   He comes to somebody once, whatever happens first:
     - they were born with a Destiny of 100
     - they are the one Senju in a thousand. That is a roll of its own
     - somebody has pressed the right thing often enough (modals/system.jsx), and he has flown past them (ui/luck.jsx)
   He stays with their family after that. He is chosen under Appearance, drawn by ui/falkor.js, and as a dragon by ui/luckDragon.js. The evening on which they meet is a film (ui/luckFilm.js), and it is shown on one occasion only: in the year in which somebody turns five, and only to whoever has rolled him (ROLLED).
   A life that begins later has had him since then. Whoever has pressed for him, or finds out what the dog of the family is, reads it on a card.
   What he does in the scenes of others: data/falkorMoments.js */
import { P, cl, pick } from "../core/helpers.js";
import { AGES_OF, falkorAge } from "../data/worn.js";
import { WITH_FALKOR } from "../data/falkorMoments.js";
import { lookFor, noteEarned } from "../data/looks.js";
import { talentOf } from "../core/grown.js";
import { onHeir, onYear, provide } from "./registry.js";
import { joins, queueScene, scenes } from "./scenes.js";
import { firstName } from "../core/text.js";

/* how old somebody has to be, and how many Senju there are for every one who has him from the start */
export const MEET = 5, ONE_IN = 1000, ROLLED = ["destiny", "blood", "name"];
const F = (n) => firstName(n), family = (c) => !!(c.falkor || (c.fam || {}).falkor), out = (c) => !c || !!c.canonId || c.alive === false || !!c.watching;
const TAG = "You said the first name that came to you, and he looked up: Falkor.";

/* he has made up his mind. false: he is there already, or it is somebody he would not come to */
export function chosen(c, by) { if (out(c) || family(c) || c.luck) return false; c.luck = { by, y: c.year }; return true; }
function comes(c, o) { if (!c.falkor) c.falkor = { y: c.year, by: null, told: 0, ...(o || {}) }; delete c.luck; noteEarned(c); c.look = { ...lookFor(c), pet: "falkor" }; }

/* pressed on the title page, where nobody is alive yet: he waits for the next life that begins */
const WAIT = "shinobiLife.luck.v1";
export const waits = { set: () => { try { localStorage.setItem(WAIT, "1"); } catch (e) { /* then he waits until the page is closed */ } }, take: () => { try { const v = localStorage.getItem(WAIT); localStorage.removeItem(WAIT); return v === "1"; } catch (e) { return false; } } };
export function bornLucky(c) {
  if (out(c) || family(c)) return; if (waits.take()) { chosen(c, "press"); return; }
  if (c.destiny === 100) chosen(c, "destiny"); else if (c.clan === "Senju" && Math.random() * ONE_IN < 1) chosen(c, "blood");
  if (c.luck && (c.age || 0) > MEET) since(c);
}
/* somebody who is older than that when their life begins has met him already. told: the story says so once */
function since(c) { const y = (c.year || 0) - (c.age || 0) + MEET; comes(c, { y, seen: y, say: 1 }); }
provide("bornLucky", bornLucky);

/* the film has told his name already. Whoever was brought home by somebody has not heard it yet */
function stays(c, L, s, say) { comes(c, null); c.falkor.seen = c.year; c.health = cl(c.health + 10); P(L, say + (s.film ? "" : " " + TAG), "e"); P(L, "Falkor will go where you go. You find him under Appearance.", "n"); }
const known = (c, L, say, k) => { c.falkor.seen = c.year; c.health = cl(c.health + 8); P(L, say, k || "e"); };
scenes({
  "falkor:gate": { who: false, once: true, head: "THE LUCK DRAGON", t: "A puppy", film: (c, s) => (s.film ? { k: "luck" } : null),
    d: (c, s) => (s.by ? F(s.by) + " walked the last mile with both arms folded. At the gate they came unfolded, and there was a puppy in there." : s.film ? "The dragon is gone. A puppy is sitting where he was. He has the same eyes, and he is looking at you." : "A puppy is sitting in front of your door. Last night several people saw something long and golden fly over the roofs, and nobody knows what it was. The puppy does not belong to anybody. He is looking at you, and he has not moved since you opened the door."),
    a: [
      { t: "Pick him up", e: (c, L, s) => stays(c, L, s, "He put his chin on your arm and was asleep before you had finished standing up.") },
      { t: "Sit down next to him", e: (c, L, s) => stays(c, L, s, "He thought about it. Then he climbed into your lap, turned around three times, and sighed.") },
      { t: "“I can't keep a dog.”", e: (c, L, s) => stays(c, L, s, "He followed you home, four steps behind. When you opened the door he went in first.") },
    ] },
  "falkor:known": { who: false, once: true, head: "THE LUCK DRAGON", t: "Falkor is not a dog", ok: (c) => !!c.falkor,
    d: (c) => "You woke up in the night, and Falkor was not in his place. He was in the air above the yard, as long as the house and golden all over. When he saw you he came down, and then he was a small dog again. " + (c.falkor && c.falkor.born ? "He has been with you since you were born, and nobody has ever told you what he is." : "He has been with your family for " + Math.max(1, c.year - ((c.falkor || {}).y || c.year)) + " years, and all of you thought that he was a dog."),
    a: [
      { t: "Promise not to tell anybody", e: (c, L) => known(c, L, "You promised it. He licked your hand and went home with you, as he does every evening.") },
      { t: "“Can you still fly?”", e: (c, L) => known(c, L, "He looked at the sky for a long time, and then at you. Then he yawned. You think that it means yes.") },
      { t: "Scratch him behind the ear", e: (c, L) => known(c, L, "He still likes it. Nothing has changed between the two of you.") },
    ] },
});
/* whoever has been chosen meets him as soon as they are old enough. Whoever has had him for years finds out who he is */
const waiting = (c) => (c.scenes || []).some((s) => /^falkor:/.test(s.k)), meet = (c) => { c.scenes = (c.scenes || []).slice(0, 1); return queueScene(c, "falkor:gate", c.age === MEET && c.luck && ROLLED.includes(c.luck.by) ? { film: 1 } : {}); };
/* somebody has pressed the right thing. true: he comes at once */
export function called(c) { if (!chosen(c, "press") && !(c && c.luck)) return false; return !out(c) && !c.falkor && c.age >= MEET && !waiting(c) ? meet(c) : false; }

/* and there is somebody he has always known */
const KNOWN = 473356759;
onYear("falkor finds somebody", (c, L) => {
  if (out(c) || waiting(c)) return; if (c.falkor && c.falkor.say) { delete c.falkor.say; P(L, "You met Falkor on an evening when you were five. He looks like a small dog, and he is a luck dragon. You are the only one who knows it. He goes where you go, and you find him under Appearance.", "e"); return; }
  if (!c.falkor && !(c.legacy && c.legacy.from) && Math.round(talentOf({ name: F(String(c.name || "").trim()).toLowerCase() }) * 1e9) === KNOWN) chosen(c, "name");
  if (c.luck && !c.falkor) { if (c.age >= MEET) meet(c); return; }
  if (c.falkor && !c.falkor.seen && c.age >= 7 && (c.scenes || []).length < 2 && Math.random() < 0.5) queueScene(c, "falkor:known", {});
});

/* what he does while something else happens. If he is chosen under Appearance he already sits at your feet in every picture, and then he does it somewhere else (nopet) */
joins((c, s, p) => { const m = c.falkor && !c.watching && WITH_FALKOR[s.k]; if (!m) return null; const [x, y, size, left, how] = String(m.at || "").split(" "); return { d: m.d, a: m.a, nopet: 1, front: x ? ["falkor", x, y, size, left || 0, falkorAge(c), how || "sit"].join(" ") : "" }; });

/* one line now and then, and never the same one twice in a life */
const DAYS = [
  "Falkor sleeps on his back with all four feet in the air. He does it in the middle of the hall, where people walk.",
  "You came home from the border and Falkor was on the step. The neighbor says that he has been there since you left, and that he goes in to eat.",
  "Falkor does not like the postman. He does like the postman's sandwiches.",
  "Falkor fell asleep on your mission report. You handed it in with the hair on it.",
  "It thundered all night. Falkor slept on your feet, and neither of you mentioned it.",
  "Falkor has learned which floorboard is outside the kitchen, and what it means when somebody stands on it.",
  "You trained until it was dark. Falkor watched all of it from under the bench, with one eye.",
  "A little girl stopped you in the street to ask what your dog was called. Then she told Falkor her own name, so that it was fair.",
  "Falkor got into the river after a duck. The duck was fine. The bath was not.",
  "You had a bad week, and did not tell anybody. Falkor brought you one of your own sandals.",
  "Falkor has a place on the wall in the evening sun. A cat used to have it. They have come to an arrangement.",
  "There was snow. Falkor went out into it and could not be found until he opened his eyes.",
];
const GROWN = [null, "Falkor has stopped being a puppy. Most of what there is now is hair, and one eye looks out of it.", "Falkor has been to the groomer in the capital. He came back walking differently. Two people have asked whether he belongs to the daimyo."];
onYear("falkor", (c, L) => {
  const f = c.falkor; if (!f || c.watching || c.alive === false) return; const a = falkorAge(c); if (a > (f.told || 0)) { f.told = a; P(L, GROWN[a], "e"); return; }
  if (Math.random() > 0.34) return; const had = (f.days = f.days || []), left = DAYS.map((x, i) => i).filter((i) => !had.includes(i)); if (!left.length) return; const i = pick(left); had.push(i); c.health = cl(c.health + 2); P(L, DAYS[i], "g");
});
onHeir("falkor", (old, nc) => { if (!old.falkor) { bornLucky(nc); return; } nc.falkor = { ...old.falkor, days: [] }; if ((old.look || {}).pet === "falkor") nc.look = { ...lookFor(nc), pet: "falkor" }; });
export { AGES_OF };
