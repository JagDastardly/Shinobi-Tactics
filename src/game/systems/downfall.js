/* What becomes of the people when a village is attacked or destroyed (Update 23). Before, somebody could burn down the village they came from, and everybody they had known there went on living in it.
     villageGone(c, L, vid, how)   how: "you" it does not exist any more, and you did it. "stormed" you have beaten it, and it still stands. "war" somebody else did it
     struck(c, L, vid, what)       one attack: what is the id in TERROR (world/named.js). Somebody whom you know may have been on guard
   Everybody who is known to you and was at home shares what happened to the place. Whoever had left before, sits in a prison somewhere else or serves abroad was not there. */
import { P, pick, roll, rr } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { settleKin } from "../core/kin.js";
import { newsItem } from "../data/shinobi.js";
import { pairsOf, press } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { landOf } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { villageExists } from "../world/kagelines.js";
import { bond } from "./arcs.js";
import { startNemesis } from "./bitter.js";
import { lostLove } from "./bonds.js";
import { castDead, everywhere, wasTo } from "./cast.js";
import { jot, living, shake, matesOf, everyPeer } from "./peers.js";
import { everybody } from "./people.js";
import { scrollFrom } from "./practice.js";
import { prisoners } from "./second.js";
import { provide } from "./registry.js";

