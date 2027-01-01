/* Everybody who is not you. For each tile they could reach and each thing they could do from it, they
   guess what would happen and take the best, colored by how they like to fight. The board is small
   enough that they can simply try everything. */
import { STYLES } from "../data/fighters.js";
import { rolesOf } from "../data/skillRoles.js";
import { deedOf } from "../data/deeds.js";
import { groundMult } from "../combat/rules.js";
import { isBig, limitOf } from "../combat/fight.js";
import { lasting } from "../battle/forms.js";
import { TERRAIN, alive, at, canStop, dist, flood, near, reach, stand, unitAt } from "./board.js";
import { aimOf, covers, inRange } from "./shapes.js";
import { canLift, questPull } from "./field.js";
import { seesYou } from "./steps.js";
import { LEAN } from "./plans.js";
import { extra, notYet, slip, worth } from "./deeds.js";
import { unseen } from "./sight.js";
import { mixed, taken, wish } from "./guise.js";
import { basic, endTurn, forecast, hero, optionsFor, perform, team, walk } from "./battle.js";
import { gateNo } from "../data/gates.js";
import { gateMove, gateOf } from "../combat/gates.js";
import { gatesByThemselves } from "./gates.js";
import { beastByItself } from "./cloaks.js";

const LIKES = { brawler: 1, duelist: 1, berserker: 1, guardian: 2, tactician: 3, trickster: 2, caster: 4, illusionist: 4 };
/* What experience changes (Update 22). A Genin runs at whoever is nearest. Somebody who has been through a war looks at who could hit them there, attacks
   whom the others have already hurt, stands in front of the weak ones, and steps back when it goes badly. 0 to 1, from the level, and the leader of a side
   helps the others to think. The numbers are small on purpose: they decide between two things that are nearly as good. tools/balance.mjs measures it */
export const wits = (b, u) => { if (b.plain && (b.plain === true || b.plain === u.team)) return 0; if (["beast", "beastRaw", "puppet"].includes(u.look) || u.kind === "beast" || u.kind === "civil" || u.kind === "clone") return 0.15; const own = Math.max(0, Math.min(1, ((u.lvl || 40) - 18) / 60)), head = u.team === "e" ? Math.max(0, ...b.units.filter((q) => q.team === u.team && q.boss && !q.gone && !q.down).map((q) => Math.min(1, ((q.lvl || 40) - 18) / 60))) : 0; return Math.max(own, head * 0.8); };
const NERVE = { berserker: 0.15, brawler: 0.45, guardian: 0.35, duelist: 0.7, tactician: 1.2, trickster: 1.1, caster: 1.3, illusionist: 1.3 };
const strongest = (b, f, u) => { let top = 0, far = 1; optionsFor(f).forEach((m) => { if (!isHit(m) || (m.cost || 0) > f.ck) return; const e = forecast(b, f, u, m), n = (e.dmg * e.odds) / 100; if (n > top) { top = n; } far = Math.max(far, n > 0 ? (aimOf(m, f).r || 1) : 1); }); return [top, Math.min(6, far)]; };
const isHit = (m) => ["tai", "nin", "gen", "ken", "wep"].includes(m.kind);

