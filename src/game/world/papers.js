/* What stands in the papers besides the big events. Nothing in here is made up: every line looks at the world, says what it finds, and is null while there is nothing to say. It changes nothing.
     VILLAGE_LINES   (c, v, W) → [text, section]     what is going on in a village and its land
     CLAN_LINES      (c, a, W) → the same, in the time before the villages. a: a clan
     YOUR_LINES      (c) → the same, about you */
import { isEarly } from "../core/oldwords.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { newsItem } from "../data/shinobi.js";
import { ANSWER } from "../data/discoveries.js";
import { toDo } from "../data/plans.js";
import { money, pick, roll } from "../core/helpers.js";
import { gradAge } from "../systems/gradlaw.js";
import { alive, fighting, pairsOf, reasonsFor } from "./friction.js";
import { vName2 } from "./incidents.js";
import { landAt, landOf } from "./lands.js";
import { headOf, liveClans } from "./village.js";
import { planAlive } from "./minds.js";
import { MOVEMENT_KINDS } from "./consequences.js";
import { leftIn } from "../core/text.js";
import { hasDied } from "../core/records.js";

const one = (t) => String(t).split(/(?<=[.])\s/)[0], the = (n) => String(n).replace(/^The /, "the ");
export const VILLAGE_LINES = {
  quarrel: (c, v) => { const p = pairsOf(c, v.id)[0]; if (!p || p.F.n < 36 || fighting(c, v.id, p.v.id)) return null; const R = reasonsFor(c, v.id, p.v.id, 2); return R.length ? [v.name + " and " + p.v.name + " are quarreling. It is about this: " + R.map((x) => x.t).join("; ") + ".", "THE COURTS"] : null; },
  dear: (c, v) => { const l = landAt(c, v.id); return l && l.price >= 145 ? ["Everything has become expensive in the " + v.land + (l.shortage ? ", above all " + l.shortage : "") + ". A sack of rice costs " + (l.price >= 200 ? "twice as much as it used to." : "half again as much as it used to."), "THE MARKETS"] : null; },
  harvest: (c, v) => { const l = landAt(c, v.id); return l && l.prosper >= 72 && l.price < 115 ? ["The harvest in the " + v.land + " was so good that there are not enough barns for it. Rice is cheap this winter.", "THE MARKETS"] : null; },
  camps: (c, v, W) => { const r = (W.refugees || []).filter((x) => x.to === v.id && !x.settled && c.year - x.year >= 2)[0]; return r ? [(r.n * 1000).toLocaleString("en-US") + " people from the " + landOf(r.from) + " still live in tents in the " + v.land + ", " + (c.year - r.year) + " years after they fled.", "THE ROAD"] : null; },
  found: (c, v) => { const S = ((c.disc || {}).V || {})[v.id]; if (!S || v.id === c.village) return null; const n = Object.keys(S.got).filter((x) => c.year - S.got[x].y <= 2 && ANSWER[x])[0]; return n ? [v.name + " has something new: " + n + ". " + one(ANSWER[n].d), "THE VILLAGES"] : null; },
  plan: (c, v) => { const p = Object.values((c.ag || {}).plans || {}).find((x) => x.vid === v.id && x.status === "active" && x.prog >= 70 && x.name !== c.name && !x.open && !["revenge", "forbidden", "leave", "shadow", "quiet", "protect", "shadowprotect"].includes(x.g) && planAlive(c, x)); return p ? ["People in " + v.name + " expect that " + p.name + " will soon " + toDo(p.t) + ".", "THE VILLAGES"] : null; },
  crowd: (c, v, W) => { const m = (W.movements || []).find((x) => x.vid === v.id && !x.done && x.str >= 55); return m ? [(m.str * 60).toLocaleString("en-US") + " people in " + v.name + " belong to " + the(m.n) + " by now. The group wants to " + (MOVEMENT_KINDS[m.kind].goal || "").replace(/^./, (x) => x.toLowerCase()) + ".", "THE VILLAGES"] : null; },
  young: (c, v) => { const a = gradAge(c, v.id); return a <= 9 ? ["In " + v.name + " children can graduate from the Academy at " + a + ". In " + (alive(c).filter((o) => gradAge(c, o.id) >= 12)[0] || { name: "other villages" }).name + " they are still in their first years of school at that age.", "THE VILLAGES"] : null; },
  old: (c, v) => { const x = ((c.ag || {}).vets || []).find((q) => q.vid === v.id && q.alive && c.year - q.y >= 12); return x ? ["About " + (Math.max(1, Math.round(x.n)) * 1000).toLocaleString("en-US") + " people in " + v.name + " fought in " + the(x.war) + " and are still alive. They meet once a year.", "NOTICES"] : null; },
  stray: (c, v) => { const p = (c.strays || []).find((q) => q.alive !== false && !q.st && q.vid !== v.id && !hasDied(c, q.name)); return p ? [p.name + ", who left " + vName2(p.vid) + leftIn(p) + ", has been seen in the " + v.land + ". The bounty has not been paid out yet.", "BINGO BOOK"] : null; },
  pact: (c, v, W) => { const p = (W.pacts || []).find((q) => q.a === v.id && c.year - q.y >= 5 && c.year - q.y <= 15 && !fighting(c, q.a, q.b)); return p ? ["The trade agreement between " + v.name + " and " + vName2(p.b) + " is " + (c.year - p.y) + " years old. A road has been built between them, with inns on both sides of the border.", "THE MARKETS"] : null; },
  creed: (c, v) => { const I = ((c.ag || {}).inst || {})[v.id]; const x = I && I.guilds; return c.year % 4 === 1 && x && x.p === 1 && landAt(c, v.id) && landAt(c, v.id).prosper >= 55 ? ["Traders from nine countries were at the market of " + v.name + " this summer. The guilds there sell to everybody.", "THE MARKETS"] : null; },
};
const bad = (c, a) => (c.clanRel || []).filter((r) => ["feud", "rivalry"].includes(r.kind) && [r.a, r.b].includes(a)).map((r) => ({ n: r.a === a ? r.b : r.a, r })).filter((x) => liveClans(c).includes(x.n))[0] || null;
export const CLAN_LINES = {
  quarrel: (c, a) => { const x = bad(c, a); return x ? ["The " + a + " and the " + x.n + " guard their borders day and night. It is about " + x.r.why + ".", "WAR"] : null; },
  friends: (c, a) => { const r = (c.clanRel || []).find((q) => ["alliance", "friendship", "marriage"].includes(q.kind) && q.a === a && liveClans(c).includes(q.b)); return r ? ["The " + r.a + " and the " + r.b + " share one road and one market. It goes back to " + r.why + ".", "THE COURTS"] : null; },
  hunted: (c, a) => { const f = (c.feuds || []).find((q) => q.target === a); return f ? ["The " + f.hunter + " pay for every dead " + a + ". " + (f.dead ? f.dead + " people have been killed for it so far." : "Nobody has been killed for it yet."), "BINGO BOOK"] : null; },
  dear: (c, a) => { const v = CLANS.find((x) => x.n === a), l = v && landAt(c, v.v); return l && l.price >= 140 ? ["Rice has become expensive in the " + landOf(v.v) + ". The " + a + " take missions for food now, and not for money.", "THE MARKETS"] : null; },
  head: (c, a) => { const h = headOf(c, a); return h && h !== c.name ? [h + " leads the " + a + " this year, and the other clans have sent gifts, to find out what kind of person that is.", "NOTICES"] : null; },
};
const best = (c) => (c.jutsu || []).slice().sort((x, y) => ((c.load || {})[y] || 0) - ((c.load || {})[x] || 0))[0];
export const YOUR_LINES = {
  bounty: (c) => (c.bounty > 0 ? ["The bounty on " + c.name + " is " + money(c.bounty) + " now.", "BINGO BOOK"] : null),
  feared: (c) => ((c.infamy || 0) >= 70 ? ["Parents in the " + pick(VILLAGES).land + " tell their children to come home before dark, because of " + c.name + ".", "NOTICES"] : null),
  liked: (c) => ((c.standing || 0) >= 72 && !c.rogue && c.rank >= 3 && c.rank < 6 && !isEarly(c) ? ["Many people in " + vName2(c.village) + " say that " + c.name + " should have a seat on the council.", "THE VILLAGES"] : null),
  copied: (c) => { const j = best(c); return c.rank >= 4 && !c.rogue && j ? ["Students in " + vName2(c.village) + " try to copy " + j + ", because " + c.name + " uses it.", "NOTICES"] : null; },
  kills: (c) => ((c.kills || 0) >= 15 ? ["Somebody in the " + pick(VILLAGES).land + " has written a list of everybody who has been killed by " + c.name + ". There are " + c.kills + " names on it.", "BINGO BOOK"] : null),
  stories: (c) => ((c.titles || []).length >= 3 ? ["A storyteller in the " + pick(VILLAGES).land + " earns his living with the adventures of " + c.name + ". Half of them have happened.", "NOTICES"] : null),
  child: (c) => { const k = (c.kids || []).find((x) => !x.dead && x.age === 6); return k && !c.rogue ? [k.name + ", the child of " + c.name + ", has started at the Academy. The teachers expect a lot.", "NOTICES"] : null; },
  sealed: (c) => (c.beast && !c.rogue ? ["Some families in " + vName2(c.village) + " have written to the Kage's office because of what is sealed inside " + c.name + ".", "THE VILLAGES"] : null),
  many: (c) => ((c.jutsu || []).length >= 24 && !c.rogue ? ["The register of " + vName2(c.village) + " lists " + c.jutsu.length + " techniques for " + c.name + ". Nobody else has so many.", "NOTICES"] : null),
};


