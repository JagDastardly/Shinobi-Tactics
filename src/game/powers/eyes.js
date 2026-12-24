/* Dojutsu, natures, and the ways */
import "../battle/forms.js"; /* load order: keep this line first */
import { BEASTS, VILLAGES } from "../data/villages.js";
import { MOVES, NATURES } from "../data/jutsu.js";
import { NAMED, NAMED_ERA, eraIndex, newsItem } from "../data/shinobi.js";
import { isGone, namedAge } from "../world/calendar.js";
import { chron } from "../world/chronicle.js";
import { addTitle, villageExists } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { yoursBeast } from "../world/incidents.js";
import { learn, P, STAT_KEYS, cl, natureCap, pick, power, roll, rr } from "../core/helpers.js";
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
  { n: "One tomoe", d: "You are reading movement a fraction before it happens and it is exhausting.", gen: 4, acc: 1 },
  { n: "Two tomoe", d: "You can follow hand seals well enough to copy them if you are quick.", gen: 7, acc: 2 },
  { n: "Three tomoe", d: "Fully matured. Nothing done in front of you is done unseen.", gen: 10, acc: 3 },
];

/* every Mangekyo is different. yours is rolled once and it is yours. */
export const MANGEKYO_POWERS = EYE_POWERS.concat(OLD_POWERS);

export const RINNEGAN_PATHS = [
  { id: "deva", n: "Deva Path", d: "Push and pull at everything in front of you, on a count you can feel.", j: "Almighty Push" },
  { id: "asura", n: "Asura Path", d: "Your own body opens and there is machinery in it.", j: "Asura Mechanised Limb" },
  { id: "human", n: "Human Path", d: "Take a mind out through the forehead and read it. They do not survive it.", j: "Human Path: Mind Reading" },
  { id: "animal", n: "Animal Path", d: "Summon anything, anywhere, without a contract.", j: "Summoning: Rinnegan Beasts" },
  { id: "preta", n: "Preta Path", d: "Absorb any technique made of chakra, which is nearly all of them.", j: "Preta Path Absorption" },
  { id: "naraka", n: "Naraka Path", d: "The King of Hell asks a question and takes the answer out of them.", j: "Naraka Path: King of Hell" },
  { id: "outer", n: "Outer Path", d: "Bring back the dead. It costs you the years they get.", j: "Outer Path: Rinne Rebirth" },
];

[...MANGEKYO_POWERS.map((m) => ({ n: m.j, t: 6, k: "gen", p: 132, c: 46, e: m.eff })),
 ...RINNEGAN_PATHS.map((r) => ({ n: r.j, t: 6, k: "nin", p: 138, c: 48, e: null }))].forEach((m) => {
  if (!MOVES[m.n]) MOVES[m.n] = { name: m.n, tier: m.t, kind: m.k, nature: null, pow: m.p, cost: m.c, eff: m.e || null };
});

/* ---- the eye opens. every tomoe is a day you could name afterwards. ----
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
  2: { title: "Sharingan (2-tomoe)", head: "THE EYE SHARPENS", gains: { gen: 7, spd: 3 }, unlock: ["Genjutsu: Sharingan", "Sharingan: Copy (up to tier 3)"] },
  3: { title: "Sharingan (3-tomoe)", head: "FULLY MATURED", gains: { gen: 10, spd: 3, con: 2 }, unlock: ["Mirror Heaven Illusion", "Sharingan: Copy (up to tier 5)"] },
};

if (!MOVES["Genjutsu: Sharingan"]) MOVES["Genjutsu: Sharingan"] = { name: "Genjutsu: Sharingan", tier: 3, kind: "gen", nature: null, pow: 56, cost: 16, eff: "stun", seals: 0 };

if (MOVES["Copy Wheel Eye"]) MOVES["Copy Wheel Eye"] = { ...MOVES["Copy Wheel Eye"], kind: "buff", eff: "acc", pow: 0, cost: 8, seals: 0 };

/* the eye can be trained like a muscle, and genjutsu is what feeds it when nothing is going wrong */
export const EYE_DRILLS = [
  { id: "eyewatch", n: "Clan Eye Drills", d: "The clan makes its children watch: falling leaves, thrown kunai, the elders' hands. Nothing happens. It is not supposed to, yet.", s: { gen: 3, int: 2 }, min: 1, eye: 0 },
  { id: "eyeread", n: "Read the Spin", d: "Your sensei throws and you call the spin before it lands. Then two at once. Then ten, in the dark.", s: { gen: 5, spd: 2 }, min: 1, eye: 1 },
  { id: "eyecast", n: "Cast Through the Eye", d: "Put a genjutsu on a clan elder by eye contact alone, then take the one they put back on you.", s: { gen: 7, int: 3, con: 2 }, min: 2, eye: 2 },
];

