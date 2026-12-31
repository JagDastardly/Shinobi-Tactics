/* Two fighters and the arithmetic between them. No React, no save file, no screen: the same
   functions run the fight, the labels, the balance simulation and the tests. */
import { tenderIn } from "../core/beastBlood.js";
import { chakraFor } from "../core/youth.js";
import { ask } from "../systems/registry.js";
import "../core/helpers.js"; /* load order: keep this line first */
import { habitSet } from "./passives.js";
import { natMult, partsOf } from "../data/natures.js";
import { ERA_ENEMY_TITLE } from "../world/kagelines.js";
import { sensesOf } from "./senses.js";
import { luckOf } from "../core/luck.js";
import { foeGift, giftGp, giftOf } from "./clanGifts.js";
import { cl, gearPerks, gearVal, maxCK, maxHP, power, randName } from "../core/helpers.js";
import { FORMS } from "../battle/forms.js";
import { armorLeft } from "./effects.js";
import { STYLES, STYLE_BY_KEY, TRAITS_OF } from "../data/fighters.js";
import { fxOf } from "../core/growth.js";
import { handOf, inHand } from "../core/affinity.js";

export const RANGE_LABEL = { close: "Close range", mid: "Mid range", far: "Long range" };
const NOFX = () => ({ evade: 0, atk: 0, def: 0, stun: 0, burn: 0, acc: 0, sage: 0, baryon: 0, held: 0, bleed: 0, bleedN: 0, poison: 0, blind: 0, fear: 0, seal: 0, pin: 0, open: 0 });

/* what a specialty is worth in a fight: how hard you hit with each thing, and the one thing only you can do */
export const SPEC_COMBAT = {
  nin:  { tai: 0.85, nin: 1.29, gen: 0.9,  label: "ninjutsu specialist", p: "What you weave lands harder, and an interruption gives you all of the chakra back." },
  tai:  { tai: 1.30, nin: 0.80, gen: 0.75, label: "taijutsu specialist", p: "Up close, everything you land costs them half as much composure again." },
  gen:  { tai: 0.75, nin: 0.90, gen: 1.22, label: "genjutsu specialist", p: "Your first illusion goes two layers deep, and pain rarely wakes them." },
  med:  { tai: 0.90, nin: 0.95, gen: 0.95, label: "medical-nin", p: "Healing works half again as well and closes wounds and poison. Once a fight you catch yourself before you fall." },
  sen:  { tai: 0.90, nin: 1.1, gen: 1.10, label: "sensor-nin", p: "You read what they are about to do in full, and you are harder to hit when you guard." },
  sum:  { tai: 0.95, nin: 1.14, gen: 0.90, label: "summoner", p: "Calling your beast is cheap, and it comes bigger." },
  fuin: { tai: 0.85, nin: 1.15, gen: 1.05, label: "fuinjutsu master", p: "You start behind a shield, and your seals hold a turn longer." },
  ken:  { tai: 1.22, nin: 0.90, gen: 0.80, label: "kenjutsu specialist", p: "Guard against a physical attack and you answer it." },
  pup:  { tai: 0.95, nin: 1.10, gen: 0.95, label: "puppet master", p: "You never fight alone. A puppet stands with you when nobody else does." },
  wep:  { tai: 1.21, nin: 0.95, gen: 0.85, label: "weapons specialist", p: "Your first item each turn is free, and thrown tools do one and a half times the damage." },
};

