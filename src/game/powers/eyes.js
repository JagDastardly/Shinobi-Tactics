/* Dojutsu, natures, and the ways */
import { here } from "../world/figures.js";
import "../battle/forms.js"; /* load order: keep this line first */
import { BEASTS, VILLAGES, tailed } from "../data/villages.js";
import { MOVES, NATURES } from "../data/jutsu.js";
import { NAMED, newsItem } from "../data/shinobi.js";
import { isGone, namedAge, lvlOf } from "../world/calendar.js";
import { chron } from "../world/chronicle.js";
import { addTitle } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { yoursBeast, there } from "../world/incidents.js";
import { learn, P, STAT_KEYS, cl, natureBlock, natureOdds, pick, power, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "../world/court.js";
import { door, tried, worn } from "../core/growth.js";
import { grade } from "../core/grades.js";
import { EYE_POWERS, OLD_POWERS } from "../data/mangekyo.js";
import { ask } from "../systems/registry.js";
import { lucky } from "../core/luck.js";


/* ============================ THE EYES ============================ */
/* a Sharingan is not a stat. it is three tomoe, then a pattern nobody else has,
   then a price, and then — for about four people ever — something else entirely. */
export const TOMOE = [
  { n: "One tomoe", d: "You can see what somebody is going to do a moment before it happens. It is very tiring.", gen: 4, acc: 1 },
  { n: "Two tomoe", d: "You can follow hand seals well enough to copy a technique, if you are quick.", gen: 7, acc: 2 },
  { n: "Three tomoe", d: "Your Sharingan is complete. You see everything that is done in front of you.", gen: 10, acc: 3 },
];

/* every Mangekyo is different. yours is rolled once and it is yours. */
export const MANGEKYO_POWERS = EYE_POWERS.concat(OLD_POWERS);

export const RINNEGAN_PATHS = [
  { id: "deva", n: "Deva Path", d: "You can push everything away from you, or pull it toward you, with a short pause in between.", j: "Almighty Push" },
  { id: "asura", n: "Asura Path", d: "Parts of your body turn into machines and weapons.", j: "Asura Mechanised Limb" },
  { id: "human", n: "Human Path", d: "You can pull the thoughts out of somebody's head and read them. It kills them.", j: "Human Path: Mind Reading" },
  { id: "animal", n: "Animal Path", d: "You can summon any animal, anywhere, without a contract.", j: "Summoning: Rinnegan Beasts" },
  { id: "preta", n: "Preta Path", d: "You can absorb every technique that is made of chakra.", j: "Preta Path Absorption" },
  { id: "naraka", n: "Naraka Path", d: "The King of Hell asks somebody a question, and takes the life of anybody who lies.", j: "Naraka Path: King of Hell" },
  { id: "outer", n: "Outer Path", d: "You can bring back the dead. It costs you years of your own life.", j: "Outer Path: Rinne Rebirth" },
];

[...MANGEKYO_POWERS.map((m) => ({ n: m.j, t: 6, k: "gen", p: 132, c: 46, e: m.eff })),
 ...RINNEGAN_PATHS.map((r) => ({ n: r.j, t: 6, k: "nin", p: 138, c: 48, e: null }))].forEach((m) => {
  if (!MOVES[m.n]) MOVES[m.n] = { name: m.n, tier: m.t, kind: m.k, nature: null, pow: m.p, cost: m.c, eff: m.e || null };
});

/* ---- the eye opens. every tomoe is a day you could name afterward. ----
   Three ways in, and the eye remembers which one it was: years of genjutsu work catching
   up with the blood (mastery), a run of fights you should not have walked out of (the
   edge), or somebody you could not save. What you do in the second after it opens — aim
   it, or carry it — tips the heart, and the heart decides what the Mangekyo becomes, how
   soon it comes, and how fast it takes your sight. */
export const EYE_GEN_AT = [30, 45, 60];

export const EYE_COPY_TIER = [0, 2, 3, 5];

/* what an eye cannot take: things that come from a body, a beast, a bloodline or a lineage, not from hand seals */
export const UNCOPYABLE = /Gate|Lotus|Peacock|Tiger|Elephant|Night Guy|Tailed Beast|Beast Bomb|Chakra Cloak|Chakra Mode|Kurama|Sage Mode|Sage Art|Baryon|Six Paths|Truth-Seeking|Rinnegan|Rinne|Byakugan|Eight Trigrams|Gentle Fist|Sharingan|Mangekyo|Amaterasu|Tsukuyomi|Susanoo|Kamui|Izanagi|Izanami|Kotoamatsukami|Kagutsuchi|Ohirume|Kanayago|Sarutahiko|Takemikazuchi|Kuraokami|Ishikoridome|Uzume|Kukurihime|Yatagarasu|Almighty Push|Universal Pull|Chibaku|Preta|Wood Style|Ice Style|Lava Style|Magnet Style|Explosion Style|Storm Style|Boil Style|Scorch Style|Dust Style|Crystal Style|Swift Style|Steel Style|Shikotsumyaku|Dance of the|Curse Mark|Edo Tensei|Reaper Death|Flying Thunder|Summoning|Infinite|Limbo|Heavenly Meteorite|Otsutsuki|Jogan|Tenseigan|Karma|Expansive|Ash Bones|Kaguya|Shadow Possession|Mind Body|Insect|Puppet|Ink|Sand|Lariat|Version|Cloak/;

export const copyable = (n) => !!MOVES[n] && !MOVES[n].forbidden && !UNCOPYABLE.test(n) && MOVES[n].kind !== "tai";

export const EYE_STAT_WORD = { gen: "Genjutsu", con: "Control", spd: "Speed", nin: "Ninjutsu", cha: "Chakra", int: "Intellect", tai: "Taijutsu", str: "Strength" };

export const EYE_STAGE = {
  1: { title: "Sharingan (1-tomoe)", head: "YOUR BLOOD REMEMBERS", gains: { gen: 4, con: 2 }, unlock: ["Sharingan: Copy", "Copy Wheel Eye", "Hell Viewing Illusion"] },
  2: { title: "Sharingan (2-tomoe)", head: "A SECOND TOMOE", gains: { gen: 7, spd: 3 }, unlock: ["Genjutsu: Sharingan", "Sharingan: Copy (up to tier 3)"] },
  3: { title: "Sharingan (3-tomoe)", head: "THE THIRD TOMOE", gains: { gen: 10, spd: 3, con: 2 }, unlock: ["Mirror Heaven Illusion", "Sharingan: Copy (up to tier 5)"] },
};

if (!MOVES["Genjutsu: Sharingan"]) MOVES["Genjutsu: Sharingan"] = { name: "Genjutsu: Sharingan", tier: 3, kind: "gen", nature: null, pow: 56, cost: 16, eff: "stun", seals: 0 };

if (MOVES["Copy Wheel Eye"]) MOVES["Copy Wheel Eye"] = { ...MOVES["Copy Wheel Eye"], kind: "buff", eff: "acc", pow: 0, cost: 8, seals: 0 };

/* the eye can be trained like a muscle, and genjutsu is what feeds it when nothing is going wrong */
export const EYE_DRILLS = [
  { id: "eyewatch", n: "Clan Eye Drills", d: "The children of the clan learn to watch: falling leaves, thrown kunai, the hands of the elders. The eyes do not wake up from it yet.", s: { gen: 3, int: 2 }, min: 1, eye: 0 },
  { id: "eyeread", n: "Read the Spin", d: "Your sensei throws a kunai, and you say how it is spinning before it lands. Then with two at once, and then with ten in the dark.", s: { gen: 5, spd: 2 }, min: 1, eye: 1 },
  { id: "eyecast", n: "Cast Through the Eye", d: "You put an elder of the clan under a genjutsu only by looking at each other, and then break the one that the elder puts on you.", s: { gen: 7, int: 3, con: 2 }, min: 2, eye: 2 },
];

/* Madara's eyes keep to his story: nothing opens before the chapter that opens it */
export const madaraHold = (c, beat) => !!(c && c.canonId === "madara" && c.madara && !c.madara.done[beat]);

export const eyeHeartWord = (h) => (h >= 25 ? "Hatred" : h <= -25 ? "Resolve" : "Torn");

export const eyeUp = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export function eyeNext(c) {
  const e = c.eye;
  if (!e) return "";
  if (e.rinnegan) return (e.paths || []).length + " of the seven paths are open. Each one is harder to learn than the last.";
  if (e.eternal) return "Your sight is safe now. The next stage is the Rinnegan, which is a path of its own.";
  if (e.mangekyo) return "Every use costs sight: " + (e.blind || 0) + "% gone so far. Only another pair of Mangekyo eyes stops it, best from your own family.";
  if ((e.lv || 0) >= 3) return "Training has nothing more to give it. The next change comes from losing someone.";
  const at = EYE_GEN_AT[e.lv || 0];
  if (c.stats.gen >= at) return "Your Genjutsu (" + grade(c.stats.gen) + ") is past the mark of " + grade(at) + ". The " + (e.lv ? "next tomoe" : "eye") + " can open on its own any year now, or sooner through danger and loss.";
  if (!e.lv) return "They have not opened yet. They open when your Genjutsu is good enough (at " + grade(at) + ", now " + grade(c.stats.gen) + "), or when you or somebody you love is in great danger.";
  return "Trains with Genjutsu mastery (next tomoe at " + grade(at) + ", now " + grade(c.stats.gen) + "), or awakens early through danger and loss.";
}

export function eyeStory(lv, cz) {
  const who = cz.who || "someone you love", Who = eyeUp(who), foe = cz.foe || "them", nat = cz.how === "natural";
  const T3 = { loss: cz.how === "away"
      ? [Who + " was killed. When you heard of it, your eyes turned red, with one tomoe in each of them. You have the Sharingan.",
         Who + " was killed, and you could not do anything about it. Your eyes have a second tomoe now.",
         Who + " was killed. Your eyes have a third tomoe now, and your Sharingan is complete."]
      : nat
      ? [Who + " is dead. At the funeral your eyes turned red, with one tomoe in each of them. You have the Sharingan.",
         "You sat next to " + who + " until the end, and your eyes will never forget it. They have a second tomoe now.",
         Who + " is dead. Your eyes have a third tomoe now, and your Sharingan is complete."]
      : [Who + " was killed in front of you, and your eyes turned red, with one tomoe in each of them. You have the Sharingan.",
         "You had to watch how " + who + " was killed, and saw every moment of it. Your eyes have a second tomoe now.",
         Who + " was killed in front of you. Your eyes have a third tomoe now, and your Sharingan is complete."],
    /* you thought that they were dead, and they are not */
    feared: cz.how === "spared"
      ? [eyeUp(foe) + " was standing over " + who + " with a blade, and you were too far away. Your eyes turned red, with one tomoe in each of them. Then " + foe + " lowered the blade. " + Who + " is alive, and you have the Sharingan.",
         eyeUp(foe) + " could have killed " + who + ", and you could only watch. Your eyes have a second tomoe now. " + Who + " is alive, because " + foe + " wanted it so.",
         "You saw the blade at the throat of " + who + ", and could not get there in time. Your eyes have a third tomoe now, and your Sharingan is complete. " + eyeUp(foe) + " let " + who + " live."]
      : [Who + " went down and did not move, and you thought that it was over. Your eyes turned red, with one tomoe in each of them. Then you saw " + who + " breathe. You have the Sharingan.",
         "For a moment you were sure that " + who + " was dead. Your eyes have a second tomoe now. " + Who + " is badly hurt, and alive.",
         "You saw " + who + " go down, and everything became quiet. Your eyes have a third tomoe now, and your Sharingan is complete. " + Who + " is still breathing."],
    near: [eyeUp(foe) + " had nearly killed you, and suddenly you could see the blow coming, as if it were slow. Your eyes had turned red, with one tomoe in each of them. You have the Sharingan.",
         "You were losing a lot of blood in the fight against " + foe + ", and knew the next attack before it came. Your eyes have a second tomoe now.",
         "You had nearly lost your life in the fight against " + foe + ", and got up again. Your eyes have a third tomoe now, and your Sharingan is complete."],
    guard: [eyeUp(foe) + " was about to kill " + who + ", and you had to be faster. Your eyes turned red, with one tomoe in each of them, and " + who + " is alive. You have the Sharingan.",
         "You stood between " + who + " and " + foe + ", and saw every attack before it came. Your eyes have a second tomoe now.",
         eyeUp(foe) + " had " + who + ", and there was no time left. Your eyes have a third tomoe now, and your Sharingan is complete. " + Who + " is alive."],
    kill: [eyeUp(foe) + " is dead, and you did it. It shook you so much that your eyes turned red, with one tomoe in each of them. You have the Sharingan.",
         "You have killed again, and your eyes will not let you forget it. They have a second tomoe now.", "You have killed again. Your eyes have a third tomoe now, and your Sharingan is complete."],
    edge: ["You have survived many fights where you could have died. One morning your eyes had turned red, with one tomoe in each of them. You have the Sharingan.",
         "You have survived many fights where you could have died. Your eyes have a second tomoe now.",
         "You have been in danger for years. In the middle of a fight your eyes got their third tomoe, and your Sharingan is complete."],
    mastery: ["You have practiced genjutsu for years, and this evening your eyes turned red, with one tomoe in each of them. You have the Sharingan, and you did not have to lose anybody for it.",
         "You have practiced genjutsu for so long that your eyes have a second tomoe now. You recognize most illusions before they begin.",
         "Your eyes have a third tomoe now, only from practice. The elders of the clan had said that this is impossible. Your Sharingan is complete."] };
  return (T3[cz.k] || T3.edge)[lv - 1];
}

export function eyeButtons(cz, mk) {
  const pr = cz.g === "m" ? "HIM" : cz.g === "f" ? "HER" : "THEM", pl = pr.toLowerCase();
  /* the fight is not over yet */ if (cz.now) return cz.k === "loss" ? ["I will kill you for this", "Finish it with a clear head", 16] : [cz.how === "spared" ? "You should not have let me see that" : "Get away from " + pr, "Stand in front of " + (cz.who || "them"), 8];
  if (cz.k === "feared") return ["I will never be this weak again", "Go to " + (cz.who || "them"), 8];
  if (cz.k === "loss") return cz.how === "natural" ? (mk ? ["I will never forgive this", "Accept it", 22] : ["I will never forget them", "Say goodbye to " + pl, 12])
    : mk ? ["They will pay for this", "Accept it", 22] : ["I will avenge " + pr, "Bury " + pl + " first", 16];
  if (cz.k === "grief") return ["I will never forgive this", "Accept it", 20];
  if (cz.k === "near") return ["Finish the fight", "Get up for the others", 12];
  if (cz.k === "guard") return ["Go after the one who did this", "Stay with " + (cz.who || "them"), 6];
  if (cz.k === "kill") return ["DON'T LOOK AWAY", "Close your eyes", 10];
  if (cz.k === "edge") return ["KEEP FIGHTING", "Go home for a while", 8];
  return ["OPEN YOUR EYES", null, 0];
}

export function eyeShow(c, a) {
  const e = c.eye;
  if (a.who && !a.seen) { const w = ask("eyeWho", c, a.who); if (w) a.seen = w; }
  a.y = c.year; a.age = c.age; a.next = a.next !== undefined ? a.next : eyeNext(c);
  c.eyeAwake = a;
  if (!e.hist) e.hist = [];
  e.hist.push({ stage: a.stage, lv: a.lv, mk: a.mk || null, seed: a.seed || null, title: a.title, head: a.head, story: a.story, gains: a.gains, unlock: a.unlock, y: a.y, age: a.age, k: a.k, who: a.who, foe: a.foe, how: a.how, seen: a.seen, choice: null });
  if (e.hist.length > 10) e.hist.splice(0, e.hist.length - 10);
}

export function eyeAwaken(c, L, cz) {
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || e.mangekyo || e.rinnegan || c.alive === false) return false;
  if (e.lv === undefined) e.lv = 0;
  if (e.lv >= 3 || c.age < 6 || e.lastAt === c.age) return false;
  e.lv += 1; e.lastAt = c.age; e.edge = 0;
  const st = EYE_STAGE[e.lv];
  const gains = Object.entries(st.gains).map(([k, n]) => { c.stats[k] = cl(c.stats[k] + n); return [EYE_STAT_WORD[k] || k, n]; });
  st.unlock.forEach((j) => { if (MOVES[j] && !c.jutsu.includes(j)) c.jutsu.push(j); });
  const story = eyeStory(e.lv, cz);
  const [btn, btn2, dh] = eyeButtons(cz, false);
  P(L, story + " " + gains.map(([w, n]) => "+" + n + " " + w).join(", ") + ".", "e");
  if (e.lv === 3) addTitle(c, "Three tomoe");
  chron(c, { txt: c.name + "'s Sharingan " + (e.lv === 1 ? "awakened" : "matured to " + e.lv + " tomoe") + (cz.k === "loss" ? " the year " + cz.who + " died" : cz.k === "mastery" ? " through genjutsu alone" : " in the field") + ".", cat: "legend", line: c.name });
  eyeShow(c, { stage: "t" + e.lv, lv: e.lv, k: cz.k, head: st.head, title: st.title, story, gains, unlock: st.unlock.slice(), btn, btn2, dh, who: cz.who, foe: cz.foe, how: cz.how, now: cz.now || undefined });
  return true;
}

