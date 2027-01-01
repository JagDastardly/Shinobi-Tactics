/* The Eight Gates in a fight, for everybody who can open them: you, your people and your enemies, in a duel and on the field. What each of them does is a row in data/gates.js.
     f.form "gates", f.gate      the highest one that is open, 1 to 8            f.gates   how many they can open at all
     gateOf(f)                   the same as a number, 0 when all of them are shut
     formNow(f)                  the form somebody is in, whichever it is: a row of data/gates.js or of FORMS (battle/forms.js)
     formHit(f, kind)            how much harder they hit because of it          formGuard(f)   how much less they take
     mayOpen(b, f, n)            null, or why not, in a few words                openGates(b, f, n)   opens everything up to the n-th. It does not use up the turn
     closeGates(b, f)            closes them, and they are weak for a while      gateTurn(b, f)       what they take at the beginning of a turn
     strain(f, n), priceOf(f, n) health it takes every turn, and at once
     gateCut(b, f, n)            the short film for it
     aiGates(b, f, foes)         which one somebody opens who is not played by you: 0 to leave it as it is, -1 to close them
   Nobody dies of the first seven: they close by themselves before that. The eighth is the other way round */
import { isCloak, tailHit } from "./cloak.js";
import { GATE, GATES_OF, gateFor } from "../data/gates.js";
import { FORMS } from "../battle/forms.js";
import { cleanse } from "./effects.js";
import { rattle, say } from "./rules.js";

export const gateOf = (f) => (f && f.form === "gates" ? Math.max(1, Math.min(8, f.gate || 1)) : 0);
export const formNow = (f) => (!f || !f.form ? null : gateOf(f) ? GATE[gateOf(f)] : FORMS[f.form] || null);
/* a body that is opened like that is made for hands and feet. A blade gets less of it, chakra even less, and an illusion nothing at all. Enemies get less of everything, because they have more health to begin with */
const PART = { tai: 1, ken: 0.65, wep: 0.65, nin: 0.35, gen: 0 }, FOE = 0.45;
const ups = (f, n) => (f.gateUps || {})[n] || [];
export const gateAtk = (f, n) => GATE[n].atk + (ups(f, n).includes("harder") ? 0.15 : 0);
export function formHit(f, kind) { const F = formNow(f), n = gateOf(f); return !F ? 1 : !n ? (f.side === "e" && isCloak(f.form) ? 1 : F.atk * tailHit(f)) : 1 + (gateAtk(f, n) - 1) * (PART[kind] === undefined ? 1 : PART[kind]) * (f.side === "e" ? FOE : 1); }
export const formGuard = (f) => (f && f.side === "e" && isCloak(f.form) ? 1 : (formNow(f) || {}).def || 1);
export const gateSlip = (f) => (gateOf(f) ? Math.round(GATE[gateOf(f)].slip * (f.side === "e" ? 0.6 : 1)) : 0);
export const gateMove = (f) => (gateOf(f) ? GATE[gateOf(f)].move : 0);
export const gatePace = (f) => (gateOf(f) ? GATE[gateOf(f)].pace * (f.side === "e" ? 0.4 : 1) * 0.25 : 0);
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1), phys = (m) => ["tai", "ken", "wep"].includes(m.kind);
/* the fourth goes through every guard, the sixth sets on fire, and from the seventh on nothing knocks them off their feet */
export const gateBreaks = (f, m) => phys(m) && !!(GATE[gateOf(f)] || {}).breaks;
export const gateBurns = (f, m) => m.kind === "tai" && !!(GATE[gateOf(f)] || {}).burns;
export const gateFirm = (f) => !!(GATE[gateOf(f)] || {}).firm;

/* whoever has practiced a Gate holds it more easily */
const ease = (f, n) => 1 - 0.06 * (((f.gateLv || {})[n] || 1) - 1);
export const strain = (f, n) => (GATE[n].last ? 0 : Math.max(1, Math.round(f.max * GATE[n].turn * ease(f, n) * (ups(f, n).includes("gentle") ? 0.7 : 1) * (f.side === "e" ? 0.7 : 1))));
export const priceOf = (f, n) => (GATE[n].last ? 0 : Math.round(f.max * GATE[n].cost * ease(f, n)));
export const weakFor = (f, n) => Math.max(1, GATE[n].shut[1] - (ups(f, n).includes("brief") ? 1 : 0));