export function papersTick(c) {
  const W = c.world || {}, cd = (c.newsCd = c.newsCd || {}), live = alive(c), ok = (key, gap) => cd[key] === undefined || c.year - cd[key] >= gap;
  const from = (T, args, tag, gap) => Object.entries(T).filter(([k]) => ok(tag + k, gap)).map(([k, f]) => { try { const r = f(...args); return r ? [tag + k, r] : null; } catch (e) { return null; } }).filter(Boolean);
  const out = []; if (roll(24)) { const l = from(YOUR_LINES, [c], "you:", 12); if (l.length) out.push(pick(l)); }
  const n = 1 + (roll(45) ? 1 : 0); for (let i = 0; i < 5 && out.length < n; i++) {
    const l = live.length ? (() => { const v = pick(live); return from(VILLAGE_LINES, [c, v, W], v.id + ":", 9).filter(([k]) => ok(k.split(":")[1], 2)); })() : (() => { const a = pick(liveClans(c).filter((x) => x !== "Civilian-born")); return a ? from(CLAN_LINES, [c, a, W], a + ":", 9).filter(([k]) => ok(k.split(":")[1], 2)) : []; })();
    if (l.length) { const x = pick(l); out.push(x); cd[x[0].split(":")[1]] = c.year; }
  }
  out.forEach(([k, r]) => { cd[k] = c.year; newsItem(c, r[0], r[1]); });
  /* only what still matters is kept */
  Object.keys(cd).forEach((k) => { if (c.year - cd[k] > 16) delete cd[k]; });
}
