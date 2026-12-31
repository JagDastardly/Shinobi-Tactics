/* Somebody of yours goes down in the middle of a fight, and it is decided at that moment what happens to them: they are killed, they are spared, or they live and are badly hurt.
     willFall(c, b, cx)      at the beginning of a fight: writes on everybody who is somebody in this life how that would end (u.mine)
     fateOf(b, u, by)        called by tactics/battle.js when they go down. b.fates[name] = { k: "killed" | "spared" | "lives", by, done }
     settleFates(c, L, b)    writes it into the life, each of them once, and asks whether an eye opens because of it. True if one did
     eyesNow(c, b)           an eye has opened in this fight, and the fight goes on with it
   Somebody dies this way once in eight years at most, the same as anywhere else (systems/cellScenes.js). Whoever is spared has somebody to thank, or to hate */
import { P } from "../core/helpers.js";
import { eyeFear } from "../powers/eyes.js";
import { FALLS, dies } from "./cellScenes.js";
import { circle } from "./party.js";
import { jot } from "./peers.js";
import { ask, provide } from "./registry.js";

/* fights in which nobody wants to kill anybody */
const SAFE = ["proving", "register", "chunin", "exam", "bench", "trial", "clanchallenge", "waytop", "spar"], WAR = ["war", "warfront", "raid", "siege", "terror", "op", "descent"];
const CRUEL = /cruel|enjoy|merciless|murder|killed all|for fun|slaughter|likes to kill|killer/i, KIND = /honor|mercy|does not kill|gentle|forced|debt|once of your/i;
export function willFall(c, b, cx) {
  if (!b || !b.units || SAFE.includes((cx || {}).type) || c.watching) return b; const l = circle(c), foe = b.e || {}, t = (foe.desc || "") + " " + (foe.title || ""), cruel = CRUEL.test(t) || (foe.stages && foe.stages.k === "hate"), kind = KIND.test(t), rested = c.fellY !== undefined && c.year - c.fellY < FALLS, medic = ((ask("villageFx", c) || {}).medic || 0) / 100;
  b.units.forEach((u) => { if (u.team !== "p" || u.hero || u.ghost) return; const m = l.find((x) => x.p.name === u.name); if (!m) return; const young = ["child", "student"].includes(m.k) ? 0.5 : 1;
    const kill = rested ? 0 : (6 + (cruel ? 7 : 0) + (WAR.includes(cx.type) ? 5 : 0) + (cx.key === "S" ? 5 : cx.key === "A" ? 2 : 0)) * young * Math.max(0.35, 1 - medic) * (kind ? 0.4 : 1); u.mine = { rel: m.p.rel === undefined ? 60 : m.p.rel, kill: Math.round(kill), spare: cruel ? 5 : kind ? 40 : 18 }; });
  return b;
}
export function fateOf(b, u, by) {
  if (!u.mine || (b.fates || {})[u.name]) return null; const r = Math.random() * 100, k = r < u.mine.kill ? "killed" : r < u.mine.kill + u.mine.spare && by && !["beast", "beastRaw"].includes(by.kind) ? "spared" : "lives", foe = by && by.team === "e" ? by.name : (b.e || {}).name || "them";
  b.fates = { ...(b.fates || {}), [u.name]: { k, by: foe, t: b.turn || 1 } }; return { k, foe, t: k === "killed" ? foe + " does not stop. " + u.name + " is dead." : k === "spared" ? foe + " is standing over " + u.name + " with a blade, and lowers it. " + u.name + " is alive." : u.name + " goes down, and does not move." };
}
export function settleFates(c, L, b) {
  let eye = false; Object.entries((b && b.fates) || {}).forEach(([n, f]) => {
    if (f.done) return; f.done = 1; const m = circle(c).find((x) => x.p.name === n), p = m && m.p; if (!p) return; const was = c.eyeAwake, ev = { who: n, g: p.gender || p.g, foe: f.by, now: b.over ? 0 : 1 };
    if (f.k === "killed") { c.fellY = c.year; P(L, n + " was killed in front of you, in the fight against " + f.by + ".", "b"); dies(c, L, p, "in the fight against " + f.by, "trying", { how: "front", foe: f.by, now: ev.now }); if (p.log) jot(c, p, "was killed by " + f.by, "death"); }
    else { if (f.k === "spared") { p.hurtY = c.year; if (p.log) jot(c, p, "was spared by " + f.by, "life"); P(L, f.by + " could have killed " + n + ", and did not do it.", "n"); } if ((p.rel === undefined ? 60 : p.rel) >= 45 && !c.eyeAwake) eyeFear(c, L, { k: "feared", how: f.k, ...ev }, (p.rel || 60) >= 70); }
    if (c.eyeAwake && c.eyeAwake !== was) eye = true;
  }); return eye;
}
/* hate hits harder, and whoever stays calm sees more */
export function eyesNow(c, b, look) {
  const e = c.eye || {}, h = (e.hist || [])[(e.hist || []).length - 1] || {}, u = b.p; if (!u || !h.lv) return b; const hate = !!h.choice && h.choice === (h.btn || h.choice) && h.side !== "calm";
  u.doujutsu = "Sharingan"; u.tomoe = e.lv; u.awake = true; if (look) { u.lookData = look; u.lookAwake = look; } u.fx = { ...u.fx, acc: Math.max(u.fx.acc || 0, 3), held: 0, blind: 0 }; u.ck = Math.min(u.ckMax, u.ck + Math.round(u.ckMax * 0.35)); u.poise = 0; if (hate) u.fx.atk = Math.max(u.fx.atk || 0, 3); else { u.fx.evade = 1; u.hp = Math.min(u.max, u.hp + Math.round(u.max * 0.1)); }
  b.log.push({ t: "You see every movement before it is made. " + (hate ? "You are angry, and hit harder." : "You are calm, and the next attack on you will miss."), k: "e" }); return b;
}
provide("fateOf", fateOf);