export function think(b, u, list, calm) {
  const PL = LEAN[u.plan] || {}, W0 = (STYLES[u.style] || STYLES.tactician).w, W = u.plan ? { ...W0, guard: (W0.guard || 1) * (PL.guard || 1), buff: (W0.buff || 1) * (PL.buff || 1) } : W0; const own = u.wrong ? (u.team === "p" ? "e" : "p") : u.team, /* somebody on the other side looks like one of ours, and now it is the real one who is attacked */ odd = mixed(b, u), all = team(b, own === "p" ? "e" : "p").filter((q) => q !== u && seesYou(u, q) && !taken(b, u, q)).concat(odd || []), seen = b.air ? all.filter((q) => !unseen(b, u, q)) : all, foes = seen.length ? seen : all, /* nobody in sight: they go and look where they think that somebody is */ lost = b.air && !seen.length ? new Set(all) : null, pals = b.units.filter((q) => q.team === u.team && !q.gone && q !== u); if (!foes.length) return null;
  const r = reach(b, u); const spots = Object.values(r).filter((n) => canStop(b, u, n) && !(b.moved && b.active === u.id && (n.x !== u.x || n.y !== u.y))); /* whoever has walked already stays where they are */ const kit = (list || optionsFor(u)).filter((m) => !(u.team === "p" && lasting(m)) && (m.cost || 0) <= u.ck && !(m.free && (u.freed || notYet(b, u, m))));
  /* nobody has been touched for a while. Two careful people at opposite ends of a field would stand there for ever, so
     the longer it goes on, the less waiting is worth and the more it matters to be nearer */
  const dull = Math.min(12, Math.max(0, (b.still || 0) - 2 * b.units.filter((q) => alive(q)).length - 2)), wait = 1 - dull / 12;
  const like = dull > 3 ? 1 : PL.like || LIKES[u.style] || 2; const ox = u.x, oy = u.y; let best = null; const hurt = u.hp / u.max; const h = hero(b);
  const goal = foes.slice().sort((p, q) => dist(u, p) - dist(u, q) + (p.hp / p.max - q.hp / q.max) * 2)[0]; const like0 = lost ? near(b, goal.x, goal.y, 2, (x, y) => stand(at(b, x, y))) : null, guess = like0 && like0.length ? like0[Math.floor(Math.random() * like0.length)] : [goal.x, goal.y]; const f = flood(b, guess[0], guess[1], u.jump);
  /* who could hit us, how hard, and from how far away. The weakest of our own needs somebody in front */
  const mind = wits(b, u), nerve = NERVE[u.style] || 0.8, risk = mind > 0.1 ? foes.slice().sort((p, q) => dist(u, p) - dist(u, q)).slice(0, 5).map((f) => { const [d, far] = f.fx && f.fx.stun > 0 ? [0, 0] : strongest(b, f, u); return [f, Math.min(1.2, d / Math.max(1, u.hp)), far + (f.fx && f.fx.pin > 0 ? 0 : (f.move || 3) + gateMove(f))]; }) : [];
  const weak = mind > 0.1 && ["guardian", "brawler"].includes(u.style) || u.plan === "protector" ? pals.filter((q) => alive(q) && !q.ghost && (q.kind === "medic" || q.hp / q.max < 0.45)).sort((p, q) => p.hp / p.max - q.hp / q.max)[0] : null;
  const danger = (n) => risk.reduce((a, [f, d, far]) => a + (dist(n, f) <= far ? d : dist(n, f) === far + 1 ? d * 0.3 : 0), 0);
  const seat = (n) => { const t = at(b, n.x, n.y); const d = lost ? dist(n, { x: guess[0], y: guess[1] }) : Math.min(...foes.map((q) => dist(n, q))); let s = t.h * 1.3 - Math.abs(d - like) * 1.1 - n.c * 0.15; if (t.g && t.g.k === "fire") s -= 9; if (t.a) s += t.a.team === u.team ? (like > 2 || hurt < 0.5 ? 6 : 4.5) : ["poison", "acid"].includes(t.a.k) || t.a.teeth ? (t.a.clear ? 0 : -7) : -1.5; if (t.z && t.z.team !== u.team) s -= t.z.k === "ice" || t.z.k === "oil" ? 2 : 7; if (t.loot && u.team === "p") s += 5; b.casts.forEach((c) => { if (c.kind !== "echo" && Math.abs(c.x - n.x) + Math.abs(c.y - n.y) <= 2 && (c.kind || c.u !== u.id)) s -= 14; }); if (hurt < 0.3) s += d * 0.9; if (TERRAIN[t.k].deep && u.team === "p") s -= u.ck < 14 ? 12 : 2; if (u.carry && b.quest && b.quest.k !== "rescue") s += d * 1.2; if (mind > 0.1) { s -= Math.min(1.6, danger(n)) * 9 * mind * nerve * wait * (hurt < 0.35 ? 1.7 : 1); if (weak && goal) { const a = dist(weak, goal); if (dist(n, weak) <= 2 && dist(n, goal) < a) s += 4 * mind; } } return s + questPull(b, u, n); };
  const offer = (score, n, act) => { const s = (score + seat(n)) * (calm ? 1 : 0.86 + Math.random() * 0.28 * (1.4 - Math.min(1, (u.lvl || 50) / 100))) ; if (!best || s > best.s) best = { s, to: { x: n.x, y: n.y }, act }; };
  spots.forEach((n) => {
    u.x = n.x; u.y = n.y;
    kit.forEach((m) => {
      const aim = aimOf(m, u);
      if (isHit(m)) {
        if (m.quiet) { const G = (deedOf(m) || {}).guise; if (G) { const W2 = wish(b, u, foes), d = W2 && W2.l.find((q) => inRange(b, u, q.x, q.y, aim)); if (d) offer(W2.w * wait - (m.cost || 0) * 0.06, n, { m, x: d.x, y: d.y }); return; } if (n.c === 0 || !b.moved) { const w = worth(b, u, m, foes, n); if (w > 0) offer(w * wait - (m.cost || 0) * 0.06, n, { m, x: n.x, y: n.y }); } return; } const roles = m.roles || rolesOf(m); const big = m.big || isBig(m);
        (aim.r === 0 ? [u] : foes).forEach((d) => {
          if (!inRange(b, u, d.x, d.y, aim)) return; let s = 0, hits = 0; const many = aim.a !== "one";
          covers(b, u, d.x, d.y, aim).forEach(([x, y]) => { const q = unitAt(b, x, y); if (!q || q === u || !alive(q)) return; const e = forecast(b, u, q, m, null, many); const worth = Math.min(1.1, e.dmg / Math.max(1, q.hp)) * 52 + e.dmg * 0.12 + (e.kill ? 38 : 0) + (q.hero ? 3 : 0) + (q.boss ? 6 : 0) + (b.quest && q.id === b.quest.id ? 4 : 0) - (q.ghost ? 12 : 0); const v = worth * e.odds / 100; if ((q.team === own && q !== odd) || taken(b, u, q)) s -= v * 1.5 + 12; else { hits += 1; s += v; /* whoever is hurt already, and whoever the others can reach as well */ if (mind > 0.1 && !q.down) s += mind * (5 * (1 - Math.max(0, q.hp) / q.max) + Math.min(2, pals.filter((z) => alive(z) && !z.ghost && dist(z, q) <= (z.move || 3) + gateMove(z) + 2).length) * 1.6 + (q.kind === "medic" ? 3 : 0)); if (q.weaving && (roles.includes("snap") || roles.includes("rattle"))) s += 26; if (e.blocked) s -= 5; if (q.guard && roles.includes("crack")) s += 8; if (roles.includes("pin") && !(q.fx.pin > 0)) s += 3; if (roles.includes("bleed") || roles.includes("poison")) s += 3; if (m.kind === "gen" && q.fx.held >= 3) s -= 12; } });
          if (!hits) return; s += extra(b, u, m, d); if (many && b.air && (lost || unseen(b, u, d))) s *= 0.55; if (many ? false : b.air && ((lost && lost.has(d)) || unseen(b, u, d))) return; const k = ["ken", "wep"].includes(m.kind) ? "tai" : m.kind; s *= 0.6 + 0.4 * Math.min(2, W[k] === undefined ? 1 : W[k]); if (m.nature) s *= Math.sqrt(groundMult({ field: at(b, d.x, d.y).g ? { k: at(b, d.x, d.y).g.k } : null }, m.nature)); if (big) s *= 0.62 * (W.weave || 1); if (u.last === m.name && u.team === "e") s *= 0.88; s -= (m.cost || 0) * 0.08; offer(s, n, { m, x: d.x, y: d.y });
        });
      } else if (m.kind === "heal") pals.concat(u).filter((q) => !q.ghost).forEach((q) => { if (q.spent || !(q === u ? aim.on !== "none" : inRange(b, u, q.x, q.y, aim))) return; const lack = 1 - Math.max(0, q.hp) / q.max; if (q.down ? q.hero || lack > 0.5 : lack > 0.35) offer(q.down ? (q.hero ? 120 : 40) : lack * 34 * (u.kind === "medic" ? 1.4 : 1), n, { m, x: q.x, y: q.y }); });
      else if ((n.c === 0 && dull <= 3) || !spots.length) {
        if (m.kind === "buff" && !(u.fx.atk > 0) && !(gateNo(m.name) && (gateOf(u) || u.weak > 0)) && (m.eff || "atk") !== "def") offer((9 * (W.buff || 1) + (Math.min(...foes.map((q) => dist(u, q))) > u.move + gateMove(u) + 1 ? 8 : 0)) * wait, n, { m, x: u.x, y: u.y });
        if (m.kind === "buff" && m.eff === "def" && !(u.fx.def > 0) && !dull && Math.min(...foes.map((q) => dist(u, q))) <= 4) offer(8 * (W.guard || 1) * (hurt < 0.5 ? 1.5 : 1), n, { m, x: u.x, y: u.y });
        if (m.kind === "guard") offer(8 * (W.guard || 1) * (hurt < 0.4 ? 1.7 : 0.9) * wait, n, { m, x: u.x, y: u.y });
        if (m.kind === "evade" && !(u.fx.evade > 0) && !(u.fx.pin > 0)) offer(7 * (W.evade || 1) * wait, n, { m, x: u.x, y: u.y });
      }
    });
    if (u.team === "p" && u.kind !== "civil") canLift(b, u).forEach((q) => { const vip = b.quest && b.quest.k === "rescue" && q.id === b.quest.id; if (vip ? u.hero || !h.down : q.hero && q.count < 3) offer(vip ? 80 : 58, n, { k: "lift", id: q.id }); });
    if (u.fx.held > 1 || (u.fx.held > 0 && n.c === 0)) offer(8 * u.fx.held, n, { k: "kai" });
    if (u.team === "p" && u.ck < u.ckMax * 0.22 && n.c === 0 && hurt > 0.35) offer(16, n, { k: "focus" });
    /* nothing in reach: get closer, or hold on */
    const step = f[n.x + "," + n.y]; offer((h && h.down && u.team === "p" ? 0 : 6) + (hurt < 0.35 && mind > 0.3 && !dull && u.style !== "berserker" ? 5 * mind : 0) - (step === undefined ? 20 : Math.abs(step - (like > 2 ? 3 : 1)) * (2.1 + dull * 0.35)) , n, u.team === "p" && u.ck < u.ckMax * 0.3 ? { k: "focus" } : hurt < 0.5 ? { k: "guard" } : null);
  });
  u.x = ox; u.y = oy;
  /* the reason, in words for the player: how they fight should be something that you can see and use against them */
  if (best && mind > 0.3 && !u.wrong) { const q = best.act && best.act.m && isHit(best.act.m) ? unitAt(b, best.act.x, best.act.y) : null, you = (z) => (z.hero ? "you are" : z.name + " is"); if (q && q.team !== u.team && q.kind === "medic") best.why = "because " + q.name + " heals the others"; else if (q && q.team !== u.team && q.hp / q.max < 0.5 && foes.length > 1) best.why = "because " + you(q) + " hurt already"; else if (!q && weak && dist(best.to, weak) <= 2) best.why = "to stand in front of " + weak.name; else if (!q && hurt < 0.35 && danger(best.to) < danger(u) - 0.05) best.why = "because they are badly hurt themselves"; if (best.why) best.kind = q ? "hunt" : best.why[0] === "t" ? "cover" : "back"; }
  return best;
}

