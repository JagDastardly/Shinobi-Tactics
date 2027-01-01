/* When something cannot be drawn, only that is left out, and the rest of the game goes on. The last wall behind it is ui/crash.jsx, for the whole screen.
     <Safe instead={…}>…</Safe>   a picture. If it fails, its place stays empty, or shows what is in instead
     <SafePage at say>…</SafePage>   what is inside a window or on a page. If it fails, it says so, and can be closed like every other. at: what it shows. When that changes, it tries again. say: what one can do now, if there is nothing to close
     pagesOf(game)                gives back page(f, drop): f(game), for a window that a function makes. If that fails, there is a small window that says so. drop: what it was waiting for (DROP)
   Every error is kept for a report (core/errors.js). With another key they try again. */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { noteError } from "../core/errors.js";
import { askReport } from "../core/now.js";

export class Safe extends React.Component {
  constructor(p) { super(p); this.state = { off: false }; }

  static getDerivedStateFromError() { return { off: true }; }

  componentDidCatch(e) { noteError("a picture", e); console.error("a picture", e); }

  render() { return this.state.off ? this.props.instead || null : this.props.children; }
}
/* a component that is a picture, with Safe around it */
export const safe = (C) => { const S = (p) => <Safe><C {...p} /></Safe>; S.displayName = "safe"; return S; };

export const Broken = ({ onClose, say }) => <div data-broken role="alert" style={{ padding: "22px 20px", color: T.text, fontFamily: SERIF }}>
  <b style={{ fontSize: 21 }}>This page could not be drawn.</b><p style={{ color: T.soft, margin: "8px 0 14px", lineHeight: 1.5 }}>{say || "Your life is saved, and everything else still works. You can close this page and go on."} A report helps to repair it.</p>
  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{onClose && <button type="button" data-do="broken-close" onClick={onClose} style={{ minHeight: 42, padding: "0 18px", borderRadius: 6, border: "1px solid " + T.gold, background: T.gold + "22", color: T.text, font: "inherit", cursor: "pointer" }}>Close</button>}<button type="button" data-do="broken-report" onClick={() => askReport("broken")} style={{ minHeight: 42, padding: "0 18px", borderRadius: 6, border: "1px solid " + T.line, background: "transparent", color: T.text, font: "inherit", cursor: "pointer" }}>Report it</button></div></div>;
export class SafePage extends React.Component {
  constructor(p) { super(p); this.state = { off: false, at: p.at }; }

  static getDerivedStateFromError() { return { off: true }; }

  static getDerivedStateFromProps(p, s) { return p.at === s.at ? null : { off: false, at: p.at }; }

  componentDidCatch(e) { noteError("a page", e); console.error("a page", e); }

  render() { return this.state.off ? <Broken onClose={this.props.onClose} say={this.props.say} /> : this.props.children; }
}
const OVER = { position: "fixed", inset: 0, zIndex: 940, background: "rgba(4,5,8,.72)", display: "grid", placeItems: "center", padding: 16 };
const Window = ({ onClose }) => <div style={OVER} className="sl-broken"><div style={{ background: T.ink, border: "1px solid " + T.line, borderRadius: 12, maxWidth: 480 }}><Broken onClose={onClose} /></div></div>;
/* a window over the page, with whatever it shows. at: what is open. When that changes, it tries again */
class SafeWindow extends React.Component {
  constructor(p) { super(p); this.state = { off: false, at: p.at }; }

  static getDerivedStateFromError() { return { off: true }; }

  static getDerivedStateFromProps(p, s) { return p.at === s.at ? null : { off: false, at: p.at }; }

  componentDidCatch(e) { noteError("a page", e); console.error("a page", e); }

  render() { return this.state.off ? <Window onClose={() => { this.props.onClose(); this.setState({ off: false }); }} /> : this.props.children; }
}
export const pagesOf = (game) => (f, drop) => {
  const close = () => { game.setModal(null); if (drop) { if (drop.length > 1) drop(null, game); else game.commit((c) => { drop(c); }); } }; let el = null;
  try { el = f(game); } catch (e) { noteError("a page", e); console.error("a page", e); return <Window onClose={close} />; }
  return el ? <SafeWindow at={game.modal} onClose={close}>{el}</SafeWindow> : null;
};
/* What a window that comes by itself is waiting for. If it cannot be drawn, this is taken away, so that it does not come again at once. (c) => changes the life, (c, game) => something outside of it */
export const DROP = {
  scene: (c) => { c.scenes = (c.scenes || []).slice(1); c.sceneOut = null; }, dilemma: (c) => { c.dilemma = null; }, broadcast: (c) => { c.broadcast = null; }, hit: (c) => { c.hit = null; }, raid: (c) => { c.raid = null; }, cuts: (c) => { c.cuts = []; }, hunt: (c) => { c.hunt = null; }, chunin: (c) => { c.chunin = null; }, trial: (c) => { c.trial = null; }, last: (c) => { delete c.last; }, films9: (c) => { delete c.films9; }, investiture: (c) => { c.investiture = null; },
  film: (c, game) => game.setFilm(null), drill: (c, game) => game.setDrill(null), cut: (c, game) => { game.setCut(null); game.commit((x) => { delete x.cutAsk; }); }, quest: (c, game) => game.setQuest(null), arrival: (c, game) => game.setArrival(null),
};