/* Madara's eyes keep to his story: nothing opens before the chapter that opens it */
export const madaraHold = (c, beat) => !!(c && c.canonId === "madara" && c.madara && !c.madara.done[beat]);

export const eyeHeartWord = (h) => (h >= 25 ? "Hatred" : h <= -25 ? "Resolve" : "Torn");

export const eyeUp = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export function eyeNext(c) {
  const e = c.eye;
  if (!e) return "";
  if (e.rinnegan) return (e.paths || []).length + " of the seven paths are open. Each one after this is harder to reach.";
  if (e.eternal) return "Your sight is safe now. The next stage is the Rinnegan, which is a path of its own.";
  if (e.mangekyo) return "Every use costs sight: " + (e.blind || 0) + "% gone so far. Only another pair of Mangekyo eyes stops it, best from your own family.";
  if ((e.lv || 0) >= 3) return "Training has nothing more to give it. The next change comes from losing someone.";
  const at = EYE_GEN_AT[e.lv || 0];
  if (c.stats.gen >= at) return "Your Genjutsu (" + grade(c.stats.gen) + ") is past the mark of " + grade(at) + ". The " + (e.lv ? "next tomoe" : "eye") + " can open on its own any year now, or sooner through danger and loss.";
  if (!e.lv) return "Dormant. Wakes with Genjutsu mastery (at " + grade(at) + ", now " + grade(c.stats.gen) + "), or the first time your life, or someone you love, is on the line.";
  return "Trains with Genjutsu mastery (next tomoe at " + grade(at) + ", now " + grade(c.stats.gen) + "), or awakens early through danger and loss.";
}

export function eyeStory(lv, cz) {
  const who = cz.who || "someone you love", Who = eyeUp(who), foe = cz.foe || "them", nat = cz.how === "natural";
  const T3 = { loss: nat
      ? [Who + " is gone. At the graveside the world narrows to a single point of red. One tomoe burns into each eye.",
         "You sat with " + who + " at the end and the eye kept every second of it, whether you wanted it or not. A second tomoe joins the first.",
         Who + " is gone. The third tomoe locks into place and the eye is complete."]
      : [Who + " falls and the world narrows to a single point of red. One tomoe burns into each eye.",
         "You watch " + who + " go down, and this time you see every frame of it. A second tomoe joins the first. You will never be able to stop seeing it.",
         Who + " is gone. The third tomoe locks into place and the eye is complete."],
    near: [eyeUp(foe) + "'s blow should have ended it. In the half-second before it lands you see it coming, slowly, in red. One tomoe burns into each eye.",
         "Bleeding out against " + foe + ", you read the next move before they make it. A second tomoe spins up out of the dark.",
         "You were dead against " + foe + " and refused it. The third tomoe locks in while you are still on your knees."],
    kill: [eyeUp(foe) + " stops moving and you are the reason. You watch the light leave their eyes, and your own catch it. One tomoe.",
         "Another one down, and the eye keeps all of it. A second tomoe.", "The third tomoe comes with the blood still on your hands."],
    edge: ["Fight after fight you should not have walked away from. One morning the world is too sharp to look at. One tomoe burns into each eye.",
         "Too many close calls, too many blows read a beat late. The eye stops waiting for you to catch up. A second tomoe.",
         "Years of living one mistake away from death. The third tomoe arrives without ceremony, in the middle of a fight, and stays."],
    mastery: ["Years of genjutsu work, and then one quiet evening the blood catches up with it. One tomoe turns over in each eye. Nobody had to die for this one.",
         "The illusions you cast have started to feel like rooms you live in. A second tomoe settles in: earned, not torn out of you.",
         "The last of it comes from practice alone, which the clan elders say is not possible. Three tomoe. Fully matured."] };
  return (T3[cz.k] || T3.edge)[lv - 1];
}

