/* What the people of a life feel, and how much of it they let others see. Nothing is rolled here and nothing is kept: it all follows from what has happened. data/moods.js has the faces.
     heartOf(c, p, near)       how somebody is made, for data/moods.js. p: null for yourself. near: how much this moment is about somebody they love
     moodNow(c, p)             what a portrait shows today
     faceNow(c, p)             the face for it, the same all year
     feelingIn(c, s, p, id, q, text)   what somebody feels in one scene (data/decisionPics.js names the scenes). text: what is being told
     poseFor(heart, mood, r)   what the body does with it: { arms, tip, shake }
   Whoever hides a feeling hides it with the body as well, and the hands give them away */
import { MOODS, breaks, maskOf, readFace, restMouth } from "../data/moods.js";
import { CANON_TEMPER } from "../data/nindo.js";
import { TEMPERS } from "../data/gifts.js";
import { onYear, provide } from "./registry.js";

const hash = (t) => [...String(t)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7), cl = (v) => Math.max(0, Math.min(1, v));
/* people of the histories are written down, because everybody knows how they carry it: [mask, how hard their life has made them] */
export const CARRY = {
  naruto: ["smile", 0.1], narutoK: ["smile", 0.35], sasuke: ["anger", 0.6], sasukeAdult: ["cold", 0.7], sakura: ["anger", 0.15], sakuraAdult: ["duty", 0.3], hinata: ["open", 0], neji: ["cold", 0.45], shikamaru: ["duty", 0.3], shikamaruAdult: ["duty", 0.45], ino: ["smile", 0.1], choji: ["open", 0], kiba: ["anger", 0.1], shino: ["cold", 0.4], lee: ["open", 0], tenten: ["open", 0.1], guy: ["open", 0.2],
  kakashi: ["duty", 0.6], kakashiYoung: ["cold", 0.6], kakashiK: ["duty", 0.55], iruka: ["open", 0.2], asuma: ["smile", 0.35], kurenai: ["duty", 0.35], yamato: ["duty", 0.5], sai: ["smile", 0.8], jiraiya: ["smile", 0.5], tsunade: ["anger", 0.55], tsunadeK: ["anger", 0.5], orochimaru: ["smile", 0.9], hiruzen: ["duty", 0.5], minato: ["duty", 0.3], minatoK: ["duty", 0.3], kushina: ["anger", 0.15], danzo: ["cold", 0.98], shisui: ["smile", 0.3],
  itachi: ["cold", 0.85], kisame: ["smile", 0.8], pain: ["cold", 0.95], nagato: ["cold", 0.8], konan: ["cold", 0.75], obito: ["cold", 0.85], deidara: ["anger", 0.4], sasori: ["cold", 0.98], hidan: ["smile", 0.7], kakuzu: ["anger", 0.8], zabuza: ["cold", 0.75], haku: ["open", 0.35], gaara: ["cold", 0.7], gaaraK: ["duty", 0.5], temari: ["anger", 0.3], kankuro: ["smile", 0.25],
  hashirama: ["open", 0.25], tobirama: ["cold", 0.7], madara: ["cold", 0.9], izuna: ["anger", 0.5],
};
const base = (id) => String(id || "").replace(/(Adult|Young|K|Y)$/, "");
const carried = (id) => CARRY[id] || CARRY[base(id)] || null, tone = (l) => ((l || []).find((t) => TEMPERS.includes(t.id || t)) || {}), idOf = (t) => (typeof t === "string" ? t : t.id);
const has = (c, id) => (c.traits || []).some((t) => idOf(t) === id);
const family = (c, p) => !!p && (p === c.spouse || p === c.sibling || Object.values(c.parents || {}).includes(p) || (c.kids || []).includes(p) || (c.sibs || []).includes(p));
export const nearTo = (c, p) => (!p ? 0.3 : family(c, p) ? 1 : cl(((p.rel !== undefined ? p.rel : p.bond) || 0) / 96));
/* what a life does to a face: the dead, the killing, the years in a mask. It goes a long way, and never the whole way */
const hardOf = (c) => cl(Math.min(0.32, (c.lostSomeone || 0) * 0.07) + Math.min(0.2, (c.kills || 0) * 0.006) + (c.anbu ? 0.14 : 0) + (c.rogue ? 0.08 : 0) + (has(c, "cold") ? 0.3 : 0) + (has(c, "haunted") ? 0.14 : 0) + (has(c, "blood") ? 0.1 : 0) + ((c.warsIn || 0) ? 0.08 : 0));
export function heartOf(c, p, near) {
  if (!p) { const t = tone(c.traits), k = c.canonId && carried(c.canonId); return { temper: idOf(t) || c.temper || "loyal", hard: k ? Math.max(k[1], hardOf(c)) : hardOf(c), mask: (k && k[0]) || (has(c, "cold") ? "cold" : has(c, "temper") ? "anger" : has(c, "proud") ? "anger" : undefined), close: 1, near, own: ((c.look || {}).mouth) || "flat", you: 1, n: hash(c.name) }; }
  const k = p.id && carried(p.id), age = typeof p.age === "number" ? p.age : typeof p.b === "number" ? c.year - p.b : 30, t = p.temper || (p.mind || {}).temper || (p.id && (CANON_TEMPER[p.id] || CANON_TEMPER[base(p.id)])) || TEMPERS[hash(p.name) % TEMPERS.length], n = hash(p.name);
  const hard = k ? k[1] : cl((age > 24 ? Math.min(0.3, (age - 24) * 0.011) : 0) + ((p.rank || 0) >= 4 ? 0.12 : 0) + (p.shaken ? 0.12 : 0) + (p.rogue || p.st === "rog" ? 0.18 : 0) + (n % 7 === 0 && age > 20 ? 0.25 : 0));
  return { temper: t, hard: age < 12 ? 0 : hard, mask: k ? k[0] : age < 10 ? "open" : undefined, close: cl((p.rel !== undefined ? p.rel : p.bond || 40) / 100), near, own: (p.look || {}).mouth, n };
}
/* somebody has died since the last time this was looked at: it can be seen for a year */
export const noteGrief = (c) => { const n = c.lostSomeone || 0; if (c.lostSeen === undefined) { c.lostSeen = n; return; } if (n > c.lostSeen) c.grief = { y: c.year }; c.lostSeen = n; };
/* a portrait is an ordinary day, unless something has happened lately */
export function moodNow(c, p) {
  const lost = (y) => typeof y === "number" && c.year - y <= 1;
  if (!p) { if (c.grief && lost(c.grief.y)) return "sad"; return (c.health || 100) < 30 ? "tired" : (c.health || 100) < 55 ? "tired" : "rest"; }
  if (p.alive === false || p.dead) return "rest"; if (p.st === "down") return "tired"; if (p.shaken && lost(p.shaken.y)) return "sad"; if ((p.rv || {}).k === "nemesis" || (p.rel !== undefined && p.rel <= 14)) return "guarded"; return p.rel >= 78 ? "content" : "rest";
}
const plainMouth = ["flat", "smile", "grin", "smirk", "frown", "small", "open", "gentle", "slight", "wide", "crooked", "pout", "teeth", "firm", "round", undefined];
export function faceNow(c, p) { const h = heartOf(c, p, 0.5), m = moodNow(c, p); if (m === "rest") return h.you || !plainMouth.includes(h.own) ? null : { mouth: restMouth(h, h.own), rest: 1 }; return readFace(h, m, (hash((p || c).name + c.year) % 100) / 100); }

