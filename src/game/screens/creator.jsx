/* Choosing a face. The same studio is used before you are born and, with less to change, in the mirror */
import React, { useEffect, useRef, useState } from "react";
import { FS, SERIF, T } from "../core/theme.js";
import { INHERITED, UNLOCKS, canBeard, shave, CLOTHES, CLOTHS, EYES, FIXED, HAIRS, NEEDS, ODD_SKINS, PARTS, SKINS, mayWear, mend, randomLook, saveWardrobe, wardrobe } from "../data/looks.js";
import { agedLook } from "../data/looks.js";

import { Figure } from "../ui/look.jsx";
import { EYE_NAMES } from "../ui/eyeArt.js";

const MARKS = ["#8f2f2a", "#b5402c", "#d9912f", "#2f5a45", "#3d4f94", "#7a4d8f", "#2b2024", "#ece9df"];
/* what is on each page: [slot, title, crop] picks a shape; [slot, title, colours, when] picks a colour */
const TABS = [
  ["body", "Body", [["skin", "Skin", SKINS.concat(ODD_SKINS.map((x) => x[0]))], ["build", "Build", "body"], ["height", "Height", "body"], ["head", "Face shape", "face"]]],
  ["face", "Face", [["eyes", "Eyes", "face"], ["eyeL", "Eye colour", EYES], ["eyeR", "Other eye", EYES], ["brow", "Brows", "face"], ["nose", "Nose", "face"], ["mouth", "Mouth", "face"]]],
  ["hair", "Hair", [["hairC", "Colour", HAIRS], ["hairF", "Front", "bust"], ["hairB", "Back", "back"], ["hairM", "Streaks", "bust"], ["hairC2", "Second colour", HAIRS, (l) => l.hairM !== "none"], ["beard", "Beard", "face"]]],
  ["marks", "Marks", [["mark", "Markings", "face"], ["markC", "Paint colour", MARKS, (l) => l.mark !== "none" || l.mask !== "none"], ["scar", "Scars", "face"], ["glasses", "Eyewear", "face"]]],
  ["head", "Headwear", [["hat", "Headwear", "bust"], ["bandC", "Headband cloth", CLOTHS, (l) => ["band", "tilt", "cap", "cut"].includes(l.hat) || l.neck === "band"], ["mask", "Mask", "bust"]]],
  ["clothes", "Clothes", [["top", "Top", "body"], ["topC", "Top colour", CLOTHS], ["trimC", "Trim", CLOTHS], ["legs", "Legs", "body"], ["legsC", "Leg colour", CLOTHS], ["coat", "Coat", "body"], ["coatC", "Coat colour", CLOTHS, (l) => l.coat !== "none"], ["coatP", "Coat pattern", "body", (l) => !["none", "medic", "kage"].includes(l.coat)], ["patC", "Pattern colour", CLOTHS, (l) => !["none", "medic", "kage"].includes(l.coat) && l.coatP !== "none"]]],
  ["extras", "Extras", [["neck", "Neck", "body"], ["neckC", "Accent colour", CLOTHS], ["hands", "Hands", "body"], ["feet", "Feet", "body"], ["feetC", "Shoe colour", CLOTHS], ["carry", "Carried", "body"]]],
];
const POSES = [["Your own way", {}], ["Seal", { arms: "seal" }], ["Wave", { arms: "wave" }], ["Arms crossed", { arms: "cross" }], ["Hands on hips", { arms: "hips" }], ["Hand to chin", { arms: "chin" }], ["Fist up", { arms: "fist" }], ["Hand on heart", { arms: "chest" }], ["Hands clasped", { arms: "clasp" }], ["Strike", { lunge: 0.8 }]];
const AGES = [["As a child", 9], ["Grown", 25], ["Old", 72]];