export function eyeButtons(cz, mk) {
  const pr = cz.g === "m" ? "HIM" : cz.g === "f" ? "HER" : "THEM", pl = pr.toLowerCase();
  if (cz.k === "loss") return cz.how === "natural" ? (mk ? ["NEVER FORGIVE IT", "Carry it", 22] : ["HOLD ON TO IT", "Let " + pl + " rest", 12])
    : mk ? ["MAKE THEM PAY", "Carry it", 22] : ["AVENGE " + pr, "Bury " + pl + " first", 16];
  if (cz.k === "grief") return ["LET IT BURN", "Carry it", 20];
  if (cz.k === "near") return ["FINISH IT", "Get up for the ones behind you", 12];
  if (cz.k === "kill") return ["DON'T LOOK AWAY", "Close your eyes", 10];
  if (cz.k === "edge") return ["KEEP FIGHTING", "Go home for a while", 8];
  return ["OPEN YOUR EYES", null, 0];
}

export function eyeShow(c, a) {
  const e = c.eye;
  a.y = c.year; a.age = c.age; a.next = eyeNext(c);
  c.eyeAwake = a;
  if (!e.hist) e.hist = [];
  e.hist.push({ stage: a.stage, lv: a.lv, mk: a.mk || null, seed: a.seed || null, title: a.title, head: a.head, story: a.story, gains: a.gains, unlock: a.unlock, y: a.y, age: a.age, k: a.k, choice: null });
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
  eyeShow(c, { stage: "t" + e.lv, lv: e.lv, k: cz.k, head: st.head, title: st.title, story, gains, unlock: st.unlock.slice(), btn, btn2, dh });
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
  const open = cz.open ? cz.open : cz.k === "loss" ? (cz.how === "natural" ? Who + " is gone and the grief has nowhere left to go but the eyes." : Who + " dies in front of you, and something behind your eyes breaks along a line that was always there.")
    : "Everyone you have lost catches up with you at once.";
  const story = open + " The three tomoe spin, stretch and fuse into a pattern nobody in the clan records has seen. It opens in your " + (e.side === "right" ? "right" : "left") + " eye first. " + mk.n + ": " + mk.d;
  P(L, story, "e");
  newsItem(c, c.name + " has been seen with a pattern in the eyes that nobody in the clan records recognises.", "BINGO BOOK", true);
  chron(c, { txt: c.name + " awakened the Mangekyo Sharingan" + (cz.k === "loss" ? " when " + who + " died" : "") + ". Its power: " + mk.n + ".", cat: "legend", big: true, line: c.name });
  const [btn, btn2, dh] = eyeButtons(cz, true);
  eyeShow(c, { stage: "mk", lv: 3, mk: e.pattern || mk.id, k: cz.k, head: "SOMETHING BREAKS", title: "Mangekyo Sharingan", story, gains: [["Genjutsu", 12]], unlock: [mk.j], seed: e.seed, btn, btn2, dh });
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
  if (h) h.choice = hate ? a.btn : a.btn2;
  if (hate) {
    c.stats.gen = cl(c.stats.gen + 1);
    P(L, "You chose the anger. It sits behind the eyes now and it makes them sharper. " + eyeHeartWord(e.heart) + " (" + e.heart + ").", "b");
  } else {
    (c.team || []).forEach((t) => { if (t.alive) t.rel = cl(t.rel + 5); });
    if (a.k === "edge") c.health = cl(c.health + 8);
    P(L, "You chose to carry it rather than aim it. The eyes are no weaker for it. " + eyeHeartWord(e.heart) + " (" + e.heart + ").", "g");
  }
}

/* a fight is where the eye is fed */
export function eyeBattle(c, L, b, kills0) {
  const e = c.eye;
  if (!e || e.t !== "Sharingan" || !b || c.alive === false) return;
  const foe = b.e && b.e.name ? b.e.name : "them";
  if (b.win) {
    const hp = b.p && b.p.max ? b.p.hp / b.p.max : 1;
    if (!e.mangekyo && !e.rinnegan && (e.lv || 0) < 3 && hp < 0.25 && !madaraHold(c, "brother1") && lucky(c, e.lv ? 55 : 85) && eyeAwaken(c, L, { k: "near", foe })) return;
    if (!kills0 && (c.kills || 0) > 0 && !e.lv && !madaraHold(c, "brother1") && eyeAwaken(c, L, { k: "kill", foe })) return;
    if (c.canonId && e.mangekyo && !e.rinnegan && hp < 0.2 && power(c) >= 85 && !madaraHold(c, "rings") && lucky(c, 15) && rinneganOpen(c, L, "sage")) return;
    eyeEdge(c, L, hp < 0.4 ? 14 : 5);
    if ((e.lv || 0) >= 1 && !c.copyNin && b.e && b.e.moves) {
      const tmax = e.mangekyo || e.rinnegan ? 6 : EYE_COPY_TIER[Math.min(3, e.lv)];
      const seen = b.e.moves.map((m) => m[0]).filter((n) => copyable(n) && !c.jutsu.includes(n) && (MOVES[n].tier || 2) <= tmax);
      if (seen.length && lucky(c, (e.mangekyo ? 40 : 10 + e.lv * 8) + (e.bent === "copy" ? 20 : 0))) {
        const got = pick(seen);
        c.jutsu.push(got); c.copied = (c.copied || 0) + 1;
        P(L, "Your Sharingan took " + got + " off " + foe + " while they were still using it.", "e");
      }
    }
  } else if (!b.fled) eyeEdge(c, L, 16);
}

