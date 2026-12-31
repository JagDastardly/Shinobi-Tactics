/* Things that happen to you */
import "../core/grown.js";
import { ask } from "../systems/registry.js";
import "../data/missions.js"; /* load order: keep this line first */
import "../data/jutsu.js";
import { NAMED } from "../data/shinobi.js";
import { CRISIS_BACKERS, chron, crisisBack, relOf, treatyDefend } from "../world/chronicle.js";
import { landOf } from "../world/lands.js";
import { disasterRelief, ironCrisisResolve, momentOf, rumor, secretPublish, vendettaEnd } from "../world/consequences.js";
import { grudgeOf, remember, rememberVillage } from "../world/memory.js";
import { HARD_QS, answerOf, hardQDecide } from "../world/questions.js";
import { civilSide, scarAdd, scarOf } from "../world/legacy.js";
import { beatenKill, beatenTake } from "../clans/clanwar.js";
import { beatenEnd, forceOdds, holdOdds, talkOdds, teaches } from "../systems/beaten.js";
import { feudWon } from "../systems/feud.js";
import { addTitle } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { SURNAMES } from "../data/lore.js";
import { P, cl, givenName, money, pick, power, roll, rr, clanName } from "../core/helpers.js";
import { door } from "../core/growth.js";
import { lucky } from "../core/luck.js";
import { oddsWord } from "../systems/scenes.js";
import { firstName } from "../core/text.js";
import { leads, lordOf } from "../core/leads.js";


