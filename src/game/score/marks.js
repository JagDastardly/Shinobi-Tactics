/* When something happens in a large moment, in seconds from its first picture. The music is written toward these times.
     marksOf(o)   o: what ui/shots.js or ui/chase.js is asked to draw. { kind, ...times }, or null for a moment without music
   strike   enter: somebody arrives. look: the strip with their eyes. build: it grows. hush: everything stops. pick: it breaks loose. hit: the strike. down: the first beat afterward. end: what is left. stop */
import { LEAP } from "../ui/leap.js";
import { HIT } from "../ui/blows.js";
import { huntPlan } from "../ui/hunterShots.js";
import { planOf } from "../ui/signature.js";
import { MOVE_T } from "../ui/moves.js";
import { EYE_T } from "../ui/eyeShots.js";
import { planEye } from "../ui/awaken.js";
import { BOND_T } from "../ui/bondShots.js";

const strike = (m) => ({ kind: "strike", enter: 0, look: null, build: 0, ...m });
const BY_CUT = {
  sign: (o) => { const P = planOf(o), m = strike({ look: P.look, build: P.build, hush: P.build + 1.43, pick: P.build + 1.76, hit: P.hit, down: P.after, end: P.end, stop: P.stop }), from = o.mode === "after" || o.mode === "mercy" ? P.hit - 0.42 : 0; if (o.mode === "hold") return { ...m, kind: "held", down: P.build + 1.6, stop: P.build + 10 }; if (!from) return m; const n = { kind: "strike", soft: o.mode === "mercy" }; ["build", "hush", "pick", "hit", "down", "end", "stop"].forEach((k) => { n[k] = m[k] - from; }); return { ...n, enter: null, look: null, build: 0, hush: 0.02 }; },
  move: (o) => { const T = MOVE_T[o.move] || planOf({ ...o, short: 0 }).look; /* somebody has you across from them: the last picture shows the two of you */ const D = o.duel ? T + 0.5 : T; return { kind: "arrive", land: T * 0.55, down: D, stop: D + 3 }; },
  eye: (o) => ({ kind: "eye", pre: planEye(o).pre, way: planEye(o).way, sad: ["loss", "kill", "feared"].includes(o.why), beats: [EYE_T.change - 0.95, EYE_T.change - 0.45], open: EYE_T.change, both: EYE_T.both, down: EYE_T.world, stop: EYE_T.end, calm: o.why === "mastery" }),
  bond: (o) => ({ then: { kind: "memory", tear: BOND_T.tear, eyes: BOND_T.eyes, back: BOND_T.back, stop: BOND_T.back + 3 }, hand: { kind: "hand", reach: 1.9, meet: 3, taken: !!o.taken, stop: 6 }, road: { kind: "home", stop: 9 }, last: { kind: "farewell", stop: 9 } }[o.beat || "then"]),
  burst: () => strike({ hush: 1.2, pick: 1.25, hit: 1.4, down: 1.5, end: 5, stop: 6.5 }),
  /* it hurries along with them, and after the last blow it is quiet */ blows: (o) => ({ kind: "chase", dear: isDear(o), leap: HIT, stop: HIT + 6 }),
  hunters: (o) => { const P = huntPlan(o.way, o.take, o.opener); return { kind: "arrive", land: P.land, down: P.down, stop: P.end + 2, from: P.from, hit: P.hit, dream: P.dream }; },
  /* somebody meets Falkor */ luck: (o) => ({ kind: "luck", stop: (o.plan || []).reduce((a, q) => a + q.d, 0) }),
  /* a new game begins */ village: (o) => ({ kind: "opening", stop: (o.plan || []).reduce((a, q) => a + q.d, 0) }),
  after: () => strike({ hush: 1.25, pick: 1.5, hit: 1.62, down: 1.92, end: 3.9, stop: 5.5 }),
  smoke: () => strike({ hush: 2.7, pick: 3.05, hit: 3.35, down: 3.5, end: 5.6, stop: 7 }),
  look: () => strike({ hush: 1.9, pick: 2.1, hit: 2.35, down: 2.45, end: 5, stop: 6.5 }),
  roof: () => ({ kind: "arrive", land: 2.4, down: 4.6, stop: 7 }),
  walk: () => ({ kind: "arrive", land: 1.2, down: 3, stop: 7, fire: 1 }),
  stand: () => ({ kind: "arrive", land: 1.3, down: 2.6, stop: 7, fire: 1 }),
  split: (o) => ({ kind: "chase", dear: isDear(o), leap: LEAP.at, stop: 16 }), ground: (o) => ({ kind: "chase", dear: isDear(o), leap: LEAP.at, stop: 16 }), grass: (o) => ({ kind: "chase", dear: isDear(o), leap: LEAP.at, stop: 16 }),
};
const isDear = (o) => !!o.dear;
export const marksOf = (o) => (o && BY_CUT[o.cut] ? BY_CUT[o.cut](o) : null);
