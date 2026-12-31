/* What is going on in the game right now, in lines that a person can read. It goes into a report (ui/report.jsx), and the player sees all of it before.
   A line that cannot be made is left out: a report about something broken must not break. To add one, add a line to LINES: [key, name, (g, c) => text or null] */
import { launcher } from "./backup.js";
import { lastErrors, errorKey } from "./errors.js";
import { PATCHES } from "../data/patches.js";
import { vName2 } from "../world/incidents.js";
import { placeIn } from "./made.js";
import { destsOf } from "../life/destinations.js";

export const VERSION = PATCHES[0].v;
const how = () => (launcher() ? "in the launcher" : window.location.protocol === "file:" ? "opened from a folder" : "as a web page");
const browser = () => { const u = navigator.userAgent, b = [["Edg/", "Edge"], ["OPR/", "Opera"], ["Firefox/", "Firefox"], ["Chrome/", "Chrome"], ["Version/", "Safari"]].find(([k]) => u.includes(k)), v = b ? (u.split(b[0])[1] || "").split(/[. ]/)[0] : "", o = /Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) ? "iOS" : /Windows/.test(u) ? "Windows" : /Mac OS/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "another system"; return (b ? b[1] + " " + v : "a browser") + " on " + o + ", " + window.innerWidth + " × " + window.innerHeight + (window.devicePixelRatio !== 1 ? ", scaled " + Math.round(window.devicePixelRatio * 100) + "%" : ""); };
const open = () => [...document.querySelectorAll("#root [role=dialog]")].filter((e) => e.getBoundingClientRect().height > 40).map((e) => (e.getAttribute("aria-label") || (e.innerText || "").split("\n").find((x) => x.trim().length > 3) || "").trim()).filter(Boolean);
const SCREEN = { title: "Main menu", intro: "Beginning a life", dead: "The end of a life" };
const TAB = { overview: "Overview", skills: "Skills", combat: "Combat", arts: "Hidden Arts", bonds: "Relationships", clan: "Clan", career: "Career" };
const LINES = [
  ["version", "Version", () => VERSION + ", " + how()],
  ["browser", "Browser", browser],
  ["page", "Page", (g, c) => (SCREEN[g.screen] ? SCREEN[g.screen] : !c ? "Main menu" : (destsOf(c).find((d) => d[0] === g.dest) || [0, g.dest])[1] + (g.dest === "character" ? ", " + (TAB[g.charTab] || g.charTab) : ""))],
  ["window", "Window", (g) => { const l = open(); return l.length || g.modal ? l.join(", then ") + (g.modal ? " (" + g.modal + ")" : "") : null; }],
  ["fight", "Fight", (g) => { const b = g.bt; if (!b) return null; const foes = b.units ? b.units.filter((u) => u.team === "e").map((u) => u.name) : b.e ? [b.e.name] : []; return (b.mode === "grid" ? "On a field" : "One against one") + ", turn " + (b.turn || 1) + ", against " + foes.join(", ") + (b.over ? ", over" : ""); }],
  ["scene", "Scene", (g, c) => [c.sceneOut && "result of " + (c.sceneOut.k || "a scene"), (c.scenes || [])[0] && (c.scenes[0].k || "a scene"), c.dilemma && "decision " + (c.dilemma.id || c.dilemma.k || ""), c.chunin && "Chunin Exams, " + c.chunin.stage, c.trial && "trial " + c.trial.kind + ", " + ((c.trial.parts || [])[c.trial.i] || "") + ", " + c.trial.stage, g.quest && "mission " + (g.quest.k || g.quest.id || ""), c.pending && "promotion"].filter(Boolean).join(", ") || null],
  ["life", "Life", (g, c) => [c.age + " years old", c.rankName, (placeIn(c, c.village) || {}).name || vName2(c.village), c.clan, c.year + " AH", c.rogue && "without a village", c.alive === false && "dead", "begun in " + (c.from || "an older version")].filter(Boolean).join(", ")],
  ["settings", "Settings", (g) => [g.themeId && "theme " + g.themeId, "graphics " + (g.engineFailed ? "failed" : g.engineMode || "on"), g.motion && "motion " + g.motion, g.textSize && "text " + g.textSize].filter(Boolean).join(", ")],
  ["errors", "Errors", () => lastErrors().map((e) => errorKey(e) + " " + e.what + ": " + e.t + (e.n > 1 ? " (" + e.n + " times)" : "") + (e.at ? " [" + e.at + "]" : "")).join(" | ") || null],
];
const short = (t) => { const s = String(t).trim(); return s.length > 220 ? s.slice(0, 219).replace(/\s+\S*$/, "") + " …" : s; };
/* [{ k, n, v }], and what the story said last */
export function snapshot(g) {
  const c = g && g.c, out = []; LINES.forEach(([k, n, f]) => { if (!c && ["scene", "life", "fight"].includes(k)) return; try { const v = f(g || {}, c); if (v) out.push({ k, n, v: String(v).replace(/\s+/g, " ").slice(0, 900) }); } catch (e) { out.push({ k, n, v: "could not be read" }); } });
  let story = []; try { story = ((g && g.log) || []).filter((x) => x && x.txt).slice(-10).map((x) => (x.age !== undefined ? x.age + ": " : "") + short(x.txt)); } catch (e) { /* without it */ }
  return { at: new Date().toISOString(), facts: out, story };
}
