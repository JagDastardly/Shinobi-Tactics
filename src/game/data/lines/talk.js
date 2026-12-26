/* What people say to you about something that has happened. x: { p: who is speaking, role: mate | teacher | spouse | sibling | kid |
   rival | elder, temper, f: the fact it is about, trust: 0 to 100 }. A line lists what has to be true before anybody can say it */
import { lines } from "../../systems/lines.js";
import { seen } from "../../core/facts.js";
import { F, he, him, his } from "./who.js";

const role = (...r) => ({ x }) => r.includes(x.role), temper = (...t) => ({ x }) => t.includes(x.temper) || t.includes(x.also), near = (n) => ({ x }) => x.trust >= n, far = (n) => ({ x }) => x.trust < n;
const all = (...l) => (f) => { let o = {}; for (const g of l) { const r = g(f); if (!r) return null; if (r !== true) o = { ...o, ...r }; } return o; };
const not = (g) => (f) => !g(f);
/* something the two of you were in together, not longer than ten years ago */
const together = ({ c, x }) => { const j = seen(c, "job", 10).find((q) => (q.who || []).includes(x.p.name) && q.t); return j && { t: j.t, pl: j.pl }; };
const spared = ({ c }) => (c.spared || 0) > 0 || seen(c, "spared", 8).length > 0;
const trait = (...t) => ({ c }) => (c.traits || []).some((q) => t.includes(q.id));
const way = (w) => ({ c }) => !!c.nindo && c.nindo.id === w && !c.nindo.broken;
const noclan = ({ c }) => c.clan === "Civilian-born"; const clan = (n) => ({ c }) => c.clan === n;
const keep = (k) => ({ c }) => (c.keep || {}).k === k; const late = ({ c }) => c.age >= 26; const early = ({ c }) => c.age <= 17;
const killer = ({ c }) => (c.kills || 0) >= 10; const clean = ({ c }) => !(c.kills || 0);
const heir = ({ c }) => !!(c.legacy && c.legacy.from) && { old: F(c.legacy.from) };

/* ---------- a promotion ---------- */
lines("say:rank", [
  ["blunt", temper("blunt"), () => "“You should have had this two years ago. I told them so, and they did not like hearing it.”"],
  ["jealous", temper("jealous"), () => "“Congratulations. I put my own name forward this year as well. You probably did not know that.”"],
  ["loyal", temper("loyal"), () => "“I would follow you if they had not promoted you. Now it is at least official.”"],
  ["patient", temper("patient"), () => "“You did not talk about it once, all year. I noticed, and so did the people who voted.”"],
  ["gentle", temper("gentle", "merciful"), () => "“I am glad. I only hope that they do not send you further away because of it.”"],
  ["suspicious", temper("suspicious"), () => "“Think about who gains from this. They never give anybody a vest for nothing.”"],
  ["greedy", temper("greedy"), () => "“It is a third more pay. You are buying dinner.”"],
  ["job", together, (f) => "“They asked me what you are like on a mission. I told them about " + f.pl + ", and after that nobody had any more questions.”"],
  ["spared", spared, () => "“Some of the council voted against you because you let somebody go who was beaten. I thought you were right.”"],
  ["noclan", noclan, () => "“Somebody asked which clan you are from. When I said that you have none, he checked the paper again.”"],
  ["uchiha", all(clan("Uchiha"), late), () => "“They turned you down before because you are an Uchiha. I am glad they finally stopped.”"],
  ["spouse", role("spouse"), () => "“I have already sewn the new badge on. It is a little crooked, but nobody will look closely.”"],
  ["kid", role("kid"), () => "“Does this mean that you will be home less?”"],
  ["teacher", role("teacher"), () => "“When I first had you on my squad, I wrote that you would never listen to anybody. I will have to correct that report.”"],
  ["rival", role("rival"), () => "“Do not get used to being ahead of me.”"],
  ["heir", heir, (f) => "“" + f.old + " would have said nothing at all, and then told everybody on the street.”"],
  ["young", early, () => "“You are the youngest person in that room by years. Let them talk first, and then say what you think.”"],
  ["word", way("word"), () => "“What decided it was that you do what you say. An old man on the council said that he could count the others on one hand.”"],
], ["“Congratulations. You earned it.”"]);