export function mangekyoOpen(c, L, cz) {
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || e.mangekyo || (e.lv || 0) < 3 || c.alive === false) return false;
  e.mangekyo = true; e.mkAt = c.age; e.lastAt = c.age;
  const mk = (cz.power && MANGEKYO_POWERS.find((m) => m.id === cz.power)) || ask("rollEye", c, cz.way) || pick(EYE_POWERS);
  e.power = mk.id; e.powerName = mk.n; ask("newEye", c);
  if (c.canonId === "madara") e.pattern = "chain";
  if (!c.jutsu.includes(mk.j)) c.jutsu.push(mk.j);
  c.stats.gen = cl(c.stats.gen + 12);
  addTitle(c, "Mangekyo: " + mk.n);
  const who = cz.who || "someone you love", Who = eyeUp(who);
  const open = cz.open ? cz.open : cz.k === "loss" ? (cz.how === "natural" ? Who + " is dead, and you cannot bear it." : Who + (cz.how === "away" ? " was killed" : " was killed in front of you") + ", and you cannot bear it.")
    : "You have lost too many people, and you cannot bear it anymore.";
  const story = open + " Your three tomoe have joined into a new pattern: you have the Mangekyo Sharingan. It is in your " + (e.side === "right" ? "right" : "left") + " eye first. " + mk.n + ": " + mk.d;
  P(L, story, "e");
  newsItem(c, c.name + " has the Mangekyo Sharingan. Nobody in the clan has ever seen this pattern before.", "BINGO BOOK", true);
  chron(c, { txt: c.name + " awakened the Mangekyo Sharingan" + (cz.k === "loss" ? " when " + who + " died" : "") + ". Its power: " + mk.n + ".", cat: "legend", big: true, line: c.name });
  const [btn, btn2, dh] = eyeButtons(cz, true);
  eyeShow(c, { stage: "mk", lv: 3, mk: e.pattern || mk.id, k: cz.k, head: "YOUR EYES CHANGE", title: "Mangekyo Sharingan", story, gains: [["Genjutsu", 12]], unlock: [mk.j], seed: e.seed, btn, btn2, dh, who: cz.who, foe: cz.foe, how: cz.how });
  return true;
}

