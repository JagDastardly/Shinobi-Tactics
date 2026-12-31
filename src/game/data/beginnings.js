/* How somebody became what they are, and what has happened to them since: for everybody whose years are not written down anywhere else, such as an uncle, the smith, the Jonin of another squad or the wife of a classmate. systems/beginnings.js puts it together.
   What it is made from: in the series a class is divided so that every squad has a balance of strong and weak, and a Jonin tests the three once more. Of 27 who had finished the Academy only nine were kept, and the others were sent back or had to give up. Somebody failed
   the last exam three times, a few were done at five or seven, one man was still a Genin after twenty years, another one turned down every promotion because his squad had died, and many children grew up in an orphanage after a war.
     WAYS     how they became a shinobi. w: how likely it is, from what is true about them. over: 1 if they were overlooked. It is uncommon, and it always has a reason
     LATER    what came of it for somebody who was overlooked    TRADE   how somebody came to a trade
     EVENTS   what else can happen. sh: 1 for shinobi, 0 for everybody else. a: from which age to which. war: 1 only while their village is in a great war
   F: { q: talent, 0 to 1. school: how good the Academy was then, -1 to 1. war: a name or null. clan, orphan, doubt: somebody of the family has left the village. host. wild: before there were villages. slate: Kirigakure, in the years without teachers }
   P: { a: how old, y: the year, he, him, his, self, S: the teacher, SH: he or she for the teacher, T: somebody of the squad, kin: "an uncle", pl: a place, town: a place where people live, v: the village, war, n }
   Every t is read after a name: "Riku" + " " + t. To add something: a line here */
