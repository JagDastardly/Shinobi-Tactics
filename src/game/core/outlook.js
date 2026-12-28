/* What you stand for: five questions about how people should be treated and led, each from -100 to 100. The Inner Mind (core/mind.js) is who you are; this is what you decide for others,
   as a judge, a commander, a leader, or one voice in a council. The two are not separate. An outlook begins with who you are, and each decision about others changes you a little as well.
     stand(c, { mercy: -8, order: 4 }, why)   a decision has been made
     outlookOf(c)                             the five numbers now */
import { cl } from "./helpers.js";
import { leaning, moved } from "./mind.js";

export const OUTLOOK = [["mercy", "Mercy", "Severity"], ["order", "Order", "Freedom"], ["tradition", "Tradition", "Change"], ["open", "Openness", "Caution"], ["force", "Force", "Talks"]];
/* which leaning each of them comes from, and which way */
const ROOT = { mercy: ["kind", 1], order: ["wait", 1], tradition: ["wonder", -1], open: ["trust", 1], force: ["bold", 1] };
export function stand(c, by, why) {
  const p = c.phil || (c.phil = {});
  Object.entries(by || {}).forEach(([k, n]) => { if (!ROOT[k] || !n) return; p[k] = cl((p[k] || 0) + n, -100, 100); moved(c, ROOT[k][0], ROOT[k][1] * Math.sign(n) * Math.min(1.2, Math.abs(n) / 9), why); });
}
export function outlookOf(c) {
  const v = c.mind ? leaning(c) : {}, p = {};
  OUTLOOK.forEach(([k]) => { p[k] = (c.phil || {})[k] || 0; p[k] += (v[ROOT[k][0]] || 0) * ROOT[k][1] * 3; });
  return p;
}
