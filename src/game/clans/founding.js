/* Founding a clan */
import { growClans } from "../core/made.js";
import { familyOf } from "../data/kinLooks.js";
import { setFamily } from "../data/cultures.js";
import { setEyesOf } from "../data/ownEyes.js";
import "./ladder.js"; /* load order: keep this line first */
import { POWER_ROLES, PRICES } from "../data/blood.js";
import { JUTSU, MOVES, NC } from "../data/jutsu.js";
import { makeNature } from "../data/natures.js";
import { LOST, POWERS, powerOf, treeText } from "../data/powers.js";
import { SKILL_TEXT } from "../data/skillText.js";
import { OWN_TREES, STAT_OF, STEPS, TREES, addTrees, shapeOf } from "../data/trees.js";


/* ============================ FOUNDING A CLAN ============================ */
/* a bloodline of your own: pick what it does, what it costs, and what it is called.
   the ability is generated into real moves, inherits down your line, and is written into the world. */
const POW = (kind) => Object.values(POWERS).filter((p) => p.kind === kind).map((p) => ({ ...p, eff: EFF[p.id] === undefined ? null : EFF[p.id] }));
const EFF = { read: "acc", pierce: "acc", bind: "stun", burn: "burn", copy: "acc", warp: "evade", gravity: "stun", foresee: "evade", command: "stun", corrode: "burn", freeze: "stun", shield: "def", harden: "def", surge: "atk", regrow: "heal", track: "acc", invade: "stun", grow: "atk", loose: "evade", beast: "atk", second: "atk" };
export const KG_KINDS = [
  { id: "dojutsu", n: "Eyes", of: "Dojutsu", d: "A power that is in the eyes, and shows in them.", like: "The Uchiha and the Hyuga have one.", stat: "gen", moveKind: "gen", color: "#c0392b", stages: ["Awakened", "Matured", "Perfected", "Transcendent"], verbs: ["Eye", "Sight", "Gaze", "Vision", "Pupil"], dojutsu: true, powers: POW("dojutsu"),
    /* eyes do not only get stronger, they become other eyes */
    forms: [{ at: 1, suffix: ["Mirror", "Wheel", "Crest", "Halo", "Bloom"], d: "The pattern in the iris has changed." }, { at: 2, suffix: ["Eternal", "True", "Absolute", "Unbroken"], d: "The pattern in the iris has changed again." }, { at: 3, suffix: ["Divine", "Origin", "Celestial", "First"], d: "There is a drawing of an eye like this in the oldest records." }] },
  { id: "release", n: "Release", of: "Chakra release", d: "Chakra that takes a form of its own outside of the body.", like: "The Yuki have ice, and the Terumi have lava.", stat: "nin", moveKind: "nin", color: "#4a8fd6", stages: ["Unstable", "Controlled", "Mastered"], verbs: ["Release", "Style", "Current", "Flow"], powers: POW("release") },
  { id: "body", n: "Body", of: "Body", d: "A body that can do what other bodies cannot.", like: "The Kaguya grow bones, and the Hozuki turn into water.", stat: "tai", moveKind: "tai", color: "#e0dcd0", stages: ["Latent", "Expressed", "Complete"], verbs: ["Body", "Frame", "Bone", "Form"], powers: POW("body") },
  { id: "sensory", n: "Mind and Senses", of: "Mind and senses", d: "A mind that reaches further than others.", like: "The Yamanaka enter minds, and the Uzumaki feel people from far away.", stat: "int", moveKind: "gen", color: "#b47fe0", stages: ["Waking", "Open", "Absolute"], verbs: ["Sense", "Field", "Web", "Signal"], powers: POW("sensory") },
  { id: "bond", n: "Living Together", of: "Living together", d: "Somebody or something lives with the family, or inside it.", like: "The Aburame have insects, and the Inuzuka have dogs.", stat: "con", moveKind: "nin", color: "#7f8a5a", stages: ["New", "Close", "Inseparable"], verbs: ["Bond", "Nest", "Pact", "Garden"], powers: POW("bond") },
  { id: "art", n: "Secret Art", of: "Secret art", d: "Nothing in the blood, but a craft that the family shows to nobody.", like: "Puppets, seals and shadows were kept secret like this.", stat: "con", moveKind: "nin", color: "#94705f", stages: ["Practiced", "Refined", "Unmatched"], verbs: ["Art", "Hand", "Book", "School"], powers: POW("art") },
];


