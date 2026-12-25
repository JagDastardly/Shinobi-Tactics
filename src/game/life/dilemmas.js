/* Things that happen to you */
import { lift, studentAge } from "../core/grown.js";
import { ask } from "../systems/registry.js";
import "../data/missions.js"; /* load order: keep this line first */
import { MOVES } from "../data/jutsu.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { CRISIS_BACKERS, chron, crisisBack, relOf, treatyDefend } from "../world/chronicle.js";
import { landOf } from "../world/lands.js";
import { disasterRelief, ironCrisisResolve, momentOf, rumour, secretPublish, vendettaEnd } from "../world/consequences.js";
import { grudgeOf, remember, rememberVillage } from "../world/memory.js";
import { HARD_QS, hardQDecide } from "../world/minds.js";
import { civilSide, scarAdd, scarOf } from "../world/legacy.js";
import { beatenKill, beatenTake } from "../clans/clanwar.js";
import { beatenEnd, forceOdds, holdOdds, talkOdds, teaches } from "../systems/beaten.js";
import { feudWon } from "../systems/feud.js";
import { addTitle } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { SURNAMES } from "../data/lore.js";
import { P, cl, givenName, learn, money, pick, power, roll, rr } from "../core/helpers.js";
import { door } from "../core/growth.js";
import { lucky, luckyRange } from "../core/luck.js";