export function eyeEdge(c, L, n) {
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || e.mangekyo || e.rinnegan || (e.lv || 0) >= 3 || c.age < 6) return;
  e.edge = cl((e.edge || 0) + n);
  if (e.edge >= 100 && !madaraHold(c, "brother1")) eyeAwaken(c, L, { k: "edge" });
}

/* what you do in the second after it opens */
export function eyeChoose(c, L, side) {
  const a = c.eyeAwake;
  c.eyeAwake = null;
  const e = c.eye;
  if (!a || !e || a.replay) return;
  const h = (e.hist || [])[(e.hist || []).length - 1];
  if (!a.btn2 || !a.dh) { if (h) h.choice = a.btn; return; }
  const hate = side !== "calm";
  e.heart = cl((e.heart || 0) + (hate ? a.dh : -a.dh), -100, 100);
  if (h) { h.choice = hate ? a.btn : a.btn2; h.side = hate ? "hate" : "calm"; }
  if (hate) {
    c.stats.gen = cl(c.stats.gen + 1);
    P(L, "You are angry, and your eyes have become stronger because of it. " + eyeHeartWord(e.heart) + " (" + e.heart + ").", "b");
  } else {
    (c.team || []).forEach((t) => { if (t.alive) t.rel = cl(t.rel + 5); });
    if (a.k === "edge") c.health = cl(c.health + 8);
    P(L, "You have accepted it, and your eyes are as strong as before. " + eyeHeartWord(e.heart) + " (" + e.heart + ").", "g");
  }
}

