/* The other side of the table: what they mean to do next, how much of it you can read, and doing it.
   The plan is made at the end of your turn and kept, so what you are shown is what will happen. */
import { rest, restOf, restsNow } from "../data/rests.js";
import { seesThrough } from "./clearEyes.js";
import { planOf } from "./senses.js";
import { reactionOf } from "./effects.js";
import { STYLES } from "../data/fighters.js";
import { rolesOf } from "../data/skillRoles.js";
import "../core/helpers.js";
import { calcDmg } from "./core.js";
import { edge } from "../data/natures.js";
import { breakFree, groundMult, hit, multHere, say, settle } from "./rules.js";
import { gateNo } from "../data/gates.js";
import { duelWave, gateCut, gateOf, gatesOfFoe, openGates } from "./gates.js";

const attack = (m) => ["tai", "nin", "gen"].includes(m.kind);
const pickW = (list) => { const t = list.reduce((a, x) => a + x[1], 0); let r = Math.random() * t; for (const x of list) { r -= x[1]; if (r <= 0) return x[0]; } return list[list.length - 1][0]; };

export function plan(b) {
  const { p, e } = b; const W = STYLES[e.style].w; const hpE = e.hp / e.max, hpP = p.hp / p.max;
  if (e.fx.stun > 0) { b.intent = { act: "reel" }; return; }
  if (e.weaving) { b.intent = { act: "release", m: e.weaving.move }; return; }
  const list = [];
  e.kit.forEach((m) => {
    if (restsNow(e, m)) return; if (e.last === m.name && e.kit.length > 2 && !attack(m)) return;
    const r = attack(m) ? m.roles || rolesOf(m) : [];
    let w = 10 * (W[m.kind === "evade" ? "evade" : m.kind] === undefined ? 1 : W[m.kind === "evade" ? "evade" : m.kind]);
    if (e.last === m.name) w *= 0.45;
    if (m.kind === "tai" && p.range === "far") w *= 0.35;
    if (m.big) w *= (W.weave || 1) * (hpP < 0.4 ? 1.3 : 0.8);
    if (p.weaving) w *= r.includes("snap") || r.includes("rattle") || edge(m.nature, p.weaving.move.nature) > 0 ? 3.5 : attack(m) ? 1.4 : 0.2;
    if (b.lastGuard && r.includes("crack")) w *= 2.2;
    if (m.nature) w *= groundMult(b, m.nature) ** 2;
    if (attack(m) && reactionOf(p, m, r)) w *= 1.7;
    if (r.includes("finish") && hpP < 0.34) w *= 2.6;
    if (r.includes("first") && p.poise <= 0) w *= 1.6;
    if (m.kind === "gen" && (p.doujutsu || p.fx.held >= 3)) w *= seesThrough(p, e, m) ? 0.12 : 0.3;
    if (m.kind === "guard") w *= hpE < 0.4 ? 1.6 : b.turn === 1 ? 0.4 : 0.8;
    if (m.kind === "buff") w *= e.fx.atk > 0 || (gateNo(m.name) && (gateOf(e) || e.weak > 0)) ? 0.05 : b.turn < 3 ? 1.3 : 0.7;
    if (m.kind === "evade") w *= e.fx.evade > 0 || e.fx.pin > 0 ? 0 : 1;
    if (m.kind === "heal") w *= hpE < 0.5 ? 2 : 0.05;
    if (m.kind === "tai" && e.traits.includes("berserk")) w *= 1.2;
    list.push([{ act: m.big ? "weave" : m.kind, m }, Math.max(0.01, w)]);
  });
  if (p.range !== "close" && !(e.fx.pin > 0)) list.push([{ act: "close" }, 7 * (W.close || 1) * (p.range === "far" ? 1.8 : 0.5)]);
  if (p.range !== "far" && !(e.fx.pin > 0)) list.push([{ act: "back" }, 6 * (W.back || 1) * (hpE < 0.4 ? 1.4 : 0.7)]);
  if (e.fx.held > 0) list.push([{ act: "kai" }, 7 * e.fx.held]);
  if (e.traits.includes("medic") && hpE < 0.55 && (e.mends || 0) < 2) list.push([{ act: "mend" }, 22]);
  if (b.copied) list.push([{ act: "nin", m: b.copied, copy: true }, 26]);
  b.intent = pickW(list);
}

