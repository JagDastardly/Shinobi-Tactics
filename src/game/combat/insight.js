/* What is on somebody in a fight, in words, and how much you can tell about them by looking.
   Both combat screens, the pointer on the field and the inspect window read from here, so they always agree. */
import { AGES } from "../data/ages.js";
import { about, yearsOf } from "../core/youth.js";
import { FORMS } from "../battle/forms.js";
import { GATE } from "../data/gates.js";
import { gateAtk, gateOf, strain } from "./gates.js";
import { PLANS } from "../tactics/plans.js";
import { STYLES, TRAITS } from "../data/fighters.js";
import { grade } from "../core/grades.js";
import { EFFECTS, FX_KEYS } from "./effects.js";
import { partsOf } from "../data/natures.js";
import { FACTS } from "../data/senses.js";
import { overall, readAll } from "./senses.js";
import { firstName } from "../core/text.js";

/* [name, what it does, does it help whoever has it]. n: how long is left */
const FX = {
  atk: ["Attack up", "Hits harder. It fades a little every turn.", 1], def: ["Hardened", "Takes less from everything but illusions. It fades a little every turn.", 1], evade: ["Evading", "Set to slip the next attack.", 1], acc: ["Reading", "Much harder to dodge, and harder to surprise.", 1],
  bleed: ["Bleeding", "Loses health every turn. It stacks up to three times, and healing stops it.", 0], poison: ["Poisoned", "Loses health every turn, and more each time. Healing stops it.", 0], burn: ["Burning", "Loses health every turn.", 0], pin: ["Pinned", "Cannot dodge or move away.", 0], blind: ["Blinded", "Misses much more often.", 0],
  fear: ["Shaken hands", "Hits a quarter softer.", 0], seal: ["Chakra sealed", "Ninjutsu and genjutsu are a third weaker.", 0], baryon: ["Baryon Mode", "Attack and aim up sharply, for 8% of their health every turn.", 1], sage: ["Gathered", "Attack, guard and senses are all raised.", 1],
};
const turns = (n) => (n === 1 ? "1 turn" : n + " turns");
export function statusOf(u) {
  const x = u.fx || {}, o = []; const add = (k, n, d, good, left) => o.push({ k, n, d, good: !!good, left: left || "" });
  const gn = gateOf(u); if (gn) add("form", GATE[gn].word.replace(/^./, (q) => q.toUpperCase()) + " Gate open", "Hands and feet hit " + (u.side === "e" ? "much harder" : Math.round((gateAtk(u, gn) - 1) * 100) + "% harder") + ". " + (GATE[gn].last ? "Nothing can bring them down until it is over." : "It costs " + strain(u, gn) + " HP every turn."), 1, GATE[gn].last ? turns(u.formLeft) : "");
  else if (u.form) add("form", (FORMS[u.form] || {}).n || u.form, (FORMS[u.form] || {}).d || "", 1, u.formLeft ? turns(u.formLeft) : "");
  if (u.weaving) add("weave", "Forming " + u.weaving.move.name, "It lands on their next turn, unless something stops it.", 1);
  if (u.guard) add("guard", "Guarding", "Takes less than half from anything that is not an illusion. Some techniques break it.", 1);
  if (u.shield > 0) add("shield", "Shield " + u.shield, "Soaks up the next " + u.shield + " damage.", 1);
  if (x.open > 0 || x.stun > 0) add("open", "Broken", "Their composure is gone. They lose a turn, cannot dodge, and everything hits a third harder.", 0);
  if (u.steady > 0 && !(x.open > 0)) add("steady", "Steady", "Composure cannot be broken again yet.", 1, turns(u.steady));
  if (x.held > 0) add("held", "In an illusion, " + ["", "one layer", "two layers", "three layers"][Math.min(3, x.held)] + " deep", "Loses health every turn, and may strike at nothing. A heavy hit can wake them.", 0);
  Object.keys(FX).forEach((k) => { if (x[k] > 0) add(k, FX[k][0] + (k === "bleed" && x.bleedN > 1 ? " ×" + x.bleedN : ""), FX[k][1], FX[k][2], turns(x[k])); });
  FX_KEYS.forEach((k) => { if (x[k] > 0) add(k, EFFECTS[k].n, EFFECTS[k].d, EFFECTS[k].good, turns(x[k])); });
  if (u.grip) add("grip", { water: "In a Water Prison", ice: "Frozen", crystal: "In crystal", sand: "In the sand", shadow: "Held by a shadow", chain: "In chains", wood: "Held by roots", mind: "Bound in the mind" }[u.grip.m] || "Held", "Cannot walk or dodge." + (u.grip.hurt ? " Loses health every turn." : "") + (u.grip.seal ? " Cannot use chakra well." : "") + (u.grip.brittle && !u.grip.tough ? " The first hit breaks it, and hurts more." : "") + (u.grip.stay ? " It ends when whoever holds them does something else, walks away or is hit hard." : " They try to get free every turn."), 0);
  if (u.kuro > 0) add("kuro", "Black fire", "Loses health every turn. Water does not help.", 0, turns(u.kuro)); if (u.bugs) add("bugs", "Insects", "They hurt a little every turn, and carry chakra to whoever has sent them.", 0, turns(u.bugs.n)); if ((u.lock || 0) > (u.turns || 0)) add("lock", "No techniques", "Cannot form anything.", 0, turns(u.lock - (u.turns || 0))); if ((u.blindfold || 0) > (u.turns || 0)) add("dark", "In the dark", "Sees nobody who is not on the next tile.", 0); if (u.sip > 0) add("sip", "Swallows ninjutsu", "The next ninjutsu does nothing, and gives chakra.", 1); if (u.wards > 0) add("wards", "Protected", "The next attack does nothing.", 1); if (u.copy) add("copy", "A copy", "The next attack hits a copy.", 1); if (u.dug) add("dug", "Under the ground", "Nobody can aim at them.", 1); if (u.asleep) add("asleep", "Asleep", "Loses a turn. A hit wakes them.", 0);
  if (x.izanagi) add("izanagi", "Izanagi", "The next death does not happen.", 1);
  if (u.weak > 0) add("weak", "Spent", "Hits land at about half strength until this passes.", 0, turns(u.weak));
  if (u.bound) add("bound", "Tied up", "Out of the fight, and can be carried.", 0); if (u.carry) add("carry", "Carrying somebody", "Slower, and cannot form anything that takes a turn.", 0);
  if ((u.momentum || 0) > 1.5) add("press", "Pressing", "Winning the last few exchanges. Hits land harder.", 1); if ((u.momentum || 0) < -1.5) add("back", "On the back foot", "Losing the last few exchanges. Hits land softer.", 0);
  return o;
}