/* you were afraid for somebody, and for a moment you thought that you had lost them. Less likely than when they really die, and more likely if you love them */
export function eyeFear(c, L, cz, dear) {
  const e = c.eye; if (!e || e.t !== "Sharingan" || e.mangekyo || e.rinnegan || (e.lv || 0) >= 3 || c.age < 6 || madaraHold(c, "brother1")) return false;
  if (lucky(c, [58, 44, 34][e.lv || 0] + (dear ? 12 : 0)) && eyeAwaken(c, L, cz)) return true; eyeEdge(c, L, 12); return false;
}

/* a fight is where the eye is fed */
export function eyeBattle(c, L, b, kills0) {
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || !b || c.alive === false) return;
  const foe = b.e && b.e.name ? b.e.name : "them";
  if (b.win) {
    const hp = b.p && b.p.max ? b.p.hp / b.p.max : 1;
    /* not only fear for yourself opens it. Somebody of yours was nearly killed next to you */
    const mine = (b.units || []).find((u) => u.team === "p" && u.id !== "me" && u.name && u.name !== c.name && !u.clone && u.max && u.hp / u.max < 0.3 && !(b.fates || {})[u.name] && (c.team || []).concat(c.cmd ? c.cmd.team || [] : []).some((t) => t && t.name === u.name && (t.rel || 0) >= 45));
    if (mine && !e.mangekyo && !e.rinnegan && (e.lv || 0) < 3 && !madaraHold(c, "brother1") && lucky(c, e.lv ? 50 : 80) && eyeAwaken(c, L, { k: "guard", foe, who: mine.name })) return;
    if (!e.mangekyo && !e.rinnegan && (e.lv || 0) < 3 && hp < 0.25 && !madaraHold(c, "brother1") && lucky(c, e.lv ? 55 : 85) && eyeAwaken(c, L, { k: "near", foe })) return;
    if (!kills0 && (c.kills || 0) > 0 && !e.lv && !madaraHold(c, "brother1") && eyeAwaken(c, L, { k: "kill", foe })) return;
    if (c.canonId && e.mangekyo && !e.rinnegan && hp < 0.2 && power(c) >= 85 && !madaraHold(c, "rings") && lucky(c, 15) && rinneganOpen(c, L, "sage")) return;
    eyeEdge(c, L, hp < 0.4 ? 14 : 5);
  } else if (!b.fled) eyeEdge(c, L, 16);
}

/* the cheat panel's way through every stage, one press at a time */
export function eyeCheatNext(c, L) {
  if (!c.eye || c.eye.t !== "Sharingan") { c.kg = "Sharingan"; c.eye = { t: "Sharingan", lv: 0, mangekyo: false, eternal: false, rinnegan: false, blind: 0, heart: 0, edge: 0, hist: [] }; }
  const e = c.eye;
  if (c.age < 6) { P(L, "You are too young. The eyes cannot wake up before you are six.", "n"); return; }
  e.lastAt = null;
  const cz = { k: "loss", who: "your brother", g: "m" };
  if ((e.lv || 0) < 3) { eyeAwaken(c, L, cz); return; }
  if (!e.mangekyo) { mangekyoOpen(c, L, cz); return; }
  if (!e.eternal) {
    e.eternal = true; e.blind = 0; if (!c.jutsu.includes("Perfect Susanoo")) c.jutsu.push("Perfect Susanoo"); addTitle(c, "Eternal Mangekyo");
    eyeShow(c, { stage: "emk", lv: 3, mk: e.power || null, k: "eternal", head: "TWO PAIRS, ONE SIGHT", title: "Eternal Mangekyo Sharingan", story: "You have your brother's eyes now. You will never go blind, and your Susanoo is complete.", gains: [], unlock: ["Perfect Susanoo"], btn: "Open your eyes", btn2: null, dh: 0 });
    return;
  }
  if (!e.rinnegan) { rinneganOpen(c, L, "sage"); return; }
  if (!e.rinne) { rinneOpen(c, L, true); return; }
  P(L, "These eyes cannot become any stronger.", "n");
}

