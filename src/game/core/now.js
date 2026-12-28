/* The game as it is right now, for whatever stands beside it and has to work even when a page is broken: ui/report.jsx. ShinobiLife.jsx puts itself in here every time it draws */
export const now = { game: null };
/* opens the window for a report, from anywhere. kind: one of KINDS in data/reports.js, or nothing */
export const REPORT = "shinobi-report";
export const askReport = (kind) => { if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(REPORT, { detail: kind || null })); };