/* 0 nothing but what anybody can see, 1 a rough idea, 2 a fair one, 3 a good one, 4 everything.
   Every fact is read by itself, by whichever of your senses is best at it: see combat/senses.js. This is the sum of them. */
export const LEVELS = ["You can tell nothing about them.", "You have a rough idea of them.", "You have a fair idea of them.", "You read them well.", "Nothing about them is hidden from you."];
const ours = (p, e) => e.team === "p" || e.side === "p" || e === p;
const ALL = Object.fromEntries(Object.keys(FACTS).map((k) => [k, { lv: 4, by: null, who: null }]));
export function insight(p, e, c, b) { return !p || !e ? 0 : ours(p, e) ? 4 : overall(readAll(p, e, c, b)); }
const word = (h) => (h >= 0.95 ? "Unhurt" : h >= 0.7 ? "Lightly hurt" : h >= 0.45 ? "Hurt" : h >= 0.2 ? "Badly hurt" : "Barely standing");
/* how good they are with each thing, on the scale your own skills use: how strong they are, and what they lean on */
const lean = (e, k) => { const w = ((STYLES[e.style] || {}).w || {})[k] || 1; return Math.max(1, Math.min(100, Math.round((e.lvl || 30) + (w >= 1.8 ? 9 : w >= 1 ? 0 : w >= 0.7 ? -9 : -20)))); };
const kinds = (e) => [["Fists and weapons", lean(e, "tai")], ["Ninjutsu", lean(e, "nin")], ["Genjutsu", lean(e, "gen")]].sort((x, y) => y[1] - x[1]);
/* every release they have: what they are, and what their techniques are made of */
const releases = (e) => [...new Set([e.nature].concat(e.natures || [], (e.kit || []).map((m) => m && m.nature)).filter((n) => n && partsOf(n).length))];
const spelled = (n) => { const P = partsOf(n); return P.length > 1 ? n.replace(" Release", "") + " (" + P.join(" and ") + ")" : n; };
const HOW = { seen: (E) => "with your " + (E || "eyes"), felt: () => "by feeling their chakra", judged: () => "from watching them", known: () => "from what you have heard" };
/* what you know about somebody: rows of [label, value, how you know], and what you still cannot tell.
   Pass the battle as well, where there is one: distance, weather and the people beside you all count */
