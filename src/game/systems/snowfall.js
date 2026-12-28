/* The end of Yukigakure in 959, during the Second Great Ninja War (Update 22). It is history, and it is not allowed to happen behind the back of a player:
     nobody of yours comes from there   it happens as history has it, unless your village is its ally and helps. Most of its people move to Kirigakure
     you live there, or come from there it does not end by itself. From 957 on you are asked once a year what to do about the coal. Only three winters
                                        that go wrong, or your own decision, end it. A Kage never loses it in this way
   c.snowEnd = "saved" | "merged"      c.snow = { bad: winters that went wrong, y: when it was asked last }
   Whether it exists is decided in one place: snowStands in data/founded.js. Where the Yuki live follows from it (core/made.js: history) */
import { P, cl, money, power, roll } from "../core/helpers.js";
import { VILLAGE_FELL, VILLAGE_SAVED, snowStands } from "../data/founded.js";
import { newsItem, rankLabel } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { ownPast, refresh } from "../core/made.js";
import { moveHome } from "../core/home.js";
import { push, realm } from "../clans/realm.js";
import { note } from "../core/facts.js";
import { queueScene, scenes } from "./scenes.js";
import { onYear } from "./registry.js";

const END = VILLAGE_FELL.yuki, BAD = 3;
export const ofSnow = (c) => c.village === "yuki" || c.homeland === "yuki";
const tell = (c, t, mine) => { newsItem(c, t, "THE VILLAGES", true); chron(c, { cat: "villages", big: true, line: mine ? c.name : null, txt: t }); };
function saved(c, L, t, mine) { c.snowEnd = "saved"; const R = realm(c); if (!R.saved.includes(VILLAGE_SAVED.yuki)) R.saved.push(VILLAGE_SAVED.yuki); if (R.k.Yuki) push(c, "Yuki", 10); tell(c, t, mine); if (mine) { note(c, "savedvillage", { who: "Yukigakure" }); c.standing = cl((c.standing || 0) + 15); P(L, t, "e"); } refresh(c); }
/* its people go to Kirigakure, and the Yuki with them. Whoever lives there goes as well, and keeps rank up to Jonin, team and family */
export function merge(c, L, how) {
  const mine = c.village === "yuki"; c.snowEnd = "merged"; const t = "Yukigakure has been given up. " + (how || "Soldiers in the Second Great Ninja War burned its stores of coal, and nobody could stay through the winter without them.") + " Kirigakure has taken in most of the people, among them the Yuki clan.";
  if (mine) { c.village = "kiri"; c.land = "Land of Water"; c.movedY = c.year; if (c.rank > 4) { c.rank = 4; c.rankName = rankLabel(c, 4); } c.standing = cl(Math.min(c.standing || 0, 45)); if (c.vil) c.vil = null; moveHome(c, "kiri"); }
  refresh(c); tell(c, t, mine); note(c, "snowgone", {}); if (mine) P(L, t + " You and your family live in Kirigakure now. People there call you the ones from the snow.", "b"); else if (c.homeland === "yuki") P(L, t + " It was the village that your family comes from.", "b");
}
const asked = (c, L, ok, good, bad) => { const S = (c.snow = c.snow || { bad: 0 }); if (ok) { S.good = (S.good || 0) + 1; P(L, good, "g"); if (S.good >= 2 || c.year >= END) saved(c, L, "Yukigakure has made it through the war. Its stores of coal are full, and it stays where it is.", true); return; } S.bad += 1; P(L, bad + (S.bad < BAD ? " " + (S.bad === 1 ? "The people moved closer together, and got through this winter." : "The council says that the village cannot get through a third winter like this one.") : ""), "b"); if (S.bad >= BAD) { if (c.rank >= 6 && c.village === "yuki") { if (c.world && c.world.stability) c.world.stability.yuki = cl((c.world.stability.yuki || 50) - 25); S.bad = BAD - 1; } else merge(c, L); } };
const here = (c) => c.village === "yuki";
scenes({
  "snow:coal": { who: false, ok: (c) => ofSnow(c) && !c.snowEnd && snowStands(c), head: "YUKIGAKURE", t: "The Coal for the Winter",
    d: (c) => (c.year < 958 ? "Two of the three coal mines near Yukigakure are empty, and coal from other countries is expensive because everybody expects a war." : "The countries around the Land of Snow are at war. Soldiers of both sides march through it, and they burn what they cannot carry. Yukigakure needs its coal to get through the winter.") + (here(c) ? " The council has asked who can help." : " Your relatives have written to you and ask for help."),
    a: (c) => { const p = Math.round(cl(62 + power(c) * 0.35, 62, 92)), q = Math.round(cl(60 + (c.stats.int || 0) * 0.2 + (c.standing || 0) * 0.1, 60, 90)); return [
      { t: "Guard the transports and the stores", s: p + "% that the coal arrives. You are injured if it does not.", can: c.age >= 12 && c.rank >= 2, e: (c2, L) => { const ok = roll(p); if (!ok) c2.health = cl(c2.health - 18, 5); asked(c2, L, ok, "You guarded the road with the others, and forty wagons of coal reached Yukigakure.", "Soldiers attacked the wagons at night. You fought at the front, and most of the coal burned."); } },
      { t: "Ask Kumogakure and Takigakure to sell coal", s: q + "% that one of them agrees. It costs " + money(60000) + ".", can: c.age >= 12 && c.ryo >= 60000, e: (c2, L) => { c2.ryo -= 60000; asked(c2, L, roll(q), "You traveled to the neighbors and came back with a contract. The coal came over the pass before the first snow.", "Both neighbors took your letter and needed their coal for the war themselves. You had paid for the journey and the gifts."); } },
      { t: "Write to Kirigakure that the village wants to join it", s: "Yukigakure ends, and everybody moves to the Land of Water.", can: c.age >= 16 && here(c) && c.year >= 958 && c.rank < 6, e: (c2, L) => { merge(c2, L, "Its council decided that the war would not leave enough coal for another winter."); } },
      { t: c.age < 12 ? "Collect firewood with the other children" : "Leave it to the council", s: "The council does what it can.", e: (c2, L) => { asked(c2, L, roll(c2.year < 958 ? 80 : 58), c.age < 12 ? "All the children of the village collected firewood, and the council found somebody who sold coal." : "The council found somebody who sold coal, and the stores were full before the first snow.", "The council could not get enough coal. The houses were cold, and many people were ill."); } },
    ]; } },
});
onYear("Yukigakure in the war", (c, L) => {
  if (c.watching || c.alive === false || c.noSnow || c.snowEnd || ownPast(c) || c.year < 957) return;
  if (ofSnow(c)) { if (c.year > END + 12) { saved(c, L, "Yukigakure has made it through the war and the years after it.", true); return; } if (c.age >= 6 && (c.snow || {}).y !== c.year && queueScene(c, "snow:coal", {})) c.snow = { bad: 0, ...(c.snow || {}), y: c.year }; return; }
  if (c.year === 957) { newsItem(c, "Two of the three coal mines in the Land of Snow are empty. Yukigakure has asked its neighbors for help.", "THE VILLAGES"); return; }
  if (c.year < END) return; if (c.year > END) { c.snowEnd = "merged"; return; } /* it happened before this life could know about it */
  const ally = ((c.rule || {}).allies || []).includes("yuki") || ((c.pacts || {}).yuki || 0) > c.year; if (ally && roll(70)) saved(c, L, "Yukigakure has made it through the war, because its allies sent coal over the mountains.", c.rank >= 6); else merge(c, L);
});
