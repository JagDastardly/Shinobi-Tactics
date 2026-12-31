/* What people have behind them before you meet them. systems/roots.js gives these stories to the people around you, and makes the others in them real: they have a name, a page, a side of their own, and they go on living.
   A story:
     k, n        key, and what it is called on the page
     v           who can have it: par (a parent), sib (an older brother or sister), sen (your teacher), kin (aunts and uncles), folk (your street), mate (somebody in your squad or of your year, about their family), love (whoever you like or married)
     sq          it is about the squad they were in when they were young. S is their Jonin, T and D are the two others
     civ         it can happen to people who are not shinobi. Without it, it cannot
     only        "f" or "m", if it can only happen to a woman or to a man     ago: at least so many years before today
     age         how old they were     war: "must" or "no"     foe: 1 if another village has a part in it
     mk          people the story needs besides the squad: { X: { as, age: older or younger by, g, foe, civ, kin } }
     alt         one of these is chosen, and its words stand for {o}, {p}, ...
     ask         what you would ask about: "Ask Riku about {ask}"
     parts       [how hidden, who can tell it, text], in the order in which one learns them. 0 everybody knows it, 1 people close to them, 2 whoever is trusted, 3 a secret
     ties        [from, to, kind, how hidden, why]        st: what became of them: { T: "rogue" | "away" | "lost" | "dead" }
     go          what you could make of it: [kind, about whom, for whom, from which part on]. after, find, mend, repay, favor: systems/threads.js
   {V} is a whole name and {v} the first one, the same for T, S, D and X. {V.he} {V.him} {V.his} {V.He} {V.His} follow from who it is. {y} the year, {pl} a place, {war} ", in the Third Great Ninja War" or nothing, {home} their village, {foe} {foeland} the other one */
