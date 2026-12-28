/* A second chance. Somebody who has left the village and sits in prison now does not have to stay what they are. It takes time, and every step can go wrong:
     visit        once a year for everybody there. You listen, say what they have done, tell them who misses them, or tell them about yourself. How much it does depends on who they are
     regret       from 0 to 100, kept in c.cells[name].r. In words: STATE
     speak        from READY on you can speak for them. Whoever leads the village decides, and if that is you, the council has to agree
     on your word for three years you answer for them (c.vouch). Whoever does not mean it runs away again, and people remember who let them out
   prisoners(c)   everybody who is in prison and whom you know or have brought there: people of your life (p.st is "held"), people from the story and from the book (c.vault)
   Nobody else looks after these things: a person who is let go is really free, stands on the roll of the village again, and is not in the Bingo Book any more. */
import { P, cl, money, roll, rr } from "../core/helpers.js";
import { clanPerson, folkOf, inClan } from "../core/clanfolk.js";
import { note } from "../core/facts.js";
import { pastsOf } from "../core/known.js";
import { leanOf } from "../core/lean.js";
import { moved } from "../core/mind.js";
import { hasTime, spendTime } from "../core/time.js";
import { firstName } from "../core/text.js";
import { linksOf, tie, web, webPerson } from "../core/web.js";
import { TEMPERS } from "../data/gifts.js";
import { TRADES } from "../data/trades.js";
import { isWoman } from "../data/looks.js";
import { NAMED, NAMED_ID_BY_NAME, newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { lvlOf, namedAge } from "../world/calendar.js";
import { vName2 } from "../world/incidents.js";
import { namedVillage } from "../world/named.js";
import { remember } from "../world/memory.js";
import { VAULT_SEED } from "../law/vault.js";
import { bond } from "./arcs.js";
import { turnHeart } from "./heart.js";
import { everyPeer, jot, living, matesOf } from "./peers.js";
import { ask, onYear } from "./registry.js";
import { nowOf } from "./roots.js";
import { scenes, tryOdds } from "./scenes.js";

export const READY = 60, YEARS = 3, GIFT = 5000;
const F = (n) => firstName(n || ""), up = (t) => t.charAt(0).toUpperCase() + t.slice(1), hash = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7);
const W = (g) => (g === "f" ? { he: "she", him: "her", his: "her", himself: "herself" } : { he: "he", him: "him", his: "his", himself: "himself" });
/* who the people from the story are when nobody is looking. Everybody else has a temperament of their own already */
const KNOWN = { itachi: "patient", kisame: "loyal", zabuza: "blunt", haku: "gentle", orochimaru: "curious", sasori: "suspicious", deidara: "reckless", kakuzu: "greedy", hidan: "reckless", konan: "loyal", pain: "patient", obito: "jealous", kabuto: "suspicious", sasuke: "jealous", kimimaro: "loyal" };
/* how far somebody is, in words. The first number is where it begins */
export const STATE = [[0, "Regrets nothing", "{He} does not regret anything."], [16, "Listens", "{He} listens to you, but does not think that {he} was wrong."], [36, "Has doubts", "{He} has begun to think about what {he} has done."], [60, "Is sorry", "{He} is sorry for what {he} has done."], [84, "Has changed", "{He} is not the same person anymore."]];
export const stateOf = (r) => STATE.filter((s) => r >= s[0]).pop();
const say = (t, g) => { const w = W(g); return t.replace(/\{(he|him|his|himself|He|His|Him)\}/g, (m, k) => (k[0] === "H" ? up(w[k.toLowerCase()]) : w[k])); };

