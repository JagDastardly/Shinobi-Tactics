/* What people call the years they live in. Something that everybody notices gives these years a name when it has gone on for two years, and the name ends
   when it has been over for three. Every name comes with its reason, made of what has happened. Years without a name are called what the calendar calls them.
      c.ages = [{ k, n, from, to, why, by }]     k: which rule. to: null as long as it goes on. by: whoever caused it, if somebody did */
import { newsItem } from "../data/shinobi.js";
import { chron } from "./chronicle.js";
import { eraAtYear, eraSpan } from "./kagelines.js";
import { joinList, liveFoes } from "../war/greatwars.js";
import { vName2 } from "./incidents.js";
import { landOf } from "./lands.js";
import { lineNames12 } from "./minds.js";
import { philName, yearsOf } from "./legacy.js";
import { COMMAND_DOCTRINES, commandDoctrine } from "../war/warroom.js";

const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], num = (n) => NUM[n] || String(n), Num = (n) => { const t = num(n); return t.charAt(0).toUpperCase() + t.slice(1); };
const since = (c, l, k, n) => (l || []).filter((x) => c.year - x[k] <= n && x[k] <= c.year);
/* how long there has been no war, counted from the first year that this life or its family has seen */
export const quietFor = (c) => ((c.warLog || "").match(/0+$/) || [""])[0].length;
const A_DISASTER = { famine: "a famine", crop: "a failed harvest", plague: "a plague", quake: "an earthquake", flood: "a flood", eruption: "an eruption", fire: "a great fire", beast: "the attack of a giant animal", chakra: "three nights with a green sky" };
const the = (n) => String(n).replace(/^The /, "the ");
/* for how many years you have been the leader of your village */
const ruled = (c) => { const cur = ((c.line || {})[c.village] || {}).current || {}; return cur.player ? c.year - cur.from : 0; };

/* the first one that fits gives the name */
const RULES = {
  war(c, W) {
    const theirs = (W.wars || []).filter((w) => w.years > 0).map((w) => [vName2(w.a), vName2(w.b)]), mine = c.war ? liveFoes(c.war).map((f) => [vName2(c.village), f.name]) : [], l = mine.concat(theirs); if (new Set(l.flat()).size < 4) return null;
    const n = theirs.length + (mine.length ? 1 : 0), often = (v) => l.filter((p) => p.includes(v)).length, by = {}; l.forEach(([a, b]) => { const [x, y] = often(b) > often(a) ? [b, a] : [a, b]; (by[x] = by[x] || []).push(y); });
    const say = Object.entries(by).map(([a, k], i) => a + (i ? " with " : " was at war with ") + joinList(k));
    return { n: n > 1 ? "The Years of the " + Num(n) + " Wars" : "The Years of " + (c.war.name ? the(c.war.name) : "War"), why: say.join(", and ") + (n > 1 ? ", all in the same years." : ".") };
  },
  land(c, W) {
    const l = since(c, W.disasters, "y", 12); if (l.length < 5) return null; const food = l.filter((d) => ["famine", "crop"].includes(d.id)).length >= 2;
    return { n: food ? "The Hungry Years" : "The Years of Disasters", why: Num(l.length) + " disasters within twelve years. The last ones were " + joinList(l.slice(-2).map((d) => (A_DISASTER[d.id] || "a disaster") + " in the " + landOf(d.vid) + " in " + d.y)) + "." };
  },
  org(c) {
    const o = (c.orgs || []).filter((q) => !q.gone && q.str >= 80 && q.members >= 500).sort((a, b) => b.str - a.str)[0]; if (!o) return null;
    return { n: "The Age of " + the(o.n), why: o.n + " had " + o.members + " members by then, and more power than most of the villages." };
  },
  treaty(c, W) {
    const l = since(c, (c.iron || {}).treaties, "year", 20).filter((t) => !t.broken); if (l.length < 3 || c.war || (W.wars || []).some((w) => w.years > 0)) return null; const mine = l.filter((t) => lineNames12(c).includes(t.by));
    return { n: "The Age of the Iron Accord", why: Num(l.length) + " treaties were signed at Tetsu within twenty years, and nobody was at war.", by: mine.length ? mine[mine.length - 1].by : null };
  },
  civil(c) {
    const l = since(c, (c.ag || {}).civil, "y", 15); if (l.length < 2) return null;
    return { n: "The Years of the Civil Wars", why: Num(l.length) + " civil wars within fifteen years: " + joinList(l.map((x) => the(x.n) + " in " + vName2(x.vid) + " in " + x.y)) + "." };
  },
  reform(c) {
    const l = since(c, (c.ag || {}).reforms, "y", 15).filter((r) => r.vid === c.village && lineNames12(c).includes(r.by)); if (l.length < 3) return null;
    return { n: "The Age of Reform", why: vName2(c.village) + " changed " + num(l.length) + " of its institutions within fifteen years, and the orders came from one family.", by: l[l.length - 1].by };
  },
  command(c) {
    const C = c.command; if (!C || (C.wars || 0) < 2 || c.rogue || !(c.warLog || "").slice(-10).includes("1")) return null; const d = commandDoctrine(C); if (!d) return null;
    return { n: "The Age of " + the(d.n), why: c.name + " led the army of " + vName2(c.village) + " in " + num(C.wars) + " wars, and each time " + d.d + ".", by: c.name };
  },
  peace(c) {
    const n = quietFor(c); if (n < 20) return null; const signed = ((c.iron || {}).treaties || []).filter((t) => lineNames12(c).includes(t.by)), led = c.rank >= 6 && !c.rogue && ruled(c) >= 8;
    return led || signed.length ? { n: "The Long Peace", why: "There was no war for " + n + " years. " + (led ? c.name + " has led " + vName2(c.village) + " without starting one." : "Treaties that " + signed[signed.length - 1].by + " signed are one of the reasons."), by: led ? c.name : signed[signed.length - 1].by } : { n: "The Quiet Years", why: "There was no war for " + n + " years." };
  },
  way(c) {
    if (c.rank < 6 || c.rogue || c.age < 40 || !((c.ag || {}).reforms || []).some((r) => r.by === c.name)) return null; const w = philName(c), n = ruled(c); if (w.n === "No philosophy" || n < 5) return null;
    return { n: "The Years of " + yearsOf(w), why: c.name + " had led " + vName2(c.village) + " for " + num(n) + " years by then, and everybody knew what to expect. " + (w.o || ""), by: c.name };
  },
  crisis(c) {
    const l = since(c, c.chains, "y", 15).filter((x) => !x.fizzled); if (l.length < 5) return null;
    return { n: "The Years of Crisis", why: Num(l.length) + " crises within fifteen years. The last ones were " + joinList(l.slice(-2).map((x) => the(x.name))) + "." };
  },
  asked(c, W) {
    const l = since(c, (W.movements || []).filter((m) => m.outcome === "won"), "done", 15); if (l.length < 3) return null;
    return { n: "The Years of the Petitions", why: Num(l.length) + " groups got what they had asked for within fifteen years: " + joinList(l.map((m) => the(m.n) + " in " + vName2(m.vid))) + "." };
  },
};
/* the rule that fits this year, with the name and the reason */
export function ageNow(c) {
  const W = c.world || {}; if (c.war && c.war.great) return null; /* the great wars have names of their own */
  for (const k of Object.keys(RULES)) { let r = null; try { r = RULES[k](c, W); } catch (e) { r = null; } if (r) return { k, ...r }; }
  return null;
}

