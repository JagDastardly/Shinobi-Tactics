/* What a drawing of somebody needs to know about them (lookUp in ui/figures.js). Somebody who takes the shape of another person keeps this of them, and is drawn from it */
const DRAWN = ["id", "shape", "name", "look", "form", "team", "kind", "boss", "lvl", "lookData", "lookAwake", "awake", "young", "band", "cut", "garb"];
export function likeness(d) { const o = {}; DRAWN.forEach((k) => { if (d[k] !== undefined) o[k] = d[k]; }); o.form = null; if (!o.look && d.key) { o.look = d.key; o.team = o.team || "e"; } return o; }