/* ---------- who is there ---------- */
const lists = (c) => everyPeer(c).concat(c.strays || [], c.foes || [], c.gone || [], c.team || [], folkOf(c), Object.values((c.web || {}).p || {}), c.spouse || [], c.sibling || [], c.sibs || [], c.kids || []);
const reasonOf = (c, p) => { const x = (p.log || []).filter((q) => ["rogue", "held", "court"].includes(q.k)).map((q) => q.t)[0]; return x || p.why || p.did || ""; };
export function prisoners(c) {
  const out = [], had = new Set(), put = (q) => { if (!q.n || q.n === c.name || had.has(q.n)) return; had.add(q.n); const cell = (c.cells || {})[q.n]; out.push({ ...q, r: cell ? cell.r : first(c, q), seen: cell ? cell.v || 0 : 0, last: cell ? cell.y : null, asked: cell ? cell.a : null }); };
  lists(c).forEach((p) => { if (p && p.st === "held" && living(p)) put({ n: p.name, p, id: p.id || null, g: p.g || p.gender || (isWoman(p.name) ? "f" : "m"), age: typeof p.b === "number" ? c.year - p.b : p.age || null, vid: p.vid || p.fromVid || c.village, lvl: p.id ? lvlOf(c, p.id) : p.lvl || p.pw || 40, since: p.heldY || c.year, why: reasonOf(c, p), temper: (p.id && KNOWN[p.id]) || (p.mind || {}).temper || p.adult || p.temper || "patient" }); });
  ((c.vault || {}).inmates || []).forEach((x) => { if (x.status !== "held" || VAULT_SEED.some((q) => q.name === x.name) || x.since < c.birthYear) return; const id = x.named || NAMED_ID_BY_NAME[x.name] || null, N = id && NAMED[id]; put({ n: x.name, x, id, g: N && /f|m/.test(N.g || "") ? N.g : isWoman(x.name) ? "f" : "m", age: id ? namedAge(c, id) : x.age, vid: x.from || (id ? namedVillage(id) : null), lvl: id ? lvlOf(c, id) : x.pw || 60, since: x.since, why: x.crime || "", iron: 1, temper: id ? KNOWN[id] || TEMPERS[hash(x.name) % TEMPERS.length] : TEMPERS[hash(x.name) % TEMPERS.length] }); });
  return out;
}
export const prisoner = (c, n) => prisoners(c).find((q) => q.n === n) || null;
const lean = (q) => leanOf({ temper: q.temper });
/* where somebody begins: who they are, and what has made them go */
function first(c, q) { const l = lean(q), p = q.p || {}; return Math.round(cl(14 + (l.kind || 0) * 5 + (l.trust || 0) * 3 + (p.side === "good" ? 46 : p.side === "evil" ? -12 : 0) + (["gentle", "close"].includes(p.turn) ? 10 : p.turn === "bitter" ? -6 : 0) + Math.min(10, (c.year - q.since) * 1.5) + ((hash(q.n) % 11) - 5), 0, 70)); }
const cellOf = (c, q) => { const S = c.cells || (c.cells = {}); return S[q.n] || (S[q.n] = { r: q.r === undefined ? first(c, q) : q.r, v: 0, y: null, told: [] }); };
/* somebody at home who still asks about them, and whom you have not talked about yet */
const FOND = { friend: "a friend", wed: "married", love: "in love", family: "family", squad: "in the same squad" };
export function misses(c, q) {
  const told = ((c.cells || {})[q.n] || {}).told || [], l = linksOf(c, q.n).filter((t) => FOND[t.k] && t.o !== c.name).map((t) => t.o).concat(q.p ? matesOf(c, q.p).map((m) => m.name) : [], (q.p && q.p.par) || [], q.p && q.p.wed ? [q.p.wed] : []);
  return l.filter((n, i) => l.indexOf(n) === i && !told.includes(n)).find((n) => { const s = nowOf(c, n), p = webPerson(c, n) || everyPeer(c).find((z) => z.name === n) || clanPerson(c, n); return p && !s.dead && !["rogue", "held", "lost"].includes(s.st); }) || null;
}

