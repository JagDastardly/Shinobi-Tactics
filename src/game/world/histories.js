/* The histories and village shapes */
import { inRecord, lives, knownNow, orgNow } from "./figures.js";
import "./court.js"; /* load order: keep this line first */
import { ask } from "../systems/registry.js";
import { BEASTS, VILLAGES } from "../data/villages.js";
import { MOVES } from "../data/jutsu.js";
import { ERAS, NAMED, eraOf, eraSays, rankLabel } from "../data/shinobi.js";
import { hasDefected, livingRoster, namedClan, namedVillage } from "./named.js";
import { howDied, DEATH_YEAR, TIMELINE, isGone, namedAge, lvlOf } from "./calendar.js";
import { GREAT_WARS, JUTSU_ORIGIN, namedName, namedTitle, villageExists } from "./kagelines.js";
import { joinList } from "../war/greatwars.js";
import { beastLabel, hostRows, vName2 } from "./incidents.js";
import { ORDINALS } from "./village.js";
import { power, randName, roll, rr } from "../core/helpers.js";
import { FORBIDDEN, KIN_COST, RITUALS, ULT_RULES } from "../battle/forms.js";
import { ROLL_RANKS, playerNamedId } from "./court.js";


/* ============================ THE HISTORIES ============================ */
/* everything that happened before you, assembled from the same tables the world runs on,
   so the record and the game can never disagree. */
export function historyEras(c) {
  return TIMELINE.map((t) => {
    const e = ERAS.find((x) => x.id === t.id) || {};
    return { id: t.id, n: t.n, from: t.from, to: t.to, d: eraSays(c, e), now: c.era === t.id, past: c.year > t.to, future: c.year < t.from };
  });
}

export function historyWars(c) {
  return GREAT_WARS.map((g) => {
    const nameOf = (k) => k === "akatsuki" ? "the Akatsuki" : vName2(k);
    const who = g.all ? joinList(g.all.map(nameOf)) + ", every one against every other"
      : joinList(g.sides[0].map(nameOf)) + " against " + joinList(g.sides[1].map(nameOf));
    const dead = Object.keys(DEATH_YEAR).filter((id) => NAMED[id] && lives(c, id) && DEATH_YEAR[id] >= g.from && DEATH_YEAR[id] <= g.to);
    return { no: g.no, from: g.from, to: g.to, over: g.over, note: c.noStory ? g.a : g.note, who, dead,
      done: c.year > g.to, now: c.year >= g.from && c.year <= g.to };
  });
}

export function historyLine(c, vid) {
  const ln = c.line && c.line[vid];
  if (!ln) return null;
  const seq = (ln.past || []).concat(ln.current ? [ln.current] : []);
  const seen = [];
  return seq.map((k) => {
    const key = k.id || k.name;
    let ord = seen.indexOf(key);
    if (ord < 0) { seen.push(key); ord = seen.length - 1; }
    return { ord: ORDINALS[ord] || "Latest", name: k.name, from: k.from, to: k.to,
      died: k.id ? DEATH_YEAR[k.id] : undefined, how: k.id ? howDied(c, k.id) : undefined,
      player: !!k.player, annexed: !!k.annexed };
  });
}

/* who mattered, what they were, and what the record says became of them */
export function historyPeople(c, filter) {
  return Object.keys(NAMED).filter((id) => {
    if (!inRecord(c, id)) return false;
    if (filter === "dead") return isGone(c, id);
    if (filter === "alive") return !isGone(c, id);
    return true;
  }).sort((a2, b2) => lvlOf(c, b2) - lvlOf(c, a2)).map((id) => ({
    id, name: namedName(c, id), title: namedTitle(c, id), lvl: lvlOf(c, id),
    desc: NAMED[id].desc, village: namedVillage(id), clan: namedClan(id),
    died: DEATH_YEAR[id], how: howDied(c, id), gone: isGone(c, id), sig: NAMED[id].sig,
  }));
}

