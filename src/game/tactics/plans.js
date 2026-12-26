/* What an enemy is trying to do (Update 21). The leader of the other side has a temperament, and the temperament leaves two plans to choose from. A plan is something you can notice, and
   every plan has an answer. It is only used by people of level 38 and more: somebody weaker fights without one.
     u.temper, u.plan     set by choosePlan when the fight begins
     u.read               you have understood it: after two of their turns, or at once if you know how to find out (systems of the trees)
     planTurn(b, u)       the beginning of their turn     planHit(b, a, d, r, m)   after they have hit somebody
   ai.js reads LEAN: how close they want to be, and what they like to do. */
import { VALUES } from "../data/customs.js";
import { TRAITS } from "../data/gifts.js";
import { caresOf } from "../core/ethos.js";
import { cl, pick, roll } from "../core/helpers.js";
import { alive, at, dist, free, near } from "./board.js";
import { float, strike, team } from "./battle.js";

export const PLANS = {
  ambusher: { n: "Ambusher", of: ["patient", "suspicious", "greedy"], d: "has hidden paper bombs on the field and waits for you to come.", beat: "Let them come to you, or attack from far away." },
  rusher: { n: "Rusher", of: ["reckless", "blunt", "stubborn"], d: "wants to stand next to you as soon as possible, and does not guard.", beat: "Hurt them on the way, and hold your ground." },
  protector: { n: "Protector", of: ["loyal", "gentle", "merciful"], d: "shields the others in every turn.", beat: "Separate them, or attack the leader first." },
  trickster: { n: "Trickster", of: ["charming", "curious", "suspicious"], d: "leaves a copy behind every five turns, and the next attack hits the copy.", beat: "Use a weak attack on the copy, and then a strong one." },
  outlaster: { n: "Outlaster", of: ["stubborn", "patient", "loyal"], d: "takes some of your chakra with every hit, and waits until you have none.", beat: "End the fight quickly." },
  finisher: { n: "Finisher", of: ["jealous", "blunt", "reckless"], d: "gathers strength for one turn, and the next attack is nearly twice as strong.", beat: "Push, stun or interrupt them while they gather strength." },
  thief: { n: "Thief", of: ["curious", "greedy", "jealous"], d: "uses the last technique that you have used.", beat: "Use techniques that would not hurt you much." },
};
const BY_STYLE = { brawler: "rusher", berserker: "rusher", duelist: "finisher", guardian: "protector", tactician: "ambusher", trickster: "trickster", caster: "outlaster", illusionist: "thief" };
/* like: how many tiles away they want to be. The rest multiplies what they like to do anyway */
export const LEAN = { ambusher: { like: 4, guard: 1.5, buff: 1.3 }, rusher: { like: 1, guard: 0.4, buff: 0.7 }, protector: { like: 2, guard: 1.3 }, trickster: { like: 2 }, outlaster: { like: 3, guard: 1.6 }, finisher: { like: 2 }, thief: { like: 3 } };
const NONE = ["bandit", "thug", "beast", "beastRaw", "classmate"];
export function choosePlan(b, boss, vid, named) {
  if (!boss || (boss.lvl || 0) < 38 || NONE.includes(boss.look) || b.rules || (b.ctx || {}).type === "proving") return; const others = team(b, "e").filter((q) => q !== boss).length;
  if (named) boss.plan = BY_STYLE[boss.style] || "finisher"; else { const kids = vid ? caresOf(null, vid).flatMap((v) => VALUES[v].kids) : [], all = Object.keys(PLANS).flatMap((k) => PLANS[k].of); boss.temper = kids.length && roll(60) ? pick(kids) : pick(all); const l = Object.keys(PLANS).filter((k) => PLANS[k].of.includes(boss.temper)); boss.plan = pick(l.length ? l : Object.keys(PLANS)); }
  if (boss.plan === "protector" && !others) boss.plan = "outlaster"; boss.hp = boss.max = Math.round(boss.max * 0.95);
  if (boss.plan === "ambusher") { const h = team(b, "p")[0], x = Math.round((h.x + boss.x) / 2), y = Math.round((h.y + boss.y) / 2); near(b, x, y, 3, (p, q) => free(b, p, q) && dist({ x: p, y: q }, h) > 2).sort(() => Math.random() - 0.5).slice(0, 2).forEach(([p, q]) => { const t = at(b, p, q); if (!t.trap) t.trap = { k: "bomb", by: boss.id, foe: true }; }); }
}
/* you notice it, and are told what to do about it */
export function readPlan(b, u) { if (!u.plan || u.read) return; u.read = true; const P = PLANS[u.plan], T = u.temper ? TRAITS[u.temper].n.toLowerCase() : null; b.log.push({ t: "You understand how " + u.name + " fights" + (T ? ", who is " + T : "") + ": " + u.name + " " + P.d + " " + P.beat, k: "e" }); float(b, u, P.n.toUpperCase(), "word"); }
export function planTurn(b, u) {
  if (!u.plan || !alive(u)) return; if (u.turns >= 3) readPlan(b, u); const say = (t, k) => b.log.push({ t, k: k || "b" });
  if (u.charge === 2) { u.charge = 1; } else if (u.plan === "finisher" && u.turns % 3 === 2 && !u.still) { u.charge = 2; u.guard = false; say(u.name + " is gathering strength. The next attack will be nearly twice as strong, unless somebody interrupts it."); float(b, u, "GATHERS STRENGTH", "word"); }
  if (u.plan === "trickster" && u.turns % 5 === 2 && !u.copy) { u.copy = { fx: null }; if (u.read) float(b, u, "A COPY", "word"); }
  if (u.plan === "protector") team(b, u.team).filter((q) => q !== u && dist(q, u) <= 3).forEach((q) => { q.shield = Math.max(q.shield || 0, Math.round(q.max * 0.07)); });
}
/* loses it when somebody interrupts them */
export function shaken(b, d) { if (!d.charge) return; d.charge = 0; float(b, d, "INTERRUPTED", "word"); b.log.push({ t: d.name + " loses the strength that had been gathered.", k: "g" }); }
export const planMult = (a) => (a.charge === 1 ? 1.75 : 1);
export function planHit(b, a, d, m) {
  if (a.charge === 1) a.charge = 0; if (!a.plan || !alive(a) || m.answer || a.team !== "e") return;
  if (a.plan === "outlaster" && d.team === "p" && d.ck > 0) { const n = Math.min(d.ck, 6 + Math.round((a.lvl || 40) / 12)); d.ck -= n; float(b, d, "−" + n + " CHAKRA", "word"); }
  if (a.plan === "thief" && d.team === "p" && b.lastMine && alive(d) && a.stole !== a.turns && roll(26)) { a.stole = a.turns; const c = b.lastMine; b.log.push({ t: a.name + " uses " + c.name + ", which you have just used.", k: "b" }); strike(b, a, d, { ...c, cost: 0, pow: Math.min(34, Math.round(c.pow * 0.5)), answer: true }, {}); }
}
void cl;
