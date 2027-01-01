/* What a technique does, in words, worked out from the same rules the fight uses.
   Used by the battle menu, the hover labels and every list of techniques. */
import { deedOf, wordsOf } from "../data/deeds.js";
import { matchLine, partsOf } from "../data/natures.js";
import { restOf } from "../data/rests.js";
import { MOVES, NC } from "../data/jutsu.js";
import { SKILL_TEXT } from "../data/skillText.js";
import { FORMS, RITUALS, ULT_RULES } from "./forms.js";
import { formAs } from "../combat/cloak.js";
import { GATE, gateNo } from "../data/gates.js";
import { costWord, yearsWord } from "../core/years.js";
import { ROLES, groundOf, rolesOf } from "../data/skillRoles.js";
import { calcDmg, natMult, RANGE_LABEL } from "../combat/core.js";
import { GROUND, SEEN, missHere, multHere, seenOf } from "../combat/rules.js";
import { REACTIONS, reactionOf } from "../combat/effects.js";
import { isBig } from "../combat/fight.js";
import { waitWord } from "../tactics/steps.js";
import { whoLine } from "../core/know.js";
import { inHand } from "../core/affinity.js";
import { aimOf, inRange } from "../tactics/shapes.js";

/* the battle menu, in order. `is` decides which techniques belong; the first match wins. */
export const SKILL_CATS = [
  { k: "tai", n: "Taijutsu", d: "Fists, blades and thrown steel. Best up close. No seals.", is: (m) => ["tai", "ken", "wep"].includes(m.kind) },
  { k: "gen", n: "Genjutsu", d: "Illusions. Ignore armor, and stack.", is: (m) => m.kind === "gen" },
  { k: "med", n: "Medical", d: "Closing your own wounds.", is: (m) => m.kind === "heal" },
  { k: "sup", n: "Support", d: "Guards, dodges, sensing and power.", is: (m) => m.kind === "buff" },
  { k: "nin", n: "Ninjutsu", d: "Elements and chakra. Best at range.", is: (m) => !["range", "focus"].includes(m.kind) },
];
/* how the menu lists them */
export const CAT_ORDER = ["nin", "tai", "gen", "sup", "med"];
export const catOf = (m) => SKILL_CATS.find((x) => x.is(m || {})) || SKILL_CATS[SKILL_CATS.length - 1];
export const catInfo = (k) => SKILL_CATS.find((x) => x.k === k);

const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
const listOr = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " or " + a[a.length - 1]);

/* the one-line description */
export function skillText(name, m) {
  if (SKILL_TEXT[name]) return SKILL_TEXT[name];
  if (RITUALS.some((r) => r.n === name)) return "A rite, not something you do in a fight. It is under Rituals.";
  if (!m) return "";
  if (m.d) return m.d;
  const nat = m.nature ? m.nature.replace(/ Release$/, "").toLowerCase() + " " : "";
  if (m.kind === "buff") return m.eff === "def" ? "A " + nat + "guard." : m.eff === "evade" ? "A way of not being there." : "Power drawn up and held.";
  if (m.kind === "heal") return "It closes wounds.";
  return "A" + (/^[aeiou]/.test(nat) ? "n " : " ") + nat + (m.kind === "gen" ? "illusion." : m.kind === "tai" ? "strike." : "technique.");
}