/* the cheat panel's way through every stage, one press at a time */
export function eyeCheatNext(c, L) {
  if (!c.eye || c.eye.t !== "Sharingan") { c.kg = "Sharingan"; c.eye = { t: "Sharingan", lv: 0, mangekyo: false, eternal: false, rinnegan: false, blind: 0, heart: 0, edge: 0, hist: [] }; }
  const e = c.eye;
  if (c.age < 6) { P(L, "Too young. The eye does not open before six.", "n"); return; }
  e.lastAt = null;
  const cz = { k: "loss", who: "your brother", g: "m" };
  if ((e.lv || 0) < 3) { eyeAwaken(c, L, cz); return; }
  if (!e.mangekyo) { mangekyoOpen(c, L, cz); return; }
  if (!e.eternal) {
    e.eternal = true; e.blind = 0; if (!c.jutsu.includes("Perfect Susanoo")) c.jutsu.push("Perfect Susanoo"); addTitle(c, "Eternal Mangekyo");
    eyeShow(c, { stage: "emk", lv: 3, mk: e.power || null, k: "eternal", head: "TWO PAIRS, ONE SIGHT", title: "Eternal Mangekyo Sharingan", story: "Your brother's eyes, and yours. The patterns lock together and the dark that was closing in from the edges pulls back for good.", gains: [], unlock: ["Perfect Susanoo"], btn: "SEE WITH BOTH", btn2: null, dh: 0 });
    return;
  }
  if (!e.rinnegan) { rinneganOpen(c, L, "sage"); return; }
  if (!e.rinne) { rinneOpen(c, L, true); return; }
  P(L, "There is nothing further for these eyes to become.", "n");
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
    const story = "Both eyes open at once and something enormous stands up around you: ribs of chakra, then muscle, then armour. It moves when you move." + (arm ? " It is " + arm.glow + ", and it carries a " + arm.n.toLowerCase() + "." : "");
    P(L, story, "e");
    eyeShow(c, { stage: "sus", lv: 3, mk: e.power || null, k: "sus", head: "THE GIANT WAKES", title: "Susanoo", story, gains: [["Control", 4]], unlock: ["Susanoo"].concat(arm ? [arm.j] : []), btn: "STAND INSIDE IT", btn2: null, dh: 0 });
  }
  /* and it takes your sight for using it — faster when it is fed on hatred */
  if (e.mangekyo && !e.eternal && !e.rinnegan) {
    if (roll(40)) {
      e.blind = cl((e.blind || 0) + (e.heart >= 25 ? rr(3, 7) : e.heart <= -25 ? rr(1, 5) : rr(2, 6)));
      if (e.blind >= 40 && e.blind < 70 && roll(40)) P(L, "The edges of things have gone soft. You have started turning your head to see what you used to see straight on.", "b");
      if (e.blind >= 70) { c.stats.gen = cl(c.stats.gen - 2); if (roll(30)) P(L, "You are going blind. Everyone who has ever had these eyes went blind and you knew that when you started.", "b"); }
      if (e.blind >= 100 && !e.blindDone) { e.blindDone = true; c.stats.gen = cl(c.stats.gen - (e.trained ? 6 : 20)); addTitle(c, "Went blind"); P(L, "It is dark now. You can still fight, you have been fighting by sound for two years, but the eyes are finished.", "b"); }
    }
  }
}


/* ============================ ALL FIVE, AND THREE AT ONCE ============================
   Every body can take two natures. Past that it is rank, an eye that reads them, or years of
   raw work: Ninjutsu, Chakra and Control high enough to hold one more without it tearing. The
   Rinnegan and Six Paths chakra hold all five by nature. Hold fire, wind and earth at once and
   you can try to force them into one shape: the Kekkei Tota. */
