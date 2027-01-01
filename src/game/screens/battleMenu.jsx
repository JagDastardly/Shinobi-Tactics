/* What you can do on your turn: a quick row, then categories, then the skills inside one */
import React from "react";
import { canYield } from "../actions/battle.js";
import { T, THEME } from "../core/theme.js";
import { clone } from "../core/helpers.js";
import { NC } from "../data/jutsu.js";
import { FORMS, lasting } from "../battle/forms.js";
import { formAs } from "../combat/cloak.js";
import { isMatch } from "../systems/toll.js";
import { DIES, FormBtn, deadly, tollOf } from "../ui/lastGate.jsx";
import { GateLadder } from "../ui/gateLadder.jsx";
import { gateOf } from "../combat/gates.js";
import { calcDmg } from "../combat/core.js";
import { knowsNature } from "../combat/insight.js";
import { Versus } from "../ui/natures.jsx";
import { multHere, seenOf } from "../combat/rules.js";
import { FOCUS, isBig, kaiChance, rangeCost, rulesOf } from "../combat/fight.js";
import { KINDS, ORDERS, TOGETHER, pairName } from "../combat/ally.js";
import { fightable } from "../combat/loadout.js";
import { deedOf, shortOf } from "../data/deeds.js";
import { techSlots } from "../core/slots.js";
import { ROLES, rolesOf } from "../data/skillRoles.js";
import { CAT_ORDER, catInfo, catOf } from "../battle/skills.js";
import { Icon } from "../ui/art.jsx";
import { Sure } from "../ui/pieces.jsx";

/* a button that asks once more, or an ordinary one */
const Btn1 = ({ onSure, ask, ...x }) => (onSure ? <Sure onSure={onSure} ask={ask} {...x} /> : <button {...x} />);
const CAT_ICON = { nin: "jutsu", tai: "train", gen: "powers", sup: "rule", med: "people", form: "live", gates: "powers", move: "compass", item: "shop" };

/* why a skill cannot be used right now, or null */
function blockedBy(m, bt) {
  const r = rulesOf(m);
  if (r) {
    if (r.once && ((bt.used || {})[m.name] || 0) >= r.once) return "spent";
    const cd = (bt.cool || {})[m.name] || 0;
    if (r.cd && cd > 0) return cd + " turn" + (cd === 1 ? "" : "s");
    if (r.needsForm && !r.needsForm.includes(bt.p.form)) return "needs form";
  }
  const kd = ["ken", "wep"].includes(m.kind) ? "tai" : m.kind;
  if (bt.rules && (bt.rules.ban || []).includes(kd)) return "not in this trial";
  if ((m.cost || 0) > bt.p.ck) return "low chakra";
  return null;
}

/* the short words on a button; the full story is in its label */
function tagsOf(m) {
  if (m.kind === "buff") return [{ evade: "dodge", atk: "attack up", def: "guard and shield", acc: "aim and reading up", sage: "all up", ckback: "chakra back", grow: "attack and guard up", red: "all in, may kill you", baryon: "all in", izanagi: "refuse death" }[m.eff || "atk"] || "power up"];
  { const D = m.fitted && m.quiet ? deedOf(m) : null; if (D) return D.guise ? ["you look like them", "dodge"] : shortOf(D).slice(0, 3); }
  if (m.kind === "heal") return ["heals " + (m.pow >= 900 ? "all" : m.pow || 20), "stops bleeding"];
  const f = rolesOf(m).map((r) => ROLES[r].t);
  if (isBig(m)) f.unshift("takes a turn");
  if (m.eff === "burn") f.push("burns");
  if (m.eff === "izanami") f.push("ends it");
  if (m.pierce && !f.includes("breaks guards")) f.push("beats guards");
  if (m.kind === "gen") f.push("illusion");
  if (m.self) f.push("costs " + m.self + " HP");
  return f;
}

export function battleMoves(game) {
  const { playerMoves, bt, evadeCost } = game;
  return playerMoves().map((m) => (m.kind === "buff" && m.eff === "evade" ? { ...m, base: m.cost, cost: evadeCost(bt.p, m.cost || 0) } : m));
}

