/* The ground: how far, how high, what is in the way. Nothing here knows about techniques. */
import { strideOf } from "../combat/effects.js";
import { gateMove } from "../combat/gates.js";

/* cost to step onto it, whether anything can stand there, and how tall whatever is on it is */
export const TERRAIN = {
  g: { n: "Grass", c: 1 }, d: { n: "Dirt", c: 1 }, s: { n: "Stone", c: 1 }, a: { n: "Sand", c: 1 }, n: { n: "Snow", c: 2 }, b: { n: "Boards", c: 1 }, o: { n: "Roof tiles", c: 1 }, k: { n: "Tatami", c: 1 },
  w: { n: "Shallows", c: 2, wet: true }, W: { n: "Deep water", c: 2, wet: true, deep: true }, m: { n: "Mud", c: 2 },
  G: { n: "Gravestone", tall: 1.2, soft: true }, L: { n: "Stone lantern", tall: 1.8, soft: true }, B: { n: "Bamboo", tall: 4, soft: true },
  T: { n: "Tree", tall: 4 }, R: { n: "Rock", tall: 2, soft: true }, "#": { n: "Wall", tall: 3 }, C: { n: "Crates", tall: 1.5, soft: true }, ".": { n: "Nothing", hole: true },
};
export const at = (b, x, y) => (x < 0 || y < 0 || x >= b.w || y >= b.h ? null : b.tiles[y * b.w + x]);
export const kindOf = (t) => (t ? TERRAIN[t.k] : null);
export const stand = (t) => !!t && !TERRAIN[t.k].tall && !TERRAIN[t.k].hole;
export const alive = (u) => u && !u.gone && !u.down;
export const unitAt = (b, x, y) => b.units.find((u) => !u.gone && !u.held && u.x === x && u.y === y) || null;
export const dist = (a, c) => Math.abs(a.x - c.x) + Math.abs(a.y - c.y);
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const dirTo = (a, c) => { const dx = c.x - a.x, dy = c.y - a.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; };
export const free = (b, x, y) => stand(at(b, x, y)) && !unitAt(b, x, y);

export function buildBoard(map, flip) {
  const w = map.t[0].length, h = map.t.length; const tiles = []; const X = (x) => (flip ? w - 1 - x : x);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) tiles.push({ k: map.t[y][X(x)], h: +map.h[y][X(x)] });
  return { map: map.id, w, h, tiles, starts: { p: map.p.map(([x, y]) => [X(x), y]), e: map.e.map(([x, y]) => [X(x), y]) } };
}

/* everywhere a unit can walk to: { "x,y": { x, y, c, from } }. Anybody trained can cross deep water */
export function reach(b, u, budget) {
  const K = u.steps || [], flow = K.includes("Hozuki:B1"), dry = K.includes("Control:0") || K.includes("Trapper:B2"), door = u.team === "e" && b.units.find((q) => q.hero && q.guard && !q.gone && !q.down && (q.steps || []).includes("Strength:B2"));
  const max = budget === undefined ? (u.fx && u.fx.pin > 0 ? 0 : Math.max(2, u.move + strideOf(u) + gateMove(u) - ((u.carry && !K.includes("Strength:B1")) || u.load ? 1 : 0))) : budget; const out = { [u.x + "," + u.y]: { x: u.x, y: u.y, c: 0, from: null } }; const q = [out[u.x + "," + u.y]];
  while (q.length) {
    q.sort((a, c) => a.c - c.c); const n = q.shift(); const here = at(b, n.x, n.y);
    DIRS.forEach(([dx, dy]) => {
      const x = n.x + dx, y = n.y + dy, t = at(b, x, y); if (!stand(t)) return;
      if (t.h - here.h > u.jump || here.h - t.h > u.jump + 2) return;
      const o = unitAt(b, x, y); if (o && alive(o) && o.team !== u.team && !flow) return; if (t.fear > b.time && u.team === "e") return;
      let c = n.c + (dry && (TERRAIN[t.k].wet || t.k === "m") ? 1 : TERRAIN[t.k].c) + (t.g && t.g.k === "earth" ? 1 : 0); if (c > max) return; if (door && Math.abs(door.x - x) + Math.abs(door.y - y) === 1) c = Math.max(c, max);
      const k = x + "," + y; if (out[k] && out[k].c <= c) return;
      out[k] = { x, y, c, from: n.x + "," + n.y }; q.push(out[k]);
    });
  }
  return out;
}
export const canStop = (b, u, n) => { const o = unitAt(b, n.x, n.y); return !o || o === u; };

/* steps from everywhere to a point, for getting closer when nothing is in reach */
export function flood(b, x, y, jump) {
  const d = { [x + "," + y]: 0 }; const q = [[x, y]];
  while (q.length) { const [cx, cy] = q.shift(); const here = at(b, cx, cy); DIRS.forEach(([dx, dy]) => { const nx = cx + dx, ny = cy + dy, t = at(b, nx, ny); if (!stand(t) || here.h - t.h > jump || d[nx + "," + ny] !== undefined) return; d[nx + "," + ny] = d[cx + "," + cy] + 1; q.push([nx, ny]); }); }
  return d;
}

/* can somebody at a see c? Trees, walls and higher ground get in the way; people do not */
export function sees(b, a, c) {
  const n = Math.max(Math.abs(c.x - a.x), Math.abs(c.y - a.y)); if (n <= 1) return true; if (b.weather === "fog" && dist(a, c) > 4) return false;
  const h0 = at(b, a.x, a.y).h + 1.6, t1 = at(b, c.x, c.y); const h1 = t1.h + (TERRAIN[t1.k].tall ? TERRAIN[t1.k].tall : 1.2);
  for (let i = 1; i < n; i++) { const f = i / n; const t = at(b, Math.round(a.x + (c.x - a.x) * f), Math.round(a.y + (c.y - a.y) * f)); if (t && t.h + (TERRAIN[t.k].tall || 0) > h0 + (h1 - h0) * f) return false; }
  return true;
}
/* where they are standing, from the one attacking them: front, side or back */
export function sideOf(a, d) { const k = (dirTo(d, a) - (d.face || 0) + 4) % 4; return k === 0 ? "front" : k === 2 ? "back" : "side"; }
export function near(b, x, y, r, test) { const out = []; for (let d = 1; d <= r; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) if (Math.abs(dx) + Math.abs(dy) === d && at(b, x + dx, y + dy) && test(x + dx, y + dy)) out.push([x + dx, y + dy]); return out; }
