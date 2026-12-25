/* Yamanaka: one true thing about somebody, every year.
     c.keep.notes   [{ n, k: grudge | debt | lie | wish, i, y, done: told | told on | used, by }] */
import { P, cl, money, pick, roll, rr } from "../../core/helpers.js";
import { addRespect, warm, wrong } from "../cell.js";
import { note } from "../../core/facts.js";
import { line, lines } from "../lines.js";
import { begin, keepMove, keeper, clanScenes } from "../keep.js";
import { F, cap, folks, heOf, hisOf, himOf, personBy } from "./folks.js";

/* [what you learned, what happens when you tell them, what happens when you tell the Kage's office, what you can get out of it] */
const he = heOf, his = hisOf, him = himOf, w = (p, a, b) => (he(p) === "they" ? b : a);
const KINDS = {
  grudge: [
    [(p) => cap(he(p)) + " " + w(p, "has", "have") + " never forgiven somebody on the council for a decision that killed " + his(p) + " cousin.", (p) => "You told " + F(p.name) + " that you know about the cousin. " + cap(he(p)) + " talked about it for the first time in years.", (p) => "You told the Kage's office that " + F(p.name) + " hates one of the council. " + cap(he(p)) + " " + w(p, "is", "are") + " not sent on missions near the Kage any more, and " + w(p, "does", "do") + " not know why."],
    [(p) => cap(he(p)) + " " + w(p, "is", "are") + " still angry with you about something that you said years ago, and " + w(p, "has", "have") + " never told you.", (p) => "You asked " + F(p.name) + " about what you had said, and apologised. " + cap(he(p)) + " had thought that you did not remember it.", (p) => "You told the Kage's office that " + F(p.name) + " cannot be trusted beside you. " + cap(he(p)) + " heard who had said it."],
  ],
  debt: [
    [(p) => cap(he(p)) + " " + w(p, "owes", "owe") + " a gambling house more than a year's pay.", (p) => "You told " + F(p.name) + " that you know about the debt, and helped " + him(p) + " to make a list. Half of it is paid by now.", (p) => "You told the Kage's office about " + F(p.name) + "'s debt. " + cap(he(p)) + " lost the key to the archive the same day."],
    [(p) => cap(he(p)) + " " + w(p, "sends", "send") + " most of " + his(p) + " pay to a woman in another village whose son died on a mission " + he(p) + " had led.", (p) => "You told " + F(p.name) + " that you know where the money goes. " + cap(he(p)) + " asked you to come along the next time.", (p) => "You told the Kage's office that " + F(p.name) + " sends money across the border. It took them two months to find out why, and they were ashamed of it."],
  ],
  lie: [
    [(p) => cap(he(p)) + " " + w(p, "has", "have") + " an old injury in the hand that " + he(p) + " " + w(p, "has", "have") + " not reported.", (p) => "You told " + F(p.name) + " that you have seen the hand. " + cap(he(p)) + " went to the hospital with you, because you would not leave without " + him(p) + ".", (p) => "You reported " + F(p.name) + "'s hand to the Kage's office. " + cap(he(p)) + " was taken off the roster until it is healed."],
    [(p) => cap(he(p)) + " wrote in a report that an enemy had died, and it was not true. " + cap(he(p)) + " let the enemy go.", (p) => "You told " + F(p.name) + " that you know about the enemy whom " + he(p) + " let go, and that you would have done the same.", (p) => "You told the Kage's office that " + F(p.name) + " had lied in a report. " + cap(he(p)) + " was reprimanded in front of everybody."],
  ],
  wish: [
    [(p) => cap(he(p)) + " would like to leave the service and " + w(p, "does", "do") + " not dare to say it.", (p) => "You asked " + F(p.name) + " what " + he(p) + " would do if nobody needed " + him(p) + ". " + cap(he(p)) + " had an answer ready. It has been easier for " + him(p) + " since then.", (p) => "You told the Kage's office that " + F(p.name) + " wants to leave. They have offered " + him(p) + " more money, and " + he(p) + " " + w(p, "wonders", "wonder") + " who told them."],
    [(p) => cap(he(p)) + " " + w(p, "wants", "want") + " to be promoted more than anything else, and " + w(p, "practices", "practice") + " the speech at night.", (p) => "You told " + F(p.name) + " that the second half of the speech is better than the first. " + cap(he(p)) + " did not speak to you for a week, and then changed the first half.", (p) => "You told the Kage's office how much " + F(p.name) + " wants to be promoted. They will use it, and " + he(p) + " will have to do the worst missions for it."],
  ],
};
const K_N = { grudge: "a grudge", debt: "a debt", lie: "a lie", wish: "a wish" };
const T = (n) => (KINDS[n.k] || KINDS.wish)[n.i || 0], open = (c) => (c.keep.notes || []).filter((n) => !n.done && personBy(c, n.n));
/* that they notice: people who trust you less are more careful */
export const noticed = (c, rel) => Math.round(cl(42 - (c.stats.gen || 0) * 0.25 - (c.stats.int || 0) * 0.12 + (rel < 40 ? 8 : 0), 6, 45));

