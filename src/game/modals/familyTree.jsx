/* The family, drawn: grandparents, parents, you and whoever you married, children. The wider family is one press away.
   Shown on the Clan tab and in the Family window. Who they are and what they look like comes from core/kin.js */
import React, { useMemo, useState } from "react";
import { T } from "../core/theme.js";
import { likeness, wider, sibAge } from "../core/kin.js";
import { faceFor, kinFace, lookOfLife } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { firstName } from "../core/text.js";
import { YOURS, plate } from "../data/callings.js";

const F = (n) => firstName(n || ""), live = (p) => p && p.alive !== false && !p.dead;
export function FamilyTree({ game, below }) {
  const { c } = game, [sel, setSel] = useState(null), [all, setAll] = useState(false), P = c.parents || {}, S = c.spouse, more = useMemo(() => (all ? wider(c) : []), [all, c.name, c.year, S && S.name]); // eslint-disable-line react-hooks/exhaustive-deps
  const mateG = (p) => p.gender || p.g || (c.gender === "f" ? "m" : "f"), wife = (p) => plate(YOURS.spouse(mateG(p))), of = (k) => more.filter((x) => x.gen === k).map((x) => ({ p: x, look: x.look, dead: x.dead, rel: plate(x.rel), side: x.side }));
  const past = !S && (c.widowed || (c.exes || []).length) ? c.mate0 || null : null, folk = (p, rel, o) => ({ p, rel, dead: !live(p), ...(o || {}) });
  const pick = (c.kids || []).find((k) => k.name === sel), rows = [
    ["Grandparents", of(-2)],
    ["Parents" + (all ? ", aunts and uncles" : ""), [P.f && P.f.name && folk({ ...P.f, gender: "m", age: P.f.age || c.age + 26 }, "Father"), P.m && P.m.name && folk({ ...P.m, gender: "f", age: P.m.age || c.age + 26 }, "Mother")].filter(Boolean).concat(of(-1))],
    ["You" + (S ? " and " + F(S.name) : ""), [{ me: 1, rel: "You" }, S && folk(S, wife(S), { wed: 1 }), past && folk(past, plate((c.widowed && c.widowed.name === past.name ? YOURS.late : YOURS.former)(mateG(past))), { dead: !!c.widowed && c.widowed.name === past.name })].filter(Boolean)],
    [all ? "Brothers, sisters and cousins" : "Brothers and sisters", [c.sibling].concat(c.sibs || []).filter((x) => x && x.name).map((x) => folk({ ...x, age: sibAge(c, x) }, (x.twin ? "Twin " + (x.g === "f" ? "sister" : "brother") : x.g === "f" ? "Sister" : "Brother"))).concat(of(0))],
    [S ? F(S.name) + "'s family" : "In-laws", of("law")],
    ["Children" + (of(1).length ? ", nieces and nephews" : ""), (c.kids || []).slice(0, 10).map((k) => folk(k, k.relative ? plate("Your " + k.relative) : (k.gender || k.g) === "f" ? "Daughter" : "Son", { kid: 1, dead: k.dead || k.alive === false })).concat(of(1))],
  ].filter(([, l]) => l.length);
  return <div data-tree><div className="cl-tree">{rows.map(([t, l]) => <div key={t} className="cl-gen"><small style={{ color: T.dim }}>{t}</small><div className="cl-row" role="group" aria-label={t}>{l.map((x, i) => {
    const n = x.me ? c.name : x.p.name, age = x.me ? c.age : x.p.age, face = x.me ? lookOfLife(c) : x.look ? kinFace(c, x.p, age) : faceFor(c, x.p);
    const body = <><span style={{ opacity: x.dead ? 0.45 : 1, display: "grid", justifyItems: "center" }}><Figure look={face} w={58} h={62} crop="bust" still /></span><b style={{ color: T.text }}>{F(n)}</b><span style={{ color: T.dim }}>{x.dead ? "died" : x.p && x.p.hostage ? "not at home" : typeof age === "number" ? age : ""}</span>{x.rel && <span style={{ color: T.soft }}>{x.rel}</span>}</>;
    return <React.Fragment key={n + i}>{x.wed && <i className="cl-wed" aria-label="married to" style={{ background: T.gold }} />}{x.kid && !x.dead ? <button type="button" data-kid={n} aria-pressed={sel === n} onClick={() => setSel(sel === n ? null : n)} style={{ border: "1px solid " + (sel === n ? T.gold : "transparent"), background: sel === n ? T.gold + "18" : "transparent" }}>{body}</button> : <button type="button" data-kin={x.me ? "you" : x.rel || "child"} title={x.side ? "On your " + x.side + "'s side" : undefined} onClick={() => game.look && game.look({ n })} style={{ border: "1px solid transparent", background: "transparent" }}>{body}</button>}</React.Fragment>; })}</div></div>)}</div>
    {pick && <p className="ch-note" style={{ color: T.soft }}><b style={{ color: T.text }}>{F(pick.name)}</b>: {likeness(c, pick) || "Nobody can say yet who " + F(pick.name) + " takes after."}</p>}{pick && game.look && <button type="button" className="cl-more" data-do="look-kid" onClick={() => game.look({ n: pick.name })} style={{ color: T.gold, border: "1px solid " + T.line }}>Look at {F(pick.name)}</button>}{pick && below ? below(pick) : null}
    <button type="button" className="cl-more" data-do="wider" aria-expanded={all} onClick={() => setAll(!all)} style={{ color: T.gold, border: "1px solid " + T.line }}>{all ? "Only the closest family" : "Show the wider family"}</button></div>;
}
