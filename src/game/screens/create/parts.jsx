/* What the steps of the creation screen share. The screen itself is ../intro.jsx: it knows the order of the steps, and each step is one
   file here that gets { draft, set, accent }. set(p) changes what has been chosen; anything that is not chosen is decided by chance.
   Every step is built the same way: a few large choices first, then one box about the one that is chosen, then what you may open */
import React from "react";
import { SERIF, T } from "../../core/theme.js";
import { glass } from "../../ui/art.jsx";
import { CANON_STARTS } from "../../life/starts.js";
import { ERAS } from "../../data/shinobi.js";
import { VILLAGES } from "../../data/villages.js";
import { eraSpan } from "../../world/kagelines.js";

/* the steps: what they are called on the rail, the question, and what the answer changes */
export const STEPS = [
  ["Start as", "Who do you want to be?", "Make somebody of your own, or live the life of somebody from the story."],
  ["Era", "When are you born?", "The era decides which villages exist, who is alive, and which war is coming."],
  ["Name", "What is your name, and where do you live?", "Your village decides which clans you can be born into, and who you serve."],
  ["Clan", "Which family are you born into?", "A clan teaches you techniques, and gives you something of its own to do every year. It also has enemies."],
  ["Talents", "What are you born with?", "Gifts and flaws, the elements of your chakra, and what you find easy. All of it can be left to chance."],
  ["Appearance", "What do you look like?", "You can change your hair and your clothes at any time during the game."],
  ["Ready", "Is this right?", "Anything marked Random is decided when you begin."],
];
export const DARK = { on: "var(--pr-on, #f4efe4)", soft: "var(--pr-soft, #cfc8b8)", dim: "var(--pr-dim, #a9a294)" }; /* this screen is dark whatever the theme is */
export const startOf = (d) => CANON_STARTS.find((x) => x.id === d.canon) || CANON_STARTS[0];
export const eraOfDraft = (d) => ERAS.find((e) => e.id === d.era) || ERAS[4];
export const villageOfDraft = (d) => VILLAGES.find((v) => v.id === d.village) || VILLAGES[0];
export const bornIn = (d) => eraSpan(d.era).from - 12;

export const Pick = ({ on, accent, children, className, ...p }) => <button type="button" {...p} aria-pressed={!!on} className={"cr-pick in-card " + (className || "")} style={{ background: on ? "linear-gradient(160deg," + accent + "26, var(--pr-card, rgba(6,8,14,.78)))" : "var(--pr-card, rgba(10,12,19,.55))", borderColor: on ? accent : "var(--pr-line, rgba(255,255,255,.1))", color: DARK.on }}>{children}</button>;
export const Box = ({ accent, children, className, ...p }) => <section {...p} className={"cr-box " + (className || "")} style={{ ...glass(accent), color: T.text }}>{children}</section>;
/* [what, value] in rows. A row with nothing to say is left out */
export const Facts = ({ rows }) => <dl className="cr-facts">{rows.filter((r) => r && r[1]).map(([k, v]) => <div key={k} style={{ borderColor: T.line }}><dt style={{ color: T.dim }}>{k}</dt><dd style={{ color: T.text }}>{v}</dd></div>)}</dl>;
export const Fold = ({ t, s, k, open, accent, children }) => { const [on, set] = React.useState(!!open); return <details className="cr-fold" data-fold={k} open={on} style={{ borderColor: T.line }}><summary onClick={(e) => { e.preventDefault(); set(!on); }} style={{ background: T.panel2, color: T.text }}><b>{t}</b><span style={{ color: T.soft }}>{s}</span><i style={{ color: accent }}>{on ? "Close" : "Open"}</i></summary>{on && <div className="cr-fold-in">{children}</div>}</details>; };
export const Head = ({ children, s }) => <h2 className="cr-head" style={{ color: DARK.on }}>{children}{s && <span style={{ color: DARK.dim }}>{s}</span>}</h2>;
export const Title = ({ children }) => <h3 className="cr-title" style={{ fontFamily: SERIF, color: T.text }}>{children}</h3>;
/* a grid of choices and one box about the chosen one. On a wide screen the box is under the grid (or over it, with top), on a phone it opens
   right under the row in which something was pressed. items: [{ k, on, el, wide }]. cols: how many there are in a row on a phone */
export const Spread = ({ items, box, className, top, cols = 2 }) => {
  const l = items.filter(Boolean), at = l.findIndex((x) => x.on); let end = at; if (at >= 0) { let first = at; while (first > 0 && !l[first - 1].wide) first -= 1; const last = first + (Math.floor((at - first) / cols) + 1) * cols - 1; while (end < last && l[end + 1] && !l[end + 1].wide) end += 1; }
  return <div className={"cr-grid cr-spread " + className}>{l.map((x, i) => <div key={x.k} className={x.wide ? "cr-row" : undefined} style={{ order: i * 2 + 2 }}>{x.el}</div>)}{box && <div className="cr-row cr-about" style={{ "--at": end * 2 + 3, "--wide": top ? 1 : 999 }}>{box}</div>}</div>;
};
/* is the window at least this wide? A wide one has room for a list and for what is chosen in it, side by side */
export function useWide(min) { const q = "(min-width: " + min + "px)", ask = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(q).matches, [on, set] = React.useState(ask); React.useEffect(() => { if (!window.matchMedia) return undefined; const m = window.matchMedia(q), f = () => set(m.matches); f(); if (m.addEventListener) { m.addEventListener("change", f); return () => m.removeEventListener("change", f); } m.addListener(f); return () => m.removeListener(f); }, [min]); return on; }
