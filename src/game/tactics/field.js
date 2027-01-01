/* The weather, why you are here, and what you can do with your hands: pick somebody up, tie somebody up.
   The fight itself is battle.js, which asks this file at the right moments. */
import { clearEyes } from "../combat/clearEyes.js";
import { TERRAIN, alive, at, dist, free, near, stand } from "./board.js";
import { cl, roll } from "../core/helpers.js";
import { aimAt } from "../data/aims.js";
import { firstName } from "../core/text.js";
import { gateMove } from "../combat/gates.js";

const note = (b, t, k) => b.log.push({ t, k: k || "n" });
const pop = (b, u, text) => { b.seq += 1; b.fx.push({ n: b.seq, id: u.id, x: u.x, y: u.y, text, kind: "word" }); };
const who = (u) => (u.hero ? "you" : u.name);

/* ---------- weather ---------- */
/* nat: what it does to each nature. far: [beyond this many tiles, this much harder to land]. see: how far anybody can see */
export const WEATHER = {
  rain: { n: "Rain", d: "Fire is a fifth weaker and burns out sooner. Water and lightning are stronger.", nat: { Fire: 0.8, Water: 1.12, Lightning: 1.12 }, damp: true },
  storm: { n: "Thunderstorm", d: "Lightning is a quarter stronger. Fire is a fifth weaker and burns out sooner.", nat: { Lightning: 1.25, Water: 1.08, Fire: 0.8 }, damp: true },
  snow: { n: "Snowfall", d: "Anything from more than three tiles away is harder to land. Fire is a little weaker.", nat: { Fire: 0.9 }, far: [3, 10] },
  sand: { n: "Sandstorm", d: "Anything from more than two tiles away is much harder to land. Wind is stronger.", nat: { Wind: 1.15 }, far: [2, 17] },
  fog: { n: "Fog", d: "Nobody can see further than four tiles, so nobody can aim further either.", nat: {}, see: 4 },
  heat: { n: "Dry heat", d: "Fire is stronger, and water is weaker.", nat: { Fire: 1.12, Water: 0.86 } },
};
const SKY = { forest: [["rain", 20], ["fog", 8]], bridge: [["fog", 26], ["rain", 16]], street: [["rain", 18]], roofs: [["rain", 18], ["storm", 10]], canyon: [["heat", 18], ["sand", 10]], desert: [["sand", 28], ["heat", 20]], snow: [["snow", 55]], marsh: [["fog", 28], ["rain", 22]], harbor: [["rain", 20], ["fog", 16], ["storm", 8]], tower: [["storm", 16]], trench: [["rain", 36], ["fog", 10]], shrine: [["fog", 10], ["snow", 10]], crater: [["heat", 12]], graves: [["fog", 36], ["rain", 18]], gate: [["rain", 14]], bamboo: [["rain", 24], ["fog", 12]], ford: [["rain", 28], ["fog", 10]], alley: [["rain", 26]], ferry: [["fog", 26], ["rain", 14]], temple: [["rain", 14], ["fog", 8]], lake: [["snow", 50]], valley: [["rain", 20], ["fog", 6]], square: [["rain", 18]], lines: [["rain", 34], ["fog", 8]], ruins: [["heat", 12], ["storm", 8]], estate: [["rain", 14]], gorge: [["heat", 14], ["sand", 8]] };
const LAND = { ame: ["rain", 40], kiri: ["fog", 25], suna: ["sand", 20], yuki: ["snow", 40] };
export function weatherFor(map, vid) { const l = SKY[map]; if (!l) return null; if (LAND[vid] && roll(LAND[vid][1])) return LAND[vid][0]; let x = Math.random() * 100; for (const [k, n] of l) { x -= n; if (x < 0) return k; } return null; }
export const skyOf = (b) => WEATHER[b.weather] || null;
export const skyMult = (b, m) => { const w = skyOf(b); return (w && m.nature && w.nat[m.nature]) || 1; };
export const skyMiss = (b, a, d) => { const w = skyOf(b); return w && w.far && !clearEyes(a) && dist(a, d) > w.far[0] ? w.far[1] : 0; };

/* ---------- standing on water ---------- */
export const WADE = 6;
export function wade(b, u) {
  const t = at(b, u.x, u.y); if (u.team !== "p" || (u.steps || []).includes("Control:0") || !TERRAIN[t.k].deep || u.ghost || u.kind === "beast") return 0;
  if (u.ck >= WADE) { u.ck -= WADE; return 0; }
  u.ck = 0; pop(b, u, "SINKING"); note(b, (u.hero ? "You have" : u.name + " has") + " no chakra left to stand on the water with, and goes under.", "b"); return Math.max(4, Math.round(u.max * 0.07));
}

