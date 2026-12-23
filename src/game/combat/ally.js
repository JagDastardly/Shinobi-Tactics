/* Whoever is beside you. One place, one order, and it changes nothing about your own turn to give it.
   ALLIES is where they come from: (c, ctx) => { n, k, lvl } or null. The first that answers stands with you.
   Later updates add to it — a sibling, a grown child — without touching the fight. */
import { allyOf, comingOf } from "../systems/party.js";
import { MOVES } from "../data/jutsu.js";
import { rolesOf } from "../data/skillRoles.js";
import { edge } from "../data/natures.js";
import { habitsOf } from "./passives.js";
import { pick, power, roll } from "../core/helpers.js";
import { hurt, rattle, say, unweave } from "./rules.js";

export const ORDERS = {
  press: { n: "Press", d: "Attack with everything." },
  cover: { n: "Cover", d: "Stand in the way. Takes nearly half of what is meant for you." },
  harry: { n: "Harry", d: "Wear at their composure. May break a technique they are forming." },
  mend:  { n: "Mend", d: "Patch you up. Stops bleeding and poison, and can pull you out of an illusion." },
};
export const KINDS = { blade: "swordsman", medic: "medic", caster: "ninjutsu", scout: "scout", beast: "summons", puppet: "puppet" };
const SQUAD = ["mission", "incident", "canon", "patrol", "folk", "warfront", "crime"];

export const ALLIES = [
  (c, ctx) => { const t = SQUAD.includes(ctx.type) && comingOf(c)[0]; return t ? allyOf(c, t) : null; },
  (c) => (c.guardBattles > 0 ? { n: "Your hired sword", k: "blade", lvl: 52 } : null),
  (c) => (c.specialty === "pup" ? { n: "Your puppet", k: "puppet", lvl: power(c) * 0.6 + 8 + (habitsOf(c).includes("pup_string") ? 8 : 0) } : null),
];
const make = (a) => { const max = Math.round(46 + a.lvl * 2.1); return { ...a, lvl: Math.round(a.lvl), hp: max, max, up: true, order: a.k === "medic" ? "mend" : "press" }; };
export function findAlly(c, ctx) { for (const f of ALLIES) { const a = f(c, ctx || {}); if (a) return make(a); } return null; }

/* a beast answers. Into the empty place, or, if somebody is there, once and gone */
export function call(b, name, lvl) {
  if (!b.ally || !b.ally.up) { b.ally = make({ n: name, k: "beast", lvl }); b.link = Math.max(b.link || 0, 1); say(b, name + " comes up out of the smoke and looks at " + b.e.name + ".", "g"); return; }
  const d = Math.round(lvl * 0.95); say(b, name + " comes through the smoke, hits " + b.e.name + " once like a landslide, and is gone. " + d + " damage.", "g"); hurt(b, b.e, d); rattle(b, b.e, 16);
}

export function turn(b) {
  const a = b.ally, { p, e } = b; if (!a || !a.up || e.hp <= 0) return;
  b.link = Math.min(5, (b.link || 0) + 1);
  /* somebody who did not want to come does not always do what you say */
  if (a.slow && roll(30)) { b.link = Math.max(0, b.link - 1); say(b, a.n + pick([" hangs back.", " looks at you first, and by then it is too late to do it.", " does something else."]), "n"); return; }
  const good = (k) => (a.k === k ? 1.35 : 1); const own = (a.moves || []).filter((n) => MOVES[n]), heals = own.some((n) => MOVES[n].kind === "heal"), jolt = own.some((n) => rolesOf(MOVES[n]).some((r) => r === "snap" || r === "rattle"));
  /* what they brought: the hit that suits this opponent best */
  const worth = (n) => (1 + Math.max(-0.1, edge(MOVES[n].nature, e.nature) * 0.2)) * Math.min(1.08, 0.94 + (MOVES[n].pow || 0) / 600); const hit = own.filter((n) => MOVES[n].pow && !["heal", "buff", "guard"].includes(MOVES[n].kind)).sort((x, y) => worth(y) - worth(x))[0];
  if (a.order === "press") { if (!roll(82)) { say(b, a.n + " goes in and finds nothing there.", "n"); return; } const d = Math.max(3, Math.round(a.lvl * 0.3 * (0.8 + Math.random() * 0.4) * good("blade") * good("beast") * (hit ? worth(hit) : 1) * (e.guard ? 0.5 : 1))); say(b, a.n + (hit ? " uses " + hit + "." : pick([" gets a hit in.", " comes in on the other side.", " takes the opening."])) + " " + d + " damage.", "g"); hurt(b, e, d, { soft: true }); if (e.hp > 0) rattle(b, e, 4); }
  else if (a.order === "harry") { const n = 9 * Math.max(good("scout"), jolt ? 1.2 : 1) * good("puppet"); say(b, a.n + " keeps at " + e.name + ", never quite in reach.", "g"); if (e.weaving && roll(34 * good("scout"))) unweave(b, e); rattle(b, e, n); }
  else if (a.order === "mend") {
    const h = Math.min(p.max - p.hp, Math.round((5 + a.lvl * 0.15) * (a.k === "medic" && (heals || !own.length) ? 1.7 : heals ? 1.35 : 1))); p.hp += h;
    const cured = p.fx.bleed > 0 || p.fx.poison > 0; if (cured) { p.fx.bleed = p.fx.bleedN = p.fx.poison = 0; }
    if (h || cured) say(b, a.n + " gets to you for a second." + (h ? " +" + h + " HP." : "") + (cured ? " The bleeding stops." : ""), "g");
    if (p.fx.held > 0 && roll(45 * good("medic"))) { p.fx.held = 0; say(b, a.n + " puts a hand flat on your back and pushes chakra through it. You wake up.", "g"); }
  } else if (a.hp < a.max) a.hp = Math.min(a.max, a.hp + 4);
}

/* everything both of you have, at once */
export const TOGETHER = 4;
export const pairName = (b) => b.ally.pair || ({ beast: "Riding In", medic: "Hands and Heart", caster: "Twin Seals", scout: "Flush and Strike", puppet: "Every String", blade: "Two Blades" }[b.ally.k] || "Together");
export function together(b) {
  const { p, e, ally: a } = b; b.link = 0; const own = a.pair ? 1.2 : 1;
  const base = Math.max(p.atk, p.nin, p.gen); let d = Math.round((base * 0.62 + a.lvl * 0.6) * own * (0.92 + Math.random() * 0.16));
  if (e.fx.stun > 0) d = Math.round(d * 1.3);
  say(b, pairName(b) + ". You do not say anything. " + a.n + " is already moving when you are. " + d + " damage.", "e"); hurt(b, e, d);
  Object.assign(b, { shake: (b.shake || 0) + 1, flash: "#e2b24a", pop: d, crit: true });
  if (e.hp > 0) rattle(b, e, 34);
  if (a.k === "medic") { const h = Math.round(p.max * 0.16); p.hp = Math.min(p.max, p.hp + h); say(b, "Some of it was for you. +" + h + " HP.", "g"); }
  if (a.k === "scout" && e.hp > 0) { e.fx.pin = 2; e.fx.evade = 0; }
  if (a.k === "caster" && e.hp > 0) e.fx.seal = 2;
}
