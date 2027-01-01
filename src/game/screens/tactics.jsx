/* The tactics screen: the board, whose turn it is, and what they can do.
   The rules are in tactics/. This decides what is lit up, and when the next thing happens. */
import { ORDERS, cloneCost, countsFor, isClones } from "../combat/clones.js";
import { specOf } from "../ui/jutsuFx.js";
import { airWord, deedOf, shortOf, wordsOf, zoneWord } from "../data/deeds.js";
import { BeastFace, nineOf } from "../ui/fxStage.jsx";
import React, { useLayoutEffect, useEffect, useMemo, useRef, useState } from "react";
import { canYield, eyesOpen, fallNow } from "../actions/battle.js";
import { REACTIONS } from "../combat/effects.js";
import { FS, SERIF, T, THEME } from "../core/theme.js";
import { MOVES, NC } from "../data/jutsu.js";
import { ROLES, rolesOf } from "../data/skillRoles.js";
import { FORMS, lasting } from "../battle/forms.js";
import { formAs } from "../combat/cloak.js";
import { isMatch } from "../systems/toll.js";
import { FormBtn, deadly, tollOf } from "../ui/lastGate.jsx";
import { GateLadder } from "../ui/gateLadder.jsx";
import { gateOf } from "../combat/gates.js";
import { CAT_ORDER, catInfo, catOf } from "../battle/skills.js";
import { restsNow, shutNow } from "../data/rests.js";
import { FOCUS, isBig, kaiChance, rulesOf } from "../combat/fight.js";
import { readLevel } from "../combat/foe.js";
import { LEVELS, known, knowsNature, statusOf } from "../combat/insight.js";
import { Effects, Rows } from "../modals/inspect.jsx";
import { NatureTag, Versus } from "../ui/natures.jsx";
import { GROUND, seenOf } from "../combat/rules.js";
import { fightable } from "../combat/loadout.js";
import { techSlots } from "../core/slots.js";
import { TERRAIN, alive, at, canStop, reach, stand, unitAt } from "../tactics/board.js";
import { mapById } from "../tactics/maps.js";
import { THROW, aimOf, covers, inRange, shapeText } from "../tactics/shapes.js";
import * as G from "../tactics/battle.js";
import { heroList, takeTurn, think } from "../tactics/ai.js";
import { blocked, extraMove, reachOf } from "../tactics/steps.js";
import { beastOf } from "../actions/battle.js";
import { WADE, bindOdds, canBind, canLift, moveOf, questText, skyOf } from "../tactics/field.js";
import { lookOf } from "../ui/figures.js";
import { describe } from "../data/looks.js";
import { Face, Figure } from "../ui/look.jsx";
import { makeBoard } from "../ui/boardCanvas.js";
import { Bar, Chip, ON } from "../ui/art.jsx";
import { SealQTEPanel, Sure } from "../ui/pieces.jsx";
import { FaceOff, Result } from "./battle.jsx";
import { firstName } from "../core/text.js";

const PREF = "shinobiLife.tactics.v1";
const readPref = () => { try { return JSON.parse(localStorage.getItem(PREF) || "{}") || {}; } catch (e) { return {}; } };
const key = (x, y) => x + "," + y;
const teamCol = (u) => (u.hero ? T.gold : u.team === "p" ? T.ck : u.boss ? T.blood : T.bad);
/* on the board itself, which is dark in every theme */
const ringCol = (u) => (u.hero ? "#ffd166" : u.team === "p" ? "#6fc3ff" : u.boss ? "#ff5b4a" : "#e08a6a");

/* what anybody has on them */
function Card({ u, b, c, sub, plan, onLook, me }) {
  const t = at(b, u.x, u.y), foe = u.team === "e"; const k = known(b.p, u, c, b), list = statusOf(u); const L = lookOf(u); const hurt = (k.rows.find((r) => r[0] === "Health") || [])[1];
  return (
    <div className="tc-card" style={{ background: T.panel, border: "1px solid " + T.line, borderLeft: "3px solid " + teamCol(u) }}>
      <div className="tc-who">{L.body === "ninja" && <Figure look={L} w={58} h={62} crop="bust" />}{nineOf(u) && <BeastFace id={nineOf(u)} size={56} />}<div style={{ minWidth: 0, flex: 1 }}><div className="tc-card-h"><b style={{ fontFamily: SERIF, color: T.text }}>{u.name}</b><span style={{ color: T.dim }}>{sub}</span>{onLook && <button className="tc-look" data-do="inspect" onClick={() => onLook(u)} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Inspect</button>}</div>{foe && L.body === "ninja" && !u.bound && <p className="tc-desc" style={{ color: T.soft }}>{describe(L)}</p>}</div></div>
      <Bar v={Math.max(0, u.hp)} max={u.max} col={u.team === "p" ? T.good : T.blood} h={8} />{me && <div className="tc-ck"><Bar v={Math.max(0, u.ck)} max={u.ckMax} col={T.ck} h={5} /></div>}
      <div className="tc-nums" style={{ color: T.soft }}><span>{k.lv ? "HP " + Math.max(0, u.hp) + "/" + u.max : hurt}</span>{u.team === "p" && <span style={{ color: THEME.light ? T.text : T.ck }}>Chakra {u.ck}/{u.ckMax}</span>}{k.rows.filter((r) => r[0] === "Composure").map((r) => <span key="c">Composure {r[1].replace(" of ", "/").toLowerCase()}</span>)}</div>
      <div className="tc-nums" style={{ color: T.dim }}><span>Move {moveOf(b, u)}</span><span>Jump {u.jump}</span><span>Height {t.h}</span><span>{TERRAIN[t.k].n}{TERRAIN[t.k].deep && u.team === "p" ? ", " + WADE + " chakra a turn" : ""}</span></div>
      {foe && <div className="bt-chips">{(k.facts.release.lv >= 2 || (u.shown || []).length > 0) && <NatureTag n={u.nature} />}{k.style && <span data-hint={k.style.n + "|" + k.style.d}><Chip>{k.style.n}</Chip></span>}{k.traits.map((q) => <span key={q.n} data-hint={q.n + "|" + q.d}><Chip col={T.blood}>{q.n}</Chip></span>)}</div>}
      {me ? list.length > 0 && <div className="bt-chips">{list.map((q) => <span key={q.k} tabIndex={0} data-hint={q.n + "|" + q.d + (q.left ? " " + q.left + " left." : "")}><Chip col={q.good === (u.team === "p") ? T.good : T.bad}>{q.n}</Chip></span>)}</div> : <Effects list={list} />}
      {foe && k.lv < 2 && <p className="tc-desc" data-insight={k.lv} style={{ color: T.gold }}>{LEVELS[k.lv]}</p>}
      {plan && <div className="tc-plan" style={{ color: T.text }}><span style={{ color: T.dim }}>If they went now: </span>{plan}</div>}
    </div>
  );
}
/* beside the pointer, over anybody on the field: how they are, what is on them, and what you can tell */
function PointerCard({ u, b, c, at: p, aiming }) {
  const box = useRef(null); const [pos, setPos] = useState(null); const k = known(b.p, u, c, b), list = statusOf(u);
  useLayoutEffect(() => { const r = box.current && box.current.getBoundingClientRect(); if (!r) return; const W = window.innerWidth, H = window.innerHeight; setPos({ x: p.x + 20 + r.width > W - 8 ? p.x - r.width - 20 : p.x + 20, y: Math.max(8, Math.min(p.y + 14, H - r.height - 8)) }); }, [p.x, p.y, u.id, list.length]);
  const rows = u.team === "e" ? k.rows.filter((r) => !["Health", "Composure"].includes(r[0])).slice(0, 6) : [];
  return (
    <div ref={box} className="pc" role="tooltip" data-pointer={u.id} style={{ left: pos ? pos.x : -999, top: pos ? pos.y : 0, visibility: pos ? "visible" : "hidden", background: T.panel2, border: "1px solid " + T.line, borderTop: "3px solid " + teamCol(u), color: T.text }}>
      <div className="pc-h"><b style={{ fontFamily: SERIF }}>{u.name}</b><span style={{ color: T.soft }}>{(k.rows.find((r) => r[0] === "Health") || [])[1]}</span></div><Bar v={Math.max(0, u.hp)} max={u.max} col={u.team === "p" ? T.good : T.blood} h={6} />
      {rows.length > 0 && <Rows rows={rows} />}<Effects list={list} empty="Nothing is on them." />
      {u.team === "e" && <p className="pc-f" style={{ color: k.lv < 2 ? T.gold : T.dim }}>{k.lv < 2 ? LEVELS[k.lv] + " " : ""}{aiming ? "Click to aim at them. Right-click to see everything you know." : "Click to see everything you know about them."}</p>}
    </div>);
}

