/* The page Gear of the wardrobe (screens/creator.jsx): what you have on you now, and what each of your eight skills has opened (data/accessories.js).
     c       whose life it is. Before a life has begun there is none, and only what needs no skill can be chosen
     draw    how somebody looks with everything else they wear
   One thing for each place on the body. Whoever puts on another one takes the first one off */
import React, { useState } from "react";
import { T } from "../core/theme.js";
import { STAT_KEYS } from "../core/helpers.js";
import { GRADES, gradeIdx } from "../core/grades.js";
import { BY_SKILL, FREE, GEAR, OF_BLOOD, PLACE_NAME, REGIONAL, SAND_JARS, SLOT, isJar, needOf } from "../data/accessories.js";
import { NEEDS } from "../data/looks.js";
import { vName2 } from "../world/incidents.js";
import { Gr } from "../ui/grade.jsx";
import { Figure } from "../ui/look.jsx";

const NAME = Object.fromEntries(STAT_KEYS), LETTER = (g) => (GRADES[g] || GRADES[0])[0];
/* what only one village makes is on the page of its skill, after the other five */
const pagesOf = (c, got) => { const home = c ? [c.village, c.homeland] : []; return [["By Skill", STAT_KEYS.map(([k, n]) => ({ k, n, l: BY_SKILL[k].concat(REGIONAL.filter((x) => x.s === k && home.includes(x.of))) }))], ["Other", [{ k: "all", n: "Everyday", l: FREE }].concat(got.includes("sand") ? [{ k: "sand", n: "Jars for Sand", l: SAND_JARS }] : [], [...new Set(OF_BLOOD.map((x) => x.blood))].filter((b) => got.includes(b.toLowerCase())).map((b) => ({ k: "blood", n: "Made by the " + b, l: OF_BLOOD.filter((x) => x.blood === b) })))]]; };
/* how much of somebody is in the picture: the part of the body where it is worn */
const CROP = { back: [1.2, -0.03], hip: [0.76, 0.14], leg: [0.5, -0.03], chest: [0.94, 0.3], small: [0.78, 0.24] }, cropOf = (x) => (x.id === "radio" ? [1.04, 0.66] : CROP[x.at]);
const bestOf = (c) => (c && c.stats ? STAT_KEYS.map(([k]) => k).sort((a, b) => (c.stats[b] || 0) - (c.stats[a] || 0))[0] : "all");
export function GearPage({ c, l, set, got, accent, draw }) {
  const [at, setAt] = useState(got.includes("sand") ? "sand" : bestOf(c)), groups = pagesOf(c, got), all = groups.flatMap((g) => g[1]), page = all.find((p) => p.k === at) || all[0], [note, setNote] = useState("");
  const skill = NAME[page.k] ? page.k : null, open = (x) => (x.free ? x.id !== "cleaver" || got.includes("legend") : got.includes(needOf(x))), sand = got.includes("sand");
  const press = (x) => { const s = SLOT[x.at], on = now[s] === x.id, was = GEAR[l[s]]; if (!open(x)) { setNote("Locked. " + (x.id === "cleaver" ? NEEDS.legend : NAME[x.s] + " has to be at grade " + LETTER(x.g)) + "."); return; } if (on && isJar(x.id)) { setNote("You always have one of them with you. Choose another one, and this one stays at home."); return; } if (sand && x.at === "back" && !isJar(x.id)) { setNote("Your jar is on your back, and there is no room for anything else."); return; } setNote(!on && was ? "The " + was.n.toLowerCase() + (/s$/.test(was.n) && !/ss$/.test(was.n) ? " are" : " is") + " no longer with you. Both would be in the same place." : ""); set(s, on ? "none" : x.id); };
  /* what is really on them: somebody with sand has a jar, whether they have chosen one or not */ const now = draw(l);
  return <div className="gg" data-gear-page={page.k}>
    <div className="gg-on" style={{ borderColor: T.line, background: T.panel }}>{["back", "chest", "hip", "leg", "small"].map((p) => { const x = GEAR[now[SLOT[p]]]; return <div key={p} data-worn={p}><i style={{ color: T.dim }}>{PLACE_NAME[p]}</i>{x ? <b style={{ color: T.text }}>{x.n}</b> : <span style={{ color: T.dim }}>Nothing</span>}{x && !isJar(x.id) ? <button className="lk-x" data-do={"off-" + p} onClick={() => { setNote(""); set(SLOT[p], "none"); }} style={{ color: T.soft }}>Take it off</button> : null}</div>; })}</div>
    {groups.map(([n, L]) => <div key={n} className="gg-subs"><span style={{ color: T.dim }}>{n}</span><div className="lk-subs" role="tablist" aria-label={n}>{L.map((p) => <button key={p.k} role="tab" data-look-part={"gear:" + p.k} aria-selected={p === page} onClick={() => { setAt(p.k); setNote(""); }} style={{ color: p === page ? accent : T.soft, borderColor: p === page ? accent : "transparent" }}>{p.n}{c && NAME[p.k] ? <> <Gr n={c.stats[p.k] || 0} /></> : null}</button>)}</div></div>)}
    {skill && <p className="gg-t" style={{ color: T.soft }}>{((v) => { const next = BY_SKILL[skill].find((x) => gradeIdx(v) < x.g); return !c ? "These open during a life, one at every grade." : next ? "The next one opens when your " + NAME[skill] + " is at grade " + LETTER(next.g) + "." : "You have learned enough for all of them."; })(c ? c.stats[skill] || 0 : 0)}</p>}
    <div className="lk-grid is-sets">{page.l.map((x) => { const ok = open(x), s = SLOT[x.at], on = now[s] === x.id; return <button key={x.id} className="lk-opt lk-set" data-gear={x.id} aria-pressed={on} aria-disabled={!ok} onClick={() => press(x)} style={{ background: on ? accent + "30" : T.panel, border: "1px solid " + (on ? accent : T.line) }}>
      <Figure look={{ ...draw({ ...l, [s]: x.id }), ...(ok ? {} : { skin: "#4a4a52", hairC: "#33333a", topC: "#3d3d45", underC: "#4a4a52", overC: "#2d2d35", legsC: "#33333a", trimC: "#55555e", coatC: "#2d2d35", eyeL: "#222228", eyeR: "#222228" }) }} w={172} h={206} crop={cropOf(x)} up={x.at === "back"} />
      <b style={{ color: T.text }}>{x.n}</b><em style={{ color: T.dim }}>{PLACE_NAME[x.at] + (x.free || x.blood || isJar(x.id) ? "" : ", grade " + LETTER(x.g)) + (x.of ? ", only in " + vName2(x.of) : "")}</em><span style={{ color: T.soft }}>{x.d}</span>{on ? <i style={{ color: T.good }}>With you</i> : !ok ? <i style={{ color: T.gold }}>🔒 {x.id === "cleaver" ? NEEDS.legend : NAME[x.s] + " at grade " + LETTER(x.g)}</i> : null}</button>; })}</div>
    {note && <p className="lk-note" role="status" style={{ color: T.gold }}>{note}</p>}
  </div>;
}