/* ---------- a wedding ---------- */
lines("say:wed", [
  ["mate", role("mate"), (f) => "“I have never seen you nervous before a mission. Today you put your left shoe on your right foot.”"],
  ["blunt", temper("blunt"), (f) => "“I did not think that it would last when you met " + F(f.x.f.who) + ". I was wrong, and I wanted to tell you that today.”"],
  ["teacher", role("teacher"), () => "“Most of us learn too late to come home on time. Start now.”"],
  ["sibling", role("sibling"), (f) => "“" + F(f.x.f.who) + " asked me what you were like as a child. I told the truth, so be prepared.”"],
  ["rival", role("rival"), () => "“You have something to lose now. Fight accordingly.”"],
  ["gentle", temper("gentle", "charming"), () => "“I cried, and I am not going to pretend that it was the wind.”"],
  ["loss", ({ c }) => seen(c, "death", 6)[0] && { d: seen(c, "death", 6)[0].who }, (f) => "“I kept an empty chair next to mine for " + (f.d.startsWith("your ") ? f.d : F(f.d)) + ". I hope that was all right.”"],
  ["job", together, (f) => "“When we were stuck near " + f.pl + ", you told me that you would marry this one if we got out. I have been waiting for the invitation ever since.”"],
  ["clan", ({ c }) => c.clan !== "Civilian-born" && { l: c.clan }, (f) => "“The older " + f.l + " have been counting who came and who did not. I counted who danced.”"],
], ["“I wish you both a long life.”"]);

/* ---------- a birth ---------- */
lines("say:born", [
  ["mate", role("mate"), (f) => "“" + F(f.x.f.who) + " looked at me for a whole minute without blinking. That is going to be a shinobi.”"],
  ["teacher", role("teacher"), () => "“You will be more careful now. It is not a weakness, whatever people tell you.”"],
  ["sibling", role("sibling"), (f) => "“I am going to teach " + F(f.x.f.who) + " everything that you were not allowed to do.”"],
  ["spouse", role("spouse"), () => "“You are holding the baby as if it were a paper bomb. Come here, I will show you.”"],
  ["kid", role("kid"), (f) => "“" + F(f.x.f.who) + " is very small. Was I that small?”"],
  ["blunt", temper("blunt", "stubborn"), () => "“Tell the mission desk that you are not going anywhere this month. If they argue, send them to me.”"],
  ["suspicious", temper("suspicious"), (f) => "“Do not let anybody write down what " + F(f.x.f.who) + " can or cannot do before it has to be written down.”"],
  ["heir", heir, (f) => "“There is a little of " + f.old + " around the eyes. Everybody at the table saw it, and nobody wanted to be the first to say so.”"],
  ["beast", ({ c }) => !!c.beast, () => "“You were awake again last night, watching the door. Nobody is coming for the child. I checked as well.”"],
], [(f) => "“" + F(f.x.f.who) + " is a good name.”"]);