/* where the great techniques came from, and who has done them since */
export function historyJutsu(c) {
  const out = [];
  Object.keys(JUTSU_ORIGIN).forEach((j) => {
    const o = JUTSU_ORIGIN[j];
    const m = MOVES[j] || {};
    const mine = (c.jutsu || []).includes(j);
    const firstHere = c.world && c.world.firstUser && c.world.firstUser[j];
    out.push({ n: j, by: o.by, year: o.year, tier: m.tier, kind: m.kind, pow: m.pow,
      known: c.year >= o.year, mine, firstHere: firstHere ? firstHere.name : null,
      note: RITUALS.some((r2) => r2.n === j) ? "Not a fight. A ritual." : (ULT_RULES[j] ? "Limited: " + [ULT_RULES[j].once ? ULT_RULES[j].once + " a fight" : null, ULT_RULES[j].cd ? ULT_RULES[j].cd + "-turn cooldown" : null, ULT_RULES[j].charge ? "needs building" : null].filter(Boolean).join(", ") : null) });
  });
  FORBIDDEN.forEach((f) => { if (!out.some((x) => x.n === f.n)) out.push({ n: f.n, by: "nobody will say", year: null, tier: f.t, kind: f.k, pow: f.p, known: true, mine: (c.jutsu || []).includes(f.n), note: "Forbidden. " + (KIN_COST[f.cost] || {}).n }); });
  return out.sort((a2, b2) => (a2.year || 9999) - (b2.year || 9999));
}

export function historyBeasts(c) {
  return BEASTS.map((b) => {
    const rows = hostRows(c, b.id);
    const h = c.world && c.world.hosts ? c.world.hosts[b.id] : null;
    return { id: b.id, tails: b.tails, name: beastLabel(c, b), village: b.v,
      hosts: rows.filter((r2) => r2.from <= c.year).map((r2) => ({ n: r2.n, from: r2.from, to: r2.to })),
      now: h && h.you ? "you" : h && h.taken ? "taken" : h && h.name ? h.name : "loose" };
  });
}


/* ============================ THE VILLAGE ROLL ============================ *//* ============================ THE VILLAGE ROLL ============================ */
/* who is actually in this village, by rank, with the names the world already knows
   slotted in at the top where they belong. */
export const VILLAGE_SHAPE = [
  { r: "Kage", n: 1 }, { r: "Jonin Commander", n: 1 }, { r: "Jonin", n: 50 },
  { r: "Special Jonin", n: 40 }, { r: "Chunin", n: 220 }, { r: "Genin", n: 180 }, { r: "Academy Student", n: 240 },
];

/* no village actually runs a round headcount — "50 jonin" was never a real cap, just
   the number the roll happened to show. give each village its own stable size instead,
   so the roster reads like an actual village rather than a fixed quota. */
export function vRollTarget(vid, base) {
  let h = 0;
  for (let i = 0; i < vid.length; i++) h = (h * 31 + vid.charCodeAt(i)) >>> 0;
  const spread = Math.round(base * 0.4);
  return spread ? Math.max(1, base + (h % (spread * 2 + 1)) - spread) : base;
}

/* a foreign village's rank and file, generated on the fly for display only. it never
   touches character state (no c.usedNames bookkeeping, nothing to commit) — this is
   just flavor for a village you don't live in, so it doesn't need the uniqueness
   guarantees the real roll gives your own village. cached per (village, year) so the
   names and ages don't reshuffle on every re-render while you're looking at them. */
export const _lightRollCache = {};

export function lightRosterFor(vid, year) {
  const key = vid + ":" + year;
  if (_lightRollCache[key]) return _lightRollCache[key];
  const shape = [["Academy Student", 10], ["Genin", 9], ["Chunin", 10], ["Special Jonin", 6], ["Jonin", 7]];
  const out = [];
  shape.forEach(([r, n]) => {
    const idx = Math.max(0, ROLL_RANKS.indexOf(r));
    const base = [8, 14, 20, 26, 30, 40][idx] || 14;
    for (let i = 0; i < n; i++) {
      out.push({ name: randName(roll(50) ? "m" : "f"), rank: r, age: base + rr(0, 9), pw: [10, 26, 42, 52, 60, 70][idx] + rr(-5, 6) });
    }
  });
  _lightRollCache[key] = out;
  return out;
}