export const STARTERS = [
  { k: "hand", n: "The Right Hand", w: 5, v: ["sib", "sib", "par", "sen", "kin"], sq: 1, age: [15, 26], ask: "{V.his} right hand",
    alt: [{ o: "burn down a farm where soldiers had slept" }, { o: "leave two wounded people behind, because they were too slow" }, { o: "question a boy of eleven until he talked" }, { o: "kill a merchant who had seen their faces" }],
    parts: [[0, "", "{V} cannot make a fist with the right hand. It has been like that since a mission near {pl} in {y}."],
      [1, "VDS", "It was {T} who did it, from {V.his} own squad. {t} wanted to leave the village, {v} stood in the way, and {t} cut through the tendons of {V.his} hand. The same night {t} was over the border."],
      [2, "SD", "Two days earlier their Jonin, {S}, had ordered them to {o}. {t} refused, and fought with {S.him} in front of the whole squad. {v} did not say a word."],
      [3, "TV", "{v} had promised {t} to come along. At the gate {V.he} changed {V.his} mind and called for the guards. Only then did {t} draw the blade."]],
    ties: [["V", "T", "grudge", 1, "{t} cut through the tendons of {V.his} hand"], ["T", "V", "grudge", 3, "{v} had promised to come along, and called for the guards"], ["T", "S", "grudge", 2, "{s} had ordered the squad to {o}"], ["V", "D", "friend", 0, "{d} carried {V.him} to the hospital that night"]],
    st: { T: "rogue" }, hurt: "V", go: [["after", "T", "V", 1]] },
  { k: "carried", n: "Two Days on the Road", w: 4, v: ["par", "sen", "kin", "sib"], sq: 1, age: [14, 34], ask: "the scar on {V.his} back",
    parts: [[0, "", "{V} was badly wounded near {pl} in {y}{war}, and {T} carried {V.him} home."],
      [1, "VT", "It took two days, and it rained. {t} sang the whole way, so that {v} would not fall asleep. Every autumn since then {v} has brought {T.him} the first sack of rice."],
      [2, "TS", "{t} had been ordered to leave {v} behind. {T.He} was not sent on a mission for a year afterward, and never told {v} why."]],
    ties: [["V", "T", "friend", 0, "{t} carried {V.him} home for two days"], ["V", "T", "debt", 1, "{v} says that {V.he} would be dead without {t}"]], go: [] },
  { k: "left", n: "A Name on the Stone", w: 4, v: ["par", "sen", "kin"], sq: 1, foe: 1, age: [15, 32], ask: "the name of {T} on the stone",
    parts: [[0, "", "The name of {T} is on the stone for the dead. {t} was in the same squad as {V}, and did not come back from a mission near {pl} in {y}."],
      [1, "VSD", "There was a snowstorm, and {s} gave the order to go on without {T.him}. Nobody could see ten steps."],
      [2, "VD", "{v} had heard {t} call, and told the others that it was only the wind. {V.He} was afraid that they would all freeze to death."],
      [3, "T", "A patrol from {foe} had found {t} the next morning. {t} has lived there ever since, under another name."]],
    ties: [["V", "T", "squad", 0, "They were in the same squad"], ["V", "T", "lost", 0, "{t} did not come back from a mission near {pl}"]], st: { T: "lost" }, go: [["find", "T", "V", 2]] },
  { k: "abroad", n: "Letters from Abroad", w: 3, v: ["par", "par", "kin", "sen"], only: "m", foe: 1, civ: 1, age: [19, 24], ask: "the letters in {V.his} drawer", mk: { T: { as: "whom {v} once loved", age: 1, sex: 1, foe: 1 } },
    alt: [{ o: "They had met at the Chunin Exams of {y}, in line for the soup", shin: 1 }, { o: "They had met in {y}, when both of them were waiting for the same ferry" }, { o: "They had met in {y}, when {t} came to {home} with a trade caravan" }],
    parts: [[1, "VX", "{V} keeps a bundle of letters in a drawer. They come from the {foeland}, and nobody is allowed to touch them."],
      [2, "V", "The letters are from {T}. {o}. They wanted to get married, and neither of the two villages allowed it."],
      [3, "V", "The last letter says that {t} has had a child. {v} worked out the dates, and knows that the child is his. He has never told anybody."]],
    ties: [["V", "T", "ex", 2, "Their villages did not allow them to marry"]], kid: "T", go: [["find", "T", "V", 2]] },
  { k: "winterhouse", n: "Five Months in the Mountains", w: 3, v: ["par", "par", "kin"], only: "f", foe: 1, civ: 1, age: [19, 24], ask: "the winter in the mountains", mk: { T: { as: "whom {v} once loved", age: 1, g: "m", foe: 1 } },
    parts: [[1, "VX", "Before {V} was married, she spent five months with relatives in the mountains. She does not talk about that winter."],
      [2, "V", "She had been in love with {T} from {foe}. They had met in {y}, when both of them were waiting for the same ferry. Neither of the two villages allowed them to marry."],
      [3, "V", "In the mountains {v} had a child. {t} came for it in the spring, because nobody in {home} was allowed to know. She gets a letter from there every year."]],
    ties: [["V", "T", "ex", 2, "Their villages did not allow them to marry"]], kid: "T", go: [["find", "T", "V", 2]] },
  { k: "post", n: "The Same Post", w: 4, v: ["par", "sen", "kin"], sq: 1, age: [25, 40], ask: "{T}",
    alt: [{ o: "{v} had written it. What it said was true", bad: 1 }, { o: "It was not {v} who had written it, but {D}. {v} has never found out", clear: 1 }],
    parts: [[0, "", "{V} and {T} have not said a word to each other since {y}, although they were once in the same squad."],
      [1, "VDS", "Both of them wanted the same post, as captain of the eastern gate, and {v} got it."],
      [2, "SD", "{s} had wanted to give it to {t}. Then a letter without a name lay on {S.his} desk. It said that {t} drinks before {T.he} goes on duty."],
      [3, "VD", "{o}."]],
    ties: [["T", "V", "grudge", 0, "{v} got the post that {t} had wanted"], ["V", "T", "squad", 0, "They were in the same squad"]], go: [["mend", "T", "V", 1]] },
  { k: "house", n: "The House of Their Parents", w: 5, v: ["par", "par", "kin"], civ: 1, age: [24, 42], ask: "{T}", mk: { T: { as: "{V.his} {T:sister|brother}", age: 4, kin: 1 } },
    parts: [[0, "", "{V} and {V.his} {T:sister|brother} {T} do not talk to each other."],
      [1, "VT", "It is about the house of their parents. {t} had looked after the two of them for six years, and then they gave the house to {v}."],
      [2, "T", "{t} had written to {v} three times in those years and asked for help. There was never an answer."],
      [3, "V", "{v} had read the letters, and had put them away. {V.He} was ashamed, because {V.he} had no money, and could not admit it."]],
    ties: [["T", "V", "grudge", 0, "{v} got the house, and {t} had done the work"], ["V", "T", "family", 0, "They are brother and sister"]], go: [["mend", "T", "V", 1]] },
  { k: "gone", n: "An Empty Place at the Table", w: 4, v: ["par", "par", "kin", "folk"], civ: 1, age: [12, 30], ask: "the empty place at the table", mk: { T: { as: "{V.his} {T:sister|brother}", age: 5, kin: 1 } },
    alt: [{ o: "wanted to marry somebody their father did not like", at: "runs an inn" }, { o: "had refused to become a shinobi", at: "repairs boats" }, { o: "had taken money from the shop, and said that it was not true", at: "carries letters over the mountains" }],
    parts: [[0, "", "At every festival the family of {V} sets a place for {T}, and nobody sits there."],
      [1, "V", "{t} is the older {T:sister|brother} of {v}. In {y} {T.he} {o}, and their father said that {T.he} did not need to come back."],
      [2, "V", "On the last night of the year somebody had put a small carved horse on the doorstep. {v} is sure that it was from {t}, who had carved such horses as a child."],
      [3, "T", "{t} {at} near {pl}. {T.He} comes to {home} once a year, stands across the street for a while, and goes away again."]],
    ties: [["V", "T", "family", 0, "They are brother and sister"]], st: { T: "away" }, go: [["find", "T", "V", 1]] },
  { k: "medicine", n: "The Broken Cabinet", w: 4, v: ["par", "par", "kin", "folk"], civ: 1, age: [22, 40], ask: "why {V.he} always greets {T} first", mk: { T: { as: "who used to work at the hospital", age: 6 } },
    parts: [[1, "V", "Whenever {V} meets {T} on the street, {V.he} takes off {V.his} hat, although {t} sweeps the yards of other people for a living."],
      [2, "V", "In the winter of {y} there was a fever, and no medicine for people without rank. {v} broke open the cabinet at the hospital at night, because {kidAt} was dying. {t} was on duty, and saw it."],
      [2, "T", "{t} said that {T.he} had fallen asleep. {T.He} lost {T.his} work because of it, and has never been given another post there."]],
    ties: [["V", "T", "debt", 1, "{t} lost {T.his} work because of {v}"], ["T", "V", "saved", 2, "{t} did not give {V.him} away"]], go: [["repay", "T", "V", 2]] },
  { k: "report", n: "What the Report Says", w: 3, v: ["par", "sen", "kin"], sq: 1, ago: 9, age: [18, 34], ask: "the old report", top: "T",
    parts: [[1, "VD", "{V} and {T} were once in the same squad. Today {t} has a seat on the council, and crosses the street when {T.he} sees {v}."],
      [2, "VD", "The report about a mission near {pl} in {y} says that {t} held the bridge until everybody was across. That is why {T.he} was promoted."],
      [3, "V", "{t} had run away. It was {D} who had held the bridge, and {d} died there. {v} wrote the report, because {t} had begged {V.him} to."]],
    ties: [["T", "V", "debt", 2, "{v} wrote into a report what {t} had begged {V.him} to write"], ["V", "T", "squad", 0, "They were in the same squad"], ["V", "D", "lost", 1, "{d} was killed at a bridge near {pl}"]], st: { D: "dead" }, go: [["favor", "T", "V", 3]] },
  { k: "river", n: "The Unsigned Letters", w: 4, v: ["par", "sen", "kin"], foe: 1, age: [16, 34], ask: "the letters without a name", mk: { T: { as: "a shinobi from {foe}", age: 0, foe: 1 } },
    parts: [[1, "V", "Once a year a letter comes for {V}, and there is no name on it."],
      [2, "V", "It is from {T} of {foe}. In {y} the two of them stood opposite each other in a river near {pl}, up to the waist in the water, each with a blade. Neither of them wanted to begin. In the end they went back to their own sides."],
      [3, "V", "Both of them wrote into their reports that they had not met anybody. If somebody found the letters, it would be treason."]],
    ties: [["V", "T", "friend", 2, "They met in a river near {pl}, and neither of them drew first"]], go: [["find", "T", "V", 2]] },
  { k: "grave", n: "Three Cups", w: 5, v: ["par", "sen", "kin", "folk"], sq: 1, age: [13, 24], ask: "the evening in autumn",
    parts: [[0, "", "On the same evening every autumn {V}, {T} and {S} go to a grave and drink three cups there."],
      [1, "VTS", "It is the grave of {D}, who was in their squad and was killed near {pl} in {y}{war}, at the age of {D.age}."],
      [2, "VT", "{d} had been ill that morning and was going to stay at home. {v} had talked {D.him} into coming."]],
    ties: [["V", "T", "friend", 0, "They have gone to the grave of {D} together every year"], ["V", "D", "lost", 0, "{d} was killed near {pl}"]], st: { D: "dead" }, keep: "TS", go: [] },
  { k: "namesake", n: "Your Name", w: 9, v: ["par"], sq: 1, age: [14, 30], ask: "where your name comes from", you: "D",
    parts: [[0, "", "You have your name from {D}, who was in the same squad as {V}."],
      [1, "VST", "{d} was killed near {pl} in {y}{war}. {D.He} was {D.age} years old and wanted to become a cook."],
      [2, "V", "{d} had stepped in front of {v}. {v} has a list of everything {d} still wanted to do, and does one thing on it every year."]],
    ties: [["V", "D", "lost", 0, "{d} stepped in front of {V.him}"], ["V", "T", "friend", 0, "They were in the same squad, and both of them were there when {d} was killed"]], st: { D: "dead" }, go: [] },
  { k: "student", n: "The First Squad", w: 7, v: ["sen", "sen"], age: [28, 48], ask: "{V.his} first squad", mk: { T: { as: "{V.his} first student", age: -15 }, D: { as: "a student of {v}", age: -15 } },
    alt: [{ o: "{T.his} mother was ill, and the technique in the scroll was said to heal her. It did not" }, { o: "somebody had told {T.him} that {T.his} father had not died by accident, and that the proof was in that scroll" }],
    parts: [[0, "", "You are not the first squad that {V} has taught."],
      [1, "VD", "The first one had {T} in it. In {y} {t} took a sealed scroll from the archive and left the village. {t} was {T.age}."],
      [2, "V", "{v} had signed the paper that let {t} into the archive. {V.He} had not asked what {T.he} wanted there."],
      [3, "TD", "{o}."]],
    ties: [["V", "T", "teacher", 0, "{v} was {T.his} Jonin"], ["V", "D", "teacher", 0, "{v} was {D.his} Jonin"], ["T", "D", "friend", 1, "They were in the same squad"], ["V", "T", "grudge", 2, "{t} had used {V.his} name to get into the archive"]], st: { T: "rogue" }, go: [["after", "T", "V", 1]] },
  { k: "traitor", n: "The Traitor's House", w: 4, v: ["mate", "mate"], ask: "why nobody visits {V.his} family", mk: { T: { as: "{V.his} father", age: 27, g: "m", kin: 1 }, X: { as: "who was the superior of {T}", age: 38, g: "m" } }, foe: 1, before: [2, 9],
    parts: [[0, "", "The windows of the house where {V} lives have been broken several times, and nobody has ever been punished for it."],
      [1, "V", "{V.His} father, {T}, is in the Iron Vault. In {y} he was found guilty of selling the routes of the patrols to {foe}."],
      [2, "V", "{v} was {V.age} when the guards came for {t}. {t} said that he had been somewhere else on two of the days when the routes were sold. Nobody ever checked it."],
      [3, "X", "On two of the days when the routes were sold, {t} was in the hospital. It was {X} who had access to them, and {x} still has his post."]],
    ties: [["V", "T", "family", 0, "Father and child"], ["V", "X", "grudge", 3, "{x} let {V.his} father go to prison"]], st: { T: "held" }, go: [["clear", "X", "V", 2]] },
  { k: "fire", n: "The Burned Hands", w: 4, v: ["folk", "kin"], civ: 1, age: [20, 45], ask: "{V.his} hands",
    parts: [[0, "", "{V} has burn scars on both hands, up to the elbows."],
      [1, "V", "In {y} a house burned down on this street. {v} went in twice, and brought out three children."],
      [2, "V", "{v} had wanted to go in a third time, and the neighbors held {V.him} back. {V.His} own {T:wife|husband}, {T}, was still inside."]],
    mk: { T: { as: "who was married to {v}", age: 1, sex: 1, civ: 1 } }, ties: [["V", "T", "lost", 1, "{t} died in a fire in {y}"]], st: { T: "dead" }, go: [] },
  { k: "engaged", n: "An Old Engagement", w: 6, v: ["folk"], civ: 1, two: "T", ago: 20, age: [19, 27], ask: "{T}",
    parts: [[0, "", "{V} and {T} are both on their own, and have lived in the same street for more than twenty years. They never sit at the same table."],
      [1, "VT", "They were once engaged. {t} was sent to the war and did not write, and after a year {v} married somebody else."],
      [2, "T", "{t} had written every week. All the letters had been given to the mother of {v}, who did not want {T.him} in the family."]],
    ties: [["V", "T", "ex", 0, "They were engaged once"]], go: [["mend", "T", "V", 1]] },
  { k: "apprentice", n: "The Best Apprentice", w: 4, v: ["folk"], civ: 1, age: [20, 34], war: "must", ask: "why {V.he} pays for {T}", mk: { T: { as: "whose school {v} pays for", age: -24 } },
    parts: [[0, "", "{V} pays for the school and the shoes of {T}, who is not a relative."],
      [1, "T", "{t} thinks that {v} was a friend of {T.his} father, who was killed {inwar}."],
      [3, "V", "{v} never knew the father of {t}. {V.He} had killed him near {pl} in {y}, and had found a drawing of a small child in his coat."]],
    ties: [["V", "T", "family", 0, "{v} pays for {T.his} school"], ["V", "T", "debt", 3, "{v} killed {T.his} father in the war"]], go: [] },
  { k: "exam", n: "The Third Question", w: 5, v: ["sib", "sib", "par"], sq: 1, age: [14, 20], ask: "{V.his} first Chunin Exams",
    alt: [{ o: "needed the money for {T.his} mother", soft: 1 }, { o: "had gambling debts" }],
    parts: [[0, "", "{V} failed {V.his} first Chunin Exams in {y}, although {V.he} had been the best of the year."],
      [1, "VDS", "Somebody had sold the questions of the first test, and the whole squad was sent home for it. {v} had not known anything about it."],
      [2, "D", "It was {T} who had sold them. {t} {o}, and has never told {v}."]],
    ties: [["V", "T", "squad", 0, "They were in the same squad"], ["V", "D", "friend", 0, "They were in the same squad"]], go: [["mend", "T", "V", 2]] },
  { k: "hostage", n: "Three Winters Away", w: 3, v: ["par", "sen", "kin", "sib"], foe: 1, civ: 1, age: [7, 12], ask: "the way {V.he} speaks", mk: { T: { as: "with whose family {v} lived in {foe}", age: 1, foe: 1 } },
    parts: [[0, "", "When {V} is tired, one can hear the accent of the {foeland} in the way {V.he} speaks."],
      [1, "V", "{v} was a hostage in {foe} from the age of {V.age}, for three years, so that the peace between the two villages would hold."],
      [2, "V", "{V.He} lived with the family of {T}. The two of them shared a room and a blanket, and {v} cried when {V.he} was sent home."]],
    ties: [["V", "T", "friend", 1, "They grew up in the same room for three years"]], go: [["find", "T", "V", 2]] },
  { k: "idea", n: "Whose Idea It Was", w: 3, v: ["par", "sen", "kin", "sib"], sq: 1, ago: 4, age: [18, 34], ask: "the technique of {T}", top: "T",
    parts: [[0, "", "{T} became famous with a technique that {T.he} had invented, and teaches it for a lot of money. {V} leaves the room when somebody talks about it."],
      [1, "VD", "{V} and {t} had worked on it together, in {y}, in a shed behind the training ground."],
      [2, "D", "The idea was {V:hers|his}, and so were the drawings. {t} was the first one who could do it, and put only {T.his} own name on the scroll."]],
    ties: [["V", "T", "grudge", 0, "{t} put only {T.his} own name on the scroll"], ["V", "T", "squad", 0, "They were in the same squad"]], go: [["mend", "T", "V", 1]] },
  { k: "noses", n: "Two Broken Noses", w: 4, v: ["par", "sib", "sen", "kin", "love"], sq: 1, age: [8, 12], ask: "{V.his} crooked nose",
    parts: [[0, "", "{V} and {T} broke each other's noses in {y}, in their first week at the Academy, and have been friends ever since."],
      [1, "VT", "It was about who should sit next to the window. The teacher made them clean the roof together for a month."]],
    ties: [["V", "T", "friend", 0, "They broke each other's noses at the Academy"]], go: [] },
  { k: "oath", n: "The Promise in the Tree", w: 4, v: ["sib", "love", "mate"], civ: 1, age: [8, 13], ask: "the carving in the old tree", mk: { T: { as: "{V.his} oldest friend", age: 0 } },
    parts: [[0, "", "{V} and {T} have carved their names into the old tree behind the Academy."],
      [1, "VT", "In {y} they promised each other there that whoever becomes Kage makes the other one the commander of ANBU."],
      [2, "T", "{t} failed at the Academy that spring. {T.He} has not told {v} that {T.he} still trains, alone and at night."]],
    ties: [["V", "T", "friend", 0, "They have known each other since they were children"]], go: [] },
  { k: "winter", n: "The Small Cup", w: 3, v: ["par", "par"], civ: 1, age: [20, 34], ask: "the small cup on the shelf", mk: { D: { as: "the first child of {v}", age: -24, kin: 1, child: 1 } },
    parts: [[1, "VX", "On the shelf in the kitchen there is a very small cup that nobody drinks from. {V} dusts it every week."],
      [2, "VX", "It belonged to {D}, the first child in the family, who died of a fever in the winter of {y}, at the age of two."]],
    ties: [["V", "D", "lost", 1, "{d} died of a fever at the age of two"]], st: { D: "dead" }, go: [] },
  { k: "witness", n: "The Woman at the Gate", w: 3, v: ["par", "sen", "kin"], foe: 1, age: [18, 30], ask: "the woman at the gate", mk: { T: { as: "who comes from a burned village", age: -6, g: "f", civ: 1 } },
    parts: [[1, "V", "Every spring a woman sits opposite the gate for one day and looks at everybody who comes out. When {V} sees her, {V.he} takes the other road."],
      [2, "V", "Her name is {T}. In {y} the squad of {v} was sent to a village near {pl} where spies were said to be hiding. There were no spies, and the squad burned the village down all the same."],
      [3, "T", "{T} knows exactly who was there. She has never told anybody, because one of them had pushed her under a cart, and told the others that there was nobody left. That was {v}."]],
    ties: [["T", "V", "saved", 3, "{v} hid her under a cart when the village burned"], ["V", "T", "debt", 2, "{v} was in the squad that burned down {T.his} village"]], go: [["mend", "T", "V", 2]] },
  { k: "sold", n: "The Ring in the Window", w: 4, v: ["par", "folk", "kin"], civ: 1, age: [24, 42], ask: "the ring in the pawnshop", mk: { T: { as: "who lends money", age: 12, civ: 1 } },
    parts: [[1, "VX", "There is a ring in the window of the pawnshop, and {V} stops in front of it every time."],
      [2, "V", "It belonged to {V.his} grandmother. {v} pawned it in {y} for medicine, and {T} wants four times as much for it now."]],
    ties: [["V", "T", "debt", 1, "{t} has a ring that {v} pawned"]], cash: 60000, go: [["repay", "T", "V", 2]] },
];