/* ---------- carrying ---------- */
const beasty = (u) => ["beast", "puppet", "clone"].includes(u.kind) || u.look === "beast" || u.look === "beastRaw" || u.look === "puppet" || u.ghost;
export const canLift = (b, u) => (beasty(u) || u.carry || u.kind === "civil" ? [] : b.units.filter((d) => d.team === u.team && d.down && !d.gone && !d.held && dist(u, d) === 1));
export const moveOf = (b, u) => Math.max(2, u.move + gateMove(u) - (u.carry || u.load ? 1 : 0));
export function lift(b, u, d) { u.carry = d.id; d.held = u.id; d.x = u.x; d.y = u.y; b.acted = true; pop(b, u, "I HAVE YOU"); note(b, (u.hero ? "You get " : u.name + " gets ") + who(d) + " across " + (u.hero ? "your" : "their") + " shoulders." + (d.hero ? " You are not going to die here yet." : ""), "g"); }
export function setDown(b, u) {
  const d = b.units.find((q) => q.id === u.carry); u.carry = null; if (!d) return; const c = near(b, u.x, u.y, 4, (x, y) => free(b, x, y)).sort((p, q) => (dist(u, { x: p[0], y: p[1] }) - dist(u, { x: q[0], y: q[1] })))[0]; d.held = null; if (c) { d.x = c[0]; d.y = c[1]; }
}
export function sync(b) { b.units.forEach((u) => { if (u.carry) { const d = b.units.find((q) => q.id === u.carry); if (d) { d.x = u.x; d.y = u.y; } } }); }

/* ---------- tying somebody up ---------- */
const TAKE = ["mission", "crime", "bounty"]; /* where bringing the leader in alive means something */
export const canBind = (b, u) => (beasty(u) || u.carry || u.kind === "civil" || (b.rules && b.rules.ban) || ["proving", "chunin", "exam", "trial"].includes((b.ctx || {}).type) ? [] : b.units.filter((d) => d.team !== u.team && alive(d) && dist(u, d) === 1 && !beasty(d) && (!d.boss || TAKE.includes((b.ctx || {}).type)) && (d.hp <= d.max * 0.35 || d.fx.stun > 0 || d.fx.open > 0 || d.fx.held > 2)));
export const bindOdds = (u, d) => cl(Math.round(46 + (1 - d.hp / d.max) * 46 + (d.fx.stun > 0 || d.fx.open > 0 ? 18 : 0) + (d.fx.pin > 0 ? 10 : 0) + (d.fx.held > 2 ? 14 : 0) - (d.boss ? 12 : 0) - Math.max(0, (d.lvl || 40) - (u.lvl || Math.round(((u.atk || 40) + (u.nin || 40)) / 2.6))) * 0.5), 5, 95);
export function bind(b, u, d) {
  b.acted = true; if (!roll(bindOdds(u, d))) { note(b, (u.hero ? "You get" : u.name + " gets") + " one loop round " + d.name + ", and they are out of it.", "b"); pop(b, d, "SLIPPED IT"); return false; }
  d.bound = d.down = true; d.hp = Math.max(1, d.hp); d.weaving = null; d.guard = false; d.form = null; b.casts = b.casts.filter((c) => c.kind || c.u !== d.id); b.caught = (b.caught || 0) + 1; pop(b, d, "TIED UP"); note(b, d.name + " is tied up, and is saying a number of things about it.", "g"); return true;
}