/* what a power looks like until somebody says otherwise: ui/jutsuForms.js */
export const FORM_OF_POWER = { read: "wings", pierce: "spear", bind: "cage", burn: "mask", copy: "orb", warp: "wheel", gravity: "hand", sever: "blade", foresee: "crow", command: "mask", crush: "hand", corrode: "serpent", freeze: "cage", shield: "crown", blade: "blade", harden: "boar", surge: "tiger", regrow: "lotus", track: "hawk", invade: "crow", drain: "serpent", shapes: "tiger", ground: "boar", grow: "hand", loose: "wings", beast: "tiger", feel: "lotus", voice: "wheel", swarm: "crow", partner: "tiger", second: "mask", plants: "lotus", seals: "wheel", thread: "cage", puppet: "mask", ink: "crow", brew: "serpent", arms: "blade" };
/* the techniques of the blood itself, one for each time it has grown. The names belong to the specialty, or are the player's own (kg.names) */
const LEVEL = [[3, 52, 20], [4, 74, 30], [5, 104, 44]];
export function kgMoves(kg) {
  const kind = KG_KINDS.find((k) => k.id === kg.kind) || KG_KINDS[0], pw = kind.powers.find((x) => x.id === kg.power) || kind.powers[0], base = kg.name, old = !kg.v, N = kg.names || [], heals = pw.eff === "heal", title = (i) => (old ? (i ? kind.stages[i] || "Final Form" : "First Form") : N[i] || pw.forms[i][0]);
  const out = LEVEL.map(([tier, pow, cost], i) => ({ name: base + ": " + title(i), tier, kind: heals && i === 2 ? "heal" : ["blade", "arms"].includes(pw.id) ? "tai" : kind.moveKind, nature: base, pow: heals && i === 2 ? 70 : pow, cost, eff: i && !heals ? pw.eff : null, ...(old || pw.forms[i][1] === "self" ? {} : { aim: shapeOf(pw.forms[i][1]) }) }));
  if (kind.dojutsu) out.push({ name: kgFormName(kg, 3) + ": " + (kind.stages[3] || "Transcendent"), tier: 6, kind: kind.moveKind, nature: base, pow: 148, cost: 58, eff: pw.eff && !heals ? pw.eff : "stun" });
  /* the price, the way it has grown, and what it does besides damage */
  const pr = PRICES[kg.cost] || PRICES.chakra, ways = kg.ways || [], deep = ways.filter((w) => w === "deep").length, wide = ways.filter((w) => w === "wide").length;
  return out.map((m) => ({ ...m, pow: Math.round(m.pow * (m.kind === "heal" ? 1 : pr.pow) * (1 + deep * 0.1)), cost: Math.round(m.cost * pr.cost * (1 - wide * 0.1)), roles: (POWER_ROLES[pw.id] || []).concat(kg.mix && !(POWER_ROLES[pw.id] || []).includes(kg.mix) ? [kg.mix] : []), blood: true, tint: kg.color, look: { ...(kg.look && kg.look.el ? { el: kg.look.el } : {}), form: (kg.look && kg.look.form) || FORM_OF_POWER[pw.id] || "orb", tint2: (kg.look && kg.look.tint2) || null }, asks: kg.cost, ...(pr.self && m.kind !== "heal" ? { self: pr.self } : {}) }));
}

/* the name the eye itself carries once it has changed */
export function kgFormName(kg, stage) {
  const kind = KG_KINDS.find((k) => k.id === kg.kind) || KG_KINDS[0];
  if (!kind.forms) return kg.name;
  const st = stage === undefined ? (kg.stage || 0) : stage;
  const form = kind.forms.filter((f) => f.at <= st).pop();
  if (!form) return kg.name;
  return form.suffix[0] + " " + kg.name;
}

/* the tree of a family that somebody has made: its specialty, its calling and its price, in the same form as the trees of the old clans */
export function growTree(name, kg) {
  if (TREES[name] && !OWN_TREES[name]) return; const pw = powerOf(kg), pr = PRICES[kg.cost] || PRICES.chakra, ways = kg.ways || [], deep = 1 + ways.filter((w) => w === "deep").length * 0.06, wide = 1 - ways.filter((w) => w === "wide").length * 0.06, own = new Set(pw.steps.map((l) => l.split("|")[2]));
  (TREES[name] || { steps: [] }).steps.forEach((s) => { delete STEPS[s.id]; }); addTrees(treeText(name, kg)); const kind = KG_KINDS.find((k) => k.id === pw.kind);
  OWN_TREES[name] = { rumor: LOST[pw.kind].rumor, pic: pw.pic, col: kg.color }; STAT_OF[name] = kind.stat;
  TREES[name].steps.forEach((s) => { if (!s.how || typeof s.how === "string") return; const m = s.how, mine = own.has(s.n); if (mine) { m.cost = Math.round(m.cost * pr.cost * wide); if (m.pow && m.kind !== "heal") { m.pow = Math.round(m.pow * pr.pow * deep); if (pr.self) m.self = pr.self; } m.asks = kg.cost; m.tint = kg.color; m.blood = true; } MOVES[s.n] = { name: s.n, nature: null, eff: null, ...m }; SKILL_TEXT[s.n] = s.d; });
}
/* register a founded bloodline's techniques so battles, menus and the archive all know them */
export function registerClanKG(c) {
  if (!c || !c.myClan || !c.myClan.kg) return;
  const kg = c.myClan.kg;
  /* only what the blood can do so far can be taught */
  JUTSU[kg.name] = [];
  kgMoves(kg).forEach((m, i) => {
    MOVES[m.name] = { ...m };
    if (i <= (kg.stage || 0)) JUTSU[kg.name].push([m.name, m.tier]);
  });
  if (c.myClan.kin) setFamily(c.myClan.name, familyOf(c.myClan.kin)); growTree(c.myClan.name, kg); setEyesOf(c.myClan.name, kg); NC[kg.name] = kg.color; if (kg.nats && kg.nats.length) makeNature(kg.name, kg.nats);
}

growClans((k) => registerClanKG({ myClan: k }));

export const kgStageName = (kg) => {
  const kind = KG_KINDS.find((k) => k.id === kg.kind) || KG_KINDS[0];
  return kind.stages[Math.min(kg.stage || 0, kind.stages.length - 1)];
};
