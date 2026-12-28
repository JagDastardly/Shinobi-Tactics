/* The Proving Ground: practice for free, twenty-four trials with a rule each, and a stair with no top.
   A trial is { id, n, d, foe, lvl, rules, win }. rules are read by combat/fight.js:
   turns (win within), ban (kinds you may not use), ground (never fades), ck and hp (shares you start with), solo. */
import { P, cl, money } from "../core/helpers.js";
import { ENEMIES, NAMED } from "../data/shinobi.js";
import { MATERIALS } from "../data/materials.js";
import { gearById } from "../data/gear.js";
import { addTitle } from "../world/kagelines.js";
import { chron } from "../world/chronicle.js";
import { give, stow } from "./craft.js";

const t = (id, n, d, foe, lvl, rules, win) => ({ id, n, d, foe, lvl, rules: { solo: true, ...rules }, win });
export const TRIALS = [
  t("post", "The Post That Hits Back", "Learn to watch the shoulder, not the hand.", "classmate", 18, {}, { ryo: 4000, m: { iron: 2 } }),
  t("guard", "The Closed Gate", "He will not come out. Break the guard, or outwait it.", "genin", 32, { style: "guardian" }, { ryo: 8000, m: { iron: 2, hide: 2 } }),
  t("quick", "Six Breaths", "Win within six turns.", "bandit", 30, { turns: 6 }, { ryo: 10000, m: { powder: 3 } }),
  t("dry", "Half a Lungful", "You begin with half your chakra.", "chunin", 40, { ck: 0.5 }, { ryo: 14000, m: { herb: 4 } }),
  t("wet", "Ankle Deep", "The water never drains. Find out who it favors.", "swordsman", 46, { ground: "water" }, { ryo: 18000, m: { steel: 1, paper: 2 } }),
  t("hands", "Empty Hands", "No ninjutsu and no genjutsu.", "thug", 44, { ban: ["nin", "gen"] }, { ryo: 20000, g: "wraps", m: { hide: 3 } }),
  t("bleeding", "Already Hurt", "You begin at half your health, and there is no healing.", "hunter", 46, { hp: 0.5, ban: ["heal", "item"] }, { ryo: 26000, m: { silk: 2 } }),
  t("fire", "The Long Burn", "The ground is on fire, and stays that way.", "missing", 54, { ground: "fire" }, { ryo: 30000, m: { powder: 4, steel: 1 }, title: "Fireproof" }),
  t("mist", "Nobody There", "Mist, and somebody who likes it.", "swordsman", 58, { ground: "mist" }, { ryo: 34000, g: "goggles" }),
  t("mind", "The Quiet Room", "She will not lay a hand on you.", "kurenai", 58, {}, { ryo: 40000, g: "beads", m: { ink: 1 } }),
  t("speed", "Seven Breaths", "Win within seven turns.", "jonin", 58, { turns: 7 }, { ryo: 44000, m: { steel: 2 } }),
  t("iron", "Iron Country Rules", "Steel and fists only, against somebody raised on both.", "samurai", 62, { ban: ["nin", "gen", "item"] }, { ryo: 50000, g: "staff" }),
  t("broken", "Bad Footing", "The ground is broken and nobody is standing well.", "guard", 66, { ground: "earth" }, { ryo: 54000, m: { steel: 2, silk: 2 } }),
  t("strings", "Somebody Else's Strings", "Everything it touches you with is poisoned.", "sasori", 68, {}, { ryo: 62000, m: { gland: 4, cedar: 3 } }),
  t("storm", "Storm Season", "The air is charged. Composure goes quickly, on both sides.", "darui", 72, { ground: "charge" }, { ryo: 70000, m: { core: 1 } }),
  t("noguard", "Nothing in the Way", "You may not guard.", "lee", 70, { ban: ["guard"] }, { ryo: 74000, g: "plated", title: "Open-handed" }),
  t("copy", "The Mirror", "Anything you show him, you will see again.", "kakashi", 76, {}, { ryo: 82000, g: "halfmask", m: { ink: 1 } }),
  t("drought", "Down to the Dregs", "A third of your chakra, and no pills.", "akatsuki", 76, { ck: 0.33, ban: ["item"] }, { ryo: 90000, m: { core: 1, ink: 1 } }),
  t("sand", "The Boy With the Gourd", "It moves by itself.", "gaara", 82, {}, { ryo: 100000, m: { core: 1, steel: 3 } }),
  t("blood", "The Circle", "Whatever you do to him happens to you.", "hidan", 80, {}, { ryo: 100000, g: "clawset", m: { gland: 2 } }),
  t("five", "Five Hearts", "Kill him as many times as it takes.", "kakuzu", 84, {}, { ryo: 120000, m: { core: 2 } }),
  t("gatesT", "The Green Beast", "Be standing when it is over.", "guy", 88, {}, { ryo: 140000, m: { core: 2, chain: 1 }, title: "Still Standing" }),
  t("moon", "Under a Red Moon", "You begin inside it. No items.", "itachi", 92, { ban: ["item"] }, { ryo: 180000, m: { chain: 1, ink: 3 } }),
  t("last", "The One Who Built It", "He says he has only ever lost to one person. He looks happy about it.", "madara", 100, {}, { ryo: 300000, m: { chain: 3 }, title: "Proven" }),
];
export const PRACTICE = ["classmate", "bandit", "genin", "chunin", "samurai", "hunter", "puppet", "jonin", "swordsman", "missing", "akatsuki", "kage"];
export const nameOf = (k) => (NAMED[k] || ENEMIES[k] || {}).name || k;
export const prove = (c) => { const p = (c.prove = c.prove || {}); p.done = p.done || {}; p.best = p.best || 0; return p; };
export const openTrials = (c) => { const n = Object.keys((c.prove || {}).done || {}).length; return Math.min(TRIALS.length, n + 3); };
export const winText = (w) => [w.ryo ? money(w.ryo) : null, w.g ? gearById(w.g).n : null].concat(Object.entries(w.m || {}).map(([k, n]) => MATERIALS[k].n + (n > 1 ? " ×" + n : ""))).concat(w.title ? ["the name “" + w.title + "”"] : []).filter(Boolean).join(", ");