/* why two people are what they are to each other: one sentence, used for the past and for everything that happens from now on. {a} and {b} are first names.
   A line may begin with [shin] (both have to be shinobi), [civ] (neither is), [kid] (they were children), [war] (there was a war), [vil] (there were hidden villages already) */
const L = (t) => t.trim().split("\n").map((x) => { const m = /^\[([a-z ]+)\] /.exec(x); return { need: m ? m[1].split(" ") : [], t: m ? x.slice(m[0].length) : x }; });
export const REASONS = {
  friend: L(`
[shin] They were snowed in together for nine days at a border post near {pl}
[shin] {a} pulled {b} out of a river near {pl}
[shin vil] They stood guard at the same gate for two years
[shin] {b} gave {a} the last antidote, and got ill
[shin war] They shared a tent for a whole winter in the war
[kid vil] They hid in the same barrel when they were supposed to be in school
[kid] {a} hit a boy who was throwing stones at {b}
[kid] They had the same cat for a year, and both of them thought that it was theirs
[kid vil] {b} let {a} copy the answers, and was punished instead of {a.him}
[civ] They have played the same game of shogi every week for years
[civ] {a} helped {b} to rebuild the roof after a storm
[civ] Their stalls have been next to each other since the old market burned down
Their families have rented the same fields for years
{a} sat up with {b} for three nights when {b.he} was ill
Both of them like to fish, and neither of them likes to talk
[shin] They lost a map together near {pl}, and each of them says that the other one had it
[shin] {b} carried the pack of {a} for a week, because {a} had hurt {a.his} back
[shin vil] They shared a room in the barracks for three years
[shin] {a} went back for {b} near {pl}, although the order was to go on
[kid vil] {a} taught {b} to walk up walls, and {b} taught {a} to read maps
[kid] {b} found the knife that {a} had lost, and did not tell anybody
[kid] They ran away from home together once, and were back for dinner
[civ] {a} looks after the children of {b} when {b} is at the market
[civ] {b} sold {a} the first pair of shoes that did not hurt
They eat noodles at the same stall every week
{b} was the only one who came to help when {a} moved to another house
{a} told {b} a secret, and {b} never told it to anybody
[shin] They carried a wounded client over the pass near {pl} together
[shin] {b} lent {a} a knife before an important fight, and never asked for it back
[shin] {a} did not tell anybody that {b} had come late to guard duty
[kid] {a} shared {a.his} lunch with {b} for a whole year
[kid] {b} jumped into the pond after the kite of {a}
[civ] They learned the same trade from the same old man
[civ] {a} lent {b} a cart when {b.his} own had broken on market day
{b} found the lost dog of {a} two days after everybody else had stopped looking
{b} defended {a} when the neighbors said that {a} had stolen
They lived wall to wall for ten years
{b} taught {a} to swim when both of them were grown up
They met at a funeral, and stayed until everybody else had gone home`),
  grudge: L(`
[shin] {b} took all the credit for a mission that {a} had planned
[shin] {b} left a post without a word, and {a} was blamed for it
[shin] {b} wrote into a report that {a} had been afraid
[shin] {b} fell asleep on guard, and {a} lost two fingers
[shin war] {b} would not send help to {a} in the war, although {b.he} could have
[kid vil] {b} told everybody at the Academy what {a} is afraid of
[kid] {b} broke the only toy that {a} had from {a.his} grandfather
[civ] {b} sold {a} a horse that died the same week
[civ vil] {b} told the police where {a} had hidden the rice in the bad year
{b} borrowed money from {a} and says that it is not true
[far] {b} laughed at the funeral of {a.his} father
[far] {b} told the parents of somebody {a} wanted to marry that {a} drinks
[shin] {b} used {a} as bait on a mission, and told {a.him} only afterward
[shin] {b} was praised for catching a prisoner {a} had caught
[shin vil] {b} spoke against {a} when {a} wanted to be promoted
[kid vil] {b} copied the answers from {a}, and {a} was the one who had to repeat the test
[civ] {b} built a wall that takes the light from the house of {a}
[civ] {b} sold {a} rice with stones in it, and laughed about it
{b} was supposed to look after the dog of {a}, and the dog ran away
{b} promised to pay half of the rent, and never did
[shin] {b} opened a letter that was meant for {a}, and told the others what was in it
[shin] {b} did not listen when {a} said that the bridge near {pl} was rotten, and a teammate drowned
[kid] {b} pushed {a} into the canal in winter, and the others laughed
[civ] {b} bought the shop that {a} had been saving up for
{b} sold something that {a} had only lent {b.him}
{b} read a love letter from {a} aloud at a party
[far] {b} did not come to the wedding of {a}, and never said why`),
  love: L(`
[shin] They were sent on the same mission five times before they noticed that somebody had arranged it
[shin] {b} stitched a wound on {a.his} back, and they went on talking until it was light
[civ] {a} bought bread from {b} twice a day, until {b} asked who was going to eat it
{a} returned an umbrella to {b} that did not belong to {b.him}
They danced with each other at the summer festival, because everybody else was already dancing
{b} was the only one who told {a} that the haircut looked bad
[shin] {a} was ordered to guard {b} for two weeks, and came back afterward without an order
[shin vil] They kept meeting on the same roof, because both of them wanted to be alone there
{b} laughed at something that {a} had not meant as a joke
They were both waiting for somebody else at the same table, and nobody came
{a} wrote {b} a letter, and {b} sent it back with an answer and three corrections
{b} brought {a} soup for a week when {a} was ill
[shin] {b} was the medic who told {a} the truth about a wound
[civ] {a} repaired a wall for {b}, and took a month for it
{a} asked {b} for the way, although {a.he} had lived there for years
They had been neighbors for six years before one of them said more than good morning
{b} beat {a} at cards, and {a} asked for another game every evening
{a} carried a heavy basket home for {b} without being asked`),
  ex: L(`
[shin vil] {a} was posted to the border for three years, and {b} did not want to wait
[shin vil] {b} wanted {a} to give up the headband
The family of {b} had already chosen somebody else
{a} wanted to travel, and {b} wanted to stay at home
{a} forgot the same birthday three times
[shin] {a} came home from a mission after eight months, and they did not know what to talk about anymore
{b} lied to {a} about money
{a} wanted children, and {b} did not
They were together when they were very young, and then one of them moved away
{b} moved to another city for work, and {a} stayed
{a} worked every evening, and {b} ate alone for a year
[far] The mother of {a} never accepted {b}`),
  rival: L(`
[shin vil] They were made Chunin on the same day, and have compared themselves ever since
[shin] Each of them says that the other one won their last fight by accident
[kid] They were the two fastest children of their year
[civ] Both of them say that theirs is the best soup in the street
[shin vil] Both of them wanted the same place in the same squad, and {b} got it
[shin] They race each other up the same cliff every year
[kid] Both of them were told that they were the best of the year
[civ] They wanted to buy the same house, and {b} was a day faster`),
  debt: L(`
[shin] {b} took the blame for something that {a} had done
[far] {b} paid for the funeral of {a.his} mother
{b} found work for {a.his} brother
{b} lent {a.him} the money for the first year
[shin] {b} gave {a} {b.his} own place on a ship that was going home
{b} looked after the children of {a} for a whole winter
{b} kept the shop of the family of {a} open when {a} was in the hospital
{b} saw what {a} had done, and did not tell the police
{b} hid {a} for two nights when {a.he} had nowhere to go
[shin] {b} carried {a} to a medic after an ambush near {pl}
{b} taught {a} to read when {a.he} was already grown up`),
};

