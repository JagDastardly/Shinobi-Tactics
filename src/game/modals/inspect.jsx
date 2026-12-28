/* Looking properly at somebody: who they are, what is on them, what you can tell, and what has happened between you.
   game.inspect is { u } for somebody in a fight, { id } for a name from the histories, or { p, who } for your own people. */
import { seatLine } from "../data/cameFrom.js";
import React from "react";
import { SERIF, T, inkOf } from "../core/theme.js";
import { NAMED } from "../data/shinobi.js";
import { CLAN_LORE } from "../data/villages.js";
import { describe } from "../data/looks.js";
import { NC } from "../data/jutsu.js";
import { faceFor, lookOf } from "../ui/figures.js";
import { homeOf } from "../world/homes.js";
import { Figure } from "../ui/look.jsx";
import { BeastPicture, nineOf } from "../ui/fxStage.jsx";
import { Bar, Chip } from "../ui/art.jsx";
import { NatureTag } from "../ui/natures.jsx";
import { Modal } from "../ui/pieces.jsx";
import { personModal } from "./person.jsx";
import { SENSES } from "../data/senses.js";
import { grade } from "../core/grades.js";
import { LEVELS, insight, known, statusOf } from "../combat/insight.js";
import { dossier } from "../world/court.js";
import { arcWant } from "../systems/arcs.js";
import { about, hiddenAge } from "../core/youth.js";
import { sensesOf } from "../combat/senses.js";
import { relState } from "../life/starts.js";
import { vName2 } from "../world/incidents.js";
import { powersOf } from "../core/growth.js";
import { firstName } from "../core/text.js";

const Lab = ({ children }) => <div className="in-lab" style={{ color: T.text }}>{children}</div>;
export function Effects({ list, empty }) {
  if (!list.length) return empty ? <p className="in-none" style={{ color: T.dim }}>{empty}</p> : null;
  return <ul className="in-fx">{list.map((s) => <li key={s.k} style={{ borderLeft: "3px solid " + (s.good ? T.good : T.bad) }}><b style={{ color: T.text }}>{s.n}{s.left && <i style={{ color: T.dim }}>{s.left}</i>}</b><span style={{ color: T.soft }}>{s.d}</span></li>)}</ul>;
}
export const Rows = ({ rows }) => <dl className="in-rows">{rows.map(([k, v]) => <div key={k}><dt style={{ color: T.dim }}>{k}</dt><dd style={{ color: k === "Nature" ? (NC[v] ? inkOf(NC[v]) : T.text) : T.text }}>{v}</dd></div>)}</dl>;