export const baseNatures = (c) => (c.natures || []).filter((n) => NATURES.includes(n)).length;

export const NATURE_TIERS = {
  3: { why: "Jonin rank, or Ninjutsu at B", ok: (c) => c.rank >= 4 || c.stats.nin >= 45, now: (c) => "Yours: Ninjutsu " + grade(c.stats.nin) },
  4: { why: "Kage rank, a three-tomoe Sharingan, or Ninjutsu and Chakra at A", ok: (c) => c.rank >= 6 || (c.eye && c.eye.t === "Sharingan" && (c.eye.lv || 0) >= 3) || (c.stats.nin >= 60 && c.stats.cha >= 60),
    now: (c) => "Yours: Ninjutsu " + grade(c.stats.nin) + ", Chakra " + grade(c.stats.cha) },
  5: { why: "the Rinnegan, Six Paths chakra, or Ninjutsu and Chakra at S and Control at A", ok: (c) => !!(c.eye && c.eye.rinnegan) || !!c.sixPaths || (c.stats.nin >= 75 && c.stats.cha >= 75 && c.stats.con >= 60),
    now: (c) => "Yours: Ninjutsu " + grade(c.stats.nin) + ", Chakra " + grade(c.stats.cha) + ", Control " + grade(c.stats.con) },
};

export const NATURE_WORD = ["", "first", "second", "third", "fourth", "fifth"];

export function natureLine(c) {
  const held = baseNatures(c), cap = natureCap(c);
  const have = (c.natures || []).filter((n) => NATURES.includes(n));
  if (held >= 5) return "You hold all five: " + joinList(have) + ".";
  const head = "You hold " + held + " of 5" + (have.length ? " (" + joinList(have) + ")" : "") + ". ";
  if (held < cap) return head + "Your body can take a " + NATURE_WORD[held + 1] + " now. It is a year's work and it does not always take.";
  const t = NATURE_TIERS[held + 1];
  return head + "A " + NATURE_WORD[held + 1] + " needs " + t.why + " (" + t.now(c) + ").";
}

/* the Rinnegan does not learn the five. it simply has them. */
export function natureAll(c, L, why) {
  const add = NATURES.filter((n) => !(c.natures || []).includes(n));
  if (!add.length) return;
  c.natures = (c.natures || []).concat(add);
  addTitle(c, "Master of Five Natures");
  P(L, (why || "All five natures answer you now.") + " " + joinList(add) + " Release " + (add.length === 1 ? "is" : "are") + " yours.", "e");
}

export const KEKKEI_TOTA = [
  { n: "Dust Release", of: ["Fire", "Wind", "Earth"], need: { nin: 70, cha: 60, con: 60 }, v: "iwa", teach: ["onoki", "mu"],
    d: "Fire, wind and earth held in one shape at once. What it touches is taken apart, down to nothing at all.",
    j: ["Dust Style: Particle Cube", "Dust Style: Primitive World", "Dust Style: Detachment of the Primitive World"] },
];

if (!MOVES["Dust Style: Particle Cube"]) MOVES["Dust Style: Particle Cube"] = { name: "Dust Style: Particle Cube", tier: 4, kind: "nin", nature: "Dust Release", pow: 104, cost: 30, eff: null, seals: 4 };

export const totaTeacher = (c, k) => (!c.rogue && c.village === k.v ? k.teach.find((id) => NAMED[id] && (c.roster || []).includes(id) && !isGone(c, id)) || null : null);

export function totaOdds(c, k) {
  if (k.of.some((n) => !(c.natures || []).includes(n))) return 0;
  const over = Object.entries(k.need).reduce((a, [s, v]) => a + (c.stats[s] - v), 0);
  return Math.round(cl(12 + over * 0.7 + (totaTeacher(c, k) ? 25 : 0) + (c.polymath ? 10 : 0) + (c.totaTries || 0) * 4, 3, 85));
}

/* a moment that is not an eye still gets the same screen */
export function powerShow(c, a) { a.y = c.year; a.age = c.age; c.eyeAwake = a; }

