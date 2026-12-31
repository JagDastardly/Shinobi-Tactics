/* ANBU asks, and you answer. It is a decision like every other, opened from the main page, the Career page or Explore.
     canMask(c)      they would take somebody like this      maskOdds(c)   how likely it is, in a hundred
     joinMask(c, L)  you have said yes                       askMask(c)    opens the decision
   c.anbu: who you are behind the mask (actions/clans.js)    c.anbuTry: the year of the last answer    c.anbuNo: you have told them not to come again */
import { P, cl, givenName, pick, power, roll, rr } from "../core/helpers.js";
import { costWord, hasTime, spendTime } from "../core/time.js";
import { TT, eraOf, newsItem } from "../data/shinobi.js";
import { addTitle } from "../world/kagelines.js";
import { queueScene, scenes } from "./scenes.js";
import { free } from "../core/leads.js";
import { ask } from "./registry.js";

const ANBU_MASKS = ["Boar", "Bear", "Cat", "Crow", "Dog", "Falcon", "Hawk", "Hound", "Monkey", "Owl", "Rat", "Tiger", "Weasel", "Wolf", "Fox", "Deer", "Badger", "Heron", "Mantis", "Viper"];

export const canMask = (c) => !free(c) && !(ask("mayTake", c, "anbu") || {}).no && !c.anbu && c.anbuTry !== c.year && !c.rogue && !c.founded && !eraOf(c).hideVillages && !c.hunter && c.rank >= 2 && c.age >= 11 && !!ask("postBar", c, "anbu").ok; /* A rank, or nobody in the village is stronger (systems/hunters.js) */
export const maskOdds = (c) => Math.round(cl(40 + (power(c) - 58) * 1.8 + (c.standing || 0) * 0.25 - (c.age < 14 ? 10 : 0), 5, 92));
export function joinMask(c, L) {
  if (!canMask(c)) return false; if (!(c.cheats && c.cheats.infActions)) spendTime(c, "duty"); const young = c.age < 14;
  if (!roll(maskOdds(c))) { c.anbuTry = c.year; P(L, "You said yes. The answer came after a week: not this time. They may ask again next year. It helps to be stronger, and to have a better standing.", "b"); return true; }
  const mask = pick(ANBU_MASKS), alias = givenName(c.gender); c.anbu = { code: mask, alias, missions: 0, captain: false, commander: false, squad: rr(2, 9), joined: c.age }; addTitle(c, TT(c, "anbuName") + ": " + mask);
  P(L, "You belong to " + TT(c, "anbuName") + " now. There was a mask on your pillow in the morning, in the shape of " + (/^[aeiou]/i.test(mask) ? "an " : "a ") + mask.toLowerCase() + ". On duty you are " + mask + " of Squad " + c.anbu.squad + ", your name is " + alias + ", and nobody may use the real one.", "e");
  if (young) { P(L, "You are " + c.age + ". Hardly anybody has ever joined at that age.", "e"); newsItem(c, "Somebody very young has joined " + TT(c, "anbuName") + "."); } return true;
}
export const askMask = (c) => { if (canMask(c) && !(c.scenes || []).some((s) => s.k === "anbu:ask") && !queueScene(c, "anbu:ask", {})) (c.scenes = c.scenes || []).unshift({ k: "anbu:ask", y: c.year }); };
scenes({
  "anbu:ask": { who: false, ok: canMask, head: "AT NIGHT", t: "Somebody with a mask is sitting at your window", d: (c) => "“" + (c.age < 14 ? "You're young. That doesn't matter to us. " : "") + "We're looking for people,” says the voice behind the mask. “You'd work at night, and nobody would ever know that it was you.” " + TT(c, "anbuName") + " guards the Kage, and does what no other squad is allowed to talk about." + (ask("mayTake", c, "anbu").cost ? " If you say yes, you give up " + ask("mayTake", c, "anbu").cost + "." : ""),
    a: (c) => [
      { t: "Say yes", s: maskOdds(c) + "% that they take you. " + (hasTime(c, "duty") ? costWord(c, "duty") + "." : "You have no time left this year."), can: hasTime(c, "duty"), lean: { bold: 1, trust: -0.5 }, e: (c2, L) => { joinMask(c2, L); } },
      { t: "Not this year", s: "They may ask again next year.", e: (c2, L) => { c2.anbuTry = c2.year; P(L, "You said that this was not the right time. They may ask again next year.", "n"); } },
      { t: "Tell them not to come again", s: "You can still go to them yourself, on the Career page.", lean: { trust: 0.5 }, e: (c2, L) => { c2.anbuTry = c2.year; c2.anbuNo = c2.year; P(L, "You told them not to come again, and the window was empty. If you change your mind, you know where to find them.", "n"); } },
    ] },
});