keeper("secrets", {
  from: 8, scene: "keep:flower",
  n: "What you know about people", one: "The Yamanaka can look into other people's minds. Every year you can find out one secret of somebody you know, and then talk to them about it, report it, use it against them or keep it.",
  need: (c) => (open(c).length ? "You know something about " + F(open(c)[open(c).length - 1].n) + ". Decide what to do with it, or keep it." : "Learn something about somebody this year."),
  make: () => ({ notes: [], foes: 0 }), late(c, L) { P(L, "You are a Yamanaka, and you have learned to look into other people's minds without being noticed. What you know about them is on the clan page.", "e"); },
  level: (c) => Math.min(5, (c.keep.notes || []).length * 0.6 + (c.stats.gen || 0) / 50),
  show: (c) => [["Secrets you know", (c.keep.notes || []).filter((n) => !n.done).length || "None yet"], ...open(c).slice(-4).reverse().map((n) => { const p = personBy(c, n.n); return [n.n, T(n)[0](p)]; }), c.keep.foes ? ["Prisoners who want revenge", c.keep.foes] : null].filter(Boolean),
  acts(c) {
    const l = folks(c, { more: true }).filter((x) => !(c.keep.notes || []).some((n) => n.n === x.k && !n.done)).slice(0, 8), o = open(c).slice(-3).reverse();
    return [
      { id: "learn", n: "Find out something about somebody", d: "You look into their mind, and what you find is always true. Each name shows the chance that they notice. Then they trust you less.", cost: "people", main: true, no: c.age < 10 ? "From ten years old" : !l.length ? "There is nobody left whom you do not know something about" : null, pick: l.map((x) => ({ k: x.k, n: x.n, d: x.d + ". " + noticed(c, x.rel) + "% that " + he(x.p) + " " + w(x.p, "notices", "notice") })), go(c2, L, x) { const p = personBy(c2, x), q = folks(c2, { more: true }).find((z) => z.k === x); if (!p) return; const k = pick(Object.keys(KINDS)), i = rr(0, KINDS[k].length - 1), n = { n: x, k, i, y: c2.year }; c2.keep.notes = (c2.keep.notes || []).concat([n]).slice(-30); P(L, "You found out " + K_N[k] + " of " + x + "'s. " + T(n)[0](p), "e"); if (roll(noticed(c2, q ? q.rel : 50))) { warm(c2, p, -14); P(L, F(x) + " noticed that you had been in " + his(p) + " head, and trusts you less now.", "b"); } } },
      o.length ? { id: "note", n: "Do something with what you know", d: "Talk to them, report it, or use it against them. Each secret can be used once.", pick: o.flatMap((n) => { const p = personBy(c, n.n); return [{ k: "tell|" + n.n, n: "Talk to " + F(n.n) + " about it", d: T(n)[0](p) + " " + F(n.n) + " will trust you more" }, { k: "report|" + n.n, n: "Report " + F(n.n), d: "Standing +5. " + F(n.n) + " will trust you much less if " + he(p) + " " + w(p, "hears", "hear") + " of it" }, { k: "use|" + n.n, n: "Use it against " + F(n.n), d: "You get something out of it, and " + F(n.n) + " will not forget it" }]; }), go(c2, L, x) {
        const [how, who] = String(x).split("|"), n = open(c2).find((q) => q.n === who), p = personBy(c2, who); if (!n || !p) return; n.done = how;
        if (how === "tell") { warm(c2, p, 14); addRespect(p, 4); c2.helped = (c2.helped || 0) + 1; c2.keep.eased = (c2.keep.eased || 0) + 1; P(L, T(n)[1](p), "e"); }
        if (how === "report") { c2.standing = cl(c2.standing + 5); if (roll(65)) { warm(c2, p, -20); wrong(c2, p, "lied", 0.6); } P(L, T(n)[2](p), "n"); }
        if (how === "use") { const g = rr(4, 11) * 10000; c2.ryo += g; c2.infamy = cl((c2.infamy || 0) + 4); warm(c2, p, -30); wrong(c2, p, "lied", 1); c2.darkDeeds = (c2.darkDeeds || 0) + 1; note(c2, "broke", { who: null, what: "used a secret of " + who }); P(L, "You let " + who + " know what you had found out, and what it would cost to keep you quiet. " + cap(he(p)) + " paid you " + money(g) + ", and " + w(p, "has", "have") + " not looked at you since.", "b"); } } } : null,
      { id: "prison", n: "Question a prisoner for the village", d: money(70000) + ", and your standing +3. One prisoner in four gets free one day and comes to find you.", cost: "duty", no: c.rank < 3 || c.rogue ? "The intelligence division asks for Chunin and above" : c.keep.prisonY === c.year ? "Once a year" : null, go(c2, L) { c2.keep.prisonY = c2.year; c2.ryo += 70000; c2.standing = cl(c2.standing + 3); if (roll(25)) c2.keep.foes = (c2.keep.foes || 0) + 1; P(L, "You questioned a prisoner for the intelligence division. In " + pick(["his", "her"]) + " mind you found a bridge, a date and a child who can count to twelve. You reported the bridge and the date.", "n"); } },
    ];
  },
  moves: () => [{ name: "Through Their Eyes" }],
  year(c, L) { if (c.keep.foes && roll(Math.min(30, c.keep.foes * 9))) { c.keep.foes -= 1; const n = rr(10, 20); c.health = cl(c.health - n, 5); P(L, "Somebody whom you once questioned in the cells of the village was waiting for you on the road home. You got away. −" + n + " health.", "b"); } else if (roll(13)) P(L, line(c, "mind:day", {}), "n"); },
  heir: (old) => ({ notes: (old.keep.notes || []).filter((n) => !n.done).slice(-12), foes: 0, eased: 0, by: old.name }),
});
keepMove("Through Their Eyes", { kind: "gen", pow: 26, cost: 16, eff: "stun", roles: ["rattle"], aim: { r: 4, a: "one", s: 0, sight: true, on: "foe" } }, "You are inside their head for the length of one breath, and in that breath they raise their weapon against themselves.", { once: 1 });

