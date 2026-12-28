/* How the clans stand in each age, and what history has in store for them. Prosperity runs from 0 to 100. The table
   is where a clan is heading if nobody interferes; clans/realm.js moves them there a little every year, and
   everything that you and they do pushes the other way. Add a clan or a year here and it is in the world. */
export const STATES = [[0, "wiped out"], [7, "scattered"], [24, "waning"], [42, "steady"], [60, "strong"], [76, "thriving"]];
export const stateOf = (p) => STATES.filter(([n]) => p >= n).pop()[1];
const W = { gone: 2, scattered: 14, waning: 32, steady: 51, strong: 67, thriving: 84 };
const S = (...a) => a.map(([y, w, why]) => [y, W[w], why]);
export const FORTUNE = {
  Uchiha: S([850, "thriving"], [927, "strong", "They run the police, and are watched for it."], [991, "gone"]),
  Senju: S([850, "thriving"], [927, "strong"], [950, "waning", "They gave the village everybody they had."], [974, "scattered", "The name is nearly only on buildings now."]),
  Uzumaki: S([850, "strong"], [892, "thriving"], [946, "waning"]),
  Hyuga: S([850, "steady"], [890, "strong"], [974, "thriving"]), Nara: S([850, "steady"], [974, "strong"]), Akimichi: S([850, "steady"], [927, "strong"]), Yamanaka: S([850, "steady"], [974, "strong"]), Inuzuka: S([850, "steady"]), Aburame: S([850, "steady"], [1001, "strong"]),
  Sarutobi: S([850, "steady"], [927, "strong"], [960, "thriving", "One of them has worn the hat for longer than most people have been alive."], [1001, "strong"]), Hatake: S([850, "steady"], [960, "waning"], [974, "scattered", "There is one left that anybody can name."], [1001, "waning"]),
  Shimura: S([850, "steady"], [945, "strong"], [1000, "waning"]), Kurama: S([850, "steady"], [940, "waning"]), Fuma: S([850, "strong"], [890, "waning"], [974, "scattered"]), Hagoromo: S([850, "strong"], [888, "scattered"]), Chinoike: S([850, "waning"], [875, "scattered"]), Tsuchigumo: S([850, "steady"], [927, "waning"]),
  Sabaku: S([850, "steady"], [892, "strong"], [1001, "thriving"]), Kazekari: S([850, "steady"], [974, "strong"]),
  Yuki: S([850, "steady"], [960, "waning", "The Mist has begun keeping lists."], [978, "scattered"]), Kaguya: S([850, "strong"], [927, "waning"], [986, "gone"]), Hozuki: S([850, "strong"], [974, "waning"]), Hoshigaki: S([850, "steady"]), Terumi: S([850, "steady"], [986, "strong"]),
  Yotsuki: S([850, "steady"], [927, "strong"], [974, "thriving"]), Kurogane: S([850, "steady"], [974, "strong"]), Kamizuru: S([850, "strong"], [915, "waning"]), Gansaku: S([850, "steady"], [974, "strong"]), Akabane: S([850, "waning"], [927, "steady"]), Kanagi: S([850, "steady"]), Kazama: S([850, "steady"], [974, "strong"]), Suisho: S([850, "waning"], [960, "steady"]), Doroki: S([850, "steady"]),
};
/* what is coming, unless somebody stops it. save: how much better off than history they have to be.
   t: how it is told when it is somebody else's clan. most: when it is yours, and you are still alive to read it */
export const DOOM = {
  Uzumaki: { y: 946, save: 14, fall: false, warn: "Three countries have stopped answering the letters of Uzushiogakure, all in the same month. They are afraid of its seals.", t: "Uzushiogakure has fallen. Three armies came by sea in one night. The Uzumaki who are still alive have fled in all directions.", ok: "Three armies lay before Uzushiogakure with their ships for a week. So many friends had come to help the Uzumaki that the armies went home again." },
  Yuki: { y: 978, at: "kiri", save: 14, fall: false, warn: "In Kirigakure people are afraid of families with a kekkei genkai. Whoever has one does not talk about it anymore.", t: "In Kirigakure people with a kekkei genkai are being hunted, and most of the Yuki have been killed. Those who are alive hide what they can do.", ok: "In Kirigakure people with a kekkei genkai are being hunted. The hunters did not get to the Yuki, because too many people stood in front of their gate." },
  Kaguya: { y: 986, at: "kiri", save: 12, fall: true, warn: "The Kaguya are preparing for a fight. They sharpen bones and sing until late at night, and they do not say against whom.", t: "The Kaguya have attacked Kirigakure, all of them together, because they wanted to fight. The next morning almost all of them were dead.", most: "The Kaguya have attacked Kirigakure, nearly all of them together, because they wanted to fight. The next morning hardly any of them were left.", ok: "The Kaguya marched against Kirigakure. Their own grandmothers stood in the road and talked to them for a whole day, and then everybody went home." },
  Uchiha: { y: 991, save: 20, fall: true, warn: "The Uchiha and the Kage's office do not trust each other anymore. People say that the clan is planning to take over the village.", t: "In one night, the whole Uchiha clan was killed. The Kage's office says that one of them did it alone. Many people in the village do not believe that this is the whole truth.", most: "In one night, nearly the whole Uchiha clan was killed. The Kage's office says that one of them did it alone. Many people in the village do not believe that this is the whole truth.", ok: "The elders of the Uchiha and the Kage's office talked for a whole night, and agreed not to fight each other. Hardly anybody knows how close it was." },
};
/* what a village lets its clans do to one another */
export const PEACE = [
  { n: "Old Custom", d: "What clans do to each other is their own business." },
  { n: "With Cause", d: "A clan needs a grievance that people know about before it may fight another." },
  { n: "The Kage's Leave", d: "You need a grievance and a good name. The Kage's office ends it after three years." },
  { n: "The Clan Peace", d: "No clan may raise a hand to another. Whoever does is an outlaw, and the Kage's office fights for the other side." },
];
/* what somebody else's blood adds to a technique, if two bloodlines grow together */
export const MIXES = { Uchiha: "burn", Hyuga: "seal", Senju: "mend", Uzumaki: "seal", Yuki: "chill", Hozuki: "soak", Terumi: "burn", Kaguya: "thorn", Sabaku: "mark", Kurogane: "numb", Gansaku: "tag", Akabane: "burn", Kanagi: "thorn", Kazama: "quick", Suisho: "thorn", Doroki: "soak", Nara: "pin", Akimichi: "sunder", Yamanaka: "fear", Inuzuka: "bleed", Aburame: "leech", Sarutobi: "burn", Hatake: "numb", Kazekari: "poison", Yotsuki: "wind", Kamizuru: "poison", Tsuchigumo: "sunder" };