export function known(p, e, c, b) {
  const mine = ours(p, e), R = mine ? ALL : readAll(p, e, c, b), lv = mine ? 4 : overall(R), L = (f) => R[f].lv; const rows = []; const eye = (p.sen || {}).eye;
  const add = (k, v, f) => v && rows.push([k, v, mine || !f || !R[f].by ? "" : R[f].who ? firstName(R[f].who) + " calls it out" : HOW[R[f].by](eye)]); const h = Math.max(0, e.hp) / Math.max(1, e.max);
  add("Health", L("health") >= 1 ? Math.max(0, e.hp) + " of " + e.max : word(h), L("health") ? "health" : null); if (mine) add("Chakra", (e.ck || 0) + " of " + (e.ckMax || 0));
  if (L("composure") >= 1) add("Composure", L("composure") >= 2 ? Math.max(0, Math.round(e.poiseMax - e.poise)) + " of " + e.poiseMax : e.poise > e.poiseMax * 0.6 ? "Nearly gone" : e.poise > e.poiseMax * 0.3 ? "Slipping" : "Holding", "composure");
  const shown = e.shown || [], rel = releases(e), sure = mine || L("release") >= 2; const nat = e.nature && partsOf(e.nature).length ? e.nature : null;
  if (L("release") >= 3 && rel.length > 1) add("Releases", rel.map(L("release") >= 4 ? spelled : (n) => n.replace(" Release", "")).join(", "), "release"); else if (nat && (sure || shown.length)) add("Nature", nat, sure ? "release" : null); else if (nat && L("release") === 1) add("Nature", "Probably " + nat, "release");
  if (!mine && L("reserve") >= 1) { const q = Math.min(100, Math.round((e.lvl || 30) * 0.7 + lean(e, "nin") * 0.3)); add("Reserves", L("reserve") >= 2 ? grade(q) : q >= 72 ? "A great deal" : q >= 45 ? "A fair amount" : "Not much", "reserve"); }
  if (L("strength") >= 1 && e.lvl) add("How strong", L("strength") >= 2 ? grade(e.rated || e.lvl) : (e.rated || e.lvl) >= 75 ? "Very" : (e.rated || e.lvl) >= 50 ? "Strong" : "Not very", "strength");
  /* how old somebody looks is plain to see. How old they are is something that chakra tells */
  if (!mine && c && (!e.kind || ["ninja", "boss", "medic", "blade", "caster", "scout"].includes(e.kind)) && !["beast", "beastRaw", "puppet"].includes(e.look)) { const Y = yearsOf(e, c.year, AGES), felt = ["felt", "seen"].includes(R.reserve.by) && L("reserve") >= 3; if (Y.shows < Y.real - 7 && felt) add("Age", "Looks " + about(Y.shows) + ", but is " + about(Y.real) + ". A technique hides it", "reserve"); else add("Age", "Looks " + about(Y.shows), null); }
  if (!mine && e.plan && e.read) add("Plan", PLANS[e.plan].n + ". " + PLANS[e.plan].beat, "style");
  if (!mine && L("style") >= 2 && e.style && STYLES[e.style]) add("Fights like", STYLES[e.style].n, "style");
  const K = kinds(e); if (L("skill") >= 3) { K.forEach(([k, n]) => add(k, grade(n), "skill")); add("Defense", grade(Math.min(100, Math.round((e.def || 0) * 2.4))), "skill"); add("Quickness", grade(Math.min(100, Math.round((e.spd || 20) * 1.4))), "skill"); } else if (L("skill") === 2) add("Strongest with", K[0][0].toLowerCase(), "skill");
  const traits = !mine && L("trait") >= 2 ? (e.traits || []).slice(0, L("trait") >= 3 ? 9 : 1).filter((k) => TRAITS[k]).map((k) => TRAITS[k]) : []; const kit = (e.kit || []).filter((m) => m && m.name && m.name !== "Strike"); const moves = mine || L("moves") >= 3 ? kit.slice(0, L("moves") >= 4 ? 12 : Math.ceil(kit.length / 2)).map((m) => m.name) : [];
  const hidden = mine ? [] : Object.keys(FACTS).filter((f) => L(f) < (["style", "trait", "skill"].includes(f) ? 2 : f === "moves" ? 3 : 1) && !(f === "release" && shown.length) && !(f === "release" && !nat) && !(f === "trait" && !(e.traits || []).length)).map((f) => FACTS[f].n);
  return { lv, rows, traits, hidden, facts: R, style: !mine && L("style") >= 2 ? STYLES[e.style] : null, moves: [...new Set(moves)], shown: shown.filter((n) => !moves.includes(n)), more: !mine && lv < 4 };
}
/* what they were seen to do. Called for every hit they make */
export function noteMove(a, m) { if (a.side !== "e" || !m || !m.name) return; const s = a.shown || []; if (!s.includes(m.name)) a.shown = s.concat(m.name).slice(-8); }
/* whether their nature is something you could know: read off them, or seen in use */
export const knowsNature = (p, e, c, b) => !!e && ((e.shown || []).length > 0 || ours(p, e) || readAll(p, e, c, b).release.lv >= 1);