/* you: on the field there are others on your side as well */
const mine = (b, f) => f.side === "p" && (!!f.hero || (!b.grid && b.mode !== "grid"));
const tell = (b, f, t, good) => say(b, t, good === undefined ? "e" : good === (f.side === "p") ? "g" : "b");
const N = ["no", "one Gate", "two Gates", "three Gates", "four Gates", "five Gates", "six Gates", "seven Gates", "eight Gates"];

export function mayOpen(b, f, n, match) {
  const G = GATE[n], at = gateOf(f); if (!G) return "there is no such Gate"; if (at >= n) return at === n ? "open" : "open as well"; if (at === 8) return "all of them are open";
  if ((f.gates || 0) < Math.min(7, n)) return "you cannot open it yet"; if (f.form && f.form !== "gates") return "not in another form"; if (b && b.rules && (b.rules.ban || []).includes("form")) return "not in this trial";
  if (n === 8) return match ? "not in a match" : null; if (f.weak > 0) return "you are too weak"; return f.hp <= priceOf(f, n) + strain(f, n) ? "not enough health" : null;
}
/* returns { wave, was } for whoever draws it and for whoever stands next to them (tactics/gates.js) */
export function openGates(b, f, n) {
  const G = GATE[n], was = gateOf(f); if (!G || was >= n) return null; f.gateWas = was; const me = mine(b, f), one = n - was === 1, hp0 = f.hp;
  f.form = "gates"; f.gate = n; f.formLeft = G.last ? G.turns : 0;
  if (!G.last) f.hp = Math.max(1, f.hp - priceOf(f, n)); let rest = 0;
  if (n >= 2 && !f.gateRest && !G.last) { f.gateRest = 1; f.poise = 0; f.fx.numb = 0; f.fx.wind = 0; rest = Math.min(f.max - f.hp, Math.round(f.max * GATE[2].rest * (f.side === "e" ? 0.5 : 1))); f.hp += rest; }
  if (G.last) { f.hp = f.max; f.ck = f.ckMax; f.poise = 0; f.weak = 0; cleanse(f); ["stun", "pin", "held", "blind", "fear", "seal", "open"].forEach((k) => { f.fx[k] = 0; }); if (me) b.fatalUse = "gate8"; }
  /* years: only what this fight has not taken already */
  if (me && !G.last) { const had = (GATE[f.gateTop || 0] || {}).years || 0, y = (G.years || 0) - had; if (y > 0) b.tolls = { ...(b.tolls || {}), "the Gates": ((b.tolls || {})["the Gates"] || 0) + y }; } f.gateTop = Math.max(f.gateTop || 0, n);
  if (me) { const at = b.units ? b : f; at.cast = { ...(at.cast || {}), [G.g]: ((at.cast || {})[G.g] || 0) + 1 }; }
  /* an enemy has the techniques that belong to it as well */ if (f.side === "e" && f.kit) f.kit = f.kit.concat(GATE.slice(1, n + 1).flatMap((q) => q.arts).filter((a) => !f.kit.some((m) => m.name === a)).map((a) => ({ name: a, kind: "tai", pow: Math.round(f.atk * (1.1 + gateFor(a) * 0.04)), nature: null })));
  const who = me ? "You open " : f.name + " opens ", what = one ? "the " + G.word + " Gate, the " + G.g : N[n - was] + (was ? " more" : " at once") + ", up to the " + G.g, theirs = { 3: "Their skin turns red.", 6: "The air around them begins to burn.", 7: "Blue steam comes off their skin.", 8: "Their blood turns to red steam." }, at = (me ? [8, 7, 6, 5, 4, 3, 1] : [8, 7, 6, 3]).find((k) => k <= n && k > was), how = at ? (me ? GATE[at].body : theirs[at]) : "";
  tell(b, f, who + what + "." + (how ? " " + how : "") + (me && G.last ? " You have four turns." : "") + (rest ? (me ? " You do not feel tired anymore. +" : " +") + rest + " HP." : "") + (hp0 - f.hp + rest > 0 && !G.last ? " It costs " + (hp0 - f.hp + rest) + " HP." : ""));
  return { wave: (G.wave || 0) > ((GATE[was] || {}).wave || 0) ? G.wave : 0, was, n };
}
/* in a duel, the pressure of the sixth and everything above it reaches whoever stands there */
export function duelWave(b, f, w) { const d = f === b.p ? b.e : b.p; if (!w || !d || d.hp <= 0) return; rattle(b, d, 8 + w * 7); if (f.range === "close") { f.range = d.range = "mid"; say(b, f.side === "p" ? "The pressure throws " + d.name + " back. Medium range." : "The pressure throws you back. Medium range.", f.side === "p" ? "g" : "b"); } }

