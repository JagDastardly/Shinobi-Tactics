/* The buildings of a clan's grounds in other times (ui/compoundArt.jsx), as pieces of an SVG. The same dwellings as in the picture of the settlement (ui/oldTown.js), so that a family lives in what its people build.
     OldBuilding({ id, l, col, way })     before the villages. A higher level brings more houses and stronger trunks, and not another floor
     NewBuilding({ id, l, col, way })     the New Era: what a clan has built lately. The old main house stays as it was. null for everything that has not changed
   id: a room of data/house.js, l: its level, way: how the country builds (core/building.js) */
import React from "react";
import { LOG, OLD, THATCH, banner, brazier, fenceOf, hallOf, smoke, watch } from "./oldTown.js";
import { armorOn, bale, jar, rackOf } from "./oldRooms.js";
import { glass } from "./newTown.js";
import { boxy } from "./placeParts.js";
import { dk, limb, lt, oval, smooth } from "./paper.js";

const soft = { hold: 0.5 }, thin = { flat: 1, plain: 1 };
/* scissors that cut out paths instead of painting them */
const cutter = () => { const out = []; return { out, cut(p, c, e) { const E = e || {}, d = p.map(([x, y], i) => (i ? "L" : "M") + Math.round(x * 10) / 10 + " " + Math.round(y * 10) / 10).join("") + "Z", k = out.length; if (!E.flat) out.push(<path key={k + "s"} d={d} fill="rgba(18,8,28,.28)" transform={E.hold ? "translate(1.4 2)" : "translate(2.4 3.4)"} />); out.push(<path key={k} d={d} fill={c} opacity={E.a} />); } }; };
const partsFor = (way, col) => ({ wall: way.wall || "#ead2a4", tile: way.roof || "#a8503e", stone: ["suna", "iwa"].includes(way.air) ? "#a9765a" : way.air === "kumo" ? "#8f88b0" : "#a8a49a", leaf: way.leaf || "#5f9a55", flag: way.flag || col, lit: "#ffdc92" });
/* a bundle of straw on a stake, that has been hit often */
const dummy = (C, x, y, s) => { C.cut(limb([[x, y], [x, y - s]], [s * 0.1, s * 0.08]), LOG); C.cut(limb([[x - s * 0.3, y - s * 0.7], [x + s * 0.3, y - s * 0.72]], [s * 0.08, s * 0.08]), LOG, soft); C.cut(smooth([[x - s * 0.17, y - s * 0.3, 1], [x - s * 0.2, y - s * 0.62], [x - s * 0.12, y - s * 0.84, 1], [x + s * 0.12, y - s * 0.84, 1], [x + s * 0.2, y - s * 0.62], [x + s * 0.17, y - s * 0.3, 1]]), THATCH); [0.42, 0.7].forEach((k) => C.cut(limb([[x - s * 0.19, y - s * k], [x + s * 0.19, y - s * k]], [s * 0.05, s * 0.05]), "#7a5a34", thin)); C.cut(oval(x, y - s * 0.95, s * 0.13, s * 0.13), "#c9ad74"); };
const gate = (C, x, y, s) => { [-0.62, 0.62].forEach((d) => C.cut(limb([[x + s * d, y + 1], [x + s * d * 0.94, y - s * 1.1]], [s * 0.15, s * 0.12]), LOG)); C.cut(limb([[x - s * 0.95, y - s], [x + s * 0.95, y - s * 1.02]], [s * 0.13, s * 0.12]), dk(LOG, 0.08)); C.cut(limb([[x - s * 0.55, y - s * 0.88], [x, y - s * 0.76], [x + s * 0.55, y - s * 0.88]], [s * 0.04, s * 0.09, s * 0.04]), "#c9ad74", soft); };
const DRAW = {
  hearth: (C, l, P, k) => hallOf(C, 0, 8, 52 + l * 8, P, k),
  library: (C, l, P, k) => { for (let i = l - 1; i >= 0; i--) (["wood", "farm"].includes(k) ? OLD.wood : OLD[k])(C, (i - (l - 1) / 2) * 62, 4 - (i % 2) * 8, 84, P, 0); jar(C, -34 - l * 24, 10, 24, "#8a5a44", 1); },
  dojo: (C, l, P) => { C.cut(oval(0, 4, 100, 20), "#b8986a"); C.cut(oval(0, 3, 84, 14), "#c9aa7a", thin); if (l > 1) { [-76, 76].forEach((x) => C.cut(limb([[x, 0], [x * 0.97, -66]], [7, 6]), LOG)); C.cut([[-100, -52], [-78, -84], [78, -84], [100, -52], [0, -60]], THATCH); [-60, -20, 20, 60].forEach((x) => C.cut(limb([[x * 0.86, -82], [x * 1.2, -58]], [2, 3]), dk(THATCH, 0.16), thin)); } for (let i = 0; i <= Math.min(3, l); i++) dummy(C, -44 + i * 30, 8 + (i % 2) * 5, 44); rackOf(C, 66, 12, 52); if (l > 2) armorOn(C, -78, 14, 50, P.flag); },
  shrine: (C, l) => { (OLD.wood)(C, 0, -26, 58, {}, 0); for (let i = 0; i < l; i++) gate(C, 0, i * 24, 46 + i * 14); },
  nursery: (C, l, P, k) => { OLD[k](C, 0, 4, 82 + l * 4, P, k === "wood" ? 2 : 1); C.cut(limb([[-72, -40], [-34, -34], [10, -42]], [1.6, 1.6, 1.6]), "#d9c49a", thin); ["#c9603c", "#efe3c4", "#5a7fa8"].slice(0, l + 1).forEach((c, i) => C.cut([[-62 + i * 20, -38], [-48 + i * 20, -36], [-49 + i * 20, -16], [-61 + i * 20, -18]], c, soft)); [-72, 66].slice(0, 1).forEach((x) => C.cut(limb([[x, 4], [x, -42]], [4, 3.4]), LOG, soft)); },
  baths: (C, l, P) => { OLD.inn(C, 0, 6, 104 + l * 8, P, 1); for (let i = 1; i < l; i++) C.cut(oval(-70 + i * 46, 18, 22, 6), "#7fc0c4"); smoke(C, 12, -52, 46, 0.7); },
  strong: (C, l) => { [-26, 26].forEach((d) => [0, 1].forEach((r) => C.cut(oval(d, 2 - r * 9, 14, 7), r ? "#a09a92" : "#8b8580"))); OLD.wood(C, 0, -8, 78 + l * 9, {}, 0); if (l > 1) bale(C, 48, 12, 30); if (l > 2) { bale(C, -50, 12, 30); bale(C, 48, -3, 26); } },
  pond: (C, l) => { const a = 58 + l * 14, b = 20 + l * 5; for (let i = 0; i < 15; i++) { const t = i * 0.419; C.cut(oval(Math.cos(t) * a, Math.sin(t) * b, 9, 5), i % 2 ? "#8b8580" : "#a09a92", soft); } C.cut(oval(0, 0, a * 0.95, b * 0.92), "#4f8a9c"); C.cut(oval(-8, -4, a * 0.6, b * 0.4), "#7ab4c2", thin); if (l > 1) { C.cut(limb([[-a - 6, 3], [0, -8], [a + 6, 2]], [13, 11, 13]), LOG); C.cut(limb([[-a, 0], [0, -11], [a, -1]], [2, 2, 2]), lt(LOG, 0.2), thin); } if (l > 2) [[-0.62, 0.1], [0.5, 0.3], [0.7, -0.3]].forEach(([x, y]) => [-4, 0, 4].forEach((d) => C.cut(limb([[x * a + d, y * b + 6], [x * a + d * 1.6, y * b - 18]], [3, 0.8]), "#6f8a54", soft))); },
  wall: (C, l, P, k) => { [[-440, -76], [76, 440]].forEach(([a, b], s) => { const C2 = cutter(); fenceOf(C2, b - a, 0, l > 1 ? 330 : 230, P, k); C.out.push(<g key={"w" + s} transform={"translate(" + a + " 4)"}><clipPath id={"cpw" + s + l}><rect x="0" y="-80" width={b - a} height="90" /></clipPath><g clipPath={"url(#cpw" + s + l + ")"}>{C2.out}</g></g>); }); gate(C, 0, 6, 74); [-1, 1].forEach((m) => brazier(C, m * 92, 14, 26)); if (l > 2) [-404, 404].forEach((x) => watch(C, x, 6, 58)); else if (l > 1) banner(C, -110, 8, 62, P.flag, 1); },
};
export function OldBuilding({ id, l, col, way }) { if (!DRAW[id]) return null; const C = cutter(); DRAW[id](C, l, partsFor(way, col), OLD[way.house] ? way.house : "wood"); return <g>{C.out}</g>; }