const listed = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " or " + l[l.length - 1] : l[0]);
/* the four ways you read people, and how good you are at each */
export function Senses({ s }) {
  const note = { seen: s.eye ? s.eye + ", clear to " + s.range + " tiles" : "You have no eyes for it", felt: s.sensor ? "You can do it at will" : "Only when somebody is enormous", judged: "", known: "" };
  return <ul className="in-sen">{Object.keys(SENSES).map((k) => { const v = Math.max(0, Math.min(100, s[k])); return <li key={k} data-sense={k} tabIndex={0} data-hint={SENSES[k].n + "|" + SENSES[k].d}><span style={{ color: T.text }}>{SENSES[k].n}{note[k] && <i style={{ color: T.dim }}>{note[k]}</i>}</span><Bar v={v} max={100} col={v > 0 ? T.gold : T.line} h={6} /><b style={{ color: v > 0 ? T.text : T.dim }}>{v > 0 ? grade(v) : "None"}</b></li>; })}</ul>;
}
/* the same, under how you know each thing */
export function Known({ rows }) {
  const how = [...new Set(rows.map((r) => r[2] || ""))]; if (how.length === 1 && !how[0]) return <Rows rows={rows} />;
  return how.map((h) => <div key={h} className="in-how"><span style={{ color: T.gold }}>{h ? h.charAt(0).toUpperCase() + h.slice(1) : "Plain to see"}</span><Rows rows={rows.filter((r) => (r[2] || "") === h)} /></div>);
}
const said = (m) => (m.w + m.l === 1 ? "You have fought once, in " + m.y + ". " + (m.w ? "You won." : "You did not win.") : "You have fought " + (m.w + m.l) + " times, the last in " + m.y + ". You won " + (m.w || "none") + (m.w ? " of them." : "."));
export function inspectModal(game) {
  const { modal, setModal, inspect, c, bt, accent, fileBody } = game; if (modal !== "inspect" || !inspect || !c) return null; if (!inspect.u && (inspect.n || inspect.all || inspect.p)) return personModal(game);
  const u = inspect.u ? (bt && ((bt.units || []).find((q) => q.id === inspect.u) || (inspect.u === "boss" ? bt.e : inspect.u === "hero" ? bt.p : null))) : null; const P = inspect.p; if (!u && !P && !inspect.id) return null;
  const key = inspect.id || (u && NAMED[u.key] ? u.key : null); const mine = u && (u.hero || u.side === "p" && !u.id); const foe = u && !mine && u.team !== "p" && (u.side === "e" || u.team === "e"); const lv = u ? insight(bt.p, u, c, bt) : 4; const k = u ? known(bt.p, u, c, bt) : null;
  const file = key ? (() => { try { return dossier(c, key); } catch (e) { return null; } })() : null; const met = key && (c.met || {})[key]; const name = u ? u.name : P ? P.name : file ? file.name : "";
  const look = u ? lookOf(u.side === "e" && !u.id ? { ...u, team: "e", look: u.key } : u) : P ? faceFor(c, P) : lookOf({ name, ...homeOf(c, key), team: "e", key, look: key, named: true, boss: true, lvl: (NAMED[key] || {}).lvl }); const mate = u && u.team === "p" && !mine ? (c.team || []).find((t) => t.name === u.name) : P && inspect.who === "mate" ? P : null;
  const lore = file && file.clan && CLAN_LORE[file.clan]; const title = mine ? c.rankName : inspect.who === "mate" || mate ? "Your teammate" : inspect.title || (u && u.title) || (file && file.title) || "";
  return (
    <Modal wide title="INSPECT" accent={accent} onClose={() => setModal(inspect.back || null)}>
      <div className="in-top"><div className="in-pic" style={{ borderColor: T.line }}>{nineOf(u) ? <BeastPicture id={nineOf(u)} h={190} /> : <Figure look={look} w={150} h={190} scene={foe ? "dusk" : "day"} label={name} />}</div>
        <div className="in-who"><h3 style={{ fontFamily: SERIF, color: T.text }}>{name}</h3><p style={{ color: T.soft }}>{title}{file && file.clan ? (title ? ", " : "") + "of the " + file.clan : ""}{file && file.village ? ". " + vName2(file.village) : ""}</p>
          {look.body !== "beast" && <p style={{ color: T.dim }}>{describe(look)}</p>}{(file && file.desc || u && u.desc) && <p style={{ color: T.soft, fontFamily: SERIF }}>{file ? file.desc : u.desc}</p>}
          <div className="bt-chips">{k && (k.facts.release.lv >= 2 || (u.shown || []).length > 0) && <NatureTag n={u.nature} />}{k && k.style && <span data-hint={k.style.n + "|" + k.style.d}><Chip>{k.style.n}</Chip></span>}{k && k.traits.map((t) => <span key={t.n} data-hint={t.n + "|" + t.d}><Chip col={T.blood}>{t.n}</Chip></span>)}</div></div></div>
      {u && <><Lab>Right Now</Lab><Effects list={statusOf(u)} empty="Nothing is on them." /></>}
      {k && <><Lab>What You Know</Lab><Known rows={k.rows} />
        {k.moves.length > 0 && <p className="in-p" style={{ color: T.soft }}><b style={{ color: T.text }}>Can use </b>{k.moves.join(", ")}.</p>}{k.shown.length > 0 && <p className="in-p" style={{ color: T.soft }}><b style={{ color: T.text }}>You have seen </b>{k.shown.join(", ")}.</p>}
        {foe && <p className="in-p" data-insight={lv} style={{ color: T.gold }}>{LEVELS[lv]}{k.hidden.length ? " You cannot make out " + listed(k.hidden) + "." : ""}</p>}</>}
      {mine && u.sen && <><Lab>Senses</Lab><Senses s={u.sen} /></>}
      {mine && powersOf(c).length > 0 && <p className="in-p" style={{ color: T.soft }}><b style={{ color: T.text }}>Carries </b>{powersOf(c).map((x) => x[1]).join(", ")}.</p>}
      {(() => { /* your own people: whoever is close tells you, and whoever feels chakra well knows it anyway */
        const q = mate || P; if (!q || !q.name) return null; const real = q === c.sensei ? 40 : q.age || c.age, as = hiddenAge({ name: q.name, age: real, clan: q.clan, spec: q.spec, temper: (q.mind || {}).temper, lvl: q.lvl }); if (!as) return null; const S = sensesOf(c), feel = S.felt >= 34 || S.seen >= 30, told = (q.rel || 0) >= 75;
        return <p className="in-p" data-youth={feel || told ? 1 : 0} style={{ color: T.soft }}><b style={{ color: T.text }}>Looks </b>{about(as)}{feel ? ", but is " + about(real) + ". You can feel the technique that hides it." : told ? ", but is " + about(real) + ". " + firstName(q.name) + " has told you, and hides it from everybody else." : "."}</p>; })()}
      {(met || mate || P) && <><Lab>Between You</Lab>{met && <p className="in-p" style={{ color: T.soft }}>{said(met)}{(met.saw || []).length ? " They used " + met.saw.join(", ") + "." : ""}</p>}
        {(mate || P) && <p className="in-p" style={{ color: T.soft }}>{(mate || P).per ? "People call them " + (mate || P).per + ". " : ""}{typeof (mate || P).rel === "number" ? firstName((mate || P).name) + " " + relState((mate || P).rel).d + ". " : ""}{arcWant(mate || P) ? "They want " + arcWant(mate || P) + "." : ""}{(inspect.lines || []).join(" ")}</p>}</>}
      {file && <><Lab>On Record</Lab>{fileBody(file)}</>}
      {lore && lore.seat && <p className="in-p" style={{ color: T.dim }}>{seatLine(file.clan)}</p>}
    </Modal>
  );
}