/* Lives from before Update 23 have names without a rule, and some of them with a reason that was never true. They keep the name and get a reason that is */
const OLD = [[/-Way War/, "war", "Four or more villages were at war at the same time."], [/Ashen|Hungry/, "land", "There were five disasters or more within twelve years."], [/Fractured Peace/, "crisis", "There was one crisis after the other for fifteen years."], [/Years of Fracture/, "civil", "There were two civil wars within fifteen years."],
  [/Iron Accord/, "treaty", "Three treaties or more were signed at Tetsu, and nobody was at war."], [/Reform/, "reform", "The village changed three of its institutions within fifteen years."], [/Long Peace/, "peace", "There was no war for twenty years."], [/Long Quiet/, "peace", "There was no war for twenty years."], [/Petitions/, "asked", "Several groups got what they had asked for within a few years."]];
export function mendAges(c) {
  const LED = Object.values(COMMAND_DOCTRINES).map((d) => the(d[0]));
  (c.ages || []).forEach((a) => { if (a.k) return; const r = OLD.find(([re]) => re.test(a.n)); a.k = r ? r[1] : LED.some((n) => a.n.endsWith(n)) ? "command" : /^The Years of /.test(a.n) ? "way" : "org"; if (r) { a.why = r[2]; if (!["treaty", "reform", "peace"].includes(r[1])) a.by = null; } else if (a.k === "org") { a.why = "One group was stronger than most of the villages."; a.by = null; } });
  if (c.agePend && !c.agePend.k) c.agePend = null;
}

export function ageNameTick(c, L) {
  const W = c.world || {}; if (!W.lands) return;
  c.warLog = ((c.warLog || "") + ((W.wars || []).some((w) => w.years > 0) || c.war ? "1" : "0")).slice(-400);
  c.ages = c.ages || []; mendAges(c);
  const now = ageNow(c), cur = c.ages[c.ages.length - 1], open = cur && !cur.to ? cur : null;
  if (open && now && now.k === open.k) { delete open.off; c.agePend = null; return; }
  if (open) { open.off = open.off || c.year; if (c.year - open.off >= 3) { open.to = open.off; delete open.off; } }
  if (!now) { c.agePend = null; return; }
  if (!c.agePend || c.agePend.k !== now.k) { c.agePend = { k: now.k, since: c.year }; return; }
  if (c.year - c.agePend.since < 2) return;
  if (cur && !cur.to) { cur.to = cur.off || c.year; delete cur.off; }
  c.ages.push({ ...now, from: c.agePend.since, to: null }); c.agePend = null;
  chron(c, { cat: "legend", big: true, line: now.by || null, txt: "People have begun to call these years “" + now.n + ".” " + now.why });
  newsItem(c, "People have a name for these years now: “" + now.n + ".” " + now.why, "HISTORY");
}

export const currentAgeName = (c) => { const a = (c.ages || [])[(c.ages || []).length - 1]; return a && !a.to ? a.n : null; };
/* what these years are called: by the people who live in them, or by the calendar */
export const calledNow = (c) => currentAgeName(c) || (c.war && c.war.great && c.war.name) || (eraSpan(eraAtYear(c.year)) || {}).n || "";