/* the eye grows on its own when the life is hard enough */
export function eyeTick(c, L) {
  if (!c.eye || c.eye.t !== "Sharingan") return;
  const e = c.eye;
  if (e.lv === undefined) e.lv = 1;
  if (e.blind === undefined) e.blind = 0;
  if (e.heart === undefined) e.heart = 0;
  /* the life you are living leans on the heart a little every year */
  if (c.rogue || c.akatsuki) e.heart = cl(e.heart + (c.akatsuki ? 3 : 2), -100, 100);
  if (c.spouse) e.heart = cl(e.heart - 1, -100, 100);
  if ((c.kids || []).some((k) => !k.dead)) e.heart = cl(e.heart - 1, -100, 100);
  if (c.war && c.age >= 12) eyeEdge(c, L, 14);
  /* mastery: genjutsu work catches up with the blood */
  if (!e.mangekyo && !e.rinnegan && e.lv < 3 && c.age >= (e.lv ? 6 : 8) && c.stats.gen >= EYE_GEN_AT[e.lv] && e.lastAt !== c.age && !madaraHold(c, "brother1") && lucky(c, e.lv ? 60 : 45)) eyeAwaken(c, L, { k: "mastery" });
  /* the Mangekyo is a path now (systems/paths.js), except for people whose story is already written */
  if (c.canonId && e.lv >= 3 && !e.mangekyo && !e.rinnegan && (c.lostSomeone || 0) > 0 && e.lastAt !== c.age && !madaraHold(c, "mangekyo") && lucky(c, cl(22 + e.heart / 4, 10, 48))) mangekyoOpen(c, L, { k: "grief" });
  /* cells that took and did nothing, until they did */
  if (e.mangekyo && !e.rinnegan && c.senjuCells && (c.oldCells || c.canonId) && c.age > c.senjuCells && !c.eyeAwake && !madaraHold(c, "rings") && roll(c.age >= 50 ? 30 : 8)) rinneganOpen(c, L, "late");
  /* the Sage's chakra finds an Uchiha strong enough to carry it */
  if (c.canonId && e.mangekyo && !e.rinnegan && power(c) >= 85 && e.lastAt !== c.age && !c.eyeAwake && !madaraHold(c, "rings") && lucky(c, 3)) rinneganOpen(c, L, "sage");
  /* with both eyes open long enough, the giant stands up */
  if (e.mangekyo && (e.power2 || c.canonId) && !c.jutsu.includes("Susanoo") && e.mkAt !== c.age && !c.eyeAwake && c.stats.gen >= 55 && lucky(c, 30)) {
    c.jutsu.push("Susanoo"); const arm = ask("giantArm", c, L);
    c.stats.con = cl(c.stats.con + 4);
    const story = "You used both eyes at once, and a giant warrior made of chakra stood up around you. It is your Susanoo, and it moves when you move." + (arm ? " It is " + arm.glow + ", and it carries a " + arm.n.toLowerCase() + "." : "");
    P(L, story, "e");
    eyeShow(c, { stage: "sus", lv: 3, mk: e.power || null, k: "sus", head: "THE GIANT WAKES", title: "Susanoo", story, gains: [["Control", 4]], unlock: ["Susanoo"].concat(arm ? [arm.j] : []), btn: "STAND INSIDE IT", btn2: null, dh: 0 });
  }
  /* and it takes your sight for using it — faster when it is fed on hatred */
  if (e.mangekyo && !e.eternal && !e.rinnegan) {
    if (roll(40)) {
      e.blind = cl((e.blind || 0) + (e.heart >= 25 ? rr(3, 7) : e.heart <= -25 ? rr(1, 5) : rr(2, 6)));
      if (e.blind >= 40 && e.blind < 70 && roll(40)) P(L, "You do not see as well as before, because you have used your Mangekyo so often. You have to turn your head now to see what is next to you.", "b");
      if (e.blind >= 70) { c.stats.gen = cl(c.stats.gen - 2); if (roll(30)) P(L, "You are going blind, as everybody does who uses the Mangekyo for a long time. Only the eyes of another Uchiha can stop it.", "b"); }
      goBlind(c, L);
    }
  }
}
export function goBlind(c, L) { const e = c.eye; if (!e || (e.blind || 0) < 100 || e.blindDone) return; e.blindDone = true; c.stats.gen = cl(c.stats.gen - (e.trained ? 6 : 20)); addTitle(c, "Went blind"); P(L, "You are blind now. You can still fight, because you have learned to listen, but you cannot use the power of your eyes anymore.", "b"); }


/* ============================ ALL FIVE, AND THREE AT ONCE ============================
   Releases are settled at birth (core/affinity.js), and a few can be learned later. The Rinnegan and Six Paths chakra
   hold all five by themselves. Hold fire, wind and earth at once and you can try to force them into one shape: the Kekkei Tota. */
export const baseNatures = (c) => (c.natures || []).filter((n) => NATURES.includes(n)).length;

export function natureLine(c) {
  const have = (c.natures || []).filter((n) => NATURES.includes(n)); if (!have.length) return "You will find out what you were born with when you get your chakra paper, at eight.";
  const late = (c.lateNats || []).filter((n) => have.includes(n)), born = have.filter((n) => !late.includes(n)), no = natureBlock(c);
  return "You were born with " + joinList(born) + (late.length ? " and learned " + joinList(late) : "") + ". " + (have.length >= 5 ? "There is nothing left to learn." : no ? no + "." : "You can learn " + (c.relAim && !have.includes(c.relAim) ? c.relAim : late.length ? "another one" : "one more") + ". It works in about " + natureOdds(c) + " of 100 years, and more often after every failed one.");
}

/* the Rinnegan does not learn the five. it simply has them. */
export function natureAll(c, L, why) {
  const add = NATURES.filter((n) => !(c.natures || []).includes(n));
  if (!add.length) return;
  c.natures = (c.natures || []).concat(add);
  addTitle(c, "Master of Five Natures");
  P(L, (why || "You can use all five of the basic releases now.") + " " + joinList(add) + " Release " + (add.length === 1 ? "is" : "are") + " yours.", "e");
}

export const KEKKEI_TOTA = [
  { n: "Dust Release", of: ["Fire", "Wind", "Earth"], need: { nin: 70, cha: 60, con: 60 }, v: "iwa", teach: ["onoki", "mu"],
    d: "You can join fire, wind and earth in one technique. Whatever it hits turns to dust.",
    j: ["Dust Style: Particle Cube", "Dust Style: Primitive World", "Dust Style: Detachment of the Primitive World"] },
];

if (!MOVES["Dust Style: Particle Cube"]) MOVES["Dust Style: Particle Cube"] = { name: "Dust Style: Particle Cube", tier: 4, kind: "nin", nature: "Dust Release", pow: 104, cost: 30, eff: null, seals: 4 };

export const totaTeacher = (c, k) => (!c.rogue && c.village === k.v ? k.teach.find((id) => NAMED[id] && (c.roster || []).includes(id) && !isGone(c, id)) || null : null);

export function totaOdds(c, k) {
  if (k.of.some((n) => !(c.natures || []).includes(n))) return 0;
  const over = Object.entries(k.need).reduce((a, [s, v]) => a + (c.stats[s] - v), 0);
  return Math.round(cl(12 + over * 0.7 + (totaTeacher(c, k) ? 25 : 0) + (k.of.every((n) => (((c.myClan || {}).kg || {}).nats || []).includes(n)) ? 25 : 0) + (c.polymath ? 10 : 0) + (c.totaTries || 0) * 4, 3, 85));
}

/* a moment that is not an eye still gets the same screen */
export function powerShow(c, a) { a.y = c.year; a.age = c.age; c.eyeAwake = a; }