/* what it does, as facts. ctx is optional: { p, e } from a running fight adds the numbers for right now */
export function skillFacts(name0, move, ctx) {
  const m = move || MOVES[name0]; const name = m && m.mine ? m.name : name0;
  if (!m) return null;
  const cat = catOf(m);
  const does = [], cost = [], warn = [];
  const attack = !["buff", "heal", "range", "focus"].includes(m.kind);
  const p = ctx && ctx.p, e = ctx && ctx.e;
  const roles = attack ? m.roles || rolesOf(m) : [], D = deedOf(m), deeds = wordsOf(D);
  /* a step of a tree says what it does itself. What is said of ordinary illusions and techniques would be wrong here */
  if (m.step && m.op && (m.quiet || !attack)) return { name, cat, nature: m.nature, col: m.nature ? NC[m.nature] : null, tier: m.tier, text: skillText(name0, m), does: [m.free ? "You can still act in the same turn." : "It takes your action for this turn.", attack && m.aim.on === "foe" ? "It does no damage, and it can miss." : "It does no damage.", waitWord(m)].filter(Boolean), warn: ctx && ctx.p && (m.cost || 0) > (ctx.p.ck || 0) ? ["You do not have enough chakra for it."] : [], cost: m.cost ? m.cost + " chakra" : "No chakra" };
  if (m.quiet && D) return { name, cat, nature: m.nature, col: m.nature ? NC[m.nature] : null, tier: m.tier, text: skillText(m.base || name0, m), does: ["It hurts nobody by itself."].concat(deeds), warn: p && (m.cost || 0) > (p.ck || 0) ? ["You do not have enough chakra for it."] : [], cost: m.cost ? m.cost + " chakra" : "No chakra" };
  if (attack) {
    const b = ctx && ctx.b;
    if (p && e && m.pow) {
      const blocked = e.guard && m.kind !== "gen" && !roles.includes("crack") && !m.pierce;
      const mid = Math.max(1, Math.round(calcDmg(p, e, m.kind, m.pow, m.nature, m.pierce, 0.5) * multHere(b || null, p, e, m, roles, { woven: isBig(m) }) * (roles.includes("flurry") ? 1.11 : 1) * (blocked ? 0.45 : 1)));
      const slip = e.fx && e.fx.evade > 0 && !(e.fx.pin > 0);
      const near = !(b && b.tiles && p.x !== undefined && e.x !== undefined) || inRange(b, p, e.x, e.y, aimOf(m, p)); if (!near) warn.push(e.name + " is out of reach from here."); does.push("About " + mid + " damage to " + e.name + (near ? " from here" : " from closer") + (slip ? ". They are set to slip your next attack." : ", " + Math.round(100 - Math.min(75, missHere(b || null, p, e, m.kind) + seenOf(b, m) * 5)) + "% to land."));
      if (blocked) warn.push("Their guard is up. This does less than half.");
      if (seenOf(b, m)) warn.push("They have seen it recently, so it does " + Math.round((1 - SEEN[seenOf(b, m)]) * 100) + "% less" + (seenOf(b, m) > 1 ? ", and nothing but damage" : "") + ". Use something else for a while.");
    } else if (m.pow) does.push("Deals damage. Power " + m.pow + ", and it grows with your " + (cat.k === "tai" ? "Taijutsu and Strength" : cat.k === "gen" ? "Genjutsu and Intellect" : "Ninjutsu and Chakra") + ".");
    deeds.forEach((t) => does.push(t)); roles.forEach((r) => does.push(ROLES[r].d));
    if (e && e.fx) { const k = reactionOf(e, m, roles); if (k) does.push("Right now it " + { conducts: "conducts", freezes: "freezes", setoff: "sets off the bomb on them", goesup: "sets the oil alight", steam: "turns the fire to steam", flares: "makes the fire flare", shatters: "shatters the frost", tainted: "gets into the blood" }[k] + ". " + REACTIONS[k].d); }
    if (m.eff === "stun" && !roles.includes("rattle")) does.push("Hits their composure hard.");
    if (m.kind === "gen") does.push("Traps them in an illusion, up to three layers. It hurts every turn, makes them miss, and ignores guards. A heavy hit can wake them.");
    if (m.eff === "burn") does.push("Sets them burning for three turns.");
    if (m.pierce && !roles.includes("crack")) does.push("Goes through guards and most of their defense.");
    if (m.eff === "acc") does.push("Also sharpens your aim for a while.");
    if (m.eff === "def") does.push("Also raises your guard, with a shield.");
    if (m.eff === "evade") does.push("Also sets you up to slip their next attack.");
    if (m.eff === "atk") does.push("Also raises your attack for the next two turns.");
    if (m.eff === "izanami") does.push("Closes the loop: anyone short of a legend stops fighting for good. A legend loses four turns.");
    if (groundOf(m) && !(D && (D.zone || D.ground || D.air))) does.push("Leaves " + GROUND[groundOf(m)].n.toLowerCase() + ". " + GROUND[groundOf(m)].d);
    if (isBig(m)) warn.push("Takes a turn to form and lands on the next, half as hard again. A hard hit or an interruption can stop it.");
    does.push(cat.k === "tai" ? "Strongest at close range, weak at long." : cat.k === "gen" ? "Strongest at mid or long range." : m.kind === "nin" ? "Strongest at long range, awkward up close." : "Range makes no difference.");
    if (e && m.nature && e.nature) { const nm = natMult(m.nature, e.nature, e.natures); if (nm > 1.15) does.push(m.nature + " beats their " + e.nature + "."); else if (nm < 0.85) warn.push("Their " + e.nature + " blunts " + m.nature + "."); }
    if (m.nature && m.kind === "nin" && p && p.hand) { const k = inHand(p.hand, m.nature); if (k > 1.005) does.push("You practice only one release, so it hits " + Math.round((k - 1) * 100) + "% harder."); else if (p.hand.late.some((x) => partsOf(m.nature).includes(x))) warn.push("You learned this release and were not born with it: " + Math.round((1 - k) * 100) + "% weaker."); else if (k < 0.995) warn.push("Your weak affinity makes it " + Math.round((1 - k) * 100) + "% weaker."); }
    if (m.nature && partsOf(m.nature).length) does.push(m.nature + ". " + matchLine(m.nature) + " Thrown at a nature it beats while they are still forming it, it puts it out.");
  } else if (m.kind === "heal") {
    does.push(m.pow >= 900 ? "Heals you completely." : "Heals you for up to " + (m.pow || 20) + " HP."); does.push("Stops bleeding and poison, and you go on mending for two turns.");
  } else if (m.kind === "buff") {
    const E = m.eff || "atk"; deeds.forEach((t) => does.push(t));
    if (E === "evade") does.push("You slip the next attack. Every time you lean on a dodge in the same fight it costs more and fools them less.");
    if (E === "atk") does.push("Attack up 60% on your next turn and 30% on the one after.");
    if (E === "def") does.push("Closes your guard for this turn, and leaves a shield worth an eighth of your health. It does not stop illusions.");
    if (E === "acc") does.push("For three turns your attacks are much harder to dodge, you read the enemy better, and tricks fool you less. Steadies you.");
    if (E === "ckback") does.push("Gives you back almost half of your chakra.");
    if (E === "grow") does.push("Attack and guard rise for the next turns, and you get some of your health back.");
    if (E === "red") { does.push("Everything rises as far as it can, and all of your chakra comes back."); warn.push("It can kill you after the fight. The chance is on your clan page."); }
    if (E === "sage") does.push("Attack, guard and aim all rise for the next two turns.");
    if (E === "baryon") does.push("Attack and aim up sharply. It burns 8% of your health every turn for five turns.");
    if (E === "gate") gateFacts(gateNo(m.base || name0), does, warn);
    if (E === "izanagi") does.push("If you are killed after this, you decide that you were not. Works once.");
  } else if (m.kind === "range") does.push("Moves the fight to " + (RANGE_LABEL[m.to] || m.to).toLowerCase() + ". " + (m.to === "close" ? "Taijutsu hits hardest here." : m.to === "far" ? "Ninjutsu hits hardest here, and it is easier to withdraw." : "Nothing is at its best and nothing is at its worst."));
  const who = whoLine(ctx && ctx.c ? ctx.c : null, m.base || name0); if (who) does.push(who); if (m.weak) warn.push("Without the blood for it, it does " + Math.round((1 - m.weak) * 100) + "% less.");
  if (m.cost) cost.push(m.cost + " chakra"); else if (m.kind !== "focus") cost.push("No chakra");
  if (m.seals !== undefined && m.kind !== "range") cost.push(m.seals > 0 ? plural(m.seals, "hand seal") : "instant");
  const r = m.rule || ULT_RULES[name] || restOf(m);
  if (r) {
    if (r.once) warn.push((r.once === 1 ? "Once" : r.once === 2 ? "Twice" : r.once + " times") + " a fight.");
    if (r.cd && r.cd < 90) warn.push("Then " + plural(r.cd, "turn") + " before you can use it again.");
    if (r.needsForm) { warn.push("Only while you are in " + listOr(r.needsForm.map((f) => (FORMS[f] || {}).n || f)) + "."); }
    const c2 = r.cost2 || {};
    if (c2.hp) warn.push("Takes " + c2.hp + " HP from you.");
    if (c2.blind) warn.push("Costs you some of your sight for good.");
    if (c2.eye) warn.push("The eye you use goes blind.");
    if (c2.lifespan) warn.push("Takes " + costWord(c2.lifespan) + ". Old age begins that much earlier.");
    if (c2.fatal) warn.push("You die of it as soon as the fight is over, and nobody can stop that.");
  }
  if (m.self) warn.push("Takes " + m.self + " HP from you when it lands.");
  return { name, cat, nature: m.nature || null, col: m.nature ? NC[m.nature] || null : null, tier: m.tier || null, text: skillText(name, m), does, cost: cost.join(" · "), warn };
}

