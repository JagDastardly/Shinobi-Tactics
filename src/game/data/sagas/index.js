/* The stories of the Hidden Techniques. Nobody gets a power like that by the way: something happens that makes them want it, something stands in their way, one day it works, and then comes a day on which everybody can see what it means.
   Every power has five causes, five conflicts, five victories, and five moments of power with three endings each. One of each is chosen for a life, and they fit in every combination, because
     - the people are the same all the way through: {T} who teaches it, {R} the rival, {L} whoever is closest to you, {D} somebody you have lost
     - a cause leaves a reason ({why}) and a promise ({vow}), and a conflict leaves a price ({cost}). What comes later speaks of them
   Written as text, a part in every line (data/sagas/*.js):
     cause|title|[picture] text|why|vow          cause?dead needs somebody you have lost, cause?fallen a clan that was destroyed
     conflict|title|[picture] text|price|first way:stat|second way:stat|if it works|if it does not
     victory|title|[picture] text
     power|title|[picture] before|[picture] the moment|ending|ending|ending     an ending is: button>text>what it is worth (WORTH)
     SAGAS[id] = { cause, conflict, victory, power }      sagaLine(code, o)   the picture for a part (docs/SCENES.md) */
import { BODY } from "./body.js";
import { EYES } from "./eyes.js";
import { SPIRIT } from "./spirit.js";
import { BLOOD } from "./blood.js";
import { HALVES } from "./halves.js";
import { toneOf } from "../../core/toneOf.js";

const pic = (t) => { const m = /^\[(\w+)\]\s*/.exec(t || ""); return m ? { pic: m[1], t: t.slice(m[0].length) } : { pic: "alone", t: t || "" }; };
function read(all) {
  const S = {}; let id = null;
  all.split("\n").forEach((l0) => { const l = l0.trim(); if (!l) return; if (l[0] === "#") { id = l.slice(1).trim(); S[id] = { cause: [], conflict: [], victory: [], power: [] }; return; }
    const p = l.split("|"), [k, need] = p[0].split("?"), x = { n: p[1], ...pic(p[2]) }; if (need) x.need = need;
    if (k === "cause") { x.why = p[3]; x.vow = p[4]; } if (k === "conflict") { x.cost = p[3]; x.a = [p[4], p[5]].map((q) => { const i = q.lastIndexOf(":"); return [q.slice(0, i), q.slice(i + 1)]; }); x.win = p[6]; x.lose = p[7]; }
    if (k === "power") { x.now = pic(p[3]); x.ends = p.slice(4).map((q) => { const [b, t, w] = q.split(">"); return { b, t, w }; }); } S[id][k].push(x); });
  return S;
}
export const SAGAS = read([BODY, EYES, SPIRIT, BLOOD, HALVES].join("\n"));
/* a later step of the same power goes on with the same story */
export const sagaOf = (id) => (id === "gates7" ? "gates" : id);
/* what an ending is worth, and what stands under the button. People see the kind of thing that will come of it, and no numbers */
export const WORTH = {
  mercy: "They live, and they will tell others about it.", fear: "People will be afraid of you.", save: "It keeps the people behind you safe.",
  fame: "Everybody will hear about this.", bond: "It brings you closer to the people who are with you.", cost: "You will be hurt, and you will be stronger afterward.",
};
/* the light around somebody who uses it */
export const GLOW = { gates: "#4fd07a", curse: "#9a4fd0", beast: "#ff6a3a", mangekyo: "#e0343c", rinnegan: "#a58af0", tenseigan: "#4fc8f0", sage: "#ff9a3a", six: "#ffe08a", blood: "#6fc8ff", dark: "#6a4ab8", dust: "#eaf4ff", blaze: "#7a3f9a", yin: "#5a6ad8", yang: "#ffc94a" };
const KG = { "Ice Release": "#a8e4ff", "Lava Release": "#ff6a2a", "Storm Release": "#6a9cff", "Boil Release": "#ffd0b0", "Scorch Release": "#ff8a2a", "Explosion Release": "#ffb03a", "Magnet Release": "#d8b45a", "Wood Release": "#6ac45a", "Crystal Release": "#f08ae0", "Steel Release": "#b8c4d4", "Swift Release": "#9af0d8", "Mud Release": "#b08a5a", Sharingan: "#e0343c", Byakugan: "#dfe6ff", Shikotsumyaku: "#f4ead8" };
export const glowOf = (id, kg) => (id === "blood" && KG[kg]) || GLOW[id] || "#ffb54a";

