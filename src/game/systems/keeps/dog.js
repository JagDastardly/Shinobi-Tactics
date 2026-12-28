/* The Inuzuka dog, and the animals of other clans, which work the same way.
     c.keep.dog   { n, g, coat, temper, b: year of birth, tr: { track, guard, fight } 0 to 5, of: the parent's name, kept, home: who it guards }
     c.keep.line  every animal before it: { n, coat, b, d, best, of }
     c.keep.gone  the year in which the last one died, while there is none */
import { P as put, cl, pick, roll, rr } from "../../core/helpers.js";
import { chron } from "../../world/chronicle.js";
import { note } from "../../core/facts.js";
import { line, lines } from "../lines.js";
import { provide } from "../registry.js";
import { begin, keepMove, keeper, clanScenes } from "../keep.js";

const up1 = (t) => t.charAt(0).toUpperCase() + t.slice(1), P = (L, t, k) => put(L, up1(t), k);
/* how long they live, and what they are called when they are young */
export const SPECIES = {
  dog: { n: "dog", young: "pup", life: 15, does: ["Tracking", "Guarding", "Fighting"], names: ["Kuro", "Shiro", "Momo", "Goma", "Taro", "Hachi", "Botan", "Sora", "Mugi", "Rin", "Yuki", "Kaede", "Tama", "Genta", "Beni", "Koro", "Nana", "Arashi", "Suzu", "Riku"], coats: ["white", "gray", "brown", "black", "red", "cream"] },
  hawk: { n: "hawk", young: "chick", life: 20, does: ["Tracking", "Guarding", "Fighting"], names: ["Hayate", "Tsubasa", "Kumo", "Sora", "Kaze", "Maki", "Taka", "Hibari"], coats: ["brown", "gray", "white"] },
  cat: { n: "cat", young: "kitten", life: 17, does: ["Tracking", "Guarding", "Fighting"], names: ["Tama", "Mike", "Tora", "Kuro", "Suzu", "Nori", "Hana", "Yomogi"], coats: ["black", "white", "brown", "gray"] },
  monkey: { n: "monkey", young: "young monkey", life: 28, does: ["Tracking", "Guarding", "Fighting"], names: ["Enji", "Saru", "Kiki", "Enra", "Momo", "Bunta"], coats: ["brown", "gray", "white"] },
  beetles: { n: "beetle queen", young: "young queen", life: 9, does: ["Finding", "Guarding", "Fighting"], names: ["the First Queen", "the Quiet Queen", "the Hungry Queen", "the Red Queen", "the Old Queen", "the Third Queen"], coats: ["black", "brown", "red"] },
  bees: { n: "bee queen", young: "young queen", life: 7, does: ["Finding", "Guarding", "Fighting"], names: ["the Iwa Queen", "the Mountain Queen", "the Loud Queen", "the Golden Queen", "the Winter Queen"], coats: ["brown", "red", "black"] },
  shark: { n: "shark", young: "young shark", life: 24, does: ["Finding", "Guarding", "Fighting"], names: ["Same", "Nami", "Fuka", "Shio", "Kiba", "Umi"], coats: ["gray", "white", "black"] },
};
const OF_CLAN = { Aburame: "beetles", Kamizuru: "bees", Sarutobi: "monkey", Hatake: "dog", Hoshigaki: "shark" };
const KNOWN = { kiba: { n: "Akamaru", coat: "white", g: "m", temper: "brave" }, kakashi: { n: "Pakkun", coat: "brown", g: "m", temper: "stubborn" } };
export const speciesOf = (c) => ((c.keep || {}).sp) || (c.clan === "Inuzuka" ? "dog" : (c.myClan || {}).animal || OF_CLAN[c.clan] || "dog");
export const S = (c) => SPECIES[speciesOf(c)] || SPECIES.dog;
export const TEMPERS = { brave: ["Brave", "Fighting counts as one step higher."], calm: ["Calm", "Guarding counts as one step higher."], curious: ["Curious", "Tracking counts as one step higher."], stubborn: ["Stubborn", "A young one inherits two steps of its best skill. With others it is one."], playful: ["Playful", "You get a little healthier every year."] };
const LIKES = { brave: "fight", calm: "guard", curious: "track" }, ALL = ["track", "guard", "fight"];
export const dogOf = (c) => (c.keep || {}).dog || null;
export const ageOfDog = (c, d) => Math.max(0, c.year - (d || dogOf(c)).b);
export const skillOf = (c, k) => { const d = dogOf(c); return d ? cl((d.tr[k] || 0) + (LIKES[d.temper] === k ? 1 : 0) + (k === "track" && c.keep.talks ? 1 : 0), 0, 6) : 0; };
export const he = (d) => (d.g === "f" ? "she" : "he"), him = (d) => (d.g === "f" ? "her" : "him"), his = (d) => (d.g === "f" ? "her" : "his");
const He = (d) => he(d).replace(/^./, (x) => x.toUpperCase());
/* a young one. from: the parent, whose best training it partly keeps */
export function litter(c, n, from, forget) {
  const sp = S(c), used = [...(((c.keep || {}).line) || []).map((x) => x.n), ...(forget || [])]; const out = [];
  for (let i = 0; i < n; i++) { const names = sp.names.filter((x) => !used.includes(x)); const nm = pick(names.length ? names : sp.names); used.push(nm); const best = from ? ALL.slice().sort((a, b) => (from.tr[b] || 0) - (from.tr[a] || 0))[0] : null, keep = best && (from.tr[best] || 0) >= 2 ? best : null; out.push({ n: nm, g: ["beetles", "bees"].includes(speciesOf(c)) || roll(50) ? "f" : "m", coat: from && roll(55) ? from.coat : pick(sp.coats), temper: pick(Object.keys(TEMPERS)), b: c.year - 1, tr: { track: 0, guard: 0, fight: 0, ...(keep ? { [keep]: from.temper === "stubborn" ? 2 : 1 } : {}) }, of: from ? from.n : null, kept: keep }); }
  return out;
}
/* what a dog says that can speak. It talks about what matters to a dog */
const SAYS = ["told you that the new teacher at the Academy smells of the same soap as your aunt. You have decided not to ask your aunt about it.", "said that somebody had been standing outside the gate for an hour last night. You found the footprints in the morning.", "asked why people shake hands when they do not trust each other. You did not have a good answer.", "woke you at four, because it was snowing and that seemed important.", "refuses to speak to the neighbor's dog, and has told you that there is a reason for it.", "talked to a lost child in the market until the mother came. The child has told everybody, and nobody believes it.", "told you that you talk in your sleep, and what about.", "said that the soup at the inn was made yesterday. The cook heard it, and you had to find another inn."];
const trained = { track: ["to track people", "finds people and things"], guard: ["to guard you", "guards you"], fight: ["to fight", "fights"] };
const looks = (c, d) => TEMPERS[d.temper][0].toLowerCase() + ", " + d.coat + (d.kept ? ", and it already knows a little about " + S(c).does[ALL.indexOf(d.kept)].toLowerCase() : "");