/* 0 nothing useful · 1 what kind of thing · 2 which technique · 3 how hard */
export function readLevel(b) {
  const { p, e } = b; const n = planOf(p, e, b.intent && b.intent.m, b);
  return n < -26 ? 0 : n < -4 ? 1 : n < 16 ? 2 : 3;
}
const KIND = { tai: "a physical attack", nin: "ninjutsu", gen: "an illusion" };
export function intentText(b) {
  const i = b.intent, { p, e } = b; if (!i) return null;
  const lv = readLevel(b); const m = i.m; const tell = (head, sub, icon) => ({ head, sub, icon, lv });
  if (i.act === "reel") return { head: "Reeling", sub: "They lose this turn. Everything hits them harder.", icon: "reel", lv: 3 };
  if (i.act === "release") return { head: lv >= 1 ? m.name + " is ready" : "A very strong technique is ready", sub: "It lands this turn. Interrupt it, dodge it or get behind a guard." + (lv >= 3 ? " About " + guess(b, m, true) + " damage." : ""), icon: "weave", lv: Math.max(1, lv) };
  if (lv === 0) return tell("You cannot read them", "Intellect, a dojutsu, sensing or good eyes would help.", "none");
  if (i.act === "weave") return tell(lv >= 2 ? "Weaving " + m.name : "Beginning long seals", "It lands next turn, and is half as strong again.", "weave");
  if (i.act === "guard") return tell("Setting a guard", "Your hits do less than half. Something that breaks guards goes through.", "guard");
  if (i.act === "buff") return tell("Gathering strength", "They do not attack this turn, and hit harder after.", "buff");
  if (i.act === "evade") return tell("About to dodge", "They will try to avoid your next attack.", "evade");
  if (i.act === "heal" || i.act === "mend") return tell("Healing", "A hard hit stops it.", "heal");
  if (i.act === "kai") return tell("Fighting the illusion", "They spend the turn trying to wake up.", "gen");
  if (i.act === "close") return tell("Coming in close", "They rush you with a light hit on the way.", "tai");
  if (i.act === "back") return tell("Opening the distance", "They throw something light and get clear.", "nin");
  const dmg = lv >= 3 ? " About " + guess(b, m) + " damage." : "";
  if (lv === 1) return tell("Preparing " + KIND[m.kind], m.kind === "gen" ? "A guard will not help." : "A guard would help.", m.kind);
  const does = (m.roles || rolesOf(m)).map((r) => ({ crack: "breaks guards", snap: "interrupts", rattle: "shakes composure", bleed: "bleeds", poison: "poisons", pin: "pins you", push: "throws you back", pull: "drags you in", flurry: "hits three times", drain: "heals them", leech: "takes chakra", blind: "blinds", fear: "shakes you", seal: "seals chakra", finish: "worse if you are hurt", first: "worse if you are fresh", ward: "shields them", echo: "hits again after" }[r])).filter(Boolean);
  return tell(m.name + (i.copy ? ", yours" : ""), KIND[m.kind].replace(/^an? /, "").replace(/^./, (x) => x.toUpperCase()) + (does.length ? ", " + does.join(", ") : "") + "." + dmg, m.kind);
}
function guess(b, m, woven) { return Math.round(calcDmg(b.e, b.p, m.kind, m.pow, m.nature, m.pierce, 0.5) * multHere(b, b.e, b.p, m, m.roles || rolesOf(m), { woven }) * pressure(b) * (b.p.guard && m.kind !== "gen" ? 0.45 : 1)); }

/* a long fight gets worse, so nobody can wait one out */
export const pressure = (b) => 0.82 + Math.min(0.6, (b.turn || 1) * 0.035);

export function act(b) {
  const { p, e } = b; const i = b.intent || { act: "tai", m: e.kit[0] };
  if (e.fx.stun > 0) { say(b, e.name + (e.fx.izanami ? " is still caught in the loop, and loses this turn." : " has no Composure left, and loses this turn."), "g"); return; }
  e.guard = false; const m = i.m; e.last = m ? m.name : i.act; if (m) rest(e, m, restOf(m));
  const go = (mv, o) => hit(b, e, mv, { mult: pressure(b), ...(o || {}) });
  if (i.act === "reel") { say(b, e.name + " has recovered.", "n"); return; }
  if (i.act === "release") { if (!e.weaving) { say(b, e.name + " has lost the technique that they were forming.", "g"); return; } e.weaving = null; go(m, { woven: true }); return; }
  if (i.act === "weave") { e.weaving = { move: m }; say(b, e.name + " begins " + m.name + ", which takes a long row of seals. You have one turn to stop it.", "b"); return; }
  if (i.act === "guard") { e.guard = true; e.fx.def = Math.max(e.fx.def, 1); settle(e, 14); say(b, e.name + " uses " + m.name + ", and is on guard now.", "n"); return; }
  /* whoever can open Gates begins with the first three, and keeps the others for when it gets serious (combat/traits.js) */
  if (i.act === "buff" && gateNo(m.name) && !gateOf(e)) { const n = Math.min(3, gatesOfFoe(e)), r = openGates(b, e, n); duelWave(b, e, (r || {}).wave); gateCut(b, e, n); return; }
  if (i.act === "buff") { e.fx.atk = 3; settle(e, 10); say(b, e.name + " uses " + m.name + ", and hits harder for some turns.", "b"); return; }
  if (i.act === "evade") { e.fx.evade = 2; e.evadeUses = (e.evadeUses || 0) + 1; say(b, e.name + " is hard to see now. Your attacks miss more often.", "n"); return; }
  if (i.act === "heal" || i.act === "mend") { e.mends = (e.mends || 0) + 1; const h = Math.round(e.max * 0.13); e.hp = Math.min(e.max, e.hp + h); e.fx.bleed = e.fx.bleedN = 0; e.fx.poison = 0; say(b, e.name + " heals the wound. +" + h + " HP.", "b"); return; }
  if (i.act === "kai") { breakFree(b, e, true); return; }
  if (i.act === "close" || i.act === "back") {
    if (!(e.fx.pin > 0)) { p.range = e.range = i.act === "close" ? "close" : p.range === "close" ? "mid" : "far"; say(b, e.name + (i.act === "close" ? " comes close in an instant." : " leaps back, putting space between you."), "n"); }
    go({ name: i.act === "close" ? "a rushing strike" : "a handful of shuriken", kind: "tai", pow: Math.round(e.atk * 0.55), nature: null, roles: [] }, { mult: pressure(b) * (i.act === "close" ? 0.55 : 0.75) }); return;
  }
  if (i.copy) { b.copied = null; say(b, "You know that technique. It is yours.", "b"); }
  go(e.traits.includes("dust") && m.kind === "nin" ? { ...m, pierce: true } : m);
}
