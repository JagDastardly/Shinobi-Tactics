/* A report as text: for GitHub, for a chat, and as a file. r = { kind, a, b, snap: { at, facts, story }, story: with the last lines of the life }
   All of it stays plain text. What the player writes comes first, and what the game adds is below it */
import { GITHUB, KINDS } from "../data/reports.js";
import { VERSION } from "./snapshot.js";

const one = (s) => String(s || "").trim().replace(/\r/g, "").replace(/\n{3,}/g, "\n\n"), cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
export const titleOf = (r) => cut(one(r.a).split(/\n|(?<=[.!?])\s/)[0].replace(/[.\s]+$/, ""), 80) || KINDS[r.kind].n;
const factLines = (r, n) => r.snap.facts.filter((f) => f.k !== "settings" || !n || n > 700).map((f) => "- " + f.n + ": " + cut(f.v, n && n < 900 ? 170 : 700)), storyLines = (r, n) => (r.story ? r.snap.story.slice(-n).map((x) => "> " + x) : []);
/* what the game adds, never longer than max */
export function added(r, max) { for (let n = 10; n >= 0; n--) { const t = factLines(r, max).concat(n && r.story && r.snap.story.length ? ["", "The last lines of the story:"].concat(storyLines(r, n)) : []).join("\n"); if (!max || t.length <= max || n === 0) return max ? cut(t, max) : t; } return ""; }
export function full(r) { const k = KINDS[r.kind]; return ["**" + k.n + "**, Shinobi Tactics " + VERSION, "", "**" + k.a[0] + "**", one(r.a), one(r.b) && "", one(r.b) && "**" + k.b[0] + "**", one(r.b), "", "**What the game adds**", added(r)].filter((x) => x !== false && x !== undefined && x !== null).join("\n").replace(/\n{3,}/g, "\n\n"); }
/* one message in a chat holds 2,000 characters */
export function short(r, max = 1900) { const k = KINDS[r.kind], head = "**" + k.n + "**, Shinobi Tactics " + VERSION + "\n" + cut(one(r.a), 700) + (one(r.b) ? "\n**" + k.b[0] + "** " + cut(one(r.b), 400) : "") + "\n"; return head + added(r, Math.max(200, max - head.length)); }
/* the form on GitHub, filled in. A long address is refused there, so the story gets shorter until it fits */
export function github(r, max = 7000) {
  const k = KINDS[r.kind], url = (n) => GITHUB + "/issues/new?" + Object.entries({ template: k.form, title: titleOf(r), version: VERSION, what: cut(one(r.a), 1500), more: cut(one(r.b), 900), facts: added(r, n) }).map(([q, v]) => q + "=" + encodeURIComponent(v)).join("&");
  for (let n = 3000; n > 300; n -= 300) { const u = url(n); if (u.length <= max) return u; } return url(300).slice(0, max).replace(/%[0-9A-F]?$/, "");
}
/* everything in one file. The life in it can be opened with “Bring in a file,” so somebody else can look at exactly the same situation */
export const asFile = (r, life, picture) => JSON.stringify({ game: "shinobi-tactics", kind: "report", v: 1, app: VERSION, at: r.snap.at, title: titleOf(r), about: r.kind, a: one(r.a), b: one(r.b), text: full(r), facts: r.snap.facts, story: r.story ? r.snap.story : [], life: life || null, picture: picture || null });
export const fileName = (ext) => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return "Shinobi-Tactics-" + VERSION + "-report-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + "." + ext; };
/* for the relay: short enough for it to take, and without anything that is not needed */
export const forRelay = (r) => JSON.stringify({ v: 1, app: VERSION, kind: r.kind, title: titleOf(r), a: cut(one(r.a), 3000), b: cut(one(r.b), 2000), facts: r.snap.facts.map((f) => [f.k, f.n, f.v]), story: r.story ? r.snap.story : [] });