export function totaForge(c, L, name) {
  const k = KEKKEI_TOTA.find((x) => x.n === name);
  if (!k) return;
  if ((c.natures || []).includes(k.n)) { P(L, k.n + " is already yours.", "n"); return; }
  const miss = k.of.filter((x) => !(c.natures || []).includes(x));
  if (miss.length) { P(L, "You cannot do this yet, because it needs three releases at once. You have to learn " + joinList(miss) + " first.", "b"); return; }
  if (!door(c, L, "tota")) return; const t = totaTeacher(c, k);
  if (!roll(worn(c, "tota", totaOdds(c, k)))) {
    tried(c, "tota");
    const d = rr(6, 16);
    c.health = cl(c.health - d);
    c.totaTries = (c.totaTries || 0) + 1;
    P(L, pick([
      "You could not hold the three releases together. The cube broke, and burned the skin of your hands.",
      "You held fire and earth together, but not the wind. The technique hit a hill, and nobody was hurt.",
      "You tried for a whole season to hold three releases together. It did not work, but you were closer than last time.",
    ]) + (t ? " " + NAMED[t].name + " watched you, and said that you are better at it than most people of your age." : "") + " −" + d + " health.", "b");
    return;
  }
  totaGrant(c, L, name);
}
export function totaGrant(c, L, name) {
  const k = KEKKEI_TOTA.find((x) => x.n === name); if (!k) return false; const t = totaTeacher(c, k);
  c.natures.push(k.n);
  c.tota = k.n;
  k.j.forEach((j) => { if (MOVES[j] && !c.jutsu.includes(j)) c.jutsu.push(j); });
  c.stats.nin = cl(c.stats.nin + 8); c.stats.con = cl(c.stats.con + 6);
  addTitle(c, "Kekkei Tota: " + k.n);
  const story = (t ? NAMED[t].name + " helped you with the last step. " : "") + "You joined fire, wind and earth for the first time. There was a small, bright cube between your hands, and it turned a rock into dust.";
  P(L, story, "e");
  newsItem(c, c.name + " has been seen using " + k.n + ". It joins three releases at once, and hardly anybody has ever been able to do that.", "BINGO BOOK", true);
  chron(c, { txt: c.name + " forged the Kekkei Tota " + k.n + " out of fire, wind and earth.", cat: "legend", big: true, line: c.name });
  powerShow(c, { stage: "tota", nat: k.of, head: "THREE RELEASES IN ONE", title: "Kekkei Tota: " + k.n, story, gains: [["Ninjutsu", 8], ["Control", 6]], unlock: k.j.slice(), next: "There is only one thing that is harder: to join all of the releases.", btn: "Close your hands", btn2: null, dh: 0, k: "tota" });
}


/* ============================ THE UCHIHA PAST THE MANGEKYO ============================
   Three roads to the Rinnegan for an Uchiha: Senju cells (which sometimes take, and then wait
   for decades the way Madara's did), or the Sage's chakra finding an Uchiha strong enough and
   close enough to death. And past the Rinnegan, the Rinne Sharingan: the Ten-Tails' eye, for
   whoever holds all nine beasts at once, or the God Tree's fruit. */
if (!MOVES.Amenotejikara) MOVES.Amenotejikara = { name: "Amenotejikara", tier: 6, kind: "buff", nature: null, pow: 0, cost: 30, eff: "evade", seals: 0 };

export const rinCellOdds = (c) => Math.round(cl(15 + (power(c) - 75) * 2 + (c.eye && c.eye.eternal ? 20 : 0), 3, 65));

export function rinneganOpen(c, L, how) {
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || e.rinnegan || c.alive === false || (!c.cheated && !door(c, L, "eye", true))) return false;
  e.rinnegan = true; e.blind = 0; e.rinFrom = how; e.lastAt = c.age;
  if (!e.paths || !e.paths.length) e.paths = ["deva"];
  const grant = how === "sage" ? ["Amenotejikara", "Almighty Push", "Chibaku Tensei"] : ["Almighty Push", "Universal Pull", "Chibaku Tensei"];
  grant.forEach((j) => { if (MOVES[j] && !c.jutsu.includes(j)) c.jutsu.push(j); });
  c.stats.nin = cl(c.stats.nin + 12); c.stats.cha = cl(c.stats.cha + 10);
  addTitle(c, "Rinnegan");
  natureAll(c, L, "Your eyes have rings now, and with them you can use all five releases.");
  const story = how === "sage"
    ? "You were dying, and met an old man with horns and a staff: the Sage of the Six Paths. He gave you a part of his power. When you woke up, you had the Rinnegan in one of your eyes, with six tomoe."
    : how === "late"
    ? "You have had cells of the Senju in your body for years, and nothing had happened. This morning your eyes were different: you have the Rinnegan. It was the same with Madara."
    : "The cells of the Senju have become a part of your body, and your eyes have changed: you have the Rinnegan. Only a few people have ever had it.";
  P(L, story, "e");
  newsItem(c, c.name + " has the Rinnegan. Every village is worried, because nobody knows how somebody with these eyes could be stopped.", "BINGO BOOK", true);
  chron(c, { txt: c.name + " awakened the Rinnegan" + (how === "sage" ? ", touched by the Sage of Six Paths" : how === "late" ? ", years after the Senju cells" : " through Senju cells") + ".", cat: "legend", big: true, line: c.name });
  eyeShow(c, { stage: "rin", lv: 3, mk: null, k: how, uchiha: true, head: "THE EYE OF THE SAGE", title: "Rinnegan", story, gains: [["Ninjutsu", 12], ["Chakra", 10]], unlock: grant.concat(["All five releases"]), btn: how === "sage" ? "Take what he gives you" : "Get up", btn2: null, dh: 0 });
  return true;
}

/* the Byakugan, gone as far as it goes */
export function tenseiganOpen(c, L) { if (!c.eye || c.eye.t !== "Byakugan" || c.eye.tenseigan) return false; c.eye.tenseigan = true; addTitle(c, "Tenseigan"); ["Tenseigan Chakra Mode", "Truth-Seeking Orbs"].forEach((j) => learn(c, L, j)); c.stats.nin = cl(c.stats.nin + 10); c.stats.cha = cl(c.stats.cha + 10); P(L, "Your eyes have changed: they are pale blue now. You have the Tenseigan, which no Hyuga has ever had.", "e"); newsItem(c, c.name + " has eyes that no Hyuga has ever had before. The elders of the clan do not want to say anything about it.", "BINGO BOOK", true); chron(c, { txt: c.name + " awakened the Tenseigan.", cat: "legend", big: true, line: c.name }); eyeShow(c, { stage: "te", lv: 0, mk: null, k: "edge", head: "THE EYES OF THE MOON", title: "Tenseigan", story: "The veins beside your eyes stand out, and then the white of your eyes turns pale blue. You can push and pull whatever you look at, and your own chakra is so strong that you glow.", gains: [["Ninjutsu", 10], ["Chakra", 10]], unlock: ["Tenseigan Chakra Mode", "Truth-Seeking Orbs"], next: "", btn: "Look up", btn2: null, dh: 0 }); return true; }