const D = {
  from: 6, scene: "keep:pup",
  n: (c) => "The " + S(c).n, one: (c) => (c.clan === "Inuzuka" ? "Every Inuzuka has a dog. " : "") + "Your " + S(c).n + " fights beside you and finds people and trails for you. It lives for about " + S(c).life + " years, and then one of its young can follow it.",
  need: (c) => (c.age < 4 && dogOf(c) ? "You are still too small to train " + dogOf(c).n + ". It begins when you are four." : dogOf(c) ? "Train " + dogOf(c).n + " in one skill this year." : "Choose a " + S(c).young + " when you are ready."),
  make: (c) => { const sp = speciesOf(c), k = KNOWN[c.canonId]; const d = litter(c, 1)[0]; if (k) Object.assign(d, k); return { sp, dog: d, line: [], gone: null }; },
  late(c, L) { const d = dogOf(c); d.b = c.year - rr(2, 5); const best = pick(ALL); d.tr[best] = rr(1, 2); P(L, (["dog", "hawk", "cat", "monkey"].includes(speciesOf(c)) ? d.n + ", a " + d.coat + " " + S(c).n + " of your family, was waiting at the gate for you this morning and has not left your side since." : "Your family has given " + d.n + " into your care: a " + d.coat + " " + S(c).n + " that has belonged to the clan for some years.") + " You will find " + him(d) + " on the clan page.", "e"); },
  level: (c) => (dogOf(c) ? Math.max(...ALL.map((k) => skillOf(c, k))) : 0),
  show(c) {
    const d = dogOf(c), sp = S(c), k = c.keep; if (!d) return [["Now", "You have no " + sp.n + " this year"], ["Before", (k.line || []).length + (k.line.length === 1 ? " " + sp.n : " in the line")]];
    return [["Name", d.n], ["Age", ageOfDog(c, d) + (ageOfDog(c, d) >= sp.life - 4 ? ", and getting old" : "")], ["Nature", TEMPERS[d.temper][0] + ". " + TEMPERS[d.temper][1]], k.talks ? ["Speaks", "Yes, like a person"] : null, ...ALL.map((q, i) => [sp.does[i], "level:" + skillOf(c, q)]), d.home ? ["At home", "Guards " + d.home] : null, d.of ? ["Comes from", d.of] : null].filter(Boolean);
  },
  acts(c) {
    const d = dogOf(c), sp = S(c), k = c.keep;
    if (!d) { if (!k.pups || k.pupsY !== c.year) { const last = (k.line || [])[k.line.length - 1]; k.pups = litter(c, 3, last && last.tr ? last : null); k.pupsY = c.year; } return [{ id: "pup", n: "Choose a " + sp.young, d: "There are three this year. It can go with you from next year on.", main: true, no: k.gone === c.year ? "It is too early. Wait until next year" : null, pick: k.pups.map((p, i) => ({ k: "p" + i, n: up1(p.n), d: looks(c, p).replace(/^./, (z) => z.toUpperCase()) })), go(c2, L, x) { const p = k2(c2).pups[+String(x).slice(1)]; k2(c2).dog = p; k2(c2).pups = null; k2(c2).gone = null; note(c2, "dog", { who: p.n, what: "came" }); P(L, "You chose " + p.n + ", who is " + looks(c2, p) + ". " + He(p) + " can go with you from next year on.", "e"); } }]; }
    const home = (c.kids || []).filter((q) => !q.dead && q.age < 16).map((q) => q.name).concat(c.spouse && c.spouse.alive !== false ? [c.spouse.name] : []);
    return [
      { id: "train", n: "Train " + d.n, d: "One step in a skill you choose. " + He(d) + " hands " + his(d) + " best skill on to " + his(d) + " young.", cost: "own", main: true, no: c.age < 4 ? "From the age of four" : ageOfDog(c, d) < 1 ? "Too young until next year" : ALL.every((q) => d.tr[q] >= 5) ? d.n + " knows everything that you can teach" : null, pick: ALL.map((q, i) => ({ k: q, n: sp.does[i], d: { track: "Opens missions, and shows you where an enemy is weak", guard: "Protects you in a fight, or somebody at home", fight: "Hits harder when " + he(d) + " acts in your place" }[q], no: d.tr[q] >= 5 })), go: train },
      home.length || d.home ? { id: "home", n: d.home ? "Take " + d.n + " along again" : "Leave " + d.n + " at home to guard somebody", d: d.home ? "Then nobody guards " + d.home + " anymore." : "Whoever " + he(d) + " guards is much harder to kidnap. " + He(d) + " does not fight beside you while " + he(d) + " is there.", no: !d.home && skillOf(c, "guard") < 1 ? "Train " + him(d) + " to guard first" : null, pick: d.home ? null : home.slice(0, 5).map((n) => ({ k: n, n })), go(c2, L, x) { const q = dogOf(c2); if (q.home) { P(L, q.n + " goes with you on missions again, and nobody guards " + q.home + " at home anymore.", "n"); q.home = null; } else { q.home = x; P(L, q.n + " stays at home now and guards " + x + ".", "g"); } } } : null,
    ];
  },
  moves(c) { const d = dogOf(c); if (!d || d.home || ageOfDog(c, d) < 1) return []; const f = skillOf(c, "fight"), kind = c.clan === "Inuzuka" ? "Ninken" : "Partner"; return [{ name: kind + ": Attack", pow: 30 + f * 9 }, skillOf(c, "guard") >= 1 ? { name: kind + ": Guard" } : null, skillOf(c, "track") >= 1 ? { name: kind + ": Read Them" } : null]; },
  year(c, L) {
    const k = c.keep, d = dogOf(c), sp = S(c);
    if (!d) { if (k.gone && c.year - k.gone >= 1 && roll(40)) { const last = k.line[k.line.length - 1]; if (last) P(L, line(c, "dog:none", { d: last }), "n"); } return; }
    const a = ageOfDog(c, d); if (d.temper === "playful") c.health = cl(c.health + 2);
    const left = sp.life - a; const die = left > 4 ? 0 : left <= -2 ? 100 : [38, 26, 14, 7, 3][cl(left, 0, 4)] + (left < 0 ? 30 : 0);
    if (roll(die)) { const best = ALL.slice().sort((x, y) => d.tr[y] - d.tr[x])[0]; k.line = (k.line || []).concat([{ n: d.n, coat: d.coat, g: d.g, b: d.b, d: c.year, best, lv: d.tr[best], of: d.of, tr: d.tr, temper: d.temper }]); k.dog = null; k.gone = c.year; note(c, "dog", { who: d.n, what: "died" }); chron(c, { cat: "people", line: c.name, txt: d.n + ", the " + sp.n + " of " + c.name + ", died at " + a + "." }); P(L, line(c, "dog:dies", { d, a }), "b"); return; }
    if (left === 5) P(L, d.n + " is " + a + " now and has begun to slow down. " + He(d) + " will live to about " + (sp.life + 1) + ".", "n"); else if (k.talks && roll(26) && a >= 1) P(L, d.n + " " + pick(SAYS), "g"); else if (roll(16) && a >= 1) P(L, line(c, "dog:day", { d, a }), "g");
  },
  heir(old, nc) { const k = old.keep, d = k.dog, keepLine = (k.line || []).slice(-30); const parent = d || keepLine[keepLine.length - 1] || null; const next = litter({ ...nc, keep: { sp: k.sp, line: d ? keepLine.concat([d]) : keepLine } }, 1, parent && parent.tr ? parent : null)[0]; next.b = nc.year - rr(1, 4); return { sp: k.sp, dog: next, line: d ? keepLine.concat([{ n: d.n, coat: d.coat, g: d.g, b: d.b, d: nc.year, best: ALL.slice().sort((x, y) => d.tr[y] - d.tr[x])[0], lv: Math.max(...ALL.map((q) => d.tr[q])), of: d.of, tr: d.tr, temper: d.temper }]) : keepLine, gone: null }; },
};
const k2 = (c) => c.keep;
function train(c, L, x) { const d = dogOf(c), was = d.tr[x] || 0; if (d.temper === "stubborn" && was >= 2 && roll(20)) { P(L, "You tried to train " + d.n + " " + trained[x][0] + ", but " + he(d) + " did not want to do it your way this year.", "n"); return; } d.tr[x] = Math.min(5, was + 1); note(c, "dog", { who: d.n, what: "trained" }); P(L, "You trained " + d.n + " " + trained[x][0] + " this year. " + ["", He(d) + " understands what you want now.", He(d) + " does it without being told twice.", He(d) + " is good at it, and other people in the clan have noticed.", "There are not many in the clan who can do it better.", "Nobody in the clan has a better one, and people bring their own to you for advice."][d.tr[x]], d.tr[x] >= 4 ? "e" : "g"); }
keeper("dog", D); keeper("animal", D);
/* how much harder it is to get into your house */
provide("guardAtHome", (c) => { const d = dogOf(c), h = c.keep || {}; return (d && d.home ? 8 + skillOf(c, "guard") * 5 : 0) + (h.guarded === c.year ? 22 : 0); });