/* who forms the hand seals. The same setting as under Options */
export const SealSwitch = ({ mode, set }) => <button className="bt-seals" data-seals={mode} onClick={() => set(mode === "hand" ? "auto" : "hand")} data-hint={"Hand seals|" + (mode === "hand" ? "You form them. Clean seals are worth something extra twice a fight. Press to leave them to your character." : "Your character forms them, as well as their skill allows. Press to form them yourself.")} style={{ color: T.soft, border: "1px solid " + T.line, background: T.panel }}>Hand seals: <b style={{ color: T.text }}>{mode === "hand" ? "by hand" : "automatic"}</b></button>;

export function BattleMenu({ game }) {
  const { bt, c, act, castMove, sealMode, setSealMode, enterForm, flee, orderAlly, surrender, setModal, ITEM_DEF, owner, setBt, setC, accent, btCat, setBtCat, btNat, setBtNat } = game;
  const all = battleMoves(game);
  const skills = all.filter((m) => m.kind !== "range");
  const moves = all.filter((m) => m.kind === "range");
  const forms = Object.keys(FORMS).filter((k) => { try { return !FORMS[k].ladder && FORMS[k].needs(c); } catch (e) { return false; } });
  const items = Object.entries(c.items || {}).filter(([, n]) => n > 0);
  const fav = c.fav || [];
  const strip = (m) => { const { base, ...r } = m; return base === undefined ? r : { ...r, cost: base }; };
  const use = (m) => castMove(strip(m));
  const setFav = (n) => setC((prev) => ({ ...prev, fav: (prev.fav || []).includes(n) ? prev.fav.filter((x) => x !== n) : (prev.fav || []).concat([n]).slice(-6) }));

  const skill = (m, star) => {
    const no = blockedBy(m, bt);
    const col = m.nature ? NC[m.nature] || T.gold : null;
    return (
      <div key={m.name} className="bt-skill" data-skill={m.base || m.name} data-move={JSON.stringify(m)}>
        <Btn1 {...(!no && deadly(m) ? { onSure: () => use(m), ask: DIES } : { onClick: () => { if (!no) use(m); } })} aria-disabled={!!no} className={"bt-skill-b" + (no ? " is-off" : "")}
          style={{ color: no ? T.dim : T.text, background: T.panel, border: "1px solid " + (no ? T.line : m.tier >= 6 ? T.gold + "99" : col ? col + "66" : T.line), borderLeft: "3px solid " + (no ? T.line : col || (m.tier >= 6 ? T.gold : accent)) }}>
          <span className="bt-skill-n">{m.name}</span>
          <span className="bt-skill-s" style={{ color: T.soft }}>
            {m.seals > 0 ? m.seals + " seal" + (m.seals === 1 ? "" : "s") : "instant"}{m.cost ? " · " + m.cost + " chakra" : " · free"}{m.pow && m.kind !== "heal" && m.kind !== "buff" ? " · pow " + m.pow : ""}
            {no ? <b style={{ color: T.bad }}> · {no}</b> : seenOf(bt, m) ? <b style={{ color: T.bad }}> · seen</b> : null}{no ? null : <Versus m={m} e={knowsNature(bt.p, bt.e, c, bt) ? bt.e : null} />}
          </span>
          {tagsOf(m).length > 0 && <span className="bt-skill-t" style={{ color: THEME.light ? T.gold : col || T.gold }}>{tagsOf(m).join(" · ")}</span>}
          {!no && tollOf(m) && <span className="bt-skill-t" data-toll style={{ color: T.bad }}>{tollOf(m)}</span>}
        </Btn1>
        {star && <button className="bt-star" aria-pressed={fav.includes(m.name)} aria-label={(fav.includes(m.name) ? "Take " : "Keep ") + m.name + (fav.includes(m.name) ? " out of quick skills" : " in quick skills")}
          onClick={() => setFav(m.name)} style={{ color: fav.includes(m.name) ? T.gold : T.dim }}>{fav.includes(m.name) ? "\u2605" : "\u2606"}</button>}
      </div>
    );
  };

  const ban = (k) => !!(bt.rules && (bt.rules.ban || []).includes(k)); const p = bt.p, al = bt.ally;
  const big = (cls, on, off, hint, col, head, sub) => <button className={"bt-act " + cls} disabled={off} onClick={on} data-hint={hint} style={{ background: T.panel2, border: "1px solid " + (off ? T.line : col + "88"), color: off ? T.dim : T.text }}>{head}{sub && <span style={{ color: off ? T.dim : col }}>{sub}</span>}</button>;
  const callCost = p.spec === "sum" ? 10 : 24;
  const bar = (
    <div className="bt-bar">
      {big("is-guard", () => act({ kind: "guard" }), ban("guard"), "Guard|Take less than half from whatever they do this turn, steady yourself and get back 12 chakra. It does nothing against illusions, and some techniques break it.", T.good, "Guard", "less than half")}
      {big("is-focus", () => act({ kind: "focus" }), false, "Focus|Get back " + FOCUS(p) + " chakra and some composure. You are wide open while you do it, so pick a turn when they are not attacking.", T.ck, "Focus", "+" + FOCUS(p) + " chakra")}
      {p.fx.held > 0 && big("is-kai", () => act({ kind: "kai" }), false, "Break the illusion|Stop your chakra and start it again. About " + kaiChance(p) + "% to work. It uses your turn.", T.epic, "Break free", kaiChance(p) + "%")}
      {c.summon && big("is-call", () => act({ kind: "call" }), !!bt.called || p.ck < callCost, "Call your summons|" + (al && al.up ? "It hits once, hard, and is gone, because somebody is already beside you." : "It stays and fights beside you.") + " Once a fight.", T.gold, "Summon", bt.called ? "already came" : callCost + " chakra")}
      {al && al.up && big("is-pair", () => act({ kind: "together" }), (bt.link || 0) < TOGETHER, pairName(bt) + "|A joint technique with " + al.n + ". It cannot miss, and shakes them badly. It needs four turns side by side first.", T.gold, pairName(bt), (bt.link || 0) < TOGETHER ? bt.link + " of " + TOGETHER : "ready")}
      <Sure className="bt-act" data-do="flee" onSure={flee} ask="Really withdraw?" data-hint={"Withdraw|Try to break off. Speed helps, and so do long range and mist. If it fails they hit you on the way."} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft }}>Withdraw</Sure>
      {canYield(bt) && <Sure className="bt-act" data-do="surrender" onSure={surrender} ask="Really surrender?" data-hint={"Surrender|Put your hands up. The fight ends, you are not killed, and it costs you money and standing. Some opponents will not accept it."} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft }}>Surrender</Sure>}
      {owner && <button onClick={() => { const b = clone(bt); b.e.hp = 0; b.over = true; b.win = true; b.log.push({ t: b.e.name + " goes down.", k: "e" }); setBt(b); }} style={{ background: T.panel2, border: "1px solid " + T.epic + "77", color: T.epic }}>◆ Instant win</button>}
    </div>
  );
  const ally = al && (
    <div className="bt-ally" style={{ background: T.panel, border: "1px solid " + (al.up ? T.gold + "55" : T.line) }}>
      <div className="bt-ally-h"><b style={{ color: al.up ? T.text : T.dim }}>{al.n}</b><span style={{ color: T.dim }}>{al.up ? KINDS[al.k] + " · " + Math.max(0, al.hp) + "/" + al.max : "out of this fight"}</span></div>
      {al.up && <div className="bt-orders" role="group" aria-label={"What " + al.n + " does"}>{Object.entries(ORDERS).map(([k, o]) => <button key={k} aria-pressed={al.order === k} data-hint={o.n + "|" + o.d + " Changing the order does not use your turn."} onClick={() => orderAlly(k)} style={{ color: al.order === k ? T.text : T.soft, background: al.order === k ? T.gold + "2e" : "transparent", border: "1px solid " + (al.order === k ? T.gold : T.line) }}>{o.n}</button>)}</div>}
    </div>
  );

  /* mid-technique: finish it, or do something about what is coming */
  if (p.weaving && btCat !== "item") {
    return (
      <div className="bt-menu">
        <button className="bt-release" onClick={() => act({ kind: "release" })} style={{ background: "linear-gradient(120deg," + T.gold + "44," + T.panel + ")", border: "1px solid " + T.gold, color: T.text }} data-hint={"Release|" + p.weaving.move.name + " has been prepared for a whole turn, and is half as strong again."}><b>Release {p.weaving.move.name}</b><span style={{ color: T.soft }}>It is formed. Doing anything else lets it go and gives back half the chakra.</span></button>
        {ally}{bar}
        {items.length > 0 && !ban("item") && <button className="bt-act" style={{ marginTop: 8, width: "100%", minHeight: 42, borderRadius: "var(--rad, 10px)", background: T.panel2, border: "1px solid " + T.line, color: T.text }} onClick={() => setBtCat("item")}>Use an item and keep it formed</button>}
      </div>
    );
  }

  /* ---------- the front menu ---------- */
  if (!btCat) {
    const est = (m) => (["buff", "heal"].includes(m.kind) ? 0 : calcDmg(bt.p, bt.e, m.kind, m.pow || 0, m.nature, m.pierce, 0.5) * multHere(bt, bt.p, bt.e, m, rolesOf(m), {}) * (bt.e.guard && m.kind !== "gen" && !m.pierce && !rolesOf(m).includes("crack") ? 0.45 : 1) * (isBig(m) ? 0.75 : 1));
    const ready = skills.filter((m) => !blockedBy(m, bt));
    const picked = fav.map((n) => skills.find((m) => m.name === n)).filter(Boolean);
    const best = ready.filter((m) => m.name !== "Strike" && !lasting(m) && est(m) > 0).sort((a, b) => est(b) - est(a)).slice(0, 3);
    const quick = picked.length ? picked : [skills.find((m) => m.name === "Strike")].concat(best).filter(Boolean);
    const cats = CAT_ORDER.map((k) => ({ ...catInfo(k), list: skills.filter((m) => catOf(m).k === k) }));
    const cat = ({ k, n, d, count, off, word }) => (
      <button key={k} className="bt-cat" data-cat={k} disabled={off} onClick={() => { setBtNat(null); setBtCat(k); }}
        style={{ background: "linear-gradient(150deg," + accent + (off ? "08" : "1c") + "," + T.panel + " 60%)", border: "1px solid " + (off ? T.line : accent + "55"), color: off ? T.dim : T.text }}>
        <span className="bt-cat-i" style={{ color: off ? T.dim : accent }}><Icon name={CAT_ICON[k]} size={18} /></span>
        <span className="bt-cat-n">{n}<i style={{ color: T.dim }}>{off ? "none known" : word || count}</i></span>
        <span className="bt-cat-d" style={{ color: T.dim }}>{d}</span>
      </button>
    );
    return (
      <div className="bt-menu">
        <SealSwitch mode={sealMode} set={setSealMode} />
        <div className="bt-lab" style={{ color: T.text }}>{picked.length ? "Quick Skills" : "Best Right Now"}</div>
        <div className="bt-grid">{quick.map((m) => skill(m))}</div>
        {bar}
        <div className="bt-lab" style={{ color: T.text, marginTop: 12 }}>Choose a Skill</div>
        <div className="bt-cats">
          {cats.filter((x) => x.list.length || ["nin", "gen", "sup"].includes(x.k)).map((x) => cat({ ...x, count: x.list.length, off: !x.list.length }))}
          {bt.p.gates > 0 && cat({ k: "gates", n: "Gates", d: "Open the limits of your body, one after another.", word: gateOf(bt.p) ? gateOf(bt.p) + " open" : "shut" })}
          {forms.length > 0 && cat({ k: "form", n: "Transform", d: "States you hold, and pay for.", count: forms.length })}
          {cat({ k: "move", n: "Movement", d: "Change the distance between you.", word: bt.p.range === "far" ? "long" : bt.p.range })}
          {items.length > 0 && !ban("item") && cat({ k: "item", n: "Items", d: "Pills, bombs and tags.", count: items.reduce((a, [, n]) => a + n, 0) })}
        </div>
        {ally}
        {bt.turn === 1 && fightable(c).length > techSlots(c) && <button className="bt-act bt-load" onClick={() => setModal("loadout")} style={{ background: "transparent", border: "1px dashed " + accent + "88", color: T.soft }}>Before it starts: change the techniques you brought</button>}
        <div className="bt-touch" style={{ color: T.dim }}>Press and hold any skill to read what it does.</div>
      </div>
    );
  }

  /* ---------- inside a category ---------- */
  const special = { gates: ["The Eight Gates", "They stay open until you close them. Opening one does not use your turn."], form: ["Transform", "States you hold, and pay for. Opening one does not use your turn."], move: ["Movement", "Changing the distance uses your turn."], item: ["Items", bt.p.spec === "wep" || (bt.p.gp && bt.p.gp.quick) ? "Your first each turn is free." : "Using one takes your turn."] }[btCat];
  const info = special ? { n: special[0], d: special[1] } : catInfo(btCat);
  const list = special ? [] : skills.filter((m) => catOf(m).k === btCat).sort((a, b) => (a.tier || 0) - (b.tier || 0) || (a.pow || 0) - (b.pow || 0));
  const nats = [...new Set(list.map((m) => m.nature || "Chakra"))];
  const shown = btNat && nats.includes(btNat) ? list.filter((m) => (m.nature || "Chakra") === btNat) : list;
  return (
    <div className="bt-menu">
      <div className="bt-sub-h">
        <button className="bt-back" aria-label="All skills" onClick={() => setBtCat(null)} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>← All skills</button>
        <div className="min-w-0"><b style={{ color: accent }}>{info.n}</b><span style={{ color: T.dim }}>{info.d}</span></div>
      </div>
      {nats.length > 1 && list.length > 6 && (
        <div className="bt-nats" role="group" aria-label="Nature">
          {[null].concat(nats).map((n) => <button key={n || "all"} aria-pressed={btNat === n} onClick={() => setBtNat(n)} style={{ color: btNat === n ? T.text : T.soft, border: "1px solid " + (btNat === n ? (NC[n] || accent) : T.line), background: btNat === n ? (NC[n] || accent) + "2e" : "transparent" }}>{n ? n.replace(/ Release$/, "") : "All " + list.length}</button>)}
        </div>
      )}
      {!special && <div className="bt-grid">{shown.map((m) => skill(m, true))}</div>}
      {btCat === "move" && <div className="bt-grid">{moves.map((m) => {
        const here = bt.p.range === m.to; const cost = rangeCost(bt, m); const off = here || cost > bt.p.ck || bt.p.fx.pin > 0;
        return <div className="bt-skill" key={m.to} data-skill={m.base || m.name} data-move={JSON.stringify(m)}><button className={"bt-skill-b" + (off ? " is-off" : "")} aria-disabled={off} onClick={() => { if (!off) act(m); }} style={{ background: T.panel, border: "1px solid " + (here ? T.gold : T.line), color: off ? T.dim : T.text }}>
          <span className="bt-skill-n">{m.name}</span><span className="bt-skill-s" style={{ color: T.soft }}>{here ? "you are here" : bt.p.fx.pin > 0 ? "you are held" : cost + " chakra"}</span><span className="bt-skill-t" style={{ color: T.gold }}>{m.to === "close" ? "taijutsu range" : m.to === "far" ? "ninjutsu range" : "between"}</span></button></div>;
      })}</div>}
      {btCat === "gates" && <div className="bt-grid"><GateLadder duel f={bt.p} match={isMatch(bt.ctx)} open={(n) => enterForm("gates", n)} shut={() => enterForm("shut")} /></div>}
      {btCat === "form" && <div className="bt-grid">{forms.map((k) => {
        const bond = c.beast ? c.beast.stage || 0 : undefined, fm = formAs(k, bond); const on = bt.p.form === k; const no = gateOf(bt.p) ? "not with a Gate open" : bt.p.weak > 0 ? "too shaken" : null, off = !on && (!!no || (fm.enter || 0) > bt.p.ck);
        return <div className="bt-skill" key={k} data-form={k} data-bond={bond}><FormBtn k={k} f={fm} on={on} off={off} left={bt.p.formLeft} note={no} go={() => enterForm(k)} sub={<span className="bt-skill-t" style={{ color: T.epic }}>×{fm.atk} attack</span>} /></div>;
      })}</div>}
      {btCat === "item" && <div className="bt-grid">{items.map(([id, n]) => {
        const it = ITEM_DEF[id] || {}; const d = it.d || "";
        return <div className="bt-skill" key={id} data-hint={(it.n || id) + "|" + d}><button className="bt-skill-b" onClick={() => act(null, id)} style={{ background: T.panel, border: "1px solid " + T.gold + "66", color: T.text }}>
          <span className="bt-skill-n">{it.n || id} ×{n}</span><span className="bt-skill-s" style={{ color: T.soft }}>{d}</span></button></div>;
      })}</div>}
      {bar}
    </div>
  );
}
