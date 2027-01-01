/* A hunt: going after somebody from the Bingo Book or the bounty board, in five to seven steps. The parts are in data/hunts.js, the countries in data/wilds.js.
     startHunt(c, e)       e: { n, id?, p?, vid, g, lvl, st, why, src: "book" | "board" | "org", pay? }. It takes the time of one thing in the year
     c.hunt                the state: { e, land, pl, tie, plan, i, lines, know, edge, near, heat, saved, harm, cold, soft, late, mode: "hunt" | "prey" }
     stepNow(c) · oddsOf(c, i) · answer(c, L, i) · faceDo(c, L, how) · quitHunt(c, L)
     huntFought            asked after every fight (actions/battleOutcome.js): what came of it, as a cutscene in the country where it ended
     startPrey(c, h)       the other way round: hunters are after you, because you have left your village
   What you have done on the way counts in the fight: knowing what they can do takes the edge off it (combat/boss.js), a good trap gives you the first move, and whoever has been warned waits for you */
import { AFTER, BONDS, ENDS, FACE, PERIL, PREY, TRAIL, WATCH } from "../data/hunts.js";
import { SPIKES } from "../data/spikes.js";
import { wildOf } from "../data/wilds.js";
import { base, exists, likeOf, roadTowns } from "../core/where.js";
import { placeOf, note } from "../core/facts.js";
import { P, cl, money, power, pick, randName, roll, rr } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { tierOf } from "../core/grades.js";
import { leaning, moved } from "../core/mind.js";
import { VILLAGES } from "../data/villages.js";
import { newsItem } from "../data/shinobi.js";
import { isWoman } from "../data/looks.js";
import { likeFolk } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { overBounty } from "../world/wanted.js";
import { namedTitle } from "../world/kagelines.js";
import { isDead, isHeld } from "../world/named.js";
import { remember } from "../world/memory.js";
import { comingOf } from "./party.js";
import { everyPeer, jot, living, matesOf } from "./peers.js";
import { cut, place } from "./cuts.js";
import { bossFor, spikeOf, tell, tieOf } from "./spike.js";
import { big, nameOf, seenOf, softer } from "./bynames.js";
import { worthOf } from "./price.js";
import { ask, onYear, provide } from "./registry.js";
import { hunterFor, inGarb, wayOf, whyText } from "./hunters.js";
import { FACES_UNDER, TAKE, WHY } from "../data/hunterWays.js";

/* somebody of yours, and not only somebody whom you know */ const DEAR = ["friend", "kin", "pupil", "sensei", "rival"];
/* A Rank and above: only they get the large pictures, with a camera of their own */ const grand = (H) => big(H.e.lvl);

