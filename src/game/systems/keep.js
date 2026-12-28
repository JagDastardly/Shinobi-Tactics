/* What a clan keeps: one thing, passed on, that no other clan has. Every kind has the same parts, so somebody who knows one can
   read the next. The kinds are in systems/keeps/, one file each:
     keeper("dog", {
       n, one        its name, and one sentence that is enough to use it. one may be a function of the life
       from          the age at which it begins. scene: the coming-of-age scene that begins it, if there is one
       make(c)       the state it starts with, which lives in c.keep beside k, y and used
       late(c, L)    how somebody gets it who is already older (an old save), and says why
       level(c)      0 to 5, how far they have got. Missions for this clan use it
       show(c)       [[label, value, tone]] what there is to see on the clan page
       acts(c)       what can be done about it now: [{ id, n, d, cost: own | people | duty, pay, main, no, pick: [{ k, n, d }], go }]
                     main: true uses up the one decision a year
       moves(c, bt)  what it adds to a fight        used(c, L, bt)  what a fight took out of it
       year(c, L)    what happens to it by itself   heir(old, nc)   what the next one gets
       need          what it needs from you, said on the clan page when nothing has been decided this year
     })
   Which clan keeps what: CLAN_KEEP. A clan of your own chooses (c.myClan.keep). */
import { P, cl, money } from "../core/helpers.js";
import { hasTime, spendTime } from "../core/time.js";
import { MOVES } from "../data/jutsu.js";
import { SKILL_TEXT } from "../data/skillText.js";
import { WHO } from "../data/who.js";
import { ULT_RULES } from "../battle/forms.js";
import { note } from "../core/facts.js";
import { early } from "../core/oldwords.js"; /* a clan of the time before the villages has no village police */
import { ask, onHeir, onYear, provide } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

export const KEEPS = {};
export const keeper = (k, d) => { KEEPS[k] = { k, ...d }; };
export const CLAN_KEEP = {
  Inuzuka: "dog", Hyuga: "house", Uchiha: "trust", Senju: "taken", Uzumaki: "seals", Nara: "plan", Akimichi: "reserves", Yamanaka: "secrets",
  Aburame: "animal", Kamizuru: "animal", Sarutobi: "animal", Hatake: "animal", Hoshigaki: "animal",
  Kazekari: "book", Suisho: "book", Tsuchigumo: "book", Kurogane: "book", Gansaku: "book",
  Sabaku: "duty", Terumi: "duty", Yotsuki: "duty", Kanagi: "duty", Kazama: "duty",
  Doroki: "table", Hozuki: "table", Yuki: "table", Kaguya: "table", Akabane: "table",
};
export const SIMPLE = ["animal", "book", "duty", "table"];
export const kindFor = (c) => (c.myClan ? c.myClan.keep || null : CLAN_KEEP[c.clan] || null);
export const keepIs = (c, k) => !!c.keep && c.keep.k === k;
export const defOf = (c) => (c.keep && KEEPS[c.keep.k]) || null;
export const oneOf = (c, k) => { const D = KEEPS[k || (c.keep || {}).k]; return D ? early(c, typeof D.one === "function" ? D.one(c) : D.one) : ""; };
export const nameOf = (c, k) => { const D = KEEPS[k || (c.keep || {}).k]; return D ? early(c, typeof D.n === "function" ? D.n(c) : D.n) : ""; };
export const levelOf = (c) => { const D = defOf(c); return D && D.level ? cl(Math.round(D.level(c)), 0, 5) : 0; };

