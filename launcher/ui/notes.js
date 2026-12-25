/* The notes of a version are written in Markdown, for people who read them on GitHub. This takes out what a small scroll can show,
   and leaves out remarks for whoever publishes, such as which picture belongs to it.
   parse(text) -> { lead: [sentences], parts: [{ h: "New", l: [{ b, t }] }] }     brief(parsed) -> three lines, one from each part */
const clean = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/`([^`]*)`/g, "$1").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
const WANT = /^(new|changed|fixed)\b/i;
export function parse(text) {
  const lead = [], parts = []; let at = null, skip = false;
  String(text || "").replace(/<!--[\s\S]*?(-->|$)/g, "").split(/\r?\n/).forEach((raw) => {
    const line = raw.trim(), h = line.match(/^#{1,4}\s+(.*)/); if (h) { const n = clean(h[1]), w = n.match(WANT); skip = !w; at = w ? { h: w[1][0].toUpperCase() + w[1].slice(1).toLowerCase(), l: [] } : null; if (at) parts.push(at); return; }
    if (!line || skip) return; const li = line.match(/^[-*]\s+(.*)/); if (li && at) { const b = li[1].match(/^\*\*(.+?)\*\*\s*(.*)/); at.l.push(b ? { b: clean(b[1]), t: clean(b[2]) } : { b: "", t: clean(li[1]) }); return; } if (!at && clean(line)) lead.push(clean(line));
  });
  return { lead: lead.slice(0, 4), parts: parts.filter((p) => p.l.length) };
}
const first = (l) => { const s = l.b && /[.!?]$/.test(l.b) ? l.b : (l.b + " " + l.t).trim(); const m = s.match(/^.+?[.!?](?=\s|$)/); return (m ? m[0] : s).replace(/\.$/, ""); };
const fit = (s) => (s.length <= 56 ? s : s.slice(0, s.lastIndexOf(" ", 53)).replace(/[,;:]$/, "") + "…");
export const brief = (P) => { const l = P.parts.map((p) => { const good = p.l.map(first), t = good.find((x) => x.length <= 56) || fit(good[0]); return { k: p.h, t }; }).slice(0, 3); return l.length ? l : P.lead.slice(0, 2).map((t) => ({ k: "New", t: fit(t) })); };