const up = (t) => t.charAt(0).toUpperCase() + t.slice(1), surname = (n) => String(n || "").split(" ").pop();
const all = (c) => [].concat(everyPeer(c), c.foes || [], c.strays || [], c.gone || [], Object.values(c.notable || {}).flat(), c.wantedL || []);
/* the one it is about, as this life knows them. A name from the board is a person as well */
export const targetOf = (c, H) => { const e = (H || {}).e || {}; return e.id ? { id: e.id, name: e.n, g: e.g, vid: e.vid, lvl: e.lvl, rogue: true } : all(c).find((p) => p && p.name === e.n) || { name: e.n, g: e.g, vid: e.vid, lvl: e.lvl, rogue: true }; };
const SYN = (vid, g) => { let n = randName(g); return { n, g, vid }; };
const OUT = ["konoha", "suna", "kiri", "kumo", "iwa", "ame", "taki", "kusa", "yu", "oto", "yuki"];
/* where somebody hides: near their old home, or as far away from it as possible, and rather not in your own country */
function landFor(c, e) { const l = OUT.filter((v) => exists(c, v)), near = e.vid && exists(c, e.vid) ? roadTowns({ ...c, homeland: e.vid, village: e.vid }).map((q) => q[0]).filter((v) => exists(c, v)) : []; return roll(65) && near.length ? pick(near) : pick(l.length ? l : ["konoha"]); }
const weigh = (l, x) => { const q = l.map((p) => [p, p.w(x)]).filter(([, w]) => w > 0); let t = Math.random() * q.reduce((a, [, w]) => a + w, 0); return (q.find(([, w]) => (t -= w) <= 0) || q[0] || [])[0]; };
export function startHunt(c, e) {
  if (c.hunt) return false; const like = (v) => likeOf(c, v), land = landFor(c, e), who = targetOf(c, { e }), tie = tieOf(c, who), syn = !everyPeer(c).includes(who) && !(who.rv), mates = who.b && everyPeer(c).includes(who) ? matesOf(c, who).filter((q) => living(q) && !q.rogue && !q.st) : [];
  const kinG = roll(60) ? "f" : "m", kin = tie === "kin" ? [(c.parents || {}).m, (c.parents || {}).f].filter((q) => q && q.alive !== false && q.name)[0] : syn && !e.id && e.vid && roll(75) ? { ...SYN(e.vid, kinG), n: randName(kinG).split(" ")[0] + " " + surname(e.n), age: 58, of: kinG === "f" ? "mother" : "father" } : null;
  const team = c.rogue ? [] : comingOf(c).filter((q) => q && q.name), dear = [c.spouse, (c.parents || {}).m, c.sibling, c.sensei].find((q) => q && q.name && q.alive !== false && !q.dead && (q.age === undefined || q.age >= 14));
  const x = { tie, like: like(land), lvl: e.lvl, vid: e.vid, own: e.vid === c.village, rogue: !!c.rogue, kin, mate: mates[0] || (syn && !e.id && e.vid && !c.rogue && e.vid === c.village && roll(50)), with: team.length, dear }, long = e.lvl >= 34;
  const w = { ...SYN(land, roll(50) ? "f" : "m"), age: rr(34, 60) }, cast = { n: { n: e.n, id: e.id, g: e.g || (isWoman(e.n) ? "f" : "m"), vid: e.vid, rg: 1, age: e.age }, w, h: { ...SYN(pick(OUT.filter((v) => exists(c, v))) || land, roll(65) ? "m" : "f"), nin: 1, age: rr(26, 44) } };
  if (kin) cast.kin = kin.name ? { n: kin.name, own: 1 } : kin; if (x.mate) cast.mate = mates[0] ? { n: mates[0].name, own: 1 } : { ...SYN(e.vid, roll(50) ? "f" : "m"), nin: 1, age: rr(28, 45) }; if (dear) cast.dear = { n: dear.name, own: 1 }; if (team.length) cast.mine = { n: team[0].name, own: 1 };
  const plan = [], used = []; for (let i = 0; i < (long ? 2 : 1); i++) { const t = weigh(TRAIL.filter((q) => !used.includes(q.k)), x); used.push(t.k); plan.push(["trail", t.k]); } plan.push(["watch", weigh(WATCH, x).k]); const pr = roll(long ? 82 : 45) && weigh(PERIL, x); if (pr) plan.splice(roll(70) ? plan.length : 1, 0, ["peril", pr.k]); plan.push(["run", ""]);
  c.hunt = { mode: "hunt", y: c.year, e: { n: e.n, id: e.id, vid: e.vid || null, g: cast.n.g, lvl: Math.round(e.lvl), st: e.st || "rogue", why: e.why || "", src: e.src || "book", pay: e.pay || 0, rank: e.rank, key: e.key }, land, pl: placeOf({ village: land }), tie, cast, plan, i: 0, lines: [], know: 0, edge: 0, near: 0, heat: 0, soft: 0, saved: 0, harm: 0, cold: 0, hurt: 0, at: "begin" };
  return true;
}
const HOSTILE = (c, p) => p && living(p) && p.vid === c.village && !p.rogue && !p.st;
/* somebody is sent after you: who it is, from which village and why is in systems/hunters.js */
export function startPrey(c, h) {
  if (c.hunt || !c.rogue) return false; const X = hunterFor(c, h); if (!X || !X.p) return false; const p = X.p, own = X.vid === c.village;
  const [road] = roadTowns(c)[Math.min(3, Math.floor((c.infamy || 0) / 25))], land = X.masked && exists(c, X.vid) ? X.vid : road /* those with a mask know their own country best, and wait until you have come close to it */, tie = own ? tieOf(c, p) : "stranger", g = p.g || p.gender || (isWoman(p.name) ? "f" : "m"), h1 = { vid: X.vid, kind: X.kind, why: X.why, again: X.again, own: own ? 1 : 0 }, cast = { n: { n: p.name, own: 1, g, ...(X.masked ? { hunt: { vid: X.vid, kind: X.kind } } : {}) }, w: { ...SYN(land, "m"), age: 62 } };
  c.hunt = { mode: "prey", y: c.year, e: { n: p.name, vid: X.vid, g, lvl: Math.round(X.lvl), st: "hunter", why: "", src: "prey", ...(X.masked ? { h: h1 } : {}) }, land, pl: placeOf({ village: land }), tie, cast, plan: [X.masked ? ["omen", X.vid] : ["sign", pick(PREY.sign).k], ["close", pick(PREY.close).k], ["run", ""]], i: 0, lines: [], know: 0, edge: 0, near: 0, heat: 0, soft: 0, saved: 0, harm: 0, cold: 0, hurt: 0, ready: 0, /* the second time a village sends somebody, it begins in another way */ again: X.masked ? ((c.huntSigns || {})[X.vid] || 0) % 2 : 0, at: "begin" };
  if (X.masked) c.huntSigns = { ...(c.huntSigns || {}), [X.vid]: ((c.huntSigns || {})[X.vid] || 0) + 1 };
  return true;
}
export function words(c, H, t) {
  const p = targetOf(c, H), k = H.e.id ? null : SPIKES[spikeOf(c, { ...p, rogue: H.mode === "hunt" })], C = H.cast, V = H.e.vid ? vName2(H.e.vid) : "a village that nobody knows", nm = (q) => (q ? firstName(q.n) : ""), W = wildOf(likeOf(c, H.land)), g = H.e.g === "f", PR = g ? ["she", "her", "her", "herself"] : ["he", "him", "his", "himself"];
  const M = { n: firstName(H.e.n), N: H.e.n, they: PR[0], They: up(PR[0]), them: PR[1], their: PR[2], Their: up(PR[2]), themself: PR[3], V, pl: H.pl, land: (VILLAGES.find((v) => v.id === H.land) || {}).land || "country", den: W.den[0], watch: W.watch, w: nm(C.w), kin: C.kin ? (C.kin.of ? up("the " + C.kin.of) : nm(C.kin)) : "", mate: nm(C.mate), h: nm(C.h), dear: nm(C.dear), mine: nm(C.mine), me: c.name,
    got: k && H.mode === "hunt" ? tell(k.got, { ...p, g: H.e.g }) : "Somebody has written down which technique this person hides, and what it costs.", seen: k && H.mode === "hunt" ? tell(k.seen, { ...p, g: H.e.g }) : "Now you know what comes when this person stops holding back.", away: W.away, /* what the hunters are going to do first. People without a mask have no trick */ plan: H.mode === "prey" && H.e.h ? wayOf(c, H.e.vid).trick.plan : "They want to come while you are asleep." };
  let out = String(t || ""); for (let i = 0; i < 2; i++) out = out.replace(/\{(\w+)\}/g, (m, q) => (M[q] !== undefined ? M[q] : m)); return out.replace(/(^|[.!?] |“)the (mother|father)\b/g, (m, a, b) => a + "The " + b).replace(/([a-z,] )The (mother|father)\b/g, "$1the $2").replace(/\b(The|the) (mother|father)'s/g, "$1 $2's");
}
/* pictures. den: the hideout of this country, wild: somewhere on the way */
const WITH = { child: "child 440 rest", man: "man 450 guarded", two: "h 420 guarded,man2 300 resolved", hold: "n 700 < cold,w 630 < afraid", fire: "n 850 < cold 220,child 640 < afraid", down: "n 660 < cold,h 560 pain down" };
function drawOf(c, H, key, whoElse) {
  const W = wildOf(likeOf(c, H.land)), [b, more] = String(key).split("+"); if (b === "den") { const l = place(W.den[1], H.land).split("|"); return [l[0], l[1], l[2], more ? "me 150 guarded kneel," + WITH[more] + (more === "two" ? "" : ",n 600 < rest") : "me 200 guarded kneel,n 570 < rest", l[3], H.land, l[4] || ""].join("|"); }
  if (b === "wild") { const l = W.run.pic.split("|"); return [l[0], "day", l[2] + (more === "fire" ? (l[2] ? "," : "") + "hut 740 400 220" : ""), "me 240 " + (more === "fire" ? "surprised" : "guarded") + "," + WITH[more], more === "fire" ? "fire 700 404 110,fire 800 404 84" : "", H.land, l[4] || ""].join("|"); }
  if (b === "run") { const l = W.run.pic.split("|"); return [l[0], l[1] || "day", l[2], H.mode === "prey" ? "me 720 worried run,n 330 resolved run" : "me 330 resolved run,n 740 worried run", [l[3], "chase " + (H.mode === "prey" ? "grass" : "split" + (DEAR.includes(H.tie) ? " dear" : ""))].filter(Boolean).join(","), H.land, l[4] || ""].join("|"); }
  /* the hunters of a village come in the way of their village (ui/hunterShots.js), and in an ordinary picture if one has seen that a short time ago (filmOf) */ if (b === "face" && H.e.h && H.film === 0) return drawOf(c, H, "fall"); if (b === "face" && H.e.h) { const l = W.fall[1].split("|"); return [l[0], l[1], "", "n 560 < cold,me 200 guarded", "shot hunters " + (wayOf(c, H.e.vid).scene || "mist") + " " + (H.film || "a"), H.land, l[4] || ""].join("|"); }
  /* somebody dangerous comes in their own way (ui/moves.js). Whoever is close to you just stands there */
  if (b === "face" && grand(H) && DEAR.includes(H.tie) && !H.e.id) { const l = W.fall[1].split("|"); return [l[0], l[1], "", "me 300 sad,n 700 < sad", "shot bond " + H.tie + " then", H.land, l[4] || ""].join("|"); }
  if (b === "face" && grand(H)) { const l = W.fall[1].split("|"); return [l[0], l[1], "", "n 500 " + (H.tie === "nemesis" ? "angry" : H.tie === "rival" ? "sly" : "cold") + ",me 860 < guarded", "shot move own", H.land, l[4] || ""].join("|"); } if (b === "face") return drawOf(c, H, "fall");
  if (/^bond/.test(b)) { const l = W.fall[1].split("|"); return [l[0], l[1], "", "me 300 sad,n 700 < sad", "shot bond " + H.tie + " " + b.slice(5), H.land, l[4] || ""].join("|"); }
  /* how it ends when it was worth telling. You were far too strong for them, or it was close */
  if (b === "end") { const l = W.fall[1].split("|"); return [l[0], l[1], "", "me 400 " + whoElse + ",n 700 < angry", H.e.lvl < power(c) - 14 ? "shot after" : (H.y + H.e.n.length) % 2 ? "shot sign @ after" : "shot blows won", H.land, l[4] || ""].join("|"); }
  /* they were better than you */ if (b === "beat") { const l = W.fall[1].split("|"); return [l[0], l[1], "", "me 340 resolved,n 700 < cold", "shot blows lost", H.land, l[4] || ""].join("|"); }
  if (b === "fall") { const l = W.fall[1].split("|"); return [l[0], l[1], l[2], whoElse || (DEAR.includes(H.tie) && H.tie !== "rival" ? "me 330 resolved,n 670 < sad" : /* both of them know what comes next, and have it in their hands */ "me 330 resolved ready,n 670 < " + (H.tie === "rival" ? "sly" : "cold") + " ready"), l[3], H.land, l[4] || ""].join("|"); }
  return place(key, /\bdear\b|^office/.test(key) ? base(c) : H.land); /* your own door is at home, and so is the archive */
}
export const sceneOfHunt = (c, H) => ({ cast: H.cast, y: H.y, k: "hunt:" + H.e.n + H.i, pl: H.pl });
const POOL = { trail: TRAIL, watch: WATCH, peril: PERIL, sign: PREY.sign, close: PREY.close };
export function stepNow(c) {
  const H = c.hunt; if (!H) return null; const [kind, k] = H.plan[Math.min(H.i, H.plan.length - 1)]; if (H.i >= H.plan.length) return null;
  if (kind === "run") { const R = wildOf(likeOf(c, H.land)).run; return H.mode === "prey" ? { kind, k, t: "They Are Behind You", q: words(c, H, "{n} is an hour behind you, then half an hour, and then you can hear {them}."), pic: drawOf(c, H, "run"), a: R.a.slice(0, 0).concat([["Take the dangerous path", "con", 0, "You take the way that every guide in this country warns about, and {n} loses a day.", "The warnings were right. You come out of it slowly, and {n} is waiting."], ["Turn around, and choose the place yourself", "int", 0, "If it has to be, then here. You have an hour to look at every stone.", "You choose well. {n} would have chosen the same place."], ["Run", "spd", 2, "In the evening there is nobody behind you anymore.", "In the evening {n} is still there."]]).map((q) => q.map((z) => (typeof z === "string" && z.length > 3 ? words(c, H, z) : z))) } : { kind, k, t: "The Chase", q: words(c, H, R.q), pic: drawOf(c, H, "run"), a: R.a.map((q) => q.map((z) => (typeof z === "string" && z.length > 3 ? words(c, H, z) : z))) }; }
  const S = kind === "omen" ? (H.again && wayOf(c, k).omen2) || wayOf(c, k).omen : POOL[kind].find((q) => q.k === k), /* the best answer is not always the first one */ turn = kind === "omen" ? (H.y || 0) % S.a.length : 0; return { kind, k, t: S.t, q: words(c, H, S.q), pic: drawOf(c, H, S.pic), a: S.a.slice(turn).concat(S.a.slice(0, turn)).filter((q) => { const o = q[5] || {}; return !o.clan || o.clan === c.clan; }).slice(0, 4).map((q) => [words(c, H, q[0]), q[1], q[2], words(c, H, q[3]), words(c, H, q[4]), q[5] || {}]) };
}
export function oddsOf(c, i) { const H = c.hunt, S = stepNow(c), a = S.a[i], need = H.e.lvl * 0.74 + 4 + a[2]; return Math.round(cl(60 + ((c.stats[a[1]] || 0) - need) * 1.15 + (S.kind === "run" ? H.near * 7 : H.near * 2) + H.know * 2 - H.heat * 3 + (H.cast.mine ? 4 : 0), 9, 93)); }
export function answer(c, L, i, force) {
  const H = c.hunt, S = stepNow(c), a = S.a[i], ok = force === undefined ? roll(oddsOf(c, i)) : force, o = a[5] || {}, x = ok ? o : o.bad || {}, add = (k, n) => { H[k] = (H[k] || 0) + (n || 0); };
  ["know", "edge", "near", "heat", "soft", "cold", "harm", "ready"].forEach((k) => add(k, x[k])); if (x.save) H.saved += 1; if (x.hurt) { H.hurt += x.hurt; c.health = Math.max(4, cl(c.health - x.hurt)); } if (S.kind === "run") { if (ok) H.near += 1; else if (H.mode === "prey") H.heat += 1; else H.late = 1; if (ok && H.mode === "prey") H.free = 1; }
  c.stats[a[1]] = cl((c.stats[a[1]] || 0) + (ok && roll(45) ? 1 : 0)); H.lines.push({ did: a[0], t: ok ? a[3] : a[4], k: ok ? "g" : "b", s: S.t }); H.was = { pic: S.pic, ok, t: S.t }; H.at = "said"; H.i += 1; return ok;
}
export const goOn = (c) => { const H = c.hunt; if (!H) return; H.at = H.i >= H.plan.length ? (H.late ? "late" : "face") : "ask"; if (H.at === "face") toFace(c); };
export const toFace = (c) => { c.hunt.at = "face"; filmOf(c, c.hunt); };
/* The large scene in which the hunter-nin of a village arrive (ui/hunterShots.js). It would be worth nothing if one saw it every time, so every village has to wait before it has its next one: some years, and longer if nobody else has come in between.
   Another village can always have one. Each of them has three versions, and they take turns. H.film: which one, or 0 for the ordinary picture. c.corpsSeen: { village: { y, n } } and last */
const REST = 4, AGAIN = 8;
export function filmOf(c, H) {
  if (!H.e.h || H.film !== undefined) return; const S = c.corpsSeen || (c.corpsSeen = {}), v = H.e.vid, x = S[v], wait = S.last === v ? AGAIN : REST; if (x && c.year - x.y < wait) { H.film = 0; return; } H.film = TAKE[((x ? x.n : (c.birthYear || 0) + v.length) + 0) % 3]; S[v] = { y: c.year, n: (x ? x.n : (c.birthYear || 0) + v.length) + 1 }; S.last = v;
}
export const advOf = (H) => { const n = (H.edge || 0) - (H.heat || 0) - (H.late ? 1 : 0); return n > 0 ? 1 : n < 0 ? -1 : 0; };
export const faceText = (c, H) => { if (H.e.h) { const h = H.e.h, W = WHY[(h.why || {}).k] || WHY.duty; return [wayOf(c, H.e.vid).come, whyText(c, H, W.say[(H.y + H.e.n.length) % W.say.length]), h.again ? "You know this voice. It is not the first time." : ""].filter(Boolean).join(" "); } const l = FACE[H.mode === "prey" ? "hunter" : H.tie] || FACE.stranger, m = grand(H) && !H.e.id && H.mode !== "prey", then = m && BONDS.then[H.tie], see = m && !then ? seenOf(c, targetOf(c, H)) : "", k = H.e.n.length; return [see, then && words(c, H, then[k % then.length]), words(c, H, l[k % l.length])].filter(Boolean).join(" "); };
/* who they are, written over the picture of a large moment (modals/stage.jsx) */
export const cardOf = (c, H) => { if (!grand(H)) return null; const p = targetOf(c, H), b = H.mode === "prey" ? null : nameOf(c, p); return { n: H.e.n, by: H.e.id ? namedTitle(c, H.e.id) : b && b.n, why: b && b.why, tier: tierOf(H.e.lvl), vid: H.e.vid, prey: H.mode === "prey" }; };
export const fallPic = (c, H) => drawOf(c, H, "face"); export const fallText = (c, H) => (H.e.h ? "" : words(c, H, wildOf(likeOf(c, H.land)).fall[0]) + " ");
/* whether somebody can be talked to. People of the story have their own reasons */
const PULL = { friend: 30, kin: 30, pupil: 26, sensei: 18, rival: 14, home: 10, nemesis: -12, stranger: 0, hunter: 4 };
export const talkOdds = (c, H) => (H.e.id ? 0 : Math.round(cl(16 + (PULL[H.tie] || 0) + H.soft * 14 + (c.stats.int || 0) * 0.14 + (leaning(c).kind || 0) * 1.6 + (H.saved ? 6 : 0) - H.harm * 6 + (H.mode === "prey" ? 0 : softer(targetOf(c, H))) - H.e.lvl * 0.1, 4, 82)));
const CAST = (H) => ({ cast: H.cast, y: H.y, k: "hunt:" + H.e.n });
/* people remember how you behaved on the way */
function wake(c, L, H) {
  if (H.saved) { likeFolk(c, H.land, 5 * H.saved, "you saved people near " + H.pl); moved(c, "kind", 0.5, "You helped people near " + H.pl + " while you were after somebody"); if (!c.rogue) c.standing = cl((c.standing || 0) + 2); }
  if (H.harm) { likeFolk(c, H.land, -5 * H.harm, "people died near " + H.pl + " while you were hunting"); if (!c.rogue) c.standing = cl((c.standing || 0) - 2); } if (H.cold) { likeFolk(c, H.land, -3, "you ran past people who needed help near " + H.pl); moved(c, "kind", -0.5, "You left people near " + H.pl + " to others, because you were after somebody"); }
}
const KINPIC = { d: "land village|gray||me 300 grief,kin 640 < grief||p|rain", t: "land village|gray||me 280 thinking,kin 640 < worried|pot 700 398 40|p|", h: "land village|day||me 240 content,n 520 relieved,kin 640 < relieved||p|" };
/* what came of it: a picture of the place, of what happened there, and of what came afterward */
export function ending(c, L, res) {
  const H = c.hunt; if (!H) return; const own = !["stranger", "hunter", "nemesis"].includes(H.tie), T = (l) => words(c, H, pick(l)), F = []; c.hunt = null;
  const fall = (who) => drawOf(c, H, "fall", who), say = (k) => T(own && ENDS[k + "Own"] ? ENDS[k + "Own"] : ENDS[k]);
  const PIC = { dead: fall("n 560 asleep down,me 400 " + (own ? "grief kneel" : "thinking")), taken: fall("n 600 < " + (own ? "sad" : "guarded") + " bound,me 340 resolved"), away: fall("me 420 angry"), lost: fall("me 420 pain down,n 700 cold"), gone: drawOf(c, H, "den").replace(/,n 570 < rest/, "").replace("kneel", ""), gave: fall("n 620 < tired kneel,me 340 rest"), home: fall("n 640 < sad low,me 360 tender open"), letgo: fall("n 760 thinking,me 330 rest"), spared: fall("n 620 < tired kneel,me 340 resolved"), talked: fall("n 650 < sad brow,me 340 relieved"), quit: drawOf(c, H, "run").replace(/ run,n 740 worried run/, "") }[res];
  if (!own && ["dead", "taken"].includes(res) && grand(H)) F.push({ txt: words(c, H, pick(AFTER.grand[H.e.lvl < power(c) - 14 ? "easy" : "hard"])), pic: drawOf(c, H, "end", res === "dead" ? "cold" : "resolved"), k: "e" });
  /* the mask breaks */ if (H.e.h && ["dead", "taken", "away", "talked"].includes(res)) F.push({ txt: res === "talked" ? whyText(c, H, "{n} takes off the mask before leaving. “So that you know who it was,” {n.they} says.") : whyText(c, H, FACES_UNDER[(H.e.h.why || {}).k !== "duty" ? (H.e.h.why || {}).k : own ? (H.tie === "home" ? "home" : "known") : "duty"] || FACES_UNDER.duty), pic: drawOf(c, H, "fall", "me 330 resolved,n 640 < " + (res === "talked" ? "tired bare" : "pain bare kneel")), k: "n" });
  if (res === "lost" && grand(H)) F.push({ txt: words(c, H, pick(AFTER.beat)), pic: drawOf(c, H, "beat"), k: "b" });
  /* somebody of yours: one picture that is only about the two of you */ const B = own && grand(H) && H.tie !== "home" && !H.e.id && H.mode !== "prey" ? { dead: "last", away: "hand", letgo: "hand", gave: "taken", home: "taken" }[res] : null;
  const only = () => F.push({ txt: words(c, H, pick(BONDS[B])), pic: drawOf(c, H, "bond-" + B), k: res === "dead" || B === "hand" ? "n" : "g" }); if (B && B !== "last") only();
  if (B && res === "home") F.push({ txt: words(c, H, pick(BONDS.road)), pic: drawOf(c, H, "bond-road"), k: "g" }); else if (res !== "beaten") F.push({ txt: (["gone", "quit"].includes(res) ? "" : words(c, H, wildOf(likeOf(c, H.land)).fall[0]) + " ") + say(res), pic: PIC, k: ["lost", "gone", "away"].includes(res) ? "b" : res === "dead" ? "n" : "g" });
  if (B === "last") only();
  const kinK = { dead: "kinDead", taken: "kinTaken", gave: "kinTaken", home: "kinHome" }[res]; if (H.cast.kin && kinK && !c.rogue) F.push({ txt: T(AFTER[kinK]), pic: KINPIC[{ kinDead: "d", kinTaken: "t", kinHome: "h" }[kinK]].replace("|p|", "|" + (exists(c, H.e.vid) ? H.e.vid : c.village) + "|"), k: "n" });
  else if (H.harm) F.push({ txt: T(AFTER.harm), pic: place("grave|gray||me 200 sad,man 480 grief,oldw 620 < grief,man2 760 < sad|", H.land), k: "b" }); else if (H.cold) F.push({ txt: T(AFTER.cold), pic: place("land village|day||me 260 thinking,woman 620 < angry,old 740 < guarded|", H.land), k: "b" }); else if (H.saved) F.push({ txt: T(AFTER.saved), pic: place("land village|day||me 320 content,w 620 < glad,child 740 < glad|basket 520 398 56|", H.land), k: "g" });
  if (F.length) cut(c, { k: "hunt", t: H.mode === "prey" ? "The hunters" : up(firstName(H.e.n)), head: (VILLAGES.find((v) => v.id === H.land) || {}).land || "", s: CAST(H), frames: F }); wake(c, L, H);
}
export function quitHunt(c, L) { const H = c.hunt; if (!H) return; const begun = H.i > 0; if (H.late) { ending(c, L, "gone"); P(L, H.e.n + " escaped from you near " + H.pl + ", and is still wanted.", "b"); } else if (begun) { ending(c, L, "quit"); P(L, "You gave up the hunt for " + H.e.n + " near " + H.pl + ".", "n"); } else { c.hunt = null; } }
/* the end without a fight. how: "talk" or "letgo" */
export function faceDo(c, L, how) {
  const H = c.hunt, p = targetOf(c, H), real = !H.e.id && all(c).includes(p); if (!H) return null;
  if (how === "run") { if (H.free || roll(cl(40 + ((c.stats.spd || 0) - H.e.lvl * 0.7) * 1.2 + H.near * 8, 10, 92))) { ending(c, L, "quit"); c.cuts = (c.cuts || []).slice(0, -1); if (!c.cuts.length) delete c.cuts; c.huntersBeaten = (c.huntersBeaten || 0) + 1; P(L, (H.e.h && !H.e.h.own ? "Hunters from " + vName2(H.e.vid) : "Hunters from your old village") + " were after you near " + H.pl + ", led by " + H.e.n + ". You got away without a fight.", "g"); return "free"; } H.at = "face"; H.heat += 1; H.tried = 1; H.lines.push({ did: "Run", t: words(c, H, "{n} is faster. This place is as good as any other."), k: "b" }); return "caught"; }
  if (how === "letgo") { moved(c, "kind", 0.7, "You had found " + H.e.n + " and let " + (H.e.g === "f" ? "her" : "him") + " go"); if (real) { remember(c, p.name, "You found me near " + H.pl + ", and let me go", 7); if (p.rel !== undefined) p.rel = cl(p.rel + 12); if (p.rv && !p.rv.over) { p.rv.heat = cl((p.rv.heat || 0) - 26); } p.owes = p.owes || c.year; } note(c, "spared", { who: H.e.n }); ending(c, L, "letgo"); P(L, "You had found " + H.e.n + " near " + H.pl + ", and let " + (H.e.g === "f" ? "her" : "him") + " go. In your report it says that the tracks ended at the river.", "g"); return "letgo"; }
  if (!roll(talkOdds(c, H))) { H.tried = 1; H.lines.push({ did: H.mode === "prey" ? "Talk" : "Say: “It can end here”", t: words(c, H, pick(["“I believe you,” says {n}. “It doesn't change anything.”", "{n} lets you finish, and thinks about it. Then {they} shakes {their} head.", "“Ten years ago I would've said yes,” says {n}. “It's too late for that.”"])), k: "b" }); return "no"; }
  moved(c, "trust", 0.7, "You talked to " + H.e.n + " near " + H.pl + " instead of fighting"); if (H.mode === "prey") { if (real) { remember(c, p.name, "I let you go near " + H.pl, 4); if (p.rel !== undefined) p.rel = cl(p.rel + 6); } c.huntersBeaten = (c.huntersBeaten || 0) + 1; ending(c, L, "talked"); P(L, (H.e.h && !H.e.h.own ? "Hunters from " + vName2(H.e.vid) : "Hunters from your old village") + " found you near " + H.pl + ". " + H.e.n + " led them, and let you go after you had talked. The report says that you have drowned.", "e"); return "talked"; }
  if (!c.rogue) ask("broughtBack", c, L, H.e.n); const back = real && !c.rogue && ["friend", "kin", "pupil", "sensei", "rival", "home"].includes(H.tie) && (p.vid || c.village) === c.village && p.b !== undefined;
  if (back) { everyPeer(c).concat(c.gone || [], c.strays || []).filter((q) => q && q.name === p.name).forEach((q) => { q.rogue = false; q.st = null; q.back = c.year; q.why = undefined; }); if (p.rv) p.rv.over = c.year; if (p.rel !== undefined) p.rel = cl(p.rel + 22); if (p.log) jot(c, p, "came home with " + c.name, "home"); remember(c, p.name, "You came after me, and brought me home", 10); c.strays = (c.strays || []).filter((q) => q.name !== p.name); overBounty(c, { name: p.name }, "away"); c.bounties = (c.bounties || []).filter((b) => b.name !== p.name); ending(c, L, "home"); P(L, "You talked to " + p.name + " near " + H.pl + ", and brought " + (H.e.g === "f" ? "her" : "him") + " home. The council has forgiven " + (H.e.g === "f" ? "her" : "him") + " because you vouched for it.", "e"); newsItem(c, p.name + " has come back to " + vName2(c.village) + " of " + (H.e.g === "f" ? "her" : "his") + " own free will, together with " + c.name + ".", "THE VILLAGES", true); return "home"; }
  const pay = Math.round((H.e.pay || (H.e.id ? H.e.lvl * H.e.lvl * 70 : worthOf(targetOf(c, H)))) * 1.25 / 1000) * 1000; c.ryo += pay; if (!c.rogue) c.standing = cl((c.standing || 0) + 7); if (real && !(c.wantedL || []).includes(p)) { p.st = "held"; p.heldY = c.year; if (p.rv) p.rv.over = null; } const b = (c.bounties || []).find((q) => q.name === H.e.n); if (b) { overBounty(c, b, "taken"); c.bounties = c.bounties.filter((q) => q !== b); } if (c.notable && c.notable[H.e.vid]) c.notable[H.e.vid] = c.notable[H.e.vid].filter((q) => q !== p); ending(c, L, "gave"); P(L, H.e.n + " gave up near " + H.pl + " after you had talked, and came back with you alive. +" + money(pay), "e"); return "gave";
}
/* the fight at the end of it: [key, ctx, adv, text, forced], for startBattle */
export function fightOf(c, how) {
  const H = c.hunt, e = H.e, p = targetOf(c, H), known = H.know > 0, boss = bossFor(c, p, { known, hunter: H.mode === "prey" }), way = H.mode === "prey" && e.h ? { k: wayOf(c, e.vid).trick.k, by: "e", ready: H.ready > 0 ? 1 : 0 } : H.mode === "hunt" && c.hunter && H.near + H.edge > 0 ? { k: wayOf(c, c.hunter.vid).trick.k, by: "p" } : null, base = { hunt: 1, ...(way ? { way } : {}), known, vid: H.land, wild: likeOf(c, H.land), how, boss, who: e.n, g: e.g }, adv = advOf(H), t = words(c, H, "{N}, near {pl}. ") + (adv > 0 ? "You have chosen the moment." : adv < 0 ? "You have been expected." : "Nobody has an advantage.");
  if (e.id) return [e.id, { type: "named", id: e.id, mean: how === "kill", ...base, ...(e.src === "org" ? { org: true } : {}) }, adv, t, null];
  const key = e.key || (e.lvl >= 66 ? "missing" : e.lvl >= 48 ? "jonin" : e.lvl >= 34 ? "hunter" : e.lvl >= 24 ? "chunin" : "genin"), f = { name: e.n, title: H.mode === "prey" ? (H.e.h ? "Hunter-nin" : "Tracker") + " of " + vName2(H.e.vid || c.village) : nameOf(c, p) ? up(nameOf(c, p).n) : (e.rank ? e.rank + "-rank missing-nin" : "Wanted"), same: p.fights || null, saw: p.saw || null, look: p.look || null, ...(p.look && !e.h ? { of: { ...p, age: p.age || (p.b ? c.year - p.b : 30) } } : {}), g: e.g, ...(e.h ? { garb: { vid: e.vid, kind: e.h.kind }, desc: "One of " + wayOf(c, e.vid).n + " of " + vName2(e.vid) + "." } : {}) };
  return e.src === "board" ? [key, { type: "bounty", name: e.n, lvl: e.lvl, ...base }, adv, t, f] : [key, { type: "book", st: e.st, lvl: e.lvl, ...base, how: H.mode === "prey" ? "kill" : how }, adv, t, f];
}
provide("prey", (c) => startPrey(c));
provide("huntFought", (c, L, b, x) => {
  const H = c.hunt; if (!H || !x || !x.hunt) return; const p = targetOf(c, H); if (c.alive === false) { c.hunt = null; return; } if (!b.win) { ending(c, L, "lost"); return; }
  if (c.dilemma === "beaten") { ending(c, L, "beaten"); return; } const dead = H.e.id ? isDead(c, H.e.id) : p.alive === false, held = H.e.id ? isHeld(c, H.e.id) : p.st === "held";
  if (H.mode === "prey") c.huntersBeaten = (c.huntersBeaten || 0) + 1; else if ((dead || held || H.e.src === "board") && !c.rogue) ask("broughtBack", c, L, H.e.n); ending(c, L, H.e.src === "board" ? (x.how === "take" ? "taken" : "dead") : dead ? "dead" : held ? "taken" : x.how === "spare" ? "spared" : "away");
});
/* a hunt that nobody goes on with is over when the year turns */
onYear("hunt", (c, L) => { if (c.hunt && c.hunt.y < c.year) { const n = c.hunt.e.n; c.hunt = null; P(L, "The trail of " + n + " has gone cold.", "n"); } });
