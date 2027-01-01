/* The gift of a clan in a fight (data/clanGifts.js). f.gift: { id, k }, f.gm: what has happened to it in this fight */
import { CLAN_GIFTS, WITHOUT } from "../data/clanGifts.js";
import { RELEASE } from "../data/kaguya.js";
import { clanFor } from "../data/clanOfBlood.js";
const say = (b, t, k) => b.log.push({ t, k: k || "n" });

const step = (rank, n) => (rank < 1 ? 0.5 : rank < 2 ? 0.75 : n >= 70 ? 1.25 : 1);
/* yours. Somebody whose family has been founded in the game has the gift that fits their blood */
const gifts = (id) => CLAN_GIFTS[id] || WITHOUT[String(id).replace(" without", "")];
export function giftOf(c) { const clan = clanFor(c), id = clan === "Kaguya" && c.clan === clan && c.kg !== RELEASE ? clan + " without" : clan; if (!gifts(id)) return null; const s = c.stats || {}, best = Math.max(s.nin || 0, s.tai || 0, s.gen || 0); return { id, k: step(c.rogue ? Math.max(2, c.rank || 0) : c.rank || 0, best), g: gifts(id) }; }
export const giftFx = (c, stat) => { const q = giftOf(c); return q && (q.g.fx || {})[stat] ? Math.round(q.g.fx[stat] * q.k) : 0; };
export const giftGp = (c) => { const q = giftOf(c); return (q && q.g.gp) || {}; };
/* most opponents from a clan have a trait that does the same (combat/foes.js, CLAN). These have none, so they get the gift itself */
const BARE = ["Kurogane", "Akabane", "Doroki"];
export function foeGift(name, lvl, clan) { const id = clan || String(name || "").split(" ").pop(); return lvl >= 30 && BARE.includes(id) && CLAN_GIFTS[id] ? { id, k: lvl >= 75 ? 1.1 : lvl >= 50 ? 0.9 : 0.65 } : null; }
const G = (f) => (f && f.gift && gifts(f.gift.id)) || null, K = (f) => f.gift.k, M = (f) => { if (!f.gm) f.gm = {}; return f; };
/* forecasts ask as well, so asking changes nothing. giftSeen is called once, when it really happens */
const ghost = (f) => ({ ...f, gm: { ...(f.gm || {}), seen: { ...((f.gm || {}).seen || {}) } } });
export const giftOut = (b, a, d, m) => { const g = G(a); return g && g.out ? g.out(b, ghost(a), d, m, K(a)) : 1; };
export const giftInto = (b, a, d, m) => { const g = G(d); return g && g.into ? g.into(b, a, ghost(d), m, K(d)) : 1; };
export function giftSeen(b, a, d, m) { const g = G(a), q = G(d); if (g && g.out) g.out(b, M(a), d, m, K(a)); if (q && q.into) q.into(b, a, M(d), m, K(d)); }
export const giftAim = (a, kind) => { const g = G(a); return g && g.aim ? g.aim({ kind }, K(a)) : 0; };
export const giftSave = (b, d, n) => { const g = G(d); if (!g || !g.save) return n; const x = g.save(b, M(d), n, K(d)); if (x < n) say(b, (d.side === "p" ? "You step out of the ground behind them. " : d.name + " steps out of the ground behind you. ") + "It was only a copy of mud that has been hit.", d.side === "p" ? "g" : "b"); return x; };
const words = (t, f, d) => t.replace(/\{f\}/g, f.side === "p" ? "You" : f.name).replace(/\{d\} is/g, d && d.side === "p" ? "You are" : (d || {}).name + " is").replace(/\{d\}/g, d && d.side === "p" ? "You" : (d || {}).name);
export function giftLanded(b, a, d, m) { const g = G(a); if (g && g.landed && d.hp > 0) { const t = g.landed(b, M(a), d, m, K(a)); if (t) say(b, words(t, a, d), a.side === "p" ? "g" : "b"); } }
/* what comes back to whoever has hit them: { dmg, poise } */
export function giftBack(b, a, d, m, n) { const g = G(d); return g ? { dmg: g.struck ? g.struck(b, a, M(d), m, K(d), n) : 0, poise: g.jolt ? g.jolt(m, K(d)) : 0, n: g.n } : { dmg: 0, poise: 0 }; }
export function giftTurn(b, f) { const g = G(f); if (!g || !g.turn || f.hp <= 0) return; const t = g.turn(b, M(f), K(f)); if (t) say(b, words(t, f), f.side === "p" ? "e" : "b"); }