export function totaForge(c, L, name) {
  const k = KEKKEI_TOTA.find((x) => x.n === name);
  if (!k) return;
  if ((c.natures || []).includes(k.n)) { P(L, k.n + " is already yours.", "n"); return; }
  const miss = k.of.filter((x) => !(c.natures || []).includes(x));
  if (miss.length) { P(L, "Three at once means holding all three. You would need " + joinList(miss) + " first.", "b"); return; }
  if (!door(c, L, "tota")) return; const t = totaTeacher(c, k);
  if (!roll(worn(c, "tota", totaOdds(c, k)))) {
    tried(c, "tota");
    const d = rr(6, 16);
    c.health = cl(c.health - d);
    c.totaTries = (c.totaTries || 0) + 1;
    P(L, pick([
      "The three would not hold one shape. The cube came apart in your hands and took a strip of skin with it.",
      "Fire and earth held. Wind slipped, and the whole thing went off sideways into a hillside that is not there any more.",
      "A season of trying to keep three natures in one breath. Closer than last time. Not close enough.",
    ]) + (t ? " " + NAMED[t].name + " watched, and said it was closer than they had been at your age." : "") + " −" + d + " health.", "b");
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
  const story = (t ? NAMED[t].name + " stood over you for the last of it. " : "") + "Fire, wind and earth stop being three things. For a moment there is a small, bright cube between your hands, and then there is nothing where the boulder was.";
  P(L, story, "e");
  newsItem(c, c.name + " has been seen using " + k.n + ". It is a Kekkei Tota, three natures at once, and the list of people who have ever held one is very short.", "BINGO BOOK", true);
  chron(c, { txt: c.name + " forged the Kekkei Tota " + k.n + " out of fire, wind and earth.", cat: "legend", big: true, line: c.name });
  powerShow(c, { stage: "tota", nat: k.of, head: "THREE BECOME ONE", title: "Kekkei Tota: " + k.n, story, gains: [["Ninjutsu", 8], ["Control", 6]], unlock: k.j.slice(), next: "There is nothing past this but the Kekkei Mora, and nobody alive holds one.", btn: "HOLD IT", btn2: null, dh: 0, k: "tota" });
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
  natureAll(c, L, "The rings go all the way down.");
  const story = how === "sage"
    ? "Somewhere between one heartbeat and the next, an old man with horns and a staff stands over you and puts half of something into your open hand. When you wake, one eye has rings in it, and six tomoe."
    : how === "late"
    ? "Years after the Senju cells went in and did nothing, you wake one morning and the red is gone. Rings, like a stone dropped into still water. Madara waited most of his life for the same thing."
    : "The Senju cells take. The red drains out of your eyes and rings spread through them like a stone dropped into still water. Four people in history have looked out through these.";
  P(L, story, "e");
  newsItem(c, c.name + " has been seen with the Rinnegan. An Uchiha with those eyes is the thing every village has a contingency for and none of them think will work.", "BINGO BOOK", true);
  chron(c, { txt: c.name + " awakened the Rinnegan" + (how === "sage" ? ", touched by the Sage of Six Paths" : how === "late" ? ", years after the Senju cells" : " through Senju cells") + ".", cat: "legend", big: true, line: c.name });
  eyeShow(c, { stage: "rin", lv: 3, mk: null, k: how, uchiha: true, head: "THE EYE OF THE SAGE", title: "Rinnegan", story, gains: [["Ninjutsu", 12], ["Chakra", 10]], unlock: grant.concat(["All five natures"]), btn: how === "sage" ? "TAKE WHAT HE GAVE YOU" : "STAND UP", btn2: null, dh: 0 });
  return true;
}

/* the Byakugan, gone as far as it goes */
export function tenseiganOpen(c, L) { if (!c.eye || c.eye.t !== "Byakugan" || c.eye.tenseigan) return false; c.eye.tenseigan = true; addTitle(c, "Tenseigan"); ["Tenseigan Chakra Mode", "Truth-Seeking Orbs"].forEach((j) => learn(c, L, j)); c.stats.nin = cl(c.stats.nin + 10); c.stats.cha = cl(c.stats.cha + 10); P(L, "Your eyes turned. They are pale blue, and ringed, and older than your clan.", "e"); newsItem(c, c.name + " has been seen with eyes that the Hyuga elders will not discuss. They did all stand up.", "BINGO BOOK", true); chron(c, { txt: c.name + " awakened the Tenseigan.", cat: "legend", big: true, line: c.name }); return true; }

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
  c.sixPaths = true; c.tenTails = true;
  const grant = ["Infinite Tsukuyomi", "Rinne Sharingan: Reflection", "Truth-Seeking Orbs", "Six Paths Sage Mode"];
  grant.forEach((j) => { if (MOVES[j] && !c.jutsu.includes(j)) c.jutsu.push(j); });
  c.stats.nin = cl(c.stats.nin + 20); c.stats.cha = cl(c.stats.cha + 22); c.stats.gen = cl(c.stats.gen + 20);
  natureAll(c, L);
  addTitle(c, "Jinchuriki of the Ten-Tails"); addTitle(c, "Rinne Sharingan");
  const story = c.fruit && beastsHeld(c) < 9
    ? "You eat the fruit of the God Tree. A third eye opens in the middle of your forehead, red and ringed, with nine tomoe on the rings. Somewhere very far above you the moon looks back."
    : "All nine go into you at once, and what comes out the other side is the Ten-Tails with your face on it. A third eye opens in your forehead: red, ringed, nine tomoe. The moon is very close tonight.";
  P(L, story, "e");
  newsItem(c, "Every sensor in every village registered the same thing on the same night. The Ten-Tails has a jinchuriki, and the jinchuriki is " + c.name + ".", "THE BEASTS", true);
  chron(c, { txt: c.name + " became the jinchuriki of the Ten-Tails and opened the Rinne Sharingan.", cat: "legend", big: true, line: c.name });
  eyeShow(c, { stage: "rinne", lv: 3, mk: null, k: "rinne", head: "THE EYE OF THE TEN-TAILS", title: "Rinne Sharingan", story, gains: [["Ninjutsu", 20], ["Chakra", 22], ["Genjutsu", 20]], unlock: grant, btn: "LOOK UP AT THE MOON", btn2: null, dh: 0 });
  return true;
}


