/* Who carries what (data/accessories.js), and why.
     skillsOf(who)        the eight skills of somebody, from 0 to 100. Yours are known. Those of others follow from how strong they are, what they have learned, their family and their name
     gearFor(who, l)      what somebody carries: { carry, side, thigh, sling, bit }. l: what they look like, because whoever has always carried a sword has a better reason to have one
     geared(l, who)       the look l with it (core/outfits.js calls this for everybody who is drawn)
     openTo(c)            the ids of everything that you have learned enough for          newTo(c): what has come since the last time somebody asked
     jarOf(who)           the jar of somebody who carries sand          sandy(who): do they
     roughGear(name)      what a robber has with them
     taste(x, who)        how well a thing goes with somebody. 1: neither well nor badly
   Three things decide, in this order: can they use it (the grade of the skill), does it fit who they are (temperament and traits), and is it usual where they come from (family and village).
   So among people who are equally good at control and genjutsu, the kind ones have a medical kit, and the charming ones have bells.
   Everything is thrown with the name, so that the same person carries the same things tomorrow. They only change when somebody has learned more */
import { BY_SKILL, FREE, GEAR, NO_GEAR, REGIONAL, ROUGH, SAND_JARS, SLOT, isJar, mayUse } from "../data/accessories.js";
import { gradeIdx } from "./grades.js";
import { CLANS } from "../data/villages.js";
import { RELEASE, swordOf } from "../data/kaguya.js";

export const hash = (s) => { let h = 7; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const chance = (s) => (hash(s) % 1000) / 1000, KEYS = Object.keys(BY_SKILL);
/* what somebody is trained in, as squadmates and people of your own year have it written down (p.spec), and which skills that means */
const SPEC = { nin: { nin: 16, cha: 6 }, gen: { gen: 18, int: 6 }, tai: { tai: 16, str: 8, spd: 4 }, ken: { tai: 12, spd: 8, str: 6 }, med: { con: 20, int: 6 }, fuin: { cha: 10, con: 8, int: 8 }, sen: { int: 10, spd: 10 } };
export function skillsOf(who) {
  if (who.stats) return who.stats; const b = Math.max(0, Math.min(100, who.lvl || 0)), clan = (CLANS.find((x) => x.n === who.clan) || {}).b || {}, sp = SPEC[who.spec] || {};
  return Object.fromEntries(KEYS.map((k) => [k, Math.max(0, Math.min(100, Math.round(b * (0.62 + chance("skill:" + k + who.name) * 0.5) + (clan[k] || 0) * 1.4 + (sp[k] || 0) * (b > 12 ? 1 : 0.4))))]));
}
const says = (list, v) => { if (!list || !v) return 0; return list.includes(v + "+") ? 2 : list.includes(v) ? 1 : 0; };
export function taste(x, who) {
  const t = [who.temper].concat(who.traits || []); let w = 1; t.forEach((q) => { const y = says(x.like, q); if (y) w *= y > 1 ? 3.6 : 2.1; if (says(x.not, q)) w *= 0.22; }); const c = says(x.clan, who.clan); if (c) w *= c > 1 ? 5 : 2.6;
  const home = (who.homes || []).find((v) => (x.more || {})[v] !== undefined); if (home) w *= x.more[home]; else if (x.more) w *= 0.8; return w;
}
/* somebody from there, or somebody who left it */
const fromThere = (x, who) => !x.of || (who.homes || []).includes(x.of);
const ALL = [].concat(...Object.values(BY_SKILL), REGIONAL, FREE);
export const sandy = (who) => !!who && !!who.sand;
export const jarOf = (who) => { const l = SAND_JARS.map((x) => [x.id, taste(x, who) * (0.35 + chance("jar:" + x.id + who.name))]).sort((a, b) => b[1] - a[1]); return l[0][0]; };
/* how many things somebody has on them, and how often something large is on the back */
const MANY = [0, 0, 1, 2, 3, 3, 3], LARGE = 46;
/* under these nobody sees what is on a leg */
const LONG = ["cloak", "high", "ragged", "trench", "toggle", "quilt", "kage", "r-tails", "r-mantle", "r-mourner", "r-adept", "r-gild", "r-vesper", "r-cowl"];
export function gearFor(who, l) {
  const sk = skillsOf(who), out = {}, n = MANY[Math.min(6, who.rank || 0)] + (who.rogue && (who.lvl || 0) >= 45 ? 1 : 0), had = l ? [l.carry, l.side].filter((x) => x && x !== "none") : []; if (sandy(who)) out.carry = jarOf(who); if (!n) return out;
  /* a Kaguya needs no other blade than bone: their own, or a sword that was carved from it */ const bone = who.clan === "Kaguya" && who.kg !== undefined; if (bone && who.kg !== RELEASE) { const s = GEAR[swordOf(who.name)]; if (!out[SLOT[s.at]]) out[SLOT[s.at]] = s.id; }
  const big = hash("large:" + who.name) % 100 < LARGE, best = {};
  ALL.forEach((x) => {
    const g = gradeIdx(sk[x.s] || 0); if (x.g > g || (bone && x.arm) || (out[SLOT[x.at]] && x.at !== "back") || !fromThere(x, who) || (x.y && who.year && who.year < x.y) || (x.at === "back" && (out.carry || (!big && !had.includes(x.id)))) || (who.light && ["back", "leg"].includes(x.at)) || (x.at === "leg" && l && (LONG.includes(l.coat) || l.waist === "r-knives" || l.top === "robe" || l.legs === "long"))) return; const s = SLOT[x.at], v = (sk[x.s] || 0) / 100;
    const w = Math.pow(v, 1.5) * (1 + x.g * 0.2) * taste(x, who) * (had.includes(x.id) ? 2.4 : 1) * (x.of ? x.usual || 3 : 1) * (0.3 + chance(x.id + ":" + who.name) * 1.4); if (!best[s] || w > best[s][1]) best[s] = [x.id, w];
  });
  /* the thing that fits best is always there. The next ones are there less and less often */
  Object.entries(best).sort((a, b) => b[1][1] - a[1][1]).slice(0, n).forEach(([s, [id]], i) => { if (i < 1 || chance("also:" + s + who.name) < (i < 2 ? 0.7 : 0.45)) out[s] = id; }); return out;
}
/* You have chosen everything yourself, except that somebody with sand never goes without a jar */
export function geared(l, who) {
  if (!l || !who || (l.body && l.body !== "ninja") || l.shape) return l; if (who.mine) { const n = { ...l, ...(who.sand && who.sand !== 1 ? { sandC: who.sand } : {}) }; if (sandy(who) && !isJar(n.carry)) n.carry = jarOf(who); if (!sandy(who) && isJar(n.carry)) n.carry = "none"; return n; }
  /* children play with sticks, and whoever has never been a shinobi keeps what they have */ if (who.plain) return { ...l, ...NO_GEAR }; if (!(who.rank >= 2 || who.rogue)) return isJar(l.carry) ? { ...l, carry: "none" } : l; return { ...l, ...NO_GEAR, ...gearFor(who, l), ...(who.sand && who.sand !== 1 ? { sandC: who.sand } : {}) };
}

export const roughGear = (name) => { const x = GEAR[ROUGH[hash("rough:" + name) % ROUGH.length]]; return { ...NO_GEAR, [SLOT[x.at]]: x.id }; };

/* ---------- what you have learned enough for ---------- */
export const openTo = (c) => [].concat(...Object.values(BY_SKILL), REGIONAL).filter((x) => mayUse(c, x)).map((x) => x.id);
export const nameOf = (id) => (GEAR[id] || {}).n || "";