/* what the words of a scene are about. The first that fits */
const WORDS = [
  [/\b(is dead|has died|died|funeral|grave|bury|buried|the stone with|last breath|did not come home|coffin|widow)\b/i, { me: "sad", p: "sad", x: "sad" }],
  [/\b(dying|will not live|fever|bleed|wounded|unconscious|operation|poison(ed)?|very ill|is ill|in the hospital)\b/i, { me: "worried", p: "worried", x: "worried" }],
  [/\b(killed your|murder|traitor|betray|insult|spat|accus|shout|lied to you|cheat|stole)/i, { me: "guarded", p: "angry", x: "angry" }],
  [/\b(ambush|assassin|blade at|attack|surround|threat|hostage|knife at)/i, { me: "resolved", p: "guarded", x: "guarded" }],
  [/\b(wedding|married|marry|was born|newborn|has passed|have passed|birthday|won the|proud of|celebrat|festival)\b/i, { me: "glad", p: "glad", x: "glad" }],
  [/\b(afraid|scared|crying|cries|weep|in tears|cannot sleep|nightmare)\b/i, { me: "worried", p: "afraid", x: "worried" }],
  [/\b(sorry|apolog|ashamed|forgive|my fault|confess)/i, { me: "thinking", p: "ashamed", x: "thinking" }],
  [/\b(says goodbye|is leaving|leave the village|farewell|has to go)\b/i, { me: "sad", p: "sad", x: "sad" }],
  [/\b(tired|exhausted|has not slept)\b/i, { me: "thinking", p: "tired", x: "tired" }],
  [/\b(asks you|wants to know|what do you think|which of|decide|offer|proposal)\b/i, { me: "thinking", p: null, x: null }],
];
export const wordsMood = (text) => { const w = WORDS.find(([r]) => r.test(text || "")); return w ? w[1] : null; };
export function feelingIn(c, p, id, text, tone) {
  if (tone && tone[id]) return tone[id] === "thanks" ? "glad" : tone[id]; const W = wordsMood(text), who = id === "me" ? "me" : id === "p" ? "p" : "x", m = W && W[who]; if (m) return m;
  if (id === "me") return "rest"; if (/^(mask|hunter|cloak|envoy|guard)/.test(id)) return "guarded"; if (id === "p") return p && (p.rv || {}).k === "nemesis" ? "guarded" : p && p.shaken && c.year - p.shaken.y < 2 ? "sad" : p && p.rel <= 22 ? "guarded" : p && p.rel >= 70 ? "content" : p && p.rel <= 36 ? "guarded" : "rest"; return "rest";
}
/* How a moment ends. { good, bad, d: change in how the person it is about feels about you, dead }
     q.was    what they felt before, if the scene says it       q.tone   what the words of the result say (core/toneOf.js), and q.text the words themselves
     q.main   it is about them                                  q.ally   somebody who is on your side, and q.foe somebody who is not
     q.felt   the scene says it itself: s.felt = "dear sad,me ashamed", written down by the answer. "me away": you are not there anymore, and anybody else can be away as well
   The words come first. Without them it follows from before: whoever was afraid is relieved when it goes well, and whoever stood against you is not pleased about it */