/* ============================ THE NINE, BY NAME ============================ */
export const vNameOf = (vid) => (VILLAGES.find((v) => v.id === vid) || {}).name || "no village";

export const tailsWord = (n) => ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][n] + "-Tails";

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
    && !(c.defeated || []).includes(NAMED[id].name) && (NAMED_ERA[id] === undefined || NAMED_ERA[id] <= eraIndex(c)) && !/Reanimated/.test(NAMED[id].title || ""))
    .sort((a, b) => NAMED[b].lvl - NAMED[a].lvl)[0] || null;
}

export function kageTargets(c) {
  return VILLAGES.filter((v) => villageExists(c, v.id)).map((v) => {
    const ln = c.line && c.line[v.id];
    const id = ln && ln.current && ln.current.id;
    if (!id || !NAMED[id] || isGone(c, id) || isPlayerNamed(c, id)) return null;
    return { vid: v.id, id, name: NAMED[id].name, title: ((c.kages || {})[v.id] || {}).title || "Kage", village: v.name };
  }).filter(Boolean);
}

export const WAYS = {
  strongest: { n: "The Strongest Shinobi", tag: "THE WAY OF THE STRONGEST", col: "#e2b553",
    d: "Not the Kage, not the richest, not the most loved. The one nobody alive can beat.",
    steps: [
      { id: "s1", n: "Stand out from your year", d: "Reach power B.", ok: (c) => power(c) >= 45, now: (c) => "power " + grade(power(c)) + ", needs B", gain: { tai: 3, nin: 3 } },
      { id: "s2", n: "Three natures", d: "Hold three chakra natures.", ok: (c) => baseNatures(c) >= 3, now: (c) => baseNatures(c) + "/3", gain: { nin: 4, cha: 3 } },
      { id: "s3", n: "A name in the book", d: "Kill someone the Bingo Book lists by name.", ok: (c) => (c.legendaryKills || []).length >= 1, now: (c) => (c.legendaryKills || []).length + "/1", gain: { spd: 4, str: 3 } },
      { id: "s4", n: "A power nobody teaches", d: "Sage Mode, the Sixth Gate, a Mangekyo or Rinnegan, a beast you can talk to, a Kekkei Tota, or the Curse Mark's second state.", ok: legendaryPower, now: () => "", gain: { cha: 6, con: 4 } },
      { id: "s5", n: "All five natures", d: "Hold every chakra nature.", ok: (c) => baseNatures(c) >= 5, now: (c) => baseNatures(c) + "/5", gain: { nin: 6, con: 4 } },
      { id: "s6", n: "Power SS", d: "Strong enough that the top of the Bingo Book is a list of people you could beat.", ok: (c) => power(c) >= 88, now: (c) => "power " + grade(power(c)) + ", needs SS", gain: { tai: 4, nin: 4, gen: 4 } },
      { id: "s7", n: "Beat the strongest alive", d: "Challenge whoever stands highest in the Bingo Book, in front of witnesses, and win.", ok: (c) => !!(c.way && c.way.top), now: () => "", final: true },
    ] },
  rogue: { n: "The Missing-Nin", tag: "THE WAY OF THE MISSING-NIN", col: "#e0313a",
    d: "No village, no orders, no one to answer to. A name every village keeps a page for.",
    steps: [
      { id: "r1", n: "Cut the headband", d: "Leave your village, or your clan, and go.", ok: (c) => !!c.rogue, now: () => "", gain: { spd: 3, tai: 2 } },
      { id: "r2", n: "Outlive the hunter-nin", d: "Survive three hunter-nin teams sent after you.", ok: (c) => (c.huntersBeaten || 0) >= 3, now: (c) => (c.huntersBeaten || 0) + "/3", gain: { spd: 4, int: 3 } },
      { id: "r3", n: "A page in the Bingo Book", d: "Reach A-rank: infamy 60.", ok: (c) => (c.infamy || 0) >= 60, now: (c) => "infamy " + (c.infamy || 0) + "/60", gain: { nin: 3, gen: 3 } },
      { id: "r4", n: "Take a famous head", d: "Kill someone the Bingo Book lists by name.", ok: (c) => (c.legendaryKills || []).length >= 1, now: (c) => (c.legendaryKills || []).length + "/1", gain: { str: 4, tai: 3 } },
      { id: "r5", n: "Under a cloak", d: "Join the Akatsuki, or an organisation of your own choosing.", ok: (c) => !!(c.akatsuki || c.org), now: () => "", gain: { cha: 4, int: 3 } },
      { id: "r6", n: "S-rank", d: "Flee on sight. Infamy 80.", ok: (c) => (c.infamy || 0) >= 80, now: (c) => "infamy " + (c.infamy || 0) + "/80", gain: { nin: 5, spd: 4 } },
      { id: "r7", n: "A Kage's head", d: "Walk into a village and kill the one wearing the hat.", ok: (c) => !!(c.way && c.way.kage), now: () => "", final: true },
    ] },
};

