/* The releases of a family, on the same wheel as everywhere else. Most families have two, and an old one has room for a third (core/clanRel.js).
   What two or three of them have become is chosen below, and only what they can become is there.
     nats, rel: what the family has. room: 2 or 3. can: the basic releases somebody may choose from. special: the ones made of others that may be chosen. put({ nats, rel }) */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { NC } from "../data/jutsu.js";
import { matchLine, partsOf } from "../data/natures.js";
import { madeOf } from "../core/clanRel.js";
import { ReleaseWheel } from "./releaseWheel.jsx";

const and = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
export function ClanReleases({ nats, rel, kind, room, can, special, put, col, more }) {
  const M = madeOf(nats, kind), two = M.two.filter((n) => special.includes(n)), three = M.three.filter((n) => special.includes(n)), full = nats.length >= room, [said, say] = useState("");
  const pick = (n) => { if (!can.includes(n)) return; const has = nats.includes(n); say(!has && full ? n + " has taken the place of " + nats[room - 1] + ". This family has room for " + (room === 3 ? "three." : "two.") : ""); const l = has ? nats.filter((x) => x !== n) : (full ? nats.slice(0, room - 1) : nats).concat([n]); put({ nats: l, rel: rel && partsOf(rel).every((p) => l.includes(p)) ? rel : null }); };
  const Way = ({ v, t, s }) => { const on = (rel || null) === v; return <button type="button" data-spec={v || "apart"} aria-pressed={on} onClick={() => put({ nats, rel: v })} style={{ background: on ? col + "2e" : T.panel, border: "1px solid " + (on ? col : T.line), color: T.text }}><b>{v && <i className="nt-dot" style={{ background: NC[v] || T.dim }} />}{t}</b><span style={{ color: T.soft }}>{s}</span></button>; };
  return <div className="cr-two2">
    <div className="cw-w"><ReleaseWheel picks={nats} made={rel} off={can.length < 5 ? ["Fire", "Wind", "Lightning", "Earth", "Water"].filter((n) => !can.includes(n)) : []} onPick={pick} label="The releases of the family" /></div>
    <div><p data-chosen style={{ color: T.text, fontFamily: SERIF, fontSize: 17, margin: "0 0 4px" }}>{nats.length ? and(nats) + (nats.length === 1 ? " Release" : "") : "Nothing chosen yet"}</p>
      <p style={{ color: T.soft, margin: "0 0 12px" }}>{nats.length + " of " + room + " chosen. "}{room < 3 ? "Most families have two. " : "This family has come so far that a third has room. "}{more}</p>{said && <p role="status" style={{ color: T.gold, margin: "0 0 12px" }}>{said}</p>}
      {nats.length < 2 ? <p style={{ color: T.dim, margin: 0 }}>With a second release, the two of them can become one.</p>
        : <><h5 style={{ color: T.text, fontFamily: SERIF }}>What have they become?</h5><p style={{ color: T.soft, margin: "0 0 8px" }}>In some families two releases have become one. That is called a Kekkei Genkai, and only people of that blood can use it.{room > 2 ? " Three that have become one are a Kekkei Tota." : ""}</p><div className="cp-grid"><Way v={null} t="They Are Apart" s={"Children have " + (nats.length > 2 ? "all of them" : "both") + " and use one at a time."} />{two.map((n) => <Way key={n} v={n} t={n} s={"Kekkei Genkai. " + matchLine(n)} />)}{three.map((n) => <Way key={n} v={n} t={n} s={"Kekkei Tota. " + matchLine(n)} />)}</div>
          {room < 3 && <p style={{ color: T.dim, margin: "10px 0 0" }}>Some releases are made of three others. Only an old family has room for that.</p>}</>}</div></div>;
}
