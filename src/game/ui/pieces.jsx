/* Modal, Row, Btn and the seal panel */
import "./scenes.jsx"; /* load order: keep this line first */
import { NONE, useSpent } from "./timebar.jsx";
import React from "react";
import { MOVES } from "../data/jutsu.js";
import { FS, SKIN, T, THEME } from "../core/theme.js";
import { HAND_SEALS, SealHands } from "../battle/engine.jsx";
import { SEAL_KEYS } from "./art.jsx";
import { GIFTS, STEPS } from "../core/seals.js";

export function SealQTEPanel({ qte, answer, cancel, game, accent }) {
  const { move, sequence, index, results, picks, shown, step, left, start } = qte; const { c, setC, act, setSealQTE } = game;
  const total = sequence.length, gift = c.sealGift || "power";
  const sz = total > 6 ? 46 : 56;
  return (
    <div className="sl-rise sl-seals" style={{ padding: "4px 0" }}>
      <div className="flex items-center justify-between mb-1">
        <div style={{ color: accent, fontSize: 12, letterSpacing: ".14em" }} className="font-bold">FORM THE SEALS: {move.name.toUpperCase()}</div>
        <button onClick={cancel} style={{ color: T.dim, fontSize: 12 }} className="font-semibold px-2">Cancel</button>
      </div>
      <div className="flex items-center justify-between gap-2 mb-2" style={{ fontSize: 12 }}>
        <span style={{ color: step >= 2 ? T.gold : T.dim }} className="sl-seal-mode" data-step={step}>{STEPS[step][0]}. {shown < total ? c.name.split(" ")[0] + " remembers " + shown + " of " + total + "." : STEPS[step][1]}</span>
        <button data-do="auto-seals" disabled={qte.done} onClick={() => { setSealQTE(null); act(move); }} style={{ color: T.soft, fontSize: 12, border: "1px solid " + T.line, borderRadius: 6, padding: "1px 8px", flexShrink: 0 }} className="font-semibold">Let {c.name.split(" ")[0]} do it</button>
      </div>
      <div className="sl-seal-gifts" role="radiogroup" aria-label="What clean seals are worth">{Object.entries(GIFTS).map(([k, g]) => <button key={k} role="radio" data-gift={k} aria-checked={gift === k} disabled={!left || qte.done} data-hint={g.n + "|" + g.d} onClick={() => setC((p) => ({ ...p, sealGift: k }))} style={{ border: "1px solid " + (gift === k && left ? T.gold : T.line), color: gift === k && left ? T.text : T.dim, background: gift === k && left ? T.gold + "22" : T.panel }}>{g.n}</button>)}<span style={{ color: T.dim }}>{left ? "if every seal is right. " + left + " left this fight" : "No extras left this fight. It still counts as practice"}</span></div>
      <div className="flex items-center gap-1.5 mb-3 flex-wrap sl-seal-seq">
        {sequence.map((s, i) => {
          const done = i < results.length;
          const good = done && results[i];
          const cur = i === index && !qte.done;
          const show = done ? picks[i] : i >= shown ? null : s.id; /* they remember them in order */
          return (
            <div key={i} className="sl-seal-step" data-seal={show || ""} data-state={done ? (good ? "good" : "bad") : cur ? "current" : "todo"}
              style={{ width: sz, height: sz, borderRadius: 9, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
                background: done ? (good ? T.good + "1c" : T.bad + "1c") : cur ? accent + "1c" : T.panel,
                border: (cur ? 2 : 1) + "px solid " + (done ? (good ? T.good : T.bad) : cur ? accent : T.line), opacity: i < start ? 0.55 : !done && !cur ? 0.75 : 1 }}>
              {show ? <SealHands id={show} size={sz - 4} title={(HAND_SEALS.find((x) => x.id === show) || {}).n} /> : <span style={{ color: cur ? accent : T.dim, fontSize: 18, fontWeight: 800 }}>?</span>}
              {done && <span style={{ position: "absolute", top: 1, right: 4, fontSize: 12, fontWeight: 900, color: good ? T.good : T.bad }}>{good ? "✓" : "✕"}</span>}
            </div>
          );
        })}
      </div>
      <div className="grid gap-1.5 sl-seal-palette" style={{ gridTemplateColumns: "repeat(6, minmax(0, 1fr))", opacity: qte.done ? .5 : 1, pointerEvents: qte.done ? "none" : "auto" }}>
        {HAND_SEALS.map((s, i) => (
          <button key={s.id} onClick={() => answer(s.id)} disabled={qte.done} aria-label={s.n + " seal"} title={s.n}
            className="sl-seal-btn" data-seal={s.id}
            style={{ background: T.panel, border: "1px solid " + T.line, borderRadius: 9, position: "relative", padding: "2px 0 3px", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span style={{ position: "absolute", top: 2, left: 5, fontSize: 12, color: T.dim, fontWeight: 700 }}>{SEAL_KEYS[i]}</span>
            <span style={{ position: "absolute", top: 2, right: 5, fontSize: 12, color: T.dim }}>{s.k}</span>
            <div style={{ width: "100%", maxWidth: 74, aspectRatio: "1 / 1" }}><SealHands id={s.id} size="100%" /></div>
          </button>
        ))}
      </div>
      <div style={{ color: T.dim, fontSize: 12, marginTop: 8 }}>
        {qte.done ? (results.every(Boolean) ? (qte.gift ? "Every seal right. " + GIFTS[qte.gift].n + "." : "Every seal right.") : "Not quite, so " + c.name.split(" ")[0] + " finished it as they usually would.") : "Seal " + Math.min(index + 1, total) + " of " + total + ". Tap the hands, or press 1–9, 0, −, =." + (start ? " The faded ones are already done." : "")}
      </div>
    </div>
  );
}

/* A window's contents can also be shown as part of a page: wrap them in <InTab.Provider value> and the window
   around them is left out. That is how the tabs on the Character page and the windows stay the same thing. */
export const InTab = React.createContext(false);
/* every open window, the one on top last. Esc closes that one, Tab stays inside it, and closing gives the focus back */
const OPEN = [];
const LIVE = 'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]';
const words = (el) => ((el && (el.getAttribute("aria-label") || el.innerText)) || "").trim().slice(0, 60);
export function useDialog(onClose) {
  const ref = React.useRef(null), shut = React.useRef(onClose); shut.current = onClose;
  React.useEffect(() => {
    const me = { ref }, from = document.activeElement, was = words(from); OPEN.push(me);
    if (ref.current && !ref.current.contains(document.activeElement)) ref.current.focus({ preventScroll: true });
    const key = (e) => {
      if (OPEN[OPEN.length - 1] !== me || !ref.current) return;
      if (e.key === "Escape" && !e.defaultPrevented && shut.current) { e.preventDefault(); shut.current(); return; }
      if (e.key !== "Tab") return;
      const l = [...ref.current.querySelectorAll(LIVE)].filter((x) => x.offsetParent !== null); if (!l.length) { e.preventDefault(); return; }
      const at = document.activeElement, first = l[0], last = l[l.length - 1];
      if (!ref.current.contains(at) || (e.shiftKey ? at === first || at === ref.current : at === last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key); const i = OPEN.indexOf(me); if (i >= 0) OPEN.splice(i, 1);
      setTimeout(() => { if (OPEN.length || (document.activeElement && document.activeElement !== document.body)) return; const back = from && from.isConnected && from !== document.body ? from : was ? [...document.querySelectorAll("button")].find((b) => words(b) === was) : null; if (back) back.focus({ preventScroll: true }); }, 0);
    };
  }, []);
  return ref;
}
export function Modal(p) { return React.useContext(InTab) ? <div className="in-tab">{p.children}</div> : <Sheet {...p} />; }
function Sheet({ title, accent, onClose, children, wide, huge }) {
  const key = accent || SKIN.key, ref = useDialog(onClose);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 sl-in"
      style={{ background: THEME.light ? "rgba(90,74,44,.55)" : "rgba(3,4,7,.82)", backdropFilter: "blur(4px)", overscrollBehavior: "contain" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : undefined}
        style={{
          outline: "none", ...(huge ? { maxWidth: 1190 } : {}), background: "linear-gradient(180deg," + T.panel + " 0%," + T.ink + " 34%," + T.ink + " 100%)",
          border: "1px solid " + T.line, maxHeight: "calc(min(88dvh, 900px) / var(--zoom, 1))",
          boxShadow: "0 -1px 0 " + key + "55 inset, 0 24px 60px rgba(0,0,0,.6), 0 0 90px " + SKIN.glow,
        }}
        className={"sl-rise sl-modal-sheet w-full " + (wide ? "sm:max-w-2xl" : "sm:max-w-lg") + " rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden"}>
        <div aria-hidden style={{ height: 2, background: "linear-gradient(90deg," + key + ", transparent 70%)" }} />
        <div style={{ borderBottom: "1px solid " + T.line, background: "linear-gradient(180deg," + T.panel2 + "," + T.ink + ")" }} className="px-3 py-2.5 flex justify-between items-center gap-3 shrink-0">
          <button onClick={onClose} aria-label="Back"
            style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text, borderRadius: 8 }}
            className="px-3 py-2 text-xs font-bold shrink-0">← Back</button>
          <div style={{ letterSpacing: ".18em", color: accent, fontSize: 12, fontWeight: 700 }} className="truncate text-right">{title}</div>
        </div>
        <div className="p-4 sl-scroll" style={{ overflowY: "auto", WebkitOverflowScrolling: "touch", minHeight: 0 }}>
          {children}
          <button onClick={onClose} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text, borderRadius: 10 }}
            className="w-full mt-5 py-3 text-sm font-bold">← Back</button>
        </div>
      </div>
    </div>
  );
}


