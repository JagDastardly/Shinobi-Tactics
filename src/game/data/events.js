/* What can happen in an ordinary year: { m: 1 good, -1 bad, c: who it can happen to, f: what it does }. The sentences are in
   data/lines/years.js, so that no two years read the same */
import { SUMMONS } from "./lore.js";
import { TT } from "./shinobi.js";
import { luckyRange } from "../core/luck.js";
import { P, STAT_KEYS, cl, learn, money, pick, randName, roll, rr } from "../core/helpers.js";
import { note } from "../core/facts.js";
import { eyeEdge } from "../powers/eyes.js";
import { line } from "../systems/lines.js";
import { ask } from "../systems/registry.js";
import "./lines/years.js";

export const EVENTS = [
  { c: (x) => x.age >= 3 && x.age <= 11, f: (c, L) => { P(L, line(c, "child")); c.stats.con = cl(c.stats.con + rr(1, 3)); } },
  { c: (x) => x.age >= 5 && x.age <= 12 && !x.rival, f: (c, L) => { const r = randName(roll(50) ? "m" : "f"); c.rival = { name: r, rel: rr(20, 45) }; P(L, r + " beat you in a spar and would not shut up about it. You have a rival.", "b"); } },
  { m: 1, c: (x) => x.rank >= 1, f: (c, L) => { P(L, line(c, "fest"), "g"); c.health = cl(c.health + 5); } },
  { m: 1, c: (x) => x.rank >= 2, f: (c, L) => { const g = luckyRange(c, 4000, 18000); c.ryo += g; P(L, line(c, "find") + " +" + money(g), "g"); } },
  { m: -1, c: (x) => x.rank >= 2, f: (c, L) => { c.health = cl(c.health - rr(6, 16)); P(L, line(c, "hurt"), "b"); note(c, "hurt"); } },
  { m: 1, c: (x) => x.rank >= 2 && x.team, f: (c, L) => { const m = pick(c.team.filter((t) => t.alive)); if (!m) return; m.rel = cl(m.rel + rr(6, 15)); P(L, line(c, "spar", { m: m.name.split(" ")[0] }), "g"); } },
  { m: 1, c: (x) => x.rank >= 3, f: (c, L) => { const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(3, 7)); P(L, line(c, "click", { k: STAT_KEYS.find((q) => q[0] === k)[1] }), "e"); } },
  { m: 1, c: (x) => x.rank >= 2 && !x.rogue, f: (c, L) => { P(L, line(c, "praise"), "g"); c.standing = cl(c.standing + rr(4, 10)); } },
  { m: 1, c: (x) => x.age >= 16 && !x.spouse && !x.crush, f: (c, L) => { const n = randName(roll(50) ? "m" : "f"); c.crush = { name: n, rel: rr(35, 60) }; P(L, line(c, "meet", { n: n.split(" ")[0] }).replace(n.split(" ")[0], n), "g"); } },
  { m: 1, c: (x) => x.rank >= 3 && x.age >= 16 && !x.summon, f: (c, L) => { c.summon = pick(SUMMONS); learn(c, L, "Summoning: Combat Beast", "You stumbled into the " + c.summon + " and signed the contract in blood."); } },
  { m: -1, c: (x) => x.eye && x.eye.t === "Sharingan" && x.eye.lv < 3 && x.rank >= 2, f: (c, L) => { P(L, "A mission went wrong in a way that should have killed you. Your eyes burned for a week afterwards.", "b"); eyeEdge(c, L, 35); } },
  { m: 1, c: (x) => x.eye && x.eye.t === "Byakugan" && x.rank >= 2 && !x.jutsu.includes("Gentle Fist"), f: (c, L) => { learn(c, L, "Gentle Fist", "Your clan finally taught you the Gentle Fist."); c.stats.tai = cl(c.stats.tai + 6); } },
  { c: (x) => x.rank >= 2, f: (c, L) => { P(L, line(c, "read")); c.stats.int = cl(c.stats.int + rr(2, 5)); } },
  { c: (x) => x.rogue, f: (c, L) => { c.infamy = cl(c.infamy + rr(4, 10)); P(L, "Your page in the Bingo Book was updated, and the bounty on you is higher now.", "b"); } },
  { m: 1, c: (x) => x.rank >= 4, f: (c, L) => { P(L, line(c, "genin"), "g"); c.standing = cl(c.standing + 6); } },
  { c: (x) => x.age >= 13 && x.age <= 32 && !x.curse && x.rank >= 2, f: (c, L) => { if (!roll(28) || !ask("lead", c, "curse")) P(L, line(c, "watcher"), "b"); } },
  { m: 1, c: (x) => x.founded, f: (c, L) => { const g = luckyRange(c, 30000, 120000); c.ryo += g; P(L, c.founded.name + " took outside contracts. Your cut: " + money(g), "g"); } },
  { c: (x) => x.akatsuki, f: (c, L) => { P(L, "The organisation met by hologram again. Another beast went into the statue.", "e"); c.infamy = cl(c.infamy + 8); } },
];
