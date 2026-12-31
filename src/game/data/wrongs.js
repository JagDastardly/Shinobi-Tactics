/* What happens to people who are close to you while you are playing, by the hand of somebody who can be found. systems/wrongs.js decides when it happens and to whom, and makes a story of it like those
   in data/starters.js: it has the same parts, the same ties and the same goals.
     by     who did it: war (somebody from the other side), rogue (somebody from the Bingo Book), hired (somebody from a village with which yours is at odds), clan (before there were villages), robbers
     only   "shin" or "civ", if it can happen to shinobi or to civilians only
     hurt   what {V} cannot use afterward. Without it, {V} is dead       trade: what {V} does from then on
     W      other words: {of} is " from Iwagakure" or ", who had left Kirigakure in 981", {D} is who was there and brings the news, {X} somebody from the family */
export const WRONGS = [
  { by: "war", only: "shin", n: "The Ford", parts: [
    [0, "", "{V} was killed near {pl} in {y}{war}. {D} carried {V.him} home."],
    [1, "DX", "It was {T}{of}. {d} had seen {T.his} face from ten steps away."],
    [2, "D", "{v} had stayed behind at the ford with a broken wire, so that {d} and two wounded people could get away."],
    [3, "T", "{t} had lost a brother at the same ford two days before. {T.He} did not know who {v} was, and asked somebody for the name afterward."]] },
  { by: "war", only: "shin", n: "After the Horn", parts: [
    [0, "", "{V} was killed near {pl} in {y}{war}, in the evening, when the fighting was over for that day."],
    [1, "DX", "It was {T}{of}. The horn had sounded twice by then, and everybody else had put down their weapons."],
    [2, "D", "{v} had gone back for {d}'s pack, because there was a letter in it."],
    [3, "T", "{t} has been deaf in both ears since that spring. {T.He} had not heard the horn."]] },
  { by: "rogue", only: "shin", n: "The Wire on the Road", parts: [
    [0, "", "{V} was killed near {pl} in {y}, on the way home from a mission. {D} found {V.him} the next morning."],
    [1, "DX", "It was {T}{of}. {d} recognized {T.him} by the knots in the wire."],
    [2, "D", "{v} had recognized {t} at an inn, and had followed {T.him} alone instead of sending for help."],
    [3, "T", "{t} had called out three times that {v} should turn around and go home."]] },
  { by: "rogue", n: "A Letter about Salt", parts: [
    [0, "", "{V} was killed near {pl} in {y}. Nothing was missing except for a letter."],
    [1, "DX", "It was {T}{of}. Somebody had paid {T.him} for the letter."],
    [2, "D", "The letter was a list of prices for salt. {v} had been told that it was important, and {d} knew better and said nothing."],
    [3, "T", "{t} had never opened the letter, and could not have read it, because {T.he} never learned to read."]] },
  { by: "hired", only: "shin", n: "The Meeting at the Mill", parts: [
    [0, "", "{V} was found dead near {pl} in {y}, although there was no war."],
    [1, "DX", "It was {T}{of}. {foe} says that it knows nothing about it."],
    [2, "D", "{v} had seen who met at the mill near {pl}: two people from the council of {home}, and one from {foe}. {d} was afraid to write that into the report."],
    [3, "T", "{t} had been told that {v} was carrying the plans for an attack. There were no plans. In the bag were plums and a pair of children's shoes."]] },
  { by: "hired", only: "shin", n: "The Same Box", parts: [
    [0, "", "{V} was killed near {pl} in {y}, on a secret mission."],
    [1, "DX", "It was {T}{of}. Both of them had been sent for the same box, and {v} got to it first."],
    [2, "D", "The box was empty. {d} had opened it the evening before, and had not dared to say so."],
    [3, "T", "{t} had offered {v} to share what was in it."]] },
  { by: "clan", n: "The Boy at the River", parts: [
    [0, "", "{V} was killed near {pl} in {y}, in the fighting between the clans. {D} carried {V.him} home."],
    [1, "DX", "It was {T}{of}. {d} had heard {T.him} shout {T.his} name before the blow, as was the custom."],
    [2, "D", "{v} had let go of the spear, because the boy who was standing there was no older than nine."],
    [3, "T", "The boy was the son of {t}. He is alive, and he has been told what {v} did."]] },
  { by: "robbers", n: "The Money for the Roof", parts: [
    [0, "", "{V} was killed by robbers on the road near {pl} in {y}."],
    [1, "DX", "Their leader was {T}{of}. {D}, who had been sitting on the same cart, heard the name."],
    [2, "D", "They wanted the box with the money for the new roof. {v} held on to it, and {d} had already let go."],
    [3, "T", "{t} once had a farm near {pl}. The first thing that {T.he} bought with the money was seed."]] },
  { by: "war", only: "shin", n: "The Night Watch", parts: [
    [0, "", "{V} was killed on watch near {pl} in {y}{war}. {D} found {V.him} when the guard was changed."],
    [1, "DX", "It was {T}{of}. {T.He} had come through the reeds, alone."],
    [2, "D", "{d} should have stood there that night. They had swapped, because it was {d}'s birthday."],
    [3, "T", "{t} had been told to look for a guard with a red scarf. The scarf belonged to {d}, who had lent it to {v} because of the cold."]] },
  { by: "rogue", only: "shin", n: "The Wrong Name", parts: [
    [0, "", "{V} was killed near {pl} in {y}. {V.He} had taken the place of a colleague who was ill."],
    [1, "DX", "It was {T}{of}. {T.He} had been looking for somebody else."],
    [2, "D", "The colleague was {d}. {D.He} had not been ill. {D.He} had had a bad feeling, and had told nobody about it."],
    [3, "T", "{t} noticed too late that it was the wrong one. Since then {T.he} has put money on the doorstep of the family every year, without a name on it."]] },
  { by: "rogue", home: 1, only: "shin", n: "Two Cups on the Table", parts: [
    [0, "", "{V} was killed in a house near {pl} in {y}. There were two cups on the table, and both were empty."],
    [1, "DX", "It was {T}{of}. The two of them had known each other since the Academy."],
    [2, "D", "{t} had asked {v} for money and for a way over the border. {v} had said yes, and had already sent {d} to call the guards."],
    [3, "T", "{t} had seen the wet boots of {d} in the hall, and knew that somebody was already on the way to the guards."]] },
  { by: "rogue", only: "civ", n: "The Basket", parts: [
    [0, "", "{V} was killed near {pl} in {y}, when somebody was running away from the guards."],
    [1, "DX", "It was {T}{of}. {v} was standing in the way."],
    [2, "D", "{d} had shouted that somebody should stop {T.him}, and {v} had heard it."],
    [3, "T", "{t} had only wanted to get past. {T.He} still remembers the apples that rolled down the street."]] },
  { by: "clan", n: "The Day of the Well", parts: [
    [0, "", "{V} was killed at a well near {pl} in {y}, on a day when nobody was supposed to fight. {D} carried {V.him} home."],
    [1, "DX", "It was {T}. Both of them had come for water."],
    [2, "D", "{v} and {t} were already talking to each other when {d} threw the first stone."],
    [3, "T", "{t} had just told {v} the name of {T.his} daughter."]] },
  { by: "robbers", n: "The Goat", parts: [
    [0, "", "{V} was killed on the road near {pl} in {y}, because of a goat."],
    [1, "DX", "It was {T}, together with two others. {D} had seen them from the hill."],
    [2, "D", "{v} had bought the goat that morning for the child of {d}, who could not drink any other milk."],
    [3, "T", "{t} had not eaten for four days. In the end they let the goat go, because none of them knew how to slaughter one."]] },
  { by: "any", only: "shin", hurt: "the right arm", trade: ["teaches at the Academy", "keeps the lists at the south gate", "draws maps for the mission desk"], n: "One Rope", parts: [
    [0, "", "{V} has not been able to lift the right arm since a mission near {pl} in {y}{war}."],
    [1, "VD", "It was {T}{of}. Both of them were hanging on the same wall, and {t} cut {V.his} rope."],
    [2, "VD", "{v} had cut the rope of {t} first."],
    [3, "T", "{t} had climbed down afterward and had tied {v} to a tree, so that {V.he} would not fall any further."]] },
  { by: "any", only: "shin", hurt: "the left leg", trade: ["works at the mission desk", "teaches small children to read", "repairs wire and nets"], n: "The Left Knee", parts: [
    [0, "", "{V} has walked with a stick since a mission near {pl} in {y}{war}."],
    [1, "VD", "It was {T}{of}. {v} was lying on the ground, and {t} broke {V.his} knee and left."],
    [2, "VD", "{v} had given {t} the chance to surrender, and had turned {V.his} back to {T.him}."],
    [3, "T", "{t} believes that {T.he} did {v} a favor. Nobody sends somebody with a stick to the front."]] },
  { by: "any", only: "shin", hurt: "the left hand", trade: ["trains the dogs of the ANBU", "works at the mission desk", "sells tea at the south gate"], n: "The Burning Bridge", parts: [
    [0, "", "{V} has not been able to make hand signs since {y}. {V.His} left hand was burned near {pl}{war}."],
    [1, "VD", "It was {T}{of}. {t} had set fire to the bridge while {v} was still on it."],
    [2, "D", "{d} had given the signal that the bridge was empty, and has never admitted it."],
    [3, "T", "{t} had waited for the signal that the bridge was empty before {T.he} lit it. {T.He} did not know that {v} was still there."]] },
];
/* what everybody in the house knows on the same day: who brings the news, and how. {You} are at home */
export const NEWS = {
  dead: ["{D} is standing at the door and has taken off {D.his} headband. {pa}", "{D} has knocked so quietly that you nearly did not hear it. {pa}", "It is {D}, and {D.he} asks whether you could sit down first. {pa}"],
  /* before there were villages, nobody wore a headband */
  clan: ["{D} is standing at the door, and is holding {D.his} helmet with both hands. {pa}", "{D} has knocked so quietly that you nearly did not hear it. {pa}", "They have brought a cart, and {D} is walking in front of it. {pa}"],
  civ: ["{D} is standing at the door, out of breath. {pa}", "Half of the street is standing in front of your house, and nobody wants to be the first to say it. In the end it is {D}. {pa}"],
  hurt: ["{D} has come from the hospital, and says first of all that {v} is alive. {pb}", "There is blood on the sleeve of {D}, and it is not {D.his} own. {v} is in the hospital, and is awake. {pb}"],
};