["Ninken", "Partner"].forEach((k) => {
  const w = k === "Ninken" ? "Your dog" : "Your animal";
  keepMove(k + ": Attack", { kind: "tai", pow: 30, roles: ["flurry"], aim: { r: 4, a: "one", s: 0, sight: true, dash: true, on: "foe" } }, w + " attacks in your place. The better it is trained to fight, the harder it hits.", { cd: 1 });
  keepMove(k + ": Guard", { kind: "buff", eff: "def" }, w + " stands between you and them and takes part of what comes.", { cd: 3 });
  keepMove(k + ": Read Them", { kind: "buff", eff: "acc" }, w + " knows before you do which way they will move, and you hit more easily for a while.", { cd: 4 });
});

/* ---------- six years old ---------- */
clanScenes(["dog", "animal"], { "keep:pup": { who: false, head: "AT HOME", t: (c) => "You may choose a " + S(c).young, d: (c, s) => { if (!s.pups) s.pups = litter(c, 3); return (c.clan === "Inuzuka" ? "Every child of the Inuzuka is given a dog at six, and the two of you grow up together. " : "In your family every child is given a " + S(c).n + " of their own. ") + "Three of them are old enough this year: " + s.pups.map((p) => p.n + ", who is " + p.coat + " and " + TEMPERS[p.temper][0].toLowerCase()).join("; ") + "."; },
  a: (c, s) => { if (!s.pups) s.pups = litter(c, 3); return s.pups.map((p, i) => ({ t: "Take " + p.n, s: TEMPERS[p.temper][0] + ". " + TEMPERS[p.temper][1], e: (c2, L, s2) => { const q = (s2.pups || [])[i] || p; begin(c2, L, { dog: q }); P(L, "You chose " + q.n + ", a " + q.coat + " " + S(c2).young + ". From now on the two of you will grow up together.", "e"); } })); } } });

