/* Turns a report from the game into an issue on GitHub, for players who have no account there. It runs as a Cloudflare Worker, outside of the game.
   How to set it up is in docs/FEEDBACK.md. The key for GitHub is a secret of the Worker with the name GITHUB_TOKEN. It must never stand in this file or in the game.

   What it does with a report: looks whether it is one, takes the teeth out of the text (no mentions, no links, no HTML), looks for the same error among the open issues,
   and then writes a new issue, or a comment below the old one. It keeps nothing about the player and writes down no address. */
const REPO = "JagDastardly/Shinobi-Tactics";
const KINDS = { broken: ["Something is broken", "bug"], unclear: ["Something is unclear", "question"], odd: ["Something does not fit", "bug"], idea: ["An idea", "enhancement"] };
const MAX_SIZE = 40000, AN_HOUR = 6, A_DAY = 80, FROM = "from the game";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" };
const say = (o, status) => new Response(JSON.stringify(o), { status: status || 200, headers: { "Content-Type": "application/json", ...CORS } });
const no = (why, status) => say({ ok: false, why }, status);

/* text of a stranger, as text and nothing else. The invisible sign after @ and # keeps GitHub from calling somebody or linking something */
export const safe = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "").slice(0, n).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/@/g, "@\u200b").replace(/#(?=\d)/g, "#\u200b").replace(/(\w)#/g, "$1#\u200b").replace(/\]\(/g, "]\u200b(").replace(/!\[/g, "!\u200b[").replace(/:\/\//g, ":\u200b//").replace(/\bwww\./gi, "www\u200b.");
/* what the game adds stands in a block that GitHub shows letter by letter */
const block = (lines) => { const t = lines.join("\n"), f = "`".repeat(Math.max(3, ...(t.match(/`+/g) || []).map((x) => x.length + 1))); return f + "\n" + t + "\n" + f; };
const raw = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, n);

export function readReport(text) {
  let r; try { r = JSON.parse(text); } catch (e) { return null; }
  if (!r || typeof r !== "object" || r.v !== 1 || !KINDS[r.kind] || !/^\d{1,3}\.\d{1,3}$/.test(r.app || "") || typeof r.a !== "string" || r.a.trim().length < 4) return null;
  const facts = (Array.isArray(r.facts) ? r.facts : []).slice(0, 14).filter((f) => Array.isArray(f) && f.length === 3).map((f) => [raw(f[0], 20), raw(f[1], 40), raw(f[2], 900)]), story = (Array.isArray(r.story) ? r.story : []).slice(0, 10).map((x) => raw(x, 260));
  return { app: r.app, kind: r.kind, title: safe(r.title, 90).replace(/\s+/g, " ").trim() || KINDS[r.kind][0], a: safe(r.a, 3000), b: safe(r.b, 2000), facts, story, key: ((facts.find((f) => f[0] === "errors") || [])[2] || "").match(/\bE[0-9A-Z]{5}\b/) };
}
export const bodyOf = (r) => ["**" + KINDS[r.kind][0] + "**, Shinobi Tactics " + r.app, "", r.a, r.b ? "\n---\n" + r.b : "", "", "<details><summary>What the game adds</summary>", "", block(r.facts.map((f) => f[1] + ": " + f[2]).concat(r.story.length ? ["", "The last lines of the story:"].concat(r.story) : [])), "", "</details>", "", "Sent from the game by somebody without an account here. They cannot answer."].join("\n").replace(/\n{3,}/g, "\n\n");

/* one place in memory, for as long as this copy of the Worker lives. It only slows somebody down who sends the same thing over and over */
const times = new Map();
const tooMany = (who, at) => { const l = (times.get(who) || []).filter((t) => at - t < 3600e3); if (l.length >= AN_HOUR) { times.set(who, l); return true; } l.push(at); times.set(who, l); if (times.size > 5000) times.clear(); return false; };

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (request.method !== "POST") return new Response("Reports from Shinobi Tactics arrive here.", { headers: { "Content-Type": "text/plain", ...CORS } });
    if (Number(request.headers.get("Content-Length") || 0) > MAX_SIZE) return no("too long", 413);
    const text = await request.text(); if (text.length > MAX_SIZE) return no("too long", 413);
    const r = readReport(text); if (!r) return no("not a report", 400);
    if (tooMany(request.headers.get("CF-Connecting-IP") || "?", Date.now())) return no("too many", 429);
    const api = async (path, o) => { const x = await fetch("https://api.github.com" + path, { ...(o || {}), headers: { Authorization: "Bearer " + env.GITHUB_TOKEN, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "shinobi-tactics-reports", "Content-Type": "application/json" } }); if (!x.ok) throw new Error("GitHub " + x.status); return x.json(); };
    const find = (q) => api("/search/issues?per_page=1&q=" + encodeURIComponent("repo:" + REPO + " is:issue " + q));
    let newest = null; try { const p = await fetch("https://raw.githubusercontent.com/" + REPO + "/main/package.json", { cf: { cacheTtl: 3600 } }); newest = ((await p.json()).version || "").replace(/^(\d+\.\d+)\.0$/, "$1") || null; } catch (e) { /* only a courtesy */ }
    try {
      const day = await find('label:"' + FROM + '" created:>=' + new Date(Date.now() - 864e5).toISOString().slice(0, 10)); if (day.total_count >= A_DAY) return no("too many today", 429);
      const old = r.key ? await find('is:open in:body "' + r.key[0] + '"') : await find('is:open label:"' + FROM + '" in:title "' + r.title.replace(/["\\\u200b]/g, " ").trim() + '"');
      if (old.total_count > 0) { const n = old.items[0].number; await api("/repos/" + REPO + "/issues/" + n + "/comments", { method: "POST", body: JSON.stringify({ body: "Somebody else has the same.\n\n" + bodyOf(r) }) }); return say({ ok: true, n, same: true, newest }); }
      const made = await api("/repos/" + REPO + "/issues", { method: "POST", body: JSON.stringify({ title: r.title, body: bodyOf(r), labels: [FROM, KINDS[r.kind][1]] }) }); return say({ ok: true, n: made.number, same: false, newest });
    } catch (e) { return no("GitHub did not take it", 502); }
  },
};