export function Tactics({ game }) {
  const { bt, setBt, c, setC, accent, act, castMove, sealQTE, answerSealQTE, closeSealQTE, flee, surrender, playerMoves, evadeCost, enterForm, ITEM_DEF, setModal, modal, motion, owner } = game;
  const pref = useRef(null); if (!pref.current) pref.current = readPref();
  const [pick, setPick] = useState(null); const [aim, setAim] = useState(null); const [hover, setHover] = useState(null); const [look, setLook] = useState(null); const [ptr, setPtr] = useState(null);
  const small = typeof window !== "undefined" && window.innerWidth < 760;
  const [rot, setRot] = useState(pref.current.rot || 0); const [flat, setFlat] = useState(!!pref.current.flat); const [zoom, setZoom] = useState(pref.current.zoom || (small ? 1.25 : 1)); const [fast, setFast] = useState(!!pref.current.fast);
  const [pan, setPan] = useState(null); const [auto, setAuto] = useState(false); const [tab, setTab] = useState(null); const [open, setOpen] = useState(false);
  useEffect(() => { try { localStorage.setItem(PREF, JSON.stringify({ rot, flat, zoom, fast })); } catch (e) { /* only a preference */ } }, [rot, flat, zoom, fast]);
  const cv = useRef(null), board = useRef(null), drag = useRef(null), logRef = useRef(null);
  const still = motion === "reduced" || (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const u = bt.active ? bt.units.find((q) => q.id === bt.active) : null; const mine = !!u && u.team === "p" && !u.ai && !auto && !bt.over && !bt.showIntro && !bt.cut;
  const reset = () => { setPick(null); setAim(null); setTab(null); };
  useEffect(() => { reset(); setLook(null); setPan(null); }, [bt.active]);
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [bt.log.length, open]);

  /* everything a hero knows, with a thrown blade for when nobody is near */
  const list = useMemo(() => {
    if (!u || u.team !== "p") return [];
    if (!u.hero) return u.kit.map((m) => ({ ...m, seals: 0 }));
    const l = playerMoves().filter((m) => m.kind !== "range").map((m) => (m.kind === "buff" && m.eff === "evade" ? { ...m, base: m.cost, cost: evadeCost(u, m.cost || 0) } : m)); l.splice(1, 0, THROW); return l;
  }, [bt, c]);
  const why = (m) => {
    if (bt.acted) return "you have acted"; if ((m.cost || 0) > u.ck) return "low chakra"; if (!u.hero) return shutNow(u, m) ? "needs a Gate" : restsNow(u, m) ? u.cool[m.name] + " turn" + (u.cool[m.name] === 1 ? "" : "s") : null;
    if (m.gate && gateOf(u) < m.gate) return "needs a Gate"; if (m.cornered && u.hp > u.max / 2) return "only when hurt"; const r = rulesOf(m); const no = blocked(bt, u, m); if (no) return no.toLowerCase(); const kd = ["ken", "wep"].includes(m.kind) ? "tai" : m.kind; if (bt.rules && (bt.rules.ban || []).includes(kd)) return "not in this trial"; if (!r) return null;
    if (r.once && (u.used[m.name] || 0) >= r.once + (m.more || 0)) return "spent"; if (r.cd && u.cool[m.name] > 0) return u.cool[m.name] + " turn" + (u.cool[m.name] === 1 ? "" : "s"); if (r.needsForm && !r.needsForm.includes(u.form)) return "needs form"; return null;
  };

  /* ---------- what is lit ---------- */
  const A = pick ? (pick.item ? G.itemAim(ITEM_DEF[pick.item]) : reachOf(bt, u, pick.m, aimOf(pick.m, u))) : null;
  const walkable = useMemo(() => { const more = extraMove(bt, u) && bt.moved; if (!mine || (bt.moved && !more) || pick) return null; const r = reach(bt, u, more ? Math.max(1, bt.extra || 0) : undefined); const o = {}; Object.keys(r).forEach((k) => { if (r[k].c > 0 && canStop(bt, u, r[k])) o[k] = 1; }); return o; }, [bt, mine, pick]);
  const lit = useMemo(() => {
    const L = { danger: {} };
    bt.casts.forEach((q) => { if (q.kind === "echo") return; const w = bt.units.find((x) => x.id === q.u); if (!w) return; const tiles = q.kind === "bomb" ? covers(bt, q, q.x, q.y, { a: "burst", s: 1 }) : covers(bt, w, q.x, q.y, aimOf(q.m, w)); tiles.forEach(([x, y]) => { L.danger[key(x, y)] = w.team; }); });
    if (walkable) L.move = walkable;
    if (mine && A) { L.friendly = A.on === "friend" || A.on === "self"; L.range = {}; bt.tiles.forEach((t, i) => { const x = i % bt.w, y = Math.floor(i / bt.w); if (!TERRAIN[t.k].hole && inRange(bt, u, x, y, A)) L.range[key(x, y)] = 1; }); const q = aim || (hover && L.range[key(hover.x, hover.y)] ? hover : null); if (q) { L.area = {}; covers(bt, u, q.x, q.y, A).forEach(([x, y]) => { L.area[key(x, y)] = 1; }); } }
    const w = look && bt.units.find((x) => x.id === look); if (w && alive(w) && w.team === "e" && !pick) { L.threat = {}; const far = Math.max(1, ...w.kit.filter((m) => ["tai", "nin", "gen"].includes(m.kind)).map((m) => { const a = aimOf(m, w); return a.r === 0 ? a.s : a.r + (a.a === "burst" ? a.s : 0); })); Object.values(reach(bt, w)).filter((n) => canStop(bt, w, n)).forEach((n) => { for (let dy = -far; dy <= far; dy++) for (let dx = -far; dx <= far; dx++) if (Math.abs(dx) + Math.abs(dy) <= far && stand(at(bt, n.x + dx, n.y + dy))) L.threat[key(n.x + dx, n.y + dy)] = 1; }); }
    return L;
  }, [bt, walkable, pick, aim, hover && key(hover.x, hover.y), look, mine]);
  /* with only one person in reach there is nothing to choose */
  useEffect(() => { if (!pick || !A || A.on !== "foe" || A.r === 0 || !lit.range) return; const l = bt.units.filter((q) => alive(q) && u && q.team !== u.team && lit.range[key(q.x, q.y)]); if (l.length === 1) setAim({ x: l[0].x, y: l[0].y }); }, [pick]);
  const spot = aim || (hover && lit.range && lit.range[key(hover.x, hover.y)] ? hover : null);
  const guess = useMemo(() => {
    if (!mine || !A || !spot || !lit.area) return null; const us = Object.keys(lit.area).map((k) => { const [x, y] = k.split(",").map(Number); return unitAt(bt, x, y); }).filter((q) => q && (A.on === "friend" ? q.team === u.team : alive(q) && q !== u));
    if (pick.item || ["heal", "buff"].includes(pick.m.kind)) return us.map((q) => ({ u: q })); return us.map((q) => { const b = G.openGrid(bt); return { u: q, ...G.forecast(b, G.unit(b, u.id), G.unit(b, q.id), pick.m, null, A.a !== "one") }; });
  }, [bt, pick, spot && key(spot.x, spot.y), mine]);

  /* ---------- the board ---------- */
  useEffect(() => { const b = makeBoard(cv.current, { still, top: small ? 46 : 64, bottom: small ? 30 : 22 }); board.current = b; const ro = window.ResizeObserver ? new window.ResizeObserver(() => b.resize()) : null; if (ro) ro.observe(cv.current); if (typeof window !== "undefined") window.__board = b; return () => { if (ro) ro.disconnect(); b.destroy(); }; }, []);
  useEffect(() => { board.current.still(still); }, [still]);
  useEffect(() => { board.current.set({ b: bt, lit, rot, flat, zoom, pan, fast, sky: mapById(bt.map).sky, cursor: aim || hover, focus: aim || u || bt.p }); }, [bt, lit, rot, flat, zoom, pan, fast, hover, aim]);

  /* ---------- time passes ---------- */
  const run = (fn) => { const b = G.openGrid(bt); b.fx = []; const no = fn(b, b.active ? G.unit(b, b.active) : null); if (typeof no === "string") b.log.push({ t: no, k: "b" }); setBt(b); };
  useEffect(() => {
    if (bt.over || bt.showIntro || bt.cut || sealQTE || mine || modal || c.eyeAwake || bt.eyes || (bt.fell || 0) > (bt.seen || 0)) return undefined;
    const busy = (bt.fx || []).some((f) => f.text || f.tiles), act = !still && (bt.fx || []).find((f) => f.mv && f.tiles), lasts = act ? (specOf(act.mv) || {}).run || 700 : 0; const ms = (still ? 70 : u ? 430 : busy ? Math.max(620, Math.min(1700, lasts * 0.88)) : 170) * (fast ? 0.42 : 1); /* a technique is seen to its end before the next one begins */
    const id = setTimeout(() => run((b, w) => { if (!w) { G.advance(b); return; } takeTurn(b, w, w.hero ? { list: heroList(b, list), acc: 0.9, beast: beastOf(c), kill: !!(c.cheats && c.cheats.oneShot) } : {}); }), ms);
    return () => clearTimeout(id);
  }, [bt, sealQTE, mine, fast, auto, modal, c.eyeAwake]);
  /* somebody of yours has just gone down (systems/fallNow.js) */
  useEffect(() => { if (!((bt.fell || 0) > (bt.seen || 0)) || bt.over) return undefined; const id = setTimeout(() => fallNow(game), still ? 60 : 900); return () => clearTimeout(id); }, [bt.fell, bt.seen, bt.over]);
  useEffect(() => { if (!bt.eyes || c.eyeAwake) return undefined; const id = setTimeout(() => eyesOpen(game), 200); return () => clearTimeout(id); }, [bt.eyes, c.eyeAwake]);

  /* the auto-battle gives the fight back once, when it goes badly. Whoever presses it again wants it to go on */
  const warned = useRef(false);
  useEffect(() => { if (!auto || warned.current || !u || !u.hero || bt.over || u.hp > u.max * 0.34) return; warned.current = true; setAuto(false); run((b) => { b.log.push({ t: "Auto-battle has stopped, because you have only a third of your health left. It is your turn. You can switch it on again.", k: "b" }); }); }, [auto, bt.active, u && u.hp]);

  /* ---------- choosing ---------- */
  const strip = (m) => { const { base, ...r } = m; return base === undefined ? r : { ...r, cost: base }; };
  const fire = (q) => {
    const s = q || spot; if (!pick || !s) return;
    if (pick.item) { const it = ITEM_DEF[pick.item]; run((b, w) => G.useOn(b, w, it, s.x, s.y)); setC((prev) => { const n = JSON.parse(JSON.stringify(prev)); n.items[pick.item] -= 1; if (n.items[pick.item] <= 0) delete n.items[pick.item]; return n; }); reset(); return; }
    const m = strip(pick.m);
    if (u.hero) { if (m.name === "Breaking a Genjutsu") { run((b, w) => { w.ck -= m.cost || 0; return G.basic(b, w, "kai", true); }); reset(); return; } bt.pend = { x: s.x, y: s.y }; setBt({ ...bt }); castMove(m); reset(); return; }
    run((b, w) => G.perform(b, w, m, s.x, s.y, {})); reset();
  };
  const choose = (p0) => { const p = p0.m && u && u.hero && isClones(p0.m) ? { ...p0, m: { ...p0.m, copies: 2, cost: cloneCost(c, 2) } } : p0;  setTab(null); setLook(null); setPick(p); setAim(null); const a = p.item ? G.itemAim(ITEM_DEF[p.item]) : aimOf(p.m, u); if (a.r === 0) setAim({ x: u.x, y: u.y }); };
  const tap = (q) => {
    if (!q) return; setHover(q); const o = unitAt(bt, q.x, q.y);
    if (mine && A) { if (!lit.range[key(q.x, q.y)]) { if (q.x === u.x && q.y === u.y) reset(); return; /* a press next to them changes nothing: Back or your own tile ends it */ } if (aim && aim.x === q.x && aim.y === q.y) fire(q); else setAim(q); return; }
    if (mine && walkable && walkable[key(q.x, q.y)] && !(o && o !== u)) { run((b, w) => { G.walk(b, w, q.x, q.y); }); setLook(null); return; }
    if (o && !o.gone && o.team === "e") { setPtr(null); see(o); return; }
    setLook(o && !o.gone && look !== o.id ? o.id : null);
  };
  const undo = () => run((b, w) => { w.x = b.home.x; w.y = b.home.y; w.face = b.home.face; b.moved = false; });
  const end = () => { reset(); run((b) => { G.endTurn(b); }); };
  const plain = (k, arg) => { reset(); run((b, w) => G.basic(b, w, k, arg)); };
  const live = useRef({}); live.current = { w: bt.w, h: bt.h, mine, pick, aim, hover, u, tap, end, reset, rot, sealQTE, modal, fire };
  useEffect(() => {
    const on = (ev) => {
      const L = live.current; if (L.sealQTE || L.modal || ev.ctrlKey || ev.metaKey) return; const el = document.activeElement; if (el && ["INPUT", "TEXTAREA"].includes(el.tagName)) return; const k = ev.key;
      if (k === "Escape") { L.reset(); setLook(null); } else if (k === "q" || k === "e") setRot((r) => (r + (k === "q" ? 3 : 1)) % 4); else if (k === "t") setFlat((v) => !v);
      else if (/^Arrow/.test(k)) { ev.preventDefault(); const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[k]; const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][(d - L.rot + 4) % 4]; const from = L.aim || L.hover || L.u || { x: L.w >> 1, y: L.h >> 1 }; const n = { x: Math.max(0, Math.min(L.w - 1, from.x + dx)), y: Math.max(0, Math.min(L.h - 1, from.y + dy)) }; setAim(null); setHover(n); }
      else if (k === "Enter" && el === document.body) { ev.preventDefault(); const q = L.aim || L.hover; if (q) L.tap(q); } else if (k === " " && L.mine && el === document.body) { ev.preventDefault(); L.end(); }
    };
    window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on);
  }, []);
  const pt = (ev) => { const r = cv.current.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  const mouse = {
    onPointerDown: (ev) => { drag.current = { x: ev.clientX, y: ev.clientY, p: pan || { x: 0, y: 0 }, far: false }; },
    onPointerMove: (ev) => { const d = drag.current; if (d && zoom > 1 && (d.far || Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 9)) { d.far = true; setPan({ x: d.p.x + ev.clientX - d.x, y: d.p.y + ev.clientY - d.y }); return; } if (ev.pointerType !== "touch" && !d) { setPtr({ x: ev.clientX, y: ev.clientY }); const q = board.current.pick(...pt(ev)); setHover((h) => (h && q && h.x === q.x && h.y === q.y ? h : q)); } },
    onPointerUp: (ev) => { const d = drag.current; drag.current = null; if (!d || d.far) return; const q = board.current.pick(...pt(ev)); if (ev.button === 2) { const o = q && unitAt(bt, q.x, q.y); if (o && !o.gone) { setPtr(null); see(o); } return; } tap(q); }, onContextMenu: (ev) => { ev.preventDefault(); }, onPointerLeave: () => { drag.current = null; setPtr(null); if (!small) setHover(null); }, onPointerCancel: () => { drag.current = null; },
  };

  /* ---------- the pieces ---------- */
  const order = useMemo(() => G.queue(G.openGrid(bt), small ? 7 : 10), [bt]);
  const seen = (look && bt.units.find((q) => q.id === look)) || (hover && !pick && unitAt(bt, hover.x, hover.y) !== u ? unitAt(bt, hover.x, hover.y) : null);
  const see = (q) => game.look({ u: q.id });
  const plan = useMemo(() => { if (!seen || seen.team !== "e" || !alive(seen) || bt.over) return null; const lv = readLevel({ ...bt, p: bt.p, e: seen, intent: null }); if (lv < 2) return lv ? "they are looking for an opening. A sharper eye would see where." : "you cannot read this one at all."; const b = G.openGrid(bt); const w = G.unit(b, seen.id); if (w.weaving) return "they finish " + w.weaving.move.name + "."; const p = think(b, w, null, true); const why = p && p.why ? ", " + p.why : ""; if (!p || !p.act) return (p && p.kind === "back" ? "they would step back" : "they would come closer") + why + "."; if (p.act.k) return p.act.k === "guard" ? "they would close up and wait." : "they would fight off the illusion."; const d = unitAt(b, p.act.x, p.act.y); return p.act.m.name + (d && d !== w ? ", at " + (d.hero ? "you" : d.name) : "") + why + "."; }, [bt, seen && seen.id]);
  const btn = (k, label, sub, on, off, hint, col, cls) => <button key={k} className={"bt-act " + (cls || "")} data-do={k} disabled={off} onClick={on} data-hint={hint} style={{ background: T.panel2, border: "1px solid " + (off ? T.line : (col || T.line) + "99"), color: off ? T.dim : T.text }}>{label}{sub && <span style={{ color: off ? T.dim : THEME.light ? T.soft : col || T.soft }}>{sub}</span>}</button>;
  /* leaving the fight is asked twice */
  const last = (k, label, sub, on, off, hint, ask) => (off ? btn(k, label, sub, on, off, hint) : <Sure key={k} className="bt-act" data-do={k} data-hint={hint} onSure={on} ask={<>{ask}<span>Press again</span></>} style={{ background: T.panel2, border: "1px solid " + T.line + "99", color: T.text }}>{label}<span style={{ color: T.soft }}>{sub}</span></Sure>);
  const skillBtn = (m) => { const no = why(m), a = aimOf(m, u), col = m.nature ? NC[m.nature] || T.gold : null; const D = deedOf(m), words = [isBig(m) ? "takes time" : null].concat(shortOf(D).slice(0, 3), m.kind === "gen" ? ["illusion"] : [], (m.quiet ? [] : m.roles || rolesOf(m)).slice(0, D ? 1 : 3).map((r) => ROLES[r].t)).filter(Boolean); const sn = u.hero && seenOf({ recent: u.recent || [] }, m); return (
    <div key={m.name} className="bt-skill" data-skill={MOVES[m.base || m.name] ? m.base || m.name : undefined} data-move={MOVES[m.base || m.name] ? JSON.stringify(m) : undefined} data-hint={MOVES[m.base || m.name] ? undefined : m.name + "|" + (m.thrown ? "Thrown steel. Little damage, and it reaches." : m.aid ? "Patch somebody up, or get them back on their feet." : "Whatever is in your hands. No chakra.")}><button className={"bt-skill-b" + (no ? " is-off" : "")} aria-disabled={!!no} aria-pressed={!!(pick && pick.m && pick.m.name === m.name)} onClick={() => { if (!no) choose({ m }); }} style={{ background: pick && pick.m && pick.m.name === m.name ? accent + "30" : T.panel, color: no ? T.dim : T.text, border: "1px solid " + (pick && pick.m && pick.m.name === m.name ? accent : no ? T.line : col ? col + "77" : T.line), borderLeft: "3px solid " + (no ? T.line : col || accent) }}>
      <span className="bt-skill-n">{m.name}</span><span className="bt-skill-s" style={{ color: T.soft }}>{m.cost ? m.cost + " chakra · " : ""}{shapeText(a).replace(/\.$/, "").toLowerCase()}{no ? <b style={{ color: T.bad }}> · {no}</b> : sn ? <b style={{ color: T.bad }}> · seen</b> : null}{!no && u.hero && tollOf(m) ? <b data-toll style={{ color: T.bad }}> · wears you down</b> : null}{no ? null : <Versus m={m} e={(() => { const q = seen && seen.team === "e" ? seen : bt.e; return knowsNature(bt.p, q, c, bt) ? q : null; })()} />}</span>{words.length > 0 && <span className="bt-skill-t" style={{ color: THEME.light ? T.gold : col || T.gold }}>{words.join(" · ")}</span>}</button></div>); };
  const forms = u && u.hero ? Object.keys(FORMS).filter((k) => { try { return !FORMS[k].ladder && FORMS[k].needs(c); } catch (e) { return false; } }) : []; const items = Object.entries(c.items || {}).filter(([, n]) => n > 0);
  const cats = CAT_ORDER.map((k) => ({ ...catInfo(k), list: list.filter((m) => catOf(m).k === k) })).filter((q) => q.list.length); const cur = tab && cats.find((q) => q.k === tab);
  const tile = hover && at(bt, hover.x, hover.y); const face = (d) => (d - rot + 8) % 4;

  let panel;
  if (bt.over) panel = <Result game={game} />;
  else if (sealQTE) panel = <SealQTEPanel qte={sealQTE} answer={answerSealQTE} cancel={() => { closeSealQTE(); }} game={game} accent={accent} />;
  else if (!mine) panel = <div className="tc-wait" style={{ color: T.soft }}><b style={{ color: u ? teamCol(u) : T.dim, fontFamily: SERIF }}>{u ? u.name : "…"}</b><span>{u ? (u.team === "p" ? "is moving on their own." : "is making up their mind.") : "The next one is coming."}</span>{auto && <button className="ar-b" onClick={() => setAuto(false)} style={{ background: T.panel2, border: "1px solid " + T.gold, color: T.text }}>Take over again</button>}{u && <Card u={u} b={bt} c={c} onLook={see} sub={u.title || ""} />}{seen && seen !== u && <Card u={seen} b={bt} c={c} onLook={see} sub={seen.title || ""} plan={plan} />}</div>;
  else if (pick) {
    const n = pick.item ? ITEM_DEF[pick.item].n : pick.m.name; const foes = bt.units.filter((q) => (A.on === "friend" ? q.team === u.team && !q.gone : A.on === "foe" ? alive(q) && q.team !== u.team : false) && lit.range[key(q.x, q.y)]);
    panel = (
      <div className="tc-aim">
        <Card me u={u} b={bt} c={c} sub={u.hero ? "Your turn" : "Your orders"} />
        <div className="tc-aim-h"><button className="bt-back" onClick={reset} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>← Back</button><div><b style={{ color: accent }}>{n}</b><span style={{ color: T.soft }}>{pick.item ? ITEM_DEF[pick.item].d : shapeText(A)}</span></div></div>
        {pick.m && u.hero && isClones(pick.m) && <div className="tc-many" role="radiogroup" aria-label="How many clones">{countsFor(c).map((n) => { const cost = cloneCost(c, n), on = (pick.m.copies || 2) === n, off = cost > u.ck; return <button key={n} role="radio" aria-checked={on} data-copies={n} disabled={off} onClick={() => setPick({ m: { ...pick.m, copies: n, cost } })} style={{ background: on ? accent + "30" : T.panel, border: "1px solid " + (on ? accent : T.line), color: off ? T.dim : T.text }}><b>{n} clones</b><span style={{ color: off ? T.bad : T.soft }}>{cost} chakra</span></button>; })}<p style={{ color: T.soft }}>You give the orders for the first {ORDERS} of them, and any others fight on their own. The more there are, the weaker each one is.</p></div>}
        {pick.m && deedOf(pick.m) && <ul className="tc-deed" style={{ color: T.soft }}>{wordsOf(deedOf(pick.m)).slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul>}
        {A.r !== 0 && A.on !== "tile" && <div className="tc-targets">{foes.length ? foes.map((q) => <button key={q.id} data-target={q.id} aria-pressed={!!aim && aim.x === q.x && aim.y === q.y} onClick={() => setAim({ x: q.x, y: q.y })} style={{ background: aim && aim.x === q.x && aim.y === q.y ? teamCol(q) + "30" : T.panel, border: "1px solid " + teamCol(q) + "88", color: T.text }}>{q.name}<span style={{ color: T.dim }}>{Math.max(0, q.hp)} HP</span></button>) : <p style={{ color: T.soft }}>Nobody is in reach from here.{bt.moved ? "" : " Go back and move closer first."}{A.a === "line" ? " It goes straight along a row of tiles." : A.a === "cone" ? " You point it straight along a row of tiles, and it gets wider." : ""}</p>}</div>}
        {A.on === "tile" && !spot && <p className="tc-note" style={{ color: T.soft }}>Choose a tile.</p>}
        {guess && spot && !(pick.m && pick.m.quiet) && <div className="tc-guess">
          {!guess.length && A.on === "foe" && <p className="tc-note" style={{ color: T.soft }}>Nobody is standing in it.</p>}
          {guess.map((q) => { const pal = q.dmg !== undefined && q.u.team === u.team; return <div key={q.u.id} className="tc-g" style={{ background: T.panel, border: "1px solid " + (pal ? T.bad : T.line) }}><div><b style={{ color: T.text }}>{q.u.name}</b>{pal && <i style={{ color: T.bad }}>one of yours</i>}</div>{q.dmg !== undefined ? <><div className="tc-g-n"><span style={{ color: T.dim }}>about</span><b style={{ color: q.kill ? T.gold : T.text }}>{q.dmg}</b><span style={{ color: T.soft }}>damage{q.kill ? ", enough" : ""}</span><b style={{ color: q.odds >= 75 ? T.good : q.odds >= 50 ? T.gold : T.bad }}>{q.odds}%</b><span style={{ color: T.soft }}>to land</span></div>{pick.m && (deedOf(pick.m) || {}).grip && !q.u.grip && (q.u.heldTill || 0) > q.u.turns && <div className="tc-g-w" style={{ color: T.gold }}>They have just come free, and cannot be held again yet.</div>}<div className="tc-g-w" style={{ color: T.soft }}>{[q.face !== "front" ? "from " + (q.face === "back" ? "behind" : "the side") : null, G.highGround(bt, u, q.u) > 1.01 ? "from above" : G.highGround(bt, u, q.u) < 0.99 ? "from below" : null, q.blocked ? "their guard is up" : null, q.met ? REACTIONS[q.met].n.toLowerCase() : null, q.slip ? "set to slip it" : null, q.seen ? "they have seen it" : null].concat(q.roles.map((r) => ROLES[r].t)).filter(Boolean).join(" · ")}</div></> : <div className="tc-g-w" style={{ color: T.soft }}>{Math.max(0, q.u.hp)}/{q.u.max} HP{q.u.down ? ", down" : ""}</div>}</div>; })}
          {pick.m && isBig(pick.m) && <p className="tc-note" style={{ color: T.gold }}>It lands on that ground a little later, on whoever is there then. A hard hit can stop it.</p>}
        </div>}
        {u.hero && tollOf(pick.m) && <p className="tc-note" data-toll style={{ color: T.bad }}>{tollOf(pick.m)}</p>}
        {u.hero && deadly(pick.m) && spot ? <Sure className="tc-go" data-deadly onSure={() => fire()} ask="You die of it as well. Press again" style={{ background: T.blood, color: "#fff" }}>{"Use " + n}</Sure> : <button className="tc-go" disabled={!spot} onClick={() => fire()} style={{ background: spot ? accent : T.panel2, color: spot ? ON() : T.dim }}>{spot ? (pick.m && isBig(pick.m) ? "Begin " : A.on === "self" || A.on === "friend" ? "Use " : "") + n : A.on === "foe" && A.r !== 0 && !foes.length ? "Out of reach" : A.on === "foe" ? "Choose somebody" : "Choose where"}</button>}
      </div>);
  } else panel = (
    <div>
      <Card me u={u} b={bt} c={c} sub={u.hero ? "Your turn" : "Your orders"} onLook={see} />
      {bt.units.filter((q) => q.grip && q.grip.stay && q.grip.by === u.id && alive(q)).slice(0, 1).map((q) => <p key={q.id} className="tc-hold" style={{ color: T.gold }}>You are holding {q.name}. {q.name} is free as soon as you use another technique or walk away. You can guard, focus or throw steel.</p>)}
      {bt.air && at(bt, u.x, u.y).a && at(bt, u.x, u.y).a.team === u.team && !(u.found && u.found.t === u.turns && u.found.x === u.x && u.found.y === u.y) && <p className="tc-hold" style={{ color: T.good }}>Nobody can see you from further away. They find you where you attack from, until you go somewhere else.</p>}
      <div className="tc-steps" style={{ color: T.soft }}><span data-done={bt.moved || undefined}>{bt.moved ? (extraMove(bt, u) ? bt.extra > 1 ? "Two more tiles" : "One more tile" : "Moved") : "Move: choose a blue tile"}</span><span data-done={bt.acted || undefined}>{bt.acted ? "Acted" : "Act: choose below"}</span>{bt.moved && !bt.acted && !bt.found && <button className="tc-undo" onClick={undo} style={{ color: accent }}>Undo move</button>}</div>
      <div className="bt-bar tc-bar">
        {btn("guard", "Guard", "front and sides", () => plain("guard"), bt.acted || (bt.rules && (bt.rules.ban || []).includes("guard")), "Guard|Take less than half from the front and sides until your next turn. It does nothing against illusions or from behind.", T.good)}
        {btn("focus", "Focus", "+" + (u.hero ? FOCUS(u) : 34) + " chakra", () => plain("focus"), bt.acted, "Focus|Get chakra back, and some composure.", T.ck)}
        {u.fx.held > 0 && btn("kai", "Break free", kaiChance(u) + "%", () => plain("kai"), bt.acted, "Break the illusion|Stop your chakra and start it again.", T.epic)}
        {u.hero && c.summon && btn("call", "Summon", u.called ? "already came" : (u.spec === "sum" ? 10 : 24) + " chakra", () => plain("call", beastOf(c)), bt.acted || u.called || u.ck < (u.spec === "sum" ? 10 : 24), "Summon|Your beast appears beside you and stays. You move it.", T.gold)}
        {canLift(bt, u).map((q) => btn("lift", "Pick up " + firstName(q.name), "carry them", () => plain("lift", q.id), bt.acted, "Pick them up|You move one tile less, and cannot use anything that takes time. " + (q.hero ? "While somebody has you, your last breaths stop counting down." : "If you withdraw, they come with you."), T.gold))}
        {u.carry && btn("drop", "Put them down", "costs nothing", () => plain("drop"), false, "Put them down|On the nearest free tile.")}
        {canBind(bt, u).slice(0, 2).map((q) => btn("bind-" + q.id, "Tie up " + firstName(q.name), bindOdds(u, q) + "%", () => plain("bind", q.id), bt.acted, "Tie them up|Out of the fight, and alive. Bounties and missions pay more for that. It is easier when they are badly hurt, or their composure is broken.", T.good))}
      </div>
      <div className="tc-tabs" role="tablist">{[["", "Best"]].concat(cats.map((q) => [q.k, q.n]), u.gates ? [["gates", "Gates"]] : [], forms.length ? [["form", "Transform"]] : [], items.length && !(bt.rules && (bt.rules.ban || []).includes("item")) ? [["item", "Items"]] : []).map(([k, n]) => <button key={k} role="tab" data-tab={k || "best"} aria-selected={(tab || "") === k} onClick={() => setTab(k || null)} style={{ color: (tab || "") === k ? T.text : T.soft, background: (tab || "") === k ? accent + "2e" : "transparent", border: "1px solid " + ((tab || "") === k ? accent : T.line) }}>{n}</button>)}</div>
      <div className="bt-grid">
        {tab === "gates" && u.gates ? <GateLadder f={u} match={isMatch(bt.ctx)} open={(n) => { setPick(null); enterForm("gates", n, u.id); }} shut={() => { setPick(null); enterForm("shut", 0, u.id); }} />
          : tab === "form" ? forms.map((k) => { const bond = c.beast ? c.beast.stage || 0 : undefined, f = formAs(k, bond), on = u.form === k, no = gateOf(u) ? "not with a Gate open" : null, off = !on && (!!no || u.weak > 0 || (f.enter || 0) > u.ck); return <div key={k} className="bt-skill" data-form={k} data-bond={bond}><FormBtn k={k} f={f} on={on} off={off} left={u.formLeft} note={no} go={() => enterForm(k)} /></div>; })
          : tab === "item" ? items.map(([id, n]) => { const it = ITEM_DEF[id]; if (!it) return null; const off = bt.acted; return <div key={id} className="bt-skill" data-hint={it.n + "|" + it.d}><button className={"bt-skill-b" + (off ? " is-off" : "")} data-item={id} aria-disabled={off} onClick={() => { if (!off) choose({ item: id }); }} style={{ background: T.panel, border: "1px solid " + T.gold + "66", color: off ? T.dim : T.text }}><span className="bt-skill-n">{it.n} ×{n}</span><span className="bt-skill-s" style={{ color: T.soft }}>{it.d}</span></button></div>; })
            : (cur ? cur.list : list.filter((m) => !why(m) && !lasting(m)).sort((p, q) => (q.pow || 30) - (p.pow || 30)).slice(0, 5).concat(list.filter((m) => m === THROW || m.name === "Strike")).filter((m, i, a) => a.findIndex((q) => q.name === m.name) === i)).map(skillBtn)}
        {!cur && !tab && bt.acted && <p className="tc-note" style={{ color: T.soft }}>You have acted.{bt.moved ? "" : " You can still move."} Then choose which way to face, and end the turn.</p>}
      </div>
      {u.hero && <div className="bt-bar tc-bar">
        {u.hero && last("flee", "Withdraw", u.x === 0 || u.y === 0 || u.x === bt.w - 1 || u.y === bt.h - 1 ? "you are at the edge" : "easier at the edge of the field", flee, bt.acted, "Withdraw|You leave the fight and lose it, but you are not hurt anymore. At the edge it nearly always works.", "Really withdraw?")}
        {u.hero && canYield(bt) && last("surrender", "Surrender", "ends the fight", surrender, false, "Surrender|Put your hands up. The fight ends, you are not killed, and it costs you money and standing. Some opponents will not accept it.", "Really surrender?")}
      </div>}
      <div className="tc-end" style={{ background: T.bg }}><div className="tc-face" role="group" aria-label="Which way to face" data-hint="Facing|Guards and dodging work best from the front. From behind, hits are harder and nobody dodges.">{[[3, "↖"], [0, "↗"], [2, "↙"], [1, "↘"]].map(([s, ch]) => { const d = face(s); return <button key={s} aria-label={"Face " + ["up and right", "down and right", "down and left", "up and left"][s]} aria-pressed={u.face === d} onClick={() => run((b, w) => { w.face = d; })} style={{ color: u.face === d ? ON() : T.soft, background: u.face === d ? accent : T.panel2, border: "1px solid " + T.line }}>{flat ? ["↑", "→", "↓", "←"][s] : ch}</button>; })}</div>
        <button className="tc-go" data-do="end" onClick={end} style={{ background: bt.acted ? accent : T.panel2, color: bt.acted ? ON() : T.text, border: "1px solid " + accent }}>End turn<span>{bt.moved && bt.acted ? "" : !bt.moved && !bt.acted ? "next turn comes sooner" : "next turn comes a little sooner"}</span></button></div>
      {u.hero && <div className="tc-foot">{bt.turn === 1 && !bt.acted && fightable(c).length > techSlots(c) && <button className="tc-undo" onClick={() => setModal("loadout")} style={{ color: accent }}>Change what you brought</button>}<button className="tc-undo" onClick={() => setAuto(true)} style={{ color: T.soft }}>Auto-battle</button>{owner && <button className="tc-undo" onClick={() => run((b) => { b.units.forEach((q) => { if (q.team === "e") { q.hp = 0; q.gone = true; } }); G.judge(b); })} style={{ color: T.epic }}>◆ Instant win</button>}</div>}
      {!u.hero && <div className="tc-foot"><button className="tc-undo" onClick={() => setAuto(true)} style={{ color: T.soft }}>Auto-battle</button><button className="tc-undo" onClick={() => run((b, w) => { w.ai = true; })} style={{ color: T.soft }}>Let {firstName(u.name)} decide for themselves</button></div>}
      {seen && <Card u={seen} b={bt} c={c} sub={seen.title || ""} plan={plan} onLook={see} />}
    </div>);

  const tool = (n, l, on, press) => <button key={n} aria-label={l} data-hint={l} aria-pressed={press} onClick={on} style={{ background: press ? accent + "44" : "rgba(8,10,16,.72)", color: "#f3efe4", border: "1px solid " + (press ? accent : "rgba(255,255,255,.18)") }}>{n}</button>;
  const recent = bt.log.slice(open ? -60 : small ? -2 : -5);
  return (
    <div className="fixed inset-0 z-50 bt-root tc-root" style={{ background: T.bg }}>
      <FaceOff game={game} />
      <div className={"tc-board" + (bt.over ? " is-over" : "")}>
        {ptr && hover && !modal && !bt.over && (() => { const q = unitAt(bt, hover.x, hover.y); return q && !q.gone ? <PointerCard u={q} b={bt} c={c} at={ptr} aiming={mine && !!A} /> : null; })()}
        <canvas ref={cv} className="tc-canvas" role="img" aria-label={"The battlefield: " + mapById(bt.map).n + ". " + bt.units.filter((q) => !q.gone).map((q) => q.name + " at " + (q.x + 1) + ", " + (q.y + 1) + ", " + Math.max(0, q.hp) + " health").join(". ")} {...mouse} />
        <div className="tc-top">
          <div className="tc-title"><b style={{ fontFamily: SERIF }}>{mapById(bt.map).n}</b><span>Turn {Math.max(1, bt.turn)}{bt.rules && bt.rules.turns ? " of " + (bt.rules.turns + 3) : ""} · {bt.quest ? questText(bt) : bt.goal === "leader" ? "bring down " + bt.e.name : bt.units.filter((q) => q.team === "e").length > 1 ? "defeat everybody" : "defeat " + bt.e.name}{skyOf(bt) && <> · <span className="tc-sky" tabIndex={0} data-hint={skyOf(bt).n + "|" + skyOf(bt).d}>{skyOf(bt).n.toLowerCase()}</span></>}</span></div>
          <ol className="tc-order" aria-label="Who goes next">{order.map((o, i) => { if (o.cast) return <li key={"c" + i} className="is-cast" title={o.cast.m.name + " lands"} aria-label={o.cast.m.name + " lands"} style={{ borderColor: "#ffd75e" }}>✦</li>; const q = bt.units.find((x) => x.id === o.id); return <li key={i}><button onClick={() => setLook(look === q.id ? null : q.id)} title={q.name} className={i === 0 && bt.active ? "is-now" : ""} aria-label={q.name} style={{ borderColor: ringCol(q), background: "#4a2c2f" }}>{["ninja", "puppet"].includes(lookOf(q).body) ? <Face look={lookOf(q)} size={32} /> : nineOf(q) ? <BeastFace id={nineOf(q)} size={32} /> : <span style={{ color: "#f3efe4" }}>{q.name.charAt(0)}</span>}</button></li>; })}</ol>
        </div>
        <div className="tc-tools">{tool("⟲", "Turn the board left", () => setRot((r) => (r + 3) % 4))}{tool("⟳", "Turn the board right", () => setRot((r) => (r + 1) % 4))}{tool(flat ? "◇" : "▦", flat ? "See it at an angle" : "See it from above", () => setFlat(!flat), flat)}{tool("＋", "Closer", () => { setPan(null); setZoom((z) => Math.min(2.4, +(z + 0.35).toFixed(2))); })}{tool("－", "Further away", () => { setPan(null); setZoom((z) => Math.max(1, +(z - 0.35).toFixed(2))); })}{tool("»", fast ? "Normal speed" : "Faster", () => setFast(!fast), fast)}{tool("?", "How a fight works", () => setModal("fighthelp"))}</div>
        {tile && !TERRAIN[tile.k].hole && !small && <div className="tc-tile">{TERRAIN[tile.k].n} · height {tile.h}{TERRAIN[tile.k].deep ? " · " + WADE + " chakra a turn" : ""}{tile.g ? " · " + GROUND[tile.g.k].n.toLowerCase() : ""}{tile.a ? " · " + airWord(tile.a) : ""}{tile.z ? " · " + zoneWord(tile.z) : ""}</div>}
        <div className={"tc-log" + (open ? " is-open" : "")} ref={logRef} role="log" aria-live="polite" onClick={() => setOpen(!open)} style={{ fontSize: FS(12, 13), fontFamily: SERIF }}>{recent.map((l, i) => <div key={bt.log.length - recent.length + i} className="tc-ll" style={{ color: l.k === "g" ? "#8fdcab" : l.k === "b" ? "#ff9f90" : l.k === "e" ? "#d9b8ff" : "#d8d5cb" }}>{l.t}</div>)}</div>
      </div>
      <div className="tc-side" style={{ background: T.bg, borderColor: T.line }}>{panel}</div>
    </div>
  );
}