export const beastsHeld = (c) => {
  const s = new Set();
  (c.beastsSealed || []).forEach((n) => { const b = BEASTS.find((x) => x.name === n); if (b) s.add(b.id); });
  if (c.beast) s.add(c.beast.id);
  if (c.akatsuki && c.world) (c.world.akTaken || []).forEach((id) => s.add(id));
  return s.size;
};

export const rinneReady = (c) => !!(c.eye && c.eye.t === "Sharingan" && c.eye.rinnegan && !c.eye.rinne && (beastsHeld(c) >= 9 || c.fruit));

export function rinneOpen(c, L, force) {
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || e.rinne || (!force && (!rinneReady(c) || !door(c, L, "six")))) return false;
  e.rinne = true; e.rinnegan = true; e.blind = 0; e.lastAt = c.age;
  c.sixPaths = true;
  const grant = ["Infinite Tsukuyomi", "Rinne Sharingan: Reflection", "Truth-Seeking Orbs", "Six Paths Sage Mode"];
  grant.forEach((j) => { if (MOVES[j] && !c.jutsu.includes(j)) c.jutsu.push(j); });
  c.stats.nin = cl(c.stats.nin + 20); c.stats.cha = cl(c.stats.cha + 22); c.stats.gen = cl(c.stats.gen + 20);
  natureAll(c, L);
  addTitle(c, "Jinchuriki of the Ten-Tails"); addTitle(c, "Rinne Sharingan");
  const story = c.fruit && beastsHeld(c) < 9
    ? "You ate the fruit of the God Tree, and a third eye has opened in the middle of your forehead, red, with nine tomoe. You have the Rinne Sharingan."
    : "You have taken all nine of the tailed beasts into yourself, and they have become the Ten-Tails. A third eye has opened in your forehead, red, with nine tomoe. You have the Rinne Sharingan.";
  P(L, story, "e");
  newsItem(c, "Everybody who can feel chakra noticed it that same night. There is a host for the Ten-Tails, and it is " + c.name + ".", "THE BEASTS", true);
  chron(c, { txt: c.name + " became the jinchuriki of the Ten-Tails and opened the Rinne Sharingan.", cat: "legend", big: true, line: c.name });
  eyeShow(c, { stage: "rinne", lv: 3, mk: null, k: "rinne", head: "THE EYE OF THE TEN-TAILS", title: "Rinne Sharingan", story, gains: [["Ninjutsu", 20], ["Chakra", 22], ["Genjutsu", 20]], unlock: grant, btn: "Look up at the moon", btn2: null, dh: 0 });
  return true;
}


/* ============================ THE NINE, BY NAME ============================ */
export const vNameOf = (vid) => (VILLAGES.find((v) => v.id === vid) || {}).name || "no village";


/* where a beast is right now: in a person, loose, in the statue, or in you */
export function beastWhere(c, b) {
  if (yoursBeast(c, b.id) || (c.beastsSealed || []).includes(b.name)) return { k: "yours", t: "Yours" };
  if (c.world && (c.world.akTaken || []).includes(b.id)) return { k: "statue", t: "In the Akatsuki's statue" };
  const h = c.world && c.world.hosts ? c.world.hosts[b.id] : null;
  if (h && h.alive !== false && h.name && !h.loose) return { k: "host", t: vNameOf(h.village || b.v) + " · host: " + h.name, host: h.name, vid: h.village || b.v };
  return { k: "loose", t: "Free, somewhere in the " + ((VILLAGES.find((v) => v.id === b.v) || {}).land || "wild"), vid: b.v };
}


/* ============================ YOUR WAY ============================
   Two long roads a life can be pointed down. Each is a ladder of things the game already
   tracks, a reward at every rung, and one fight at the top that nobody can do for you. */
export const legendaryPower = (c) => !!(c.sage || (c.gates || 0) >= 6 || (c.eye && (c.eye.mangekyo || c.eye.rinnegan || c.eye.tenseigan)) || (c.beast && (c.beast.stage || 0) >= 4) || c.tota || c.sixPaths || c.curse === 2);

export function strongestAlive(c) {
  /* the same names the Bingo Book would show: nobody from an age that has not come, nobody already beaten, nobody pulled back from the dead */
  return (c.roster || []).filter((id) => NAMED[id] && !isGone(c, id) && !isPlayerNamed(c, id) && (namedAge(c, id) == null || namedAge(c, id) >= 14)
    && !(c.defeated || []).includes(NAMED[id].name) && here(c, id) && !/Reanimated/.test(NAMED[id].title || ""))
    .sort((a, b) => lvlOf(c, b) - lvlOf(c, a))[0] || null;
}

export function kageTargets(c) {
  return VILLAGES.filter((v) => there(c, v.id)).map((v) => {
    const ln = c.line && c.line[v.id];
    const id = ln && ln.current && ln.current.id;
    if (!id || !NAMED[id] || isGone(c, id) || isPlayerNamed(c, id)) return null;
    return { vid: v.id, id, name: NAMED[id].name, title: ((c.kages || {})[v.id] || {}).title || "Kage", village: v.name };
  }).filter(Boolean);
}