/* whoever has just gone there sees it now, and whatever else is waiting comes afterward */
const now = (c, k, data) => { c.scenes = [{ k, y: c.year, ...data }].concat((c.scenes || []).filter((x) => x.k !== k).slice(0, 1)); return true; };
/* ---------- a visit ---------- */
export const visitBlock = (c, q) => (c.rogue || c.akatsuki ? "You are wanted yourself, and would not come out again" : (c.age || 0) < 10 ? "Nobody lets a child in" : q.last === c.year ? "You were there this year" : !hasTime(c, "people") ? "No time for people left this year" : null);
export function visitCell(c, n) { const q = prisoner(c, n); if (!q || visitBlock(c, q)) return false; spendTime(c, "people"); const s = cellOf(c, q); s.y = c.year; s.v += 1; return now(c, "cell:visit", { name: n, g: q.g }); }
const LIKE = { truth: ["blunt", "stubborn", "patient", "loyal", "curious"], listen: ["suspicious", "jealous", "reckless", "gentle", "charming", "greedy"], home: ["loyal", "gentle", "merciful", "jealous", "charming"], self: ["suspicious", "stubborn", "blunt", "patient", "curious"] };
function push(c, s, way, n) { const q = prisoner(c, s.name), S = q && cellOf(c, q); if (!S) return { q: null, good: false }; const late = S.r >= READY, good = LIKE[way] && !late ? LIKE[way].includes(q.temper) || roll(38) : true; S.r = cl(S.r + (late && way !== "threat" ? rr(4, 9) : good ? n + rr(0, 5) : way === "truth" ? -rr(1, 4) : rr(1, 3))); return { q, S, good, late }; }
/* what a visit has come to: said last, and always */
const after = (q, S, g) => " " + say(stateOf(S.r)[2], g) + (S.r >= READY ? say(" If you speak for {him}, {he} may be let out.", g) : "");
const line = (l, i, v, g) => say(l[(hash(v.n) + i) % l.length].replace(/\{F\}/g, F(v.n)).replace(/\{X\}/g, F(v.x || "")).replace(/\{P\}/g, v.p || ""), g);
const HEARD = ["{F} talked for an hour about the night {he} left, and about the people {he} has not seen since then. Nobody had asked {him} about it before.", "{F} told you how it had begun, and stopped in the middle, because {he} had noticed what it sounded like.", "{F} said that nobody had listened to {him} at the time. You did, and {he} told you everything."], MUTE = ["{F} did not say a word for the whole hour. You stayed all the same.", "{F} talked about the food and the weather, and about nothing else."];
const TRUE = ["You told {F} who had been hurt, and what it has cost them. {He} did not contradict you, and asked you for the names.", "You read the report to {F} from the beginning to the end. {He} had never heard what happened after {he} had gone, and was very quiet."], DEAF = ["You told {F} what {he} has done. {He} said that you know nothing about it, and turned to the wall.", "You told {F} what {he} has done. {He} laughed, and said that others have done worse and are generals now."];
const HOME = ["You told {F} that {X} still asks about {him}. {He} wanted to know everything: how {X} is, and whether {X} is angry.", "You told {F} about {X}, and brought greetings. {He} asked you to say them twice."], COLD = ["You told {F} about {X}. {He} said that {X} should forget {him}."];
const SELF = ["You told {F} about something that you still think about. {P} {He} had not expected that, and talks to you more openly now."], DUMB = ["You told {F} something about yourself. {P} {He} said that this is not the same, and that you are not the one who is in prison."];
/* once somebody is sorry, the talks are of another kind */
const LATE = { listen: ["{F} told you what {he} would do on the first day outside: visit the people {he} has hurt, and then sleep until noon.", "{F} asked how the people {he} has hurt are doing. You told {him}, and {he} wrote it down."], truth: ["You began to say what {F} has done, and {he} went on before you could finish. {He} knows every name.", "This time {F} told you about it {himself}, and left nothing out."] };
const MANNER = [["{He} does not look up when you come in.", "{He} says that you are wasting your time."], ["{He} asks what you want.", "{He} wants to know who has sent you."], ["{He} has been waiting for you, and does not hide it.", "{He} has kept a chair free for you."], ["{He} has written a letter to the people {he} has hurt, and asks you to read it.", "{He} helps in the kitchen of the prison now, and nobody had told {him} to.", "{He} looks tired, and says that {he} thinks about it every night."], ["{He} gets up when you come in. The guards say that {he} helps the others to write their letters.", "The guards know you by now, and say that {he} is never any trouble."]];
const manner = (q) => { const l = MANNER[STATE.indexOf(stateOf(q.r))]; return l[(q.seen + hash(q.n)) % l.length]; }, TIMES = ["", "", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
const whyLine = (q) => { const t = String(q.why || "").replace(/[.]$/, ""); return !t ? "" : /^(left|was|killed|took|attacked|joined|went|fled)\b/.test(t) ? " {He} " + t.replace(/^left the village without permission/, "had left the village without permission") + "." : " It says in the file: " + t.toLowerCase() + "."; };
scenes({
  "cell:visit": {
    who: false, head: "IN PRISON", faces: (c, s) => [s.name], ok: (c, s) => !!prisoner(c, s.name), t: (c, s) => "A visit to " + s.name,
    d: (c, s) => { const q = prisoner(c, s.name); return q ? say((q.seen <= 1 ? F(q.n) + " has been in prison since " + q.since + "." + whyLine(q) + " " : (TIMES[q.seen] ? "It is your " + TIMES[q.seen] + " visit. " : "You have been here many times. ")) + manner(q) + " You have an hour.", q.g) : ""; },
    a: (c, s) => { const q = prisoner(c, s.name) || { n: s.name, temper: "patient", r: 0 }, g = s.g, X = misses(c, q), past = pastsOf(c).filter((z) => z.t).sort((a, b) => (b.w || 0) - (a.w || 0))[0], w = W(g); return [
      { t: "Let " + w.him + " talk", lean: { wait: 1, kind: 0.5 }, e: (c2, L, s2) => { const z = push(c2, s2, "listen", 9); if (!z.q) return; if (z.q.p) bond(z.q.p, z.good ? 6 : 2); P(L, line(z.late ? LATE.listen : z.good ? HEARD : MUTE, z.S.v, { n: s2.name }, g) + after(z.q, z.S, g), "n"); } },
      { t: "Say what " + w.he + " has done", lean: { trust: 0.5, bold: 0.5 }, e: (c2, L, s2) => { const z = push(c2, s2, "truth", 13); if (!z.q) return; if (z.q.p) bond(z.q.p, z.good ? 3 : -4); P(L, line(z.late ? LATE.truth : z.good ? TRUE : DEAF, z.S.v, { n: s2.name }, g) + after(z.q, z.S, g), "n"); } },
      ...(X ? [{ t: "Tell " + w.him + " that " + F(X) + " asks about " + w.him, lean: { kind: 1 }, e: (c2, L, s2) => { const z = push(c2, s2, "home", 15); if (!z.q) return; z.S.told = (z.S.told || []).concat(X); if (z.q.p) bond(z.q.p, 6); P(L, line(z.good ? HOME : COLD, z.S.v, { n: s2.name, x: X }, g) + after(z.q, z.S, g), z.good ? "g" : "n"); } }] : []),
      ...(past ? [{ t: "Tell " + w.him + " about yourself", s: past.n + ". It is something that you do not tell everybody.", lean: { trust: 1 }, e: (c2, L, s2) => { const z = push(c2, s2, "self", 12); if (!z.q) return; if (z.q.p) bond(z.q.p, z.good ? 9 : 2); P(L, line(z.good ? SELF : DUMB, z.S.v, { n: s2.name, p: String(past.t).replace(/[.]?$/, ".") }, g) + after(z.q, z.S, g), "n"); } }] : []),
      ...(X && past ? [] : [{ t: "Bring something from home", s: money(GIFT), can: (c2) => (c2.ryo || 0) >= GIFT, lean: { kind: 1, thrift: -0.5 }, e: (c2, L, s2) => { c2.ryo -= GIFT; const z = push(c2, s2, "gift", 5); if (!z.q) return; if (z.q.p) bond(z.q.p, 9); P(L, "You brought rice cakes from the shop at the gate. " + F(s2.name) + " ate one of them and kept the others, because they taste like home." + after(z.q, z.S, g), "n"); } }]),
      { t: "“You'll die in here.”", s: say("{He} will believe you.", g), lean: { kind: -1 }, e: (c2, L, s2) => { const z = push(c2, s2, "threat", 0); if (!z.q) return; z.S.r = cl(z.S.r - rr(10, 18)); if (z.q.p) bond(z.q.p, -16); moved(c2, "kind", -0.5, "You told " + s2.name + " in prison that " + W(g).he + " will die there"); P(L, F(s2.name) + " believes you, and has not said another word." + after(z.q, z.S, g), "b"); } },
    ]; },
  },
  "cell:out": {
    who: false, head: "A SECOND CHANCE", faces: (c, s) => [s.name], ok: (c, s) => !!prisoner(c, s.name), t: (c, s) => s.name + " is allowed to leave",
    d: (c, s) => say("The council has agreed, because you gave your word. " + F(s.name) + " stands at the gate of the prison with a small bundle. For the next three years people will look at you if {he} does something wrong. What should {he} do now?", s.g),
    a: (c, s) => { const g = s.g, w = W(g), q = prisoner(c, s.name) || {}, here = !q.vid || q.vid === c.village; return [
      ...(q.id && !here ? [{ t: "Go home to " + vName2(q.vid), s: "Their council has agreed to it. The two villages get on better because of this.", e: (c2, L, s2) => { free(c2, s2.name, "home"); ask("press", c2, c2.village, q.vid, -10, "you let " + s2.name + " go home"); P(L, F(s2.name) + " has gone home to " + vName2(q.vid) + ", and serves there again. The two villages get on better because of it.", "e"); } }] : [{ t: here ? "Serve the village again" : "Serve this village", s: up(w.he) + " begins as a Genin, and never works alone.", e: (c2, L, s2) => { free(c2, s2.name, "serve"); P(L, F(s2.name) + " wears the headband of " + vName2(c2.village) + (here ? " again. " : " now. ") + up(w.he) + " begins as a Genin, and everybody knows that you have given your word for " + w.him + ".", "e"); } }]),
      { t: "Learn a trade", s: up(w.he) + " will not carry a weapon anymore.", e: (c2, L, s2) => { const t = free(c2, s2.name, "trade"); P(L, F(s2.name) + " lives in " + vName2(c2.village) + " again, and is " + t + " now. Everybody knows that you have given your word for " + w.him + ".", "e"); } },
      ...(inClan(c) && (c.clanHeadIsYou || (c.myClan && !c.myClan.regent)) && !q.id && !(q.p && (everyPeer(c).includes(q.p) || webPerson(c, q.n) || clanPerson(c, q.n))) ? [{ t: "Take " + w.him + " into your clan", s: up(w.he) + " lives with the " + c.clan + ", where somebody can look after " + w.him + ".", e: (c2, L, s2) => { free(c2, s2.name, "clan"); P(L, F(s2.name) + " lives with your clan now, and carries its name. Everybody knows that you have given your word for " + w.him + ".", "e"); } }] : []),
      { t: "Go wherever " + w.he + " wants", s: "Nobody looks for " + w.him + " anymore. You will hardly hear from each other again.", lean: { trust: 1 }, e: (c2, L, s2) => { free(c2, s2.name, "go"); P(L, F(s2.name) + " thanked you, and left on the road to the south. Nobody looks for " + w.him + " anymore, and " + w.he + " does not have to come back.", "n"); } },
    ]; },
  },
});

/* ---------- speaking for somebody ---------- */
const leads = (c) => (c.rank || 0) >= 6 || !!c.founded;
export function speakOdds(c, q) { return Math.round(cl(6 + q.r * 0.55 + ((c.standing || 50) - 50) * 0.4 + (leads(c) ? 24 : (c.rank || 0) >= 4 ? 7 : 0) + Math.min(12, (c.year - q.since) * 2.5) - (q.lvl >= 84 ? 26 : q.lvl >= 70 ? 16 : 7), 3, 95)); }
export const speakBlock = (c, q) => (c.rogue || c.akatsuki ? "You are wanted yourself" : q.r < READY ? say("{He} has to regret it first", q.g) : (c.rank || 0) < 3 && !leads(c) ? "They hear Chunin and above" : q.asked === c.year ? "The council has answered this year" : !hasTime(c, "duty") ? "No time for duties left this year" : null);
export function speakFor(c, L, n) {
  const q = prisoner(c, n); if (!q || speakBlock(c, q)) return false; spendTime(c, "duty"); const S = cellOf(c, q), o = speakOdds(c, q); S.a = c.year;
  if (!tryOdds(o)) { c.standing = cl((c.standing || 50) - 2); P(L, "You spoke for " + n + " before the council, and it said no. " + (q.lvl >= 70 ? say("Too many people are still afraid of {him}.", q.g) : say("Too little time has gone by.", q.g)) + " You can ask again next year. Your standing has suffered a little.", "b"); return true; }
  return now(c, "cell:out", { name: n, g: q.g });
}
/* the door is open. how: "serve", "trade", "clan", "go" */
function free(c, n, how) {
  const q = prisoner(c, n); if (!q) return ""; const p = q.p, S = cellOf(c, q), here = !["go", "home"].includes(how), t = TRADES[hash(n) % TRADES.length]; let where = t;
  if (q.x) { q.x.status = "released"; q.x.out = c.year; } if (q.id) { c.held = (c.held || []).filter((z) => z !== q.id); c.pardon = { ...(c.pardon || {}), [q.id]: { y: c.year, how } }; }
  (c.booked || []).forEach((b) => { if (b.name === n) { b.dead = true; b.home = c.year; } }); c.bounties = (c.bounties || []).filter((b) => b.name !== n);
  const all = lists(c).filter((z) => z && z.name === n); all.forEach((z) => { z.rogue = false; z.freeY = c.year; delete z.heldY; z.st = here ? "" : "away"; if (!here) z.loc = how === "home" && q.vid ? "in " + vName2(q.vid) + " again" : "somewhere in the south"; else delete z.loc; if (how === "trade" || how === "clan") { z.rank = 0; z.trade = t; z.st = "out"; z.job = "is " + t; } else if (here && typeof z.rank === "number") z.rank = 2; if (z.rv) z.rv.over = z.rv.over || c.year; z.friend = 1; z.side = z.side === "evil" ? null : z.side; });
  /* somebody who was only a name in the book becomes a person, as soon as they live here */
  if (!q.id && here && how !== "clan" && !all.some((z) => everyPeer(c).includes(z) || (c.gone || []).includes(z) || webPerson(c, n) === z)) { const w = { name: n, g: q.g, gender: q.g, b: c.year - (q.age || 30), age: q.age || 30, vid: c.village, clan: (p || {}).clan || null, temper: q.temper, rank: how === "serve" ? 2 : 0, alive: true, lvl: q.lvl, st: "", rel: Math.max(48, (p || {}).rel || 0), ...(how === "trade" ? { job: t } : {}) }; web(c).p[n] = w; tie(c, c.name, n, "saved", "You spoke for " + F(n) + " before the council in " + c.year, { h: 0 }); c.strays = (c.strays || []).filter((z) => z.name !== n); c.foes = (c.foes || []).filter((z) => z.name !== n); }
  if (how === "clan") { [c.strays, c.foes].forEach((l) => { const i = (l || []).findIndex((z) => z.name === n); if (i >= 0) l.splice(i, 1); }); const own = F(n) + " " + c.clan; ask("clanJoin", c, { name: own, age: q.age || 30, role: "Warrior", pw: q.lvl, from: "somebody who had been in prison" }); where = own; remember(c, own, "You spoke for me when I was in prison", 12, 1); }
  if (p && p.log && p.b !== undefined) jot(c, p, "was let out of prison, because " + c.name + " had spoken for " + W(q.g).him, "free"); if (p) bond(p, 18); remember(c, n, "You spoke for me when I was in prison", 12, 1);
  if (here) c.vouch = (c.vouch || []).concat([{ n: how === "clan" ? where : n, id: q.id || null, g: q.g, y: c.year, r: S.r, how }]); note(c, "second", { who: n }); c.broughtBack = (c.broughtBack || 0) + 1; moved(c, "kind", 0.8, "You spoke for " + n + " before the council"); moved(c, "trust", 0.6, "You gave your word for " + n);
  newsItem(c, n + " has been let out of prison after " + Math.max(1, c.year - q.since) + (c.year - q.since > 1 ? " years" : " year") + ". " + c.name + " has given " + W(c.gender).his + " word for " + W(q.g).him + ".", "THE VILLAGES"); chron(c, { cat: "people", line: c.name, txt: c.name + " spoke for " + n + ", who was let out of prison." }); if (c.cells) delete c.cells[n]; return where;
}
/* let go without anybody's word: exchanged for somebody whom another village has caught (systems/caught.js) */
export function setFree(c, n) { const q = prisoner(c, n); if (!q) return false; if (q.x) { q.x.status = "released"; q.x.out = c.year; } lists(c).filter((z) => z && z.name === n).forEach((z) => { z.st = "away"; z.loc = "in " + vName2(q.vid || c.village) + " again"; z.rogue = false; z.freeY = c.year; delete z.heldY; if (z.rv) z.rv.over = z.rv.over || c.year; }); if (c.cells) delete c.cells[n]; return true; }
/* ---------- the years afterward ---------- */
const everywhere = (c, n) => lists(c).filter((z) => z && z.name === n);
onYear("on your word", (c, L) => {
  if (c.watching || c.alive === false) return;
  (c.vouch || []).slice().forEach((v) => {
    const l = everywhere(c, v.n), w = W(v.g), end = () => { c.vouch = c.vouch.filter((z) => z !== v); }; if (!v.id && (!l.length || l.some((z) => !living(z)))) { end(); return; } if (c.rogue) { end(); return; }
    if (c.year - v.y <= YEARS && roll(cl(15 - v.r * 0.15, 1, 13))) {
      end(); c.standing = cl((c.standing || 50) - 10); l.forEach((z) => { z.rogue = true; z.st = everyPeer(c).includes(z) || webPerson(c, v.n) === z ? "rogue" : ""; z.trade = undefined; z.friend = 0; if (z.log && z.b !== undefined) jot(c, z, "ran away in the night, although " + c.name + " had given " + W(c.gender).his + " word for " + w.him, "rogue"); }); if (v.id && c.pardon) delete c.pardon[v.id];
      P(L, v.n + " ran away in the night, and is wanted again. You had given your word for " + w.him + ", and your standing has suffered.", "b"); newsItem(c, v.n + ", who had been let out of prison in " + v.y + ", has run away and is wanted again.", "BINGO BOOK"); return;
    }
    if (c.year - v.y >= YEARS) { end(); c.standing = cl((c.standing || 50) + 6); l.forEach((z) => bond(z, 12)); P(L, "It has been three years since you gave your word for " + v.n + ", and " + w.he + " has kept it. People say now that you were right, and your standing has improved.", "g"); const p = l.find((z) => z.b !== undefined); if (p && (v.r >= 80 || roll(40))) turnHeart(c, L, p, "good", "mercy", W(v.g).he + " was given a second chance by " + c.name, true); }
  });
  /* whoever has served their time is let go. People from your year and your students have rules of their own in systems/peers.js */
  [c.strays, c.foes, c.gone].forEach((l) => (l || []).forEach((p) => { if (!p || p.st !== "held" || !living(p) || p.id || c.year - (p.heldY || c.year) < 4 || !roll(6)) return; const n = c.year - p.heldY; p.st = "away"; p.loc = "somewhere in the south"; p.rogue = false; p.freeY = c.year; if ((c.cells || {})[p.name]) { delete c.cells[p.name]; P(L, p.name + ", whom you had visited in prison, was released after " + n + " years and has left the country.", "n"); } }));
});