const UP = ["glad", "content", "tender", "relieved"], DOWN = ["afraid", "worried", "sad", "grief", "pain", "tired", "ashamed", "brave"], AGAINST = ["angry", "guarded", "resolved"];
const DEATH = /\b(?:dead|died|dies|death|killed|graves?|funeral|buried?|bury)\b/i, HEAVY = /\b(?:dead|died|dies|death|killed|murder\w*|blood|graves?|funeral|buried|missing-nin|prison|betray\w*|traitor|executed|bodies|curse mark|is wanted|has left the village|left the village)\b/i, LOSS = /\b(?:gone|lost|left|never|broken?|punished|trusts? you less|less now|disappoint\w*|too late)\b/i;
export function feelingAfter(o, id, q = {}) {
  const { was, tone = {}, text = "", main, ally } = q, heavy = HEAVY.test(text), low = DOWN.includes(was), sad = ["sad", "grief"].includes(was);
  if (o.dead) return "grief"; if (["asleep", "fading"].includes(was)) return was; if (q.felt) return q.felt;
  const hears = (m) => (m === "thanks" ? (sad ? "tender" : low ? "relieved" : o.good ? "glad" : "content") : m);
  if (id === "me") {
    const said = hears(tone.me || tone.all);
    if (o.good) {
      if (said === "pain") return "brave"; if (said === "sad") return sad ? "tender" : "relieved"; if (said && !["afraid", "worried", "angry"].includes(said)) return said;
      /* nobody beams while somebody next to them cries */ if (Object.entries(tone).some(([k, v]) => !["me", "z", "x"].includes(k) && ["sad", "grief"].includes(v))) return "tender";
      if (sad) return DEATH.test(text) ? "sad" : "tender"; if (low) return "relieved"; if (heavy) return AGAINST.includes(was) ? "resolved" : "thinking"; return o.d > 6 ? "glad" : UP.includes(was) ? was : "content";
    }
    if (tone.me) return said; if (o.bad) return low || was === "angry" ? was : heavy || o.d < -1 || LOSS.test(text) ? "sad" : "worried"; if (said) return said;
    if (DEATH.test(text) && !AGAINST.includes(was)) return was === "grief" ? was : "sad"; return !was || ["surprised", "afraid", "rest"].includes(was) ? "thinking" : { glad: "content", angry: "guarded", pain: "tired" }[was] || was;
  }
  const own = hears(tone[id] || (main && tone.p)), both = hears(tone.they || tone.all), said = own || both;
  /* whoever likes you better now is not angry about it, and the other way around */
  const cannot = main && said && ((o.d > 4 && (["angry", "afraid", "worried"].includes(said) || (!own && !UP.includes(said)))) || (o.d < -4 && UP.includes(said)));
  if (said && !cannot) return said;
  /* people in general: only for whoever has no name, and what others have suffered somewhere else is not seen in the faces here */
  if (!main && /^(?:man|woman|old|child|boy|girl|teen)/.test(id) && ["glad", "angry", "surprised", "ashamed", "tender", "thanks"].includes(tone.x)) return hears(tone.x);
  /* whoever has only made up their mind is not against you, unless it is somebody with a mask */
  const against = !ally && (["angry", "guarded"].includes(was) || (was === "resolved" && (q.foe || heavy)));
  if (main && o.d > 6) return o.bad ? "content" : low ? "relieved" : heavy ? "tender" : "glad"; if (main && o.d > 1) return low ? (o.good ? "relieved" : was) : o.bad ? "thinking" : "content";
  if (main && o.d < -7) return low && was !== "ashamed" ? "sad" : "angry"; if (main && o.d < -1) return against ? was : "sad";
  if (against) return o.good ? "guarded" : o.bad ? "resolved" : was; if (low) return o.good ? "relieved" : was;
  if (o.good) return UP.includes(was) ? was : heavy ? "thinking" : "content"; if (o.bad) return main ? "sad" : was === "resolved" ? was : "worried"; return { glad: "content", surprised: "thinking" }[was] || was || "rest";
}

