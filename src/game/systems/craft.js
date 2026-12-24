/* The workbench. The rules of making things are all here; Update 17 adds recipes, not machinery.
     recipes({ id: { n, need: { iron: 2 }, ryo, test: (c) => bool, tell: "why not", out: (c, L) => {} } })
   Materials live in c.mats, spare gear in c.bag, worn gear in c.gear. */
import { P, QUALITY, STAT_KEYS, clone } from "../core/helpers.js";
import { ITEMS } from "../data/items.js";
import { MATERIALS } from "../data/materials.js";
import { onHeir } from "./registry.js";
import { perk } from "../data/gifts.js";

export const RECIPES = {};
export const recipes = (o) => Object.entries(o).forEach(([id, r]) => { RECIPES[id] = { id, ...r }; });
export const mats = (c) => (c.mats = c.mats || {});
export const bag = (c) => (c.bag = c.bag || []);
export function give(c, k, n) { if (MATERIALS[k] && n > 0) mats(c)[k] = (mats(c)[k] || 0) + n; }
export const lacks = (c, need) => Object.entries(need || {}).filter(([k, n]) => ((c.mats || {})[k] || 0) < n).map(([k]) => k);
/* the Craftsman's Tools perk takes a fifth off for each level */
export const benchCost = (c, r) => Math.round((r.ryo || 0) * (1 - perk(c, "craft") * 0.2));
export const canPay = (c, r) => !lacks(c, r.need).length && c.ryo >= benchCost(c, r);
export const canMake = (c, r) => canPay(c, r) && (!r.test || !!r.test(c));
export function pay(c, r) { Object.entries(r.need || {}).forEach(([k, n]) => { mats(c)[k] -= n; if (mats(c)[k] <= 0) delete mats(c)[k]; }); c.ryo -= benchCost(c, r); }
export function make(c, L, id) { const r = RECIPES[id]; if (!r || !canMake(c, r)) return false; pay(c, r); r.out(c, L); c.made = (c.made || 0) + 1; return true; }

/* ---------- worn and spare ---------- */
export const BAG_MAX = 24;
export function wear(c, i) { const it = bag(c)[i]; if (!it) return; const was = c.gear[it.slot]; bag(c).splice(i, 1); c.gear[it.slot] = it; if (was) bag(c).push(was); }
export function takeOff(c, slot) { const it = c.gear[slot]; if (it && bag(c).length < BAG_MAX) { c.gear[slot] = null; bag(c).push(it); } }
export function stow(c, it) { const o = clone(it); if (!o.q) o.q = "plain"; if (!c.gear[o.slot]) { c.gear[o.slot] = o; return "worn"; } if (bag(c).length >= BAG_MAX) return null; bag(c).push(o); return "bag"; }
export const sellPrice = (it) => (it.legend ? 250000 : Math.round((it.cost || 10000) * 0.4 * (QUALITY[it.q] || 1) / 500) * 500);
export function breakDown(c, i) { const it = bag(c)[i]; if (!it || it.legend) return null; bag(c).splice(i, 1); const t = (it.rank || 2) >= 4 ? 2 : 1; const k = { weapon: ["iron", "steel"], armor: ["hide", "steel"], head: ["iron", "silk"], hands: ["hide", "silk"], charm: ["paper", "ink"] }[it.slot]; give(c, k[0], 2); if (t > 1) give(c, k[1], 1); return k[0]; }

/* ---------- making a thing better ---------- */
export const STEPS = ["worn", "plain", "fine", "master", "legend"];
export const Q_NAME = { worn: "Worn", plain: "Plain", fine: "Fine", master: "Masterwork", legend: "Legendary" };
const MAIN = { weapon: "iron", armor: "hide", head: "iron", hands: "hide", charm: "paper" };
export function temperCost(it) { const i = STEPS.indexOf(it.q || "plain"); const m = MAIN[it.slot]; return [{ need: { [m]: 2 }, ryo: 5000 }, { need: { [m]: 4, steel: 1 }, ryo: 30000 }, { need: { [m]: 6, steel: 3, ink: 1 }, ryo: 90000 }, { need: { steel: 5, core: 2, chain: 1 }, ryo: 300000 }][i] || null; }
export function temper(c, L, slot) { const it = c.gear[slot]; if (!it) return false; const r = temperCost(it); if (!r || !canPay(c, r)) return false; pay(c, r); it.q = STEPS[STEPS.indexOf(it.q || "plain") + 1]; P(L, "You spent four evenings at the bench. The " + it.n + " is " + Q_NAME[it.q].toLowerCase() + " work now, and it feels like yours.", "e"); c.made = (c.made || 0) + 1; return true; }

/* ---------- the first page of the recipe book ---------- */
const item = (id, n, need, extra) => ({ ["make:" + id]: { n: ITEMS[id].n + " ×" + n, item: id, d: ITEMS[id].d, need, ryo: 0, out: (c, L) => { c.items[id] = (c.items[id] || 0) + n; P(L, "You made " + n + " of them at the bench: " + ITEMS[id].n + ".", "g"); }, ...(extra || {}) } });
const hand = (k, v) => ({ test: (c) => c.stats[k] >= v, tell: "Needs " + (STAT_KEYS.find((x) => x[0] === k) || [k, k])[1] + " " + v });
recipes({
  ...item("food", 3, { herb: 2 }), ...item("antidote", 3, { herb: 2 }), ...item("tea", 3, { herb: 1 }), ...item("pill", 3, { herb: 3 }, hand("con", 25)),
  ...item("salve", 2, { herb: 4, silk: 1 }, hand("con", 45)), ...item("tag", 3, { paper: 2, powder: 1 }), ...item("bigtag", 2, { paper: 3, powder: 3 }, hand("int", 40)),
  ...item("smoke", 3, { powder: 1, paper: 1 }), ...item("wire", 2, { iron: 2 }), ...item("senbon", 3, { iron: 1, paper: 1 }), ...item("poison", 2, { gland: 1, herb: 1 }, hand("int", 45)),
  ...item("flash", 2, { powder: 2 }), ...item("breaker", 2, { powder: 3, iron: 2 }, hand("int", 50)), ...item("sealward", 1, { paper: 3, ink: 1 }, hand("con", 60)), ...item("heart", 1, { gland: 2, herb: 4 }, hand("con", 65)),
});

/* a good blade outlives the person who bought it */
onHeir("the armoury", (old, nc) => {
  const all = Object.values(old.gear || {}).filter(Boolean).concat(old.bag || []).filter((g) => g.slot && (g.legend || ["fine", "master", "legend"].includes(g.q) || (g.rank || 0) >= 4)).slice(0, 8);
  nc.bag = all.map((g) => ({ ...clone(g), q: g.q || "plain", from: g.from || old.name }));
  nc.mats = Object.fromEntries(Object.entries(old.mats || {}).map(([k, n]) => [k, Math.ceil(n / 2)]));
  if (old.prove) nc.prove = { best: 0, done: {}, house: Math.max(old.prove.best || 0, old.prove.house || 0) };
  if (old.fightEase) nc.fightEase = old.fightEase;
});
