/* Reporting something, at any time and from any window: a narrow tab on the left edge, which says what it is when you point at it, and the key F8 (docs/FEEDBACK.md).
   It stands beside the game and not in it (src/main.jsx), so it opens over every window and every fight, changes nothing there, and still works when a page of the game is broken.
     the game adds    core/snapshot.js, and a picture of the page (ui/pagePicture.js), both from the moment in which it was opened
     the texts        core/reportText.js
     what is asked    data/reports.js, with what we know already
   Nothing is sent by itself. The player sees everything, and decides where it goes */
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T, THEME, UI, onGold } from "../core/theme.js";
import { REPORT, now } from "../core/now.js";
import { onError } from "../core/errors.js";
import { VERSION, snapshot } from "../core/snapshot.js";
import { asFile, fileName, forRelay, github, short } from "../core/reportText.js";
import { KINDS, RELAY, soundsLike } from "../data/reports.js";
import { pagePicture } from "./pagePicture.js";
import { useTips } from "./tips.jsx";

const DRAFT = "shinobiLife.report", kept = () => { try { return JSON.parse(sessionStorage.getItem(DRAFT) || "null") || {}; } catch (e) { return {}; } }, keep = (v) => { try { if (v) sessionStorage.setItem(DRAFT, JSON.stringify(v)); else sessionStorage.removeItem(DRAFT); } catch (e) { /* only until the page is closed */ } };
const save = (href, name) => { const a = document.createElement("a"); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { const t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;left:-999px"; document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e2) { /* the browser does not want it */ } t.remove(); return ok; } }
const CSS = `
.rp-tab{position:fixed;left:0;top:54%;z-index:480;display:flex;align-items:center;height:50px;padding:0;border:1px solid #a8926a;border-left:0;border-radius:0 7px 7px 0;background:#eadfc3;color:#3a2d1c;font-weight:700;font-size:13px;cursor:pointer;opacity:.55;box-shadow:0 3px 10px rgba(0,0,0,.35);transition:opacity .15s}
.rp-tab b{width:14px;text-align:center}.rp-tab span{max-width:0;overflow:hidden;white-space:nowrap;transition:max-width .18s,padding .18s}
.rp-tab:hover,.rp-tab:focus-visible{opacity:1}.rp-tab:hover span,.rp-tab:focus-visible span{max-width:150px;padding:0 12px 0 4px}
.rp-tab i{position:absolute;right:-5px;top:-5px;width:11px;height:11px;border-radius:50%;background:#c2412d;border:2px solid #eadfc3}
.rp-bg{position:fixed;inset:0;z-index:490;display:flex;align-items:center;justify-content:center;padding:14px}
.rp{width:100%;max-width:980px;max-height:calc(100dvh - 28px);display:flex;flex-direction:column;border-radius: var(--rad, 16px);overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.6);outline:none}
.rp header{display:flex;align-items:center;gap:12px;padding:12px 16px}.rp header b{letter-spacing:.2em;font-size:13px}.rp header span{font-size:13px}.rp header button{margin-left:auto;width:36px;height:36px;border-radius: var(--rad, 9px);font-size:18px;cursor:pointer}
.rp-in{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px;padding:14px 16px;overflow:auto}
.rp-k{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.rp-k button{text-align:left;padding:9px 11px;border-radius: var(--rad, 10px);cursor:pointer}.rp-k b{display:block;font-size:14px}.rp-k span{display:block;font-size:12.5px;line-height:1.4;margin-top:2px}
.rp label.q{display:block;font-size:14px;font-weight:700;margin-top:10px}.rp textarea{display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:9px 11px;border-radius: var(--rad, 10px);font-weight:400;font-size:14.5px;line-height:1.5;font-family:inherit;resize:vertical;min-height:74px}
.rp-n{padding:8px 11px;border-radius: var(--rad, 10px);margin-top:10px;font-size:13.5px;line-height:1.45}.rp-n p{margin:2px 0 0}.rp-n em{font-style:normal;font-size:12px;font-weight:700;float:right;margin-left:10px}
.rp-t{font-size:13.5px;line-height:1.5;margin:10px 0 0}.rp figure{margin:0}.rp figure img,.rp-no{width:100%;border-radius: var(--rad, 10px);display:block}.rp-no{aspect-ratio:3/2;display:grid;place-items:center;font-size:13px;text-align:center;padding:10px;box-sizing:border-box}
.rp dl{margin:6px 0 0;font-size:13px;line-height:1.45}.rp dt{float:left;clear:left;width:74px}.rp dd{margin:0 0 3px 80px;overflow-wrap:anywhere}.rp h3{font-size:13px;letter-spacing:.08em;margin:14px 0 0}
.rp-c{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;line-height:1.4;margin-top:10px;cursor:pointer}.rp-c input{margin-top:3px}
.rp footer{padding:12px 16px 14px}.rp-b{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}.rp-b button{padding:9px 12px;border-radius: var(--rad, 10px);text-align:left;cursor:pointer}.rp-b button:disabled{cursor:default;opacity:.5}.rp-b b{display:block;font-size:14.5px}.rp-b span{display:block;font-size:12.5px;margin-top:1px}.rp-s{min-height:20px;margin:8px 0 0;font-size:14px;line-height:1.4}
@media (max-width:760px){.rp-in{grid-template-columns:1fr}.rp-b{grid-auto-flow:row}.rp-tab{top:46%}}`;
const TAG = { known: "We know about this", later: "Planned", meant: "Meant to be so" };

function Sheet({ on, close }) {
  const d = useRef(kept()).current, [kind, setKind] = useState(on.kind || d.kind || "broken"), [a, setA] = useState(d.a || ""), [b, setB] = useState(d.b || ""), [story, setStory] = useState(true), [life, setLife] = useState(true), [said, say] = useState(null), box = useRef(null), first = useRef(null);
  const K = KINDS[kind], r = { kind, a, b, snap: on.snap, story }, ok = a.trim().length > 3, like = soundsLike(a + " " + b), g = now.game, c = g && g.c, line = { border: "1px solid " + T.line }, field = { background: T.panel, color: T.text, ...line };
  useEffect(() => { keep(a || b ? { kind, a, b } : null); }, [kind, a, b]);
  useEffect(() => { if (first.current) first.current.focus({ preventScroll: true }); }, []);
  /* the game behind it does not hear what is typed here */
  useEffect(() => { const key = (e) => { const el = box.current; if (!el) return; if (e.key === "Escape" || e.key === "F8") { e.preventDefault(); e.stopImmediatePropagation(); close(); return; } if (e.key === "Tab") { const l = [...el.querySelectorAll("button:not([disabled]),textarea,input")], i = l.indexOf(document.activeElement); if (i < 0 || (e.shiftKey ? i === 0 : i === l.length - 1)) { e.preventDefault(); (e.shiftKey ? l[l.length - 1] : l[0]).focus(); } } e.stopPropagation(); }; window.addEventListener("keydown", key, true); return () => window.removeEventListener("keydown", key, true); }, [close]);
  const doCopy = async () => say((await copy(short(r))) ? ["Copied. Paste it wherever you talk about the game, for example on Discord.", 1] : ["Your browser does not allow copying. Save it as a file instead.", 0]);
  const doFile = () => { const u = URL.createObjectURL(new Blob([asFile(r, life && c ? { c, log: g.log || [] } : null, on.pic && on.pic.url)], { type: "application/json" })); save(u, fileName("json")); setTimeout(() => URL.revokeObjectURL(u), 4000); say(["Saved. You can give the file to somebody" + (life && c ? ", and they can open your life with “Bring in a file.”" : "."), 1]); };
  const doSend = async () => { say(["Sending …", 1]); try { const x = await fetch(RELAY, { method: "POST", headers: { "Content-Type": "text/plain" }, body: forRelay(r) }), v = await x.json(); if (!x.ok || !v.ok) throw new Error(v.why || "no"); say([(v.same ? "Somebody has reported this before, and yours was added to it. " : "Thank you. ") + "It is number " + v.n + "." + (v.newest && v.newest !== VERSION ? " There is a newer version, " + v.newest + ". It may be mended there." : ""), 1]); setA(""); setB(""); } catch (e) { say(["It could not be sent. Copy it instead, or save it as a file.", 0]); } };
  const big = (k, n, t, f, main) => <button key={k} type="button" data-do={k} disabled={!ok} onClick={f} style={main ? { background: T.gold, color: onGold(), border: "1px solid " + T.gold } : { background: T.panel2, color: T.text, ...line }}><b>{n}</b><span style={{ color: main ? onGold() : T.soft }}>{t}</span></button>;
  return <div className="rp-bg" data-report style={{ background: THEME.light ? "rgba(70,56,30,.55)" : "rgba(3,4,7,.78)", fontFamily: UI }} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
    <section ref={box} className="rp" role="dialog" aria-modal="true" aria-label="Report something" tabIndex={-1} style={{ background: T.ink, color: T.text, ...line }}>
      <header style={{ borderBottom: "1px solid " + T.line, background: T.panel2 }}><b style={{ color: T.gold }}>REPORT SOMETHING</b><span style={{ color: T.soft }}>Shinobi Tactics {VERSION}</span><button type="button" aria-label="Close" data-do="report-close" onClick={close} style={{ background: "transparent", color: T.text, ...line }}>×</button></header>
      <div className="rp-in"><div>
        <div className="rp-k" role="radiogroup" aria-label="What is it about?">{Object.entries(KINDS).map(([k, v]) => <button key={k} type="button" role="radio" aria-checked={kind === k} data-kind={k} onClick={() => setKind(k)} style={{ background: kind === k ? T.gold + "22" : T.panel, color: T.text, border: "1px solid " + (kind === k ? T.gold : T.line) }}><b>{v.n}</b><span style={{ color: T.soft }}>{v.d}</span></button>)}</div>
        <label className="q">{K.a[0]}<textarea ref={first} data-report-a value={a} maxLength={3000} placeholder={"For example: " + K.a[1]} onChange={(e) => { setA(e.target.value); say(null); }} style={field} /></label>
        <label className="q">{K.b[0]}<textarea data-report-b value={b} maxLength={2000} placeholder={"For example: " + K.b[1]} onChange={(e) => setB(e.target.value)} style={field} /></label>
        {kind === "idea" && <p className="rp-t" style={{ color: T.soft }}>The game wants to be easy to begin and deep for whoever looks closer, and everything new has to belong together with what is there. That is why it helps most to know what you wanted to do.</p>}
        {like.map((k) => <div key={k.id} className="rp-n" data-known={k.id} style={{ background: T.panel, borderLeft: "3px solid " + T.gold }}><em style={{ color: T.gold }}>{TAG[k.s]}</em><b>{k.t}</b><p style={{ color: T.soft }}>{k.d}</p></div>)}
      </div><div>
        <figure>{on.pic && on.pic.url ? <img src={on.pic.url} alt="The page as it looked when you opened this" style={line} /> : <div className="rp-no" style={{ background: T.panel, color: T.soft, ...line }}>{on.pic === undefined ? "Taking a picture of the page …" : "This browser cannot take a picture of the page. A screenshot helps just as well."}</div>}</figure>
        {on.pic && on.pic.url && <p className="rp-t" style={{ color: T.soft }}><button type="button" data-do="report-picture" onClick={() => { save(on.pic.url, fileName("jpg")); say(["Saved. You can drag the picture into Discord or into the form on GitHub.", 1]); }} style={{ background: T.panel2, color: T.text, borderRadius: "var(--rad, 8px)", padding: "5px 11px", fontWeight: 700, cursor: "pointer", marginRight: 9, ...line }}>Save the Picture</button>It shows the page as it was when you opened this.</p>}
        <h3 style={{ color: T.gold }}>THE GAME ADDS</h3><dl>{on.snap.facts.map((f) => <React.Fragment key={f.k}><dt style={{ color: T.dim }}>{f.n}</dt><dd style={{ color: T.soft }}>{f.v}</dd></React.Fragment>)}</dl>
        {on.snap.story.length > 0 && <label className="rp-c"><input type="checkbox" data-do="report-story" checked={story} onChange={(e) => setStory(e.target.checked)} /><span>The last {on.snap.story.length} lines of my story</span></label>}
        {c && <label className="rp-c"><input type="checkbox" data-do="report-life" checked={life} onChange={(e) => setLife(e.target.checked)} /><span>My life, if I save this as a file. Then somebody else can look at the same situation.</span></label>}
      </div></div>
      <footer style={{ borderTop: "1px solid " + T.line }}><div className="rp-b">{RELAY && big("report-send", "Send It", "You need no account", doSend, true)}{big("report-copy", "Copy the Report", "To paste it on Discord", doCopy, !RELAY)}{big("report-github", "Open on GitHub", "You need an account there", () => { window.open(github(r), "_blank", "noopener,noreferrer"); say(["The form has opened in another window, already filled in.", 1]); })}{big("report-file", "Save as a File", "With everything in it", doFile)}</div>
        <p className="rp-s" role="status" style={{ color: said ? (said[1] ? T.good : T.bad) : T.soft, fontFamily: SERIF }}>{said ? said[0] : ok ? "Nothing is sent by itself. You choose where it goes." : "Write at least one sentence first."}</p></footer>
    </section></div>;
}
export function ReportRoot() {
  const s = useTips(), [on, setOn] = useState(null), [dot, setDot] = useState(false), live = useRef(null); live.current = on;
  useEffect(() => onError(() => setDot(true)), []);
  const close = React.useCallback(() => setOn(null), []);
  useEffect(() => {
    const open = (kind) => { if (live.current) return; const snap = snapshot(now.game), me = { snap, kind, pic: undefined }; setOn(me); setDot(false); pagePicture().then((pic) => setOn((o) => (o && o.snap === snap ? { ...o, pic } : o))); };
    const key = (e) => { if (e.key === "F8" && !e.repeat) { e.preventDefault(); if (live.current) close(); else open(); } }, ask = (e) => open(e.detail);
    window.addEventListener("keydown", key); window.addEventListener(REPORT, ask); return () => { window.removeEventListener("keydown", key); window.removeEventListener(REPORT, ask); };
  }, [close]);
  return <><style>{CSS}</style>
    {s.flag && !on && <button type="button" className="rp-tab" data-do="report" aria-label="Report something" title={dot ? "The game has noticed an error. You can report it (F8)" : undefined} onClick={() => window.dispatchEvent(new CustomEvent(REPORT))} style={{ fontFamily: UI }}><b aria-hidden>!</b><span>Report something</span>{dot && <i aria-hidden />}</button>}
    {on && <Sheet on={on} close={close} />}</>;
}
