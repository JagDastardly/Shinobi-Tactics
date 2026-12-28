/* Eyes that were somebody else's. A pair can be taken from somebody you have killed, left to you by somebody who died, bought,
   or kept by the family. They wait in c.vials until they are transplanted, returned or sold, and they remember whose they were:
     c.vials: [{ id, t, lv, mk, power, seed, from, clan, kin, how: "taken" | "given" | "bought" | "kept", y }]
   Taking or buying a pair leaves a debt: c.eyeDebts: [{ clan, from, how, y, paid }]. After two years the clan sends somebody for it (systems/watched.js).
   To hunt somebody for their eyes, a later system needs only eyesIn(person) to see what they have and take(c, L, person, "taken").
   An eye that has been put in is c.eye.graft: { from, how, y, born: false when there was no eye like it there before } */
import { sibsOf } from "../core/kin.js";
import { P, cl, money, pick, roll, rr } from "../core/helpers.js";
import { hasTime, spendTime } from "../core/time.js";
import { EYE_POWERS } from "../data/mangekyo.js";
import { EYE_STAGE, eyeShow } from "../powers/eyes.js";
import { MOVES } from "../data/jutsu.js";
import { newsItem } from "../data/shinobi.js";
import { carries, gets, sealOf } from "../data/eyeSeals.js";
import { isWoman } from "../data/looks.js";
import { addTitle } from "../world/kagelines.js";
import { chron } from "../world/chronicle.js";
import { eyePower } from "./mangekyo.js";
import { GEAR_BONUS, ask, onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

const HOUSE = { Uchiha: "Sharingan", Hyuga: "Byakugan" }; const last = (n) => String(n || "").split(" ").pop(); const sum = (n) => String(n || "").split("").reduce((a, x) => a + x.charCodeAt(0), 0);
export const vials = (c) => c.vials || []; export const vialName = (v) => (v.mk ? "Mangekyo Sharingan" : v.t);
/* Whoever belongs to the branch house of the Hyuga has a seal on the brow, and it destroys the eyes when they die (data/eyeSeals.js, systems/keeps/house.js). Only the small
   main house is without it. c: whose life it is, because your own family is in the same house as you, and somebody in it can have ended the seal */
const MAIN_HOUSE = ["Hiashi Hyuga", "Hinata Hyuga", "Hanabi Hyuga"], clanIn = (p) => (HOUSE[p.clan] ? p.clan : last(p.name));
export function sealedEyes(p, c) {
  if (!p || clanIn(p) !== "Hyuga" || MAIN_HOUSE.includes(p.name)) return false; let main = sum(p.name) % 100 < 18;
  if (c) { if ((c.clanHeads || {}).Hyuga === p.name) return false; if (c.clan === "Hyuga" && c.keep) { if (c.keep.free) return false; if ([c.spouse, c.sibling, (c.parents || {}).f, (c.parents || {}).m].concat(c.sibs || [], c.kids || []).some((q) => q && q.name === p.name)) main = c.keep.h === "main"; } }
  const s = sealOf("Hyuga"); return gets(s, carries(s, { main }), {}) === "none";
}
/* what eyes can be taken from somebody who is dead, or null. Worked out from who they are, so that it is the same every time it is asked */
export function eyesIn(p, c) {
  if (!p || p.eyesGone) return null; const clan = clanIn(p), t = HOUSE[clan]; if (!t || /^Kakashi/.test(p.name || "") || sealedEyes(p, c)) return null; const lvl = p.lvl || (p.age ? Math.min(80, p.age * 2) : 40);
  if (t === "Byakugan") return { t, lv: 1, mk: false, clan, from: p.name }; if (lvl < 30) return null; const mk = lvl >= 85 || !!p.mangekyo, n = sum(p.name); return { t, lv: lvl >= 60 ? 3 : 2, mk, power: mk ? EYE_POWERS[n % EYE_POWERS.length].id : null, seed: n, clan, from: p.name };
}
const debt = (c, v, how) => { c.eyeDebts = (c.eyeDebts || []).concat([{ clan: v.clan, from: v.from, how, y: c.year }]); };
export function keep(c, v, how, kin) { const x = { ...v, id: "v" + c.year + "-" + rr(100, 99999), how, kin: !!kin, y: c.year }; c.vials = vials(c).concat([x]); return x; }
/* p: anybody eyesIn can see. This is the way in for hunting */
export function take(c, L, p, how) {
  const v = eyesIn(p, c); if (!v) return null; p.eyesGone = true; const x = keep(c, v, how, false); if (how !== "taken") return x; debt(c, v, how); ask("clanHears", c, v.clan, "You took the eyes of " + p.name, -16); c.darkDeeds = (c.darkDeeds || 0) + 1; c.infamy = cl((c.infamy || 0) + 12); const seen = !c.rogue && roll(40);
  P(L, "You took " + p.name + "'s eyes, and have put them into a jar of salt water." + (seen ? " Somebody saw you doing it." : ""), "b"); if (seen) { c.standing = cl((c.standing || 0) - 14); newsItem(c, "The body of " + p.name + " has been found without its eyes. The " + v.clan + " clan is asking who was there.", "BINGO BOOK", true); } return x;
}
/* ---- where they come from ---- */
provide("eyeSpoils", (c, b, kills0, L) => { if (!b || !b.win || (c.kills || 0) <= kills0 || c.age < 12 || c.canonId || !b.e || (b.e.bound || b.e.left)) return; const who = { name: b.e.name, lvl: b.e.lvl, clan: b.e.clan }, v = eyesIn(who, c);
  if (!v && sealedEyes(who, c) && L) { const g = isWoman(b.e.name) ? "her" : "his"; P(L, b.e.name + " belonged to the branch house of the Hyuga. The seal on " + g + " brow has destroyed " + g + " eyes, so nobody can take them.", "n"); }
  if (v) queueScene(c, "eye:spoils", { id: b.e.name, v: { name: b.e.name, lvl: b.e.lvl, clan: b.e.clan } }); });
const close = (c) => [].concat(c.team || [], c.gone || [], c.kids || [], c.spouse || [], sibsOf(c), c.students || [], c.formerStudents || [], c.sensei || []).filter(Boolean);
onYear("eyes that were left to you", (c) => { if (c.watching || c.alive === false || c.canonId || c.age < 14) return; const seen = c.eyesSeen || []; for (const p of close(c)) { if (p.alive !== false && !p.dead) continue; if (seen.includes(p.name)) continue; c.eyesSeen = (c.eyesSeen || []).concat([p.name]); const v = eyesIn(p, c); if (!v || (p.rel || 0) < 55) continue; queueScene(c, "eye:left", { id: p.name, v: { ...v } }); return; } });
export const PRICE = 250000; export const canSeek = (c) => !!c.rogue || (c.infamy || 0) >= 25; export const seekOdds = (c) => Math.round(cl(20 + (c.infamy || 0) * 0.3 + (c.rogue ? 10 : 0), 10, 60));
export function seekEyes(c, L) {
  c.yr = c.yr || {}; if (!canSeek(c) || c.yr.eyes || c.ryo < PRICE || !spendTime(c, "people")) return false; c.yr.eyes = 1; if (!roll(seekOdds(c))) { P(L, "You waited behind a noodle shop for three nights, but the seller did not come.", "n"); return true; } c.ryo -= PRICE; const by = Math.random() < 0.12, n = rr(1, 9999), mk = !by && Math.random() < 0.12;
  const v = keep(c, { t: by ? "Byakugan" : "Sharingan", lv: by ? 1 : mk ? 3 : rr(1, 3), mk, power: mk ? pick(EYE_POWERS).id : null, seed: n, from: null, clan: by ? "Hyuga" : "Uchiha" }, "bought", false); debt(c, v, "bought"); P(L, "A woman sold you a " + vialName(v) + " for " + money(PRICE) + ". She did not tell you whose eyes they were.", "b"); return true;
}
/* ---- what can be done with them ---- */
const own = (c) => (c.eye && c.eye.t) || null; const strong = (c) => c.clan === "Senju" || c.clan === "Uzumaki" || !!c.senjuCells;
export const surgeon = (c) => (c.specialty === "med" ? 0 : 60000);
export function graftBlock(c, v) { const e = c.eye || {}; if (c.age < 12) return "You are too young"; if (e.rinnegan || e.rinne || e.tenseigan || (own(c) && !["Sharingan", "Byakugan"].includes(own(c)))) return "These eyes would be weaker than yours"; if (own(c) && own(c) !== v.t) return "You already have eyes of another kind"; if (v.t === "Byakugan" && own(c)) return "You already have a Byakugan"; if (e.eternal) return "Your eyes do not need it"; if (e.mangekyo && !v.mk) return "These eyes would be weaker than yours"; if (own(c) && !v.mk && !e.mangekyo && v.lv <= (e.lv || 0)) return "These eyes would be weaker than yours"; if (c.ryo < surgeon(c)) return "You cannot pay a surgeon"; if (!hasTime(c, "own")) return "No Training actions left this year"; return null; }
export const graftOdds = (c, v) => Math.round(cl(52 + (c.specialty === "med" ? 14 : 0) + ((c.stats.con || 0) - 50) * 0.2 + (v.kin ? 18 : own(c) ? 10 : 0) + (strong(c) ? 10 : 0) - (c.year - v.y > 15 ? 8 : 0), 15, 92));
/* what it would do, in words, before anybody decides */
export function graftSay(c, v) { const e = c.eye || {}; if (!own(c)) return v.t === "Byakugan" ? "Gives you a Byakugan in one eye. It uses up some of your chakra all the time." : "Gives you " + (v.mk ? "a Mangekyo Sharingan" : "a Sharingan") + " in one eye. It uses up some of your chakra all the time."; if (e.mangekyo) return v.kin ? "Becomes an Eternal Mangekyo. Your blindness stops for good." : "Clears your blindness for now and replaces your second eye's power. A small chance to become Eternal."; return v.mk ? "Gives you a Mangekyo before your own eyes are ready for one." : "Your Sharingan becomes a " + ["", "one", "two", "three"][v.lv] + "-tomoe Sharingan."; }
const know = (c, j) => { if (j && MOVES[j] && !c.jutsu.includes(j)) c.jutsu.push(j); };
export const ETERNAL_ODDS = 25;
export function graft(c, L, id) {
  const v = vials(c).find((x) => x.id === id); if (!v || graftBlock(c, v) || !spendTime(c, "own")) return false; c.ryo -= surgeon(c); const odds = graftOdds(c, v); c.vials = vials(c).filter((x) => x.id !== id); const whose = v.from ? v.from + "'s" : "a stranger's";
  if (!roll(odds)) { c.health = cl(c.health - rr(16, 28), 5, 100); if (c.eye && c.eye.mangekyo) c.eye.blind = cl((c.eye.blind || 0) + 12); P(L, "Your body rejected the new eye, and the surgeon had to take it out again. The eye is lost.", "b"); return true; }
  c.health = cl(c.health - rr(4, 10), 5, 100); const p = eyePower(v.power), had = own(c); let e = c.eye, title = vialName(v), said = "", unlock = [];
  if (!had) { e = c.eye = { t: v.t, lv: v.lv, mangekyo: !!v.mk, eternal: false, rinnegan: false, tenseigan: false, blind: 0, heart: 0, edge: 0, hist: [], power: v.power || null, powerName: p ? p.n : null, seed: v.seed, side: "left", mkAt: v.mk ? c.age : null }; for (let i = 1; i <= (v.t === "Sharingan" ? v.lv : 0); i++) EYE_STAGE[i].unlock.forEach((j) => { if (MOVES[j]) { know(c, j); unlock.push(j); } }); c.stats[v.t === "Byakugan" ? "con" : "gen"] = cl(c.stats[v.t === "Byakugan" ? "con" : "gen"] + 5); said = "You opened the new eye, and everything on that side was very sharp and a little too bright."; }
  else if (e.mangekyo) { const ever = v.kin || roll(ETERNAL_ODDS); e.blind = 0; e.blindDone = false; if (ever) { e.eternal = true; know(c, "Perfect Susanoo"); unlock.push("Perfect Susanoo"); addTitle(c, "Eternal Mangekyo"); title = "Eternal Mangekyo Sharingan"; } if (!v.kin || !e.power2) { e.power2 = v.power && v.power !== e.power ? v.power : e.power2; e.eye2At = c.age; } said = ever ? "The two patterns ran together and locked. You can see to the end of the valley." : "You can see again. It will not last forever."; }
  else { e.lv = Math.max(e.lv || 0, v.lv); if (v.mk) Object.assign(e, { mangekyo: true, power: v.power, powerName: p ? p.n : null, seed: v.seed, side: e.side || "left", mkAt: c.age }); said = "You kept them shut for nine days. On the tenth day you could see the grain of the wood in the ceiling."; }
  if (p && [e.power, e.power2].includes(v.power)) { know(c, p.j); unlock.push(p.j); } e.graft = { from: v.from, how: v.how, y: c.year, born: !!had }; if (!e.seed) e.seed = v.seed; P(L, said, "e"); chron(c, { txt: c.name + " was given " + whose + " eyes" + (title !== v.t ? ", and has the " + title : "") + ".", cat: "legend", line: c.name });
  if (e.t === "Sharingan") eyeShow(c, { stage: e.eternal ? "emk" : e.mangekyo ? "mk" : "t" + e.lv, lv: e.lv, mk: e.mangekyo ? e.power : null, mk2: e.power2, seed: e.seed, k: "graft", head: v.from ? v.from.toUpperCase() + "'S EYES" : "SOMEBODY ELSE'S EYES", title, story: said, gains: [], unlock, btn: "OPEN YOUR EYES", btn2: null, dh: 0 }); return true;
}
export function giveBack(c, L, id) { const v = vials(c).find((x) => x.id === id); if (!v) return false; c.vials = vials(c).filter((x) => x.id !== id); const d = (c.eyeDebts || []).find((x) => !x.paid && x.clan === v.clan && x.from === v.from); if (d) d.paid = c.year; c.standing = cl((c.standing || 0) + (v.how === "taken" ? 4 : 8)); if (!v.kin) ask("clanHears", c, v.clan, v.from ? "You gave us back the eyes of " + v.from : "You gave us back a pair of eyes that somebody had stolen", 10); P(L, v.kin ? "You buried the eyes in the family grave." : "You gave the eyes back to the " + v.clan + ". They thanked you, and did not ask how you got them.", "g"); return true; }
export const worth = (v) => (v.mk ? 400000 : v.t === "Byakugan" ? 160000 : 70000 + (v.lv || 1) * 40000);
export function sellEyes(c, L, id) { const v = vials(c).find((x) => x.id === id); if (!v || !canSeek(c)) return false; c.vials = vials(c).filter((x) => x.id !== id); c.ryo += worth(v); c.darkDeeds = (c.darkDeeds || 0) + 1; c.infamy = cl((c.infamy || 0) + 6); P(L, "You sold the eyes for " + money(worth(v)) + " to somebody who did not give a name.", "b"); return true; }
const body = (s) => s.v || { name: s.id || s.name || "Ren Uchiha", lvl: 60, clan: "Uchiha" }; const pair = (s) => (s.v && s.v.t ? s.v : eyesIn(body({ ...s, v: null }))) || { t: "Sharingan", lv: 2, mk: false, clan: "Uchiha", from: s.id };
scenes({
  "eye:spoils": { who: false, head: "AFTER THE FIGHT", t: (c, s) => body(s).name + "'s eyes", d: (c, s) => { const v = eyesIn(body(s)) || pair({}); return body(s).name + " is dead, and has a " + vialName(v) + ". You could take the eyes. They can be transplanted, sold, or given back to the clan."; },
    a: (c, s) => [{ t: "Take the eyes", s: "The " + (eyesIn(body(s)) || pair({})).clan + " clan will not forgive it. " + (c.rogue ? "" : "4 in 10 that somebody sees you."), e: (q, L, x) => { if (!take(q, L, body(x), "taken")) P(L, "Somebody else had already taken the eyes.", "n"); } }, { t: "Leave them", s: "Send word to the clan. They will remember who did.", e: (q, L, x) => { q.standing = cl((q.standing || 0) + 3); ask("clanHears", q, (pair(x) || {}).clan, "You left the eyes of " + body(x).name + " where they were, and told us", 6); P(L, "You did not touch the eyes, and told the clan where they can find the body. Whoever of them you know thinks better of you now.", "g"); } }] },
  "eye:left": { who: false, head: "A LETTER", t: (c, s) => (s.id || "Somebody") + " left you " + (isWoman(s.id || "") ? "her" : "his") + " eyes", d: (c, s) => "It was written down and signed, a long time ago. " + (isWoman(s.id || "") ? "She" : "He") + " wanted you to have them. It is a " + vialName(pair(s)) + ".",
    a: () => [{ t: "Keep them", s: "They can be transplanted later, or returned to the clan.", e: (q, L, x) => { keep(q, pair(x), "given", last(x.id) === last(q.name) && (last(x.id) === q.clan || !!((q.kids || []).concat(q.sibling || []).find((p) => p && p.name === x.id)))); P(L, "You are keeping the eyes in a jar on the highest shelf.", "n"); } }, { t: "Bury them", s: "With the rest of them.", e: (q, L) => { P(L, "You buried the eyes with the body.", "g"); } }] },
});
/* a borrowed eye never switches off. Somebody born to it, or with enough life in them, feels it less */
GEAR_BONUS.push((c, k) => { const g = c.eye && c.eye.graft; return g && !g.born && k === "ck" ? (strong(c) ? -8 : -18) : 0; });
/* borrowed eyes do not run in the family. A Mangekyo that was yours is kept for the next one */
onHeir("eyes that are kept", (old, nc) => {
  const e = old.eye || {}; if (e.graft && !e.graft.born && nc.eye && !(nc.kg && HOUSE[nc.clan])) nc.eye = null; nc.vials = vials(old).map((v) => ({ ...v })); nc.eyeDebts = (old.eyeDebts || []).filter((d) => !d.paid).slice(-6);
  if (e.t === "Sharingan" && e.mangekyo && !e.rinnegan && !old.canonId && nc.eye && nc.eye.t === "Sharingan") keep(nc, { t: "Sharingan", lv: 3, mk: true, power: e.power2 || e.power, seed: e.seed || sum(old.name), from: old.name, clan: old.clan }, "kept", true);
});