/* what a body does. The first list is for people who show what they feel */
const BODY = {
  worried: ["wring", "lips", "low"], afraid: ["lips", "wring", "half"], sad: ["low", "hang", "half"], grief: ["brow", "low", "lips"], ashamed: ["back", "low", "half"], angry: ["fists", "cross", "hips"], guarded: ["cross", "half", "fists"], resolved: ["fists", "hang", "fist"], thinking: ["chin", "cross", "hang"], tired: ["hang", "low"], surprised: ["hang", "lips"], glad: ["heart", "clasp", "open"], tender: ["clasp", "heart"], relieved: ["heart", "hang"], content: [null], pain: ["heart", "half"], brave: ["hang", "clasp"],
};
const HELD = { anger: "fists", cold: "cross", smile: "hang", duty: "back" };
const HIDES = ["worried", "afraid", "ashamed", "sad", "grief", "pain"];
/* what is good is not hidden, only smaller, and the hands do not know where to go */
const SHY = { anger: "half", cold: "hang", smile: "clasp", duty: "back" };
export function poseFor(h, mood, r) {
  if (mood === "rest" || !MOODS[mood]) return { arms: null }; const mk = maskOf(h), hid = HIDES.includes(mood) && mk !== "open" && breaks(h, mood) < 0.5, l = BODY[mood] || [null], i = Math.floor((r || 0) * 0.999 * l.length);
  if (hid) return { arms: HELD[mk], shake: mk === "anger" ? 0.8 : 0 }; if (["tender", "relieved"].includes(mood) && mk !== "open" && (h.near || 0) < 0.8) return { arms: SHY[mk] };
  return { arms: l[i], tip: mood === "grief" ? 0.07 : mood === "tired" ? 0.03 : 0, shake: mood === "grief" && (h.near || 0) > 0.7 ? 0.5 : 0 };
}
/* how the head goes with it */
const HEAD = { grief: { drop: 0.05, low: 0.03 }, sad: { drop: 0.02, low: 0.02 }, ashamed: { drop: 0.03 }, tired: { drop: 0.02 } };
const headed = (f, mood) => { const H = HEAD[mood]; return H ? { ...f, drop: Math.max(f.drop || 0, H.drop || 0), low: Math.max(f.low || 0, H.low || 0) } : f; };
/* What somebody does after a while, without anybody having written it down. Whoever hides it holds out for a few seconds, and then the back goes before the tears do. Whoever shows it cannot stand still */
function beatsOf(h, mood, r) {
  if (HIDES.includes(mood) && maskOf(h) !== "open") { const b = breaks(h, mood); if (b < 0.4) return { first: null, l: [] }; const cry = mood === "grief" || mood === "sad"; return { first: 1, l: [{ at: 2.6 + r * 1.6, face: headed(readFace(h, mood, 0.02), mood), pose: { arms: cry ? (r > 0.5 ? "brow" : "low") : "wring", tip: cry ? 0.08 : 0.02 }, shake: mood === "grief" ? 0.6 : 0 }] }; }
  const l = BODY[mood]; if (!l || l.length < 2 || ["guarded", "content", "rest"].includes(mood)) return { first: null, l: [] };
  const i = Math.floor(r * 0.999 * l.length), next = l[(i + 1) % l.length]; return { first: null, l: [{ at: 3.8 + r * 2.4, face: headed(readFace(h, mood, (r + 0.47) % 1), mood), pose: { arms: next, tip: mood === "grief" ? 0.08 : 0 } }] };
}
/* seen: 1 when nobody else is there, and 2 when the text says that somebody shows it (data/moods.js) */
export function readScene(c, p, id, mood, about, seed, alone, seen) {
  const h = heartOf(c, id === "me" ? null : p, about === undefined ? 0.4 : about), r = (hash(id + (p || c).name + (seed || "")) % 97) / 97; if (alone) h.alone = 1; if (seen) h.seen = seen; if (mood === "rest") { const f = plainMouth.includes(h.own) && !h.you ? { mouth: restMouth(h, h.own) } : {}; return { face: f, pose: {} }; }
  const r2 = (r * 7) % 1, B = beatsOf(h, mood, r2); /* the mask first: the same person, as if it were about a stranger */
  if (B.first) { const cool = { ...h, near: 0, alone: 0 }; return { face: readFace(cool, mood, r), pose: poseFor(cool, mood, r2), beats: B.l }; }
  return { face: headed(readFace(h, mood, r), mood), pose: poseFor(h, mood, r2), beats: B.l };
}

provide("grief", noteGrief); onYear("grief", noteGrief);
