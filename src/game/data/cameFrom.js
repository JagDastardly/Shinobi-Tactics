/* Clans that live somewhere else than in the story. A player can be born into any clan in any village: the family left its old home before the life began, and this says why.
   Which clans have to stay where they are is NEEDED in core/made.js. The move itself is c.risen.move, like that of every clan that finds a new home during a life (systems/newHomes.js) */
import { CLANS, CLAN_LORE, VILLAGES } from "./villages.js";

const LEFT = {
  Hyuga: "They quarreled with the council about who decides what happens to their eyes. In the end both houses left together.",
  Nara: "The village cut down half of their forest to build new walls. They took the deer that were left and looked for another forest.",
  Akimichi: "After two bad harvests the village could not pay for their missions anymore. They closed their restaurants and moved.",
  Yamanaka: "They had questioned prisoners for the village for thirty years, and refused to do it any longer.",
  Inuzuka: "Their neighbors complained about the dogs every week. When somebody poisoned three of them, the head of the clan had enough.",
  Aburame: "People were afraid of their insects. After an accident at the Academy nobody wanted their children in the same class.",
  Suisho: "Somebody had found out where they were hiding. They left as they had come, at night and with one cart.",
  Kazekari: "The council wanted the plans of all their puppets. They burned the plans and left the village.",
  Akabane: "Nobody bought their glass anymore, and the village did not have enough food for everybody.",
  Yuki: "People in the Land of Water kill everybody who has a bloodline. The family escaped on a fishing boat.",
  Hozuki: "They refused an order of the Mizukage that would have cost half of the family.",
  Hoshigaki: "The sea around the village had been fished empty. They followed the sharks until there were fish again.",
  Kaguya: "They fell out with every village in the Land of Water, one after the other, and had to live somewhere else.",
  Yotsuki: "The head of the clan bet that he could beat the Raikage in a fight. He lost, and he kept his word and left.",
  Kurogane: "They were sent to kill a missing-nin and let her go. The Raikage gave them three days to leave.",
  Kamizuru: "They had lost their influence in the village, and then a fire destroyed their hives. They wanted to begin again somewhere else.",
  Gansaku: "Eleven people died in an accident in the mines. The village said that it was their fault.",
  Kanagi: "The old mine was empty, and the village had no other work for them.",
  Doroki: "The village took the clay fields to build barracks there. They packed their potter's wheels and left.",
  Kazama: "They delivered a letter that an important man did not want to be read. After that they were not safe in the village.",
  Tsuchigumo: "Too many people were looking for the Fury. They gave up their fort and now live among other shinobi, where it is harder to attack them.",
};
/* wild: before there were hidden villages. land: the country they come from */
export const leftBecause = (n, wild, land) => (wild ? "There is war in the " + (land || "country where they lived") + ". Their houses were burned, and they took what they could carry." : LEFT[n] || "They left after a quarrel with the council, and have not been back.");
const home0 = Object.fromEntries(CLANS.map((k) => [k.n, k.v])), nameOf = (v) => (VILLAGES.find((x) => x.id === v) || {}).name;
/* where a clan lives in this world, in words. A clan that has moved does not live in its old houses any more */
export function seatOf(n) {
  const k = CLANS.find((x) => x.n === n), was = home0[n], lore = CLAN_LORE[n]; if (!k) return lore ? lore.seat : null; const now = nameOf(k.v); if (k.v === was || !now) return lore ? lore.seat : now || null; if (k.first && k.first[0] === k.v) return now;
  return now + ". They come from " + (nameOf(was) || (lore ? lore.seat.replace(/^./, (x) => x.toLowerCase()) : "elsewhere"));
}
export function seatLine(n) { const t = seatOf(n), k = CLANS.find((x) => x.n === n); return !t ? "" : k && k.v !== home0[n] && / They come from /.test(t) ? "The " + n + " live in " + t + "." : "The " + n + " are from " + t.replace(/^A /, "a ") + "."; }