/* ============================ THINGS THAT HAPPEN TO YOU ============================ */
/* The ones that something in the world sets off by name (c.dilemma). Decisions that come from your own life are in systems/moments.js */
export const DILEMMAS = [
  /* ---- the ones the world forces on you, never rolled at random ---- */
  { id: "crisis", w: () => false, t: (c) => "The Struggle for the Seat",
    d: (c) => { const k = (c.crises || []).find((x) => !x.done && x.vid === ((c.dilemmaCtx || {}).vid)); return k ? k.cands[0].n + " leads " + vName2(k.vid) + ", but three others want the seat. " + k.cands.map((x) => x.n + " has " + CRISIS_BACKERS[x.k]).join("; ") + ". All four have asked for your support, because people listen to you." : "The struggle for the seat is already over."; },
    a: [
      { t: "Support the council's choice", e: (c, L) => crisisBack(c, L, "council") },
      { t: "Support the daimyo's candidate", e: (c, L) => crisisBack(c, L, "daimyo") },
      { t: "Support the clans' candidate", e: (c, L) => crisisBack(c, L, "clans") },
      { t: "Support the one the people want", e: (c, L) => crisisBack(c, L, "people") },
      { t: "Stay out of it", e: (c, L) => { P(L, "You told all four of them that you would not take a side.", "n"); } },
    ] },
  { id: "lastcall", w: () => false, t: (c) => "One last time",
    d: (c) => "You are " + c.age + " years old. Before dawn a messenger came to your door: " + ["a large beast is attacking travelers on the northern road", "an S-rank missing-nin has broken into the village", "the fort on the border has not answered for two days"][(c.year + c.age) % 3] + ", and most of the strong shinobi are away. The council asks whether you can come.",
    a: [
      { t: "Take your blade and go", s: (c) => "You are not as strong as you used to be. " + oddsWord(cl(40 + (power(c) - 60) * 1.5, 15, 90)) + ".", e: (c, L) => { if (lucky(c, cl(40 + (power(c) - 60) * 1.5, 15, 90))) { c.standing = cl(c.standing + 15); addTitle(c, "The Old Guard"); chron(c, { cat: "villages", line: c.name, big: true, txt: "At " + c.age + ", " + c.name + " went out to fight for " + vName2(c.village) + " once more, and won." }); P(L, "You fought for the village once more, and you won. You were slower than you used to be, and knew earlier what the other one would do.", "e"); } else { c.health = Math.max(1, c.health - 60); chron(c, { cat: "villages", line: c.name, txt: "At " + c.age + ", " + c.name + " went out to fight for " + vName2(c.village) + " once more, and was carried home badly wounded." }); P(L, "You fought for the village once more and were beaten. They carried you home badly wounded.", "b"); } } },
      { t: "Send your students instead", e: (c, L) => { const st = pick((c.formerStudents || []).filter((s2) => !s2.dead && !s2.rogue)); if (!st) { c.standing = cl(c.standing - 4); P(L, "You have no student who could go in your place. The village sent a squad of Chunin, and one of them asked why you had not come.", "n"); return; } if (roll(70)) { st.path = (st.path || []).concat([{ y: c.year, t: "went to fight in place of " + c.name }]); P(L, st.name + " went in your place, won, and came to tell you about it the same evening.", "g"); } else { st.dead = c.year; st.path = (st.path || []).concat([{ y: c.year, t: "was killed in a fight that " + c.name + " had been called to" }]); chron(c, { cat: "deaths", line: c.name, txt: c.name + " was asked to fight for " + vName2(c.village) + " and sent a former student instead. " + st.name + " was killed." }); P(L, st.name + " went in your place and was killed. The council sent you the report.", "b"); } } },
      { t: "“I'm too old for this.”", e: (c, L) => { c.standing = cl(c.standing - 5); P(L, "You stayed at home, and a squad of younger Jonin went. Some people had hoped for you, and said so.", "n"); } },
    ] },
  { id: "treatychallenge", w: () => false, t: (c) => "The Challenged Treaty",
    d: (c) => { const x = c.dilemmaCtx || {}; const who = x.author === c.name ? "your" : "your " + (relOf(c, x.author) || "family's"); return vName2(x.who || "konoha") + " wants to end " + (x.name || "the treaty") + ". It is " + who + " treaty, signed at Tetsu. The envoy says that the borders and the prices in it are out of date. The court asks you for a statement, because of your name."; },
    a: [
      { t: "Speak for it in Tetsu", e: (c, L) => treatyDefend(c, L, 80, 6) },
      { t: "Write to the Arbiter", e: (c, L) => treatyDefend(c, L, 50, 2) },
      { t: "Send no answer", e: (c, L) => treatyDefend(c, L, 30, 0) },
    ] },
  /* ---- V11: the world arriving at your door ---- */
  { id: "grudgemeet", w: () => false, t: (c) => "An old enemy asks for a meeting",
    d: (c) => { const g = grudgeOf(c, (c.dilemmaCtx || {}).name); return g ? (c.dilemmaCtx || {}).name + " has asked you for a meeting. " + (g.age > 0 ? "It has been " + g.age + (g.age === 1 ? " year" : " years") + " since the two of you fell out, and what " : "The two of you have fallen out, and what ") + "they say about you is: \u201c" + g.reason + ".\u201d " + (g.forgive === "Unlikely" ? "People who know them do not believe that they will ever forgive you." : g.forgive === "Difficult" ? "People who know them say that it would take more than words." : "People who know them say that they are tired of it.") : "The meeting has been called off."; },
    a: [
      { t: "Go and apologize", e: (c, L) => { const n = (c.dilemmaCtx || {}).name; const g = grudgeOf(c, n); const ok = g && lucky(c, g.forgive === "Unlikely" ? 25 : g.forgive === "Difficult" ? 50 : 75); if (ok) { remember(c, n, "We made peace in " + c.year, (g ? g.lvl : 5) + 2); chron(c, { cat: "villages", line: c.name, txt: c.name + " and " + n + " have made peace" + (g && g.reason ? ". It had begun with this: “" + g.reason + "”" : "") + "." }); P(L, "You apologized and meant it. " + n + " listened to the end, poured you a cup of tea, and said that it was enough.", "e"); } else { remember(c, n, "You apologized, and it was not enough", 1); P(L, "You apologized. " + n + " listened, said that it was not enough, and went home.", "n"); } } },
      { t: "Go, but only listen", e: (c, L) => { const n = (c.dilemmaCtx || {}).name; remember(c, n, "You came when I asked", 2); P(L, "You went and listened to everything " + n + " had to say. You did not apologize, and you did not argue.", "n"); } },
      { t: "Do not go", e: (c, L) => { const n = (c.dilemmaCtx || {}).name; remember(c, n, "You would not even meet me", -2); rumor(c, n + " asked " + c.name + " for a meeting and was refused.", "rumored", n); P(L, "You did not go. " + n + " tells people that you were afraid to come.", "b"); } },
    ] },
  { id: "vendettameet", w: () => false, t: (c) => "Someone at Your Door",
    d: (c) => { const ch = (c.chains || []).find((x) => x.id === (c.dilemmaCtx || {}).chain); const d = ch ? ch.data : {}; return (d.rel || "A stranger") + ", " + (d.relWord || "kin") + " of " + (d.victim || "somebody your family killed") + ", is standing at your door, without a weapon. They want to know what your family is going to do about that death."; },
    a: [
      { t: "Apologize for your family", e: (c, L) => { const ch = (c.chains || []).find((x) => x.id === (c.dilemmaCtx || {}).chain); if (ch && lucky(c, 60)) { ch.peace = true; P(L, "You apologized for what your family had done, and said the name of the dead aloud. They accepted it, and will not look for revenge.", "g"); } else P(L, "You apologized for your family. They said that it does not bring anybody back, and went away.", "n"); c.stats.cha = cl(c.stats.cha + 2); } },
      { t: "Pay for the death", e: (c, L) => { const g = Math.min(c.ryo, 250000); c.ryo -= g; const ch = (c.chains || []).find((x) => x.id === (c.dilemmaCtx || {}).chain); if (ch && lucky(c, g >= 150000 ? 75 : 40)) { ch.peace = true; P(L, "They took " + money(g) + " for the family of the dead, and promised that nobody will look for revenge.", "g"); } else P(L, "They took " + money(g) + " and left without a promise.", "n"); } },
      { t: "“They had it coming.”", e: (c, L) => { c.standing = cl(c.standing - 2); c.stats.con = cl(c.stats.con + 2); P(L, "You said it to their face. They answered that they would come back with the rest of the family, and went away.", "b"); } },
    ] },
  { id: "feudmatch", w: () => false, t: (c) => "A Match across the Feud",
    d: (c) => "A go-between from " + ((c.dilemmaCtx || {}).fam || "the other family") + " has come to your house and offers a marriage between you and one of theirs. If both families accept it, the feud is over. Some of them are against it.",
    a: [
      { t: "Accept the match", e: (c, L) => { const f = (c.dilemmaCtx || {}).fam; const v = (c.vendettas || []).find((x) => x.fam === f && !x.ended); const nm = givenName(c.gender === "m" ? "f" : "m") + " " + ((v && v.surname) || ""); c.spouse = { name: nm.trim(), rel: rr(45, 70) }; ask("wedding", c); if (roll(60)) { vendettaEnd(c, L, f, "marriage"); momentOf(c, "The feud is over", "Two families that had fought each other are one family now.", "good"); } else if (v) { v.heat = Math.round(v.heat / 2); v.divided = c.year; chron(c, { cat: "villages", cause: v.root, line: c.name, big: true, txt: c.name + " and " + c.spouse.name + " have married. Half of " + v.fam + " came to the wedding, and the other half goes on with the feud." }); P(L, "You married " + c.spouse.name + ". Half of " + v.fam + " came to the wedding. The others go on with the feud, but there are fewer of them now.", "n"); } } },
      { t: "Decline, politely", e: (c, L) => { const v = (c.vendettas || []).find((x) => x.fam === (c.dilemmaCtx || {}).fam && !x.ended); if (v) v.heat = cl(v.heat + 8); P(L, "You declined politely. They took it as an insult all the same.", "n"); } },
    ] },
  { id: "secretfound", w: () => false, t: (c) => "The Hidden File",
    d: (c) => { const sx = (c.secrets || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return sx ? "You have found a file that proves a lie. The official story is that " + sx.cover + ". The truth is that " + sx.truth + ". " + (sx.vid === c.village ? "Your own village has kept it secret." : vName2(sx.vid) + " has kept it secret.") : "The file is gone."; },
    a: [
      { t: "Publish it", e: (c, L) => { const sx = (c.secrets || []).find((x) => x.id === (c.dilemmaCtx || {}).id); secretPublish(c, L, sx, false); } },
      { t: "Take money for your silence", e: (c, L) => { const sx = (c.secrets || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (!sx) return; sx.fate = "kept"; sx.keptBy = c.name; c.ryo += 140000; c.darkDeeds = (c.darkDeeds || 0) + 1; P(L, "You let them know that you have the file. A week later a messenger brought you " + money(140000) + " and asked you to forget about it.", "n"); } },
      { t: "Burn the file", e: (c, L) => { const sx = (c.secrets || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (sx) sx.fate = "buried"; P(L, "You burned the file. Nobody can prove it now, and you have told nobody that you once could.", "n"); } },
    ] },
  { id: "disaster", w: () => false, t: (c) => { const dz = ((c.world || {}).disasters || [])[(c.dilemmaCtx || {}).i]; return dz ? dz.n + " at Home" : "Bad News from Home"; },
    d: (c) => { const dz = ((c.world || {}).disasters || [])[(c.dilemmaCtx || {}).i]; return dz ? (/beast/i.test(dz.n) ? "A beast has attacked the " : "The " + dz.n.toLowerCase() + " hit the ") + landOf(dz.vid) + ". " + (lordOf(c, dz.vid) ? "It is your country, and the people there are waiting for your help." : leads(c) ? "Your village has to help the people there, and you decide how." : "The Kage's office is looking for shinobi who can help the people there.") : "The danger at home has passed."; },
    a: [
      { t: "Lead the relief", e: (c, L) => disasterRelief(c, L, (c.dilemmaCtx || {}).i, "lead") },
      { t: "Give money", e: (c, L) => disasterRelief(c, L, (c.dilemmaCtx || {}).i, "give") },
      { t: (c) => (leads(c) || c.daimyoSeat ? "Leave it to others" : "Keep taking missions"), e: (c, L) => disasterRelief(c, L, (c.dilemmaCtx || {}).i, "none") },
    ] },
  { id: "ironcrisis", w: () => false, t: (c) => (c.iron && c.iron.crisis ? c.iron.crisis.n : "A crisis at Tetsu"),
    d: (c) => { const k = c.iron && c.iron.crisis; return k ? (k.d ? k.d + " " : "") + "You are the Arbiter, and the five nations are waiting for your answer. " + (k.prev ? "The last time, the court had to deal with " + k.prev + ". " : "") + "Later Arbiters will point to what you decide now." : "The nations have settled it without you."; },
    a: [
      { t: "Hold to the judgment", e: (c, L) => ironCrisisResolve(c, L, "firm") },
      { t: "Give way a little", e: (c, L) => ironCrisisResolve(c, L, "bend") },
      { t: "Call all five nations together", e: (c, L) => ironCrisisResolve(c, L, "convene") },
    ] },
  { id: "retiredrefugees", w: () => false, t: (c) => "Refugees at Your Gate",
    d: (c) => "Families who have lost their homes are living in tents outside the village wall. Somebody told them that you used to be important, and now nine of them are standing at your gate. You are retired, and you have a house with empty rooms.",
    a: [
      { t: "Take a family in", e: (c, L) => { c.ryo = Math.max(0, c.ryo - 40000); c.standing = cl(c.standing + 4); chron(c, { cat: "villages", line: c.name, txt: c.name + " has taken a family of refugees into the house." }); P(L, "You took in a family with three children. The mother cooks for all of you, and the children have found every stair that creaks.", "g"); } },
      { t: "Organize the camp", e: (c, L) => { const W = c.world || {}; const r = (W.refugees || []).find((x) => x.to === c.village && !x.settled); if (r && lucky(c, 55)) { r.settled = c.year; chron(c, { cat: "villages", line: c.name, big: true, txt: c.name + " has turned the camp outside " + vName2(c.village) + " into a settlement with a well, a school and a name of its own." }); P(L, "You organized the camp: latrines, a list of names, and a school in a tent. Within the year the council took it over, and the tents became houses.", "e"); } else P(L, "You organized what you could, but there was food for only half of them. The others went on to the next village.", "n"); c.standing = cl(c.standing + 3); } },
      { t: "Close the gate", e: (c, L) => { c.standing = cl(c.standing - 2); P(L, "You closed the gate. They waited until it was dark, and then they went back to the tents.", "n"); } },
    ] },
  /* ---- 12.0: the world has agency ---- */
  { id: "hardq", w: () => false, t: (c) => (HARD_QS[(c.dilemmaCtx || {}).q] || { t: "A Hard Question" }).t,
    d: (c) => { const x = c.dilemmaCtx || {}; const Q = HARD_QS[x.q]; return Q ? Q.d(c, x) + (c.rank >= 6 && !c.rogue ? " You lead the village, and it is your decision." : " You are asked what you think. The council usually decides what most of the people who speak want.") : "The question has been settled without you."; },
    a: [0, 1, 2].map((i) => ({ t: (c) => { const Q = HARD_QS[(c.dilemmaCtx || {}).q]; return Q ? answerOf(Q.o[i], c.dilemmaCtx) : "…"; }, e: (c, L) => hardQDecide(c, L, i) })) },
  { id: "civilwar", w: () => false, t: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return cw ? cw.n : "Civil war"; },
    d: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (!cw) return "The fighting is over."; const kage = c.rank >= 6 && !c.rogue && cw.b === "the Kage's office"; return "In " + vName2(cw.vid) + " " + (kage ? cw.a + " took up arms against you. " : cw.a + " and " + cw.b + " are fighting each other. ") + (cw.why || []).map((w) => (kage ? w.replace("the Kage does not want", "you do not want") : w)).join(". ") + ". " + (kage ? "You have to decide what to do." : lordOf(c, cw.vid) ? "It is your country, and both sides have asked for your support." : "Both sides have asked you to fight for them."); },
    a: [
      { t: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return c.rank >= 6 && !c.rogue && cw && cw.b === "the Kage's office" ? "Negotiate with them" : "Stand with " + (cw ? cw.a : "the rebels"); },
        e: (c, L) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (cw) civilSide(c, L, cw.id, c.rank >= 6 && !c.rogue && cw.b === "the Kage's office" ? "settle" : "a"); } },
      { t: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return c.rank >= 6 && !c.rogue && cw && cw.b === "the Kage's office" ? "Crush the rebellion" : "Stand with " + (cw ? cw.b : "the Kage's office"); },
        e: (c, L) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (cw) civilSide(c, L, cw.id, c.rank >= 6 && !c.rogue && cw.b === "the Kage's office" ? "crush" : "b"); } },
      { t: (c) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); return c.rank >= 6 && !c.rogue && cw && cw.b === "the Kage's office" ? "Give them what they want" : "Bring them to one table"; },
        e: (c, L) => { const cw = ((c.ag || {}).civil || []).find((x) => x.id === (c.dilemmaCtx || {}).id); if (cw) civilSide(c, L, cw.id, c.rank >= 6 && !c.rogue && cw.b === "the Kage's office" ? "concede" : "settle"); } },
    ] },
  { id: "scarmatch", w: () => false, t: (c) => "A Match across the Border",
    d: (c) => { const x = c.dilemmaCtx || {}; const s = scarOf(c, c.village, x.foe); return "A family from " + vName2(x.foe) + " would like one of theirs to marry " + (x.kid || "your child") + ". " + (s && s.why.length ? "The two villages are not friends, because of " + s.why[0].t + (c.year - s.since > 1 ? ", " + (c.year - s.since) + " years ago" : "") + "." : "The two villages are not friends.") + " Both families hope that a marriage would help, and it would make trade easier for them."; },
    a: [
      { t: "Agree to the match", e: (c, L) => { const x = c.dilemmaCtx || {}; const k = (c.kids || []).find((y) => y.name === x.kid); if (k) k.wed = clanName(k.gender === "m" ? "f" : "m", pick(SURNAMES)); scarAdd(c, c.village, x.foe, -30, "a marriage between the two villages"); rememberVillage(c, x.foe, "Your family married into ours", 5); chron(c, { cat: "villages", line: c.name, big: true, txt: (x.kid || "A child of " + c.name) + " has married into a family from " + vName2(x.foe) + ". Some veterans on both sides did not come to the wedding." }); P(L, "They have married. An uncle on each side stayed at home because of the war. The others danced until the lamps went out.", "e"); } },
      { t: (c) => "Leave it to " + firstName(((c.dilemmaCtx || {}).kid || "them")), e: (c, L) => { const x = c.dilemmaCtx || {}; if (roll(50)) { const k = (c.kids || []).find((y) => y.name === x.kid); if (k) k.wed = clanName(k.gender === "m" ? "f" : "m", pick(SURNAMES)); scarAdd(c, c.village, x.foe, -22, "a marriage between the two villages"); chron(c, { cat: "villages", line: c.name, txt: (x.kid || "A child of " + c.name) + " has married into a family from " + vName2(x.foe) + "." }); P(L, (x.kid || "They") + " met them twice, and said yes.", "g"); } else P(L, (x.kid || "They") + " met them once, and said no. The messenger went home.", "n"); } },
      { t: "Refuse", e: (c, L) => { const x = c.dilemmaCtx || {}; scarAdd(c, c.village, x.foe, 4, "a marriage refused"); rememberVillage(c, x.foe, "Your family refused ours", -2); P(L, "You refused. The other family takes it as an insult, and tells people about it.", "n"); } },
    ] },
  { id: "beaten", w: () => false, t: (c) => (NAMED[(c.dilemmaCtx || {}).id] || { name: "They" }).name + " cannot get up",
    d: (c) => (NAMED[(c.dilemmaCtx || {}).id] || { name: "They" }).name + " has no strength left to fight, and nobody else is near. What happens now is up to you.",
    a: [
      { t: "Finish it", breaks: "life", s: "They are dead. Their family or their friends may want revenge.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "kill") },
      { t: "Take them alive", s: (c) => "To the Iron Vault. " + Math.round(holdOdds(c, c.dilemmaCtx || {})) + "% that they do not escape on the way.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "take") },
      { t: "Make them teach you", when: (c) => !!teaches(c, c.dilemmaCtx || {}), s: (c) => teaches(c, c.dilemmaCtx || {}) + ". " + forceOdds(c, c.dilemmaCtx || {}) + "% that they show you the real technique. You still have to study it.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "teach") },
      { t: "Question them, then let them go", s: (c) => Math.round(talkOdds(c, c.dilemmaCtx || {})) + "% that what they tell you is true.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "press") },
      { t: "Let them go", s: "They owe you their life, and they are free to do what they did before.", e: (c, L) => beatenEnd(c, L, c.dilemmaCtx || {}, "letgo") },
    ] },
  { id: "feudwon", w: () => false, t: (c) => (c.dilemmaCtx || {}).name + " is beaten",
    d: (c) => (c.dilemmaCtx || {}).name + " fought for " + (c.dilemmaCtx || {}).fam + " and has lost the duel. Witnesses from both families are standing around the field, and wait for what you do.",
    a: [
      { t: "Help them up", s: "Many of them will lose the wish to go on with the feud.", e: (c, L) => feudWon(c, L, c.dilemmaCtx || {}, "spare") },
      { t: "Name your terms", s: "They pay you, and keep quiet for a year.", e: (c, L) => feudWon(c, L, c.dilemmaCtx || {}, "terms") },
      { t: "Kill them", breaks: "life", s: "Some of them will be afraid of you, and others will want revenge.", e: (c, L) => feudWon(c, L, c.dilemmaCtx || {}, "kill") },
    ] },
  { id: "takealive", w: () => false, t: (c) => ((c.dilemmaCtx || {}).name || "They") + " is on the ground",
    d: (c) => { const x = c.dilemmaCtx || {}; return x.name + ", " + (x.title || "their commander") + ", is beaten and cannot get up. " + (x.kind === "head" ? "Both sides have stopped fighting and are watching. If you kill them, somebody else leads their clan from tonight. If you take them alive, their clan will pay a great deal to have them back." : "A prisoner can be ransomed, exchanged for peace, won over, released or executed.") ; },
    a: [
      { t: "Kill them", breaks: "life", e: (c, L) => beatenKill(c, L, c.dilemmaCtx || {}) },
      { t: "Take them alive", e: (c, L) => beatenTake(c, L, c.dilemmaCtx || {}) },
    ] },
  { id: "infiltration", w: () => false, t: (c) => "A Cloak with Red Clouds",
    d: (c) => "You saw one of the captains of the company take orders from a man in a black cloak with a red dawn on it. It is the cloak of Akatsuki. The captain saw you too, and offers you money if you keep quiet.",
    a: [
      { t: "Report it to your village", e: (c, L) => { const o = (c.orgs || []).find((x) => x.id === "mercs"); if (o) o.str = cl(o.str - 12); c.standing = cl(c.standing + 8); if (c.org) c.org.rep = Math.max(0, (c.org.rep || 0) - 20); chron(c, { cat: "outlaws", line: c.name, big: true, txt: c.name + " has exposed agents of Akatsuki in " + (o ? o.n : "the company") + "." }); P(L, "You reported it. Everybody who worked for Akatsuki was thrown out of the company within a week, and the others do not talk in front of you anymore.", "e"); } },
      { t: "Say nothing, and take the money", breaks: "village", e: (c, L) => { c.ryo += 160000; c.darkDeeds = (c.darkDeeds || 0) + 1; P(L, "You said nothing, and were given " + money(160000) + ". The company goes on working for Akatsuki.", "b"); } },
      { t: "Ask to meet the man in the cloak", e: (c, L) => { c.infamy = cl((c.infamy || 0) + 6); c.akaContact = c.year; P(L, "You waited at the meeting place until midnight. The man in the cloak spoke to you from a tree, and knew your name and your techniques. He said that Akatsuki would remember that you had asked.", "n"); } },
    ] },
  { id: "injurycareer", w: () => false, t: (c) => "Old Wounds",
    d: (c) => "The medic has looked at your old wounds again, and says that you cannot go on fighting like this for many more years. The Academy and the intelligence office have both asked whether you would work for them.",
    a: [
      { t: "Teach at the Academy", e: (c, L) => { if (c.rank >= 3 && !c.rogue) { c.career = { id: "teacher", since: c.year, xp: 0 }; P(L, "You teach at the Academy now. On the first day a boy asked you whether you had ever been in a real fight.", "g"); } else P(L, "You applied to the Academy, but it only takes Chunin of the village.", "n"); } },
      { t: "Go into intelligence", e: (c, L) => { if (c.stats.int >= 45) { c.career = { id: "intel", since: c.year, xp: 0 }; P(L, "You work in intelligence now. You read and write all day, and your old wounds do not matter there.", "g"); } else { c.stats.int = cl(c.stats.int + 3); P(L, "You applied for work in intelligence, but you did not know enough for it. You have started to study.", "n"); } } },
      { t: "Keep fighting", e: (c, L) => { c.stats.con = cl(c.stats.con + 4); c.health = cl(c.health - 4); P(L, "You still go on missions. The medic wrote a warning in your file, and told you to come back every month.", "n"); } },
    ] },
];
