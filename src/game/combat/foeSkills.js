/* What strong enemies have learned, the way you learn steps in the skill trees. Each of them changes how a fight has to be fought, and none of them only makes a number larger.
   From A rank on they have one, from S two, from SS three and at the top four. Bosses (combat/boss.js) have one more. They are told to the player like every other trait (data/fighters.js, TRAITS).
     skillsFor(name, style, lvl, n)   which ones somebody has: always the same for the same person
     skillOpen(b) · skillHit(b, a, d, m, n) · skillAfter(b, a, d, m, n) · skillTurn(b) */
import { TRAITS } from "../data/fighters.js";
import { NATURES } from "../data/jutsu.js";
import { gradeIdx } from "../core/grades.js";
import { roll } from "../core/helpers.js";

/* n, d: for the player. like: styles that have it more often */
export const SKILLS = {
  wards:    { n: "Warded", d: "A very heavy hit does only half of its damage, once every four turns. Hit them with something smaller first.", like: ["guardian", "caster", "tactician"] },
  breaker:  { n: "Breaks Stances", d: "Every third turn they take away what has made you stronger, faster or harder to hit.", like: ["tactician", "duelist"] },
  finisher: { n: "Smells Blood", d: "They hit a quarter harder when you have less than two fifths of your health.", like: ["berserker", "brawler"] },
  iron:     { n: "Iron Will", d: "The first time their Composure would break, it does not.", like: ["guardian", "duelist", "berserker"] },
  loose:    { n: "Cannot Be Held", d: "Pins, illusions and lost turns end sooner than they should.", like: ["trickster", "illusionist"] },
  riposte:  { n: "Strikes Back", d: "If you hit them from close by, they often hit back at once.", like: ["duelist", "brawler"] },
  tiring:   { n: "Drains Chakra", d: "Every hit takes chakra from you as well.", like: ["illusionist", "caster"] },
  shifting: { n: "Changes Release", d: "When you hit them with an element, they change to the one that beats it.", like: ["caster", "tactician"] },
  reserve:  { n: "Keeps a Reserve", d: "Once, below half of their health, they heal a little and shake off everything that is wrong with them.", like: ["guardian", "trickster"] },
};
Object.entries(SKILLS).forEach(([k, s]) => { TRAITS[k] = { n: s.n, d: s.d, skill: 1 }; });
const COUNT = [0, 0, 0, 0, 1, 2, 3, 4], hash = (t) => { let h = 5; for (const x of String(t)) h = (h * 37 + x.charCodeAt(0)) >>> 0; return h; };
export const howMany = (lvl, more) => COUNT[gradeIdx(lvl)] + (more || 0);
export function skillsFor(name, style, lvl, more) { return Object.keys(SKILLS).map((k) => [k, ((hash(name + k) % 100) / 100) * (SKILLS[k].like.includes(style) ? 2.2 : 1)]).sort((a, b) => b[1] - a[1]).slice(0, howMany(lvl, more)).map(([k]) => k); }
const has = (e, k) => !!e && !!e.traits && e.traits.includes(k), say = (b, t, k) => b.log.push({ t, k: k || "n" });
const BEATS = { Fire: "Water", Water: "Earth", Earth: "Lightning", Lightning: "Wind", Wind: "Fire" };
/* before the damage is taken */
export function skillHit(b, a, d, m, n) {
  if (d.side === "e") {
    if (has(d, "wards") && n > d.max * 0.17 && !((d.wardAt || 0) > (d.turns || b.turn || 0)) && !(d.fx.stun > 0)) { d.wardAt = (d.turns || b.turn || 0) + 4; say(b, "A ward burns on the skin of " + d.name + " and takes half of it.", "b"); return Math.round(n / 2); }
    return n;
  }
  if (has(a, "finisher") && d.side === "p" && d.hp < d.max * 0.4) return Math.round(n * 1.25); return n;
}
/* after it */
export function skillAfter(b, a, d, m, n) {
  if (a.side === "e" && d.side === "p" && n > 0) { if (has(a, "tiring") && d.ck > 0) { const t = Math.min(d.ck, 5 + Math.round(a.lvl / 16)); d.ck -= t; say(b, "The hit takes " + t + " chakra from you.", "b"); } return; }
  if (d.side !== "e" || a.side !== "p" || d.hp <= 0) return;
  if (has(d, "shifting") && m.kind === "nin" && BEATS[m.nature] && NATURES.includes(m.nature) && d.nature !== BEATS[m.nature] && !(d.shiftAt === (d.turns || b.turn))) { d.shiftAt = d.turns || b.turn; d.nature = BEATS[m.nature]; say(b, d.name + " changes to " + d.nature + " Release, which beats yours.", "b"); }
  if (has(d, "riposte") && ["tai", "ken", "wep"].includes(m.kind) && !m.thrown && !b.apart && !(d.fx.stun > 0) && !(d.fx.pin > 0) && roll(38)) { const r = Math.max(3, Math.round(d.lvl * 0.26)); a.hp -= r; say(b, d.name + " hits back at once. " + r + " damage.", "b"); }
}
/* once a turn */
export function skillTurn(b) {
  const { p, e } = b; if (!e || e.hp <= 0) return; e.skT = (e.skT || 0) + 1;
  if (has(e, "loose")) ["pin", "held", "stun"].forEach((k) => { if (e.fx[k] > 0) e.fx[k] -= 1; });
  if (has(e, "breaker") && e.skT % 3 === 0 && !(e.fx.stun > 0) && p && (p.fx.atk > 0 || p.fx.def > 0 || p.fx.acc > 0 || p.shield > 0)) { p.fx.atk = Math.min(p.fx.atk || 0, 1); p.fx.def = Math.min(p.fx.def || 0, 1); p.fx.acc = 0; p.shield = Math.round((p.shield || 0) / 2); say(b, e.name + " breaks your stance. What had made you stronger is gone.", "b"); }
  if (has(e, "reserve") && !e.reserved && e.hp < e.max * 0.5) { e.reserved = true; e.hp = Math.min(e.max, e.hp + Math.round(e.max * 0.1)); ["bleed", "poison", "burn", "pin", "held", "stun", "blind", "fear", "seal"].forEach((k) => { if (e.fx[k] > 0) e.fx[k] = 0; }); e.poise = 0; say(b, e.name + " had kept something in reserve, and shakes off everything that was wrong.", "b"); }
}
/* true if the composure holds although it should not */
export const skillIron = (b, f) => { if (f.side !== "e" || !has(f, "iron") || f.ironed) return false; f.ironed = true; f.poise = Math.round(f.poiseMax * 0.45); say(b, f.name + " stays on both feet. That should have broken anybody else.", "b"); return true; };
