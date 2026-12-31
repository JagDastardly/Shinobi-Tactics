/* What you wear, and what other people make of it. The clothes: data/outfits.js. Who may wear them: core/outfits.js.
     wear:vest   you have become a Chunin or a Jonin, and the vest of your village is lying there in brown paper. Somebody close to you says something about it
                 It also comes once for somebody who has had the rank for years, in a life from an older version
     wear:road   you have left your village, and a tailor who asks no questions has something for people like you
   c.vestAsk = { 3: year, 4: year }   c.roadAsk: the year of the last tailor
   noticed(c)   how much easier (over 0) or harder (under 0) it is for hunter-nin to find you because of what you have on. actions/lifecycle.js adds it to their chance */
import { P, cl } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { lookFor, mend } from "../data/looks.js";
import { STYLES, VESTS } from "../data/outfits.js";
import { putOn, setNow, styleFor, vestFor, wayOf } from "../core/outfits.js";
import { clad, whoMe } from "../core/wearer.js";
import { roadAt } from "../core/where.js";
import { townOf } from "../core/facts.js";
import { vName2 } from "../world/incidents.js";
import { around } from "./milestones.js";
import { onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

const homeName = (c) => (c.founded && !c.rogue ? c.founded.name : vName2(c.village)), RANK = { 3: "Chunin", 4: "Jonin" }, F = (p) => firstName((p || {}).name || p || "");
const wear = (c, id, open) => { const l = putOn(c.look ? mend(c.look) : lookFor(c), id, whoMe(c)); c.look = /^vest/.test(id) ? { ...l, vestOpen: open ? 1 : 0 } : l; };
/* what somebody who is there says about it. By who they are to you, and by their temperament */
const SAID = {
  par: (n) => n + " looked at you for a while and went into the kitchen. When " + "{he} came back, {he} said that the collar was crooked, and straightened it.",
  teach: (n, c) => (c.age < 17 ? "“It's too big,” said " + n + ", who had come along to see it. “You'll grow into it. I did.”" : "“It suits you,” said " + n + ". “Try not to get blood on it in the first week.”"),
  love: (n) => n + " asked you to turn around once, and then once more.",
  sibl: (n) => n + " tried it on as soon as you had taken it off.",
  pal: (n, c, t) => (["jealous", "stubborn"].includes(t) ? n + " said that the color was ugly, and looked at it all evening." : ["blunt", "suspicious"].includes(t) ? n + " pulled at every seam and told you which one would tear first." : ["reckless", "curious"].includes(t) ? n + " wanted to know what fits into it, and tried it with a rice ball." : n + " bought you dinner, and told the owner of the shop why."),
};
const said = (c) => { const x = around(c, c).near; if (!x || !SAID[x.id]) return ""; const p = (x.id === "love" ? c.spouse : x.id === "pal" ? (c.team || []).find((q) => q.name === x.full) : x.id === "sibl" ? c.sibling : c.sensei) || {}, he = x.id === "par" ? (x.n === "your mother" ? "she" : "he") : p.g === "f" || p.gender === "f" ? "she" : "he", n = x.id === "par" ? "Your" + x.n.slice(4) : x.n; return " " + SAID[x.id](n, c, p.temper || (p.mind || {}).temper).replace(/\{he\}/g, he); };
const had = (c) => setNow(c.look || {}) === "vest3" && (c.look || {}).over === "vest";
scenes({
  "wear:vest": {
    who: false, urgent: 1, ok: (c, s) => !!vestFor(whoMe(c)) && vestFor(whoMe(c)).r >= s.r, head: "BROWN PAPER", t: (c, s) => (s.late ? "It has been lying there for years" : "The vest of a " + RANK[s.r]),
    d: (c, s) => { const x = vestFor(whoMe(c)), V = VESTS[x.v][s.r]; return (s.late ? "In a cupboard of the Kage's office they have found a parcel with your name on it. In it is the vest that you should have gotten when you became a " + RANK[s.r] + ". " : "At the Kage's office somebody hands you a parcel in brown paper. In it is the vest that every " + RANK[s.r] + " of " + homeName(c) + " gets. ") + (x.c ? V.own : V.d) + " Nobody " + (s.r > 3 ? "who is not a Jonin" : "below that rank") + " may wear it."; },
    a: (c, s) => [
      { t: "Put it on", s: "Everybody can see what you are now.", e: (c2, L) => { wear(c2, "vest" + s.r); s.end = "on"; c2.standing = cl((c2.standing || 0) + 1); P(L, "You put the vest on and walked home in it." + said(c2), "g"); } },
      { t: "Wear it open", s: "Over the clothes that you like to wear.", e: (c2, L) => { wear(c2, "vest" + s.r, 1); s.end = "on"; P(L, "You wear the vest open, over your own clothes, as many others do." + said(c2), "g"); } },
      ...(s.r > 3 && had(c) ? [{ t: "Stay with the old one", s: "You know where everything is in it.", e: (c2, L) => { s.end = "old"; P(L, "You folded the new vest and put it away. The old one has been mended in four places, and you did all of them yourself.", "n"); } }] : []),
      { t: "Put it away", s: "You can put it on at any time, under Appearance, Outfits.", e: (c2, L) => { s.end = "no"; P(L, "You put the vest into the cupboard. You go to work in your own clothes, and nobody has said anything about it.", "n"); } },
    ],
  },
  "wear:road": {
    who: false, ok: (c) => !!c.rogue && !c.founded && !c.akatsuki, head: "AT A TAILOR'S", t: "The poster says what you are wearing",
    d: (c, s) => "On the wall of a tailor's shop in " + s.town + " hangs a poster with your name on it. It describes the clothes in which you left " + vName2(c.village) + ". The tailor has read it as well. “I don't ask questions,” he says, and opens a chest in the back room. “Somebody like you comes in about once a month.”",
    a: (c, s) => s.of.map((id) => ({ t: "Take the " + STYLES[id].n.toLowerCase(), s: STYLES[id].d.replace("{o}", vName2(c.village)), e: (c2, L) => { wear(c2, "out:" + id); s.end = "dark"; P(L, "You left the shop in other clothes. At the market people made room for you, and nobody looked you in the face. They will remember you, and that helps the hunter-nin as well.", "n"); } })).concat([
      { t: "Buy something plain", s: "Hunter-nin find it harder to follow somebody that nobody remembers.", e: (c2, L) => { s.end = "own"; P(L, "You bought a gray jacket that has belonged to somebody else, and nobody looked at you twice. If you change your mind, you will find what the tailor showed you under Appearance, Outfits.", "n"); } }]),
  },
});
/* two that go with who somebody is, and never the same ones for everybody from the same village */
const NEXT = { tails: "mourner", cowl: "talon", mantle: "tails", gild: "mantle", brute: "relic", relic: "brute", mourner: "relic", blaze: "brute", talon: "cowl", adept: "cowl", vesper: "mourner" };
const tailor = (c) => { const s = styleFor(whoMe(c).temper); return queueScene(c, "wear:road", { of: [s, NEXT[s] || "tails"], town: (roadAt(c) || [])[1] || townOf(c.village) }); };
/* true if somebody has been told */
const vest = (c, r, late) => { const x = vestFor(whoMe(c)); if (!x || x.r < r || (c.vestAsk || {})[r] || c.canonId) return false; const by = around(c, c).near; if (!queueScene(c, "wear:vest", { r, ...(late ? { late: 1 } : {}), ...(by ? { name: by.full } : {}) })) return false; c.vestAsk = { ...(c.vestAsk || {}), [r]: c.year }; return true; };
provide("vestNow", vest);
onYear("what you wear", (c) => {
  if (c.watching || c.alive === false || c.jail) return; const w = whoMe(c), x = vestFor(w), calm = (c.scenes || []).length < 2; if (!c.rogue) c.roadAsk = null;
  if (x && calm && !(c.vestAsk || {})[x.r]) { if (setNow(c.look || {}) === "vest" + x.r && (c.look || {}).vestR) c.vestAsk = { ...(c.vestAsk || {}), [x.r]: c.year }; else vest(c, x.r, 1); }
  if (w.rogue && !c.akatsuki && calm && !c.roadAsk && (c.age || 0) >= 13) { if (wayOf(c.look || {}) || tailor(c)) c.roadAsk = c.year; }
});
export const noticed = (c) => { if (!c.rogue) return 0; const k = clad(c); return k === "dark" ? 3 : (c.infamy || 0) >= 20 ? -3 : 0; };
provide("noticed", noticed);