/* who can be seen: whoever the text speaks of, and you */
const IN = [["t", /\{T[.}]/], ["r", /\{R[.}]/], ["l", /\{L[.}]/], ["d", /\{D[.}]/]];
export const peopleIn = (t) => IN.filter(([, r]) => r.test(t)).sort((a, b) => t.search(a[1]) - t.search(b[1])).map(([k]) => k);
/* what the text says about them can be seen, and a rival is on their guard */
const CAST = ["t", "r", "l", "d"].map((k) => ({ k, re: new RegExp("\\{" + k.toUpperCase() + "(?:\\.[hH]e)?\\}") }));
const others = (t, from, step, mood, max) => { const T = toneOf(t, CAST); return peopleIn(t).slice(0, max || 2).map((k, i) => { const m = mood || T[k] || (k === "r" ? "guarded" : ""); return k + " " + (from + i * step) + " <" + (m ? " " + m : ""); }).join(","); };
const join = (...l) => l.filter(Boolean).join(",");
const LINES = {
  duel: (t) => ["land train", "day", "", join("me 320 guarded", others(t, 680, 130) || "man 690 < guarded"), ""], losing: (t) => ["land train", "evening", "", join("me 330 pain kneel", others(t, 660, 140) || "man 700 < cold"), ""],
  teach: (t) => ["land train", "day", "", join("me 330", others(t, 640, 130) || "man 660 <"), ""], train: (t) => ["land train", "dawn", "", join("me 400 resolved", others(t, 690, 120)), ""],
  bed: (t) => { const l = peopleIn(t.split(/(?<=[.!?”]) /).slice(0, 2).join(" ")), who = l[0]; return who && !/^You\b/.test(t) ? ["ward", "night", "", join(who + " bed pain", "me 624 by worried", l[1] ? l[1] + " 850 < worried" : ""), ""] : ["ward", "day", "", join("me bed tired", (peopleIn(t)[0] || "medic") + " 640 by worried"), ""]; },
  grave: (t) => ["land shrine", "evening", "stone 640 372 96", join("me 400 sad", others(t.replace(/\{D[^}]*\}/g, ""), 800, 90)), "flower 640 404 34"], home: (t) => ["home", "evening", "", join("me 340", others(t, 660, 130) || "mom 680 < thinking"), ""],
  office: (t) => ["office", "day", "", join("me 320 guarded", "man 660 <", others(t, 840, 0, "", 1)), ""], shop: (t) => ["shop", "day", "", join("me 330", "man 660 < content", others(t, 820, 0, "", 1)), ""],
  night: (t) => ["land village", "night", "", join("me 360 thinking", others(t, 650, 130)), ""], alone: (t) => ["home", "night", "", join("me 420 sad", others(t, 690, 120)), ""], worried: (t) => ["home", "night", "", join("me 340 worried", others(t, 660, 130, "worried") || "mom 670 < worried"), ""],
  cave: (t) => ["land pass", "night", "", join("me 340 guarded", others(t, 650, 130)), "fire 500 404 60"], river: (t) => ["land river", "day", "", join("me 340", others(t, 660, 130)), ""], rain: (t) => ["land village", "gray", "", join("me 320 sad", others(t, 660, 130)), "", "rain"],
  wild: (t) => ["land forest", "day", "", join("me 340", others(t, 660, 130)), ""], beasts: (t) => ["land forest", "evening", "", join("me 380 surprised", others(t, 690, 110)), ""], beast: (t) => ["land forest", "night", "", join("me 380 guarded", others(t, 690, 110)), ""],
  crowd: (t) => ["land market", "day", "", join("me 300 guarded", others(t, 480, 120, "", 1), "man 640 <", "woman 760 <", "man2 880 <"), ""], burning: (t) => ["land village", "night", "hut 760 400 220", join("me 300 worried", others(t, 520, 120, "worried")), "fire 740 404 120,fire 860 404 84"],
  messenger: (t) => ["land village", "day", "", join("me 340 worried", others(t, 660, 130) || "guard 660 < worried"), ""], cloaks: (t) => ["land wild", "night", "", join("me 300 guarded", others(t, 440, 100, "", 1), "man 660 < cold", "man2 790 < cold"), ""],
  child: (t) => ["land village", "day", "", join("me 360", "child 600 <", others(t, 780, 100, "", 1)), ""], cell: (t) => ["cell", "night", "", join("me 340 guarded", others(t, 660, 130) || "man 660 < cold"), ""],
  lair: (t) => ["hall", "night", "lamp 180 180 20,lamp 820 180 20", join("me 320 guarded", others(t, 660, 130) || "man 680 < cold"), ""],
  /* somebody else uses a power, or two of you run at each other */
  threat: (t) => ["land village", "night", "", "r 400 angry,me 760 < worried", "shot sign @ hold"], master: (t) => ["land wild", "night", "", "t 400 cold,me 760 < pain", "shot sign @ hold"], clash: (t) => ["land wild", "evening", "", "me 300 resolved,r 700 < resolved", "shot clash #9ad8ff"],
  field: (t) => ["land fields", "gray", "", join("me 360 worried", others(t, 620, 130, "pain sit") || "man 640 < pain sit", "man2 830 < down"), ""],
  army: (t) => ["land fields", "gray", "", join("me 480 resolved", others(t, 700, 100)), "shot stand"],
};
LINES.ward = LINES.bed; LINES.bed2 = LINES.bed;
/* o: { text, glow, when }   whoever lets it out does it in the same place as what came before (was: the picture of the first half) */
export function sagaLine(code, o) { const t = o.text || ""; if (code === "aura" || code === "aura2") { /* the strongest thing somebody can do: the picture of their clan or their power (ui/signature.js) */ const [st, time, back] = (LINES[o.was] || LINES.wild)(o.wasText || ""), out = /^land/.test(st), pal = peopleIn(t).find((k) => k !== "r"); return [out ? st : "land wild", time === "day" ? "evening" : time, out ? back : "", join("me 400 " + (o.mood || "resolved"), pal && pal + " 160 worried", /^(threat|losing|clash|duel|rain)$/.test(o.was) && /\{R[.}]/.test(t) ? "r 700 < angry" : ""), "shot sign " + (o.id || "@") + (o.way ? " " + o.way : ""), "", ""].join("|"); } const l = (LINES[code] || LINES.alone)(t); return [l[0], l[1], l[2], l[3], l[4], "", l[5] || ""].join("|"); }
export const codes = () => Object.keys(LINES).concat("aura", "aura2");