/* What is a habit in these stories is told in the past as soon as it is over: somebody in it is dead, or the matter is settled (partText in systems/roots.js).
   story: [[which part, whose death ends it, what stands there, what it becomes]] */
export const HABITS = {
  hand: [[0, "V", /cannot make a fist with (.+?)\. It has been like that since/, "could not make a fist with $1. It had been like that since"]],
  carried: [[1, "VT", /Every autumn since then (\S+) has brought (him|her) the first sack of rice/, "After that $1 brought $2 the first sack of rice every autumn"]],
  left: [[3, "T", /has lived there ever since, under another name/, "lived there from then on, under another name"]],
  abroad: [[0, "V", /keeps a bundle of letters in a drawer\. They come from (.+?), and nobody is allowed to touch them/, "kept a bundle of letters in a drawer. They came from $1, and nobody was allowed to touch them"]],
  winterhouse: [[0, "V", /She does not talk about that winter/, "She never talked about that winter"], [2, "VT", /She gets a letter from there every year/, "She got a letter from there every year"]],
  post: [[0, "VT", /have not said a word to each other since (\d+)/, "did not say a word to each other for years after $1"]],
  house: [[0, "VT", /do not talk to each other/, "did not talk to each other for years"]],
  gone: [[0, "T", /sets a place for (.+?), and nobody sits there/, "used to set a place for $1, and nobody sat there"], [3, "T", /runs an inn/, "ran an inn"], [3, "T", /repairs boats/, "repaired boats"], [3, "T", /carries letters/, "carried letters"], [3, "T", /(He|She) comes to (.+?) once a year, stands across the street for a while, and goes away again/, "$1 came to $2 once a year, stood across the street for a while, and went away again"]],
  medicine: [[0, "VT", /meets (.+?) on the street, (he|she) takes off (his|her) hat, although (\S+) sweeps the yards/, "met $1 on the street, $2 took off $3 hat, although $4 swept the yards"]],
  report: [[0, "VT", /Today (\S+) has a seat on the council, and crosses the street when (he|she) sees/, "Later $1 had a seat on the council, and crossed the street when $2 saw"]],
  river: [[0, "VT", /Once a year a letter comes for (.+?), and there is no name on it/, "Once a year a letter came for $1, and there was no name on it"]],
  grave: [[0, "VTS", /go to a grave and drink three cups there/, "went to a grave and drank three cups there"]],
  namesake: [[2, "V", /has a list of everything (\S+) still wanted to do, and does one thing on it every year/, "had a list of everything $1 still wanted to do, and did one thing on it every year"]],
  traitor: [[0, "V", /The windows of the house where (.+?) lives have been broken several times, and nobody has ever been punished for it/, "The windows of the house where $1 lived were broken several times, and nobody was ever punished for it"], [3, "X", /still has his post/, "kept his post"]],
  fire: [[0, "V", /has burn scars/, "had burn scars"]],
  engaged: [[0, "VT", /are both on their own, and have lived in the same street for more than twenty years\. They never sit at the same table/, "were both on their own, and lived in the same street for more than twenty years. They never sat at the same table"]],
  apprentice: [[0, "VT", /pays for the school and the shoes of (.+?), who is not a relative/, "paid for the school and the shoes of $1, who was not a relative"], [1, "VT", /thinks that/, "thought that"]],
  hostage: [[0, "V", /When (.+?) is tired, one can hear the accent of (.+?) in the way (he|she) speaks/, "When $1 was tired, one could hear the accent of $2 in the way $3 spoke"]],
  idea: [[0, "VT", /and teaches it for a lot of money\. (.+?) leaves the room when somebody talks about it/, "and taught it for a lot of money. $1 left the room when somebody talked about it"]],
  noses: [[0, "VT", /and have been friends ever since/, "and were friends from then on"]],
  oath: [[2, "T", /has not told (\S+) that (he|she) still trains/, "had not told $1 that $2 still trained"]],
  winter: [[0, "V", /there is a very small cup that nobody drinks from\. (.+?) dusts it every week/, "there was a very small cup that nobody drank from. $1 dusted it every week"]],
  witness: [[0, "VT", /Every spring a woman sits opposite the gate for one day and looks at everybody who comes out\. When (.+?) sees her, (he|she) takes the other road/, "Every spring a woman sat opposite the gate for one day and looked at everybody who came out. When $1 saw her, $2 took the other road"], [2, "T", /knows exactly who was there\. She has never told/, "knew exactly who was there. She never told"]],
  sold: [[0, "V", /There is a ring in the window of the pawnshop, and (.+?) stops in front of it every time/, "There was a ring in the window of the pawnshop, and $1 stopped in front of it every time"], [1, "VT", /wants four times as much for it now/, "wanted four times as much for it"]],
};
/* the same for why two people are what they are to each other */
export const WERE = [
  [/^They have gone to the grave of (.+) together every year$/, "They went to the grave of $1 together every year"], [/^They have played the same game of shogi every week for years$/, "They played the same game of shogi every week for years"],
  [/^They eat noodles at the same stall every week$/, "They ate noodles at the same stall every week"], [/^(\S+) looks after the children of (\S+) when (\S+) is at the market$/, "$1 looked after the children of $2 when $3 was at the market"],
  [/^They race each other up the same cliff every year$/, "They raced each other up the same cliff every year"], [/^(\S+) built a wall that takes the light/, "$1 built a wall that took the light"], [/, and each of them says that the other one had it$/, ", and each of them always said that the other one had had it"],
  [/^Their stalls have been next to each other/, "Their stalls were next to each other"], [/^Their families have rented the same fields for years$/, "Their families rented the same fields for years"], [/^Both of them like to fish, and neither of them likes to talk$/, "Both of them liked to fish, and neither of them liked to talk"],
  [/^They have known each other since/, "They had known each other since"], [/^(\S+) pays for (his|her) school$/, "$1 paid for $2 school"], [/^(\S+) has a ring that/, "$1 had a ring that"], [/, and have compared themselves ever since$/, ", and compared themselves from then on"],
  [/^Each of them says that the other one won/, "Each of them said that the other one had won"], [/^Both of them say that theirs is the best soup/, "Both of them said that theirs was the best soup"], [/^(\S+) borrowed money from (\S+) and says that it is not true$/, "$1 borrowed money from $2 and said that it was not true"], [/^(\S+) says that (he|she) would be dead without (\S+)$/, "$1 always said that $2 would be dead without $3"],
];