const F = (n) => firstName(n || ""), list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const fights = (x) => ((x.p || {}).rank || x.rank || 0) >= 2 || (x.lvl || (x.p || {}).lvl || (x.p || {}).pw || 0) >= 32;
/* who was at home that day */
function atHome(c, vid) { return Object.values(everybody(c)).filter((x) => x.alive && !x.id && !x.line && !x.court && x.n !== c.name && (x.vid || c.village) === vid && !everywhere(c, x.n).some((p) => !living(p) || ["rogue", "away", "held", "lost"].includes(p.st))); }
/* the cells are open. Some of those who sat there remember who did it */
function cellsOpen(c, vid, how) { if (vid !== c.village) return []; const l = prisoners(c).filter((q) => q.p && !q.iron); l.forEach((q) => { everywhere(c, q.n).forEach((p) => { p.st = everyPeer(c).includes(p) || p.st === "held" ? "rogue" : p.st; p.rogue = true; delete p.heldY; bond(p, 22); if (p.log && p.b !== undefined) jot(c, p, how, "rogue"); }); remember(c, q.n, "You opened the door of my cell", 7); if (c.cells) delete c.cells[q.n]; }); return l; }
const gone0 = (how) => how !== "stormed", SHARE = { you: [34, 12], stormed: [20, 2], war: [30, 10] };
export function villageGone(c, L, vid, how) {
  if (!vid || c.watching || !SHARE[how]) return false; settleKin(c); const V = vName2(vid), by = how !== "war", [a, b] = SHARE[how], l = atHome(c, vid), fam = l.filter((x) => x.fam && !x.far), dead = [], left = [], fell = how === "stormed" ? "was killed when " + c.name + " stormed " + V : by ? "was killed when " + c.name + " destroyed " + V : "was killed when " + V + " was destroyed";
  l.filter((x) => !fam.includes(x)).forEach((x) => { const kid = (x.age || 30) < 14; if (!kid && roll(fights(x) ? a : b)) dead.push(x); else left.push(x); });
  dead.forEach((x) => { const love = c.crush && c.crush.name === x.n ? c.crush : null, p = everyPeer(c).find((q) => q.name === x.n), friends = p ? matesOf(c, p).filter((q) => !q.id && living(q)) : [], kin = x.far && (c.kinW || []).find((w) => w.name === x.n); if (kin) { kin.y = c.year; kin.how = fell; } if (love) lostLove(c, L, love, { diedY: c.year, g: x.g }); castDead(c, x.n, fell); friends.forEach((q) => shake(c, q, "loss", "lost " + x.n + ", who " + fell)); });
  const near = pairsOf(c, vid).slice(-3).map((q) => q.v.id), where = near.length ? "in a camp in the " + landOf(pick(near)) : "somewhere across the border", gone = gone0(how);
  /* the wider family and the Jonin who led the other squads are kept in lists of their own */
  const more = (n) => (c.kinW || []).filter((w) => w.name === n).concat(((c.peers || {}).sq || []).map((s) => s.sensei).filter((s) => s && s.name === n)); dead.forEach((x) => { more(x.n).forEach((p) => { if (p.alive !== undefined) p.alive = false; }); everyPeer(c).forEach((p) => { if (p.wed === x.n) { p.wed = null; if (living(p)) jot(c, p, "lost " + x.n + ", who " + fell, "loss"); } }); });
  if (gone0(how)) left.forEach((x) => { more(x.n).forEach((p) => { p.st = "away"; p.loc = where; }); everyPeer(c).forEach((p) => { if (p.wed === x.n) p.wedAt = where; }); });
  left.concat(fam).forEach((x) => everywhere(c, x.n).forEach((p) => { if (gone && !fam.includes(x)) { p.st = "away"; p.loc = where; if (p.log && p.b !== undefined) jot(c, p, "fled when " + V + " was destroyed", "away"); } if (by) bond(p, gone ? -60 : -36); }));
  if (by) { left.concat(fam).slice(0, 40).forEach((x) => remember(c, x.n, gone ? "You destroyed our village" : "You attacked our village and killed people there", gone ? -10 : -7)); (c.kids || []).forEach((k) => { if (fam.some((x) => x.n === k.name) && k.age >= 8 && gone) k.estranged = true; }); let n = 0; left.filter((x) => fights(x) && (x.age || 30) > 14).forEach((x) => { if (n >= 2 || !roll(30)) return; const p = everywhere(c, x.n)[0]; if (p) { n += 1; startNemesis(c, L, p, "You " + (gone ? "destroyed " : "stormed ") + V + ", where " + F(x.n) + " lived", "You " + (gone ? "burned down my village" : "came into my village and killed people"), rr(66, 80), V); } }); }
  const out = gone ? cellsOpen(c, vid, "got out of prison when " + V + " was destroyed") : [];
  if (dead.length) P(L, (dead.length > 1 ? "You knew " + dead.length + " of the dead. " : "You knew one of the dead. ") + dead.slice(0, 5).map((x) => x.n + " " + wasTo(x) + ".").join(" "), "b");
  if (left.length && gone) P(L, (left.length > 1 ? left.length + " others you knew have fled, and live " : left[0].n + ", whom you knew, has fled, and lives ") + where + " now" + (by ? ". They know who did it." : "."), "b"); else if (left.length && by) P(L, (left.length > 1 ? left.length + " people you knew there are alive" : left[0].n + ", whom you knew there, is alive") + ", and " + (left.length > 1 ? "know" : "knows") + " who did it.", "b");
  if (fam.length) { const m = fam.slice(0, 5).map((x) => ((x.as[0] || "").replace(/^Your /, "your ") || x.n)), t = list(m) + " got out in time" + (by ? ", and " + (m.length > 1 ? "have" : "has") + " not written to you since then." : "."); P(L, t.charAt(0).toUpperCase() + t.slice(1), "b"); }
  if (out.length) P(L, list(out.slice(0, 4).map((q) => q.n)) + (out.length > 1 ? " were in the prison, and are" : " was in the prison, and is") + " free now.", "n"); return true;
}
export function struck(c, L, vid, what) {
  if (!vid || c.watching) return; const V = vName2(vid), from = c.village && c.village !== vid && villageExists(c, c.village) ? c.village : null; if (from) press(c, from, vid, 6, c.name + ", who comes from " + vName2(from) + ", attacked " + V, { by: c.name });
  if (what === "prison") { const l = cellsOpen(c, vid, "got out of prison when " + c.name + " opened the cells"); P(L, l.length ? list(l.slice(0, 4).map((q) => q.n)) + (l.length > 1 ? " are" : " is") + " free now, and will not forget who opened the door." : "Nine people got away. You do not know any of them.", "n"); }
  if (what === "archive") scrollFrom(c, L, "A", "the archive of " + V); if (what === "elder") newsItem(c, "Somebody from the council of " + V + " has been killed at home. " + c.name + " was seen on the roof.", "OBITUARIES", true);
  const l = atHome(c, vid).filter((x) => !x.fam && fights(x) && (x.age || 30) >= 14); if (!l.length || !roll(62)) return; const x = pick(l), p = everywhere(c, x.n)[0], rel = p ? (typeof p.rel === "number" ? p.rel : typeof p.bond === "number" ? p.bond : 30) : 30, she = x.g === "f"; if (!p) return;
  if (rel >= 62) { bond(p, -12); remember(c, x.n, "I saw you on the night of the attack, and did not call anybody", -3); P(L, x.n + ", who " + wasTo(x) + ", was on guard that night. " + (she ? "She" : "He") + " recognized you, and did not call the others.", "n"); return; }
  bond(p, -30); remember(c, x.n, "You attacked " + V + " while I was on guard", -8); if (p.log && p.b !== undefined) jot(c, p, "was hurt when " + c.name + " attacked the village", "hurt"); const foe = roll(26) && !(p.rv && !p.rv.over) && startNemesis(c, L, p, "You attacked " + V + " while " + F(x.n) + " was on guard", "You came at night, and I was on guard", rr(56, 70), V);
  P(L, x.n + ", who " + wasTo(x) + ", was on guard that night, and was hurt. " + (she ? "She" : "He") + " knows that it was you" + (foe ? ", and has sworn to find you." : "."), "b");
}
provide("villageGone", villageGone); provide("struck", struck);
