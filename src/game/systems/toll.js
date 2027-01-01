/* What a fight takes from somebody for good, once it is over. The techniques say it themselves (ULT_RULES and FORMS in battle/forms.js), and here it happens.
     ask("toll", c, L, b, ctx)   years (b.tolls: { technique: years }), an eye, some of the sight, or everything (b.fatalUse: "gate8" or the name of a technique)
     c.last                      somebody has opened the eighth Gate, or called the Reaper: { k: "gate8" | "reaper", y, won, lives, foe: { n, u: how they look }, with: names, vid }. What becomes of them is decided, and nobody can stop it or play on around it:
                                 the last scene is shown (modals/last.jsx), and after it
     lastDone(c, L, die)         they have died of it, or they live with what it has left of them
   The chance to live through the eighth Gate is 10 in a hundred, and grows with Destiny to 50 (data/gates.js). Nobody is told: it would say what their Destiny is. The Reaper never lets anybody go */
import { P, cl, roll } from "../core/helpers.js";
import { destinyOf } from "../core/growth.js";
import { loseYears, wearYears, yearsWord } from "../core/years.js";
import { note } from "../core/facts.js";
import { GATE_ARTS, gateNo, gateOdds } from "../data/gates.js";
import { newsItem } from "../data/shinobi.js";
import { INJURIES } from "../life/wholelife.js";
import { goBlind } from "../powers/eyes.js";
import { chron } from "../world/chronicle.js";
import { addTitle } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { provide } from "./registry.js";
import { cameFor } from "./gateLife.js";
import { queueScene } from "./scenes.js";

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1), list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
/* a fight that both sides want to walk away from. Nobody opens the eighth Gate for it */
const MATCH = ["proving", "chunin", "exam", "spar", "warden", "clanchallenge", "clanduel"];
export const isMatch = (x) => !!x && (MATCH.includes(x.type) || !!x.duel || (x.type === "book" && x.how === "duel") || (x.type === "register" && x.terms !== "death"));
/* the Gates count as one thing, whichever of them it was */
const ofWhat = (n) => (gateNo(n) ? "the Gates" : n);

provide("toll", (c, L, b, x) => {
  if (!b || (x && x.type === "proving") || c.alive === false) return; const god = c.cheats && c.cheats.god;
  const l = god ? [] : Object.entries(b.tolls || {}), by = {}; l.forEach(([n, y]) => { by[ofWhat(n)] = (by[ofWhat(n)] || 0) + y; }); const sum = Object.values(by).reduce((a, n) => a + n, 0);
  if (sum && !b.fatalUse) { const who = []; let gone = 0; Object.entries(by).forEach(([of, n]) => { const k = wearYears(c, n, of); gone += k; if (k) who.push(of); }); if (gone) P(L, cap(list(who)) + (who.length > 1 || who[0] === "the Gates" ? " have" : " has") + " taken " + yearsWord(gone) + " off your life. Old age begins that much earlier for you.", "b"); }
  const e = c.eye; if (e && !god && !e.eternal && !e.rinnegan && (b.eyeGone || b.eyeCost)) { e.blind = cl((e.blind || 0) + (b.eyeGone ? 50 : Math.ceil(b.eyeCost / 4))); if (b.eyeGone && e.blind < 100) P(L, "The eye that you used for it is blind now, and it stays blind.", "b"); goBlind(c, L); }
  if (b.fatalUse) doom(c, b, x || {});
});

/* what somebody looked like, written down: the fight is gone when it is shown again */
const seen = (q) => { const o = { team: "e", look: q.look || q.key || "" }; ["name", "shape", "kind", "boss", "lvl", "lookData", "young", "band", "cut", "garb"].forEach((k) => { if (q[k] !== undefined && q[k] !== null && q[k] !== false) o[k] = JSON.parse(JSON.stringify(q[k])); }); return o; };
function doom(c, b, x) {
  const k = b.fatalUse === "gate8" ? "gate8" : "reaper", u = b.mode === "grid" ? b.units || [] : [];
  c.last = { k, y: c.year, won: b.win ? 1 : 0, lives: (c.cheats && c.cheats.god) || (k === "gate8" && roll(gateOdds(destinyOf(c)))) ? 1 : 0, foe: b.e ? { n: b.e.name, lvl: Math.round(b.e.lvl || 0), u: seen(u.find((q) => q.id === "boss") || b.e) } : null, with: u.filter((q) => q.team === "p" && !q.hero && !q.ghost && !["beast", "clone", "puppet"].includes(q.kind)).map((q) => q.name).slice(0, 4), vid: x.vid || null, of: x.type || "", i: (c.birthYear || 0) % 97 };
  c.health = Math.max(1, c.health);
}

const NAME = { gate8: "the eighth Gate", reaper: "the Reaper Death Seal" };
const home = (c) => (c.founded ? c.founded.name : vName2(c.village));
export function lastDone(c, L, die) {
  const X = c.last; delete c.last; if (!X || c.alive === false) return; const foe = X.foe && X.foe.n, gate = X.k === "gate8"; if (gate) addTitle(c, X.lives ? "Lived Through the Eighth Gate" : "Opened the Eighth Gate");
  const did = c.name + (gate ? " opened the eighth Gate" : " called the Reaper") + (foe ? " against " + foe : "");
  note(c, "last", { who: foe || "", k: X.k, won: X.won, lives: X.lives });
  if (!X.lives) {
    chron(c, { cat: "legend", big: true, line: c.name, txt: did + (X.won ? ", won, and died of it" : ", and died of it") + "." });
    newsItem(c, did + (X.won ? " and won. " : " and lost. ") + (gate ? "Nobody in " + home(c) + " had ever seen a light like that. " : "") + c.name + " did not come home.", "OBITUARIES", true);
    die(c, L, gate ? "died after opening the eighth Gate" : "died of the Reaper Death Seal"); return;
  }
  /* alive, and never again what they were. The Gates are burned shut */
  ["raid", "hit", "patrol", "canonRun"].forEach((k) => { if (c[k]) c[k] = null; }); c.gates = 0; c.gatesShut = X.y; c.jutsu = (c.jutsu || []).filter((n) => !GATE_ARTS.includes(n)); if (Array.isArray(c.load)) c.load = c.load.filter((n) => !GATE_ARTS.includes(n)); ["gates", "gates7"].forEach((k) => { if (c.trails && c.trails.leads) delete c.trails.leads[k]; }); if (c.trails && /^gates/.test(c.trails.on || "")) c.trails.on = null;
  loseYears(c, 8, NAME.gate8); c.health = 30; const I = INJURIES.find((q) => q.id === "gate"); if (I && !(c.injuries || []).some((q) => q.id === "gate")) { Object.entries(I.fx).forEach(([k, v]) => { if (c.stats[k] != null) c.stats[k] = Math.max(8, c.stats[k] + v); }); c.injuries = (c.injuries || []).concat([{ id: "gate", y: c.year, treated: null }]); }
  const by = cameFor(c, X).find((p) => (p.age || 20) >= 15); P(L, "You opened the eighth Gate, and you are alive. The medics cannot explain it. All eight Gates have burned shut, so you will never open one again, and it has taken eight years off your life. " + I.line, "e"); queueScene(c, "gatelife", { name: by ? by.name : undefined, ...(by ? {} : { alone: 1 }), won: X.won });
  chron(c, { cat: "legend", big: true, line: c.name, txt: did + (X.won ? ", won, and lived" : ", and lived") + "." });
  newsItem(c, did + " and is alive. There is no other case like it in the archives of " + home(c) + ".", "THE VILLAGES", true);
}