const eyeNamed = (t) => (/rinnegan/i.test(t) ? "Rinnegan" : /byakugan|hyuga/i.test(t) ? "Byakugan" : /sharingan|uchiha/i.test(t) ? "Sharingan" : false);
export function playerFighter(c) {
  const s = c.stats;
  const spec = SPEC_COMBAT[c.specialty] || { tai: 1, nin: 1, gen: 1 };
  const VF = ask("villageFx", c) || {}, max = maxHP(c), ck = Math.round(maxCK(c) * (1 + Math.min(25, VF.ck || 0) / 100) * chakraFor(c)), gp = gearPerks(c), H = habitSet(c); Object.entries(H.gp).forEach(([k, v]) => { gp[k] = (gp[k] || 0) + v; }); Object.entries(giftGp(c)).forEach(([k, v]) => { gp[k] = (gp[k] || 0) + v; });
  /* you bring the body you have. Hurt going in means less to spend */
  const hp = Math.max(1, Math.round(max * cl(0.52 + (c.health === undefined ? 100 : c.health) * 0.0055, 0.5, 1)));
  /* a Sharingan that has not opened yet is no help */ const E = c.eye || {}, eye = !E.t ? false : E.rinnegan ? "Rinnegan" : E.t === "Sharingan" && E.lv === 0 && !E.mangekyo ? false : E.t;
  return {
    side: "p", name: c.name, /* the eyes are the ones of this life, whatever the name is (combat/clearEyes.js) */ ownEyes: 1, doujutsu: eye, tomoe: E.mangekyo ? 3 : E.lv, hp, max, ck, ckMax: ck,
    atk: Math.round((s.tai * 0.85 + s.str * 0.5 + gearVal(c, "atk")) * (spec.tai || 1)),
    nin: Math.round((s.nin * 0.9 + s.cha * 0.35 + gearVal(c, "nin")) * (spec.nin || 1)),
    gen: Math.round((s.gen * 0.9 + s.int * 0.4 + gearVal(c, "gen")) * (spec.gen || 1)),
    def: Math.round((s.str + s.tai) * 0.3 + c.rank * 2 + gearVal(c, "def")),
    eva: Math.round(s.spd * 0.42 + s.int * 0.12 + gearVal(c, "eva")),
    spd: s.spd, nature: c.natures[0] || null, natures: c.natures.slice(), hand: handOf(c, fxOf(c)), specialty: c.specialty || null, spec: c.specialty || null,
    read: Math.round(s.int * 0.55 + (c.specialty === "sen" ? 60 : 0) + gearVal(c, "read")), sen: sensesOf(c), luck: luckOf(c),
    poise: 0, poiseMax: Math.round(42 + s.con * 0.42 + c.rank * 3 + gearVal(c, "poise")), steady: 0,
    shield: Math.round((max * Math.min(12, VF.shield || 0)) / 100) + (c.specialty === "fuin" ? Math.round(max * 0.14) : 0) + (gp.ward ? Math.round(max * 0.08 * gp.ward) : 0),
    gp, pas: H.on, gift: (({ id, k } = giftOf(c) || {}) => (id ? { id, k } : null))(), gm: {}, rate: power(c), fx: NOFX(), form: null, formLeft: 0, weak: 0, weaving: null, guard: false,
    manual: c.perks.includes("manual"), range: "mid", momentum: 0,
    frail: c.myClan && c.clan === c.myClan.name && c.myClan.kg && c.myClan.kg.cost === "weak" ? c.myClan.kg.weakTo || "Lightning" : null, tender: tenderIn(c), steps: ask("stepsKnown", c) || [], puppetLv: ask("puppetLevel", c) || 0, boned: c.kg === "Shikotsumyaku", swift: VF.first || 0,
    /* from traits: stronger reactions, effects that last longer, or that do not last on you, and one more breath */
    counters: (c.counters || []).slice(), react: gearVal(c, "react"), long: gearVal(c, "long"), tough: gearVal(c, "tough"), second: gearVal(c, "second"),
  };
}

