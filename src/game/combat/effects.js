/* What can be on somebody in a fight, and what happens when two of those things meet. Each does one job that
   no other does. Everything here works the same for both sides, in a duel and on the field; rules.js calls
   it, and the labels and the board read the same list. Add an effect here, a role for it in
   data/skillRoles.js, and it is in the game. */
import { actsAs } from "../data/natures.js";
export const EFFECTS = {
  soak:   { n: "Soaked", w: "soaked", col: "#5fb4e6", d: "Fire does less, and lightning and ice do much more." },
  numb:   { n: "Numb", w: "numb", col: "#e9d95a", d: "Composure does not come back, and on the field they move one less." },
  chill:  { n: "Chilled", w: "chilled", col: "#b9ecf7", d: "Dodges worse, and on the field moves two less. A heavy blow can shatter it." },
  sunder: { n: "Armor cracked", w: "armor cracked", col: "#d59a62", d: "Defense counts for a third less." },
  wind:   { n: "Winded", w: "winded", col: "#c9d3dc", d: "Fists and weapons hit a quarter softer." },
  mark:   { n: "Marked", w: "marked", col: "#ff8f5a", d: "The next hit cannot miss, and lands harder." },
  tag:    { n: "Tagged", w: "tagged", col: "#ffcf5c", d: "There is a paper bomb on them. It goes off in two turns, or at once if fire touches it." },
  oil:    { n: "Oiled", w: "oiled", col: "#b58a3a", d: "The next fire goes up all at once. On the field they move one less." },
  mend:   { n: "Mending", w: "mending", col: "#7fd6a0", good: true, d: "Gets a little health back every turn." },
  quick:  { n: "Quickened", w: "quickened", col: "#9fe8d0", good: true, d: "Harder to hit, and on the field moves one more." },
  guise:  { n: "In Disguise", w: "in disguise", col: "#efe6d2", good: true, d: "Looks exactly like somebody on the other side. The others attack them less often, until they understand." },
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
  shatters:  { n: "SHATTERS", h: "A heavy blow on somebody chilled", d: "Hits harder and cracks their armor.", mult: 1.2, col: "#dff6ff", when: (d, m, r) => on(d, "chill") && (r.includes("crack") || r.includes("rattle")) && (phys(m) || m.nature === "Earth") },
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
export const armorLeft = (f) => (on(f, "sunder") ? 0.67 : 1);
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
  if (k === "tag") { d.fx.tagD = Math.max(d.fx.tagD || 0, Math.max(5, Math.round(r.total * 0.4))); tell(mine ? "There is a paper bomb on " + d.name + ". It goes off in two turns." : "There is a paper bomb on you. It goes off in two turns."); return true; }
  const armor = (mine ? d.name + "'s" : "Your") + " armor";
  tell({ soak: D + are + " soaked. Fire does less now, and lightning and ice do more.", numb: D + are + " numb, and " + (mine ? "moves" : "move") + " less. No Composure comes back for two turns.", chill: D + are + " chilled, and " + (mine ? "dodges and moves" : "dodge and move") + " worse.", sunder: armor + " is cracked. It protects a third less for two turns.", wind: D + are + " out of breath, and " + (mine ? "hits" : "hit") + " softer with fists and weapons.", mark: D + are + " marked. The next hit cannot miss, and is harder.", oil: D + are + " covered in oil. The next fire will burn much more." }[k]);
  return true;
}
/* two things have met. Returns extra damage, dealt by whoever calls this */
export function meet(b, a, d, k, total) {
  const x = d.fx; const mine = a.side === "p"; const say = (t) => b.log.push({ t, k: mine ? "e" : "b" }); const N = mine ? d.name : "you"; const more = 1 + (a.react || 0); a.did = { ...(a.did || {}), [k]: ((a.did || {})[k] || 0) + 1 }; b.met = k;
  if (k === "conducts") { x.soak = 0; x.numb = span(a, d, 3); say((mine ? d.name + " is" : "You are") + " soaked, so the lightning hits harder and numbs."); return { poise: 14 * more }; }
  if (k === "freezes") { x.soak = 0; if (!(x.pinSafe > 0)) { x.pin = 2; x.pinSafe = 5; x.evade = 0; } say("The water on " + N + " freezes" + (x.pin > 0 ? ", and " + (mine ? "they" : "you") + " cannot move." : ".")); return {}; }
  if (k === "setoff") { const dmg = Math.round((x.tagD || 8) * 1.35 * more); x.tag = 0; x.tagD = 0; say("The fire sets off the paper bomb on " + N + ". " + dmg + " damage."); return { dmg, poise: 8 }; }
  if (k === "goesup") { x.oil = 0; x.burn = 4; say("The oil on " + N + " catches fire, and burns for four turns."); return {}; }
  if (k === "steam") { x.burn = 0; x.blind = Math.max(x.blind || 0, 2); say("The water puts out the fire on " + N + ", and the steam blinds " + (mine ? "them" : "you") + "."); return {}; }
  if (k === "flares") { const dmg = Math.round((5 + d.max * 0.009) * more); x.burn = 3; say("The wind makes the fire on " + N + " burn harder. " + dmg + " damage."); return { dmg }; }
  if (k === "shatters") { x.chill = 0; x.sunder = span(a, d, 3); say("The frost shatters, and " + (mine ? d.name + "'s" : "your") + " armor is cracked."); return { poise: 6 }; }
  if (k === "tainted") { x.poison = Math.min(6, (x.poison || 0) + 1); x.poisonN = Math.min(5, (x.poisonN || 1) + 2); say("The poison gets into the wound, and works much faster."); return {}; }
  return {};
}
/* a turn of it. Returns damage from a paper bomb nobody took off, and health from mending */
export function effectTick(b, f) {
  const P = f.side === "p"; const say = (t, g) => b.log.push({ t, k: g ? "g" : "b" }); let hurt = 0;
  if (on(f, "tag") && f.fx.tag === 1) { hurt = f.fx.tagD || 8; f.fx.tagD = 0; say("The paper bomb goes off on " + (P ? "you" : f.name) + ". −" + hurt + ".", !P); }
  if (on(f, "mend") && f.hp > 0 && f.hp < f.max) { const h = Math.min(f.max - f.hp, Math.round(f.max * 0.025) + 2); f.hp += h; say((P ? "You recover" : f.name + " recovers") + " a little. +" + h + ".", P); }
  FX_KEYS.forEach((k) => { if (f.fx[k] > 0) f.fx[k] -= 1; });
  return hurt;
}