/* ============================ THINGS THAT HAPPEN TO YOU ============================ */
/* not stat rolls — decisions, with the kind of consequence you carry for years. */
export const DILEMMAS = [
  /* ---- the ones the world forces on you, never rolled at random ---- */
  { id: "crisis", w: () => false, t: (c) => "Who holds the Kage's office",
    d: (c) => { const k = (c.crises || []).find((x) => !x.done && x.vid === ((c.dilemmaCtx || {}).vid)); return k ? "The seat of " + vName2(k.vid) + " is contested. " + k.cands.map((x) => x.n + " has " + CRISIS_BACKERS[x.k]).join("; ") + ". People keep asking you, in corridors, which of them you are for." : "The crisis is already over."; },
    a: [
      { t: "Back the council's choice", e: (c, L) => crisisBack(c, L, "council") },
      { t: "Back the daimyo's candidate", e: (c, L) => crisisBack(c, L, "daimyo") },
      { t: "Back the clans' candidate", e: (c, L) => crisisBack(c, L, "clans") },
      { t: "Back the one the crowd wants", e: (c, L) => crisisBack(c, L, "people") },
      { t: "Stay out of it", e: (c, L) => { P(L, "You did not take a side. Both families have noticed that you did not help them.", "n"); } },
    ] },
  { id: "lastcall", w: () => false, t: (c) => "One last time",
    d: (c) => "You are " + c.age + ". A runner came to your door before dawn: " + pick(["a beast is loose on the northern road", "an S-rank missing-nin is inside the walls", "the border fort has gone silent", "the Kage is missing"]) + ", and the village is asking for you by name. They know how old you are. They asked anyway.",
    a: [
      { t: "Answer it", e: (c, L) => { if (lucky(c, cl(40 + (power(c) - 60) * 1.5, 15, 90))) { c.standing = cl(c.standing + 15); addTitle(c, "Answered the last call"); chron(c, { cat: "villages", line: c.name, big: true, txt: "At " + c.age + ", " + c.name + " answers one last call and brings it home." }); P(L, "You fought for the village once more. You were slower than you used to be, and you won anyway. People will talk about it for years.", "e"); } else { c.health = Math.max(1, c.health - 60); chron(c, { cat: "villages", line: c.name, txt: "At " + c.age + ", " + c.name + " answers one last call and is carried home." }); P(L, "You fought for the village once more and were beaten. They carried you home badly wounded.", "b"); } } },
      { t: "Send your students instead", e: (c, L) => { const st = pick((c.formerStudents || []).filter((s2) => !s2.dead && !s2.rogue)); if (!st) { c.standing = cl(c.standing - 4); P(L, "There was nobody left to send. The village managed without you, and did not forget that you did not come.", "n"); return; } if (roll(70)) { st.path = (st.path || []).concat([{ y: c.year, t: "answered the call in their teacher's place" }]); P(L, st.name + " went in your place and came back. They did not say it was an honour. You could see it was.", "g"); } else { st.dead = c.year; st.path = (st.path || []).concat([{ y: c.year, t: "died answering the call in their teacher's place" }]); chron(c, { cat: "deaths", line: c.name, txt: st.name + " dies answering a call their teacher, " + c.name + ", sent them to." }); P(L, st.name + " went in your place and did not come back.", "b"); } } },
      { t: "Stay home. It is somebody else's turn", e: (c, L) => { c.standing = cl(c.standing - 5); P(L, "You stayed at home, and somebody younger went. They sent you their report afterwards, although you had not asked for it.", "n"); } },
    ] },
  { id: "treatychallenge", w: () => false, t: (c) => "Somebody else's signature",
    d: (c) => { const x = c.dilemmaCtx || {}; const who = x.author === c.name ? "your" : "your " + (relOf(c, x.author) || "family's"); return vName2(x.who || "konoha") + " is challenging " + (x.name || "the treaty") + ": " + who + " treaty, drawn up at Tetsu. Its envoy says it was written for a world that no longer exists. People want to know what the family thinks."; },
    a: [
      { t: "Go to Tetsu and defend it in person", e: (c, L) => treatyDefend(c, L, 80, 6) },
      { t: "Write to the Arbiter", e: (c, L) => treatyDefend(c, L, 50, 2) },
      { t: "Let it go. It was theirs, not yours", e: (c, L) => treatyDefend(c, L, 30, 0) },
    ] },
  /* ---- V11: the world arriving at your door ---- */
  { id: "grudgemeet", w: () => false, t: (c) => "An old enemy asks for a meeting",
    d: (c) => { const g = grudgeOf(c, (c.dilemmaCtx || {}).name); return g ? (c.dilemmaCtx || {}).name + " has sent word, through three people, that they want to meet. The grudge is " + g.age + " years old: \u201c" + g.reason + ".\u201d " + (g.forgive === "Unlikely" ? "Nobody thinks this will end in forgiveness." : "It might end. Things do.") : "It passed."; },
    a: [
      { t: "Go, and apologise", e: (c, L) => { const n = (c.dilemmaCtx || {}).name; const g = grudgeOf(c, n); const ok = g && lucky(c, g.forgive === "Unlikely" ? 25 : g.forgive === "Difficult" ? 50 : 75); if (ok) { remember(c, n, "We made peace in " + c.year, (g ? g.lvl : 5) + 2); chron(c, { cat: "villages", line: c.name, txt: c.name + " and " + n + " make peace, " + (g ? g.age : "many") + " years after it started." }); P(L, "You apologised and meant it. " + n + " said nothing for a long time, then poured two cups. It is over.", "e"); } else { remember(c, n, "You apologised, and it was not enough", 1); P(L, "You apologised. " + n + " listened, and left, and has not been back.", "n"); } } },
      { t: "Go, and promise nothing", e: (c, L) => { const n = (c.dilemmaCtx || {}).name; remember(c, n, "You came when I asked", 2); P(L, "You went and listened to all of it, but you did not apologise. They had not expected it, and they were not angry.", "n"); } },
      { t: "Refuse", e: (c, L) => { const n = (c.dilemmaCtx || {}).name; remember(c, n, "You would not even meet me", -2); rumour(c, n + " asked " + c.name + " for a meeting and was refused.", "rumoured", n); P(L, "You refused. They will tell people you were afraid to come.", "b"); } },
    ] },
  { id: "vendettameet", w: () => false, t: (c) => "A name you owe",
    d: (c) => { const ch = (c.chains || []).find((x) => x.id === (c.dilemmaCtx || {}).chain); const d = ch ? ch.data : {}; return (d.rel || "A stranger") + ", " + (d.relWord || "kin") + " of " + (d.victim || "somebody your family killed") + ", is standing in your doorway. They are not armed, or not visibly. They want to know what your family thinks it owes them."; },
    a: [
      { t: "Apologise, in your family's name", e: (c, L) => { const ch = (c.chains || []).find((x) => x.id === (c.dilemmaCtx || {}).chain); if (ch && lucky(c, 60)) { ch.peace = true; P(L, "You stood up and apologised for everything that your family had done. They accepted it.", "g"); } else P(L, "You apologised for your family. They listened, but they did not accept it.", "n"); c.stats.cha = cl(c.stats.cha + 2); } },
      { t: "Pay a blood price", e: (c, L) => { const g = Math.min(c.ryo, 250000); c.ryo -= g; const ch = (c.chains || []).find((x) => x.id === (c.dilemmaCtx || {}).chain); if (ch && lucky(c, g >= 150000 ? 75 : 40)) { ch.peace = true; P(L, "They took " + money(g) + ". It is an ugly way to end a thing, and it ended it.", "g"); } else P(L, "They took " + money(g) + " and left. They did not say that it is over.", "n"); } },
      { t: "Tell them the dead earned it", e: (c, L) => { c.standing = cl(c.standing - 2); c.stats.con = cl(c.stats.con + 2); P(L, "You said it to their face. They went away. They will be back with more people.", "b"); } },
    ] },
  { id: "feudmatch", w: () => false, t: (c) => "A match across the feud",
    d: (c) => "A go-between from " + ((c.dilemmaCtx || {}).fam || "the other family") + " came to the house with an offer nobody expected: a marriage, one of theirs to you. It would end the feud, or it would split their family down the middle.",
    a: [
      { t: "Accept the match", e: (c, L) => { const f = (c.dilemmaCtx || {}).fam; const v = (c.vendettas || []).find((x) => x.fam === f && !x.ended); const nm = givenName(c.gender === "m" ? "f" : "m") + " " + ((v && v.surname) || ""); c.spouse = { name: nm.trim(), rel: rr(45, 70) }; if (roll(60)) { vendettaEnd(c, L, f, "marriage"); momentOf(c, "THE FEUD ENDS", "A marriage did what a generation of fighting could not.", "good"); } else if (v) { v.heat = Math.round(v.heat / 2); v.divided = c.year; chron(c, { cat: "villages", cause: v.root, line: c.name, big: true, txt: c.name + " marries " + c.spouse.name + ", and the marriage divides " + v.fam + ": half came to the wedding, and half swear it never happened." }); P(L, "You married " + c.spouse.name + ". Half of " + v.fam + " came to the wedding. The other half are angrier than ever, and there are fewer of them.", "n"); } } },
      { t: "Decline, politely", e: (c, L) => { const v = (c.vendettas || []).find((x) => x.fam === (c.dilemmaCtx || {}).fam && !x.ended); if (v) v.heat = cl(v.heat + 8); P(L, "You declined. It was polite, and they still took it as an insult.", "n"); } },
    ] },
  { id: "secretfound", w: () => false, t: (c) => "What you know now",
    d: (c) => { const sx = (c.secrets || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return sx ? "The official story is that " + sx.cover + ". You can prove it is not true: " + sx.truth + ". " + (sx.vid === c.village ? "It is your own village's secret." : "It is " + vName2(sx.vid) + "'s secret.") : "The papers are gone."; },
    a: [
      { t: "Publish it", e: (c, L) => { const sx = (c.secrets || []).find((x) => x.id === (c.dilemmaCtx || {}).id); secretPublish(c, L, sx, false); } },
      { t: "Keep it, and let the right people know you have it", e: (c, L) => { const sx = (c.secrets || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (!sx) return; sx.fate = "kept"; sx.keptBy = c.name; c.ryo += 140000; c.darkDeeds = (c.darkDeeds || 0) + 1; P(L, "You kept the file and let them know that you have it. A week later you were sent " + money(140000) + " without a letter. It is what they are paying for your silence.", "n"); } },
      { t: "Burn the file", e: (c, L) => { const sx = (c.secrets || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (sx) sx.fate = "buried"; P(L, "You burned the file without reading it to the end. Nobody will ever be able to prove it now.", "n"); } },
    ] },
  { id: "disaster", w: () => false, t: (c) => { const dz = ((c.world || {}).disasters || [])[(c.dilemmaCtx || {}).i]; return dz ? dz.n + " at home" : "Bad news from home"; },
    d: (c) => { const dz = ((c.world || {}).disasters || [])[(c.dilemmaCtx || {}).i]; return dz ? "The " + dz.n.toLowerCase() + " hit the " + landOf(dz.vid) + ". The Kage's office is asking every shinobi who can be spared, and some who cannot." : "Something happened at home."; },
    a: [
      { t: "Lead the relief yourself", e: (c, L) => disasterRelief(c, L, (c.dilemmaCtx || {}).i, "lead") },
      { t: "Give money", e: (c, L) => disasterRelief(c, L, (c.dilemmaCtx || {}).i, "give") },
      { t: "Keep taking missions", e: (c, L) => disasterRelief(c, L, (c.dilemmaCtx || {}).i, "none") },
    ] },
  { id: "ironcrisis", w: () => false, t: (c) => (c.iron && c.iron.crisis ? c.iron.crisis.n : "A crisis at Tetsu"),
    d: (c) => { const k = c.iron && c.iron.crisis; return k ? "The Scales are being tested, not a case but the court itself. " + (k.prev ? "The court remembers " + k.prev + ", and so does everybody writing to you. " : "") + "Whatever you do becomes how this is done." : "It passed."; },
    a: [
      { t: "Stand firm. The court's word is the court's word", e: (c, L) => ironCrisisResolve(c, L, "firm") },
      { t: "Give ground to keep them at the table", e: (c, L) => ironCrisisResolve(c, L, "bend") },
      { t: "Call a convention of all five nations", e: (c, L) => ironCrisisResolve(c, L, "convene") },
    ] },
  { id: "retiredrefugees", w: () => false, t: (c) => "At your gate",
    d: (c) => "There are families from the roads camped outside the village wall, and somebody told them you used to be important. They are at your gate now. You are retired.",
    a: [
      { t: "Take a family in", e: (c, L) => { c.ryo = Math.max(0, c.ryo - 40000); c.standing = cl(c.standing + 4); chron(c, { cat: "villages", line: c.name, txt: c.name + ", retired, takes a refugee family into their own house." }); P(L, "You took a family of refugees in. The house is loud again, and you had missed that.", "g"); } },
      { t: "Organise the camp", e: (c, L) => { const W = c.world || {}; const r = (W.refugees || []).find((x) => x.to === c.village && !x.settled); if (r && lucky(c, 55)) { r.settled = c.year; chron(c, { cat: "villages", line: c.name, big: true, txt: c.name + " organises the refugee camp outside " + vName2(c.village) + " into a town with a name." }); P(L, "You organised the camp: latrines, a list of names, and a school in a tent. The council took it over within the year.", "e"); } else P(L, "You organised what you could, but there was food for only half of the refugees.", "n"); c.standing = cl(c.standing + 3); } },
      { t: "Close the gate", e: (c, L) => { c.standing = cl(c.standing - 2); P(L, "You had the gate closed. The refugees had moved on by the morning.", "n"); } },
    ] },
  /* ---- 12.0: the world has agency ---- */
  { id: "hardq", w: () => false, t: (c) => (HARD_QS[(c.dilemmaCtx || {}).q] || { t: "A hard question" }).t,
    d: (c) => { const x = c.dilemmaCtx || {}; const Q = HARD_QS[x.q]; return Q ? Q.d(x.vid || c.village) + (c.rank >= 6 && !c.rogue ? " You sit in the chair. It is your decision." : " You are one voice in the room. The Kage's office tends to go where the room goes.") : "It passed."; },
    a: [0, 1, 2].map((i) => ({ t: (c) => { const Q = HARD_QS[(c.dilemmaCtx || {}).q]; return Q ? Q.o[i].t : "…"; }, e: (c, L) => hardQDecide(c, L, i) })) },
  { id: "civilwar", w: () => false, t: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return cw ? cw.n : "Civil war"; },
    d: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (!cw) return "It is over."; const kage = c.rank >= 6 && !c.rogue && cw.b === "the Kage's office"; return "It has started in " + vName2(cw.vid) + ": " + cw.a + " against " + cw.b + ". Because: " + (cw.why || []).join(" → ") + ". " + (kage ? "It is against you. The chair is yours, and so is this." : "Everybody is being asked which side they are on, and nobody is allowed to say neither."); },
    a: [
      { t: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return c.rank >= 6 && !c.rogue && cw && cw.b === "the Kage's office" ? "Negotiate with them" : "Stand with " + (cw ? cw.a : "the rebels"); },
        e: (c, L) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (cw) civilSide(c, L, cw.id, c.rank >= 6 && !c.rogue && cw.b === "the Kage's office" ? "settle" : "a"); } },
      { t: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return c.rank >= 6 && !c.rogue && cw && cw.b === "the Kage's office" ? "Crush it" : "Stand with " + (cw ? cw.b : "the Kage's office"); },
        e: (c, L) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (cw) civilSide(c, L, cw.id, c.rank >= 6 && !c.rogue && cw.b === "the Kage's office" ? "crush" : "b"); } },
      { t: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return c.rank >= 6 && !c.rogue && cw && cw.b === "the Kage's office" ? "Give them what they want" : "Try to broker a settlement"; },
        e: (c, L) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (cw) civilSide(c, L, cw.id, c.rank >= 6 && !c.rogue && cw.b === "the Kage's office" ? "concede" : "settle"); } },
    ] },
  { id: "scarmatch", w: () => false, t: (c) => "A match across the old war",
    d: (c) => { const x = c.dilemmaCtx || {}; const s = scarOf(c, c.village, x.foe); return "A family from " + vName2(x.foe) + " has sent a go-between: a marriage, one of theirs to " + (x.kid || "your child") + ". " + (s && s.why.length ? "Between your two villages there is " + s.why[0].t + ", and " + (c.year - s.since) + " years of not forgetting it." : "The two villages have not been friends.") + " Both houses have an interest."; },
    a: [
      { t: "Agree to the match", e: (c, L) => { const x = c.dilemmaCtx || {}; const k = (c.kids || []).find((y) => y.name === x.kid); if (k) k.wed = givenName(k.gender === "m" ? "f" : "m") + " " + pick(SURNAMES); scarAdd(c, c.village, x.foe, -30, "a marriage between the two villages"); rememberVillage(c, x.foe, "Your family married into ours", 5); chron(c, { cat: "villages", line: c.name, big: true, txt: (x.kid || "A child of " + c.name) + " marries into a family from " + vName2(x.foe) + ". Old soldiers on both sides refuse to attend. Their grandchildren will not remember why." }); P(L, "They married. Half of both families stayed home. The other half danced.", "e"); } },
      { t: (c) => "Leave it to " + ((c.dilemmaCtx || {}).kid || "them").split(" ")[0], e: (c, L) => { const x = c.dilemmaCtx || {}; if (roll(50)) { const k = (c.kids || []).find((y) => y.name === x.kid); if (k) k.wed = givenName(k.gender === "m" ? "f" : "m") + " " + pick(SURNAMES); scarAdd(c, c.village, x.foe, -22, "a marriage between the two villages"); chron(c, { cat: "villages", line: c.name, txt: (x.kid || "A child of " + c.name) + " chooses to marry into a family from " + vName2(x.foe) + "." }); P(L, (x.kid || "They") + " said yes. It was their choice, and they made it.", "g"); } else P(L, (x.kid || "They") + " said no, kindly. The go-between went home.", "n"); } },
      { t: "Refuse", e: (c, L) => { const x = c.dilemmaCtx || {}; scarAdd(c, c.village, x.foe, 4, "a marriage refused"); rememberVillage(c, x.foe, "Your family refused ours", -2); P(L, "You refused. It will be remembered, over there, as an insult.", "n"); } },
    ] },
  { id: "beaten", w: () => false, t: (c) => (NAMED[(c.dilemmaCtx || {}).id] || { name: "They" }).name + " cannot get up",
    d: () => "It is over, and they know it. Nobody else is close enough to have an opinion.",
    a: [
      { t: "Finish it", breaks: "life", s: "Dead for good. Somebody who loved them may swear a feud.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "kill") },
      { t: "Take them alive", s: (c) => "To the Iron Vault. " + Math.round(holdOdds(c, c.dilemmaCtx || {})) + "% that they do not get loose on the way.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "take") },
      { t: "Make them teach you", when: (c) => !!teaches(c, c.dilemmaCtx || {}), s: (c) => teaches(c, c.dilemmaCtx || {}) + ". " + forceOdds(c, c.dilemmaCtx || {}) + "% that they show you the real thing. You still have to study it.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "teach") },
      { t: "Make them talk, then let them go", s: (c) => Math.round(talkOdds(c, c.dilemmaCtx || {})) + "% that what they tell you is true.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "press") },
      { t: "Let them go", s: "No feud. They will owe you, and they will still be out there.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "letgo") },
    ] },
  { id: "feudwon", w: () => false, t: (c) => (c.dilemmaCtx || {}).name + " is beaten",
    d: (c) => "The witnesses are watching you, and so is " + (c.dilemmaCtx || {}).fam + ", through them.",
    a: [
      { t: "Help them up", s: "They want it a great deal less.", e: (c, L) => feudWon(c, L, c.dilemmaCtx || {}, "spare") },
      { t: "Name your terms", s: "Money, and a year of quiet.", e: (c, L) => feudWon(c, L, c.dilemmaCtx || {}, "terms") },
      { t: "Kill them", breaks: "life", s: "It frightens some people, and makes up the minds of others.", e: (c, L) => feudWon(c, L, c.dilemmaCtx || {}, "kill") },
    ] },
  { id: "takealive", w: () => false, t: (c) => ((c.dilemmaCtx || {}).name || "They") + " is on the ground",
    d: (c) => { const x = c.dilemmaCtx || {}; return x.name + ", " + (x.title || "their commander") + ", is beaten and cannot get up. " + (x.kind === "head" ? "Both war bands are watching. Kill them and the clan passes to somebody else tonight. Take them alive and their clan is led by somebody waiting for them to come home, and you hold the one thing they will pay anything for." : "Kill them, or take them alive: a prisoner can be ransomed, traded for a peace, turned, released or made an example of.") ; },
    a: [
      { t: "Kill them", breaks: "life", e: (c, L) => beatenKill(c, L, c.dilemmaCtx || {}) },
      { t: "Take them alive", e: (c, L) => beatenTake(c, L, c.dilemmaCtx || {}) },
    ] },
  { id: "infiltration", w: () => false, t: (c) => "A cloak with red clouds",
    d: (c) => "You have seen it: somebody high in the company takes orders from Akatsuki. They know you saw. They are offering you a share of whatever is coming.",
    a: [
      { t: "Report it to your village", e: (c, L) => { const o = (c.orgs || []).find((x) => x.id === "mercs"); if (o) o.str = cl(o.str - 12); c.standing = cl(c.standing + 8); if (c.org) c.org.rep = Math.max(0, (c.org.rep || 0) - 20); chron(c, { cat: "outlaws", line: c.name, big: true, txt: c.name + " exposes Akatsuki agents inside " + (o ? o.n : "the company") + "." }); P(L, "You reported it. Everybody who worked for Akatsuki was thrown out of the company within a week, and the others no longer trust you.", "e"); } },
      { t: "Say nothing, and take the money", breaks: "village", e: (c, L) => { c.ryo += 160000; c.darkDeeds = (c.darkDeeds || 0) + 1; P(L, "You said nothing, and the money came in a sealed box. It will help Akatsuki, and you know it.", "b"); } },
      { t: "Ask to meet the man in the cloak", e: (c, L) => { c.infamy = cl((c.infamy || 0) + 6); c.akaContact = c.year; P(L, "You asked to meet their leader. He did not come, but somebody was sitting in a tree near the meeting place and called you by your name.", "n"); } },
    ] },
  { id: "injurycareer", w: () => false, t: (c) => "What the body allows",
    d: (c) => "The medic-nin was blunt about it: with what you are carrying, the front line has perhaps a few more years in you. There are other ways to be useful, and people are offering.",
    a: [
      { t: "Teach at the Academy", e: (c, L) => { if (c.rank >= 3 && !c.rogue) { c.career = { id: "teacher", since: c.year, xp: 0 }; P(L, "You teach at the Academy now. The children do not know how famous you used to be.", "g"); } else P(L, "You applied to the Academy, and it did not want you.", "n"); } },
      { t: "Go into intelligence", e: (c, L) => { if (c.stats.int >= 45) { c.career = { id: "intel", since: c.year, xp: 0 }; P(L, "You work in intelligence now, where your old injuries do not matter.", "g"); } else { c.stats.int = cl(c.stats.int + 3); P(L, "You applied to intelligence, but you did not know enough for it. You have started to study.", "n"); } } },
      { t: "Keep fighting", e: (c, L) => { c.stats.con = cl(c.stats.con + 4); c.health = cl(c.health - 4); P(L, "You are still going on missions. The medic wrote a warning in your file and did not tell you about it.", "n"); } },
    ] },
  { id: "cheat", w: (c) => c.rank <= 2 && c.age >= 10, t: "The written exam",
    d: "The paper in front of you is impossible and the boy beside you is not even pretending to hide his answers. The instructor is watching the window.",
    a: [
      { t: "Copy him", e: (c, L) => { if (lucky(c, 65)) { c.stats.int = cl(c.stats.int + 4); P(L, "You copied nine of the ten answers, and nobody stopped you. The real test was whether you could do it without being seen.", "g"); } else { c.standing = cl(c.standing - 10); P(L, "The instructor saw that you were copying and took your paper away.", "b"); } } },
      { t: "Answer what you can and hand it in short", e: (c, L) => { c.stats.con = cl(c.stats.con + 3); c.standing = cl(c.standing + 5); P(L, "You answered what you could and handed in half a paper. The instructor thought that it was honest and kept it.", "g"); } },
      { t: "Tell him to cover his answers", e: (c, L) => { c.standing = cl(c.standing + 8); c.stats.cha = cl(c.stats.cha - 2); P(L, "You told the boy to cover his paper. He has not spoken to you since, and two instructors noticed what you did.", "n"); } },
    ] },
  { id: "bully", w: (c) => c.age >= 8 && c.age <= 16, t: "Behind the Academy",
    d: "Three of them have a smaller kid against the fence. One of them is a clan child whose father sits on the council.",
    a: [
      { t: "Put all three down", e: (c, L) => { c.stats.tai = cl(c.stats.tai + 5); c.standing = cl(c.standing - 6); c.rival = c.rival || { name: freshName(c, null), rel: 15 }; P(L, "You beat all three of them. The council had heard about it by the evening, and the smaller child has been following you around ever since.", "e"); } },
      { t: "Get the kid out and take the beating", e: (c, L) => { c.health = cl(c.health - rr(6, 14)); c.stats.con = cl(c.stats.con + 6); c.standing = cl(c.standing + 6); P(L, "You got the smaller child out of there and were beaten up in their place. You lost a tooth, and you have a friend for life.", "g"); } },
      { t: "Walk on", e: (c, L) => { c.stats.int = cl(c.stats.int + 2); P(L, "You walked past and did nothing. The smaller child saw you.", "n"); } },
    ] },
  { id: "orders", w: (c) => c.rank >= 3 && !c.rogue, t: "The order",
    d: "The scroll says eliminate the courier. The courier is fourteen and carrying letters, not intelligence. Your captain is waiting.",
    a: [
      { t: "Carry it out", breaks: "life", e: (c, L) => { c.kills += 1; c.standing = cl(c.standing + 6); c.health = cl(c.health - 3); P(L, "You killed the courier. The letters were from a mother to her son at the front. You read one of them and then could not read any more.", "b"); c.darkDeeds = (c.darkDeeds || 0) + 1; } },
      { t: "Let them go and report a miss", e: (c, L) => { c.standing = cl(c.standing - 12); P(L, "You let the courier go and reported that you had not found anybody. Somebody in the Kage's office knows that you lied.", "n"); c.mercy = (c.mercy || 0) + 1; } },
      { t: "Take it to the Kage's office and refuse", e: (c, L) => { c.standing = cl(c.standing - 20); c.stats.cha = cl(c.stats.cha + 6); P(L, "You put the order back on the desk and refused it aloud, in front of two witnesses.", "e"); c.mercy = (c.mercy || 0) + 1; } },
    ] },
  { id: "scroll", w: (c) => c.rank >= 2, t: "The forbidden scroll",
    d: "It is in the archive, it is not catalogued, and the seal on it is old enough that nobody alive put it there.",
    a: [
      { t: "Read it", e: (c, L) => { if (lucky(c, 55)) { const pool = Object.keys(MOVES).filter((m) => MOVES[m].tier >= 4 && !c.jutsu.includes(m)); if (pool.length) learn(c, L, pick(pool), "You read something you were not meant to and it stayed in your head."); } else { c.health = cl(c.health - rr(8, 18)); P(L, "You read three lines of the forbidden scroll, and your nose bled for a whole day. You had to stop.", "b"); } } },
      { t: "Copy it and put it back", e: (c, L) => { c.infamy = cl(c.infamy + 8); c.ryo += rr(60000, 200000); P(L, "You copied the scroll in an afternoon and sold the copy in another country. Nobody has found out yet.", "n"); c.darkDeeds = (c.darkDeeds || 0) + 1; } },
      { t: "Report that it is unsealed", e: (c, L) => { c.standing = cl(c.standing + 10); P(L, "You reported that the seal was broken. Two people from the archive lost their posts, and you were never told what the scroll says.", "g"); } },
    ] },
  { id: "defector", w: (c) => c.rank >= 3 && !c.rogue, t: "The one who ran",
    d: "You have been sent after somebody you trained beside. They are sitting by a fire and they have not run yet, which means they want to talk first.",
    a: [
      { t: "Bring them in", e: (c, L) => { c.standing = cl(c.standing + 12); P(L, "You brought them back as prisoners. They did not fight, and they did not look at you.", "n"); } },
      { t: "Let them go", e: (c, L) => { c.standing = cl(c.standing - 10); c.mercy = (c.mercy || 0) + 1; P(L, "You let them go and reported that you had lost their trail at the border.", "n"); } },
      { t: "Go with them", breaks: "village", e: (c, L) => { c.rogue = true; c.rankName = "Missing-nin"; c.standing = 0; c.infamy = cl(c.infamy + 30); c.bingo = "B"; c.team = null; P(L, "You sat down at their fire and did not go home. You are a missing-nin now, like them.", "e"); } },
    ] },
  { id: "prodigy", w: (c) => c.rank >= 4 && c.students, t: "The prodigy in your cell",
    d: "One of your three is better than the other two put together, and better than you were. The other two have noticed.",
    a: [
      { t: "Push the prodigy", e: (c, L) => { const st = (c.students || []).filter((x) => x.alive).sort((a2, b2) => b2.pw - a2.pw)[0]; if (st) lift(st, rr(12, 20), studentAge(c, st), { by: power(c) + 20 }); P(L, "You spent the year on the best of the three. That one will be better than you, and the other two know that you chose.", "n"); } },
      { t: "Bring the other two up", e: (c, L) => { (c.students || []).filter((x) => x.alive).sort((a2, b2) => a2.pw - b2.pw).slice(0, 2).forEach((st) => { lift(st, rr(8, 14), studentAge(c, st), { by: power(c) }); }); c.standing = cl(c.standing + 5); P(L, "You spent the year on the two weaker students, and both of them caught up. The best one trained alone, and was lonely.", "g"); } },
      { t: "Teach all three the same", e: (c, L) => { (c.students || []).filter((x) => x.alive).forEach((st) => { lift(st, rr(5, 10), studentAge(c, st), { by: power(c) }); }); P(L, "You taught all three exactly the same. It was fair, and none of them got what they really needed.", "n"); } },
    ] },
  { id: "wounded", w: (c) => c.rank >= 3, t: "The one you cannot carry",
    d: "Two of yours are down and the line is moving. You can carry one.",
    a: [
      { t: "Carry the one who will live", e: (c, L) => { c.stats.int = cl(c.stats.int + 4); c.standing = cl(c.standing + 4); P(L, "You carried out the one who could be saved. The other one was still talking when you left.", "b"); } },
      { t: "Carry the one you know", e: (c, L) => { c.health = cl(c.health - rr(5, 12)); if (c.team) { const al = c.team.filter((t) => t.alive); if (al.length) al[0].rel = cl(al[0].rel + 25); } P(L, "You carried your friend out and left the other one behind. You have found out their name since.", "n"); } },
      { t: "Try to carry both", e: (c, L) => { const ok = lucky(c, cl(20 + c.stats.str * 0.5, 5, 70)); c.health = cl(c.health - rr(12, 25)); if (ok) { c.standing = cl(c.standing + 14); addTitle(c, "Carried them both"); P(L, "You carried both of them out alive, and it nearly killed you. People still talk about it.", "e"); } else P(L, "You tried to carry both of them, and both of them died on the way.", "b"); } },
    ] },
  { id: "marriage", w: (c) => c.age >= 18 && c.crush && !c.spouse, t: "What they asked you",
    d: c => "",
    a: [
      { t: "Say yes and mean it", e: (c, L) => { if (c.crush) { c.spouse = { name: c.crush.name, rel: cl(c.crush.rel + 15) }; c.crush = null; c.standing = cl(c.standing + 4); P(L, "You said yes, and you are married now. The squad celebrated for two days, and even your captain cried.", "e"); } } },
      { t: "Ask them to wait until the war ends", e: (c, L) => { if (c.crush) c.crush.rel = cl(c.crush.rel - 12); P(L, "You asked them to wait until the war is over. They said yes, but neither of you believes that it will be over soon.", "n"); } },
      { t: "End it", e: (c, L) => { if (c.crush) { P(L, "You ended it in one conversation. They did not argue with you.", "b"); c.crush = null; c.stats.int = cl(c.stats.int + 3); } } },
    ] },
  { id: "beastvoice", w: (c) => c.beast && c.beast.stage <= 2, t: "The thing in the seal",
    d: "It has started talking to you at night. It is being reasonable, which is new, and it is offering something specific.",
    a: [
      { t: "Take the chakra it offers", e: (c, L) => { c.beast.rel = cl(c.beast.rel - 10); c.stats.cha = cl(c.stats.cha + 10); c.health = cl(c.health - rr(5, 12)); P(L, "You took the chakra. It cost you less than you had expected, and that is how it wants you to feel.", "b"); } },
      { t: "Talk to it instead", e: (c, L) => { c.beast.rel = cl(c.beast.rel + 14); P(L, "You asked it questions instead. It answered two of them, and it has been a little calmer since.", "g"); } },
      { t: "Tighten the seal", e: (c, L) => { c.beast.rel = cl(c.beast.rel - 18); c.stats.con = cl(c.stats.con + 6); P(L, "You made the seal tighter until you could not hear the voice any more. You feel less of everything since then.", "n"); } },
    ] },
  { id: "loot", w: (c) => c.rank >= 3, t: "The strongbox",
    d: "The mission is done and there is a strongbox in the wreckage that is not on any manifest.",
    a: [
      { t: "Take it", e: (c, L) => { const g = rr(80000, 260000); c.ryo += g; c.infamy = cl(c.infamy + 5); P(L, "You took the strongbox and told nobody. +" + money(g) + ". You will be tempted to do it again.", "n"); c.darkDeeds = (c.darkDeeds || 0) + 1; } },
      { t: "Split it with the squad", e: (c, L) => { const g = rr(30000, 90000); c.ryo += g; if (c.team) c.team.filter((t) => t.alive).forEach((t) => { t.rel = cl(t.rel + 12); }); P(L, "You split it four ways in the field. +" + money(g) + " for you. The three others got the same, and will not tell anybody.", "g"); } },
      { t: "Turn it in", e: (c, L) => { c.standing = cl(c.standing + 9); c.ryo += rr(10000, 30000); P(L, "You turned all of it in. The quartermaster had not expected that, and counted it twice.", "g"); } },
    ] },
];

/* the rest of a life: childhood, the middle years, the end of one */
DILEMMAS.push(
  { id: "firstkill", w: (c) => c.rank >= 2 && c.kills === 0 && c.age >= 12, t: "The first one",
    d: "They are on the ground and they are not getting up on their own, and the mission says nothing about prisoners. Your hands have not stopped.",
    a: [
      { t: "Finish it", breaks: "life", e: (c, L) => { c.kills += 1; c.stats.con = cl(c.stats.con + 5); c.health = cl(c.health - 4); P(L, "You killed them, although they could not defend themselves. Afterwards you were sick behind a tree.", "b"); } },
      { t: "Leave them", e: (c, L) => { c.mercy = (c.mercy || 0) + 1; P(L, "You left them alive. You do not know whether they survived, or whether they will come back.", "n"); } },
      { t: "Carry them to a medic", e: (c, L) => { c.standing = cl(c.standing - 4); c.mercy = (c.mercy || 0) + 1; c.stats.cha = cl(c.stats.cha + 4); P(L, "You carried the enemy to your own medics. Half of your squad thinks that you are too soft. The medic does not.", "g"); } },
    ] },
  { id: "parentgone", w: (c) => c.age >= 10 && c.age <= 20 && c.parents && c.parents.f.alive && !c.parents.f.elder, t: "The name on the list",
    d: "The casualty list went up outside the Kage's office this morning and there is a name on it you have known your whole life.",
    a: [
      { t: "Go and read it properly", e: (c, L) => { c.parents.f.alive = false; c.stats.int = cl(c.stats.int + 4); c.health = cl(c.health - 6); P(L, "You read every name on the list twice. Your father's name is on it.", "b"); } },
      { t: "Train until you cannot stand", e: (c, L) => { c.parents.f.alive = false; c.stats.tai = cl(c.stats.tai + 7); c.stats.con = cl(c.stats.con + 5); c.health = cl(c.health - 10); P(L, "Your father has been killed. You trained until somebody made you stop.", "n"); } },
      { t: "Say nothing to anybody", e: (c, L) => { c.parents.f.alive = false; c.stats.gen = cl(c.stats.gen + 5); P(L, "Your father has been killed, and you did not tell anybody. Your captain found out a month later.", "n"); } },
    ] },
  { id: "promotionrival", w: (c) => c.rank >= 3 && c.rival, t: "The other name in the file",
    d: "There is one promotion and two files on the desk. The other one is your rival's, and you know something about them that would end it.",
    a: [
      { t: "Use it", e: (c, L) => { c.rank = Math.min(6, c.rank); c.standing = cl(c.standing + 8); if (c.rival) c.rival.rel = 0; c.darkDeeds = (c.darkDeeds || 0) + 1; P(L, "You told the right person what you knew. You got the post, and " + (c.rival ? c.rival.name : "they") + " has not spoken to you since then.", "n"); } },
      { t: "Say nothing and compete straight", e: (c, L) => { if (c.rival) c.rival.rel = cl(c.rival.rel + 20); c.stats.con = cl(c.stats.con + 4); P(L, "You said nothing and competed fairly. One of you got the post, and the other one paid for the drinks.", "g"); } },
      { t: "Tell them you know", e: (c, L) => { if (c.rival) c.rival.rel = cl(c.rival.rel + 35); c.standing = cl(c.standing - 5); P(L, "You told them to their face that you knew it and would not use it. They will not forget that.", "e"); } },
    ] },
  { id: "villagesecret", w: (c) => c.rank >= 4, t: "What is under the Kage's office",
    d: "You were not meant to be in that corridor and the door was not meant to be open. What is in there is your village doing something you would call a war crime anywhere else.",
    a: [
      { t: "Close the door and forget it", e: (c, L) => { c.standing = cl(c.standing + 4); c.health = cl(c.health - 3); P(L, "You closed the door and never told anybody. You have slept badly since then.", "n"); } },
      { t: "Take proof", e: (c, L) => { c.leverage = true; c.infamy = cl(c.infamy + 6); P(L, "You took copies of what you had seen. Sooner or later the village will have to offer you something to get them back.", "e"); } },
      { t: "Burn the room", e: (c, L) => { c.standing = cl(c.standing - 25); c.infamy = cl(c.infamy + 20); c.mercy = (c.mercy || 0) + 1; P(L, "You burned the room down with everything in it. Some of what was in the cages got away, and some did not. They will find out that it was you.", "e"); } },
    ] },
  { id: "oldsensei", w: (c) => c.rank >= 5 && c.sensei && c.sensei.alive, t: "Your old sensei, older",
    d: "They are past field work and they know it, and the Kage's office has asked you what should be done with them.",
    a: [
      { t: "Recommend retirement", e: (c, L) => { if (c.sensei) c.sensei.rel = cl(c.sensei.rel - 20); c.standing = cl(c.standing + 5); P(L, "You wrote that your old teacher should retire. They have a desk job now, and have been polite and cold to you ever since.", "n"); } },
      { t: "Say they are still the best you have", e: (c, L) => { if (c.sensei) c.sensei.rel = cl(c.sensei.rel + 25); P(L, "You wrote that your old teacher was still fit for the field. Two years later somebody else died because they were not.", "n"); } },
      { t: "Take them onto your own command", e: (c, L) => { if (c.sensei) c.sensei.rel = 100; c.stats.int = cl(c.stats.int + 6); P(L, "Your old teacher is now under your command. Neither of you has said how strange that is.", "g"); } },
    ] },
  { id: "childasks", w: (c) => c.kids && c.kids.some((k) => !k.dead && k.age >= 6), t: "What your child asked you",
    d: "They asked how many people you have killed. They are old enough to have heard something at the Academy and young enough to ask it straight.",
    a: [
      { t: "Tell them the number", e: (c, L) => { const k0 = c.kids.find((x) => !x.dead); if (k0) k0.bond = cl(k0.bond - 10); c.stats.cha = cl(c.stats.cha + 5); P(L, "You told your child how many people you have killed. They did not ask anything else that evening.", "n"); } },
      { t: "Tell them it is complicated", e: (c, L) => { const k0 = c.kids.find((x) => !x.dead); if (k0) k0.bond = cl(k0.bond + 5); P(L, "You told your child that it was complicated. They knew that you did not want to answer.", "n"); } },
      { t: "Tell them why", e: (c, L) => { const k0 = c.kids.find((x) => !x.dead); if (k0) { k0.bond = cl(k0.bond + 18); ask("teachKid", c, k0, 3); } P(L, "You explained to your child what a shinobi really does, as much as they could understand. It took two hours, and they still talk about it.", "e"); } },
    ] },
  { id: "peacetalk", w: (c) => c.war && c.rank >= 5, t: "The letter from the other side",
    d: "Somebody senior on their side has written to you personally, not to your office. They want to talk before the next season opens.",
    a: [
      { t: "Meet them", e: (c, L) => { if (c.war) c.war.momentum = cl(c.war.momentum + 8); c.standing = cl(c.standing - 6); P(L, "You met them alone in a burned village between the two armies. Nothing was signed, but both sides have fought less hard since then.", "g"); } },
      { t: "Hand the letter to the council", e: (c, L) => { c.standing = cl(c.standing + 10); P(L, "You gave the letter to the council without opening it. They said that it was the correct thing to do.", "n"); } },
      { t: "Go, and bring people", e: (c, L) => { if (c.war) c.war.momentum = cl(c.war.momentum + 18); c.infamy = cl(c.infamy + 22); c.darkDeeds = (c.darkDeeds || 0) + 2; P(L, "You went to the meeting with twelve people hidden behind you and broke the truce. It shortened the war, but nobody on the other side will ever trust your village again.", "b"); } },
    ] },
  { id: "oldwound", w: (c) => c.age >= 35 && c.health < 70, t: "The knee, the shoulder, the rest of it",
    d: "The medic has been polite about it for three years. This time they put it in writing.",
    a: [
      { t: "Take the desk", e: (c, L) => { c.stats.int = cl(c.stats.int + 10); c.stats.spd = cl(c.stats.spd - 8); c.health = cl(c.health + 20); P(L, "You work at a desk now, and you are better at it than you had wanted to be.", "n"); } },
      { t: "Keep taking the field", e: (c, L) => { c.health = cl(c.health - 12); c.stats.tai = cl(c.stats.tai + 5); c.standing = cl(c.standing + 5); P(L, "You are still going out on missions. The young ones are impressed, and the older ones are worried about you.", "b"); } },
      { t: "Teach instead", e: (c, L) => { c.stats.int = cl(c.stats.int + 6); c.stats.cha = cl(c.stats.cha + 6); P(L, "You teach now. In twenty years the village will be full of people who fight the way you do.", "g"); } },
    ] },
  { id: "buryfriend", w: (c) => c.team && c.team.some((t) => !t.alive), t: "The stone",
    d: "Their name went onto the memorial this spring and you have not been to look at it.",
    a: [
      { t: "Go alone", e: (c, L) => { c.health = cl(c.health + 6); c.stats.con = cl(c.stats.con + 4); P(L, "You went to the grave alone at dawn and stayed for a long time.", "n"); } },
      { t: "Take the whole squad", e: (c, L) => { if (c.team) c.team.filter((t) => t.alive).forEach((t) => { t.rel = cl(t.rel + 15); }); P(L, "You made the whole squad come with you to the grave. Two of them were angry about it, but all of them stayed.", "g"); } },
      { t: "Do not go", e: (c, L) => { c.stats.gen = cl(c.stats.gen + 5); c.health = cl(c.health - 5); P(L, "You did not go to the grave. You have been avoiding that street ever since.", "b"); } },
    ] },
  { id: "offercoup", w: (c) => c.rank >= 5 && !c.rogue && c.standing >= 60, t: "The people who came to your door",
    d: "Three of them, senior, and they have been careful about how they phrased it. They think the current Kage is finishing the village and they think you should have the hat.",
    a: [
      { t: "Hear them out", e: (c, L) => { c.leverage = true; c.standing = cl(c.standing - 4); P(L, "You listened to them and did not promise anything. You know now who wants to remove the Kage.", "n"); } },
      { t: "Report them", e: (c, L) => { c.standing = cl(c.standing + 16); c.infamy = cl(c.infamy + 6); P(L, "You reported all three of them. Two lost their posts, and nobody has seen the third. Nobody has made you an offer like that since then.", "n"); } },
      { t: "Tell them to come back with more", e: (c, L) => { c.plotting = true; c.infamy = cl(c.infamy + 10); P(L, "You told them that three people are not enough and that they should come back when there are twenty. They will.", "e"); } },
    ] },
  { id: "kidtalent", w: (c) => c.kids && c.kids.some((k) => !k.dead && k.age >= 5 && k.age <= 12), t: "What your child can already do",
    d: "They did something in the yard this morning that they should not be able to do for another six years.",
    a: [
      { t: "Start training them properly", e: (c, L) => { const k = c.kids.find((x) => x.age >= 5 && !x.dead); if (k) { ask("teachKid", c, k, rr(10, 18)); k.trained = (k.trained || 0) + 2; k.bond = cl(k.bond - 5); } P(L, "You started their training early. They will be very good very young, and that is when they will be sent to war.", "n"); } },
      { t: "Let them be a child a while longer", e: (c, L) => { const k = c.kids.find((x) => x.age >= 5 && !x.dead); if (k) k.bond = cl(k.bond + 20); P(L, "You are waiting with the training. They have two more years to be a child.", "g"); } },
      { t: "Take it to the clan", e: (c, L) => { c.standing = cl(c.standing + 6); const k = c.kids.find((x) => x.age >= 5 && !x.dead); if (k) { ask("teachKid", c, k, rr(6, 12)); k.bond = cl(k.bond - 12); } P(L, "Your clan took over their training within a month. Your child has been a little distant to you since then.", "n"); } },
    ] },
  { id: "lastyears", w: (c) => c.age >= 55, t: "What is left",
    d: "You are past the age where anyone expects anything of you. There is time, for the first time, and not very much of it.",
    a: [
      { t: "Write it all down", e: (c, L) => { c.stats.int = cl(c.stats.int + 8); c.standing = cl(c.standing + 10); addTitle(c, "Wrote the record"); P(L, "You wrote down your missions, the names, and everything that is missing from the official record.", "e"); } },
      { t: "Teach until you cannot", e: (c, L) => { c.stats.cha = cl(c.stats.cha + 8); c.standing = cl(c.standing + 8); P(L, "You taught until your hands would no longer obey you. Half of the jonin in the village learned from you.", "g"); } },
      { t: "Go back out one more time", e: (c, L) => { c.health = cl(c.health - rr(10, 22)); c.stats.tai = cl(c.stats.tai + 6); addTitle(c, "Went back out"); P(L, "You went on one last mission at an age when nobody does that, and came back. The client asked twice whether it had really been you.", "e"); } },
    ] },
);

/* ---------- the long tail: short-form decisions, written compactly ----------
   D(when, title, situation, [ [label, effect], ... ]) */
export const D = (id, w, t, d, a) => ({ id, w, t, d, a: a.map(([t2, e]) => ({ t: t2, e })) });

export const ST = (k, n) => (c) => { c.stats[k] = cl(c.stats[k] + n); };

DILEMMAS.push(
  D("acad1", (c) => c.age >= 6 && c.age <= 12, "The instructor's question", "He asks the class what a shinobi is for. Every hand goes up with the same answer.", [
    ["Say what he wants to hear", (c, L) => { c.standing = cl(c.standing + 5); P(L, "You said that you do it for the village. He nodded and moved on to the next one.", "n"); }],
    ["Say something honest", (c, L) => { ST("int", 5)(c); c.standing = cl(c.standing - 3); P(L, "You said that somebody has to do it. He looked at you for a while and did not correct you.", "g"); }],
    ["Say nothing", (c, L) => { ST("gen", 3)(c); P(L, "You did not raise your hand. He noticed that too.", "n"); }]]),
  D("acad2", (c) => c.age >= 7 && c.age <= 13, "The kid who cannot do the clone", "One of your year has failed the clone technique three times. Tomorrow is the last attempt.", [
    ["Stay up teaching them", (c, L) => { ST("cha", 6)(c); ST("int", 2)(c); P(L, "You practised with them until midnight for a week. They passed by one mark, and told everybody that you had helped.", "g"); }],
    ["Let them fail", (c, L) => { ST("con", 3)(c); P(L, "You did not help, and they failed. You have been telling yourself that it was not your fault.", "n"); }],
    ["Do it for them", (c, L) => { c.standing = cl(c.standing - 8); ST("gen", 5)(c); P(L, "You made the clone for them from behind the wall. They passed, and only the two of you know why.", "b"); }]]),
  D("acad3", (c) => c.age >= 8 && c.age <= 14, "Sparring day", "You are paired with somebody twice your size who has been told to go easy on you.", [
    ["Go at them anyway", (c, L) => { ST("tai", 6)(c); c.health = cl(c.health - rr(4, 10)); P(L, "You attacked and were thrown down twice. The third time you were not. The instructor made a note.", "g"); }],
    ["Fight defensively", (c, L) => { ST("spd", 5)(c); ST("con", 3)(c); P(L, "You did not land a single hit, but nobody hit you properly either. A few people noticed how difficult that is.", "g"); }],
    ["Take the fall early", (c, L) => { ST("int", 3)(c); P(L, "You were out after ten seconds, and you had more strength left for the run than anybody else. Everybody saw that you had done it on purpose.", "n"); }]]),
  D("grad1", (c) => c.rank >= 2 && c.age <= 16, "The headband", "They handed it to you in front of everybody, and your first thought was not pride.", [
    ["Wear it every day since", (c, L) => { c.standing = cl(c.standing + 6); P(L, "You wear the headband every day. It is already full of scratches.", "g"); }],
    ["Keep it in a drawer", (c, L) => { ST("int", 4)(c); P(L, "You keep the headband in a drawer and only wear it on missions.", "n"); }],
    ["Give it to somebody who failed", (c, L) => { c.standing = cl(c.standing - 6); ST("cha", 8)(c); P(L, "You gave your headband to somebody who had failed. The Kage's office gave you a new one and asked no questions.", "e"); }]]),
  D("first1", (c) => c.rank >= 2 && c.missions >= 3, "The client who lied", "The escort is not a merchant. You worked it out two days into a four-day walk.", [
    ["Finish the job", (c, L) => { c.ryo += rr(20000, 60000); P(L, "You took them to the border, took the money, and wrote in your report that everything was in order.", "n"); }],
    ["Confront them", (c, L) => { ST("cha", 5)(c); c.standing = cl(c.standing + 4); P(L, "You told them on the road that you knew they had lied. They admitted it and paid you double to go on.", "g"); }],
    ["Abandon the contract", (c, L) => { c.standing = cl(c.standing - 10); ST("int", 4)(c); P(L, "You left the clients on the road. The Kage's office fined you, and it is in your file.", "b"); }]]),
  D("money1", (c) => c.rank >= 3 && c.ryo < 40000, "The gambling house", "You are short this month and the place on the east road does not check headbands at the door.", [
    ["Play", (c, L) => { if (lucky(c, 42)) { const g = luckyRange(c, 60000, 200000); c.ryo += g; P(L, "You walked out with " + money(g) + ". You will want to go back.", "g"); } else { c.ryo = Math.max(0, c.ryo - rr(20000, 50000)); P(L, "You lost everything that you had brought, and stayed for two hours after that.", "b"); } }],
    ["Take a D-rank instead", (c, L) => { c.ryo += rr(8000, 20000); c.missions += 1; P(L, "You painted a fence for a week, and it paid the rent.", "n"); }],
    ["Borrow from a teammate", (c, L) => { if (c.team) { const al = c.team.filter((t) => t.alive); if (al.length) al[0].rel = cl(al[0].rel - 8); } c.ryo += 30000; P(L, "A friend lent you the money and did not ask what it was for.", "n"); }]]),
  D("wound1", (c) => c.health < 55 && c.rank >= 3, "The medic's advice", "You have been told to sit out the season. The mission list is short and your name fits one of them.", [
    ["Sit it out", (c, L) => { c.health = cl(c.health + 22); c.standing = cl(c.standing - 4); P(L, "You stayed at home until you had healed properly. Somebody else got your place on the mission.", "g"); }],
    ["Take the mission", (c, L) => { c.health = cl(c.health - rr(6, 16)); c.standing = cl(c.standing + 7); c.ryo += rr(30000, 80000); P(L, "You went out injured, and nothing happened. That will make it easier to do it again.", "n"); }],
    ["Take it and hide the injury", (c, L) => { c.health = cl(c.health - rr(12, 26)); ST("con", 6)(c); P(L, "You bandaged it, told nobody, and got through the week. The medic found out, and did not speak to you for a month.", "b"); }]]),
  D("rival1", (c) => c.rival && c.rank >= 3, "Your rival is losing", "You have watched them fail the same exam twice now, and they have started avoiding the training grounds when you are there.", [
    ["Train with them anyway", (c, L) => { if (c.rival) c.rival.rel = cl(c.rival.rel + 25); ST("tai", 4)(c); P(L, "You began to train at the same hour as they do. Neither of you has said why.", "g"); }],
    ["Beat them publicly again", (c, L) => { if (c.rival) c.rival.rel = cl(c.rival.rel - 20); c.standing = cl(c.standing + 5); P(L, "You beat them in front of the same people who had been laughing. They were so angry that they passed the exam the next year.", "n"); }],
    ["Say nothing and leave them to it", (c, L) => { ST("int", 3)(c); P(L, "You left them alone, and they dealt with it by themselves.", "n"); }]]),
  D("spouse1", (c) => c.spouse && c.rank >= 4, "What they asked over dinner", "They want to know whether you are going to keep taking A-ranks now that there are two of you.", [
    ["Promise to slow down", (c, L) => { if (c.spouse) c.spouse.rel = cl(c.spouse.rel + 18); c.standing = cl(c.standing - 5); P(L, "You promised to be more careful, and most of the time you are.", "g"); }],
    ["Tell them the truth", (c, L) => { if (c.spouse) c.spouse.rel = cl(c.spouse.rel - 8); ST("cha", 5)(c); P(L, "You said that you will not stop. They had known that, and wanted to hear you say it.", "n"); }],
    ["Take a village posting", (c, L) => { ST("int", 8)(c); c.standing = cl(c.standing + 8); if (c.spouse) c.spouse.rel = cl(c.spouse.rel + 25); P(L, "You took the desk. You go on fewer missions now, and things are better at home.", "g"); }]]),
  D("kid2", (c) => c.kids && c.kids.some((k) => !k.dead && k.age >= 10), "They want to enrol", "Your child has asked to go to the Academy. They are the right age and you know exactly what it is.", [
    ["Sign the form", (c, L) => { const k = c.kids.find((x) => x.age >= 10 && !x.dead); if (k) { ask("teachKid", c, k, 8); k.bond = cl(k.bond + 6); } P(L, "You signed it the same evening. The next morning they ran all the way there.", "n"); }],
    ["Refuse", (c, L) => { const k = c.kids.find((x) => x.age >= 10 && !x.dead); if (k) k.bond = cl(k.bond - 22); P(L, "You said no. They have not forgiven you, and will go in three years without asking.", "b"); }],
    ["Make them wait a year", (c, L) => { const k = c.kids.find((x) => x.age >= 10 && !x.dead); if (k) { k.bond = cl(k.bond - 6); ask("teachKid", c, k, 4); } P(L, "You told them to wait. They spent the year training alone in the yard.", "n"); }]]),
  D("war2", (c) => c.war && c.rank >= 3, "The village on the route", "There is a village between you and the objective. It is not a target and it is in the way.", [
    ["Go around", (c, L) => { if (c.war) c.war.momentum = cl(c.war.momentum - 5); c.standing = cl(c.standing + 6); P(L, "You led your people around the village. It cost two days, and nobody there was hurt. Command has made a note of the delay.", "g"); }],
    ["Go through quietly", (c, L) => { ST("gen", 5)(c); P(L, "You led your people through the village at night. Nobody woke up.", "n"); }],
    ["Clear it", (c, L) => { c.kills += rr(2, 8); c.infamy = cl(c.infamy + 12); c.darkDeeds = (c.darkDeeds || 0) + 1; if (c.war) c.war.momentum = cl(c.war.momentum + 8); P(L, "You had everybody who was in the way killed. The report says that the village had attacked you, and nobody is left to deny it.", "b"); }]]),
  D("mentor1", (c) => c.rank >= 5 && c.age >= 30, "The one who reminds you of you", "There is a chunin in the village with your exact problem at that age and nobody is telling them.", [
    ["Take them on", (c, L) => { ST("cha", 6)(c); c.standing = cl(c.standing + 5); P(L, "You told them what nobody had told you. They argued, and then did it your way.", "g"); }],
    ["Let them find out", (c, L) => { ST("int", 3)(c); P(L, "You let them make the same mistake that you had made. It cost them a year.", "n"); }],
    ["Have them transferred", (c, L) => { c.standing = cl(c.standing - 6); P(L, "You had them moved to a quieter post, where a mistake like that does not kill anybody. They think that it was a punishment.", "n"); }]]),
  D("old2", (c) => c.age >= 45, "The younger jonin", "Somebody twenty years younger has started correcting you in briefings, and they are right about half of it.", [
    ["Listen", (c, L) => { ST("int", 7)(c); c.standing = cl(c.standing + 5); P(L, "You have begun to listen to them. Half of what they say is right.", "g"); }],
    ["Put them in their place", (c, L) => { c.standing = cl(c.standing - 4); ST("cha", 3)(c); P(L, "You corrected them in front of everybody. You were right, and they are ashamed.", "n"); }],
    ["Ask them to take your teams", (c, L) => { ST("int", 4)(c); c.standing = cl(c.standing + 9); P(L, "You sent them out with your squads. Two years later they were better at it than you.", "e"); }]]),
  /* the one non-Otsutsuki route into celestial chakra — rare, and only once you are
     already somebody. otsutsukiTick() already knows what to do with karmaHost; this
     is the only place that ever sets it. */
  D("otsuMark", (c) => c.clan !== "Otsutsuki" && !c.karmaHost && c.rank >= 4 && c.age >= 16,
    "Something in the sky is looking for you",
    "It came down outside the village with no army behind it and no interest in the gate guards. It is pale and has a tail, and it has been watching you specifically since it landed. It says one word. Vessel.",
    [
      ["Accept the mark", (c, L) => {
        c.karmaHost = true;
        if (!c.eye && door(c, L, "blood", true)) c.eye = { t: "Byakugan" };
        if (!c.eyePaths) c.eyePaths = [];
        if (!c.eyePaths.includes("byakugan")) c.eyePaths.push("byakugan");
        c.otsu = (c.otsu || 0) + rr(8, 14);
        addTitle(c, "Karma Vessel");
        P(L, "It touched the back of your hand with two fingers, and a black mark burned itself into your skin. Something very old has chosen you, and the mark cannot be removed.", "e");
        newsItem(c, c.name + " has been seen with a mark on the hand that no seal-master in " + vName2(c.village) + " can identify, or will discuss.", "BINGO BOOK", true);
      }],
      ["Refuse, and fight", (c, L) => {
        const win = lucky(c, cl(28 + c.stats.tai * 0.3 + c.stats.nin * 0.3, 8, 65));
        if (win) { c.standing = cl(c.standing + 15); ST("tai", 6)(c); P(L, "You fought with everything you had, and it left. You had not beaten it: it had lost interest. “Later, then,” it said, and was gone before the guards had reached the wall.", "g"); }
        else { c.health = cl(c.health - rr(20, 40)); P(L, "It beat you without any effort, and then it was gone. You are lucky to be alive.", "b"); }
      }],
      ["Run", (c, L) => { c.standing = cl(c.standing - 8); P(L, "You ran until the gate was closed behind you. Some nights you still feel that you are being watched, and you are probably right.", "n"); }],
    ]),
);

/* the rest of the tail, generated from compact rows so there are enough of them
   that a full lineage stops repeating */
export const QUICK = [
  ["road1", (c) => c.rank >= 2, "A body on the road", "Nobody has moved it and the village it belongs to is four days behind you.",
    [["Bury them", { std: 5, cha: 3, t: "You buried a stranger properly and were late for the checkpoint." }],
     ["Take the headband to their village", { std: 9, t: "You carried it four days out of your way. Their village knew the name before you finished saying it." }],
     ["Walk on", { int: 3, t: "You walked on. Nobody else had seen it." }]]],
  ["road2", (c) => c.rank >= 2, "The inn with one room", "There is one room left and a shinobi from a village you are not at war with yet.",
    [["Share it", { cha: 6, t: "You shared a room with somebody who might be across a field from you in two years. Neither of you slept much." }],
     ["Sleep outside", { con: 5, t: "You slept in the tree line in the rain and were fresher for it than they were." }],
     ["Take the room by rank", { std: -4, inf: 4, t: "You pulled rank on a foreign shinobi in a border inn. They remembered your face." }]]],
  ["gift1", (c) => c.rank >= 3, "The client's gift", "A grateful client has sent something to your quarters that is worth more than the mission paid.",
    [["Keep it", { ryo: [40000, 120000], inf: 3, t: "You kept it and did not declare it. Half the roll does the same and the other half says they do not." }],
     ["Declare it", { std: 7, t: "You handed it in. The quartermaster logged it and looked at you like you had done something strange." }],
     ["Send it back", { cha: 5, std: 4, t: "You sent it back with a note. They sent a longer note in return and hired you three more times." }]]],
  ["squad2", (c) => c.team && c.team.some((t) => t.alive), "Somebody is drinking", "One of your squad has been turning up to briefings still smelling of last night.",
    [["Cover for them", { rel: 18, t: "You covered. It held for a season and then it did not." }],
     ["Tell them privately", { rel: 8, cha: 4, t: "You said it to their face with nobody else in the room. They took it badly, and came back the next day." }],
     ["Report it", { rel: -25, std: 8, t: "You reported it. They were pulled from the roll for six months and have never spoken to you since." }]]],
  ["fear1", (c) => c.rank >= 3 && c.kills >= 5, "The one you cannot stop thinking about", "There was a face in the last mission that has not left. You have started avoiding that road.",
    [["Go back to the place", { con: 7, hp: -6, t: "You went back and stood there until it was just a road again. It took two visits." }],
     ["Talk to somebody about it", { cha: 7, hp: 8, t: "You told your captain. They said the thing everybody says and it helped more than it should have." }],
     ["Bury it", { gen: 6, hp: -8, t: "You put it somewhere and closed the lid. You sleep, mostly." }]]],
  ["fame1", (c) => c.standing >= 70, "The children at the gate", "There are kids waiting when you come back through now, and one of them has copied your stance.",
    [["Show them properly", { cha: 8, std: 5, t: "You spent an afternoon fixing their stances. Four of them will be jonin one day and all four will mention it." }],
     ["Wave and keep walking", { t: "You waved. It is not your job and you were tired." }],
     ["Ask the Kage's office to move the gate detail", { std: -6, int: 3, t: "You asked for the gate to be cleared. It was cleared by the evening." }]]],
  ["order2", (c) => c.rank >= 4 && !c.rogue, "The name on the list", "The Kage's office has given you a list of your own village's people to watch. One of the names is somebody you trust.",
    [["Watch them properly", { std: 8, cha: -5, t: "You watched them for a year and reported that there was nothing. There was nothing." }],
     ["Warn them", { std: -12, inf: 6, t: "You told them they were on a list. They thanked you and left the village within the month." }],
     ["Refuse the assignment", { std: -8, cha: 6, t: "You handed the list back. Somebody else got it and did the job." }]]],
  ["greed1", (c) => c.rank >= 4, "The other village's offer", "A recruiter from somewhere else has made a specific, large, polite offer.",
    [["Refuse and report it", { std: 12, t: "You reported the approach in full. Two weeks later the recruiter was gone and nobody said where." }],
     ["Refuse and say nothing", { int: 5, ryo: [0, 0], t: "You said no and kept it to yourself. You have thought about the number since." }],
     ["Take the money and stay", { ryo: [180000, 400000], inf: 10, t: "You took their money and did not leave. They have not asked for it back." }]]],
  ["death2", (c) => c.age >= 30 && c.team && c.team.some((t) => !t.alive), "The letter you have to write", "It falls to you to write to the family. You have started it four times.",
    [["Tell them the truth", { cha: 8, hp: -5, t: "You wrote what happened, including the part that was your call. They wrote back, and they were kind about it." }],
     ["Tell them it was quick", { cha: 3, t: "You wrote that it was quick. It was not." }],
     ["Deliver it in person", { cha: 12, std: 6, hp: -8, t: "You walked four days and said it standing in their kitchen. They made you stay for a meal." }]]],
  ["power1", (c) => power(c) >= 70, "Somebody wants to test you", "A jonin from another village has been asking around about you by name, and not unkindly.",
    [["Meet them", { std: 6, tai: 5, t: "You met on neutral ground and went twenty minutes without a decision. Both of you learned something." }],
     ["Decline", { int: 4, t: "You declined. There is nothing to win and a reputation to lose." }],
     ["Meet them and hold back", { gen: 6, int: 4, t: "You met them and did not show them anything real. They left thinking they had your measure." }]]],
  ["age1", (c) => c.age >= 25 && c.age <= 40, "The house", "You have enough put away to buy something with a door that locks and a room you do not need.",
    [["Buy it", { ryo: [-200000, -200000], std: 5, hp: 6, t: "You bought a house. It is the first place that has been yours and you keep going back to it between missions." }],
     ["Keep the quarters", { ryo: [60000, 60000], t: "You stayed in the barracks. Cheaper, and closer to the gate when the call comes at four." }],
     ["Buy it for somebody else", { cha: 12, std: 8, ryo: [-200000, -200000], t: "You bought it and put somebody else's name on it. They have not worked out how to thank you." }]]],
  ["succ1", (c) => c.rank >= 5, "The one they want you to name", "The Kage's office has asked you, informally, who should have your position when you are done with it.",
    [["Name the strongest", { std: 6, t: "You named the strongest. Nobody argued and two people stopped speaking to you." }],
     ["Name the one who listens", { cha: 8, int: 4, t: "You named the one who takes correction. The Kage's office questioned it and you did not withdraw it." }],
     ["Refuse to name anybody", { std: -5, int: 6, t: "You said it was not yours to decide. The list was made without you and it was worse." }]]],
];

QUICK.forEach(([id, w, t, d, opts]) => {
  DILEMMAS.push({ id, w, t, d, a: opts.map(([label, o]) => ({ t: label, e: (c, L) => {
    ["nin","tai","gen","int","spd","str","cha","con"].forEach((k) => { if (o[k]) c.stats[k] = cl(c.stats[k] + o[k]); });
    if (o.std) c.standing = cl(c.standing + o.std);
    if (o.inf) c.infamy = cl(c.infamy + o.inf);
    if (o.hp) c.health = cl(c.health + o.hp);
    if (o.ryo) c.ryo = Math.max(0, c.ryo + (o.ryo[1] > o.ryo[0] ? rr(o.ryo[0], o.ryo[1]) : o.ryo[0]));
    if (o.rel && c.team) { const al = c.team.filter((x) => x.alive); if (al.length) al[0].rel = cl(al[0].rel + o.rel); }
    P(L, o.t, o.std && o.std < 0 ? "b" : o.hp && o.hp < 0 ? "b" : "g");
  } })) });
});

export function rollDilemma(c) {
  const seen = c.seenDilemmas || [];
  const pool = DILEMMAS.filter((d) => !seen.includes(d.id) && d.w(c));
  return pool.length ? pick(pool) : null;
}