/* ---------- why you are here ---------- */
/* what the banner says. Bringing the leader down still ends any of them */
const first = (b) => firstName(b.quest.name);
export const QUESTS = {
  hold: { n: "Hold out", t: (b) => "hold out, turn " + Math.min(b.quest.until, Math.max(1, b.turn)) + " of " + b.quest.until, say: (b) => "You do not have to win this. Hold out for " + b.quest.until + " turns, and help will be here.", end: "Help has arrived, and the enemies leave.", done: "You held out until help came", left: () => "" },
  escape: { n: "Get through", t: () => "get to the far edge", say: () => "You already have what you came for, and it is heavy. Get to the far edge of the field.", end: "You are past them, and they cannot catch up with you.", done: "You got through with what you came for", left: () => "Nobody is left to stop you on your way out." },
  protect: { n: "Keep them alive", t: (b) => "keep " + first(b) + " alive", say: (b) => b.quest.name + ", " + b.quest.job + ", is behind you and cannot fight. If " + first(b) + " goes down, the mission has failed.", end: "", done: "", left: (b) => b.quest.name + " is unharmed." },
  rescue: { n: "Bring them home", t: (b) => "carry " + first(b) + " back to your edge", say: (b) => b.quest.name + ", " + b.quest.job + ", is tied up on their side. Pick " + first(b) + " up, and carry " + first(b) + " back to your own edge of the field.", end: "You have brought them out, and nobody is following you.", done: "", left: (b) => "You untie " + b.quest.name + " and take the way home together." },
};
const rowOpen = (b, y) => { let n = 0; for (let x = 0; x < b.w; x++) if (stand(at(b, x, y))) n += 1; return n; };
/* q: what to do, see data/aims.js. o.make(name, spot) puts a civilian on the board */
export function setQuest(b, q, o) {
  let k = q.k;
  if ((k === "escape" && rowOpen(b, 0) < 4) || (k === "rescue" && rowOpen(b, b.h - 1) < 4)) { k = "hold"; q = { k }; } b.quest = { k, aim: q };
  if (k === "hold") b.quest.until = b.squad ? 6 : 5;
  if (k === "protect" || k === "rescue") { const boss = b.units.find((u) => u.boss), me = b.units.find((u) => u.hero); const from = k === "protect" ? me : boss; const spot = near(b, from.x, from.y, 4, (x, y) => free(b, x, y) && (k === "protect" ? y >= me.y : y <= 3))[0] || near(b, from.x, from.y, 5, (x, y) => free(b, x, y))[0]; if (!spot) { b.quest = null; return; } const v = o.make(o.name, spot); b.quest.id = v.id; b.quest.name = o.name; b.quest.job = q.job; if (k === "rescue") { v.down = v.bound = true; } }
  if (k === "escape") b.units.find((u) => u.hero).load = true;
  note(b, q.say ? q.say(b.quest.until, o.name) : QUESTS[k].say(b), "e");
}
export const questText = (b) => (b.quest ? QUESTS[b.quest.k].t(b) : null);
/* has it been done, or lost? "won" | "lost" | null */
export function questState(b, when) {
  const q = b.quest; if (!q) return null; const h = b.units.find((u) => u.hero); const y = (u) => (u.held ? b.units.find((x) => x.id === u.held) || u : u).y;
  if (q.k === "protect") { const v = b.units.find((u) => u.id === q.id); if (v.down || v.gone) return "lost"; }
  if (q.k === "hold" && when === "turn" && b.turn > q.until) return "won";
  if (q.k === "escape" && !(h.down && !h.held) && y(h) === 0) return "won";
  if (q.k === "rescue") { const v = b.units.find((u) => u.id === q.id); if (v.held && y(v) === b.h - 1) return "won"; }
  return null;
}
/* how much somebody wants to stand there because of it */
export function questPull(b, u, n) {
  const q = b.quest; let s = 0; if (q && q.k === "escape" && u.team !== "p") return -Math.max(0, n.y - 3) * 4; if (u.kind === "civil") { const f = b.units.filter((x) => x.team !== u.team && alive(x)); return f.length ? Math.min(...f.map((x) => dist(n, x))) * 4 : 0; } if (!q || u.team !== "p") return 0;
  if (q.k === "escape" && (u.hero || (u.carry && b.units.find((x) => x.id === u.carry).hero))) s += (b.h - 1 - n.y) * 5 + (n.y === 0 ? 300 : 0);
  if (q.k === "rescue") { const v = b.units.find((x) => x.id === q.id); if (u.carry === v.id) s += n.y * 8 + (n.y === b.h - 1 ? 300 : 0); else if (!v.held && u.hero) s -= dist(n, v) * 4; }
  return s;
}
/* what the log says about it afterward. Nothing if there was no more to it than the fight */
export function questSaid(b) {
  const q = b.quest; if (!q) return null; const a = q.aim || {}; if (b.how === "lost") return a.lost || q.name + " was killed while you were trying to protect them";
  if (!b.win) return null; if (b.how === q.k) return a.done || (q.k === "rescue" ? "You brought " + q.name + " home" : QUESTS[q.k].done);
  return q.k === "protect" ? q.name + " is unharmed, and " + b.e.name + " was beaten" : q.k === "rescue" ? "You beat " + b.e.name + " and brought " + q.name + " home" : null;
}
/* the goal of a fight belongs to its story */
export const pickQuest = (ctx, foe, y) => (!["mission", "crime"].includes(ctx.type) || ctx.beastId || ["beastRaw", "beast"].includes(foe) ? null : aimAt(ctx.aim || (ctx.story || {}).t, y));
