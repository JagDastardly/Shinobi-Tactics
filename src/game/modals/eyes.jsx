/* Eyes that were somebody else's, waiting: under Hidden Arts, in the bloodline part. The rules are in systems/graft.js */
import React, { useState } from "react";
import { ON } from "../ui/art.jsx";
import { SharinganEye } from "../ui/scenes.jsx";
import { SERIF, T } from "../core/theme.js";
import { money } from "../core/helpers.js";
import { hasTime } from "../core/time.js";
import { eyePower } from "../systems/mangekyo.js";
import { PRICE, canSeek, giveBack, graft, graftBlock, graftOdds, graftSay, seekEyes, seekOdds, sellEyes, surgeon, vialName, vials, worth } from "../systems/graft.js";

const HOW = { taken: "Taken from", given: "Left to you by", bought: "Bought. Owner unknown", kept: "Kept from" };
export function EyeShelf({ game }) {
  const { c, commit } = game; const [sure, setSure] = useState(null); const list = vials(c), seek = canSeek(c) && c.age >= 14 && !c.canonId; if (!list.length && !seek) return null; const asked = (c.yr || {}).eyes, ppl = hasTime(c, "people"), can = seek && !asked && ppl && c.ryo >= PRICE;
  const go = { background: T.gold, color: ON(), border: "1px solid " + T.gold }, plain = { background: T.panel2, color: T.text, border: "1px solid " + T.line }, no = { ...plain, color: T.dim };
  const act = (k, label, f, st, off) => <button key={k} className="ar-b" data-do={k} disabled={!!off} onClick={() => { if (sure === k) { setSure(null); commit(f); } else setSure(k); }} style={off ? no : sure === k ? { ...plain, borderColor: T.bad, color: T.bad } : st || plain}>{sure === k ? "Are you sure?" : label}</button>;
  return <div data-eyes={list.length} className="mb-3">
    {list.length > 0 && <b className="ha-s" style={{ color: T.dim }}>Preserved eyes</b>}
    {list.map((v) => { const why = graftBlock(c, v), p = eyePower(v.power), o = graftOdds(c, v); return <div key={v.id} className="sl-v" data-vial={v.id} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}>
      <b>{vialName(v)}<span style={{ color: T.dim, fontWeight: 400, fontSize: 13 }}>, {HOW[v.how]}{v.from && v.how !== "bought" ? " " + v.from : ""}</span></b>{v.t === "Sharingan" && <span className="n"><SharinganEye lv={v.lv} mk={v.mk ? v.power : null} stage={v.mk ? "mk" : "t" + v.lv} seed={v.seed} size={44} /></span>}
      {p && <p style={{ color: T.soft }}><b style={{ fontFamily: SERIF }}>{p.n}.</b> {p.d}</p>}<p style={{ color: why ? T.dim : T.soft }}>{why ? "Cannot be transplanted: " + why.charAt(0).toLowerCase() + why.slice(1) + "." : graftSay(c, v) + " If it fails, the eye is lost and you are badly hurt." + (surgeon(c) ? " A surgeon costs " + money(surgeon(c)) + "." : " You can do it yourself.")}</p>
      <div className="ar-acts">{act("graft-" + v.id, "Transplant, " + o + "%", (x, L) => { graft(x, L, v.id); }, go, why)}{act("back-" + v.id, v.kin ? "Bury them" : "Return to the clan", (x, L) => { giveBack(x, L, v.id); })}{seek && act("sell-" + v.id, "Sell, " + money(worth(v)), (x, L) => { sellEyes(x, L, v.id); })}</div></div>; })}
    {seek && <details className="sp-later" data-eyeseek><summary style={{ color: T.gold }}>Look for eyes to buy</summary><p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mt-2 mb-2">Black market dealers sell Sharingan and Byakugan. Takes time for people, once a year. You pay {money(PRICE)} only if you find a seller. The clan they came from may find out.</p><div className="ar-acts"><button className="ar-b" data-do="seek-eyes" disabled={!can} onClick={() => commit((x, L) => { seekEyes(x, L); })} style={can ? go : no}>{asked ? "You have asked this year" : !ppl ? "No time for people left" : c.ryo < PRICE ? "You need " + money(PRICE) : "Ask, " + seekOdds(c) + "%"}</button></div></details>}
  </div>;
}
