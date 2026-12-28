/* A new Chunin leads two Genin (data/commandDays.js). Once a year for the first six years one of these missions is told: a decision on the way,
   and then the report that you write about it yourself. What stands in the reports is read when somebody decides who becomes a Jonin.
     c.cmd = { team: [{ name, gender, rel }], done: [{ y, id, ok, how }] }     how: true · shared · mine · hidden · found
   commandShare(c)   -6 to 10: what the reports are worth when a place among the Jonin is free */
import { P, cl, newName, pick, power, roll, rr } from "../core/helpers.js";
import { fit, leanOf } from "../core/lean.js";
import { caresOf } from "../core/ethos.js";
import { COMMANDS } from "../data/commandDays.js";
import { eraOf } from "../data/shinobi.js";
import { onYear } from "./registry.js";
import { queueScene, sceneSource } from "./scenes.js";
import { firstName } from "../core/text.js";

const F = (p) => firstName((p || {}).name || ""), MOST = 6;
export const leads = (c) => c.rank === 3 && !c.rogue && !c.akatsuki && c.alive !== false && c.age >= 13 && !eraOf(c).hideVillages && !(c.jail || c.retired);
export function squadUnder(c) {
  if (!c.cmd) c.cmd = { team: [], done: [] }; while (c.cmd.team.length < 2) { const g = roll(50) ? "m" : "f"; c.cmd.team.push({ name: newName(c, g, c.cmd.team), gender: g, rel: rr(42, 58), age: rr(12, 14), y: c.year, alive: true }); } return c.cmd.team;
}
const say = (c, t) => { const [a, b] = squadUnder(c); return t.replace(/\{a\}/g, F(a)).replace(/\{b\}/g, F(b)); };
export const chanceOf = (c, a) => Math.round(cl(44 + ((c.stats[a.stat] || 0) - 28) * 0.7 + (power(c) - 32) * 0.25 + (squadUnder(c).reduce((n, p) => n + p.rel, 0) / 2 - 50) * 0.3 + Math.max(-1, Math.min(3, fit(leanOf({ cares: caresOf(c, c.village) }), a.ask))) * 2, 25, 92));
const WORTH = { true: 2, shared: 3, mine: 1, hidden: 1, found: -4 };
export const commandShare = (c) => Math.max(-6, Math.min(10, Math.round(((c.cmd || {}).done || []).reduce((n, d) => n + (d.ok ? 0.8 : 0) + (WORTH[d.how] || 0) * 0.6, 0))));
const both = (c, n) => squadUnder(c).forEach((p) => { p.rel = cl(p.rel + n); });
const write = (c, ok, how) => { const l = c.cmd.done; l[l.length - 1] = { ...l[l.length - 1], how }; void ok; };
sceneSource((key) => {
  if (String(key).startsWith("cm:")) {
    const d = COMMANDS.find((x) => x.id === key.slice(3)); if (!d) return null;
    return { who: false, ok: leads, head: "YOUR COMMAND", t: d.t, d: (c) => say(c, d.d), scene: d.pic, team: squadUnder, a: (c) => d.a.map((a) => { const o = chanceOf(c, a); return { t: say(c, a.t), s: o + "% that it goes well.", e: (c2, L) => {
      const ok = roll(o); c2.cmd.done = (c2.cmd.done || []).concat([{ y: c2.year, id: d.id, ok }]); both(c2, ok ? 3 : 1); P(L, say(c2, ok ? a.good : a.bad), ok ? "g" : "b"); queueScene(c2, "cr:" + (ok ? "good" : "bad"), { of: d.t }); } }; }) };
  }
  if (key === "cr:good") return { who: false, ok: leads, head: "YOUR REPORT", t: "What Do You Write?", team: squadUnder, d: (c, s) => "The mission is over, and it went well: " + s.of + ". Nobody else will describe it. " + F(squadUnder(c)[0]) + " and " + F(squadUnder(c)[1]) + " are waiting in the corridor.",
    a: (c) => { const [a, b] = squadUnder(c); return [
      { t: "Write what happened, one thing after the other", s: "The office likes reports that it can use.", e: (c2, L) => { write(c2, 1, "true"); c2.standing = cl((c2.standing || 0) + 3); both(c2, 2); P(L, "The office was pleased with the report, because it was short and clear. Your standing has improved.", "g"); } },
      { t: "Write that it was the work of " + F(a) + " and " + F(b), s: "They will hear about it.", e: (c2, L) => { write(c2, 1, "shared"); c2.standing = cl((c2.standing || 0) + 1); both(c2, 9); P(L, F(a) + " and " + F(b) + " have read the report, and are proud of it. Both of them trust you more now.", "g"); } },
      { t: "Write what you did", s: "It helps you, and somebody always reads such things aloud.", e: (c2, L) => { write(c2, 1, "mine"); c2.standing = cl((c2.standing || 0) + 5); both(c2, -7); P(L, "The office was impressed, and your standing has improved. " + F(a) + " and " + F(b) + " have read it too, and are hurt that they are not in it.", "n"); } },
    ]; } };
  if (key === "cr:bad") return { who: false, ok: leads, head: "YOUR REPORT", t: "What Do You Write?", team: squadUnder, d: (c, s) => "The mission is over, and it did not go well: " + s.of + ". Nobody else will describe it, and there are eight empty lines under “Mistakes”.",
    a: (c) => { const [a, b] = squadUnder(c), o = Math.round(cl(62 - (c.stats.int || 0) * 0.45, 18, 60)); return [
      { t: "Write that it was your decision", s: "It costs you a little standing.", e: (c2, L) => { write(c2, 0, "true"); c2.standing = cl((c2.standing || 0) - 2); both(c2, 6); c2.stats.int = cl(c2.stats.int + 1); P(L, "You wrote that it had been your decision. Your standing has suffered a little, but " + F(a) + " and " + F(b) + " respect you for it, and you have learned something from it.", "n"); } },
      { t: "Write down what each of you could do better", s: "The two of them will read it.", e: (c2, L) => { write(c2, 0, "shared"); both(c2, roll(60) ? 4 : -4); c2.stats.con = cl(c2.stats.con + 1); P(L, "You wrote down one point for " + F(a) + ", one for " + F(b) + " and four for yourself, and practiced exactly that until winter.", "n"); } },
      { t: "Leave the mistake out", s: o + "% that somebody finds out.", e: (c2, L) => { if (roll(o)) { write(c2, 0, "found"); c2.standing = cl((c2.standing || 0) - 9); both(c2, -5); P(L, "You left the mistake out, but the client complained about it in a letter. Your standing has suffered badly, and " + F(a) + " and " + F(b) + " trust you less now.", "b"); } else { write(c2, 0, "hidden"); both(c2, -2); P(L, "You left the mistake out, and nobody at the office has noticed it. " + F(pick([a, b])) + " has, and has not said anything about it.", "n"); } } },
    ]; } };
  return null;
});
onYear("commands", (c, L) => {
  if (c.cmd && c.cmd.team) c.cmd.team.forEach((p) => { p.age = (p.age || 13) + 1; });
  if (!leads(c) || (c.scenes || []).length || (c.cmd && c.cmd.done.some((d) => d.y === c.year))) return; const had = ((c.cmd || {}).done || []).map((d) => d.id); if (had.length >= MOST) return;
  const left = COMMANDS.filter((d) => !had.includes(d.id)); if (!left.length || (had.length && !roll(75))) return; if (!c.cmd) { const [a, b] = squadUnder(c); P(L, "The office has given you a command of your own: " + a.name + " and " + b.name + ", both of them Genin. Nobody will stand behind you when you decide.", "e"); }
  queueScene(c, "cm:" + pick(left).id, {});
});
