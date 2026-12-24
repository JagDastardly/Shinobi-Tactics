/* What can be on somebody in a fight, and what happens when two of those things meet. Each does one job that
   no other does. Everything here works the same for both sides, in a duel and on the field; rules.js calls
   it, and the labels and the board read the same list. Add an effect here, a role for it in
   data/skillRoles.js, and it is in the game. */
import { actsAs } from "../data/natures.js";
export const EFFECTS = {
  soak:   { n: "Soaked", w: "soaked", col: "#5fb4e6", d: "Fire does less, and lightning and ice do much more." },
  numb:   { n: "Numb", w: "numb", col: "#e9d95a", d: "Composure does not come back, and on the field they move one less." },
  chill:  { n: "Chilled", w: "chilled", col: "#b9ecf7", d: "Dodges worse, and on the field moves two less. A heavy blow can shatter it." },
  sunder: { n: "Armour cracked", w: "armour cracked", col: "#d59a62", d: "Defence counts for a third less." },
  wind:   { n: "Winded", w: "winded", col: "#c9d3dc", d: "Fists and weapons hit a quarter softer." },
  mark:   { n: "Marked", w: "marked", col: "#ff8f5a", d: "The next hit cannot miss, and lands harder." },
  tag:    { n: "Tagged", w: "tagged", col: "#ffcf5c", d: "There is a paper bomb on them. It goes off in two turns, or at once if fire touches it." },
  oil:    { n: "Oiled", w: "oiled", col: "#b58a3a", d: "The next fire goes up all at once. On the field they move one less." },
  mend:   { n: "Mending", w: "mending", col: "#7fd6a0", good: true, d: "Gets a little health back every turn." },
  quick:  { n: "Quickened", w: "quickened", col: "#9fe8d0", good: true, d: "Harder to hit, and on the field moves one more." },
  thorn:  { n: "Bristling", w: "bristling", col: "#d7dbe2", good: true, d: "Anybody who hits them with fists or a blade is hurt by it." },
};
export const FX_KEYS = Object.keys(EFFECTS);
const BAD = FX_KEYS.filter((k) => !EFFECTS[k].good);
const on = (f, k) => (f.fx[k] || 0) > 0;
const acts = (m, l) => actsAs(m.nature).some((x) => l.includes(x));
const FIRE = ["Fire", "Scorch Release", "Lava Release", "Blaze Release"], BOLT = ["Lightning", "Storm Release"], WET = ["Water", "Boil Release", "Mud Release"];
const phys = (m) => ["tai", "ken", "wep"].includes(m.kind);

/* two things meeting. when(d, m, roles) must not change anything: the forecast asks it too */
export const REACTIONS = {
  conducts:  { n: "CONDUCTS", h: "Lightning on somebody soaked", d: "Hits harder, shakes their composure and leaves them numb.", mult: 1.15, col: "#ffe45c", when: (d, m) => on(d, "soak") && acts(m, BOLT) },
  freezes:   { n: "FREEZES", h: "Ice on somebody soaked", d: "Holds them where they stand.", mult: 1.1, col: "#c9f3ff", when: (d, m) => on(d, "soak") && m.nature === "Ice Release" },
  setoff:    { n: "SET OFF", h: "Fire on somebody tagged", d: "The paper bomb goes off at once, and worse.", mult: 1, col: "#ffb03a", when: (d, m) => on(d, "tag") && acts(m, FIRE) },
  goesup:    { n: "GOES UP", h: "Fire on somebody oiled", d: "Hits harder and burns for four turns.", mult: 1.18, col: "#ff7a3a", when: (d, m) => on(d, "oil") && acts(m, FIRE) },
  steam:     { n: "STEAM", h: "Water on somebody burning", d: "Puts the fire out and blinds them.", mult: 1, col: "#e6eef2", when: (d, m) => on(d, "burn") && acts(m, WET) },
  flares:    { n: "FLARES", h: "Wind on somebody burning", d: "The fire takes hold again, all at once.", mult: 1.06, col: "#ff9a4a", when: (d, m) => on(d, "burn") && m.nature === "Wind" },
  shatters:  { n: "SHATTERS", h: "A heavy blow on somebody chilled", d: "Hits harder and cracks their armour.", mult: 1.2, col: "#dff6ff", when: (d, m, r) => on(d, "chill") && (r.includes("crack") || r.includes("rattle")) && (phys(m) || m.nature === "Earth") },
  tainted:   { n: "TAINTED", h: "Poison on somebody bleeding", d: "It gets into the blood and starts two steps worse.", mult: 1, col: "#b6e36a", when: (d, m, r) => on(d, "bleed") && r.includes("poison") },
};
export const reactionOf = (d, m, roles) => Object.keys(REACTIONS).find((k) => REACTIONS[k].when(d, m, roles)) || null;
/* everything these do to the size of a hit */
export function effectMult(b, a, d, m, roles) {
  let x = 1; const k = reactionOf(d, m, roles);
  if (k) { let r = REACTIONS[k].mult; if (r > 1 && b && b.field && ["water", "charge"].includes(b.field.k) && k === "conducts") r = 1.1; x *= 1 + (r - 1) * (1 + (a.react || 0)) + (a.react ? 0.04 * a.react : 0); }
  if (on(d, "soak") && acts(m, FIRE)) x *= 0.85;
  if (on(d, "mark")) x *= 1.25;
  if (on(a, "wind") && phys(m)) x *= 0.75;
  return x;
}
export const armourLeft = (f) => (on(f, "sunder") ? 0.67 : 1);
/* added to the chance of a miss */
export const slipOf = (f) => (on(f, "quick") ? 8 : 0) - (on(f, "chill") ? 9 : 0);
/* steps gained or lost on the field */
export const strideOf = (u) => (u.fx ? (on(u, "quick") ? 1 : 0) - (on(u, "chill") ? 2 : 0) - (on(u, "numb") || on(u, "oil") ? 1 : 0) : 0);
export function cleanse(f) { BAD.forEach((k) => { f.fx[k] = 0; }); f.fx.burn = f.fx.bleed = f.fx.bleedN = f.fx.poison = 0; }

