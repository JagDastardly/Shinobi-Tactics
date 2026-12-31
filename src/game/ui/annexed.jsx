/* The villages that are not villages of their own any more, under a list of the ones that are */
import React from "react";
import { T } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { annexedLine, isAnnexed } from "../world/incidents.js";
import { villageExists } from "../world/kagelines.js";

export function Annexed({ c }) {
  const l = VILLAGES.filter((v) => v.id !== c.village && villageExists(c, v.id) && isAnnexed(c, v.id)); if (!l.length) return null;
  return <div data-annexed>{l.map((v) => <div key={v.id} style={{ border: "1px dashed " + T.line, borderRadius: "var(--rad, 8px)", padding: "9px 12px", marginBottom: 6, color: T.dim, fontSize: 13 }}><b style={{ display: "block", color: T.soft }}>{v.name}</b>{annexedLine(c, v.id)}</div>)}</div>;
}