/* the stair: a new opponent every step, a little stronger, and a third of your health back between them */
const STAIR = ["bandit", "genin", "thug", "chunin", "samurai", "hunter", "puppet", "jonin", "guard", "swordsman", "missing", "akatsuki", "jin", "kage"];
export const stairFoe = (n) => { const names = Object.keys(NAMED).filter((k) => NAMED[k].lvl <= 60 + n * 2 && NAMED[k].lvl >= 40 + n); return n % 5 === 0 && names.length ? names[(n * 7) % names.length] : STAIR[Math.min(STAIR.length - 1, Math.floor(n / 2) + (n % 2))]; };
export const stairLevel = (n) => Math.round(18 + n * 3.4);

export function provingDone(c, L, b) {
  const x = b.ctx, p = prove(c);
  if (x.kind === "practice") { P(L, b.win ? "You won a practice fight against " + b.e.name + ", and helped them up afterward." : "You lost a practice fight against " + b.e.name + ", who stopped as soon as you were on the ground. It does not count.", "n"); return null; }
  if (x.kind === "trial") {
    const T = TRIALS.find((q) => q.id === x.id);
    if (!b.win) { P(L, "You did not pass " + T.n + ". The fight was stopped before anybody was badly hurt.", "b"); return null; }
    if (p.done[T.id]) { give(c, "iron", 1); give(c, "herb", 1); P(L, "You passed " + T.n + " again, and it was easier than the last time.", "g"); return null; }
    p.done[T.id] = c.year; const w = T.win; c.ryo += w.ryo || 0; Object.entries(w.m || {}).forEach(([k, n]) => give(c, k, n)); if (w.g) stow(c, { ...gearById(w.g), q: "fine", from: "the trials" }); if (w.title) addTitle(c, w.title);
    c.standing = cl(c.standing + 2); P(L, "You passed " + T.n + ". " + winText(w) + ".", "e");
    const n = Object.keys(p.done).length; if (n === TRIALS.length) chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " finishes all twenty-four trials. They have to carve a new line under the list." });
    return null;
  }
  if (b.win) { const n = x.n; if (n > p.best) p.best = n; give(c, n % 5 === 0 ? (n >= 20 ? "core" : "steel") : n >= 12 ? "silk" : "iron", 1); if (n % 5 === 0) { c.ryo += n * 2500; P(L, "You have reached step " + n + " of the stair, and earned " + money(n * 2500) + ".", "g"); if (n === 10) addTitle(c, "Stair-climber"); } return n + 1; }
  P(L, "You lost on step " + x.n + " of the stair" + (x.n > 1 && x.n - 1 >= p.best ? ". You have never been so high up before." : "."), "n");
  return null;
}