const TIMES = ["", "once", "twice", "three times"], low = (F, a, b) => (F.q < a ? b : 0);
export const WAYS = [
  { k: "squad", w: () => 74, t: (P, F) => "finished the Academy at " + P.a + (F.q > 0.86 ? ", with the best grades of the class" : F.q < 0.13 ? ", with the worst grades of the class" : "") },
  { k: "again", w: (F) => 9 - F.school * 5 + low(F, 0.5, 3), more: 1, t: (P) => "finished the Academy at " + (P.a - 1) + ", but the first Jonin sent the whole squad back for another year" },
  { k: "late", w: (F) => (F.q < 0.35 ? 16 - F.school * 10 : 1.2), more: (F) => (F.q < 0.08 ? 3 : F.q < 0.2 ? 2 : 1), t: (P) => "failed the last exam at the Academy " + TIMES[P.n] + ", and finished it at " + P.a },
  { k: "early", w: (F) => (F.q > 0.97 ? 120 : F.q > 0.92 ? 26 : F.q > 0.85 ? 5 : 0), more: (F) => (F.q > 0.995 ? -5 : F.q > 0.97 ? -4 : -2), t: (P) => "finished the Academy at " + P.a + ", " + ["", "", "two", "", "four", "five"][-P.n] + " years before the others of " + P.his + " age" },
  { k: "filled", w: (F) => (F.war ? 8 : 1.5), t: (P) => "finished the Academy at " + P.a + ", and was put into a squad in which somebody had just been killed" },
  { k: "home", w: (F) => (F.clan ? 5 : 0), t: (P) => "learned at home from " + P.kin + ", and only went to the Academy for the last exam, at " + P.a },
  { k: "alone", over: 1, w: (F) => (low(F, 0.2, 10 - F.school * 8) + (F.orphan ? 3 : 0) + (F.doubt ? 9 : 0) + (F.host ? 12 : 0) + (F.war ? 1.5 : 0)) * (F.clan && !F.doubt ? 0.3 : 1), t: (P, F) => "finished the Academy at " + P.a + ". " + (F.host ? "No Jonin wanted " + P.him + " in a squad, because people were afraid of what is sealed in " + P.him : F.doubt ? "No Jonin wanted " + P.him + " in a squad, because somebody of the family had left the village" : F.q < 0.2 ? "When the squads were put together, " + P.he + " was the one who was left over" : F.orphan ? "When the squads were put together, nobody spoke for a child from the orphanage" : "All the Jonin were in the war, and " + P.he + " got no teacher") },
  { k: "neglected", over: 1, w: (F) => 2.2 - F.school * 1.5 + (F.war ? 5 : 0) + low(F, 0.3, 2.5) + (F.host ? 4 : 0), t: (P, F) => "finished the Academy at " + P.a + (!P.S ? "" : F.war ? ", and saw " + P.S + ", who was meant to teach the squad, three times in two years. " + P.SH + " was in the war" : P.T ? ". The teacher, " + P.S + ", only ever trained " + P.T : "") },
];
export const WAR_WAY = (P) => "fought in a first battle at " + P.a + ", next to " + P.kin, SLATE_WAY = (P) => "finished the Academy at " + P.a + ", and got a headband and a number. In Kirigakure nobody had a teacher then";
export const LATER = [
  { k: "found", a: [15, 24], w: (F) => (F.q > 0.12 ? 4 : 1.5), t: (P) => "was seen training alone at five in the morning by " + P.M + ", who took " + P.him + " as a student the same day" },
  { k: "place", a: [14, 22], w: (F) => (F.war ? 4 : 1.5), t: (P) => "got a place in a squad at " + P.a + ", after somebody there had been killed" },
  { k: "watch", a: [14, 18], w: () => 3, t: (P) => "was given the night watch at the gate, and did it for " + P.n + " years" },
  { k: "one", a: [24, 40], w: (F) => (F.q < 0.6 ? 2 : 1), t: (P) => "practiced one single throw for ten years, and nobody in " + P.v + " can do it better now" },
  { k: "genin", a: [30, 44], low: 1, w: (F) => (F.q < 0.35 ? 4 : 0.5), t: (P) => "took the Chunin Exams for the " + ["ninth", "tenth", "eleventh"][P.n % 3] + " time, and failed again" },
];
/* somebody good, who lost the squad and does not want to lead anybody again */
export const DECLINED = (P) => "was asked to become a Jonin, and said no. " + P.T + " had been killed on a mission that " + P.he + " had led";
export const ORPHAN = [(P) => "lost both parents " + (P.war ? "in " + P.war : "in one winter") + ", and grew up in the orphanage", (P) => "was found at the main gate at the age of " + P.a + ", without a name, and grew up in the orphanage"];
export const TRADE = [
  { w: () => 6, t: (P) => "began to learn the trade at " + P.a + ", from " + P.kin },
  { w: () => 3, t: (P) => "left school at " + P.a + " to help " + P.of(["at home", "in the fields", "with four younger children"]) },
  { w: (F) => (F.war ? 5 : 1), t: (P) => "came to " + P.v + " at " + P.a + " with one bag" + (P.war ? ", because of " + P.war : ", after a flood") },
  { vil: 1, w: (F) => low(F, 0.4, 3), t: (P) => "was at the Academy for two years, and was sent home because " + P.he + " could not gather any chakra" },
];
/* P.of([...]) takes one of a list, so that one line here is many different lines in a village. P.town is a place where people live, P.pl any place */
export const EVENTS = [
  { sh: 1, a: [13, 50], t: (P) => "was wounded on a mission near " + P.pl + ", and could not work for " + P.of(["half a year", "three months", "a whole summer"]) },
  { sh: 1, a: [18, 52], t: (P) => "held " + P.of(["a bridge", "a gate", "a mountain path"]) + " near " + P.pl + " alone until help came" },
  { sh: 1, a: [18, 52], t: (P) => "brought a whole squad home after an ambush near " + P.pl },
  { sh: 1, a: [16, 50], t: (P) => "caught a missing-nin near " + P.pl + P.of(["", ", after a chase of nine days", ", in the middle of a market"]) },
  { sh: 1, a: [13, 30], t: (P) => "guarded " + P.of(["a salt merchant", "a painter", "a bride", "a tax collector", "an old bridge builder"]) + " for " + P.of(["two weeks", "a month", "four months"]) + ", and still gets a " + P.of(["letter", "bag of salt", "basket of pears"]) + " every new year" },
  { sh: 1, a: [12, 16], t: (P) => "looked for a rich lady's " + P.of(["cat", "parrot", "little dog"]) + " for three days, and found it " + P.of(["in " + P.his + " own backpack", "on the roof of the bathhouse", "asleep in the lady's own bed"]) },
  { sh: 1, a: [16, 50], war: 1, t: (P) => "fought in " + P.war + " for " + P.of(["one year", "two years", "a winter"]) },
  { sh: 1, a: [12, 20], war: 1, t: (P) => "carried " + P.of(["letters", "medicine", "food"]) + " to the front in " + P.war },
  { sh: 1, a: [15, 45], war: 1, t: (P) => "spent " + P.of(["four months", "half a year"]) + " in an enemy prison in " + P.war + ", and was exchanged for " + P.of(["a captain", "six barrels of oil", "two enemy prisoners"]) },
  { sh: 1, a: [24, 50], vil: 1, t: (P) => "taught at the Academy for " + P.of(["one year", "two years", "three years"]) + ", and went back to missions because they were quieter" },
  { sh: 1, a: [22, 45], t: (P) => "bought a small house near the " + P.of(["east gate", "river", "old wall", "bathhouse"]) + ", and repaired " + P.of(["the roof", "the floor", "the kitchen"]) + " " + P.self },
  { sh: 1, a: [14, 45], t: (P) => "was ill with a fever for a whole winter, and learned to " + P.of(["play Go", "knit", "play the flute", "write with the left hand"]) + " in the hospital" },
  { sh: 1, a: [17, 45], t: (P) => "was at the border near " + P.pl + " for a year, and learned to " + P.of(["cook", "fish", "cut hair", "sleep standing up"]) + " there" },
  { sh: 1, a: [13, 24], t: (P) => "lost a bet, and " + P.of(["walked on " + P.his + " hands from the market to the main gate", "had to wear a bell for a month", "washed the dishes in the noodle shop for a week"]) },
  { sh: 1, a: [13, 55], t: (P) => "pulled " + P.of(["two children", "an old man and his cow", "a drunken Jonin"]) + " out of the river near " + P.pl },
  { sh: 1, a: [20, 50], vil: 1, t: (P) => "found out who had been selling " + P.of(["maps", "the plans of the walls", "the names of messengers"]) + " of " + P.v },
  { sh: 1, a: [18, 44], t: (P) => "refused an order to burn down a " + P.of(["farm", "mill", "storehouse full of rice"]) + " near " + P.pl + ", and had to wait a long time for the next promotion" },
  { sh: 1, a: [16, 50], t: (P) => "carried a wounded " + P.of(["teammate", "stranger", "enemy"]) + " to a doctor in " + P.town + ", and never heard whether they had lived" },
  { sh: 1, a: [20, 48], t: (P) => "followed the wrong man for " + P.of(["two weeks", "a month"]) + ", and was invited to his wedding" },
  { sh: 1, a: [18, 50], t: (P) => "stopped a fight between two villages near " + P.pl + " about " + P.of(["a well", "a fence", "a stolen pig", "a bride"]) },
  { sh: 1, a: [15, 40], t: (P) => "failed to protect a client near " + P.pl + ", and sent money to the family for years" },
  { sh: 1, a: [22, 50], t: (P) => "worked out a new " + P.of(["way to hide a message", "knot for wire traps", "way to seal a wound", "hand signal for the dark"]) + ", which others use as well now" },
  { sh: 1, a: [14, 30], t: (P) => "got a scar on the " + P.of(["chin", "left arm", "neck"]) + " near " + P.pl + ", and tells a different story about it every time" },
  { sh: 1, a: [25, 55], vil: 1, t: (P) => "was asked to join the ANBU, and said " + P.of(["no the same day", "no, because " + P.he + " snores", "no, because somebody has to feed the dog"]) },
  { sh: 1, a: [13, 40], t: (P) => "was lost in the snow near " + P.pl + " for " + P.of(["two days", "four days"]) + ", and was found by " + P.of(["a woodcutter", "a dog", "children on their way to school"]) },
  { sh: 1, a: [20, 50], t: (P) => "gave the reward for a mission near " + P.pl + " back, because the client was poorer than " + P.he },
  { sh: 1, a: [16, 36], t: (P) => "did not talk to a teammate for a whole year after a quarrel about " + P.of(["a map", "a broken promise", "who had been asleep on watch"]) },
  { sh: 1, a: [28, 56], t: (P) => "wrote a letter to every family that had lost somebody under " + P.his + " command" },
  { sh: 1, a: [13, 28], t: (P) => "ate " + P.of(["nineteen bowls of noodles", "a whole pumpkin", "forty dumplings"]) + " on one evening, and the shop has a sign about it" },
  { sh: 1, a: [18, 46], t: (P) => "was thought to be dead for " + P.of(["three weeks", "two months"]) + " after a mission near " + P.pl + ", and came home during " + P.his + " own funeral" },
  { sh: 0, a: [20, 40], t: (P) => "started a business of " + P.his + " own with borrowed money, and paid it back in " + P.of(["two", "three", "five"]) + " years" },
  { sh: 0, a: [18, 60], t: (P) => "lost the house in " + P.of(["a fire", "a flood", "a landslide"]) + ", and lived with a neighbor for a year" },
  { sh: 0, a: [20, 60], t: (P) => "won the " + P.of(["cooking contest", "wrestling", "poetry contest", "prize for the largest radish"]) + " at the autumn festival, and still talks about it" },
  { sh: 0, a: [17, 55], t: (P) => "was robbed on the road to " + P.town + P.of(["", ", and got everything back a week later without a word", ", and has walked with a stick since then"]) },
  { sh: 0, a: [20, 60], war: 1, t: (P) => "hid " + P.of(["two wounded shinobi", "a family from the border", "a deserter"]) + " in the cellar in " + P.war },
  { sh: 0, a: [18, 60], war: 1, t: (P) => "sold everything of value in " + P.war + ", to be able to buy " + P.of(["rice", "medicine", "a brother's freedom"]) },
  { sh: 0, a: [24, 46], t: (P) => "learned to read at " + P.a },
  { sh: 0, a: [18, 40], t: (P) => "went to " + P.town + " to look for work, and came back after " + P.of(["one winter", "three years", "a week"]) },
  { sh: 0, a: [20, 58], t: (P) => "was ill for a whole summer, and the neighbors did the work" },
  { sh: 0, a: [18, 50], t: (P) => "built " + P.of(["the small bridge behind the market", "the swing by the river", "a boat that sank on the first day"]) + " with two friends" },
  { sh: 0, a: [18, 60], t: (P) => "stopped a thief with a " + P.of(["soup ladle", "broom", "frozen fish"]) },
  { sh: 0, a: [20, 60], t: (P) => "lent a stranger a " + P.of(["coat", "horse", "boat"]) + ", and got it back " + P.of(["two", "four", "nine"]) + " years later with a letter" },
  { sh: 0, a: [16, 50], t: (P) => "sang at a wedding in " + P.town + ", and has been asked to sing at every wedding since then" },
  { sh: 0, a: [30, 60], t: (P) => "did not speak to " + P.his + " own " + P.of(["brother", "sister", "father"]) + " for " + P.of(["six", "eleven"]) + " years, because of " + P.of(["a field", "a wedding", "an old debt"]) },
  { sh: 0, a: [20, 50], t: (P) => "found a purse with ¥" + P.of(["300,000", "80,000", "1,000,000"]) + " in the street, and brought it back to its owner" },
  { sh: 0, a: [22, 55], t: (P) => "planted a row of " + P.of(["plum trees", "cherry trees", "pear trees"]) + " along the road to " + P.town },
  { sh: 0, a: [18, 45], t: (P) => "wanted to see the sea once, walked for " + P.of(["nine days", "three weeks"]) + ", and walked back the next morning" },
  { sh: 0, a: [25, 60], t: (P) => "took in " + P.of(["a boy who had been stealing bread", "a girl from a burned village", "three dogs that nobody wanted"]) },
  { sh: 0, a: [20, 55], t: (P) => "broke a leg on the " + P.of(["ice in front of the bathhouse", "stairs of the shrine", "roof of the barn"]) + ", and was carried home by " + P.of(["a Jonin", "two children", "the mailman"]) },
  { sh: 0, a: [26, 60], t: (P) => "told the tax collector exactly what " + P.he + " thought, and had to pay twice that year" },
  { sh: 0, a: [18, 40], t: (P) => "was engaged to somebody from " + P.town + ", who left with a traveling theater a week before the wedding" },
  { sh: 0, a: [22, 58], t: (P) => "invented a " + P.of(["sauce", "kind of dumpling", "pickle"]) + " that half the street has tried to copy" },
];