/* one of the Eight Gates, for its label. In a fight the buttons say what it costs this very body (ui/gateLadder.jsx) */
const PC = (n) => Math.round(n * 1000) / 10 + "%", FEW = ["", "a turn", "two turns", "three turns", "four turns"];
function gateFacts(n, does, warn) {
  const G = GATE[n]; if (!G) return; if (n > 1) does.push("It opens " + (n === 2 ? "the first one" : "the " + ["", "", "", "two", "three", "four", "five", "six", "seven"][n] + " before it") + " as well, and does not use up your turn.");
  does.push("Your hands and feet hit " + (G.atk >= 2 ? Math.round(G.atk * 10) / 10 + " times as hard" : Math.round((G.atk - 1) * 100) + "% harder") + ". Blades and ninjutsu get less of that, and illusions nothing."); if (G.new) does.push(G.new); if (G.arts.length) does.push("It lets you use " + listOr(G.arts).replace(" or ", " and ") + ".");
  if (G.last) { warn.push("After four turns you fall, and if somebody is still standing then, you have lost."); warn.push("When the fight is over, your body gives out. Hardly anybody has ever lived through it."); return; }
  warn.push("It costs " + (G.cost ? PC(G.cost) + " of your health at once, and " : "") + PC(G.turn) + (G.cost ? "" : " of your health") + " every turn for as long as it is open."); warn.push("When it closes, you are weak for " + FEW[G.shut[1]] + ".");
  if (G.years) warn.push("Takes " + costWord(G.years) + ". Old age begins that much earlier.");
}
/* bond: how well somebody gets along with their beast, 0 to 4 (combat/cloak.js) */
export function formFacts(k, bond) {
  const f = bond === undefined ? FORMS[k] : formAs(k, bond); const x = f.exhaust || {};
  if (f.ladder) return { name: f.n, cat: { k: "form", n: "Transformation" }, text: f.d, does: ["You open them one after another or several at once, and it does not use up your turn.", "The higher the Gate, the harder your hands and feet hit, and some techniques only work with a certain Gate open."], cost: "No chakra", warn: ["Every open Gate costs health each turn. When your body cannot hold them anymore, they close and you are weak for some turns."] };
  const does = ["You hit " + f.atk + "× as hard" + (f.def > 1 ? " and take " + Math.round((1 - 1 / f.def) * 100) + "% less" : f.def < 1 ? ", and take " + Math.round((1 / f.def - 1) * 100) + "% more" : "") + ", for " + plural(f.turns, "turn") + ".", "Opening it does not use up your turn."];
  const warn = [];
  if (f.upkeep || f.hpTick) warn.push("Every turn costs " + [f.upkeep ? f.upkeep + " chakra" : null, f.hpTick ? f.hpTick + " HP" : null].filter(Boolean).join(" and ") + ".");
  warn.push("When it ends you are weak for " + plural(x.turnsWeak || 2, "turn") + (x.hp ? " and lose " + x.hp + " HP" : "") + (x.lifespan ? ". It takes " + yearsWord(x.lifespan) + " off your life" : "") + ".");
  return { name: f.n, cat: { k: "form", n: "Transformation" }, text: f.d, does, cost: (f.enter || 0) + " chakra to open", warn };
}

/* the eight stats, by what they actually change */
export const STAT_TEXT = {
  nin: ["Ninjutsu", "How hard your ninjutsu hits. Also part of your overall power and of many exams and missions."],
  tai: ["Taijutsu", "How hard fists, blades and thrown weapons hit, and part of your defense."],
  gen: ["Genjutsu", "How hard your illusions hit, and how well you resist and break out of theirs."],
  cha: ["Chakra", "The size of your chakra pool in a fight, a share of your ninjutsu damage, and some of your battle HP."],
  con: ["Control", "Composure in a fight, medical work, Sage Mode and exams that need precision. It also adds to your pool."],
  spd: ["Speed", "How often you dodge, how often you land a critical hit, and your odds of withdrawing."],
  str: ["Strength", "Adds to taijutsu damage, defense and battle HP."],
  int: ["Intellect", "Lets you read what an enemy is about to do. Adds to genjutsu and dodging, reads the enemy in field command, and carries most stat checks."],
};