/* it starts, by the scene that belongs to it or by itself */
export function begin(c, L, more, say) {
  const k = kindFor(c), D = KEEPS[k]; if (!D || c.keep) return false;
  c.keep = { k, y: c.year, used: null, ...D.make(c), ...(more || {}) }; ask("keepOpened", c); c.keep.lv = levelOf(c); if (say) P(L, say, "e"); note(c, "keep", { what: k }); return true;
}
/* scenes that belong to what one kind of clan keeps. Nobody else is ever shown them, also not after a change of clan */
export const clanScenes = (k, defs) => { Object.values(defs).forEach((d) => { d.ok = (c) => [].concat(k).includes(kindFor(c)); d.keep = [].concat(k)[0]; }); scenes(defs); };
/* two years after it should have begun, nobody waits for a scene any more */
function start(c, L) {
  const k = kindFor(c), D = KEEPS[k]; if (!D || c.keep || c.alive === false || c.watching || c.age < D.from) return;
  if (D.scene && c.age <= D.from + 2 && !(c.keepAsked || []).includes(k)) { if ((c.scenes || []).some((s) => s.k === D.scene)) return; if (queueScene(c, D.scene, {})) { c.keepAsked = (c.keepAsked || []).concat(k); return; } if (c.age < D.from + 2) return; }
  if ((c.scenes || []).some((s) => s.k === D.scene)) return;
  begin(c, L); if (D.late) D.late(c, L);
}
/* an old save gets it when it is opened, with a reason */
export function settleKeep(c, L) { const k = kindFor(c), D = KEEPS[k]; if (D && !c.keep && c.alive !== false && c.age > D.from + 2) { begin(c, L || []); if (D.late) D.late(c, L || []); } if (c.keep && c.keep.k !== k && !KEEPS[c.keep.k]) c.keep = null; }

provide("keepOld", settleKeep);

/* ---------- what can be done this year ---------- */
export function acts(c) {
  const D = defOf(c); if (!D) return [];
  return D.acts(c).filter(Boolean).map((a) => { const no = a.no || (a.main && c.keep.used === c.year ? "You have already decided this for this year" : a.pay && c.ryo < a.pay ? "You need " + money(a.pay) : a.cost && !hasTime(c, a.cost) ? { own: "No Training actions left", people: "No time for people left", duty: "No Duty actions left" }[a.cost] : null); return { ...a, no }; });
}
export function doAct(c, L, id, x, list) {
  const a = (list || acts(c)).find((q) => q.id === id); if (!a || a.no) return false; if (a.pick) { const l = Array.isArray(x) ? x : [x]; if (!l.length || !l.every((q) => a.pick.some((p) => p.k === q && !p.no))) return false; }
  if (a.cost && !(c.cheats && c.cheats.infActions)) spendTime(c, a.cost); if (a.pay) c.ryo -= a.pay; if (a.main && c.keep) c.keep.used = c.year; a.go(c, L, x); if (c.keep) c.keep.lv = levelOf(c); return true;
}

/* ---------- in a fight ---------- */
/* a move that belongs to what a clan keeps: it is never learned, taught or copied, and it takes your turn like any other */
export function keepMove(name, m, text, rule) { MOVES[name] = { name, tier: 3, seals: 0, cost: 0, pow: 0, nature: null, eff: null, ...m, keeps: true }; SKILL_TEXT[name] = text; WHO[name] = { only: true, kg: "what the clan keeps" }; if (rule) ULT_RULES[name] = rule; }
export const movesNow = (c, bt) => { const D = defOf(c); return D && D.moves && c.age >= 8 ? D.moves(c, bt).filter(Boolean).map((x) => ({ ...MOVES[x.name], ...x })) : []; };
provide("keepMoves", (c, bt) => movesNow(c, bt));
provide("keepUsed", (c, L, used, bt) => { const D = defOf(c); if (D && D.used) D.used(c, L, used || {}, bt); });

/* ---------- the year ---------- */
onYear("what the clan keeps", (c, L) => { if (c.watching || c.alive === false) return; if (!c.keep) { start(c, L); return; } if (c.myClan && c.keep.k !== kindFor(c)) { c.keep = null; begin(c, L); return; } const D = defOf(c); if (D && D.year) D.year(c, L); if (c.keep) c.keep.lv = levelOf(c); });
onHeir("what the clan keeps", (old, nc) => {
  const D = defOf(old); nc.keep = null; if (nc.myClan && old.myClan && old.myClan.keep) nc.myClan.keep = old.myClan.keep; if (kindFor(nc) !== (old.keep || {}).k || !D) return;
  nc.keep = { k: D.k, y: nc.year, used: null, ...D.make(nc), ...(D.heir ? D.heir(old, nc) : {}) }; nc.keep.lv = levelOf(nc);
});
