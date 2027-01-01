/* Which recording belongs to a moment, and when it begins. One piece for action, one for grief, and one for eyes that open, each cut to the seconds of the scenes (tools/score/cues.js).
     scoreOf(o)   a list of { k, at, from, till, loop, v, fade }   k: a clip. at: the second of the scene in which it is at its beginning (it can lie before the scene; then it comes in later).
                  till: when it goes, and fade: how slowly. loop: it begins again after so many seconds. v: how loud */
import { marksOf } from "./marks.js";

/* where something happens in a clip: LEAD ends when the power begins to grow, and DOWN is the first beat of the band */
export const LEAD = { lead: 6.3158, leadSad: 6.3158 }, DOWN = 2.3, LOOP = { chase: 12.6316, dear: 15.6522, lead: 6.3158 };
const num = (t) => { let h = 7; for (const c of String(t || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/* everybody has one of the three tunes, and always the same one */
export const tuneOf = (o) => num((o.who1 || "") + "|" + (o.sign || o.why || "")) % 3;
const SAD = (o) => o.feel === "grief" || o.mode === "mercy" || !!o.dear;
const before = (o, t) => (t > 0.25 ? [{ k: SAD(o) ? "leadSad" : "lead", at: t - LEAD.lead, till: t + 0.02, fade: 0.05 }] : []);
/* how it goes on when the eye is there. A new way in ui/awaken.js needs a line here and a beginning in tools/score/cues.js */
const GOES = { hollow: "mourn", shatter: "mourn", mirror: "mourn", burned: "wrath", night: "wrath", weight: "wrath", point: "peril", deep: "peril", between: "peril", reach: "peril", still: "still", struck: "wrath", breath: "mourn", refuse: "wrath", spared: "wrath", mercy: "mourn" };
const EYE = (o, M) => GOES[M.way] || (M.calm ? "still" : M.sad ? "mourn" : "peril");
const BY = {
  strike: (o, M) => { const at = M.down - DOWN; return [...before(o, at), { k: SAD(o) ? "strikeSad" : "strike" + tuneOf(o), at, till: M.stop + 1.6, fade: 1.4 }]; },
  held: (o, M) => [...before(o, M.build), { k: SAD(o) ? "strikeSad" : "strike" + tuneOf(o), at: M.build, till: M.build + 2.0, fade: 0.5 }, { k: SAD(o) ? "dear" : "lead", at: M.build + 2.4, loop: SAD(o) ? LOOP.dear : LOOP.lead, v: 0.45, till: M.stop }],
  /* the drums need six seconds before the last picture. What comes earlier belongs to the omen */ arrive: (o, M) => { /* somebody opens the fight (ui/opener.js): the band starts with the hit. In a genjutsu there is no band before it breaks, only voices and a slow heart */ if (M.hit) { const at = M.hit - DOWN, to = M.dream ? M.from : at, free = to - LEAD.lead, band = { k: "strike" + tuneOf(o), at, till: M.stop + 1.6, fade: 1.4 }; return [...(free > 0.5 ? [{ k: "omen", at: 0, till: free + 0.3, fade: 0.45 }] : []), ...before(o, to), ...(M.dream ? [{ k: "pre_deep", at: M.hit - 4.2, till: M.hit, fade: 0.1 }, { ...band, from: M.hit - 0.3 }] : [band])]; } const free = M.down - LEAD.lead; return [...(free > 0.8 ? [{ k: "omen", at: 0, till: free + 0.3, fade: 0.45 }] : []), ...before(o, M.down), { k: "stab", at: M.down }]; },
  /* one piece from the first memory to the last picture. Every way to awaken has a beginning of its own, and what it holds rings on into the piece that starts with the eye */
  eye: (o, M) => [...(M.way && M.pre > 0 ? [{ k: "pre_" + M.way, at: 0 }] : []), { k: "eye_" + EYE(o, M), at: M.pre }],
  /* the evening on which somebody meets Falkor (ui/luckFilm.js): the quiet beginning of the same piece */ luck: (o, M) => [{ k: "village", at: 0, till: M.stop, v: 0.75, fade: 2.6 }],
  opening: (o, M) => [{ k: "village", at: -(M.from || 0), till: M.stop, fade: 0.8 }],
  /* something breaks out of somebody. If they have thought of somebody else before it, it begins softly */ outbreak: (o, M) => { const at = M.down - DOWN; return [...before({ dear: M.sad }, at), { k: "strike" + tuneOf(o), at, till: M.stop, fade: 1.2 }]; }, passing: () => [{ k: "grief", at: 0 }],
  /* tailed beasts: a seal shuts, it waits, it falls */ shut: (o, M) => [...before(o, M.down), { k: "grief", at: M.down }], waits: () => [{ k: "pre_deep", at: 0 }, { k: "omen", at: 3.6 }], fallen: (o, M) => [{ k: "stab", at: M.hit }, { k: "omen", at: M.hit + 1.1 }],
  memory: () => [{ k: "grief", at: 0 }], hand: () => [{ k: "farewell", at: 0 }], home: () => [{ k: "farewell", at: 0 }], farewell: () => [{ k: "farewell", at: 0 }],
  /* it ends with the leap: one blow, and then it is quiet while somebody decides. For somebody dear the piece is played to its end */ chase: (o, M) => (M.dear ? [{ k: "dear", at: 0 }] : [{ k: "chase", at: 0, till: M.leap + 0.02, fade: 0.12 }, { k: "stab", at: M.leap + 0.05 }]),
};
export function scoreOf(o) { const M = marksOf(o); return M && BY[M.kind] ? BY[M.kind](o, M) : null; }