const N = (f) => f.x.d.n, y = (f) => (f.x.a === 1 ? "one year" : f.x.a + " years");
lines("dog:dies", [
  ["old", ({ x }) => x.a >= 13, (f) => N(f) + " died this year after " + y(f) + " with your family. " + He(f.x.d) + " had been asleep on the step in the sun, and did not wake up."],
  ["mission", ({ c, x }) => x.d.tr.fight >= 3 && !!(c.jobs), (f) => N(f) + " died this year, at " + y(f) + ". People you had been on missions with came to the house to say goodbye to " + him(f.x.d) + "."],
  ["child", ({ c }) => (c.kids || []).some((k) => !k.dead && k.age < 12), (f) => N(f) + " died this year, at " + y(f) + ". Your children buried " + him(f.x.d) + " in the garden and wrote the name on a stone themselves."],
  ["guard", ({ x }) => x.d.tr.guard >= 3, (f) => N(f) + " died this year, at " + y(f) + ". For the first week you kept waking up at night because nobody was lying in front of the door."],
], [(f) => N(f) + " died this year, at " + y(f) + ". You buried " + him(f.x.d) + " with the others from the family."]);
lines("dog:none", [
  ["asked", null, (f) => "Somebody at the mission desk asked where " + N(f) + " was. They had not heard that " + he(f.x.d) + " was dead."],
  ["bowl", null, (f) => "You found one of " + N(f) + "'s old things while you were cleaning, and put it back where it was."],
  ["habit", null, (f) => "You still leave the door open for " + N(f) + ", out of habit."],
], [(f) => "You have not chosen another one since " + N(f) + " died."]);
lines("dog:day", [
  ["stranger", ({ x }) => x.d.tr.guard >= 1, (f) => N(f) + " would not let a man into the yard who said that he was selling rice. The police told you later that he was wanted for theft."],
  ["lost", ({ x }) => x.d.tr.track >= 1, (f) => "A neighbor had lost her wedding ring in a field, and " + N(f) + " found it in a quarter of an hour."],
  ["storm", null, (f) => "There was a storm, and " + N(f) + " woke you before the roof began to leak."],
  ["injured", ({ c }) => c.health < 60, (f) => "You were not well this winter, and " + N(f) + " did not leave the side of your bed."],
  ["child", ({ c }) => (c.kids || []).some((k) => !k.dead && k.age < 6), (f) => N(f) + " lets your youngest child pull " + his(f.x.d) + " ears, and does not let anybody else do it."],
  ["thief", ({ x }) => x.d.temper === "stubborn", (f) => N(f) + " has decided not to walk past the bathhouse anymore. Nobody knows why, and you have to take the other street."],
  ["play", ({ x }) => x.d.temper === "playful", (f) => N(f) + " brought home a practice target from the Academy, and you had to give it back and apologize."],
  ["spar", ({ x }) => x.d.tr.fight >= 2, (f) => "You and " + N(f) + " beat two Chunin in a practice match, because they were only watching you."],
], [(f) => "You and " + N(f) + " had a good year together."]);