/* what the blood may open, for trying on before it does */
const S3 = [1, 2, 3].map((n) => ["Sharingan, " + ["one", "two", "three"][n - 1] + " tomoe", { k: "sharingan", n }]);
const MK = [["Amaterasu", "black"], ["Tsukuyomi", "dream"], ["Susanoo", "avatar"], ["Kamui", "warp"], ["Kotoamatsukami", "bind"], ["Izanagi", "chain"], ["Izanami", "loop"]].map(([n, p]) => ["Mangekyo: " + n, { k: "mangekyo", p }]);
const BYA = [["Byakugan", { k: "byakugan" }], ["Byakugan, in use", { k: "byakugan", on: true }], ["Tenseigan", { k: "tenseigan", on: true }]]; const RIN = [["Rinnegan", { k: "rinnegan" }]]; const JOG = [["Jogan", { k: "jogan", only: "R" }]];
const eyesFor = (clan, first) => (clan === "Uchiha" ? [["Your own", null], ...S3, ...MK, ["Eternal Mangekyo", { k: "mangekyo", p: "black", e: true }], ["Uchiha Rinnegan", { k: "rinnegan", n: 6 }], ["Rinne Sharingan", { k: "rinne" }]] : clan === "Hyuga" ? BYA : clan === "Otsutsuki" ? (first === "sharingan" ? [S3[2], ...MK, ...BYA.slice(0, 1), ...JOG, ...RIN] : first === "rinnegan" ? [...RIN, ...JOG, ...BYA.slice(0, 1)] : [...BYA, ...JOG, ...RIN]).concat([["Rinne Sharingan, on the brow", { k: "byakugan", third: true }]]) : null);

/* everything that has to be earned: what is yours, what is your family's, how, how far, and who did it */
function Unlocks({ c, look, got, accent }) {
  const items = (k) => Object.entries(PARTS).flatMap(([slot, l]) => l.filter((p) => p.need === k).map((p) => [slot, p]));
  const row = (k) => { const u = UNLOCKS[k], has = got.includes(k), it = items(k); if (!it.length) return null; const f = (c.fam || {})[k], who = has && u.fam && f && f.by ? "Won by " + f.by + (f.y ? ", " + f.y : "") : has ? (u.fam ? "Yours to keep, and your family's" : "Earned") : u.at ? u.at(c) : "Not yet"; const [slot, p] = it[0]; const crop = slot === "mask" || slot === "mark" ? "face" : slot === "hat" ? "bust" : "body";
    return <div key={k} className="lk-un" data-unlock={k} data-has={has || undefined} style={{ border: "1px solid " + (has ? accent : T.line), background: T.panel }}><span className="lk-un-f"><Figure look={{ ...look, ...(slot === "hat" || slot === "mask" ? { hat: "none", mask: "none" } : slot === "coatP" ? { coat: "cloak", carry: "none" } : {}), [slot]: p.id }} w={64} h={crop === "body" ? 92 : 66} crop={crop} still /></span><span><b style={{ color: T.text }}>{u.n}</b><span style={{ color: T.soft }}>{it.map(([, x]) => x.n).filter((x, i, a) => a.indexOf(x) === i).join(", ")}</span><i style={{ color: has ? T.good : T.gold }}>{has ? "✓ " : ""}{who}</i></span></div>; };
  const part = (t, d, l) => <><h3 style={{ color: T.text, fontFamily: SERIF }}>{t}</h3><p style={{ color: T.soft }}>{d}</p><div className="lk-uns">{l.map(row)}</div></>; const ks = Object.keys(UNLOCKS);
  return <div className="lk-unl">{part("Yours", "Given for who you are. The next life earns these again.", ks.filter((k) => !UNLOCKS[k].fam))}{part("Your Family's", "Once anybody in the family has earned one, everybody after them has it.", ks.filter((k) => UNLOCKS[k].fam))}</div>;
}