const lostNow = (b, u) => { const h = hero(b); return !!h && !h.down && b.air && unseen(b, u, h); };
/* two beats: walk, then do. The screen shows them one at a time */
export function takeTurn(b, u, o) {
  const E = o || {};
  /* taken over half way through a turn: what has been done is done */
  if (b.acted && b.active === u.id) { b.plan = null; endTurn(b); return "acted"; }
  if (!b.plan) { gatesByThemselves(b, u); beastByItself(b, u); } if (!b.plan) { const all = b.units.reduce((n, q) => n + Math.max(0, q.hp), 0); if (b.sum !== undefined && all < b.sum) b.still = 0; else b.still = (b.still || 0) + 1; b.sum = all; }
  if (!b.plan || b.plan.id !== u.id) { const t = think(b, u, E.list, false) || { to: { x: u.x, y: u.y }, act: null }; b.plan = { id: u.id, ...t }; if (t.why && !String(u.said || "").includes(t.kind)) { const q = t.kind === "hunt" && unitAt(b, t.act.x, t.act.y); if (t.kind !== "hunt" || q) { u.said = (u.said || "") + t.kind; b.log.push({ t: u.name + (t.kind === "hunt" ? " picks " + (q.hero ? "you" : q.name) + ", " : t.kind === "back" ? " steps back, " : " moves ") + t.why + ".", k: u.team === "e" ? "b" : "g" }); } } if (t.to.x !== u.x || t.to.y !== u.y) { walk(b, u, t.to.x, t.to.y); b.walkedBy = u.id; return "moved"; } }
  const a = b.plan.act; b.plan = null;
  /* something that costs no action is done first, and then they think again */
  if (a && a.m && a.m.free && !u.freed) { u.freed = 1; u.last = a.m.name; perform(b, u, a.m, a.x, a.y, { cost: a.m.cost }); return "acted"; } u.freed = 0;
  if (a && a.m) { u.last = a.m.name; perform(b, u, a.m, a.x, a.y, { acc: u.hero ? E.acc : undefined, cost: a.m.cost, beast: E.beast, kill: u.hero && E.kill }); }
  else if (a && a.k) basic(b, u, a.k, a.id);
  else if (u.team === "e" && b.walkedBy === u.id) b.log.push({ t: u.name + (lostNow(b, u) ? " is looking for you." : " comes nearer, and waits."), k: "n" }); b.walkedBy = null;
  if (!b.over && b.active === u.id && u.hp > 0 && a && (a.m || a.k)) slip(b, u);
  if (!b.over && b.active === u.id) { const foe = team(b, u.team === "p" ? "e" : "p").sort((p, q) => dist(u, p) - dist(u, q))[0]; if (foe && !(a && a.m)) u.face = Math.abs(foe.x - u.x) > Math.abs(foe.y - u.y) ? (foe.x > u.x ? 1 : 3) : foe.y > u.y ? 2 : 0; endTurn(b); }
  return "acted";
}
/* what the player's own list looks like to the same mind */
export const heroList = (b, moves) => moves.filter((m) => !["range", "focus"].includes(m.kind) && !m.op && !limitOf({ p: b.p, used: b.p.used, cool: b.p.cool }, m) && !((b.rules || {}).ban || []).includes(["ken", "wep"].includes(m.kind) ? "tai" : m.kind) && !(m.kind === "buff" && ["izanagi", "baryon"].includes(m.eff)));
