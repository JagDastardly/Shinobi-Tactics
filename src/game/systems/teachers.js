/* Teachers. Study and scrolls both stop one tier short of the top. Past that, somebody has to show you, and they all want
   something first. One teacher at a time. c.master: { n, g, k, tech, want, met, put, need, bond, y, kills } */
import { P, cl, learn, pick, power, randName, roll, rr } from "../core/helpers.js";
import { grade } from "../core/grades.js";
import { fit } from "../core/know.js";
import { spendTime } from "../core/time.js";
import { FORBIDDEN } from "../battle/forms.js";
import { perk } from "../data/gifts.js";
import { JUTSU, MOVES, SPECIALTIES } from "../data/jutsu.js";
import { money } from "../core/helpers.js";
import { chron } from "../world/chronicle.js";
import { onHeir, onYear } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

/* who they are, how you met, and what they say when it is over */
export const MASTERS = {
  kage: ["a retired Kage", "grows pumpkins now, and has beaten everybody in the valley at it. There is a hat on the scarecrow that you have only seen in paintings.", "“I would have given you the hat,” they said, “but the crows have got used to it.”"],
  elder: ["an elder of another house", "has outlived everybody who could object. They have been told not to do this, and they told you that first.", "They went home and told their family what they had done, at dinner, so that nobody would have the chance to be surprised later."],
  exile: ["a missing-nin", "lives behind a mill under the wrong name. There are two ways out of the kitchen, and they always sit facing both.", "The mill was empty when you went back to say thank you. There was a warm teapot."],
  hermit: ["a hermit", "has a cave, a goat, and an opinion about you already. The goat was introduced first.", "The goat walked you down as far as the river."],
  smith: ["an old soldier", "mends pots. They have mended the same pot for you three times, so that you would have to come back and be looked at.", "They mended the pot properly."],
  rival: ["somebody who used to fight against your village", "has a scar that your sensei gave them. They would like to know whether your sensei still has the other one.", "You shook hands. Neither of you is supposed to do that, and it took a moment to work out which hand."],
  monk: ["a temple gardener", "was somebody else before the temple. Nobody there will say who. They rake the same square of gravel every day, and it is never the same pattern.", "The pattern in the gravel that morning was the technique. It was gone by noon."],
};
/* what they ask for before the first lesson. go: does one part of it; done: is it settled */
export const WANTS = {
  pay: { n: (m) => money(m.want.x) + ", and no receipt", d: "They have a roof, and it leaks." }, work: { n: () => "A job done, and no questions", d: "Something has to be carried somewhere. It takes a duty session, twice." },
  sit: { n: () => "Company", d: "They want to know who they are teaching. It takes time for people, twice." }, proof: { n: (m) => "To see that you are strong enough: Power " + grade(m.want.x), d: "They will not teach it to somebody it would kill." },
  peace: { n: () => "No killing while they teach you", d: "If you kill anybody before the lessons are over, they will leave." },
};
const top = (n) => (MOVES[n] || {}).tier >= 5; const secret = new Set(FORBIDDEN.map((f) => f.n));
/* what a teacher could show this person: the top of every list they are already working on */
export function lessonsFor(c) {
  if (c.age < 14) return []; const pools = ["general"].concat(c.natures || [], c.tota || [], c.kg || []); const sp = SPECIALTIES.find((x) => x.id === c.specialty); if (sp) pools.push(sp.pool); if (c.rogue || c.akatsuki) pools.push("rogue"); const have = new Set(c.jutsu || []), out = new Set();
  pools.forEach((p) => (JUTSU[p] || []).forEach(([n]) => { if (top(n) && !have.has(n) && !secret.has(n) && fit(c, n) === 1) out.add(n); })); return [...out];
}
export const hasTeacher = (c) => (c.master && c.master.tech ? c.master : null);
export const lessonsNeeded = (n) => ((MOVES[n] || {}).tier >= 6 ? 7 : 5);
export const settled = (m) => !!m.want.ok;
export function meet(c, L, tech, free) {
  const all = lessonsFor(c), n = tech && all.includes(tech) ? tech : pick(all); if (!n || hasTeacher(c)) return false; const g = roll(50) ? "m" : "f", k = pick(Object.keys(MASTERS).filter((q) => q !== "exile" || c.rogue || c.age > 20)); const kinds = c.ryo > 60000 ? ["pay", "work", "sit", "proof", "peace"] : ["work", "sit", "proof", "peace"]; const w = pick(kinds);
  const m = { n: randName(g), g, k, tech: n, want: { k: w, x: w === "pay" ? 40000 + 20000 * rr(0, (MOVES[n].tier || 5) - 2) : w === "proof" ? ((MOVES[n].tier || 5) >= 6 ? 66 : 56) : 0, put: 0, ok: !!free }, put: 0, need: lessonsNeeded(n), bond: free ? 55 : 30, y: c.year, age: rr(55, 82) };
  if (!queueScene(c, "teach:offer", { m })) return false; return true;
}
/* asking for one, by the technique. Once a year, with time for people */
export const findOdds = (c, n) => Math.round(cl(24 + (c.standing || 0) * 0.16 + (c.rank || 0) * 3 - ((MOVES[n] || {}).tier >= 6 ? 14 : 0), 8, 60));
export function seek(c, L, n) { c.yr = c.yr || {}; if (c.yr.sought || hasTeacher(c) || !lessonsFor(c).includes(n) || !spendTime(c, "people")) return false; c.yr.sought = 1; if (roll(findOdds(c, n)) && meet(c, L, n)) { P(L, "Somebody gave you a name.", "g"); return true; } P(L, pick(["You asked everybody who might know. One of them knew somebody who had known, and that person had moved.", "Two people told you that nobody can do that one any more. A third asked why you wanted to know."]), "n"); return true; }
/* what they want */
export function settle(c, L) {
  const m = hasTeacher(c); if (!m || settled(m)) return false; const W = m.want;
  if (W.k === "pay") { if (c.ryo < W.x) return false; c.ryo -= W.x; W.ok = true; P(L, m.n + " counted it, and gave you back one coin. “For the ferry,” they said. There is no ferry.", "g"); }
  if (W.k === "work") { if (!spendTime(c, "duty")) return false; W.put += 1; if (W.put >= 2) W.ok = true; P(L, W.ok ? "The second box was heavier. The person at the other end signed for it with a drawing of a fish. " + m.n + " says that you can start." : "You carried the box to the address and left it with the person described. It ticked for part of the way.", W.ok ? "g" : "n"); }
  if (W.k === "sit") { if (!spendTime(c, "people")) return false; W.put += 1; m.bond = cl(m.bond + 8); if (W.put >= 2) W.ok = true; P(L, W.ok ? m.n + " asked what you were afraid of. You said the first thing that came into your head, and they nodded, and got up to clear a space on the floor." : "You peeled vegetables together all afternoon. " + m.n + " asked eleven questions, and none of them were about fighting.", W.ok ? "g" : "n"); }
  if (W.k === "proof") { if (power(c) < W.x) return false; W.ok = true; P(L, m.n + " walked round you once, and hit you as hard as they could. You were still standing there. “All right,” they said.", "g"); }
  if (W.k === "peace") { W.ok = true; m.kills = c.kills || 0; P(L, "You promised. " + m.n + " wrote down the date.", "g"); } return true;
}
export const canSettle = (c, m) => (m.want.k === "pay" ? c.ryo >= m.want.x : m.want.k === "proof" ? power(c) >= m.want.x : true);
export function lesson(c, L) {
  const m = hasTeacher(c); if (!m || !settled(m) || !spendTime(c, "own")) return false; c.yr = c.yr || {}; const n = c.yr.lesson || 0; c.yr.lesson = n + 1; c.yr.study = (c.yr.study || 0) + 1; m.put += (0.75 + m.bond / 220 + (c.stats.int || 0) / 380) * [1, 0.45, 0.2, 0.1][Math.min(3, n)]; m.bond = cl(m.bond + rr(2, 5));
  if (m.put >= m.need) { learn(c, L, m.tech, m.n + " watched you do it, and did not say anything for a while. You have learned " + m.tech + "."); P(L, MASTERS[m.k][2], "n"); c.taught = (c.taught || []).concat([{ n: m.n, k: m.k, tech: m.tech, y: c.year }]).slice(-8); chron(c, { txt: c.name + " learns " + m.tech + " from " + MASTERS[m.k][0] + " called " + m.n + ".", cat: "people", line: c.name }); c.master = null; return true; }
  P(L, pick(["You got one part of it right, by accident. " + m.n + " made you do that part again until it was not an accident.", m.n + " showed you the last page first. It made the first page much worse.", "“Again,” said " + m.n + ", for most of the year.", "You did it slowly, and it held together. " + m.n + " says that everybody can do it slowly."]), "n"); return true;
}
export function leave(c, L) { const m = hasTeacher(c); if (!m) return; P(L, "You told " + m.n + " that you would not be coming back. They said that they had thought so, and gave you a jar of something.", "n"); c.master = null; }