/* ---------- a funeral ---------- */
const dead = (f) => (f.x.f.who.startsWith("your ") ? f.x.f.who : F(f.x.f.who)), Dead = (f) => dead(f).replace(/^y/, "Y");
lines("say:death", [
  ["mate", all(role("mate"), ({ x }) => x.f.how === "squad"), (f) => "“I went to " + dead(f) + "'s room to pack it up. There was a list of things to do on the wall. We were on it.”"],
  ["blunt", temper("blunt"), () => "“Nobody could have changed it. If somebody tells you otherwise, they were not there.”"],
  ["gentle", temper("gentle", "merciful"), () => "“You do not have to say anything. I only wanted to sit here for a while.”"],
  ["stubborn", temper("stubborn", "patient"), (f) => "“I put flowers down for " + dead(f) + " this morning. I am going to do it every year, and I would like you to come with me.”"],
  ["teacher", role("teacher"), () => "“I have buried eleven of my students. I remember what each of them was bad at, and I miss that most of all.”"],
  ["spouse", role("spouse"), (f) => "“You said " + dead(f) + "'s name in your sleep. I did not wake you.”"],
  ["kid", role("kid"), (f) => "“Is " + dead(f) + " coming back?”"],
  ["rival", role("rival"), (f) => "“I did not like " + dead(f) + ", but I would rather have gone on not liking " + dead(f) + " for another forty years.”"],
  ["job", all(together, ({ x }) => x.f.how !== "parent"), (f) => "“The three of us sat around a fire near " + f.pl + " once and laughed until we could not breathe. I cannot remember what about.”"],
  ["parent", ({ x }) => x.f.how === "parent", () => "“Your street has collected money for the stone. They would not tell me who started it.”"],
], [(f) => "“I am sorry about " + dead(f) + ".”"]);

/* ---------- a friend leaves, a rival comes back ---------- */
lines("say:left", [
  ["mate", role("mate"), (f) => "“" + F(f.x.f.who) + " did not say goodbye to me either.”"],
  ["blunt", temper("blunt"), (f) => "“I saw it coming, and I did not say anything. That was a mistake, and I am telling you now.”"],
  ["loyal", temper("loyal"), (f) => "“I am not going anywhere, in case you were wondering.”"],
  ["teacher", role("teacher"), () => "“You will want to go after your friend. Wait for a month. Then ask me again.”"],
  ["spouse", role("spouse"), (f) => "“You have set out a cup for " + F(f.x.f.who) + " again. I will put it back in the cupboard.”"],
], [(f) => "“I heard about " + F(f.x.f.who) + ".”"]);
lines("say:back", [
  ["mate", role("mate"), (f) => "“" + F(f.x.f.who) + " asked after you at the gate, and wanted to know whether you still lead with the left.”"],
  ["blunt", temper("blunt"), (f) => "“" + F(f.x.f.who) + " is back, and better than before. You should know that before you meet.”"],
  ["spouse", role("spouse"), (f) => "“I met " + F(f.x.f.who) + " at the market. You never told me that " + F(f.x.f.who) + " is polite.”"],
  ["teacher", role("teacher"), () => "“You two were never as good as in the years when you were trying to beat each other.”"],
], [(f) => "“" + F(f.x.f.who) + " is back in the village.”"]);

/* ---------- the first time you kill, and the first time you lose ---------- */
lines("say:kill", [
  ["mate", role("mate"), () => "“I washed your gloves. You had left them in the snow.”"],
  ["blunt", temper("blunt"), () => "“It was him or one of us. That will not help you tonight, but it will be true tomorrow as well.”"],
  ["teacher", role("teacher"), () => "“I am not going to ask how you are. I am going to be on the training ground at six, and you can come or not.”"],
  ["gentle", temper("gentle", "merciful"), () => "“I went through his pockets for a name, so that somebody can write to his family. I will do it, if you do not want to.”"],
  ["reckless", temper("reckless"), () => "“You were fast. I know that this is not what you want to hear.”"],
  ["spouse", role("spouse"), () => "“You washed your hands four times. They are clean.”"],
  ["life", way("own"), () => "“You could still stop. People open shops. I would come and buy something.”"],
  ["uchiha", clan("Uchiha"), () => "“Did your eyes hurt? They say that it starts like that.”"],
], ["“The first time is the worst. I am told that this is supposed to comfort people.”"]);
lines("say:loss", [
  ["mate", role("mate"), () => "“We are alive. I have read about squads that won and were not.”"],
  ["blunt", temper("blunt"), () => "“You dropped your guard after the second hit. I will show you, when you can stand.”"],
  ["rival", role("rival"), () => "“Nobody is allowed to beat you before I do. Get up.”"],
  ["teacher", role("teacher"), () => "“Good. Now I can teach you something.”"],
  ["spouse", role("spouse"), () => "“The medic said three weeks. I heard him, so do not tell me that he said one.”"],
  ["kid", role("kid"), () => "“Did the other one look worse?”"],
  ["proud", trait("genius", "prodigy"), () => "“You have never had to learn how to lose. Most of us could have given you lessons.”"],
], ["“You will do better next time.”"]);