export function Studio({ look, onChange: change, mirror, accent, clan, gender, age: years, heir, still, firstEye, c, got = [], save }) {
  /* in the mirror your age counts; at creation it is the grown man who is being drawn */
  const who = { gender, ...(mirror ? { age: years } : {}) }; const onChange = (n) => change(shave(n, who));
  const [tab, setTab] = useState(mirror ? "hair" : "body"); const [up, setUp] = useState(false); const [left, setLeft] = useState(false); const [pose, setPose] = useState(0); const [age, setAge] = useState(1); const [w, setW] = useState(wardrobe); const past = useRef([]); const [, tick] = useState(0); const [note, setNote] = useState(""); const [ey, setEy] = useState(0); const eyeList = mirror ? null : eyesFor(clan, firstEye); const tryEye = eyeList ? eyeList[ey % eyeList.length] : null;
  const [sub, setSub] = useState({}); const hide = !!w.hide; const setHide = (v) => { const n = { ...w, hide: v }; setW(n); saveWardrobe(n); };
  const l = mend(look); const fixed = (k) => !!mirror && (FIXED.includes(k) || heir && INHERITED.includes(k)); const tabs = TABS.map(([k, n, rows]) => [k, n, rows.filter((r) => !fixed(r[0]) && (r[0] !== "beard" || canBeard(who)))]).filter((t) => t[2].length); const cur = tabs.find((t) => t[0] === tab) || tabs[0]; const rows = cur[2].filter((q) => !q[3] || q[3](l)), row = rows.find((q) => q[0] === sub[cur[0]]) || rows[0], own = !["fits", "unlocks"].includes(tab);
  const push = (n) => { past.current.push(l); if (past.current.length > 60) past.current.shift(); onChange(n); tick((q) => q + 1); };
  const set = (k, v) => { if (l[k] === v) return; setNote(""); push({ ...l, [k]: v, ...(k === "eyeL" && l.eyeL === l.eyeR ? { eyeR: v } : {}) }); };
  const undo = () => { const p = past.current.pop(); if (p) { onChange(p); tick((q) => q + 1); } };
  const wearable = (n) => { const o = { ...n }; Object.keys(PARTS).forEach((k) => { if (!mayWear(k, o[k], got)) o[k] = l[k]; }); return o; };
  const some = (keys) => { const r = randomLook("dice" + Math.random(), { clan: keys ? null : clan, gender }); const o = { ...l }; (keys || Object.keys(r)).forEach((k) => { if (!fixed(k) && k !== "v") o[k] = r[k]; }); setNote(""); push(wearable(o)); };
  const keepFit = () => { const f = w.fits.concat([{ ...l, dye: undefined, born: undefined }]).slice(-8); const n = { ...w, fits: f }; setW(n); saveWardrobe(n); setNote("Saved. It will be here in every life."); };
  const dropFit = (i) => { const n = { ...w, fits: w.fits.filter((x, j) => j !== i) }; setW(n); saveWardrobe(n); };
  const wearFit = (f) => { const o = { ...l }; Object.keys(f).forEach((k) => { if (!fixed(k) && f[k] !== undefined && k !== "v") o[k] = f[k]; }); push(wearable(o)); };
  useEffect(() => { if (["clothes", "extras"].includes(tab)) return; setUp(tab === "hair" && row[0] === "hairB"); }, [tab, row[0]]); // eslint-disable-line
  const A = AGES[age][1]; const shown = mirror ? look.shown || l : { ...agedLook(shave(l, { gender, age: A }), A, false), kid: A < 13 ? 1 : 0, eyeKind: tryEye ? tryEye[1] : null };
  const small = typeof window !== "undefined" && window.innerWidth < 700; const b = (on) => ({ background: on ? accent + "33" : T.panel2, border: "1px solid " + (on ? accent : T.line), color: T.text });
  return (
    <div className="lk-root" data-studio>
      <div className="lk-stage" style={{ borderColor: T.line }}>
        {save}
        <button className="lk-view" onClick={() => setLeft(!left)} aria-label="Face the other way"><Figure look={{ ...shown, ...(mirror ? { ...l, hairC: shown.hairC, kid: shown.kid, old: shown.old, eyeKind: shown.eyeKind } : {}) }} w={small ? 116 : 250} h={small ? 175 : 380} up={up} left={left} live={!still} scene="dusk" pose={POSES[pose][1]} label={"You, from the " + (up ? "back" : "front")} /></button>
        <div className="lk-stage-b">
          <button style={b(up)} aria-pressed={up} onClick={() => setUp(!up)}>{up ? "See the front" : "See the back"}</button>
          <button style={b(false)} onClick={() => setPose((pose + 1) % POSES.length)}>{POSES[pose][0]}</button>
          {!mirror && <button style={b(false)} onClick={() => setAge((age + 1) % AGES.length)}>{AGES[age][0]}</button>}
          <button style={b(false)} disabled={!past.current.length} onClick={undo}>Undo</button>
        </div>
        <div className={"lk-eyes" + (cur[0] !== "face" && !tryEye ? " is-plain" : "")}><Figure look={{ ...shown, ...(mirror ? { ...l, eyeKind: shown.eyeKind } : {}), hat: ["tilt", "hood"].includes(l.hat) ? "none" : l.hat, mask: ["cat", "bird", "blank", "oni"].includes(l.mask) ? "none" : l.mask }} w={small ? 138 : 236} h={small ? 48 : 78} crop="eyes" live={!still} label="Your eyes, close up" />
          {shown.eyeKind && !tryEye && <span>{EYE_NAMES[shown.eyeKind.k]}</span>}{tryEye && <div className="lk-try"><button aria-label="The eye before" onClick={() => setEy((ey + eyeList.length - 1) % eyeList.length)}>‹</button><span data-eye={tryEye[1] ? tryEye[1].k : "own"}>{tryEye[0]}</span><button aria-label="The next eye" onClick={() => setEy((ey + 1) % eyeList.length)}>›</button></div>}
        </div>
        <div className="lk-stage-b"><button className="lk-dice" onClick={() => some(null)} style={b(false)}>Surprise me</button><button style={b(false)} onClick={() => some(["hairF", "hairB", "hairC", "hairC2", "hairM"])}>Only hair</button><button style={b(false)} onClick={() => some(CLOTHES)}>Only clothes</button></div>
      </div>
      <div className="lk-pick">
        <div className="ar-tabs" role="tablist" aria-label="Parts">{tabs.map(([k, n]) => <button key={k} role="tab" data-look-tab={k} aria-selected={own && cur[0] === k} onClick={() => setTab(k)} style={{ color: own && cur[0] === k ? T.text : T.soft, background: own && cur[0] === k ? accent + "2e" : "transparent", border: "1px solid " + (own && cur[0] === k ? accent : T.line) }}>{n}</button>)}<button role="tab" data-look-tab="fits" aria-selected={tab === "fits"} onClick={() => setTab("fits")} style={{ color: T.soft, border: "1px solid " + (tab === "fits" ? accent : T.line), background: tab === "fits" ? accent + "2e" : "transparent" }}>Saved {w.fits.length || ""}</button>{c && <button role="tab" data-look-tab="unlocks" aria-selected={tab === "unlocks"} onClick={() => setTab("unlocks")} style={{ color: T.soft, border: "1px solid " + (tab === "unlocks" ? accent : T.line), background: tab === "unlocks" ? accent + "2e" : "transparent" }}>Unlocks</button>}</div>
        {own && <div className="lk-subs" role="tablist" aria-label={cur[1]}>{rows.map((q) => <button key={q[0]} role="tab" data-look-part={q[0]} aria-selected={q === row} onClick={() => setSub({ ...sub, [cur[0]]: q[0] })} style={{ color: q === row ? accent : T.soft, borderColor: q === row ? accent : "transparent" }}>{q[1]}</button>)}{rows.some((q) => !Array.isArray(q[2]) && PARTS[q[0]].some((p) => p.need && !got.includes(p.need))) && <label style={{ color: T.soft }}><input type="checkbox" data-hide-locked checked={hide} onChange={(e) => setHide(e.target.checked)} /> Hide locked</label>}</div>}
        {eyeList && cur[0] === "face" && <p style={{ color: T.soft, fontFamily: SERIF, fontSize: 13.5, margin: "0 0 10px" }}>{clan === "Uchiha" ? "You will be born with the eyes you choose here. What the blood does to them later is up to the life. Try on what may come, under the close-up." : clan === "Hyuga" ? "Your clan is born with the Byakugan. It hides the colour you choose here, and your children may still inherit it." : "Your eyes open with you. Try on what may come, under the close-up."}</p>}
        {tab === "fits" ? <div className="lk-fits">
          <button className="ar-b" onClick={keepFit} style={b(false)}>Save this look</button>{note && <span style={{ color: T.good }}>{note}</span>}
          {!w.fits.length && <p style={{ color: T.soft, fontFamily: SERIF }}>Nothing saved yet. Looks you save here can be worn in any life.</p>}
          <div className="lk-grid">{w.fits.map((f, i) => <div key={i} className="lk-fit"><button className="lk-opt" onClick={() => wearFit(f)} aria-label={"Wear saved look " + (i + 1)} style={b(false)}><Figure look={mend(f)} w={76} h={112} /></button><button className="lk-x" onClick={() => dropFit(i)} style={{ color: T.soft }}>Forget it</button></div>)}</div>
        </div> : tab === "unlocks" ? <Unlocks c={c} look={l} got={got} accent={accent} /> : [row].map(([slot, title, how]) => Array.isArray(how) ? (
          <fieldset key={slot} className="lk-row"><legend style={{ color: T.soft }}>{title}</legend><div className="lk-dots" role="radiogroup" aria-label={title}>{how.map((h, i) => { const n = slot === "skin" ? (i < SKINS.length ? "Skin " + (i + 1) + " of " + SKINS.length : ODD_SKINS[i - SKINS.length][1]) : title + " " + (i + 1); return <button key={h} role="radio" aria-checked={l[slot] === h} aria-label={n} title={n} data-colour={slot + ":" + h} onClick={() => set(slot, h)} style={{ background: h, boxShadow: l[slot] === h ? "0 0 0 2px " + T.bg + ", 0 0 0 4px " + accent : "inset 0 0 0 1px rgba(127,127,127,.5)" }} />; })}<label className="lk-any" title="Any colour" style={{ borderColor: how.includes(l[slot]) ? T.line : accent, color: T.soft }}><input type="color" value={l[slot]} aria-label={title + ", any colour"} onChange={(ev) => set(slot, ev.target.value)} />Any</label></div></fieldset>
        ) : (
          <fieldset key={slot} className="lk-row"><legend style={{ color: T.soft }}>{title}</legend><div className="lk-grid" role="radiogroup" aria-label={title}>{PARTS[slot].filter((p) => !hide || mayWear(slot, p.id, got) || l[slot] === p.id).map((p) => { const ok = mayWear(slot, p.id, got); const on = l[slot] === p.id; const cr = how === "back" ? "body" : how; const d = cr === "face" ? [70, 70] : cr === "bust" ? [70, 78] : [70, 104]; const bald = slot === "scar" || slot === "mark" ? { hat: "none", mask: "none", hairF: ["sweep", "veil"].includes(l.hairF) ? "short" : l.hairF, glasses: "none" } : ["brow", "eyes", "nose", "head", "mouth", "beard"].includes(slot) ? { hat: "none", mask: "none", glasses: "none" } : slot === "hairF" || slot === "hairB" || slot === "hairM" ? { hat: "none" } : ["neck", "top"].includes(slot) ? { coat: "none" } : {};
            return <button key={p.id} className="lk-opt" role="radio" aria-checked={on} aria-disabled={!ok} data-part={slot + ":" + p.id} onClick={() => { if (ok) set(slot, p.id); else setNote("Locked. " + NEEDS[p.need] + " to wear this."); }} style={{ background: on ? accent + "30" : T.panel, border: "1px solid " + (on ? accent : T.line) }}><Figure look={{ ...l, eyeKind: shown.eyeKind, ...bald, [slot]: p.id, ...(ok ? {} : { skin: "#4a4a52", hairC: "#33333a", topC: "#3d3d45", legsC: "#33333a", trimC: "#55555e", eyeL: "#222228", eyeR: "#222228" }) }} w={d[0]} h={d[1]} crop={cr} up={how === "back" || (slot === "carry" && up)} /><span style={{ color: on ? T.text : T.soft, fontSize: FS(12, 12) }}>{ok ? p.n : <>{p.n}<i>🔒 {NEEDS[p.need]}</i></>}</span></button>; })}</div></fieldset>))}
        {tab === "hair" && row[0] === "hairF" && gender !== "f" && (mirror ? !canBeard(who) : l.beard !== "none") && <p className="lk-note" style={{ color: T.soft }}>{mirror ? "No beard before sixteen." : "It comes in at sixteen."}</p>}
        {own && note && <p className="lk-note" role="status" style={{ color: T.gold }}>{note}</p>}
      </div>
    </div>
  );
}