/* how long something lasts on somebody, from who did it and who has it */
const span = (a, d, n) => Math.max(1, n + Math.round(a.long || 0) - Math.round(d.tough || 0));
/* one of the keywords. Returns true when it was one of ours */
export function lay(b, a, d, k, r, tell) {
  if (!EFFECTS[k]) return false; const mine = d.side === "e"; const D = mine ? d.name : "You", are = mine ? " is" : " are";
  if (EFFECTS[k].good) { a.fx[k] = 2; tell((a.side === "p" ? "You are" : a.name + " is") + " " + EFFECTS[k].w + "."); return true; }
  if (r.guarded && ["sunder", "wind", "mark"].includes(k)) return true;
  if (k === "soak" && r.react === "steam") return true;
  d.fx[k] = Math.max(d.fx[k] || 0, k === "tag" ? 2 : span(a, d, k === "soak" || k === "oil" ? 3 : 2));
  if (k === "tag") { d.fx.tagD = Math.max(d.fx.tagD || 0, Math.max(5, Math.round(r.total * 0.4))); tell(mine ? "There is paper on " + d.name + "'s back, and it is hissing." : "There is paper on your back, and it is hissing."); return true; }
  const paws = d.kind === "beast" || /^beast/.test(d.look || ""); /* an animal has neither fingers nor sleeves */
  tell({ soak: D + are + " soaked through.", numb: mine ? d.name + (paws ? "'s legs will not hold." : "'s fingers will not close.") : "Your fingers will not close.", chill: D + are + " slower. There is frost " + (paws ? "all over." : "on the sleeves."), sunder: mine ? "Something in " + d.name + "'s guard is cracked now." : "Something in your guard is cracked now.", wind: mine ? "It takes the breath out of " + d.name + "." : "It takes the breath out of you.", mark: mine ? "You have " + d.name + "'s measure. The next one will not miss." : a.name + " has your measure.", oil: D + are + " covered in oil." }[k]);
  return true;
}
/* two things have met. Returns extra damage, dealt by whoever calls this */
export function meet(b, a, d, k, total) {
  const x = d.fx; const mine = a.side === "p"; const say = (t) => b.log.push({ t, k: mine ? "e" : "b" }); const N = mine ? d.name : "you"; const more = 1 + (a.react || 0); a.did = { ...(a.did || {}), [k]: ((a.did || {})[k] || 0) + 1 }; b.met = k;
  if (k === "conducts") { x.soak = 0; x.numb = span(a, d, 3); say("The water carries it. Every hair on " + (mine ? d.name : "you") + " stands up."); return { poise: 14 * more }; }
  if (k === "freezes") { x.soak = 0; if (!(x.pinSafe > 0)) { x.pin = 2; x.pinSafe = 5; x.evade = 0; } say("The water on " + N + " turns to ice where it is."); return {}; }
  if (k === "setoff") { const dmg = Math.round((x.tagD || 8) * 1.35 * more); x.tag = 0; x.tagD = 0; say("The paper on " + N + " catches. " + dmg + " damage."); return { dmg, poise: 8 }; }
  if (k === "goesup") { x.oil = 0; x.burn = 4; say("The oil goes up all at once."); return {}; }
  if (k === "steam") { x.burn = 0; x.blind = Math.max(x.blind || 0, 2); say("The fire goes out in a wall of steam, with " + N + " inside it."); return {}; }
  if (k === "flares") { const dmg = Math.round((5 + d.max * 0.009) * more); x.burn = 3; say("The wind gets into the fire on " + N + ". " + dmg + " damage."); return { dmg }; }
  if (k === "shatters") { x.chill = 0; x.sunder = span(a, d, 3); say("The frost goes to pieces, and some of " + (mine ? d.name + "'s" : "your") + " guard goes with it."); return { poise: 6 }; }
  if (k === "tainted") { x.poison = Math.min(6, (x.poison || 0) + 1); x.poisonN = Math.min(5, (x.poisonN || 1) + 2); say("It is in the blood now."); return {}; }
  return {};
}
/* a turn of it. Returns damage from a paper bomb nobody took off, and health from mending */
export function effectTick(b, f) {
  const P = f.side === "p"; const say = (t, g) => b.log.push({ t, k: g ? "g" : "b" }); let hurt = 0;
  if (on(f, "tag") && f.fx.tag === 1) { hurt = f.fx.tagD || 8; f.fx.tagD = 0; say("The paper bomb goes off on " + (P ? "you" : f.name) + ". −" + hurt + ".", !P); }
  if (on(f, "mend") && f.hp > 0 && f.hp < f.max) { const h = Math.min(f.max - f.hp, Math.round(f.max * 0.025) + 2); f.hp += h; say((P ? "You mend" : f.name + " mends") + " a little. +" + h + ".", P); }
  FX_KEYS.forEach((k) => { if (f.fx[k] > 0) f.fx[k] -= 1; });
  return hurt;
}
