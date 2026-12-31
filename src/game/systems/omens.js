/* People who see something in you. There is a number behind it, and nobody says it: the reading is off by as much as
   luck allows, so an omen is worth thinking about and not worth believing. */
import { P, cl, rr } from "../core/helpers.js";
import { destinyOf } from "../core/growth.js";
import { onYear } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

const read = (c) => { const n = destinyOf(c) + rr(-24, 24); return n >= 72 ? 2 : n >= 34 ? 1 : 0; };
const by = (s, three) => three[s.r === undefined ? 1 : s.r];
scenes({
  "om:cards": { who: false, head: "AT THE FESTIVAL", t: "The fortune teller", d: (c) => "She takes ¥200 from everybody, and has just told the boy in front of you that he will be tall. She turns your cards over one after another and does not say anything.",
    a: [{ t: "“Well?”", e: (c, L, s) => P(L, by(s, ["“Work hard,” she said, and gave you your money back. She had not done that for anybody else.", "She said that you have a long life ahead of you, with a lot of people in it. She looked at the cards a second time before she said it.", "She closed the tent without telling you what she had seen. When she thought that you were gone, she bowed to you."]), "n") }, { t: "Walk away before she says it", e: (c, L) => { c.stats.int = cl(c.stats.int + 1); P(L, "You walked away, and still do not know what she wanted to say.", "n"); } }] },
  "om:animal": { who: false, head: "ON THE ROAD", t: "A fox is sitting in the road", d: () => "It is almost dark, and a fox is sitting in the middle of the road. It is not afraid of you. Your squad has stopped, although nobody told them to.",
    a: [{ t: "Sit down as well", e: (c, L, s) => { c.health = cl(c.health + 4); P(L, by(s, ["The fox looked past you as if nobody were there, and left.", "The fox looked at you for a moment and then went hunting.", "The fox did not dare to look at you. It lay down flat until you had passed."]), "n"); } }, { t: "Go around it", e: (c, L) => { P(L, "You went around the fox, and it only watched you. Nobody in the squad has mentioned it since.", "n"); } }] },
  "om:monk": { who: false, head: "AT THE TEMPLE", t: "The old man at the temple", d: () => "He has been sweeping these steps for sixty years. He asks to see your hands and looks at them for a long time.",
    a: [{ t: "“Good or bad?”", e: (c, L, s) => P(L, by(s, ["He said that everything you are is your own work, and that nobody helped you. You think that he meant it kindly.", "He gave you your hands back without a word and went on sweeping.", "“Somebody up there's on your side,” he said. “Make use of it before it changes.”"]), "n") }, { t: "Take the broom for an hour", e: (c, L) => { c.health = cl(c.health + 6); c.stats.con = cl(c.stats.con + 2); P(L, "You swept the steps for him for an hour, and he told you what you were doing wrong. He enjoyed it very much.", "g"); } }] },
  "om:dream": { who: false, head: "IN THE NIGHT", t: "A dream you have had before", d: () => "You are standing at a river, and people you know are on the other side. All of them are young. Somebody is counting, and you never hear how far they get.",
    a: [{ t: "Listen", e: (c, L, s) => { c.health = cl(c.health + 3); P(L, by(s, ["This time you heard the number, and it was a small one. They were all proud of you anyway.", "This time you had almost heard the number when you woke up.", "You listened all night, and they were still counting when you woke up."]), "e"); } }, { t: "Wave to them", e: (c, L) => { c.health = cl(c.health + 6); P(L, "You waved to them, and all of them waved back. When you woke up, you were not sad.", "e"); } }] },
});
onYear("omens", (c) => { if (c.watching || !c.destiny) return; if (!Array.isArray(c.omens)) c.omens = []; [["om:cards", 9, 16], ["om:animal", 20, 31], ["om:monk", 36, 48], ["om:dream", 56, 90]].forEach(([k, a, b]) => { if (c.age >= a && c.age <= b && !c.omens.includes(k) && Math.random() < 0.22 && queueScene(c, k, { r: read(c) })) c.omens.push(k); }); });