/* a pattern to go with the moves a template has, so that nobody runs out of things to do */
/* somebody who is not from this world throws no paper bombs */
const BEYOND = ["kaguya", "momoshiki", "kinshiki", "urashiki", "isshiki", "jigen"];
const STYLE_EXTRA = {
  brawler: [["Shoulder Charge", 1.0, "tai", ["rattle"]], ["Uppercut", 0.95, "tai", ["snap", "wind"]]],
  caster: [["Chakra Burst", 0.9, "nin", ["push"]], ["Paper Bomb", 0.7, "nin", ["tag"]]],
  trickster: [["Vanish", 0, "evade"], ["Cut From Behind", 1.05, "tai", ["first", "bleed"]]],
  guardian: [["Shield Bash", 0.95, "tai", ["rattle", "sunder"]], ["Brace", 0, "guard"]],
  duelist: [["Opening Cut", 0.95, "tai", ["bleed"]], ["Pommel Strike", 0.85, "tai", ["snap", "numb"]]],
  berserker: [["Wild Swing", 1.15, "tai", ["crack"]], ["Headlong Rush", 1.0, "tai", ["pull", "rattle"]]],
  illusionist: [["False Surroundings", 0.8, "gen", ["blind"]], ["Whispered Name", 0.85, "gen", ["fear"]]],
  tactician: [["Wire Snare", 0.7, "tai", ["pin"]], ["Feint", 0.85, "tai", ["snap", "mark"]]],
};
/* one technique that people of their release are known for, so that you meet the best ideas in somebody else's hands before you learn them (data/deeds.js says what each does).
   [name, power, kind, from which level] */
const KNOWN_FOR = {
  Water: [["Water Style: Water Prison", 0.7, "nin", 34], ["Water Style: Hiding in Mist", 0, "buff", 34], ["Water Style: Water Dragon Bullet", 1.05, "nin", 50]],
  Earth: [["Earth Style: Swamp of the Underworld", 0.7, "nin", 34], ["Earth Style: Hiding Like a Mole", 0, "buff", 34], ["Earth Style: Rolling Landslide", 0.95, "nin", 40], ["Earth Style: Golem", 0.8, "nin", 72]],
  Fire: [["Ash Burst", 0.75, "nin", 34], ["Fire Style: Phoenix Flower", 0.9, "nin", 34], ["Fire Style: Dragon Flame Bomb", 1.05, "nin", 50]],
  Wind: [["Wind Style: Great Sickle Weasel", 0.95, "nin", 34], ["Wind Style: Pulling Vortex", 0.8, "nin", 34], ["Wind Style: Great Breakthrough", 0.9, "nin", 40]],
  Lightning: [["Lightning Style: Thunder Net", 0.75, "nin", 34], ["Lightning Style: Chain Current", 0.9, "nin", 34], ["Lightning Style: Shadow Clap", 0.8, "nin", 40]],
  illusion: [["Demonic Illusion: Tree Binding Death", 0.75, "gen", 34], ["Bringer of Darkness", 0.7, "gen", 40], ["Temple of Nirvana", 0.6, "gen", 55]],
  other: [["Chakra Threads", 0.7, "nin", 34], ["Poison Mist", 0.6, "nin", 34], ["Multi-Shadow Clone Jutsu", 0.6, "nin", 55]],
};
const knownFor = (key, tpl, style) => { if (tpl.named || BEYOND.includes(key) || tpl.beast || /beast|bear|wolf|boar|snake|ape|tiger|spider|puppet|golem|zetsu/i.test(key + " " + tpl.name) || Math.random() > 0.7) return null; const l = (style === "illusionist" ? KNOWN_FOR.illusion : KNOWN_FOR[tpl.nature] || KNOWN_FOR.other).filter((m) => tpl.lvl >= m[3] && !tpl.moves.some((x) => x[0] === m[0])); return l.length ? l[Math.floor(Math.random() * l.length)].slice(0, 3) : null; };
const styleOf = (key, tpl) => {
  if (STYLE_BY_KEY[key]) return STYLE_BY_KEY[key];
  const n = { tai: 0, nin: 0, gen: 0, guard: 0 };
  (tpl.moves || []).forEach((m) => { const k = ["ken", "wep", "spd"].includes(m[2]) ? "tai" : m[2]; n[k] = (n[k] || 0) + 1; });
  if (n.gen >= 2) return "illusionist";
  if (n.guard && n.tai >= n.nin) return "guardian";
  if ((tpl.spd || 0) >= 54) return "trickster";
  if (n.tai > n.nin) return n.tai >= 2 ? "brawler" : "duelist";
  return n.nin >= 2 ? "caster" : "tactician";
};