const topSkill = (c) => Math.max(...Object.values(c.stats || { a: 0 }));
export const WAYS = {
  strongest: { n: "The Strongest Shinobi", tag: "THE WAY OF THE STRONGEST", col: "#e2b553",
    d: "You want to be the strongest shinobi who is alive.",
    steps: [
      { id: "s1", n: "Be better than your classmates", d: "Reach power B.", ok: (c) => power(c) >= 45, now: (c) => "power " + grade(power(c)) + ", needs B", gain: { tai: 3, nin: 3 } },
      { id: "s2", n: "One great strength", d: "Bring one skill to A.", ok: (c) => topSkill(c) >= 60, now: (c) => "best skill " + grade(topSkill(c)) + ", needs A", gain: { nin: 4, cha: 3 } },
      { id: "s3", n: "Beat somebody famous", d: "Kill somebody who is in the Bingo Book under their own name.", ok: (c) => (c.legendaryKills || []).length >= 1, now: (c) => (c.legendaryKills || []).length + "/1", gain: { spd: 4, str: 3 } },
      { id: "s4", n: "A rare power", d: "Sage Mode, the sixth Gate, a Mangekyo or Rinnegan, a tailed beast that talks to you, a Kekkei Tota, or the second state of the Curse Mark.", ok: legendaryPower, now: () => "", gain: { cha: 6, con: 4 } },
      { id: "s5", n: "Win against stronger people", d: "Win 25 fights against people who are at least as strong as you.", ok: (c) => (c.upsets || 0) >= 25, now: (c) => Math.min(25, c.upsets || 0) + "/25", gain: { nin: 6, con: 4 } },
      { id: "s6", n: "Power SS", d: "Hardly anybody in the Bingo Book could beat you then.", ok: (c) => power(c) >= 88, now: (c) => "power " + grade(power(c)) + ", needs SS", gain: { tai: 4, nin: 4, gen: 4 } },
      { id: "s7", n: "Beat the strongest one", d: "Challenge the strongest person in the Bingo Book in front of witnesses, and win.", ok: (c) => !!(c.way && c.way.top), now: () => "", final: true },
    ] },
  rogue: { n: "The Missing-Nin", tag: "THE WAY OF THE MISSING-NIN", col: "#e0313a",
    d: "You want to belong to no village and take orders from nobody, and every village should know your name.",
    steps: [
      { id: "r1", n: "Leave", d: "Leave your village, or your clan, without permission.", ok: (c) => !!c.rogue, now: () => "", gain: { spd: 3, tai: 2 } },
      { id: "r2", n: "Escape from the hunter-nin", d: "Survive three hunter-nin teams sent after you.", ok: (c) => (c.huntersBeaten || 0) >= 3, now: (c) => (c.huntersBeaten || 0) + "/3", gain: { spd: 4, int: 3 } },
      { id: "r3", n: "Become wanted", d: "Reach A-rank: infamy 60.", ok: (c) => (c.infamy || 0) >= 60, now: (c) => "infamy " + (c.infamy || 0) + "/60", gain: { nin: 3, gen: 3 } },
      { id: "r4", n: "Beat somebody famous", d: "Kill somebody who is in the Bingo Book under their own name.", ok: (c) => (c.legendaryKills || []).length >= 1, now: (c) => (c.legendaryKills || []).length + "/1", gain: { str: 4, tai: 3 } },
      { id: "r5", n: "Join an organization", d: "The Akatsuki, or another one of your own choice.", ok: (c) => !!(c.akatsuki || c.org), now: () => "", gain: { cha: 4, int: 3 } },
      { id: "r6", n: "S-rank", d: "Flee on sight. Infamy 80.", ok: (c) => (c.infamy || 0) >= 80, now: (c) => "infamy " + (c.infamy || 0) + "/80", gain: { nin: 5, spd: 4 } },
      { id: "r7", n: "Kill a Kage", d: "Go into a village and kill its Kage.", ok: (c) => !!(c.way && c.way.kage), now: () => "", final: true },
    ] },
};

export function wayChoose(c, L, id) {
  const w = WAYS[id];
  if (!w) return;
  const prev = c.way && c.way.id !== id ? c.way : null;
  c.way = { id, since: c.year, done: {}, top: null, kage: null };
  P(L, prev ? "You have changed your mind. " + w.n + ": " + w.d : "You have decided what you want to become. " + w.n + ": " + w.d, "e");
  wayTick(c, L);
}

/* the ladder is checked every year and every time something big happens */
export function wayTick(c, L) {
  const W = c.way && WAYS[c.way.id];
  if (!W || c.alive === false) return;
  if (!c.way.done) c.way.done = {};
  for (const s of W.steps) {
    if (c.way.done[s.id]) continue;
    if (s.final) break;
    if (!s.ok(c)) break;
    c.way.done[s.id] = c.year;
    const g = Object.entries(s.gain || {});
    g.forEach(([k, n]) => { c.stats[k] = cl(c.stats[k] + n); });
    P(L, W.tag.charAt(0) + W.tag.slice(1).toLowerCase() + ": " + s.n + ". " + g.map(([k, n]) => "+" + n + " " + (EYE_STAT_WORD[k] || k)).join(", ") + ".", "e");
  }
}

export const wayReady = (c) => { const W = c.way && WAYS[c.way.id]; return !!W && W.steps.filter((s) => !s.final).every((s) => c.way.done && c.way.done[s.id]); };

export function wayFinish(c, L, id, who) {
  const W = WAYS[id];
  if (!c.way || c.way.id !== id) c.way = { id, since: c.year, done: {} };
  c.way.done = c.way.done || {};
  c.way.done[id === "strongest" ? "s7" : "r7"] = c.year;
  c.way.finished = c.year;
  const strongest = id === "strongest";
  addTitle(c, strongest ? "The Strongest Shinobi Alive" : "The Shadow Over the Five Villages");
  STAT_KEYS.forEach(([k]) => { c.stats[k] = cl(c.stats[k] + 3); });
  const story = strongest && !who
    ? "Nobody in the Bingo Book could beat you, and every village knows it. You are the strongest shinobi who is alive."
    : strongest
    ? "You beat " + who + " in front of many people, and all of them will talk about it for the rest of their lives. You are the strongest shinobi who is alive."
    : who + " is dead, and you walked out of the village without being stopped. Every village is afraid of you now.";
  P(L, story, "e");
  newsItem(c, strongest && !who ? "No village believes that anybody can beat " + c.name + " anymore." : strongest ? c.name + " has beaten " + who + ", and is the strongest shinobi who is alive. It is not one of the Kage." : c.name + " has killed " + who + ". Nobody was able to stop the missing-nin.", strongest ? "BINGO BOOK" : "OBITUARIES", true);
  chron(c, { txt: strongest && !who ? c.name + " is the strongest shinobi who is alive." : strongest ? c.name + " beat " + who + " and was called the strongest shinobi alive." : c.name + ", a missing-nin, killed " + who + " in their own village.", cat: "legend", big: true, line: c.name });
  powerShow(c, { stage: "way", way: id, head: W.tag, title: strongest ? "The Strongest Shinobi Alive" : "The Shadow Over the Five Villages", story, gains: [["to every stat", 3]], unlock: [strongest ? "Title: The Strongest Shinobi Alive" : "Title: The Shadow Over the Five Villages"], next: strongest ? "Other people will challenge you for it from now on." : "There is no higher goal than this. Everybody will be looking for you now.", btn: strongest ? "Stay the strongest" : "Go on", btn2: null, dh: 0, k: "way" });
}
