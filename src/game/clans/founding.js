/* Founding a clan */
import "./ladder.js"; /* load order: keep this line first */
import { POWER_ROLES, PRICES } from "../data/blood.js";
import { JUTSU, MOVES, NC } from "../data/jutsu.js";
import { makeNature } from "../data/natures.js";


/* ============================ FOUNDING A CLAN ============================ */
/* a bloodline of your own: pick what it does, what it costs, and what it is called.
   the ability is generated into real moves, inherits down your line, and is written into the world. */
export const KG_KINDS = [
  { id: "dojutsu", n: "Dojutsu", d: "A power of the eyes. Using it costs you something each time.",
    stat: "gen", moveKind: "gen", colour: "#c0392b",
    stages: ["Awakened", "Matured", "Perfected", "Transcendent"],
    verbs: ["Eye", "Sight", "Gaze", "Vision", "Pupil"],
    dojutsu: true,
    powers: [
      { id: "read", n: "reads movement a heartbeat before it happens", eff: "acc", cost: "sight" },
      { id: "pierce", n: "sees through walls, chakra and lies alike", eff: "acc", cost: "strain" },
      { id: "bind", n: "holds a mind still while the body is cut down", eff: "stun", cost: "sight" },
      { id: "burn", n: "sets alight whatever it looks at, and it does not go out", eff: "burn", cost: "sight" },
      { id: "copy", n: "takes a technique off anyone who performs it in front of you", eff: "acc", cost: "strain" },
      { id: "warp", n: "moves you out of the world for a moment and back somewhere else", eff: "evade", cost: "sight" },
      { id: "gravity", n: "pushes and pulls at everything in front of it", eff: "stun", cost: "chakra" },
      { id: "sever", n: "cuts the chakra out of a body without touching it", eff: null, cost: "strain" },
      { id: "foresee", n: "shows you the next few seconds before they arrive", eff: "evade", cost: "sight" },
      { id: "command", n: "gives an order a body cannot refuse", eff: "stun", cost: "health" },
    ],
    /* a dojutsu does not only get stronger — it becomes a different eye */
    forms: [
      { at: 1, suffix: ["Mirror", "Wheel", "Crest", "Halo", "Bloom"], d: "The pattern in the iris has changed. It is not the same eye it was." },
      { at: 2, suffix: ["Eternal", "True", "Absolute", "Unbroken"], d: "It stopped costing what it used to cost and started costing something else." },
      { at: 3, suffix: ["Divine", "Origin", "Celestial", "First"], d: "There is an eye like this in the oldest records, and nobody believed those records." },
    ] },
  { id: "release", n: "Chakra release", d: "Two chakra releases combined into one. It cannot be copied.",
    stat: "nin", moveKind: "nin", colour: "#4a8fd6",
    stages: ["Unstable", "Controlled", "Mastered"],
    verbs: ["Release", "Style", "Current", "Flow"],
    powers: [
      { id: "crush", n: "crushes what it touches", eff: null, cost: "chakra" },
      { id: "corrode", n: "eats through anything it lands on", eff: "burn", cost: "chakra" },
      { id: "freeze", n: "stops a body where it stands", eff: "stun", cost: "chakra" },
      { id: "shield", n: "raises cover out of nothing", eff: "def", cost: "chakra" },
    ] },
  { id: "body", n: "Body modification", d: "A change to the body itself. Costs health instead of chakra.",
    stat: "tai", moveKind: "tai", colour: "#e0dcd0",
    stages: ["Latent", "Expressed", "Complete"],
    verbs: ["Body", "Frame", "Bone", "Form"],
    powers: [
      { id: "blade", n: "grows weapons out of the body itself", eff: null, cost: "health" },
      { id: "harden", n: "turns skin into something that does not cut", eff: "def", cost: "health" },
      { id: "surge", n: "moves faster than a body should", eff: "atk", cost: "health" },
      { id: "regrow", n: "closes wounds as fast as they open", eff: "heal", cost: "health" },
    ] },
  { id: "sensory", n: "Sensory", d: "A power of the mind and senses. Works at range.",
    stat: "int", moveKind: "gen", colour: "#b47fe0",
    stages: ["Waking", "Open", "Absolute"],
    verbs: ["Sense", "Field", "Web", "Signal"],
    powers: [
      { id: "track", n: "finds anyone inside a day's travel", eff: "acc", cost: "strain" },
      { id: "invade", n: "walks into a mind and turns it around", eff: "stun", cost: "strain" },
      { id: "drain", n: "pulls chakra out of whoever it touches", eff: null, cost: "strain" },
      { id: "warp", n: "makes a person doubt their own eyes", eff: "evade", cost: "strain" },
    ] },
];