export function wayChoose(c, L, id) {
  const w = WAYS[id];
  if (!w) return;
  const prev = c.way && c.way.id !== id ? c.way : null;
  c.way = { id, since: c.year, done: {}, top: null, kage: null };
  P(L, prev ? "You turned off the road you were on. " + w.n + ": " + w.d : "You have decided what this life is for. " + w.n + ": " + w.d, "e");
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
    ? "There is nobody left alive in the Bingo Book who could stand in front of you, and every village has worked that out on its own. Nobody alive stands above you now."
    : strongest
    ? "You beat " + who + " in front of people who will spend the rest of their lives describing it. Nobody alive stands above you now. The Bingo Book moves your page to the front and leaves the line under your name blank."
    : who + " is dead in their own office, under their own portrait, and you walked out the way you came in. Every village has a page for you now, and every one of them says the same thing at the top.";
  P(L, story, "e");
  newsItem(c, strongest && !who ? "No village will put a name forward against " + c.name + " any more. The Bingo Book has stopped printing a rank on that page." : strongest ? c.name + " has beaten " + who + ". There is a new name at the top of every list that ranks shinobi, and it is not a Kage." : c.name + " has killed " + who + ". A Kage, in their own village, by a missing-nin who was not stopped at the gate.", strongest ? "BINGO BOOK" : "OBITUARIES", true);
  chron(c, { txt: strongest && !who ? c.name + " was called the strongest shinobi alive, with nobody left to dispute it." : strongest ? c.name + " beat " + who + " and was called the strongest shinobi alive." : c.name + ", a missing-nin, killed " + who + " in their own village.", cat: "legend", big: true, line: c.name });
  powerShow(c, { stage: "way", way: id, head: W.tag, title: strongest ? "The Strongest Shinobi Alive" : "The Shadow Over the Five Villages", story, gains: [["to every stat", 3]], unlock: [strongest ? "Title: The Strongest Shinobi Alive" : "Title: The Shadow Over the Five Villages"], next: strongest ? "Stay there. Everybody who has ever held this has been challenged for it." : "There is no next. There is only who comes for you.", btn: strongest ? "STAY ON TOP" : "WALK OUT", btn2: null, dh: 0, k: "way" });
}
