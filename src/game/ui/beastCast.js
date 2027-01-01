/* What a film about a tailed beast needs: the country, and whoever is in it.
     beastCast(c, X)     X: { step, id, home, who: "me" or a name, g, age, kid, vid } for ui/beastShots.js, or { form, id, who } for ui/cloakShots.js
     beastPic(c, s, step, more)   the last picture of such a film, for a scene (systems/scenes.js, shot) */
import { likeOf } from "../core/where.js";
import { mostTails } from "../combat/cloak.js";
import { provide } from "../systems/registry.js";
import { personOf } from "../systems/scenes.js";
import { faceFor, lookOfLife } from "./figures.js";

export function beastCast(c, X) {
  const v = X.vid || c.village, p = X.who && X.who !== "me" ? personOf(c, X.who) || { name: X.who, gender: X.g, age: X.age === undefined ? 24 : X.age, vid: v } : null, L = X.who === "me" || !p ? lookOfLife(c) : faceFor(c, X.age !== undefined ? { ...p, age: X.age } : p);
  if (X.form) return { cut: "cloak", form: X.form, id: X.id, n: X.form === "v1" ? mostTails(X.id) : X.id, long: 1, like: likeOf(c, v), who: [{ L }] };
  return { cut: "beast", step: X.step, id: X.id, home: X.home ? 1 : 0, like: likeOf(c, v), kid: X.kid || L.kid ? 1 : 0, alone: X.alone ? 1 : 0, who: [{ L }] };
}
export const beastPic = (c, s, step, more) => { try { return { ...beastCast(c, { step, id: s.id, who: "me", ...(more || {}) }), page: 1 }; } catch (e) { return null; } };
provide("beastPic", beastPic);