export function closeGates(b, f, how) {
  const n = gateOf(f); if (!n || n === 8) return false; const me = mine(b, f), [part] = GATE[n].shut, hp = Math.min(f.hp - 1, Math.round(f.max * part * (f.side === "e" ? 0.5 : 1)));
  f.form = null; f.gate = 0; f.formLeft = 0; f.weak = Math.max(f.weak || 0, weakFor(f, n) + (how === "own" ? 1 : 0)); if (hp > 0) f.hp -= hp; const w = weakFor(f, n), for_ = " for " + (w === 1 ? "a turn" : w === 2 ? "two turns" : w === 3 ? "three turns" : "four turns");
  tell(b, f, (how === "own" ? (me ? "You close your Gates" : f.name + " closes the Gates") : me ? "Your body cannot hold the Gates any longer, and they close" : "The body of " + f.name + " cannot hold the Gates any longer, and they close") + ". " + (me ? "You are weak" : f.name + " is weak") + for_ + (hp > 0 ? ". −" + hp + " HP." : "."), false); return true;
}
/* at the beginning of every turn of theirs */
export function gateTurn(b, f) {
  const n = gateOf(f), me = mine(b, f); if (!n) return;
  if (GATE[n].last) { f.formLeft -= 1; if (f.formLeft > 0) return; f.form = null; f.gate = 0; f.hp = 0; f.spent = true; tell(b, f, me ? "Your body has given everything that there was. The Gates go out, and your legs give way." : "The Gates of " + f.name + " go out, and their legs give way.", false); return; }
  const d = strain(f, n); if (f.hp - d < 1) { closeGates(b, f, "forced"); return; } f.hp -= d; tell(b, f, cap(N[n]) + (n === 1 ? " is" : " are") + " open. " + (me ? "It costs you " : "It costs " + f.name + " ") + d + " HP.", false);
}
/* for a moment the fight stops and everybody sees it (screens/cutIn.jsx): once for every Gate, and not for the first two */
export function gateCut(b, f, n) { if (n < 3 || (f.gateSeen || []).includes(n)) return; f.gateSeen = (f.gateSeen || []).concat(n); b.cut = { side: f.side, gate: n, was: f.gateWas || 0, who: f.id || null, n: GATE[n].g, t: (mine(b, f) ? "You open " : f.name + " opens ") + (n === 8 ? "the last Gate" : N[n]) + ".", st: 2 }; }
/* nothing brings somebody down while the eighth is open */
export function gateHolds(f) { if (gateOf(f) !== 8 || f.hp > 0) return false; f.hp = 1; return true; }

/* ---------- for everybody who is not you ---------- */
export const gatesOfFoe = (e) => e.gates || GATES_OF[e.key] || GATES_OF[e.special] || (e.look && GATES_OF[e.look]) || 4;
/* your own people, and you while the fight plays by itself. Nobody but you decides about the sixth and above: those take years */
export function aiGates(b, f, foes) {
  const at = gateOf(f), can = Math.min(5, f.gates || 0), part = f.hp / f.max; if (at > 5 || !can || (f.form && !at)) return 0; const left = foes.reduce((a, q) => a + Math.max(0, q.hp), 0), hard = foes.some((q) => q.boss || (q.lvl || 0) >= (f.lvl || 40) - 6);
  if (at) return part < 0.24 || !foes.length ? -1 : 0; if (f.weak > 0 || part < 0.5 || !hard || left < (f.atk || 40) * 1.6) return 0;
  return part > 0.75 && left > (f.atk || 40) * 4 ? can : Math.min(can, 3);
}
