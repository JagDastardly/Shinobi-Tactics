/* The new front: whether it is on, and the way back through its pages. Kept outside React, because the window frame (ui/pieces.jsx) reads it too */
/* the styles of the front. Each has its own palette (core/theme.js) and its own layout (next/skins.jsx) */
/* side: whether the list of a category stays beside its pages, or makes room and comes back as a drop-down */
export const SKINS = [["roll", "By Day", "Rice paper and daylight.", "rice", "drop"], ["night", "By Night", "Dark paper and lamplight, for tired eyes.", "lamp", "drop"]];
/* the cloth of each village: the beam, and the edges of every page */
export const CLOTH = { konoha: "#2f5d4a", suna: "#8a5a34", kiri: "#3f5f74", kumo: "#4c4a72", iwa: "#7a3f30", ame: "#3a4a52", taki: "#2f6a62", kusa: "#5f6a34", oto: "#574468", uzu: "#8a3a2a", yuki: "#4a6a86", yu: "#8a4f5c" };
/* Ask: the question mark (next/help.jsx puts it here, because the window frame is loaded before everything that it needs) */
export const FRONT = { Ask: null, on: false, skin: "roll", trail: [], now: null, names: {}, at: {}, back: null, home: "", cat: null };
export const themeOf = (k) => (SKINS.find((s) => s[0] === k) || SKINS[0])[3];
export const setFront = (v, skin) => { FRONT.on = !!v; if (skin) { FRONT.skin = skin; if (typeof document !== "undefined" && document.body) { document.body.dataset.skin = skin; document.body.dataset.side = (SKINS.find((x) => x[0] === skin) || SKINS[0])[4]; } } if (typeof document !== "undefined" && document.body) document.body.classList.toggle("nx-on", !!v); };
/* a window opens another one: the first is remembered. Going back to it takes it off again */
export function follow(from, to) {
  const l = FRONT.trail; FRONT.now = to;
  if (!to) { FRONT.trail = []; return; }
  if (!from || String(from).split(":")[0] === String(to).split(":")[0]) return;
  if (l[l.length - 1] === to) l.pop(); else l.push(from);
}
/* what the pages are called here, for texts that name them */
const NAMES = [[/\b(on|at the bottom of) the Relationships tab/g, "$1 the page People"], [/\bunder Character, in Combat\b/g, "under You, in For the Fight"], [/\bunder Character, Combat\b/g, "under You, For the Fight"], [/, under More, has\b/g, ", in Find, has"], [/the Character page/g, "the page You"], [/\bOpen Relationships\b/g, "Open People"], [/\bOpen Explore\b/g, "Open Places"], [/under More\b/g, "in Find"], [/\bunder Character, /g, "under You, "], [/^Character( \u203a |$)/g, "You$1"], [/^Explore( \u203a |$)/g, "Places$1"], [/ \u203a Relationships\b/g, " \u203a People"], [/^Chronicle( \u203a |$)/g, "Story$1"], [/\bunder Places and Character\b/g, "under Places and You"]];
export const named = (t) => (FRONT.on && typeof t === "string" ? NAMES.reduce((s, [a, b]) => s.replace(a, b), t) : t);
/* windows that need the whole stage: they are pictures first */
export const WHOLE = { "YOUR TREES": "trees", "INNER MIND": "mind" };