/* ---------- a promise broken ---------- */
lines("say:broke", [
  ["who", ({ x }) => x.f.who === x.p.name, () => "“You gave me your word. I had already told people that you would be there.”"],
  ["blunt", temper("blunt"), (f) => "“" + F(f.x.f.who || "Somebody") + " waited for you. I thought that you should know how long.”"],
  ["loyal", temper("loyal", "stubborn"), () => "“You will have a reason. I would like to hear it before I hear it from somebody else.”"],
  ["word", way("word"), () => "“You of all people.”"],
  ["spouse", role("spouse"), () => "“You have hardly eaten. Go there and apologize. It will not get easier next week.”"],
], ["“People have heard that you did not keep your word.”"]);

/* ---------- a child leaves the Academy ---------- */
lines("say:grad", [
  ["spouse", role("spouse"), (f) => "“I gave " + F(f.x.f.who) + " your old kunai pouch. I hope that you do not mind. It was in the box with the winter things.”"],
  ["kid", ({ x }) => x.f.who === x.p.name, () => "“They called my name third. I looked for you, and you were standing at the back, where you always stand.”"],
  ["mate", role("mate"), (f) => "“I remember " + F(f.x.f.who) + " hiding under your table. I am too young for this.”"],
  ["teacher", role("teacher"), (f) => "“I have been asked whether I would take " + F(f.x.f.who) + ". I said that I have done my duty with one of you.”"],
  ["heir", heir, (f) => "“That makes three of you, with " + f.old + ". People will start to compare. Do not let them do it at your table.”"],
  ["taught", ({ c, x }) => (c.kids || []).some((k) => k.name === x.f.who && (k.trained || 0) >= 4), (f) => "“The examiner asked " + F(f.x.f.who) + " who had taught that throw. He should have guessed.”"],
], [(f) => "“You can be proud of " + F(f.x.f.who) + ".”"]);

/* ---------- the clan is in danger ---------- */
lines("say:warn", [
  ["sibling", role("sibling"), () => "“I have packed two bags. One of them is yours. I hope that I look stupid next week.”"],
  ["spouse", role("spouse"), () => "“If you tell me to leave with the children, I will go. But you have to tell me, and not hint at it.”"],
  ["mate", role("mate"), () => "“I am supposed to be on the wall that night. I have asked for a different wall.”"],
  ["blunt", temper("blunt"), () => "“Everybody knows, and nobody says it aloud. So I am saying it.”"],
  ["teacher", role("teacher"), () => "“I have seen this once before. The people who lived were the ones who did not wait for proof.”"],
], ["“Be careful this year.”"]);

/* ---------- growing old ---------- */
lines("say:old", [
  ["mate", role("mate"), () => "“We are the last two who still know the old hand signals. The young ones think that we are scratching ourselves.”"],
  ["spouse", role("spouse"), () => "“You stopped on the stairs today and pretended to look at the picture. I have been doing it for two years.”"],
  ["kid", role("kid"), () => "“Let me carry that. No, let me.”"],
  ["rival", role("rival"), () => "“I still think that I would have won, if they had not called us in for dinner that day.”"],
  ["blunt", temper("blunt"), () => "“You are slower. You are also right more often. I would take the second one.”"],
  ["killer", killer, () => "“Do you still think about them? I do. I stopped counting so that I would remember their faces and not a number.”"],
  ["clean", clean, () => "“You got this old in this work and never killed anybody. I used to think that it was luck.”"],
  ["job", together, (f) => "“I went back to " + f.pl + " last month. It is a very ordinary place. I had remembered it larger.”"],
], ["“You look well for your age.”"]);
void near; void far; void not; void he; void him; void his; void keep;
