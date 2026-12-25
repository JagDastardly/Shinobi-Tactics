/* What a family is made of, and what it does together. Five strengths that grow for as long as the family lasts: People,
   Wealth, Arts, Name and Blood. The family follows one order at a time, and what its people do adds to it. Family projects
   take several lives, and are paid for with time, money or legacy points.
   All of it lives on the compound, which passes to whoever is next: c.house.str { people.. }, c.house.order, c.house.proj { on, put, done } */
import { P, cl, money, roll, rr } from "../core/helpers.js";
import { spendTime } from "../core/time.js";
import { kidLook, spouseLook } from "../data/looks.js";
import { aptOf } from "../core/growth.js";
import { bornClan } from "../clans/ladder.js";
import { chron } from "../world/chronicle.js";
import { PROJECTS, STEPS, STRENGTHS, ORDERS, atHome, strLevel } from "../data/house.js";
import { spendPoints } from "./nature.js";
import { onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

export const runsIt = (c) => !!c.house && atHome(c) && (!bornClan(c) || !!c.clanHeadIsYou);
export const xpOf = (c, k) => (((c.house || {}).str) || {})[k] || 0;
export const nextAt = (n) => STEPS[n] || null; export const partOf = (c, k) => { const n = strLevel(c, k), lo = n ? STEPS[n - 1] : 0, hi = STEPS[n]; return hi ? (xpOf(c, k) - lo) / (hi - lo) : 1; };
/* n: how much. Said once, when it reaches a new level */
export function gain(c, L, k, n) { const h = c.house; if (!h || !n) return; h.str = h.str || {}; const was = strLevel(c, k); h.str[k] = Math.max(0, Math.round(((h.str[k] || 0) + n) * 10) / 10); c.gave = { ...(c.gave || {}), [k]: Math.round((((c.gave || {})[k] || 0) + n) * 10) / 10 }; const now = strLevel(c, k); if (k === "blood" && now && !h.good && !(c.myClan || {}).good) h.good = Object.keys(c.stats).sort((a, b) => aptOf(c, b) - aptOf(c, a) || c.stats[b] - c.stats[a]).slice(0, 2); if (now > was && L) { P(L, STRENGTHS[k].up[Math.min(STRENGTHS[k].up.length - 1, now - 1)] || STRENGTHS[k].n + " is level " + now + ".", "e"); if (now % 5 === 0) chron(c, { cat: "people", line: c.name, txt: "The family of " + c.name + ": " + STRENGTHS[k].n.toLowerCase() + ", level " + now }); } }
export function order(c, id) { if (!runsIt(c) || !ORDERS[id]) return false; c.house.order = c.house.order === id ? null : id; return true; }
/* ---- projects ---- */
const proj = (c) => { const h = c.house; h.proj = h.proj || { on: null, put: 0, done: {} }; return h.proj; };
export const projectOf = (c) => ((c.house || {}).proj || {}).on || null; export const projectsDone = (c) => Object.keys(((c.house || {}).proj || {}).done || {});
export function startProject(c, L, id) { const p = proj(c); if (p.on || p.done[id] || !PROJECTS[id]) return false; p.on = id; p.put = (p.kept || {})[id] || 0; p.by = ((p.keptBy || {})[id]) || {}; P(L, PROJECTS[id].start, "e"); return true; }
export const PAY = 50000;
export function workProject(c, L, how) {
  const p = c.house && c.house.proj; if (!p || !p.on) return false; const D = PROJECTS[p.on]; let n = 0; c.yr = c.yr || {};
  if (how === "hands") { if (!spendTime(c, "people")) return false; const k = c.yr.hands || 0; c.yr.hands = k + 1; n = [6, 3, 2][Math.min(2, k)]; P(L, D.work[rr(0, D.work.length - 1)], "g"); } if (how === "money") { if (c.ryo < PAY || c.yr.paidIn) return false; c.ryo -= PAY; c.yr.paidIn = 1; n = 4; P(L, money(PAY) + ", for the people who do the parts that you cannot.", "n"); }
  if (how === "points") { if (!spendPoints(1, "proj" + c.name + c.year + p.on + p.put)) return false; n = 7; P(L, "Somebody before you left enough for this.", "g"); } if (!n) return false;
  p.put += n; p.by = { ...(p.by || {}), [c.name]: ((p.by || {})[c.name] || 0) + n }; c.built = { ...(c.built || {}), [p.on]: ((c.built || {})[p.on] || 0) + n }; if (p.put >= D.need) { const id = p.on; p.done[id] = { y: c.year, by: c.name, all: Object.keys(p.by).length }; p.on = null; p.put = 0; P(L, D.end + (p.done[id].all > 1 ? " It took " + p.done[id].all + " of you, one after another." : ""), "e"); c.standing = cl((c.standing || 0) + 5); chron(c, { cat: "people", big: true, line: c.name, txt: D.n + ", finished by " + c.name + (p.done[id].all > 1 ? " after " + p.done[id].all + " lives of work" : "") }); } return true;
}
export function setAside(c, L) { const p = proj(c); if (!p.on) return; P(L, "It has a sheet over it.", "n"); p.kept = { ...(p.kept || {}), [p.on]: p.put }; p.keptBy = { ...(p.keptBy || {}), [p.on]: p.by }; p.on = null; p.put = 0; }

const snap = (c) => ({ k: (c.kids || []).length, m: c.spouse ? 1 : 0, r: c.rank || 0, w: Math.floor((c.wins || 0) / 8), o: (c.own || []).filter((x) => x.done).length, b: (c.house.log || []).length, u: (c.bt || {}).used || 0, j: Math.floor((c.jutsu || []).length / 6), t: (c.formerStudents || []).length });
onYear("the family's strength", (c, L) => {
  if (c.watching || c.alive === false || !c.house || c.age < 14) return; const now = snap(c), was = c.famAt || now; c.famAt = now; const d = (k) => Math.max(0, now[k] - was[k]);
  /* what you do counts, whoever decides the orders */
  gain(c, L, "people", d("k") * 3 + d("m") * 3 + d("t") * 2); gain(c, L, "name", d("r") * 3 + d("w")); gain(c, L, "arts", d("o") * 8 + d("j")); gain(c, L, "blood", d("u")); gain(c, L, "wealth", d("b") * 2 + (c.ryo > 500000 ? 1 : 0));
  const inc = strLevel(c, "wealth") * 5000 + (projectsDone(c).includes("orchard") ? 20000 : 0); if (inc && atHome(c)) c.ryo += inc; const nm = strLevel(c, "name"); if (nm && (c.standing || 0) < 40 + nm * 3) c.standing = cl((c.standing || 0) + 1);
  if (!runsIt(c)) return; const O = ORDERS[c.house.order]; if (!O) return; if (O.cost && c.ryo < O.cost) { P(L, "There was no money for it this year: " + O.n.toLowerCase() + ".", "n"); return; } if (O.cost) c.ryo -= O.cost; const boost = c.rank >= 5 ? 1.25 : 1; Object.entries(O.gives).forEach(([k, n]) => gain(c, L, k, n * boost));
  if (roll(16)) queueScene(c, "fam:" + O.main, {});
});
onHeir("the family's strength", (old, nc) => { if (!nc.house) return; const h = old.house || {}; nc.house.str = { ...(h.str || {}) }; nc.house.order = h.order || null; if (h.proj) nc.house.proj = JSON.parse(JSON.stringify(h.proj)); delete nc.gave; delete nc.built; delete nc.famAt; const n = strLevel(nc, "name"); if (n || projectsDone(nc).includes("bridge")) nc.standing = cl((nc.standing || 0) + n + (projectsDone(nc).includes("bridge") ? 6 : 0)); });
const o2 = (t, s, f, can) => ({ t, s, can, e: f });
scenes({
  "fam:people": { who: false, head: "AT THE GATE", t: "Somebody else's children", d: () => "Two of them, with one coat. The older one says that they can both work, and that the small one does not eat much. The small one says that this is not true.",
    a: [o2("Let them in", "¥20,000. The clan's People rating goes up.", (c, L) => { c.ryo -= 20000; gain(c, L, "people", 8); P(L, "The small one ate four bowls, and looked at the older one the whole time.", "e"); }, (c) => c.ryo >= 20000), o2("Find them somewhere in the village", "Name goes up a little.", (c, L) => { gain(c, L, "name", 4); P(L, "The baker took them. You go past most mornings now, and there is usually something in a bag for you.", "g"); }), o2("Send them on", null, (c, L) => P(L, "They went. The older one thanked you.", "n"))] },
  "fam:wealth": { who: false, head: "IN THE OFFICE", t: "A man who wants to buy in", d: () => "He has excellent shoes. He would like a third of the business, and he would like to change the name of it. He says the name is holding you back.",
    a: [o2("Sell him a third", "¥150,000 now. Wealth goes down.", (c, L) => { c.ryo += 150000; gain(c, L, "wealth", -10); P(L, "It has his name on it now, in quite small letters. They get bigger every year.", "n"); }), o2("Say no", "Wealth goes up.", (c, L) => { gain(c, L, "wealth", 6); P(L, "He opened a shop across the road. It lasted until the rains.", "g"); }), o2("Ask what is wrong with the name", "Name goes up.", (c, L) => { gain(c, L, "name", 5); P(L, "He could not say. He has been telling people about it since, as a funny story, and it is good for business.", "g"); })] },
  "fam:arts": { who: false, head: "IN THE LIBRARY", t: "A page in the wrong handwriting", d: () => "Somebody has corrected your grandmother. It is in the margin of the third scroll, in pencil, and it is right. Nobody will admit to it. One of the younger ones has pencil on their hand.",
    a: [o2("Ask them to correct the rest", "Arts goes up.", (c, L) => { gain(c, L, "arts", 8); P(L, "They worked until it got light. There are a hundred and six corrections, and one drawing of a dog.", "e"); }), o2("Rub it out, and tell them why", "Name goes up a little.", (c, L) => { gain(c, L, "name", 3); P(L, "“She was wrong,” they said. “She was,” you said. “She did it in ink.”", "n"); }), o2("Write “thank you” under it", "People goes up a little, and so does Arts.", (c, L) => { gain(c, L, "arts", 4); gain(c, L, "people", 3); P(L, "There was another one the next week.", "g"); })] },
  "fam:name": { who: false, head: "AT THE TABLE", t: "They have put you next to the door", d: () => "It is the clan heads' supper, and there is a plan of the table on the wall. Your family is at the end, beside the coats. Last year you were beside the coats as well.",
    a: [o2("Sit there, and be very good company", "Name goes up.", (c, L) => { gain(c, L, "name", 7); P(L, "By ten o'clock everybody had come to look for their coat, and stayed.", "e"); }), o2("Go home", null, (c, L) => { gain(c, L, "name", -2); P(L, "Somebody sent the food round afterwards. It was still warm.", "n"); }), o2("Hang up your own coat, on the Kage's chair", "Name goes up a lot, or down. Even odds.", (c, L) => { const w = roll(50); gain(c, L, "name", w ? 13 : -8); P(L, w ? "The Kage looked at it, and moved over." : "Somebody moved it. You were asked, politely, whether you were feeling well.", w ? "e" : "b"); })] },
  "fam:blood": { who: false, head: "AT THE SHRINE", t: "A strip of wood with no name on it", d: () => "It is at the back, behind the others. It is very old, and it has been dusted. There is a space in the family tree of about the same age. Everybody has always said that it was a mistake in the copying.",
    a: [o2("Find out who it was", "Blood goes up. You learn something about the family.", (c, L) => { gain(c, L, "blood", 8); P(L, "Her name was Ito. She was better than any of them, and she left. You wrote it on the strip yourself.", "e"); }), o2("Leave it as it is, and keep dusting it", "People goes up a little.", (c, L) => { gain(c, L, "people", 3); P(L, "You asked who had been dusting it. Four different people went red.", "n"); }), o2("Say it out loud at supper", "Blood goes up a little, and so does Name.", (c, L) => { gain(c, L, "blood", 4); gain(c, L, "name", 4); P(L, "It went quiet. Then the oldest person at the table told the whole story, with voices.", "g"); })] },
});
provide("familyGain", gain);
/* whoever wears the hat has their likeness taken, for the mountain: ui/mountain.js. It is still there when they are not */
onYear("a likeness for the mountain", (c, L) => {
  const s = c.line && c.line[c.village] && c.line[c.village].current; if (!s || !s.name || c.canonId) return; const stone = c.village === "konoha" && !c.rogue && !s.caretaker, year = c.year - (s.from === undefined ? c.year : s.from);
  if (s.player && s.name === c.name) { if (c.look) s.look = c.look; if (stone && !s.carved && year >= 1) { s.carved = c.year; s.kin = 1; P(L, "The scaffolding came down this week. Your face is on the mountain, next to the others.", "e"); } return; }
  /* somebody of yours */
  if (s.carved) return; const kid = (c.kids || []).find((k) => k.name === s.name), near = kid || [c.spouse, c.sibling].concat(c.team || []).find((q) => q && q.name === s.name); if (!near) return; s.look = near.look || (kid ? kidLook(c, kid) : near === c.spouse ? spouseLook(c) : undefined); if (!s.look) delete s.look; if (kid || near === c.spouse || near === c.sibling) s.kin = 1; s.carved = c.year;
  if (stone) P(L, "They have carved " + s.name.split(" ")[0] + " into the mountain. You can see it from your kitchen.", "e");
});
