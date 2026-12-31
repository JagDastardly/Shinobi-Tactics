/* Pages speak the language of the age their life is in. In the Warring States there are no Genin, no Kage and no Academy, and hundreds of lines on the pages say those words.
   So whatever a page puts into an element goes through core/oldwords.js first. Outside of that age nothing happens here at all, and it costs nothing.
   Only text that is shown is touched: what stands between two tags, and what a title or a label says to a screen reader */
import React from "react";
import { early1, onPage } from "../core/oldwords.js";

const make = React.createElement, SAID = ["title", "aria-label", "placeholder", "alt"];
const words = (k) => (typeof k === "string" ? onPage(k) : Array.isArray(k) && k.some((q) => typeof q === "string") ? k.map(words) : k);
if (!make.old) {
  const said = function (type, props, ...kids) {
    if (!early1() || (typeof type !== "string" && type !== React.Fragment) || type === "style" || type === "script") return make(type, props, ...kids);
    let p = props; if (p) SAID.forEach((k) => { if (typeof p[k] === "string") { const t = onPage(p[k]); if (t !== p[k]) p = { ...p, [k]: t }; } }); if (p && !kids.length && p.children !== undefined) p = { ...p, children: words(p.children) }; return make(type, p, ...kids.map(words));
  };
  said.old = make; React.createElement = said;
}