scenes({
  "teach:offer": { who: false, head: "SOMEBODY WHO KNOWS HOW", t: (c, s) => s.m.n, d: (c, s) => s.m.n + " is " + MASTERS[s.m.k][0] + ", and " + MASTERS[s.m.k][1] + " They can teach you " + s.m.tech + ". It would take about " + s.m.need + " years of lessons.",
    a: (c, s) => [{ t: s.m.want.ok ? "Start tomorrow" : "Ask what they want for it", s: s.m.want.ok ? "They knew somebody in your family, and want nothing." : WANTS[s.m.want.k].n(s.m) + ".", can: (c2) => !hasTeacher(c2), e: (c2, L, s2) => { c2.master = s2.m; P(L, s2.m.want.ok ? "“You have the same ears,” said " + s2.m.n + "." : WANTS[s2.m.want.k].d + " You will find " + s2.m.n + " under Hidden Arts.", "g"); } }, { t: "Thank them, and go home", e: (c2, L) => P(L, "They did not seem to mind. You had the feeling that they had been asked before.", "n") }] },
  "teach:ask": { who: false, head: "YOUR TEACHER", t: (c, s) => s.n + " needs something", d: (c, s) => s.n + " has not been sleeping. There are two people in the village asking about somebody with a different name. They would rather not say why. They would rather that you did not have to know.",
    a: [{ t: "Send the two of them somewhere else", s: "Your bond grows. It costs a duty session.", e: (c, L) => { spendTime(c, "duty"); if (c.master) c.master.bond = cl(c.master.bond + 22); P(L, "You told them about a man at the coast. There is a man at the coast. He likes visitors.", "g"); } }, { t: "Ask what it is about", s: "They may not like it.", e: (c, L) => { const m = c.master; if (!m) return; const ok = roll(50 + m.bond * 0.3); m.bond = cl(m.bond + (ok ? 15 : -18)); P(L, ok ? "They told you. It took until morning. You have not repeated it." : "“No,” they said, and that was the whole lesson for that week.", ok ? "e" : "b"); } }, { t: "Stay out of it", e: (c, L) => { if (c.master) c.master.bond = cl(c.master.bond - 10); P(L, "They nodded. The two people stayed for nine days, and then they were gone, and so was some of the furniture.", "n"); } }] },
});
onYear("teachers", (c, L) => {
  if (c.watching || c.alive === false) return; const m = hasTeacher(c); const w = c.willKnow; if (w && c.age >= w.at) { delete c.willKnow; if (MOVES[w.n] && !(c.jutsu || []).includes(w.n)) learn(c, L, w.n, "Everybody in your family can do this one. You were shown it so early that you do not remember being shown."); }
  if (m) { if (m.want.k === "peace" && m.want.ok && (c.kills || 0) > (m.kills || 0)) { P(L, m.n + " had heard. They were standing in the doorway with the jar already packed. The lessons are over.", "b"); c.master = null; return; } m.age += 1;
    if (roll(m.age > 78 ? 7 : 2)) { const half = m.need - m.put <= 2; P(L, m.n + " died in the winter. " + (half ? "They had left the last pages out on the table with your name on them, and a stone on top so that they would not blow away. You have learned " + m.tech + "." : "They had been in the middle of a sentence about you, in a letter to somebody. You were sent the letter."), "b"); if (half) learn(c, L, m.tech); c.master = null; return; }
    if (m.want.ok && !m.asked && roll(18)) { m.asked = 1; queueScene(c, "teach:ask", { n: m.n }); } return; }
  const fr = perk(c, "friend"); if (c.age >= 16 && (c.rank >= 4 || c.rogue || fr) && lessonsFor(c).length && roll(5 + (fr && !(c.taught || []).length ? fr * 9 : 0))) meet(c, L, null, !!fr && !(c.taught || []).length);
});
onHeir("a family technique", (old, nc) => { nc.master = null; delete nc.willKnow; if (!(old.bequest || {}).art) return; const best = (old.jutsu || []).filter((n) => MOVES[n] && MOVES[n].pow && !secret.has(n) && MOVES[n].tier <= 5 && !/Gate|Tailed|Mode/.test(n) && fit(nc, n) > 0).sort((a, b) => MOVES[b].tier - MOVES[a].tier || MOVES[b].pow - MOVES[a].pow)[0]; const own = (old.own || []).filter((x) => x.done && !x.blood).sort((a, b) => b.m.pow - a.m.pow)[0]; const n = own ? own.m.name : best; if (n) nc.willKnow = { n, at: 4 + (MOVES[n].tier || 3) * 3 }; });
