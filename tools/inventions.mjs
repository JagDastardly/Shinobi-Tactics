/* npm run inventions: every pair of effects the jutsu maker allows, made by people of four strengths, in the hands of
   somebody who gave up a taught technique for it, against even opponents.
     node tools/inventions.mjs [battles per design] [seed]
   Both sides are played by the game's own AI or by a careful player who never cheats. Prints a table, and
   exits with 1 when a number is outside the limits in LIMITS. */
import path from "path"; import os from "os"; import fs from "fs"; import { fileURLToPath } from "url";
const { build } = await import("esbuild"); const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(os.tmpdir(), "st-inventions-" + process.pid + ".mjs");
await build({ stdin: { contents: `import "./game/systems/index.js"; export { JUTSU } from "./game/data/jutsu.js"; export { CLANS } from "./game/data/villages.js"; export { POWER_ROLES } from "./game/data/blood.js"; export * as I from "./game/systems/invent.js"; export * as T from "./game/tactics/battle.js"; export * as AI from "./game/tactics/ai.js"; export * as Mp from "./game/tactics/maps.js"; export * as Sh from "./game/tactics/shapes.js"; export * as Bd from "./game/tactics/board.js"; export { MOVES } from "./game/data/jutsu.js"; export * from "./game/combat/core.js"; export * as LO from "./game/combat/loadout.js"; export * as F from "./game/combat/fight.js"; export * as R from "./game/combat/rules.js"; export { rolesOf } from "./game/data/skillRoles.js"; export { ULT_RULES } from "./game/battle/forms.js"; export { ENEMIES, NAMED } from "./game/data/shinobi.js"; export { newChar } from "./game/core/helpers.js";`, resolveDir: path.resolve(here, "../src"), loader: "jsx" }, bundle: true, format: "esm", platform: "node", outfile: out, loader: { ".js": "jsx" }, logLevel: "error", mainFields: ["module", "main"], banner: { js: "import { createRequire as __c } from 'module'; const require = __c(import.meta.url);" } });
const st = {}; globalThis.localStorage = { getItem: (k) => st[k] ?? null, setItem(k, v) { st[k] = v; }, removeItem(k) { delete st[k]; } };
const g = await import("file://" + out); fs.unlinkSync(out); const { T, AI, Mp, F, R, MOVES } = g;
const [, , nArg, seedArg] = process.argv; const N = +nArg || 160, SEED = +seedArg || 7;
const seed = (s) => { let a = s >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const LIMITS = { best: [-4, 12, "wins in a hundred the best design may add over a taught technique"], middle: [-26, 6, "and the middle one"] };
const bad = []; const check = (n, v, [lo, hi, d]) => { if (v < lo || v > hi) bad.push(n + ": " + v + ", should be " + lo + " to " + hi + " (" + d + ")"); }; const pc = (n) => String(Math.round(n * 100)).padStart(3) + "%";

export const WIDE = ["Substitution Jutsu", "Earth Style: Mud Wall", "Fire Style: Fireball Jutsu", "Lightning Style: Lightning Blade", "Rasengan", "Hell Viewing Illusion", "Leaf Whirlwind", "Mystical Palm Jutsu", "Shadow Clone Jutsu", "Water Style: Water Dragon Bullet", "Wind Style: Great Breakthrough"];
const TAI = ["tai", "str", "spd"], NIN = ["nin", "cha", "con"];
const SPEC = {
  nin: [NIN, ["Fire Style: Fireball Jutsu", "Fire Style: Phoenix Flower", "Fire Style: Dragon Flame Bomb", "Wind Style: Gale Palm", "Wind Style: Great Breakthrough", "Rasengan"]],
  tai: [TAI, ["Leaf Whirlwind", "Dancing Leaf Shadow", "Whirlwind Heel Drop", "Falling Heaven Kick", "Iron Fist Combination", "Pressure Point Strike"]],
  gen: [["gen", "int", "con"], ["Hell Viewing Illusion", "Temple of Nirvana", "Infinite Embrace", "Demonic Illusion: False Surroundings", "Bringer of Darkness", "Layered Illusion"]],
  ken: [TAI, ["Iaido Draw", "Crescent Moon Dance", "Chakra Flow Blade", "Samurai Sabre Storm", "Leaf Whirlwind", "Falling Heaven Kick"]],
  wep: [TAI, ["Shuriken Shadow Barrage", "Rising Twin Dragons", "Steel Rain", "Leaf Whirlwind", "Falling Heaven Kick", "Iron Fist Combination"]],
};
["med", "sen", "sum", "fuin", "pup"].forEach((k) => { SPEC[k] = SPEC.nin; });
/* what somebody of that age could know: the big ones come later */
const LATE = { "Chakra Flow Blade": 20, "Samurai Sabre Storm": 27, "Steel Rain": 20, "Rasengan": 20, "Fire Style: Dragon Flame Bomb": 20, "Infinite Embrace": 20, "Layered Illusion": 20, "Pressure Point Strike": 20 };
export function person(o = {}) {
  const c = g.newChar("Tenka Mori", "m", "konoha", "Civilian-born", "naruto"); const top = o.stat || 60; Object.assign(c, { age: o.age || 25, rank: o.rank || 4, health: 100, natures: ["Fire", "Wind"], specialty: o.spec || null, perks: [], team: null, traits: [], load: null }); Object.keys(c.stats).forEach((k) => { c.stats[k] = o.focus ? (SPEC[o.focus][0].includes(k) ? top : Math.round(top * 0.57)) : top; }); if (o.focus) c.stats.con = Math.round(top * 0.8); /* everybody runs and breathes */
  c.jutsu = (o.focus ? SPEC[o.focus][1].filter((n) => !(LATE[n] > (o.age || 25))).concat(["Substitution Jutsu", "Mystical Palm Jutsu"]) : WIDE).concat(o.more || []).filter((n) => MOVES[n]); if (o.gear) { c.gear = { weapon: { slot: "weapon", v: { atk: 5 } }, armor: { slot: "armor", v: { def: 7, hp: 20 } } }; } return c;
}
/* one battle on the field, both sides played by the same mind */
export function field(c, key, o = {}) {
  const t = g.ENEMIES[key] || g.NAMED[key], ctx = { type: o.type || "bounty" }; const b = T.begin(g.playerFighter(c), g.enemyFighter(t, 1, false, null, false, key), { map: o.map || Mp.mapFor(ctx, key, "konoha", (o.allies || []).length), flip: Math.random() < 0.5, ctx, allies: o.allies || [], crowd: o.crowd }); const list = [{ name: "Strike", kind: "tai", pow: 14, cost: 0, roles: [] }, g.Sh.THROW, ...g.LO.loadOf(c).map((n) => MOVES[n])]; let n = 0;
  while (!b.over && n++ < 900) { const u = T.advance(b); if (!u) continue; AI.takeTurn(b, u, u.hero ? { list: AI.heroList(b, list), acc: 1 } : {}); } if (!b.over) bad.push("a battle against " + key + " never ended"); return b;
}
/* a careful player in a duel */
const cost = (b, m) => (m.eff === "evade" && m.kind === "buff" ? Math.round(m.cost * (1 + (b.p.evadeUses || 0) * 0.7)) : m.cost || 0); const can = (b, m) => { const r = g.ULT_RULES[m.name] || {}; return cost(b, m) <= b.p.ck && !(r.once && (b.used[m.name] || 0) >= r.once) && !(b.cool[m.name] > 0) && !r.needsForm; };
const careful = (c) => { const L = g.LO.loadOf(c).map((n) => MOVES[n]), att = L.filter((m) => !["buff", "heal"].includes(m.kind)), heal = L.find((m) => m.kind === "heal"), dodge = L.find((m) => m.kind === "buff" && m.eff === "evade"); return (b) => { const { p, e } = b, i = b.intent || {}; const go = (m) => ({ t: "move", move: m, cost: cost(b, m), acc: m.seals ? 1 : undefined }); if (p.weaving) return { t: "release" }; if (e.weaving) { const s = att.find((m) => g.rolesOf(m).includes("snap") && can(b, m)); if (s) return go(s); return dodge && can(b, dodge) ? go(dodge) : { t: "guard" }; } if (p.fx.held > 1) return { t: "kai" }; const quiet = ["guard", "buff", "weave", "evade"].includes(i.act); if (heal && p.hp < p.max * 0.4 && can(b, heal) && quiet) return go(heal); if (quiet && p.ck < p.ckMax * 0.4) return { t: "focus" }; const est = (m) => g.calcDmg(p, e, m.kind, m.pow, m.nature, m.pierce, 0.5) * R.multHere(b, p, e, m, g.rolesOf(m), {}) * (1 - R.missHere(b, p, e, m.kind) / 100) * (e.guard && m.kind !== "gen" && !g.rolesOf(m).includes("crack") ? 0.45 : 1); const o = att.filter((m) => can(b, m)).sort((x, y) => est(y) / (y.cost + 9) - est(x) / (x.cost + 9)); return o.length ? go(o[0]) : p.ck < 20 ? { t: "focus" } : { t: "move", move: { name: "Strike", kind: "tai", pow: 14, cost: 0 }, cost: 0 }; }; };
export function duel(c, key, scale = 1) { const b = F.begin(g.playerFighter(c), g.enemyFighter(g.ENEMIES[key], scale, false, null, false, key), { c }); const bot = careful(c); let n = 0; while (!b.over && n++ < 90) F.step(b, bot(b), {}); return b; }
const rate = (n, f) => { let w = 0; for (let i = 0; i < n; i++) if (f(i).win) w += 1; return w / n; };
const MATES = (s, ks) => ks.map((k, i) => ({ n: ["Aiko Mori", "Ren Sato", "Goro Abe"][i], k, lvl: k === "sword" ? 52 : s * 0.62 + 12, ...(k === "sword" ? { k: "blade" } : {}) }));



const { I } = g, NAT = ["Fire", "Wind", "Lightning", "Earth", "Water"];
const LV = [[45, 17, 3, ["chunin", "jonin"], 0.88], [60, 24, 4, ["jonin", "hunter"], 1.1], [75, 30, 4, ["missing", "guard"], 1.29], [90, 38, 5, ["kage", "akatsuki"], 1.24]];
const KIT = [["Fire Style: Fireball Jutsu", "Wind Style: Great Breakthrough", "Fire Style: Dragon Flame Bomb"], ["Fire Style: Dragon Flame Bomb", "Wind Style: Vacuum Bullet", "Fire Style: Great Fire Annihilation"], ["Wind Style: Pressure Damage", "Fire Style: Great Fire Annihilation", "Elemental Rasengan"], ["Wind Style: Howling Cut", "Fire Style: Great Fire Annihilation", "Elemental Rasengan"]];
const maker = (l) => { const [st, age, rk] = LV[l]; const c = person({ stat: st, age, focus: "nin", spec: "nin", gear: age >= 20, rank: rk }); c.natures = ["Fire", "Wind"]; return c; };
const win = (l, d, n, s) => { const [, , , foes, sc] = LV[l]; let w = 0; seed(s); for (let i = 0; i < n; i++) { const c = maker(l); let kit = KIT[l]; if (d) { const m = I.forge(c, { n: "Test", kind: "nin", nature: "Fire", shape: "one", ...d }); MOVES.Test = m; kit = kit.slice(1).concat("Test"); } c.jutsu = kit.concat(["Substitution Jutsu", "Mystical Palm Jutsu"]); c.load = c.jutsu.slice(); const f = g.enemyFighter(g.ENEMIES[foes[i % 2]], sc, false, null, false, foes[i % 2]); f.nature = NAT[(i >> 1) % 5]; f.natures = [f.nature]; const b = F.begin(g.playerFighter(c), f, { c }), bot = careful(c); let k = 0; while (!b.over && k++ < 90) F.step(b, bot(b), {}); if (b.win) w += 1; } return w / n * 100; };
const TIES = [...new Set([...Object.values(g.POWER_ROLES).flat(), "snap", "seal", "pin", "crack", "rattle", "flurry", "leech", "mend", "sunder", "bleed", "push", "mark", "drain", "thorn", "quick", "finish"])].filter((k) => I.EFFECTS[k] && I.EFFECTS[k] <= 4);
const E = I.effectsFor("nin"); console.log("skill  points  taught  best designs");
for (let l = 0; l < 4; l++) {
  const c = maker(l), ds = [{ fx: [] }]; E.forEach((a, i) => { ds.push({ fx: [a] }); E.slice(i + 1).forEach((b) => ds.push({ fx: [a, b] })); }); const more = ds.concat(ds.map((d) => ({ ...d, draw: ["hurts"] })), ds.map((d) => ({ ...d, draw: ["hurts", "heavy"] })));
  /* tied to the blood: one effect for nothing. Every effect that any blood gives */
  if (process.env.TIED) { more.length = 0; TIES.forEach((a) => { E.concat(null).forEach((b) => { if (a !== b) [undefined, ["hurts"], ["hurts", "heavy"]].forEach((q) => more.push({ tie: true, free: a, fx: b ? [a, b] : [a], ...(q ? { draw: q } : {}) })); }); }); }
  const ok = more.filter((d) => I.pointsLeft(c, { kind: "nin", shape: "one", ...d }) >= 0); const taught = win(l, null, 4000, SEED); const res = ok.map((d) => [d, win(l, d, N, SEED)]).sort((a, b) => b[1] - a[1]); const mid = res[res.length >> 1][1]; const top = res.slice(0, 14).map(([d]) => [d, win(l, d, 2500, SEED + 50)]).sort((a, b) => b[1] - a[1]);
  console.log(String(LV[l][0]).padEnd(7) + String(I.pointsOf(c, "nin")).padEnd(8) + taught.toFixed(0).padEnd(8) + top.slice(0, 4).map(([d, w]) => (d.fx.join("+") || "plain") + (d.draw ? " (" + d.draw.join(", ") + ")" : "") + " " + w.toFixed(0)).join(", ") + "; middle " + mid.toFixed(0) + ", of " + ok.length); check("best at " + LV[l][0], Math.round(top[0][1] - taught), LIMITS.best); check("middle at " + LV[l][0], Math.round(mid - taught), LIMITS.middle);
}
if (bad.length) { console.log("\nOUTSIDE THE LIMITS\n  " + bad.join("\n  ")); process.exitCode = 1; } else console.log("\nEverything is inside the limits.");