clanScenes("secrets", { "keep:flower": { who: false, head: "IN THE SHOP", t: "Your mother asks you what the customer wants", d: "A man is standing in your family's flower shop and cannot say what he wants. Your mother bends down to you and whispers: “Have a look. Do not touch anything in there, and come straight back.”",
  a: [
    { t: "Look, and say it aloud", s: "Genjutsu goes up.", e: (c, L) => { begin(c, L); c.stats.gen = cl(c.stats.gen + 4); P(L, "You said aloud that the flowers are for his wife's grave, and that he is late by a year. He began to cry in the middle of the shop. Your mother explained to you afterwards why you must never do that.", "e"); } },
    { t: "Look, and tell your mother quietly", s: "Control goes up.", e: (c, L) => { begin(c, L); c.stats.con = cl(c.stats.con + 4); P(L, "You told your mother quietly that the flowers are for a grave. She gave him white ones and did not take any money, and he never learned how she had known.", "e"); } },
    { t: "Say that you do not want to", s: "Your mother will respect it.", e: (c, L) => { begin(c, L); c.stats.int = cl(c.stats.int + 3); P(L, "You said that you do not want to look into somebody who has not asked for it. Your mother said that this is the first rule, and that most of the family needs twenty years to learn it.", "e"); } },
  ] } });
lines("mind:day", [
  ["dream", null, () => "You woke up from a dream that was not yours. It took you two days to find out which of your neighbors it belonged to."],
  ["quiet", null, () => "You have learned to stand in a full room and not listen. It is the first year in which the market did not give you a headache."],
  ["spouse", ({ c }) => c.spouse && c.spouse.alive !== false, ({ c }) => F(c.spouse.name) + " asked you never to look, and you never have. It is written down, and both of you have signed it."],
  ["child", ({ c }) => (c.kids || []).some((k) => !k.dead && k.age >= 3 && k.age < 8), () => "Your child has learned that it is no use to lie to you, and has begun to whistle while thinking of something forbidden."],
], ["You kept what you know to yourself this year."]);