/* rows that can be pressed first; the ones that cannot fold away under them, each still saying why */
export function Fold({ children, k, n = "Not available yet" }) {
  const flat = (x) => React.Children.toArray(x).flatMap((c) => (c && c.type === React.Fragment ? flat(c.props.children) : [c])); const l = flat(children); const off = l.filter((c) => c && c.props && c.props.disabled && !c.props.plain); const on = l.filter((c) => !off.includes(c));
  return <>{on}{off.length > 0 && <details className="sp-later" data-later={k || ""}><summary style={{ color: T.soft }}>{n} ({off.length})</summary><div style={{ marginTop: 8 }}>{off}</div></details>}</>;
}

export function Btn({ children, onClick }) {
  return <button onClick={onClick} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text, borderRadius: 8 }} className="px-3 py-2.5 text-xs font-semibold text-left">{children}</button>;
}

/* every tap leaves a mark where the finger landed */
export function useRipple() {
  return React.useCallback((ev) => {
    const el = ev.currentTarget;
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect();
    const sp = document.createElement("span");
    sp.className = "sl-ripple";
    sp.style.left = (ev.clientX - r.left) + "px";
    sp.style.top = (ev.clientY - r.top) + "px";
    el.appendChild(sp);
    setTimeout(() => { try { el.removeChild(sp); } catch (e) {} }, 560);
  }, []);
}