const NEW = {
  library: (C, l, P) => glass(C, 0, 2, 108, P, l > 1 ? 3 : 1),
  nursery: (C, l, P) => glass(C, 0, 4, 98 + l * 6, { ...P, tile: "#8a6a9c" }, 2),
  baths: (C, l, P) => { glass(C, 0, 4, 100 + l * 6, { ...P, tile: "#4f7f7a" }, 2); smoke(C, 20, -62, 44, 0.7); },
  strong: (C, l) => { const h = 50 + l * 9; C.cut(boxy(-38, -h, 76, h), "#8a94a2"); [0.3, 0.62].forEach((k) => C.cut(limb([[-38, -h * k], [38, -h * k]], [2, 2]), "#6f7a88", thin)); C.cut(oval(0, -h * 0.44, 20, 20), "#5d6876"); C.cut(oval(0, -h * 0.44, 13, 13), "#aeb8c4", soft); [0, 1.047, 2.094].forEach((a) => C.cut(limb([[Math.cos(a) * -16, -h * 0.44 + Math.sin(a) * -16], [Math.cos(a) * 16, -h * 0.44 + Math.sin(a) * 16]], [3.4, 3.4]), "#3f4a58", thin)); C.cut(boxy(-43, -h - 7, 86, 9), "#4b5563"); C.cut(boxy(24, -h + 7, 8, 5), "#5fd08a", thin); },
};
export function NewBuilding({ id, l, col, way }) { if (!NEW[id]) return null; const C = cutter(); NEW[id](C, l, partsFor(way, col)); return <g>{C.out}</g>; }