export function villageRoll(c, vid) {
  const v = VILLAGES.find((x) => x.id === vid);
  if (!v) return null;
  const me = playerNamedId(c);
  /* you appear once, at the rank you actually hold — not twice, and not as an NPC of yourself */
  const seated = c.kages && c.kages[vid] ? c.kages[vid].named : null;
  /* nobody stands on the roll who is believed to be dead, hides, or fights against the village */
  const named = livingRoster(c).filter((id) => namedVillage(id) === vid && id !== me && id !== seated && !hasDefected(c, id) && !/Re$/.test(id) && knownNow(c, id) && !(orgNow(c) && orgNow(c).ids.includes(id)));
  const kage = c.kages && c.kages[vid] ? c.kages[vid] : null;
  const mine = c.village === vid;
  const foreignRoster = (!mine && villageExists(c, vid) && !eraOf(c).hideVillages) ? lightRosterFor(vid, c.year) : null;
  const around = new Set(mine ? (ask("onRoll", c) || []).map((p2) => p2.name) : []);
  const rows = VILLAGE_SHAPE.map((slot) => {
    let people = [];
    if (slot.r === "Kage") {
      people = kage ? [{ name: kage.name, note: kage.title, pw: kage.named && NAMED[kage.named] ? lvlOf(c, kage.named) : (kage.name === c.name ? power(c) : 88), you: mine && kage.name === c.name, age: kage.name === c.name ? c.age : namedAge(c, kage.named) }] : [];
    } else if (slot.r === "Jonin") {
      people = named.filter((id) => lvlOf(c, id) >= 74).map((id) => ({ name: NAMED[id].name, note: namedTitle(c, id), pw: lvlOf(c, id), named: id, age: namedAge(c, id) }));
      if (mine && rankLabel(c, c.rank) === "Jonin") people.push({ name: c.name, note: c.canonId && NAMED[me] ? NAMED[me].title : "you", pw: power(c), you: true });
    } else if (slot.r === "Special Jonin") {
      people = named.filter((id) => lvlOf(c, id) >= 60 && lvlOf(c, id) < 74).map((id) => ({ name: NAMED[id].name, note: namedTitle(c, id), pw: lvlOf(c, id), named: id, age: namedAge(c, id) }));
    }
    /* the actual roll: named people with ages who came up through the ranks */
    if (mine && c.roll && c.roll[vid]) {
      const locals = c.roll[vid].filter((p2) => p2.rank === slot.r && !around.has(p2.name))
        .map((p2) => ({ name: p2.name, note: "", pw: p2.pw, age: p2.age }));
      /* the ones who served beside you, at the rank they have made and as strong as they really are */
      const mates = (c.team || []).concat(c.gone || []).filter((p2) => p2 && p2.alive !== false && !p2.rogue && !p2.shop && !/cell/.test(p2.left || "") && p2.mind && !locals.some((q) => q.name === p2.name) && rankLabel(c, ask("rankOfMate", p2)) === slot.r).map((p2) => ({ name: p2.name, note: (c.team || []).includes(p2) && !(c.cell && c.cell.over) ? "your squad" : "served beside you", pw: ask("strengthOf", c, p2), age: c.age, mate: true, known: true }));
      /* everybody else whom you know: family, neighbors, people of your year, those whom you teach or have taught (systems/cast.js) */
      const has = (n) => mates.concat(locals).some((q) => q.name === n), known = (ask("onRoll", c) || []).filter((p2) => p2.rank === slot.r && !has(p2.name)).map((p2) => ({ name: p2.name, note: p2.note, pw: p2.pw, age: p2.age, mate: true, known: true }));
      people = people.concat(mates, known, locals);
    } else if (foreignRoster) {
      const locals = foreignRoster.filter((p2) => p2.rank === slot.r)
        .map((p2) => ({ name: p2.name, note: "", pw: p2.pw, age: p2.age }));
      people = people.concat(locals);
    }
    if (mine && rankLabel(c, c.rank) === slot.r) {
      people.push({ name: c.name, note: c.canonId && NAMED[me] ? NAMED[me].title : "you", pw: power(c), you: true, age: c.age });
    }
    const seen2 = [];
    const uniq = people.filter((p2) => { const k = p2.name + (p2.you ? "-you" : ""); if (seen2.includes(k)) return false; seen2.push(k); return true; });
    return { rank: slot.r, count: Math.max(vRollTarget(vid, slot.n), uniq.length), people: uniq.sort((a, b) => (b.pw || 0) - (a.pw || 0)).filter((p2, i) => i < 10 || p2.mate) };
  });
  const everyone = rows.flatMap((r) => r.people);
  const strongest = everyone.sort((a, b) => (b.pw || 0) - (a.pw || 0))[0] || null;
  const total = VILLAGE_SHAPE.reduce((a, x) => a + x.n, 0);
  return { v, rows, strongest, total, kage };
}