/* time: whose time it takes. With none left it says so and cannot be pressed */
/* plain: nothing to press, only something to read, and it does not look switched off */
/* a choice in a scene or a decision, with the reason it is there or a warning about what it breaks */
export function Option({ note, tone, ...rest }) {
  if (!note) return <Row tone={tone} {...rest} />; const col = note.k === "break" ? T.bad : T.gold;
  return <div className="opt" data-option={note.k}><span className="opt-n" style={{ color: col }}>{note.k === "break" ? "⚠ " : "◆ "}{note.t}</span><Row tone={col} {...rest} /></div>;
}
/* one of several settings, of which exactly one is on. The one in use is the bright one */
export function Choice({ label, sub, on, onClick, ...rest }) {
  return <button role="radio" aria-checked={on} className="cho" onClick={() => { if (!on) onClick(); }} {...rest} style={{ background: on ? SKIN.key + "22" : T.panel, border: "1px solid " + (on ? SKIN.key : T.line), color: T.text }}><span><b>{label}</b>{sub && <span style={{ color: T.soft }}>{sub}</span>}</span><i aria-hidden style={{ color: SKIN.key, borderColor: on ? SKIN.key : T.dim }}>{on ? "✓" : ""}</i></button>;
}
export function Row({ label, sub, right: right0, onClick, disabled: off, tone, time, plain }) {
  const spent = useSpent(time) && !off; const disabled = off || spent, right = spent ? NONE[time] : right0;
  const ripple = useRipple();
  const edge = tone || SKIN.key;
  if (plain) return <div className="rw-plain" data-skill={typeof label === "string" && MOVES[label] ? label : undefined} style={{ border: "1px solid " + T.line, borderLeft: "3px solid " + edge, background: T.panel }}><span className="min-w-0"><b style={{ color: T.text }}>{label}</b>{sub && <span style={{ color: T.soft }}>{sub}</span>}</span>{right0 && <span className="rw-r" style={{ color: T.gold }}>{right0}</span>}</div>;
  const row = (
    <button onClick={(e) => { if (!disabled) { ripple(e); onClick && onClick(e); } }} disabled={disabled}
      style={{
        position: "relative", overflow: "hidden", color: disabled ? T.dim : edge,
        /* glass: the accent bleeds in from the top-left corner and falls away to
           near-black at the bottom right, so every row has a light source */
        background: disabled
          ? "linear-gradient(180deg, rgba(255,255,255,.015), rgba(0,0,0,.28))"
          : "linear-gradient(143deg," + edge + "1f 0%," + T.s1 + " 22%," + T.s0 + " 55%, rgba(0,0,0,.36) 100%)",
        border: "1px solid " + (disabled ? "rgba(255,255,255,.05)" : edge + "44"),
        boxShadow: disabled ? "none"
          : "inset 0 1px 0 " + T.edgeHi + ", inset 0 -1px 0 rgba(0,0,0,.55), inset 3px 0 0 -1px " + edge + "77, 0 6px 20px " + T.shadow + ", 0 0 22px -12px " + edge,
        opacity: disabled ? 0.82 : 1, borderRadius: 13,
        cursor: disabled ? "not-allowed" : "pointer", minHeight: 56,
      }}
      className={"sl-row w-full text-left px-3.5 py-3 mb-2 flex justify-between items-center gap-3" + (disabled ? "" : " sl-card3")}>
      <span className="min-w-0 flex items-center gap-2.5" style={{ position: "relative" }}>
        {!disabled && <span aria-hidden style={{ width: 3, alignSelf: "stretch", borderRadius: 99, background: edge, minHeight: 24, boxShadow: "0 0 10px " + edge + "88" }} />}
        <span className="min-w-0">
          <span className="block font-semibold" style={{ color: disabled ? T.dim : T.text, letterSpacing: ".01em", fontSize: FS(13, 15) }}>{label}</span>
          {sub && <span className="block mt-0.5" style={{ color: disabled ? T.dim : T.soft, lineHeight: 1.35, fontSize: FS(12, 12.5) }}>{sub}</span>}
        </span>
      </span>
      {right && <span style={{ color: disabled ? T.dim : T.gold, fontVariantNumeric: "tabular-nums", position: "relative", fontSize: FS(12, 12) }} className="whitespace-nowrap font-bold">{right}</span>}
    </button>
  );
  /* any row named after a technique explains it on hover, without being asked */
  return typeof label === "string" && MOVES[label] ? <div data-skill={label}>{row}</div> : row;
}
