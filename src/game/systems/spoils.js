/* What is left on the field after you win. */
import { P, clone, pick, rr } from "../core/helpers.js";
import { chron } from "../world/chronicle.js";
import { GEAR, LEGENDS_GEAR } from "../data/gear.js";
import { MATERIALS } from "../data/materials.js";
import { bag, BAG_MAX, give, Q_NAME, stow } from "./craft.js";
import { luckOf, lucky } from "../core/luck.js";

const BY_KEY = { bandit: ["iron", "hide", "powder"], thug: ["iron", "cedar"], classmate: ["paper"], genin: ["paper", "iron", "herb"], chunin: ["paper", "iron", "herb"], hunter: ["silk", "paper", "gland"], puppet: ["cedar", "gland"], swordsman: ["steel", "iron"], missing: ["powder", "steel", "gland"], akatsuki: ["ink", "steel", "powder"], jonin: ["steel", "silk", "paper"], guard: ["steel", "paper"], beast: ["hide", "gland", "herb"], samurai: ["steel", "cedar"], kage: ["core", "steel", "ink"], warden: ["ink", "chain"], beastRaw: ["core", "hide"], jin: ["core", "silk"] };
const forLevel = (l) => (l >= 95 ? ["chain", "core", "ink"] : l >= 85 ? ["core", "ink", "steel"] : l >= 66 ? ["steel", "silk", "ink"] : l >= 45 ? ["steel", "paper", "gland", "cedar"] : ["iron", "herb", "paper", "hide"]);
export const qualityRoll = (l, luck) => { const r = Math.random() * 100 - l * 0.12 - (luck || 0) * 6; return r < -6 ? "master" : r < 14 ? "fine" : r < 74 ? "plain" : "worn"; };
export const has = (c, id) => Object.values(c.gear || {}).concat(c.bag || []).some((g) => g && g.id === id);
const NONE = ["proving", "chunin", "exam", "incidentSpar"];

export function spoils(c, L, b) {
  if (!b.win || NONE.includes(b.ctx.type)) return null;
  const e = b.e, l = e.lvl || 30; const pool = BY_KEY[e.key] || forLevel(l); const got = {};
  for (let i = rr(1, l >= 70 ? 3 : 2); i > 0; i--) { const k = pick(pool); const n = MATERIALS[k].t >= 3 ? 1 : rr(1, 2); got[k] = (got[k] || 0) + n; }
  for (let i = 0; i < (b.found || 0); i++) { const k = pick(["steel", "silk", "ink", "powder", "gland", "cedar"]); got[k] = (got[k] || 0) + 2; }
  if (lucky(c, 30)) got.herb = (got.herb || 0) + 1;
  Object.entries(got).forEach(([k, n]) => give(c, k, n));
  let found = null;
  const sig = LEGENDS_GEAR.find((g) => g.of.includes(e.key) && !has(c, g.id));
  if (sig && lucky(c, 40)) found = { ...clone(sig), q: "plain", from: e.name };
  else if (lucky(c, 9 + l * 0.08)) { const r = l >= 85 ? 5 : l >= 66 ? 4 : l >= 48 ? 3 : l >= 34 ? 2 : 1; const can = GEAR.filter((g) => g.rank <= r && g.rank >= r - 2); found = { ...clone(pick(can)), q: qualityRoll(l, luckOf(c)), from: e.name }; }
  P(L, "What was left on the field: " + Object.entries(got).map(([k, n]) => MATERIALS[k].n + (n > 1 ? " ×" + n : "")).join(", ") + ".", "n");
  if (found) {
    if (bag(c).length >= BAG_MAX && c.gear[found.slot]) P(L, "There was a " + found.n + " too, and nowhere to put it. Your bag is full.", "n");
    else { stow(c, found); P(L, found.legend ? "And " + found.n + ". " + found.d : "And something worth carrying: " + found.n + " (" + Q_NAME[found.q].toLowerCase() + "). It is in your armoury.", "e"); if (found.legend) chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " takes " + found.n + " from " + e.name + "." }); }
  }
  return { got, found };
}

/* what the smith has this year. Everybody in a village sees the same shelf, and it changes at New Year */
export function smithStock(c) {
  let h = (c.year || 0) * 7919 + String(c.village || "x").split("").reduce((a, x) => a * 31 + x.charCodeAt(0), 7); const next = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
  const r = Math.max(1, Math.min(5, c.rank || 1)); const pool = GEAR.filter((g) => g.rank <= r + 1); const out = [];
  while (out.length < Math.min(8, pool.length)) { const g = pool[Math.floor(next() * pool.length)]; if (out.some((x) => x.id === g.id)) continue; const x = next(); const q = x > 0.9 && r >= 3 ? "fine" : x < 0.22 ? "worn" : "plain"; out.push({ ...g, q, cost: Math.round(g.cost * ({ worn: 0.65, plain: 1, fine: 1.8 })[q] / 500) * 500 }); }
  return out.sort((a, b) => a.cost - b.cost);
}