/* what a power looks like until somebody says otherwise: ui/jutsuForms.js */
export const FORM_OF_POWER = { read: "wings", pierce: "spear", bind: "cage", burn: "mask", copy: "orb", warp: "wheel", gravity: "hand", sever: "blade", foresee: "crow", command: "mask", crush: "hand", corrode: "serpent", freeze: "cage", shield: "crown", blade: "blade", harden: "boar", surge: "tiger", regrow: "lotus", track: "hawk", invade: "crow", drain: "serpent" };
/* build the three techniques a founded bloodline grants, scaled to its stage */
export function kgMoves(kg) {
  const kind = KG_KINDS.find((k) => k.id === kg.kind) || KG_KINDS[0];
  const pw = kind.powers.find((x) => x.id === kg.power) || kind.powers[0];
  const base = kg.name;
  const out = [
    { name: base + ": First Form", tier: 3, kind: kind.moveKind, nature: kg.name, pow: 52, cost: 20, eff: null },
    { name: base + ": " + (kind.stages[1] || "Second Form"), tier: 4, kind: kind.moveKind, nature: kg.name, pow: 74, cost: 30, eff: pw.eff && pw.eff !== "heal" ? pw.eff : null },
    { name: base + ": " + (kind.stages[2] || "Final Form"), tier: 5, kind: pw.eff === "heal" ? "heal" : kind.moveKind, nature: kg.name, pow: pw.eff === "heal" ? 70 : 104, cost: 44, eff: pw.eff === "heal" ? null : pw.eff },
  ];
  if (kind.dojutsu) out.push({ name: kgFormName(kg, 3) + ": " + (kind.stages[3] || "Transcendent"), tier: 6, kind: kind.moveKind, nature: kg.name, pow: 148, cost: 58, eff: pw.eff && pw.eff !== "heal" ? pw.eff : "stun" });
  /* the price, the way it has grown, and what it does besides damage */
  const pr = PRICES[kg.cost] || PRICES.chakra, ways = kg.ways || [], deep = ways.filter((w) => w === "deep").length, wide = ways.filter((w) => w === "wide").length;
  return out.map((m) => ({ ...m, pow: Math.round(m.pow * (m.kind === "heal" ? 1 : pr.pow) * (1 + deep * 0.1)), cost: Math.round(m.cost * pr.cost * (1 - wide * 0.1)), roles: (POWER_ROLES[pw.id] || []).concat(kg.mix && !(POWER_ROLES[pw.id] || []).includes(kg.mix) ? [kg.mix] : []), blood: true, tint: kg.colour, look: { ...(kg.look && kg.look.el ? { el: kg.look.el } : {}), form: (kg.look && kg.look.form) || FORM_OF_POWER[pw.id] || "orb", tint2: (kg.look && kg.look.tint2) || null }, ...(pr.self && m.kind !== "heal" ? { self: pr.self } : {}) }));
}

/* the name the eye itself carries once it has changed */
export function kgFormName(kg, stage) {
  const kind = KG_KINDS.find((k) => k.id === kg.kind) || KG_KINDS[0];
  if (!kind.forms) return kg.name;
  const st = stage === undefined ? (kg.stage || 0) : stage;
  const form = kind.forms.filter((f) => f.at <= st).pop();
  if (!form) return kg.name;
  const word = (kg.formWords && kg.formWords[form.at]) || form.suffix[0];
  return word + " " + kg.name;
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
  NC[kg.name] = kg.colour; if (kg.nats && kg.nats.length) makeNature(kg.name, kg.nats);
}

export const kgStageName = (kg) => {
  const kind = KG_KINDS.find((k) => k.id === kg.kind) || KG_KINDS[0];
  return kind.stages[Math.min(kg.stage || 0, kind.stages.length - 1)];
};
