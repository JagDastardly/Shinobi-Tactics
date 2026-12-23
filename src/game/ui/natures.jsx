/* Chakra natures, wherever they are shown */
import React from "react";
import { T } from "../core/theme.js";
import { NC } from "../data/jutsu.js";
import { matchLine, natMult, partsOf, weakTo } from "../data/natures.js";

/* ▲ or ▼ beside a technique, when natures matter against whoever is in front of you */
export function Versus({ m, e }) { if (!m || !m.nature || !e || !e.nature) return null; const n = natMult(m.nature, e.nature, e.natures); return n > 1.15 ? <b className="nat-v" style={{ color: T.good }}> · beats {e.nature.replace(" Release", "")}</b> : n < 0.85 ? <b className="nat-v" style={{ color: T.bad }}> · weak here</b> : null; }
/* somebody's nature, with what it beats and what beats it */
export function NatureTag({ n }) { if (!n || !partsOf(n).length) return null; const w = weakTo(n); return <span className="nat-t" tabIndex={0} data-hint={n + "|" + matchLine(n)} style={{ color: NC[n] || T.gold, border: "1px solid " + (NC[n] || T.gold) + "88" }}>{n.replace(" Release", "")}{w.length ? <i style={{ color: T.soft }}>weak to {w.join(", ")}</i> : null}</span>; }
