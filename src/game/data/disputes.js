/* What the lands of the world want from each other. A land is a country with a daimyo, farmers and merchants. Its village is where its shinobi live, and it does the fighting.
     has, needs: what a land has more than enough of, and what it has to buy or take
     DISPUTES: a, b: the two sides. n: what it is about. why: how it reads as a reason. small: it only matters while that small land has a village of its own */
export const GOODS = {
  konoha: { has: "timber and rice", needs: "iron" }, suna: { has: "gold dust and glass", needs: "farmland and water" }, kiri: { has: "fish and pearls", needs: "timber and steel" }, kumo: { has: "iron and coal", needs: "rice" }, iwa: { has: "stone and copper", needs: "farmland and salt" },
  ame: { has: "steel and rain", needs: "peace at its borders" }, taki: { has: "clear water and medicine plants", needs: "money" }, kusa: { has: "horses and grassland", needs: "to be left alone" }, yu: { has: "hot springs and travelers", needs: "safe roads" }, uzu: { has: "seals and good harbors", needs: "land" }, yuki: { has: "ice, metal and machines", needs: "food" }, oto: { has: "caves", needs: "recognition" },
};
export const DISPUTES = [
  { a: "konoha", b: "suna", n: "the farmland by the river", why: "both lands claim the farmland by the border river" },
  { a: "konoha", b: "suna", n: "the missions of the Wind Daimyo", why: "the Wind Daimyo gives his missions to Konohagakure, because it is cheaper than his own village" },
  { a: "konoha", b: "iwa", n: "the road through the Land of Grass", why: "both armies want the road through the Land of Grass" },
  { a: "konoha", b: "kumo", n: "the harbors in the Land of Hot Water", why: "both want to use the harbors in the Land of Hot Water, and neither wants the other there" },
  { a: "konoha", b: "kiri", n: "the sea lane to the Land of Waves", why: "ships from both lands use the sea lane to the Land of Waves, and both collect the toll" },
  { a: "suna", b: "iwa", n: "the wells on the border", why: "there are nine wells on the border and enough water for five" },
  { a: "kumo", b: "iwa", n: "the mines in the northern mountains", why: "the best mine in the north has an entrance in each of the two lands" },
  { a: "kumo", b: "kiri", n: "the fishing grounds", why: "the fish have moved, and the boats of both lands have followed them" },
  { a: "iwa", b: "kiri", n: "the copper trade", why: "Kirigakure sank two ships with copper from the Land of Earth and calls it an accident" },
  { a: "konoha", b: "ame", n: "armies in the Land of Rain", why: "Konohagakure's teams cross the Land of Rain without asking" }, { a: "iwa", b: "ame", n: "armies in the Land of Rain", why: "Iwagakure's teams cross the Land of Rain without asking" }, { a: "suna", b: "ame", n: "the salt road", why: "the salt road leads through the Land of Rain, and the toll has doubled" },
  { a: "iwa", b: "taki", n: "medicine plants", why: "people from the Land of Earth pick medicine plants on the wrong side of the border" }, { a: "iwa", b: "kusa", n: "the grassland", why: "the Land of Earth has moved its border stones again" }, { a: "kumo", b: "yu", n: "the harbor toll", why: "ships from the Land of Lightning do not pay the harbor toll" },
  { a: "kiri", b: "uzu", n: "seals", why: "Kirigakure wants seals that Uzushiogakure does not sell" }, { a: "konoha", b: "oto", n: "people who disappear", why: "people disappear near the border of the Land of Sound" }, { a: "kumo", b: "yuki", n: "machines", why: "somebody from Kumogakure has been buying plans for machines from the wrong people" },
];
/* how a village behaves when it feels wronged, by what it leans to (core/lean.js). say: how its envoy talks. want: what it asks for */
export const TONES = [
  { k: "price", like: { thrift: 2 }, say: "The envoy has brought a list with prices in it.", want: "compensation in money" }, { k: "justice", like: { wait: 1, wonder: -1 }, say: "The envoy reads out every incident with its date, and does not look up.", want: "the people who did it" },
  { k: "duel", like: { bold: 2, kind: -1 }, say: "The envoy has brought a sword and puts it on the table.", want: "a fight between two champions, in front of witnesses" }, { k: "closed", like: { trust: -2 }, say: "The envoy says very little, and counts the guards on the way in.", want: "the border closed, and all of your people out of their land" }, { k: "talk", like: { kind: 2, trust: 1 }, say: "The envoy is an old woman who asks whether you have eaten.", want: "a meeting, and an apology in public" },
];