export function enemyFighter(tpl, scale, weakened, forced, preVillage, key) {
  const l = tpl.lvl * scale * (weakened ? 0.9 : 1);
  const nm = forced && forced.name && !(tpl.called && forced.auto) ? forced.name : tpl.named ? tpl.name : tpl.called ? tpl.called[Math.floor(Math.random() * tpl.called.length)] : randName(Math.random() < 0.5 ? "m" : "f");
  const ti = forced && forced.title ? forced.title : tpl.named ? tpl.title : preVillage ? ERA_ENEMY_TITLE[tpl.name] || tpl.name : tpl.name;
  /* people this good have habits of their own (data/passives.js is only yours): it comes to a little more of everything */
  const old = Math.max(0, Math.min(1, (l - 34) / 26)); const hp = Math.round(l * 6.2 * (1 + old * 0.04));
  const atk = Math.round(l * 1.45 * (1 + old * 0.02));
  const style = styleOf(key, tpl);
  const mk = (m) => {
    const kind = m[2] === "spd" || m[2] === "ken" || m[2] === "wep" ? "tai" : m[2] === "heal" ? "heal" : m[2];
    const attack = ["tai", "nin", "gen"].includes(kind);
    const mv = { name: m[0], kind, pow: Math.round(atk * m[1]), nature: kind === "nin" ? tpl.nature || null : null };
    if (m[3]) mv.roles = m[3];
    /* the biggest thing a dangerous person can do takes them a turn to form */
    if (attack && kind !== "tai" && m[1] >= 1.3 && tpl.lvl >= 60) mv.big = true;
    return mv;
  };
  const art = knownFor(key, tpl, style), more = tpl.lvl >= 30 ? STYLE_EXTRA[style] : STYLE_EXTRA[style].slice(0, 1);
  return {
    side: "e", key: key || null, name: nm, title: ti, desc: tpl.desc, lvl: Math.round(l), named: !!tpl.named,
    doujutsu: eyeNamed((tpl.desc || "") + " " + (tpl.name || "") + " " + (tpl.nature || "")),
    hp, max: hp, ck: 999, ckMax: 999,
    atk, nin: atk, gen: Math.round(atk * 0.8), def: Math.round(l * 0.4),
    eva: Math.round(tpl.spd * 0.4), spd: tpl.spd || 20, nature: tpl.nature,
    moves: tpl.moves.map((m) => [m[0], Math.round(atk * m[1]), m[2]]),
    style, styleName: STYLES[style].n, traits: (TRAITS_OF[key] || []).slice(), kit: tpl.moves.concat((art ? [more[0], art] : more).map((m) => (m[0] === "Paper Bomb" && BEYOND.includes(key) ? ["Crushing Weight", 0.7, "nin", ["pin"]] : m))).map(mk),
    poise: 0, poiseMax: Math.round(44 + l * 0.62), steady: 0, shield: 0, phase: 1, gp: {}, gift: foeGift(nm, l, tpl.clan), gm: {}, ...(tpl.tender ? { tender: tpl.tender } : {}),
    fx: NOFX(), form: null, formLeft: 0, weak: 0, weaving: null, guard: false,
    range: "mid", momentum: 0,
  };
}


/* color + glow for whatever nature is standing across from you — used to tint the pre-fight
   face-off and the ambient frame around a fight worth remembering. unmatched natures fall back
   to blood red rather than gray, so nothing renders as a colorless nobody. */
export const NATURE_FX = {
  Fire: "#e2683f", "Lava Release": "#e2683f", "Scorch Release": "#e2683f", "Explosion Release": "#e2b24a",
  Water: "#4f97c9", "Storm Release": "#4f97c9", "Boil Release": "#7fb8c9",
  Wind: "#8fd6b0", Earth: "#b8874a", "Dust Release": "#b8874a", "Wood Release": "#7fa85a",
  Lightning: "#c9a8f0", Chakra: "#cf4232", Ice: "#9fd8e8",
};

