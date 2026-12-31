/* If a screen ever fails to draw, the life is not lost: this stands in for a blank page. */
import React from "react";
import { rawSave, restoreSpare, spareText } from "../core/save.js";
import { noteError } from "../core/errors.js";
import { askReport } from "../core/now.js";

const wrap = { minHeight: "100dvh", background: "#05060a", color: "#f0ece2", fontFamily: "Georgia,'Times New Roman',serif", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 };
const btn = (main) => ({ display: "block", width: "100%", textAlign: "left", padding: "14px 16px", marginTop: 10, borderRadius: "var(--rad, 12px)", border: "1px solid " + (main ? "#e2b24a" : "#232b38"), background: main ? "#e2b24a" : "#11151d", color: main ? "#08090d" : "#f0ece2", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" });

export class CrashGuard extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }

  static getDerivedStateFromError(err) { return { err }; }

  componentDidCatch(err, info) { noteError("a page", err); console.error("screen failed", err, info && info.componentStack); }

  save() {
    const raw = rawSave(); if (!raw) return;
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([raw], { type: "application/json" })); a.download = "shinobi-life-save.json"; a.click();
  }

  render() {
    const { err } = this.state;
    if (!err) return this.props.children;
    return (
      <div style={wrap} className="sl-crash">
        <div style={{ maxWidth: 520 }}>
          <div style={{ color: "#e2b24a", letterSpacing: ".3em", fontSize: 12, fontWeight: 700 }}>THE SCROLL TORE</div>
          <h1 style={{ fontSize: 30, margin: "8px 0" }}>Something on that screen could not be drawn.</h1>
          <p style={{ color: "#b0b9c6", lineHeight: 1.5 }}>Your life was saved before it happened. Carrying on takes you back to Home, exactly where you were.</p>
          <button style={btn(true)} onClick={() => window.location.reload()}>Carry on</button>
          {spareText() && <button style={btn()} onClick={() => { if (restoreSpare()) window.location.reload(); }}>Go back to before the last year turned (if carrying on brings you here again)</button>}
          <button style={btn()} data-do="crash-report" onClick={() => askReport("broken")}>Report it</button>
          <button style={btn()} onClick={() => this.save()}>Download this life as a file</button>
          <pre style={{ color: "#828c9c", fontSize: 12, whiteSpace: "pre-wrap", marginTop: 16 }}>{String((err && err.message) || err)}</pre>
        </div>
      </div>
    );
  }
}
