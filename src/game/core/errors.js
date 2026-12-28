/* What went wrong while the game was running: the last few errors, kept in memory for a report (ui/report.jsx). Nothing is sent anywhere, and folders of the player's computer are cut out.
   noteError(what, error)   something broke and was caught. what: where, in a word or two
   lastErrors()             [{ what, t, at, n }], n: how often */
const MAX = 8, list = [], ears = new Set();
const clean = (s) => String(s || "").replace(/(https?|file|blob|data):\/*[^()\n]*\//g, "").replace(/[A-Za-z]:[\\/][^()\n]*[\\/]/g, "");
export function noteError(what, e) {
  const t = clean((e && e.message) || e).slice(0, 220) || "unknown", old = list.find((x) => x.what === what && x.t === t); if (old) { old.n += 1; return; }
  list.push({ what, t, at: clean((e && e.stack) || "").split("\n").slice(1, 4).map((l) => l.trim()).join(" < ").slice(0, 300), n: 1 }); if (list.length > MAX) list.shift(); ears.forEach((f) => f());
}
export const lastErrors = () => list.slice();
export const onError = (f) => { ears.add(f); return () => { ears.delete(f); }; };
/* two reports about the same error have the same number, so that nobody works on it twice */
export const errorKey = (e) => { let h = 7; const s = e.what + "|" + e.t.replace(/\d+/g, "#"); for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) >>> 0; return "E" + h.toString(36).toUpperCase().slice(-5).padStart(5, "0"); };
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("error", (ev) => { if (ev.error || ev.message) noteError("page", ev.error || ev.message); });
  window.addEventListener("unhandledrejection", (ev) => noteError("later", ev.reason));
}