export const natureFx = (nature) => NATURE_FX[nature] || "#cf4232";

export { natMult };

export function rangeMult(kind, range) {
  if (kind === "tai" || kind === "ken" || kind === "wep") return range === "close" ? 1.28 : range === "mid" ? 1.0 : 0.74;
  if (kind === "nin") return range === "far" ? 1.18 : range === "mid" ? 1.08 : 0.82;
  if (kind === "gen") return range === "close" ? 0.88 : 1.12;
  return 1;
}

/* luck is the roll, 0 to 1. The skill labels pass 0.5 to show the middle of the range. */
export function calcDmg(a, d, kind, pow, nature, pierce, luck) {
  const stat = kind === "tai" || kind === "ken" || kind === "wep" ? a.atk : kind === "gen" ? a.gen : a.nin;
  /* a small technique only lets a little of you through. Without this the cheapest one always won */
  const reach = a.side === "p" ? cl(0.5 + pow / 115, 0.62, 1.3) : 1;
  let base = (pow * 0.52 + stat * 0.72 * reach) * (0.86 + (luck === undefined ? Math.random() : luck) * 0.28);
  if (d.frail && nature && partsOf(nature).includes(d.frail)) base *= 1.35; /* the price of some bloodlines */
  if (d.tender && nature && partsOf(nature).includes(d.tender[0])) base *= d.tender[1]; /* the blood of an animal */
  base *= natMult(nature, d.nature, d.natures) * (kind === "nin" ? inHand(a.hand, nature) : 1);
  base *= rangeMult(kind, a.range || "mid");
  /* Ninjutsu used to fall behind the blade and the fist from thirty on. Measured with several seeds: npm run balance */
  if (kind === "nin" && a.side === "p") base *= 1 + 0.1 * cl(((a.nin || 0) - 45) / 30, 0, 1) + 0.13 * cl(((a.nin || 0) - 84) / 14, 0, 1);
  /* and the fist and the blade were ahead of everything else in the hands of a grown fighter */
  if (["tai", "ken", "wep"].includes(kind) && a.side === "p") base *= 1 - 0.11 * cl(((a.atk || 0) - 88) / 16, 0, 1); if (kind === "gen" && a.side === "p") base *= 0.91 + 0.18 * cl(((a.gen || 0) - 92) / 14, 0, 1);
  /* momentum: the one pressing the fight hits harder */
  base *= 1 + Math.max(-0.18, Math.min(0.28, (a.momentum || 0) * 0.04));
  const fm = a.form && FORMS[a.form] ? FORMS[a.form] : null;
  base *= 1 + (a.fx.atk || 0) * 0.30;
  if (fm) base *= fm.atk;
  if (a.weak > 0) base *= 0.58;
  const dfm = d.form && FORMS[d.form] ? FORMS[d.form] : null;
  if (dfm) base /= dfm.def;
  if (a.manual) base *= 1.18;
  if (kind === "gen") {
    base *= 1.12;
    base *= 100 / (152 + (d.gen || 0) * 0.46); /* most people have some defense against this, and nobody has much */
    base *= 1 + (d.fx.held || 0) * 0.07;
    if (d.doujutsu) base *= 0.50;
    return Math.max(2, Math.round(base));
  }
  const armor = d.def * armorLeft(d) * (1 + (d.fx.def || 0) * 0.58) * (pierce ? 0.88 : 2.25);
  base *= 100 / (100 + armor);
  return Math.max(3, Math.round(base));
}

/* the chance, in percent, that an attack misses someone who is not already slipping away */
export function missChance(a, d, kind) {
  let miss = cl(d.eva * 0.52 - (a.fx.acc || 0) * 13 - (a.side === "p" ? 3 : 0), 2, 40);
  /* fists reach badly at long range, and seals are awkward with somebody on top of you */
  if (a.range === "far" && ["tai", "ken", "wep"].includes(kind)) miss += 7;
  if (a.range === "close" && kind === "nin") miss += 6;
  return miss;
}
