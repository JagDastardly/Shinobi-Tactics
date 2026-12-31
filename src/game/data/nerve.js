/* What fear does to a face, and to whose. Only data and a little arithmetic. Everybody in a large scene has a heart (heartOf in systems/feelings.js): { temper, hard, cruel, fear }.
     fear       0 to 1. It is worked out in systems/nerve.js, from how strong they are next to the other one, from what their life has made of them, from their temper and their age
     noticed(h, tie)   there is somebody behind them   { k: calm, ready, tense or afraid, first: their face before it, then: afterward, arms, shake: 0 to 1 }
     facing(h)         somebody shows them what they can do
     struck(h)         the blow comes, and it is too late to do anything about it
     tuned(face, h)    any other face, for somebody who runs or fights: less fear in it, or more
   Somebody without a fear of their own is nobody that this life knows. They take it hard.
   The rule: a person who is strong enough, or who has seen enough, never gets round eyes. An old wound between two people shows more than the danger does */
import { DREAD, SHOCK, kindOf } from "./runFaces.js";

const cl = (v) => Math.max(0, Math.min(1, v));
/* what a temper adds to it, or takes away */
export const TEMPER_FEAR = { reckless: -0.14, stubborn: -0.1, patient: -0.08, blunt: -0.06, charming: -0.04, merciful: 0.04, greedy: 0.06, gentle: 0.1 };
/* gap: their strength minus the strength of the other one. o: { age, wins: how often they have been through this, hurt } */
export const fearAt = (h, gap, o) => { const q = o || {}, a = q.age === undefined ? 30 : q.age; return cl(0.5 - gap * 0.022 - (h.hard || 0) * 0.6 + (a < 16 ? 0.25 : a < 20 ? 0.08 : 0) + (TEMPER_FEAR[h.temper] || 0) - Math.min(0.16, (q.wins || 0) * 0.04) + (q.hurt ? 0.12 : 0)); };
const of = (h) => (h && h.fear !== undefined ? h.fear : 0.85);
export const nerveOf = (f) => (f < 0.22 ? "calm" : f < 0.46 ? "ready" : f < 0.74 ? "tense" : "afraid");

/* by temper: cool, fire, sly, warm and cruel (kindOf in data/runFaces.js) */
export const NERVE_FACES = {
  calm: { cool: { mouth: "flat", brow: 0.008, lid: 0.42 }, fire: { mouth: "firm", brow: 0.026, knit: 0.3, lid: 0.34 }, sly: { mouth: "wry", brow: 0.004, lid: 0.38 }, warm: { mouth: "flat", brow: 0.012, lid: 0.34 }, cruel: { mouth: "wry", brow: 0.024, lid: 0.38 } },
  ready: { cool: { mouth: "flat", brow: 0.022, knit: 0.4, lid: 0.28 }, fire: { mouth: "grit", brow: 0.046, knit: 1, lid: 0.18 }, sly: { mouth: "firm", brow: 0.02, knit: 0.3, lid: 0.24 }, warm: { mouth: "firm", brow: 0.034, knit: 0.6, lid: 0.18 }, cruel: { mouth: "firm", brow: 0.038, knit: 0.5, lid: 0.24 } },
  tense: { cool: { mouth: "pressed", brow: 0.02, knit: 0.8, lid: 0.12 }, fire: { mouth: "grit", brow: 0.032, knit: 1, lid: 0.06 }, sly: { mouth: "pressed", brow: 0.012, knit: 0.8 }, warm: { mouth: "pressed", brow: 0.014, knit: 1 }, cruel: { mouth: "pressed", brow: 0.03, knit: 0.9, lid: 0.1 } },
  afraid: { cool: { mouth: "pressed", brow: 0.004, knit: 1, wide: 0.24 }, fire: { mouth: "grit", brow: 0.012, knit: 1, wide: 0.28 }, sly: { mouth: "pressed", brow: -0.01, knit: 1, wide: 0.3 }, warm: { mouth: "pressed", brow: -0.022, knit: 1, wide: 0.32 }, cruel: { mouth: "grit", brow: 0.008, knit: 1, wide: 0.28 } },
};
const ARMS = { calm: "hang", ready: "fists", tense: "brace", afraid: "brace" }, SHAKE = { calm: 0, ready: 0.1, tense: 0.4, afraid: 1 };
/* tie: enemy, dear or stained, when there is something between them. stained: they have done what the others are here for, and it weighs on them */
export function noticed(h, tie) {
  const k = nerveOf(of(h)), kind = kindOf(h || {}), soft = ((h || {}).hard || 0) < 0.42; let then = NERVE_FACES[k][kind];
  if (k !== "afraid") {
    if (tie === "enemy") then = { mouth: kind === "cool" || k === "calm" ? "firm" : "grit", brow: 0.048, knit: 1, lid: k === "calm" ? 0.3 : 0.18 };
    else if (tie === "dear") then = soft ? { mouth: "pressed", brow: -0.024, knit: 0.5, lid: 0.3 } : { mouth: "flat", brow: -0.006, lid: 0.42 };
    else if (tie === "stained" && soft) then = { mouth: "flat", brow: -0.014, knit: 0.3, lid: 0.4, gy: 0.4 };
  }
  return { k, first: { mouth: k === "calm" || kind === "cool" ? "flat" : "firm", brow: k === "calm" ? 0.004 : 0.012, lid: k === "calm" ? 0.42 : 0.24, gx: -0.25 }, then: { ...then, gx: 0.9 }, arms: ARMS[k], shake: SHAKE[k] };
}
/* somebody lets them see what they can do, and it is close */
export function facing(h) { const f = of(h), k = nerveOf(f), kind = kindOf(h || {}); return k === "afraid" ? DREAD : k === "tense" ? { mouth: "grit", brow: 0.014, knit: 1, wide: 0.24 } : k === "ready" ? { mouth: "grit", brow: 0.042, knit: 1, lid: 0.1 } : { mouth: kind === "cruel" || kind === "sly" ? "wry" : "firm", brow: 0.026, knit: 0.4, lid: 0.26 }; }
/* nobody is glad about it, but who is hard keeps their eyes on it */
export function struck(h) { const f = of(h); return f >= 0.62 ? SHOCK : f >= 0.34 ? { mouth: "grit", brow: 0.016, knit: 1, wide: 0.42 } : { mouth: "grit", brow: 0.036, knit: 1, lid: 0.06 }; }
/* the face of somebody who runs away, or fights: calm people let their lids down, and fear pulls the brows together */
export function tuned(face, h) { if (!h || h.fear === undefined) return face; const k = nerveOf(h.fear); return k === "calm" ? { ...face, brow: Math.max(0.006, face.brow || 0), lid: Math.max(0.3, face.lid || 0), knit: Math.min(0.5, face.knit || 0), ...(face.mouth === "pressed" || face.mouth === "tremble" ? { mouth: "flat" } : {}) } : k === "afraid" ? { ...face, brow: Math.min(0.004, face.brow || 0), knit: 1, lid: 0, wide: 0.22, ...(["smirk", "wry", "flat"].includes(face.mouth) ? { mouth: "pressed" } : {}) } : face; }
