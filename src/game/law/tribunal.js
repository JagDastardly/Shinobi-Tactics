/* The tribunal: charges, evidence, sentences */
import { ask } from "../systems/registry.js";
import "./summit.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { freshName, newsItem } from "../data/shinobi.js";
import { namedAge } from "../world/calendar.js";
import { mostAt } from "../core/grown.js";
import { handOverSeat } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { homeName } from "../world/incidents.js";
import { P, cl, givenName, pick, roll, rr } from "../core/helpers.js";
import { isWoman } from "../data/looks.js";
import { firstName } from "../core/text.js";


/* ============================ THE TRIBUNAL ============================
   A village runs on law nobody puts in the recruitment posters. Desertion.
   Theft out of the armory. A jonin who sold a mission roster over a border.
   An ANBU who went past the writ in a room with no window. Somebody has to sit
   and decide, and what they decide stays on a person for the rest of their life.

   You can be that somebody. Three seats, each one trying people further up the
   roll than the last. The docket fills from the actual register of your village
   — the same people who appear on the Village Roll, plus the named, plus, at
   the top seat, officers and a Kage. Every sentence lands somewhere real: the
   prison register, an obituary, the Bingo Book, or a missing-nin walking out
   of the gate who remembers exactly who put them there. */

export const BENCH_SEATS = [
  { id: "magistrate", n: "Village Magistrate", court: "the lower court",
    d: "The small court behind the mission desk. It is about theft, fights and Genin who left their post.",
    rank: 3, standing: 38, heard: 0,
    tries: ["Civilian", "Academy Student", "Genin", "Chunin"] },
  { id: "tribunal", n: "Presiding Judge of the Tribunal", court: "the tribunal",
    d: "The main court. It judges officers, special Jonin, Jonin, and whatever ANBU hands over.",
    rank: 4, standing: 58, heard: 6,
    tries: ["Civilian", "Academy Student", "Genin", "Chunin", "Special Jonin", "Jonin", "ANBU"] },
  { id: "high", n: "Chief Justice of the High Bench", court: "the high bench",
    d: "The highest court of the village has three judges, and you would lead them. Nobody can change what you have decided.",
    rank: 4, standing: 74, heard: 18,
    tries: ["Civilian", "Academy Student", "Genin", "Chunin", "Special Jonin", "Jonin", "ANBU", "Jonin Commander", "Kage"] },
];

export const benchSeat = (c) => (c && c.bench && c.bench.seat ? BENCH_SEATS.find((x) => x.id === c.bench.seat) : null);


/* sev is roughly how much of a life the charge is worth taking, 0-9 */
export const CHARGES = [
  { id: "desert", n: "Leaving a post", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "left their post, and only came back when the fighting was over",
    pros: ["The list of the guards shows that they came, but not that they left.", "Two other guards say that they were gone in the middle of the watch.", "They were found nine days later, four countries away, in the clothes of a civilian."],
    def: ["The officer who had told them to stay was already dead.", "They carried a wounded Chunin away from the gate.", "They had been on watch for forty hours, and nobody had come to relieve them."],
    guilty: "“I didn't want to die for a hill that isn't even on the map.”",
    clean: "“I went where the fighting was. Nobody wrote it down, because everybody there is dead.”" },
  { id: "armory", n: "Theft from the village armory", sev: 2, ranks: ["Academy Student", "Genin", "Chunin", "Special Jonin"],
    line: "stole equipment from the armory and sold it",
    pros: ["Equipment is missing, and they were the last who signed for it.", "Two of the stolen blades were for sale at a market in the next country.", "They paid back a large debt of their family in one afternoon."],
    def: ["Things have been missing for six years, and three other people have keys.", "They were the one who reported that something was missing.", "The village had sold those two blades itself."],
    guilty: "“The village doesn't pay me enough to feed my family.”",
    clean: "“I'm the one who reported it. That's why I'm here.”" },
  { id: "roster", n: "Selling mission plans to another village", sev: 7, ranks: ["Chunin", "Special Jonin", "Jonin", "Jonin Commander"],
    line: "sold the plans of a mission to another village",
    pros: ["The squad was ambushed at a place that only four people knew about.", "They got foreign money in the same week.", "A messenger was caught with a list in their handwriting."],
    def: ["Every Chunin could have read where the squad would go.", "They inherited the money from their father.", "Whoever compared the handwriting wants to have their post."],
    guilty: "“I know that four squads were ambushed. I also know what my sister's treatment costs.”",
    clean: "“Somebody sold those plans, but it wasn't me. I want to be there when you find out who it was.”" },
  { id: "comrade", n: "Killing a comrade", sev: 8, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "killed somebody from their own squad, and said that it had been the enemy",
    pros: ["The wound comes from a blade of their own squad, and from behind.", "The two of them had been in a fight twice that month.", "They came back with the body, and could not explain what had happened."],
    def: ["The squad was fighting in thick mist, and nobody could see anything.", "Three villages use blades like that one.", "They carried the body for eleven miles to bring it home."],
    guilty: "“They wanted to report me. I'd have ended up here anyway.”",
    clean: "“I've carried dead friends home before. Nobody ever called it murder.”" },
  { id: "forbidden", n: "Using a forbidden technique on a civilian", sev: 7, ranks: ["Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "used a forbidden technique on a civilian",
    pros: ["The doctors say that only a forbidden technique can do that to a body.", "Four people in the street saw the same hand seals.", "The forbidden scroll had been opened, and was badly sealed again."],
    def: ["There is no scroll in the village with a technique like that.", "They stopped whoever did it, and the witnesses mix the two up.", "The doctors are not certain anymore."],
    guilty: "“They'd seen my face. I couldn't let them walk home.”",
    clean: "“I stopped it. Ask the four people in the street what I looked like.”" },
  { id: "writ", n: "Going too far in an interrogation", sev: 6, ranks: ["ANBU", "Jonin", "Special Jonin"],
    line: "went on interrogating a prisoner for days, although only one day was allowed",
    pros: ["The prisoner died on the third day, and only one day had been allowed.", "Some pages are missing from the book of that room.", "Another interrogator had asked to leave, and had written down why."],
    def: ["An officer had allowed more days, but is dead now.", "The prisoner was already dying when they got there.", "The department always burns its old books."],
    guilty: "“It worked. You're all alive because it worked. Write that down too.”",
    clean: "“I asked for more time. Two people heard it, and one of them is dead.”" },
  { id: "coward", n: "Refusing an order in a battle", sev: 4, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "refused an order in a battle, and four people died",
    pros: ["The squad attacked without them, and four of them did not come back.", "The officer gave the order three times.", "They were found in a ditch two hours later, without a scratch."],
    def: ["Six people were supposed to attack a fort without any cover.", "They were in that ditch because they had pulled two wounded shinobi into it.", "The same officer had given such an order before, and people had died then as well."],
    guilty: "“I wasn't going to run into that. I still wouldn't.”",
    clean: "“I was carrying somebody. They're outside, you can ask them.”" },
  { id: "smuggle", n: "Smuggling across a closed border", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "smuggled goods across a closed border",
    /* a genin with medicine in a pack is a customs matter. somebody who holds a
       specialist's clearance and knows where the Kage's own seals are thin is
       running a route, and a route is a military asset in somebody else's hands. */
    escalate: { ranks: ["Special Jonin", "Jonin", "Jonin Commander"], sev: 8,
      n: "Espionage: a secret way across the border",
      line: "had a secret way across a closed border, and did not tell the village about it",
      note: "This is more serious than smuggling. There are tunnels, guards who are paid, and people who help. An enemy could use the same way, so the Kage's office calls it espionage." },
    pros: ["They crossed the border three times in a month, and always said that it was training.", "The guards in the next country know their face, and have a nickname for them.", "They have more money than they could have earned."],
    def: ["The Kage's office itself had ordered them to cross the border.", "The nickname belongs to somebody else, who is much taller.", "They inherited the money, and there are papers about it."],
    guilty: "“It was medicine. The Kage's office had closed the border to people who needed it.”",
    clean: "“I've crossed that border on orders eleven times. Somebody has counted three of them.”" },
  { id: "human", n: "Experiments on living people", sev: 9, ranks: ["Special Jonin", "Jonin", "ANBU", "Jonin Commander"],
    line: "kept people in a basement to experiment on them",
    pros: ["Eleven people are missing, and the same person had asked for all of their files.", "People who had disappeared were found in the rooms under the building.", "In their notes, people only have numbers."],
    def: ["The building was not theirs, and anybody could have used the stamp.", "It had begun four years before they came to that post.", "The notes are a translation of captured papers."],
    guilty: "“In ten years you'll use everything I found out, and you won't say who it came from.”",
    clean: "“I found that room, and I reported it. Now I'm the one who's accused.”" },
  { id: "strike", n: "Striking a superior officer", sev: 2, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "knocked down an officer in front of the whole squad",
    pros: ["Six people saw it, and the officer's jaw is broken.", "They have done the same thing twice before.", "They did not stop when the officer was on the ground."],
    def: ["The officer had just sent three Genin into a corridor full of explosive tags, and knew it.", "The officer hit first, and twenty people saw it.", "They stopped as soon as somebody pulled them away."],
    guilty: "“I'd do it again, and you know why. You've read the same report as I have.”",
    clean: "“They came at me, and I put my hands up. That's all I did.”" },
  { id: "bounty", n: "Taking a bounty on their own village", sev: 8, ranks: ["Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "took money from another country for killing somebody from their own village",
    pros: ["A bounty station in another country has a receipt with their mark on it.", "They were the last who saw the dead shinobi.", "The amount is the same as in a foreign book that the Kage's office has read."],
    def: ["Four hunter-nin use the same mark.", "They brought the body home to the family, although the bounty had already been paid.", "The money was for guarding a merchant."],
    guilty: "“He'd have betrayed us anyway. I only got paid for it.”",
    clean: "“I carried him home. Ask his family who brought him.”" },
  { id: "fund", n: "Stealing from the mission fund", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin", "Jonin Commander"],
    line: "took money out of the fund that pays the squads",
    pros: ["Money has been disappearing from the fund for nine months.", "Three missions were paid for, and nobody remembers them.", "They rebuilt their house in one year, and it cost more than they earn."],
    def: ["Four people had looked after the fund before them, and the books were already wrong.", "The three missions were secret, so they are not in the books.", "The family of their spouse paid for the house, and can prove it."],
    guilty: "“That money was for a garden at the tower. I gave it to people who need it.”",
    clean: "“I'm the one who asked you to check the books. Look at the four people before me.”" },
  { id: "coup", n: "Plotting to take over the village", sev: 9, ranks: ["Jonin", "ANBU", "Jonin Commander", "Kage"],
    line: "planned with others to take over the village",
    pros: ["Eleven people have signed a document, and their name is the first one.", "Two ANBU squads were moved without an order from the Kage's office.", "They were not where they say that they were that night."],
    def: ["The document only asks the council for a vote, and that is legal.", "The last Kage had ordered these squads to move.", "They were with the clerk of this court that night."],
    guilty: "“Somebody was going to do it. I'd have given the village back.”",
    clean: "“I signed a petition. That isn't treason.”" },
  { id: "massacre", n: "Killing a family of a clan", sev: 9, ranks: ["Jonin", "ANBU", "Chunin", "Special Jonin"],
    line: "killed a whole family of a clan in one night",
    pros: ["All of the dead are from one house, and one person killed them.", "Somebody saw them leave through the gate of the clan before dawn.", "They have not said once that they did not do it."],
    def: ["The clan had been fighting with two others for ten years.", "Whoever was seen at the gate was wearing a mask of the clan.", "They have not said anything at all."],
    guilty: "“I had an order. Whoever gave it isn't in this room.”",
    clean: "“Ask the Kage's office what I was doing that night. I'm not allowed to tell you.”" },
];


/* ---- the rest of the ordinary docket ----
   A court is mostly small ruin: paperwork, money, a punch thrown in a corridor.
   These are the cases that fill the years between the ones people remember. */
export const CHARGES_MORE = [
  { id: "report", n: "Falsifying a mission report", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "wrote a false report about a mission",
    pros: ["The report says that two people were at a bridge who were in the hospital that week.", "The times in the report are impossible.", "Another squad had written something else, and was told to take it back."],
    def: ["They had to write it in one night, from what three others told them.", "The times are right if one takes the old road.", "The other squad took its report back by itself."],
    guilty: "“I left something out, so that a Genin wouldn't end up here.”",
    clean: "“I wrote down what people told me who'd just seen their squad leader die. Some of it was wrong, but I didn't lie.”" },
  { id: "civassault", n: "Assault on a civilian", sev: 2, ranks: ["Academy Student", "Genin", "Chunin", "Special Jonin"],
    line: "injured a civilian so badly that he is in the hospital, and it was not on a mission",
    pros: ["The doctors say that only somebody with training could have done it.", "Fifty people at the market saw it, but nobody wants to say so.", "They have been quarreling with this family for years."],
    def: ["The civilian attacked them with a knife, and the knife is here.", "The doctors say that it could also have been a fall on the stairs.", "The family has complained about four different shinobi."],
    guilty: "“He spat at me. I don't have to take that from somebody I protect.”",
    clean: "“He had a knife. It's on the table in front of you.”" },
  { id: "debt", n: "Owing money to people in another country", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "owes so much money in another country that somebody there could use it against the village",
    pros: ["The same people have already bought two officers in other villages.", "They owe four years of pay, and it becomes more every month.", "They were seen with these people one week before somebody betrayed a mission."],
    def: ["It was their brother's debt. He is dead, and they took it over for the family.", "They told the Kage's office about the debt themselves.", "They had nothing to do with the mission that was betrayed."],
    guilty: "“I haven't told them anything yet. I know how that sounds.”",
    clean: "“I told the Kage's office about it myself. It's in the file.”" },
  { id: "memorial", n: "Damaging the memorial stone", sev: 3, ranks: ["Academy Student", "Genin", "Chunin"],
    line: "removed three names from the memorial stone",
    pros: ["Three names are gone, and one of them is the officer who led their father when he died.", "A chisel was found in their room, with dust from the stone on it.", "They have been asked four times, and have never said that they are sorry."],
    def: ["Nobody could read those names anymore, and they were going to be carved again.", "Half of the village has a chisel like that.", "They say that they do not know anything about it."],
    guilty: "“Those three betrayed their squad. Their names don't belong next to the people they betrayed.”",
    clean: "“My father's name is on that stone. I'd never touch it.”" },
  { id: "abandon", n: "Leaving a Genin squad behind", sev: 6, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "left three Genin behind in a fight, and came back alone",
    pros: ["The three Genin are dead, and they came back without a scratch.", "They ran in the other direction, away from the Genin.", "They reported the three as dead before anybody had looked for them."],
    def: ["They went back for them twice, and the second time somebody had to carry them out.", "They wanted to draw the enemy away from the Genin.", "Somebody at the mission desk wrote that report, and has admitted it."],
    guilty: "“I could run, or die with them. So I ran.”",
    clean: "“I went back for them. Look at my back, and then say again that I ran away.”" },
  { id: "looting", n: "Stealing from the dead", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin"],
    line: "took things from the dead after a battle, and kept them",
    pros: ["Four name tags of dead shinobi were in their bag, and two of them were from this village.", "A family wants a ring back, which they have sold.", "They left the battlefield two hours after everybody else."],
    def: ["Somebody has to bring the name tags home, and nobody else did it.", "The dead man had given them the ring himself.", "They were the last because they were carrying somebody."],
    guilty: "“The dead don't need it. I have a family.”",
    clean: "“I brought four name tags home, so that four families would know. And now I'm here for it.”" },
  { id: "summon", n: "Summoning inside the village without permission", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "summoned something large inside the village without permission",
    pros: ["Two streets were destroyed, and the seal is theirs.", "They have done it twice before, and were warned both times.", "There was no danger in the village that afternoon."],
    def: ["There was an enemy, who was gone before anybody else came.", "Four people in their clan can use that seal.", "The houses were empty, and were going to be torn down."],
    guilty: "“There was something in the village. I can't prove it, but I'd do it again.”",
    clean: "“I wasn't even in the country that afternoon.”" },
  { id: "hospital", n: "Selling medicine from the hospital", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "sold medicine from the hospital",
    pros: ["Medicine has been missing every month since they got the key.", "The squads had too little of it in the same months.", "A foreign trader has their name in his book."],
    def: ["Medicine has been missing since long before they got the key, and four people have one.", "That trader sells to the hospital, and does not buy from it.", "They reported twice that medicine was missing."],
    guilty: "“It was going to be thrown away, and the clinics at the border had nothing.”",
    clean: "“I reported it. Twice. It's on the second page of the file.”" },
  { id: "impersonate", n: "Impersonating an officer", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin"],
    line: "gave orders as if they were an officer, and people obeyed",
    pros: ["Four shinobi went where they were sent, although nobody had the right to send them.", "They were wearing the vest of an officer.", "They have done it before, at another gate and under another name."],
    def: ["All of the officers at that gate were dead, and somebody had to give an order.", "A dying Jonin gave them the vest, and told them to use it.", "The other time was an exercise."],
    guilty: "“It worked, and four people are alive. I understand that you have to punish me.”",
    clean: "“There was nobody left to give orders. I did what the rules say.”" },
  { id: "quarantine", n: "Breaking quarantine", sev: 5, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "came back into the village during a plague, and told nobody",
    pros: ["They climbed over the wall at night, while the village was closed because of the plague.", "Forty people near their house were sick two weeks later.", "They never went to the hospital."],
    def: ["They were carrying a sick child to the hospital, and the gate was closed.", "The illness came from a well, not from a person.", "They went to the hospital the same night, but the page for that night is missing."],
    guilty: "“My mother was in there. I couldn't just stand at the gate.”",
    clean: "“I carried a child to the hospital. If that's a crime, then I'm guilty.”" },
];


/* ---- and the ones a village gets once in a generation ----
   These do not come up on an ordinary docket. They are rare on purpose, they
   only reach the tribunal and the high bench, and the village does not go back
   to normal afterward whichever way you decide them. */
export const CHARGES_EXTREME = [
  { id: "sealbreak", n: "Breaking the seal of a tailed beast", sev: 9, rare: true, ranks: ["Special Jonin", "Jonin", "ANBU", "Jonin Commander"],
    line: "broke the seal of a jinchuriki in the middle of the village",
    pros: ["Nine hundred people died that night, and somebody had cut the seal from the outside.", "Only four people can do that, and three of them were in another country.", "They were in that house, and nobody had sent them there."],
    def: ["The seal had been getting weaker for ten years, and the Kage's office knew it.", "Two other villages teach the same technique.", "They tried to hold the seal, and have burns from it."],
    guilty: "“This village wouldn't survive the next war anyway. I wanted to see how strong it really is.”",
    clean: "“I held that seal until I couldn't feel my hands anymore. Look at them.”" },
  { id: "selljin", n: "Selling a jinchuriki to another country", sev: 9, rare: true, ranks: ["Jonin", "ANBU", "Jonin Commander"],
    line: "handed over the jinchuriki of the village to another country for money",
    pros: ["Only six people had a key to that room, and they are one of them.", "A lot of money came from a neutral country nine days later.", "They had asked the council twice to change the guards."],
    def: ["The locks were changed twice that year, and nobody knows who has a key.", "The money belongs to the business of their spouse's family.", "There were too few guards, and the report about it says so as well."],
    guilty: "“You lock up a child and call it a weapon. I sold the weapon.”",
    clean: "“I've guarded that child for eleven years. Ask anybody.”" },
  { id: "graves", n: "The graves under the training ground", sev: 9, rare: true, ranks: ["Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "killed nineteen people in eleven years, and buried them under a training ground",
    pros: ["There are nineteen bodies from eleven years. All of them were on the list of missing people, and nobody had looked at it.", "They have trained there alone, every eight days, for years.", "All nineteen of them were killed in the same way."],
    def: ["The whole village uses that field, and some of the graves are older than they are.", "Their sensei had told them to train there, and four other students did it as well.", "Whoever examined the bodies has been dismissed for other mistakes."],
    guilty: "“There are twenty-three, not nineteen. The other four aren't under that field.”",
    clean: "“I've trained on that field since I was twelve. That's all you have against me.”" },
  { id: "well", n: "Poisoning the village water", sev: 9, rare: true, ranks: ["Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "poisoned the water in four districts, and many people died before anybody understood why",
    pros: ["The poison comes from the hospital, and they had signed for it.", "They had moved their own family out of those districts three weeks before.", "They were the first who said that it was the water."],
    def: ["The hospital uses it for medicine, and gives it out forty times a year.", "Their family had to move, because the house was not safe anymore.", "They only found out before everybody else, and said so."],
    guilty: "“I wanted to know how long the Kage's office needs to notice that poor people are dying. Eleven days.”",
    clean: "“I found out what it was, and I told you. And now you accuse me of it.”" },
  { id: "bloodline", n: "Stealing bloodlines from patients", sev: 9, rare: true, ranks: ["Special Jonin", "Jonin", "ANBU", "Jonin Commander"],
    line: "took eyes and blood from patients in the hospital, to sell their bloodlines",
    pros: ["Fourteen patients woke up after an operation, and something had been taken from them.", "The same person signed for all of the patients.", "There is a list of buyers, and all of them are from other countries."],
    def: ["The patients were dying, and the operations had been allowed.", "Somebody who has left the country signed the papers.", "The list of buyers was found in another office."],
    guilty: "“Every village does this. This one just doesn't want to know about it.”",
    clean: "“I operated on the people they sent me. Find out who signed the papers.”" },
  { id: "children", n: "Selling children from the Academy", sev: 9, rare: true, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "took orphans out of the Academy, and sold them to another country",
    pros: ["Six children without a family have disappeared from the Academy in four years.", "Each time they crossed the same border within a day.", "One of the six has been found, and has said what happened."],
    def: ["The Kage's office had sent the six to another village itself, and does not want to say so.", "It is the only road there, and they have used it two hundred times.", "The child describes somebody who is much taller."],
    guilty: "“They were orphans. Nobody was going to ask about them.”",
    clean: "“The Kage's office sent those children away. It has the papers, and won't show them to you.”" },
  { id: "edo", n: "Bringing back the dead of the village", sev: 9, rare: true, ranks: ["Special Jonin", "Jonin", "ANBU", "Jonin Commander"],
    line: "brought dead shinobi of the village back to fight, and others had to die for it",
    pros: ["Four graves are empty, and people have seen the four dead walk.", "They had signed four prisoners out of the cells, who are dead now.", "They had borrowed the forbidden scroll."],
    def: ["An enemy opened the graves in the war.", "The department had ordered it, and they only signed.", "They have signed for that scroll room forty times, because it is their work."],
    guilty: "“You buried our strongest people, and then told the rest of us to win the war without them.”",
    clean: "“It was the enemy. You all saw it.”" },
  { id: "gates", n: "Letting an enemy army into the village", sev: 9, rare: true, ranks: ["Jonin", "ANBU", "Jonin Commander", "Kage"],
    line: "opened the gate for an enemy army",
    pros: ["The seals in the north were gone before the attack, and they had the keys.", "The enemy knew exactly where the walls were weak.", "They were not at their post, and will not say where they were."],
    def: ["The seals had failed twice that year already.", "There are four copies of the plans, and one of them is in another country.", "Somebody had ordered them away from their post, but nobody can find the order."],
    guilty: "“Somebody was going to take this village. I chose the one who'd leave it standing.”",
    clean: "“I had an order to leave the wall. Somebody in this room knows where it is.”" },
];


/* ---- how a village kills its own, by rank ----
   The sentence is one word. Carrying it out is a different procedure for every
   rank, and the difference is almost entirely about what the body knows. An
   ANBU carries village layout, passwords, leader schedules and the names of
   people it was quieter to kill than to arrest; a genin carries a headband.
   So one of them vanishes off a roster and is ash before the hour is out, and
   the other goes home to their parents. */
export const EXECUTIONS = {
  "ANBU": {
    style: "It is secret", secret: true, burn: true,
    where: "in a room under the village that is not on any map",
    by: "masked people from their own department",
    log: ["Nobody in the village was told about it.", "Everybody in that room wore a mask, and so did you.", "Hunter-nin burned the body, so that nobody could learn anything from it."],
    after: "Their name is not on the list of the ANBU anymore.",
  },
  "Jonin": {
    style: "It is well guarded", secret: false, burn: true, witnesses: true, suppress: true,
    where: "in a building of the army, in front of the heads of the clans",
    by: "the executioner of the village, behind a barrier",
    log: ["Their chakra had been sealed, and a barrier team was standing by.", "The heads of the clans and all of the commanders had to watch.", "Hunter-nin burned the body, so that nobody could learn anything from it."],
    after: "It was not public, but the whole village knew about it by the evening.",
  },
  "Special Jonin": {
    style: "It is well guarded", secret: false, burn: true, suppress: true,
    where: "in a building of the army",
    by: "the executioner of the village, behind a barrier",
    log: ["Their chakra had been sealed, and a barrier team was standing by.", "Hunter-nin burned the body, so that nobody could learn anything from it."],
    after: "The Kage's office only said that the sentence had been carried out.",
  },
  "Chunin": {
    style: "It is not public", secret: false, burn: false, strip: true, family: true,
    where: "in the prison, in front of a few officers",
    by: "the executioner of the prison",
    log: ["They had to give back their vest and their headband first.", "A sensor checked the body for seals, and then the family got it back."],
    after: "There will be a funeral, and nobody from the Kage's office will be there.",
  },
  "Genin": {
    style: "It is not public", secret: true, burn: false, family: true, shame: true,
    where: "in the prison",
    by: "the leader of their own squad",
    log: ["The leader of their squad had asked to do it, so that it would not be a stranger.", "The village was not told about it, and the family got the body back."],
    after: "The Kage's office wants to know how it could come to this.",
  },
};

export const executionOf = (rank) => EXECUTIONS[rank] || EXECUTIONS["Jonin"];

/* no village puts a child to death or into the prisons from which nobody comes back */
export const GROWN = 16;
export const tooYoung = (cs, sen) => !!(cs && sen && (cs.age || 99) < GROWN && (sen.death || sen.vanish || sen.hard || sen.vault || sen.penal || sen.combat || (sen.years || 0) > 10));


/* ---- the mind-delve ----
   The Yamanaka go in and come out with the truth and with everybody else's
   names. It is not a hearing, it is the opposite of one, and using it on
   somebody who turns out to be clean is a thing you did to a person. */
export function mindDelve(c, L, cs) {
  const ch = ALL_CHARGES.find((x) => x.id === cs.charge);
  cs.delved = true;
  cs.revealed = true;
  cs.evidence = cl(cs.truth ? rr(88, 99) : rr(1, 8));
  if (cs.truth) {
    /* the network: a closed border is useless if one person still knows a way through */
    const n = rr(1, 3);
    cs.network = [];
    for (let i = 0; i < n; i++) cs.network.push(freshName(c, null));
    P(L, "The Yamanaka searched the memory of " + cs.name + " for four days. The charge is true: " + (ch ? ch.n.toLowerCase() : "all of it") + ". They also found " + (cs.network.length === 1 ? "one other name" : cs.network.length + " other names") + ": " + joinList(cs.network) + ".", "e");
    P(L, "The village knows now which tunnels were used and which guards had been paid, and the border is safe again.", "g");
    return cs.network;
  }
  P(L, "The Yamanaka searched the memory of " + cs.name + ", and found nothing. The charge is not true.", "b");
  P(L, cs.name + " had done nothing, and will suffer from those four days for life. The file does not say why.", "b");
  return [];
}


/* ---- the third drawer of the ordinary docket ----
   Twenty-four charges was enough that a long career on the bench started to
   hear the same five cases in rotation. These are the rest of what a village
   actually puts in front of a court. */
export const CHARGES_MORE2 = [
  { id: "exams", n: "Buying the answers to the Chunin Exams", sev: 2, ranks: ["Genin", "Chunin"],
    line: "bought the answers to the written test of the Chunin Exams",
    pros: ["Their answers are the same as those of the proctors, even with the same mistake.", "A proctor was dismissed for selling the answers, and has given their name.", "They needed eleven minutes, and cannot explain the fourth answer today."],
    def: ["The test is there to find out who can get the answers without being caught, and the proctors know it.", "The same proctor has accused six others, and lied about some of them.", "The fourth question was about a technique that they have never seen."],
    guilty: "“The test is about getting the answers. I got them.”",
    clean: "“I failed that test the year before, and then I studied for a year. That's all.”" },
  { id: "answers", n: "Selling Academy exam answers", sev: 3, ranks: ["Chunin", "Special Jonin"],
    line: "sold the answers of the graduation exam to rich parents",
    pros: ["Nine of this year's Genin cannot make the clone they got good grades for.", "A copy of the answers was found in the house of one family.", "They got money nine times in the week before the exam."],
    def: ["Four teachers and a cleaner can open that drawer.", "The nine have been tested again, and six of them passed.", "They give private lessons, and that is legal."],
    guilty: "“The children of rich parents pass anyway. I only made some money from it.”",
    clean: "“I've given private lessons for eight years. Half of the Jonin here learned the clone from me.”" },
  { id: "drunk", n: "Drunk on watch", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "was drunk on the wall, and saw nobody come over it",
    pros: ["They were found asleep with a bottle, and enemies had climbed over the wall there.", "Two people saw them in a bar, forty minutes before the end of their watch.", "The doctors say that they had been drinking."],
    def: ["The enemies came over another part of the wall.", "The guards always meet in that bar when the next ones take over.", "The doctors mixed up two people."],
    guilty: "“I'd been on that wall for eleven nights in a row. I couldn't stand it anymore.”",
    clean: "“I was tired, not drunk. Look up who was guarding the north side.”" },
  { id: "duel", n: "A forbidden duel", sev: 4, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "fought a duel with another shinobi, who was badly hurt",
    pros: ["The doctors say that the other one was hurt on purpose.", "The two had agreed to it in a letter, and the letter is here.", "Four people watched, and had been told not to help."],
    def: ["The other one had written that letter.", "It was training, and somebody gets hurt in training every week.", "The other one is awake, and does not want to accuse them."],
    guilty: "“He knew what he was saying about my brother, and what I'd do.”",
    clean: "“We train together every week. He slipped, and I carried him to the hospital.”" },
  { id: "clansecret", n: "Giving away a secret technique of a clan", sev: 5, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "taught a secret technique of their clan to somebody else",
    pros: ["Somebody from another clan used the technique in the exams.", "The other clan had paid them.", "The elders of their own clan accuse them."],
    def: ["The technique is in a book that the Kage's office published in the war.", "The other one's mother comes from the clan, and may teach her own child.", "They had voted against the elders in the council."],
    guilty: "“It can save lives, and they kept it locked away for three hundred years.”",
    clean: "“It's in a book in the library. On the third shelf.”" },
  { id: "heir", n: "Abducting a clan heir", sev: 7, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "took the heir of a clan out of the village at night",
    pros: ["They were found at the border with the heir, who had been drugged.", "The guard of the clan had been drugged with something they had signed for.", "They had been in that country three times that year, without a mission."],
    def: ["The heir is sixteen, and says that she wanted to go.", "Half of their squad had been given the same medicine for a mission.", "Those were secret missions, and the Kage's office will not talk about them."],
    guilty: "“I'd have had enough money to pay my mother's debts. Nobody was going to hurt her.”",
    clean: "“She asked me to take her away, and I was trying to talk her out of it.”" },
  { id: "forgery", n: "Forging the Kage's seal", sev: 6, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "used the seal of the Kage for an order that the Kage had never given",
    pros: ["A squad got an order that the Kage's office knows nothing about.", "The seal on it has a small flaw, and the real one does not.", "A seal carver says that they have bought something from him."],
    def: ["Six clerks use the real seal, and one of them has disappeared.", "The flaw is only in the wax.", "The carver says the same about four other people."],
    guilty: "“It was the right order. I didn't have time to wait for the Kage.”",
    clean: "“I've never been in the room where that seal is kept.”" },
  { id: "contract", n: "Stealing a summoning contract", sev: 5, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "stole a summoning scroll and signed it",
    pros: ["The scroll belonged to a dead Jonin, and now their name is on it.", "The animals come when they call, but do not want to.", "The family of the dead Jonin accuses them."],
    def: ["The dead Jonin had left it to them in a letter.", "The animals have accepted them, and nobody can force them to do that.", "The family wanted to sell the scroll."],
    guilty: "“He was dead, and the scroll would've been locked away. Somebody should use it.”",
    clean: "“He was my sensei, and he gave it to me. Read his letter.”" },
  { id: "arson", n: "Setting fire to the village", sev: 4, ranks: ["Academy Student", "Genin", "Chunin"],
    line: "set a part of the village on fire",
    pros: ["The fire began in three places at the same time.", "They were seen running away, and their hands were burned.", "They hate the man who owns all of those houses."],
    def: ["All three houses had oil in the cellar, and the village knew about it.", "They had run into a burning house to save a family.", "Half of the people who live there hate that man."],
    guilty: "“Eleven people froze to death in those houses last winter. Nobody died in my fire.”",
    clean: "“I ran into the fire. I didn't start it. Ask the family I brought out.”" },
  { id: "custody", n: "Killing a prisoner before the trial", sev: 6, ranks: ["Chunin", "Jonin", "ANBU"],
    line: "killed a prisoner before the trial",
    pros: ["The prisoner was going to accuse a clan the next morning.", "They were the only guard there that night.", "The report says that the prisoner fell down the stairs, and there are no stairs."],
    def: ["The prisoner attacked them with a blade, and the blade is here.", "Two other guards had a key that night.", "They reported the death themselves, at once."],
    guilty: "“That man had killed six children, and you'd have let him go for what he knew.”",
    clean: "“I'd searched him twice, and he still had a blade. Somebody gave it to him.”" },
  { id: "fightring", n: "Making Genin fight for money", sev: 4, ranks: ["Chunin", "Special Jonin"],
    line: "let Genin fight each other in a basement, and took bets on it",
    pros: ["A Genin is in the hospital after one of these fights.", "The list of the bets is in their handwriting.", "Nine Genin say that they organized it."],
    def: ["The Genin arranged the fights themselves, and the accused only watched.", "The list belongs to somebody else, who has fled.", "Somebody had told the nine that they would be thrown out if they did not give a name."],
    guilty: "“They were going to fight anyway. At least I was there to stop it in time.”",
    clean: "“I went there to stop it. Ask who came down those stairs and ended it.”" },
  { id: "throw", n: "Failing a mission for money", sev: 5, ranks: ["Genin", "Chunin", "Jonin"],
    line: "let a mission fail, because somebody had paid them for it",
    pros: ["The squad was ambushed at the only place where nobody could see it.", "They got money from a foreign trader in the same year.", "The client is dead, and his family is here."],
    def: ["The mission desk had chosen that road.", "The money comes from something that they inherited.", "They were wounded twice while they were trying to save the client."],
    guilty: "“He sold weapons to both sides. The war is shorter without him.”",
    clean: "“I've still got the scars from that road. Look at them.”" },
  { id: "hoard", n: "Keeping back food during a famine", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "kept food back while people were starving, and sold it",
    pros: ["There was grain for months in their storehouse while people were starving.", "Three families starved in the same street.", "Exactly that amount was missing from the stores of the village."],
    def: ["They had a written order to keep the grain for the army.", "They opened the storehouse on the first day they were allowed to.", "Grain was missing in four districts, not only there."],
    guilty: "“The army had to eat first. That was the order.”",
    clean: "“I was ordered to keep it, and I opened the doors as soon as I was allowed to.”" },
  { id: "harbor", n: "Hiding a missing-nin", sev: 5, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "hid a missing-nin in their house for a month",
    pros: ["Hunter-nin found the missing-nin in their cellar.", "They had lied to two patrols about who was staying with them.", "The missing-nin says that he came back because of them."],
    def: ["The missing-nin is their brother, and was dying.", "They wanted to hand him over as soon as he could walk, and had written a letter about it.", "The missing-nin has given the name of everybody he has ever met."],
    guilty: "“He's my brother. I'd do it again.”",
    clean: "“I wrote to the Kage's office about him. The letter's in my desk, because nobody came for it.”" },
  { id: "dignitary", n: "Killing a foreign minister without an order", sev: 7, ranks: ["Jonin", "ANBU"],
    line: "killed a minister of another country, and nobody had ordered it",
    pros: ["The minister was killed with a technique that is taught here.", "They were out of the village that week, and not on a mission.", "The other country has given their name."],
    def: ["Three villages teach that technique.", "They were visiting their family, and had asked for permission.", "They were only the last foreign shinobi the minister had met."],
    guilty: "“He was going to start a war. You're alive because I did what you didn't want to sign.”",
    clean: "“I was at my mother's. She'll tell you, and so will the three others who were there.”" },
  { id: "genjutsu", n: "Using genjutsu to steal from civilians", sev: 4, ranks: ["Chunin", "Special Jonin"],
    line: "used genjutsu to make civilians sign away their houses",
    pros: ["They got four houses in one year, and the owners do not remember signing anything.", "A sensor found traces of a genjutsu on one of the owners.", "They cannot say where their money comes from."],
    def: ["They paid a fair price for all four houses.", "The traces come from a treatment in the hospital.", "The families of the owners want the houses back, and would say anything."],
    guilty: "“They would've sold anyway. I just saved us the arguing.”",
    clean: "“I paid for every one of them, and I've got the receipts.”" },
  { id: "vote", n: "Buying votes in the council", sev: 6, ranks: ["Jonin", "Jonin Commander"],
    line: "bought or threatened elders before a vote in the council",
    pros: ["Three elders changed their minds in one night, and one of them has resigned.", "Somebody voted for an elder who was in the hospital.", "Two elders say that somebody visited them the night before."],
    def: ["Elders often change their minds at the last moment.", "An elder who is ill may send somebody else to vote.", "They are old friends, and visit each other often."],
    guilty: "“Half of the council was bought before I was born. I just paid more, once.”",
    clean: "“I talked to them. That's what you do before a vote.”" },
  { id: "crypt", n: "Robbing the tomb of a clan", sev: 6, ranks: ["Chunin", "Special Jonin", "ANBU"],
    line: "broke into the tomb of a clan and stole something",
    pros: ["Only three departments have a tool that can open that tomb.", "Eyes are missing from two of the dead, and somebody has sold them.", "They were seen near the tomb that night."],
    def: ["The tool was in its safe that night.", "The eyes were taken before they were born.", "They walk past the tomb every night, because they live there."],
    guilty: "“The dead don't need them anymore, and other people pay a lot for them.”",
    clean: "“I live on that road. I've walked past that tomb every night for twelve years.”" },
  { id: "blackmail", n: "Blackmailing a council elder", sev: 5, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "knew something about an elder, and made the elder pay for it every month",
    pros: ["The elder has brought a list of every payment.", "The payments stopped when they were arrested.", "They admit that they know the secret."],
    def: ["The elder owed them money, and there is a paper about it.", "The payments stopped because the debt had been paid.", "They knew the secret, but say that they never used it."],
    guilty: "“I know what he did to my squad. He paid me not to tell you, and now I'm telling you.”",
    clean: "“He owed me money, and he paid it back. He signed for it himself.”" },
  { id: "map", n: "A mistake that cost a squad its life", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "sent a squad on a road that they had not checked, and the squad died",
    pros: ["They used a map that was ten years old, although the new one was on their desk.", "Four people died at a ford that had been washed away two years before.", "The leader of the squad had warned them in a letter."],
    def: ["Nobody had allowed them to use the new map yet.", "They had been told that the ford had been repaired.", "The letter only came one day after the squad had left."],
    guilty: "“I had forty missions that week, and I didn't check that one. That's no excuse.”",
    clean: "“Somebody signed that it had been repaired. It wasn't me.”" },
];


/* ---- how it came to be in front of you ----
   The same charge arriving the same way every time is most of why the docket
   reads like a rota. Every case now arrives by some particular road, and the
   road is shown in the hall. */
export const HOW_TO_COURT = [
  "Somebody from their own squad reported it, and asked to be moved to another squad the same day.",
  "The clerk found a letter about it under the door, without a name.",
  "It was found out by accident, when somebody checked the money for another reason.",
  "A patrol caught them in the act.",
  "A civilian came to the Kage's office, and did not leave until somebody had written it down.",
  "Somebody else gave their name in another trial, to get a lighter sentence.",
  "ANBU has handed the case over, because it wants a court to decide it.",
  "Their own clan has accused them, and does not want to say why.",
  "Another village has complained about it.",
  "They came to the court themselves and admitted it.",
  "A dying Jonin gave their name in the hospital, and two doctors heard it.",
  "The mission desk noticed that four of their reports in a row were wrong.",
  "A sensor on the wall felt chakra in a place where nobody should have been.",
  "Their own sensei has accused them, and has asked to listen to the trial.",
  "Somebody who does not like them has accused them. It can be true all the same.",
  "Their spouse has accused them, and has not been home since then.",
  "An Academy student saw something and told a teacher.",
  "The Yamanaka found it in the memory of a prisoner. There is no other witness.",
  "The daimyo's office has sent the case, and has not explained why.",
  "A guild of traders has accused them, and has brought its books.",
  "The Shinobi Times had written about it before the court heard of it.",
  "A hunter-nin caught them at the border.",
  "An elder brought it before the council, and the council wants the court to decide.",
  "The file had been lying in a drawer for four years.",
];


/* how the defendant said what they said — the same answer reads differently
   out of a different face */
export const DEMEANOUR = [
  "They looked at the floor while they said it.",
  "They looked straight at you while they said it.",
  "They looked at their family while they said it.",
  "They said it so quietly that the clerk had to ask again.",
  "They laughed before they answered.",
  "It sounded as if they had practiced it.",
  "Their hands were shaking.",
  "They looked at their lawyer before they answered.",
  "They sounded as if they did not care.",
  "They were crying.",
  "They stood up to say it.",
  "They did not want to say anything more.",
];


export const ALL_CHARGES = CHARGES.concat(CHARGES_MORE).concat(CHARGES_MORE2).concat(CHARGES_EXTREME);


export const SENTENCES = [
  { id: "dismiss", n: "Dismiss the case", sev: 0, d: "You do not judge the case. They are free, and nothing is written down.", free: true },
  { id: "acquit", n: "Acquit", sev: 0, d: "It could not be proven. They are free, and it says so in the record.", free: true },
  { id: "suspend", n: "Suspended sentence", sev: 1, d: "No prison for now. If they do something wrong within two years, they get twice as much.", free: true, suspended: true },
  { id: "fine", n: "A fine and a mark on the file", sev: 1, d: "They have to pay, and every officer can read about it in their file.", free: true },
  { id: "probation", n: "Probation under an officer's watch", sev: 2, d: "They have to report every month for three years, and may not go on missions or travel.", free: true, probation: true },
  { id: "reserve", n: "Reduced to the reserve list", sev: 2, d: "They are moved to the reserve and never sent on a mission again. They do not have to go to prison.", reserve: true },
  { id: "strip", n: "Strip them of rank", sev: 2, d: "They lose their rank, and everybody in the village hears about it." },
  { id: "labor1", n: "One year's hard labor", sev: 2, years: 1, d: "They work in the quarries until next winter.", labor: true },
  { id: "labor", n: "Two years' hard labor", sev: 3, years: 2, d: "They work in the quarries, on the wall or in the drains under the village.", labor: true },
  { id: "house", n: "House arrest", sev: 3, years: 5, d: "They may not leave their house for five years, and a guard stands at the door.", house: true },
  { id: "labor5", n: "Five years' hard labor", sev: 4, years: 5, d: "Five years of work in the quarries. Hardly anybody can be a shinobi again after that.", labor: true },
  { id: "labor10", n: "Ten years' hard labor", sev: 6, years: 10, d: "They work on the wall of the village for ten years, and will be too old for missions afterward.", labor: true },
  { id: "penance", n: "Four years in the penal unit", sev: 4, years: 4, d: "They fight for four years in a unit that is always sent first. Fewer than half of them come back.", penal: true },
  { id: "p5", n: "Five years in prison", sev: 4, years: 5, d: "They may go on missions again after that." },
  { id: "p10", n: "Ten years in prison", sev: 5, years: 10, d: "The village will have changed a lot when they come out." },
  { id: "p15", n: "Fifteen years in prison", sev: 6, years: 15, d: "Many of the people they know will be dead when they come out." },
  { id: "seal", n: "Fifteen years in prison, with the chakra sealed", sev: 7, years: 15, d: "They can never be a shinobi again.", seal: true },
  { id: "p25", n: "Twenty-five years in prison", sev: 7, years: 25, d: "Most people do not live long enough to come out again." },
  { id: "clanhand", n: "Hand them to their clan", sev: 4, d: "The clan punishes them by its own rules, and will not tell you how.", clanhand: true },
  { id: "memory", n: "Their memory of it sealed", sev: 6, d: "They keep their rank, their life and their name, and lose their memory of it. Not everybody thinks that this is mercy.", wipe: true },
  { id: "combat", n: "Trial by combat", sev: 5, d: "The old custom. They have to fight against you, and if they win, they are free.", combat: true },
  { id: "exile", n: "Exile", sev: 6, d: "They have to leave the village and are a missing-nin from then on. They will not forget that it was you.", exile: true },
  { id: "vault", n: "The Iron Vault", sev: 8, d: "A prison under Tetsu. Nobody has escaped from it for thirty years. It is for people no village can hold.", vault: true },
  { id: "blood", n: "The Blood Prison", sev: 8, years: 99, d: "Hozuki Castle, for life. No court has ever let anybody out of there again.", hard: true },
  { id: "life", n: "Life in prison", sev: 8, years: 99, d: "They stay in the cells under the Kage's office until they die." },
  { id: "anbuhand", n: "Hand them to ANBU", sev: 8, d: "ANBU takes them away. Nothing is written down, and you will not be told what happened.", vanish: true },
  { id: "death", n: "Execution", sev: 9, d: "The village kills them. It cannot be undone.", death: true },
];


/* ---- riders ----
   A sentence on its own is a blunt thing. Hard labor and stripped of rank are
   two different decisions and a court makes both of them in the same breath, so
   they are two different controls. Every rider adds to what you took off the
   person, which is counted against what the case was actually worth. */
const gone = (sen) => !!(sen.death || sen.vanish || sen.exile || (sen.years || 0) >= 99); /* after these there is no rank any more, and nobody to look for */
export const RIDERS = [
  { id: "rlabor", n: "and hard labor", d: "They work in the quarries, on the wall or in the drains under the village, every day.", sev: 1,
    ok: (sen) => !!sen.years && sen.years < 99 && !sen.hard && !sen.labor && !sen.penal && !sen.house },
  { id: "rstrip", n: "and loss of rank", d: "They lose their rank as well, in front of everybody.", sev: 1,
    ok: (sen, cs) => !sen.free && !gone(sen) && sen.id !== "strip" && !["Civilian", "Academy Student"].includes(cs.rank) },
  { id: "rseal", n: "and their chakra sealed", d: "They stay alive, and can never be a shinobi again.", sev: 2, seat: 1,
    ok: (sen) => !sen.free && !sen.wipe && !sen.seal && !sen.death && !sen.vanish },
  { id: "rfine", n: "and the loss of everything that they own", d: "The village takes the house, the land and whatever is in the account.", sev: 1,
    ok: (sen) => !sen.vanish && sen.id !== "dismiss" && sen.id !== "acquit" },
  { id: "rbar", n: "and never in command again", d: "They may stay in the service, but never lead anybody again.", sev: 1,
    ok: (sen, cs) => !gone(sen) && !sen.reserve && sen.id !== "dismiss" && sen.id !== "acquit" && !["Civilian", "Academy Student"].includes(cs.rank) },
  { id: "rclan", n: "and out of their clan", d: "Their clan has to strike out the name, and will hold it against you.", sev: 1,
    ok: (sen) => !sen.free && !sen.clanhand && !sen.vanish },
  { id: "rbook", n: "and a place in the Bingo Book", d: "Every village gets their name and their picture.", sev: 1,
    ok: (sen) => !sen.free && !gone(sen) && !sen.wipe },
  { id: "rexile", n: "and exile afterward", d: "When they come out of prison, they have to leave the village.", sev: 2, seat: 1,
    ok: (sen) => !!sen.years && sen.years < 99 },
  { id: "rfamily", n: "and no money for the family", d: "Their family gets no money from the village anymore, although it has done nothing wrong.", sev: 2,
    ok: (sen) => !sen.free && !sen.vanish },
];

export const riderSev = (ids) => (ids || []).reduce((a, id) => a + ((RIDERS.find((r) => r.id === id) || {}).sev || 0), 0);


/* ---- the other names on the page ----
   A conspiracy against the seat is a document with signatures on it, and the
   people on it did different things. The one who wrote it and the one who
   carried the letters are not the same case and should not get the same
   sentence, so each co-conspirator is tried on their own part. */
export const CONSPIRACY_ROLES = [
  { id: "drafter", n: "wrote the document", sev: 9, odds: 88, ranks: ["Jonin", "Jonin Commander"],
    line: "wrote the document that the others have signed" },
  { id: "squads", n: "moved the ANBU squads", sev: 8, odds: 84, ranks: ["ANBU", "Jonin Commander"],
    line: "moved two ANBU squads that night, without an order from the Kage's office" },
  { id: "signer", n: "signed it", sev: 6, odds: 86, ranks: ["Jonin", "Special Jonin", "ANBU"],
    line: "signed the document, and knew what it was for" },
  { id: "silent", n: "knew it and said nothing", sev: 4, odds: 62, ranks: ["Jonin", "Special Jonin", "Chunin"],
    line: "knew what was planned, and told nobody about it" },
  { id: "courier", n: "carried the letters", sev: 3, odds: 70, ranks: ["Chunin", "Special Jonin"],
    line: "carried the letters between the others, and says that they never opened one" },
];

export const roleOf = (cs) => (cs && cs.role ? CONSPIRACY_ROLES.find((r) => r.id === cs.role) : null);


/* a charge reads differently depending on who is answering it */
export function chargeOf(cs) {
  const ch = ALL_CHARGES.find((x) => x.id === (cs || {}).charge);
  if (!ch) return null;
  if (cs && cs.escalated && ch.escalate) return { ...ch, ...ch.escalate };
  const rl = roleOf(cs);
  if (rl) return { ...ch, n: ch.n + ": " + rl.n, line: rl.line, sev: rl.sev };
  return ch;
}

/* what the case actually warranted, once you know the truth of it */
export function deservedSev(cs) {
  if (!cs) return 0;
  const ch = chargeOf(cs);
  if (!ch) return 0;
  if (!cs.truth) return 0;
  /* walking in and handing yourself over is worth something to a court */
  return cl(ch.sev + (cs.aggravated ? 1 : 0) - (cs.mitigated ? 2 : 0) - (cs.surrendered ? 2 : 0), 0, 9);
}

export const sentenceOf = (id) => SENTENCES.find((x) => x.id === id);


/* ---- the docket ----
   defendants come off the real register of your village wherever possible, so
   the person in the dock is somebody who was on the roll last year. */
export function benchRankPool(c, seat) {
  return (seat.tries || []).filter((r) => r !== "Civilian");
}

/* somebody nobody has met before: the youngest they are, and how strong that rank is */
const STRANGER = { "Academy Student": [8, 8, 20], "Genin": [14, 18, 40], "Chunin": [17, 32, 56], "Special Jonin": [22, 46, 66], "Jonin": [24, 54, 78], "Jonin Commander": [32, 66, 84] };
export function buildCase(c, seat) {
  const b = c.bench;
  const allowed = benchRankPool(c, seat);
  /* the extraordinary docket: only the tribunal and the high bench ever see it,
     and then only rarely. A village gets one of these a generation, not one a
     year, which is the entire reason they land the way they do. */
  const extremeOk = seat.id !== "magistrate" && !(b.extremeYear && c.year - b.extremeYear < 12);
  const useExtreme = extremeOk && roll(7);
  const src = useExtreme ? CHARGES_EXTREME : CHARGES.concat(CHARGES_MORE).concat(CHARGES_MORE2);
  const fits = src.filter((ch) => ch.ranks.some((r) => allowed.includes(r)));
  if (!fits.length) return null;
  /* a charge you heard in the last several cases goes to the bottom of the pile */
  const recent = b.recent || [];
  const fresh = fits.filter((ch) => !recent.includes(ch.id));
  const ch = pick(fresh.length ? fresh : fits);
  b.recent = recent.concat([ch.id]).slice(-10);
  if (useExtreme) b.extremeYear = c.year;
  const canRank = ch.ranks.filter((r) => allowed.includes(r));
  const rank = pick(canRank);
  /* pull a real person off the roll at that rank if there is one */
  let who = null;
  const list = (c.roll && c.roll[c.village]) || [];
  const onRoll = list.filter((x) => x.rank === rank);
  if (rank === "Kage") {
    /* the person in the hat, and only if it is not you — a court does not
       invent a Kage, and you cannot be hauled in front of your own bench */
    const k = c.kages && c.kages[c.village];
    if (k && k.name !== c.name) who = { name: k.name, rank: "Kage", age: namedAge(c, k.named) || rr(38, 66), pw: 92, kage: true, named: k.named || null };
    else {
      const rest = seat.tries.filter((r) => r !== "Kage");
      if (!rest.length) return null;
      return buildCase(c, { ...seat, tries: rest });
    }
  } else if (rank === "ANBU") {
    who = { name: freshName(c, null), rank: "ANBU", age: rr(19, 38), pw: rr(66, 86), anbu: true };
  } else if (roll(46) && (() => { const x = ask("castFor", c, { num: [["Academy Student", "Genin", "Chunin", "Jonin", "Jonin Commander"].indexOf(rank) + 1], not: (b.docket || []).map((q) => q.name), far: true }); if (x) who = { name: x.name, rank, age: x.age, pw: x.pw, cast: x.name, tie: x.note, close: (x.rel || 0) >= 55 }; return !!x; })()) {
    /* somebody whom you know */
  } else if (onRoll.length && roll(72)) {
    const r = pick(onRoll);
    who = { name: r.name, rank: r.rank, age: r.age, pw: r.pw, rollId: r.id };
  }
  if (!who) { const [from, lo, hi] = STRANGER[rank] || STRANGER.Chunin, age = rr(from, from + (from < 12 ? 5 : 26)); who = { name: freshName(c, null), rank, age, pw: Math.min(rr(lo, hi), mostAt(age)) }; }
  const truth = roll(62);
  b.caseNo = (b.caseNo || 0) + 1;
  const out = {
    no: b.caseNo, year: c.year, name: who.name, rank: who.rank, age: who.age, pw: who.pw,
    rollId: who.rollId || null, ...(who.cast ? { cast: who.cast, tie: who.tie, close: who.close } : {}), kage: !!who.kage, anbu: !!who.anbu, named: who.named || null,
    charge: ch.id, truth, extreme: !!ch.rare,
    how: (() => { const rh = b.recentHow || []; const opts = HOW_TO_COURT.filter((h) => !rh.includes(h)); const h = pick(opts.length ? opts : HOW_TO_COURT); b.recentHow = rh.concat([h]).slice(-8); return h; })(),
    /* a charge can mean something else entirely depending on who is carrying it */
    escalated: !!(ch.escalate && ch.escalate.ranks.includes(who.rank)),
    /* and sometimes they are over the border before anybody reaches the gate */
    fled: !!(ch.escalate && ch.escalate.ranks.includes(who.rank) && truth && roll(34)),
    aggravated: truth && roll(26), mitigated: roll(30),
    evidence: rr(26, 58),
    plea: truth ? (roll(28) ? "guilty" : roll(30) ? "silent" : "not guilty") : (roll(14) ? "silent" : "not guilty"),
    steps: [], facts: [],
    pressure: buildPressure(c, ch, who),
    done: false,
  };
  /* handing yourself in is not just a way of arriving. The person who walked
     into the Kage's office on their own is nearly always the person who did it, they
     say so, and a court has always counted that in their favor. */
  if (/turned themselves in/.test(out.how || "")) {
    out.surrendered = true;
    out.truth = roll(86);        /* and sometimes it is a false confession */
    out.plea = "guilty";
    out.fled = false;
    out.mitigated = true;
    out.aggravated = false;
  }
  return out;
}

export const PRESSURE_SRC = [
  { who: "The Kage's office", want: "free", txt: "The Kage's office does not want a conviction this year, and has let you know it." },
  { who: "The Kage's office", want: "convict", txt: "The Kage's office wants a hard sentence, and wants everybody to hear about it." },
  { who: "The council", want: "free", txt: "Two of the elders have told you that they would like to see the accused go free." },
  { who: "The clans", want: "convict", txt: "The clans have sent somebody to watch what you decide. They want a hard sentence." },
  { who: "ANBU", want: "free", txt: "ANBU does not want anybody to talk about this case, and would like you to let the accused go." },
  { who: "The families", want: "convict", txt: "The families of the victims have been waiting outside since the morning. They want a hard sentence." },
  { who: "The daimyo", want: "convict", txt: "A clerk of the daimyo writes everything down. The daimyo wants a hard sentence." },
  { who: "Nobody", want: null, txt: "Nobody has tried to influence this case." },
];

export function buildPressure(c, ch, who) {
  if (roll(34)) return { ...PRESSURE_SRC[PRESSURE_SRC.length - 1], strength: 0 };
  const src = pick(PRESSURE_SRC.slice(0, PRESSURE_SRC.length - 1));
  return { ...src, strength: rr(8, 26) };
}

/* the docket refills every year you hold a seat */
export function benchTick(c, L) {
  const b = c.bench;
  if (!b) return;
  const seat = benchSeat(c);
  /* ---- the prison register ticks whether or not you still sit ---- */
  (b.prison || []).forEach((pr) => {
    if (pr.status !== "serving") return;
    pr.left -= 1;
    pr.served = (pr.served || 0) + 1;
    /* strong people in weak cells */
    /* somebody in a foreign facility is not guarded by people who answer to you */
    if (pr.foreign && roll(6)) {
      pr.status = "taken"; pr.out = c.year;
      if (pr.named) c.held = (c.held || []).filter((x) => x !== pr.named);
      P(L, "Strangers have freed " + pr.name + " from the Blood Prison. " + firstName(pr.name) + " knows a lot about your village, and they know it now as well.", "b");
      newsItem(c, (/^A/.test(pr.rank) ? "An " : "A ") + pr.rank + " of " + homeName(c) + " has been taken out of the Blood Prison by strangers. Kusagakure says that their papers were in order.", "WAR", true);
      c.standing = cl(c.standing - rr(8, 18));
      b.fair = cl(b.fair - rr(2, 6));
      b.loose = (b.loose || []).concat([{ name: pr.name, rank: pr.rank, charge: pr.charge, grudge: 70, since: c.year, pw: pr.pw }]);
      return;
    }
    const esc = cl((pr.pw || 40) / 14 - (pr.sealed ? 6 : 0) + (pr.hard ? -3 : 0) + (pr.left > 12 ? 2 : 0), 0, 14);
    if (roll(esc)) {
      pr.status = "escaped"; pr.out = c.year;
      if (pr.named) c.held = (c.held || []).filter((x) => x !== pr.named);
      b.loose = (b.loose || []).concat([{ name: pr.name, rank: pr.rank, charge: pr.charge, grudge: cl(40 + pr.unjust * 12 + (pr.left || 0), 10, 100), since: c.year, pw: pr.pw }]);
      P(L, pr.name + " has escaped from prison, and nobody saw how.", "b");
      newsItem(c, pr.name + " has escaped from prison in " + homeName(c) + " after " + pr.served + " years. Hunter-nin are looking for the escaped prisoner.", "NOTICES", true);
      return;
    }
    if (pr.age && roll(pr.age > 58 ? 7 : 2)) {
      pr.status = "died"; pr.out = c.year;
      P(L, pr.name + " died in prison after " + pr.served + " years.", "b");
      return;
    }
    if (pr.left <= 0) {
      pr.status = "released"; pr.out = c.year;
      if (pr.named) c.held = (c.held || []).filter((x) => x !== pr.named);
      if (pr.exileAfter) {
        pr.status = "exiled"; 
        b.exiledList = (b.exiledList || []).concat([{ name: pr.name, rank: pr.rank, pw: pr.pw, why: pr.charge.toLowerCase(), since: c.year, grudge: cl(60 + pr.unjust * 15, 20, 100) }]);
        P(L, pr.name + " was in prison for " + pr.served + " years, and was then banned from the village, as you had ordered.", "b");
      }
      const bitter = pr.unjust >= 2;
      const foe = bitter && !ask("isKnown", c, pr.name) && roll(45) && ask("hates", c, L, { n: pr.name, g: isWoman(pr.name) ? "f" : "m", vid: c.village, lvl: pr.pw || undefined }, "You sent " + firstName(pr.name) + " to prison for something that somebody else had done", "You took " + pr.served + " years from me for nothing");
      P(L, pr.name + " is free after " + pr.served + " years in prison." + (bitter ? " " + firstName(pr.name) + " had not done it, and knows that you know." + (foe ? " " + (isWoman(pr.name) ? "She" : "He") + " has left the village, and wants to see you dead." : "") : ""), bitter ? "b" : "n");
    }
  });
  /* somebody innocent was executed. One day whoever really did it may talk */
  (b.wrong || []).forEach((x) => {
    if (x.out || x.burned || c.year - x.y < 1 || !roll(7)) return; x.out = c.year; const f = isWoman(x.n), g = roll(50) ? "f" : "m", kin = roll(50) && ask("hates", c, L, { n: givenName(g) + " " + String(x.n).split(" ").slice(1).join(" "), g, vid: c.village }, "You had " + x.n + " executed, who had not done it", "You had my " + (f ? "sister" : "brother") + " executed for something that " + (f ? "she" : "he") + " had not done");
    c.standing = cl(c.standing - 14); b.fair = cl((b.fair == null ? 50 : b.fair) - 12); P(L, "Somebody has confessed to what " + x.n + " was executed for in " + x.y + ". You had signed the sentence, and the whole village knows now that it was wrong. Your standing has suffered." + (kin ? " " + kin.name + ", whose " + (f ? "sister she" : "brother he") + " was, has sworn to kill you." : ""), "b"); newsItem(c, x.n + ", who was executed in " + homeName(c) + " in " + x.y + ", was innocent. Somebody else has confessed. The judge was " + c.name + ".", "THE COURTS", true);
  });
  /* the squads that went out after the ones who made it over the border */
  (b.hunts || []).forEach((h) => {
    if (h.done) return;
    h.years += 1;
    const odds = cl(26 + h.years * 9 - (h.pw || 60) / 5, 6, 76);
    if (roll(odds)) {
      h.done = true; h.out = c.year; h.result = "killed";
      (c.booked || []).forEach((x) => { if (x.name === h.name) x.dead = true; });
      P(L, "The hunter-nin have found and killed " + h.name + ", after " + h.years + " year" + (h.years === 1 ? "" : "s") + ". They brought back proof of it, but not the body.", "g");
      newsItem(c, h.name + " of " + homeName(c) + ", who was wanted at S-rank, has been killed in another country. That country has protested against it.", "OBITUARIES", true);
      return;
    }
    if (roll(7)) {
      h.done = true; h.out = c.year; h.result = "lost";
      P(L, "The squad that was looking for " + h.name + " has not reported for eleven months. The Kage's office believes that all of them are dead.", "b");
      b.loose = (b.loose || []).concat([{ name: h.name, rank: h.rank, charge: h.charge, grudge: 85, since: c.year, pw: h.pw }]);
      return;
    }
    if (h.years >= 9) {
      h.done = true; h.out = c.year; h.result = "cold";
      P(L, "Nobody is looking for " + h.name + " anymore. The order is still valid.", "n");
      b.loose = (b.loose || []).concat([{ name: h.name, rank: h.rank, charge: h.charge, grudge: 70, since: c.year, pw: h.pw }]);
    }
  });
  /* somebody you exiled or somebody who got out comes back for you */
  const hunters = (b.loose || []).concat(b.exiled || []);
  if (hunters.length && roll(9)) {
    const h = pick(hunters);
    b.incoming = { name: h.name, rank: h.rank, pw: h.pw || 60, why: h.why || h.charge || "a sentence you passed", grudge: h.grudge || 60 };
    P(L, "You have been warned: " + h.name + " is back in the country, and wants revenge for your sentence.", "b");
    newsItem(c, "Somebody who had been banned from " + homeName(c) + " has been seen there again. The judges have been told not to go anywhere alone.", "NOTICES");
  }
  if (!seat) return;
  b.years = (b.years || 0) + 1;
  /* the docket */
  const want = cl(1 + Math.floor((b.years || 1) / 3) + (c.war ? 2 : 0), 1, 4);
  /* ordinary cases lapse after two years unheard. A Kage, an extraordinary
     charge and the names on a Kage's document do not simply fall off a list. */
  b.docket = (b.docket || []).filter((x) => !x.done && (x.kage || x.extreme || x.coOf || c.year - x.year <= 2));
  let tries2 = 0;
  while (b.docket.length < want && tries2++ < 12) {
    const nc2 = buildCase(c, seat); if (!nc2) break;
    /* two unrelated people on the same charge in the same year reads as a bug,
       because it usually was one. A shared charge now only ever comes from a
       delve or a document, and says so. */
    if (b.docket.some((x) => !x.done && !x.fromNetwork && !x.coOf && x.charge === nc2.charge)) { b.caseNo -= 1; continue; }
    b.docket.push(nc2);
    if (nc2.extreme) {
      const ch3 = ALL_CHARGES.find((x) => x.id === nc2.charge);
      P(L, "One of the new cases is much more serious than the others. The accused is " + nc2.name + ". " + (ch3 ? ch3.n + "." : ""), "e");
      newsItem(c, "There will be a trial for " + (ch3 ? ch3.n.toLowerCase() : "something that the court does not name") + " in " + homeName(c) + ". The public will not be allowed in. The judge is " + (c.name || "not known") + ".", "THE COURTS", true);
    }
  }
  /* ---- the one that does not come up by accident ----
     Trying the person in the hat is the whole reason the high bench exists, and
     leaving it to a one-in-fifty roll on the ordinary docket meant it simply
     never happened. At the high bench it is its own event, announced, and it
     only lands once at a time. */
  if (seat.id === "high" && !b.docket.some((x) => x.rank === "Kage") && (!b.kageTried || c.year - b.kageTried >= 45)) {
    const k = c.kages && c.kages[c.village];
    /* Putting a name the histories actually kept in the dock is not a thing a
       village does. Once in a career, if that, and only when nothing else is
       already listed against somebody the world has heard of. */
    if (k && k.name !== c.name && roll(4)) {
      const cs = buildCase(c, { ...seat, tries: ["Kage"] });
      if (cs && cs.rank === "Kage") {
        b.docket.unshift(cs);
        /* sometimes the hat walks into the tower on its own */
        if (cs.surrendered || roll(40)) {
          const word = (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage;
          cs.surrendered = true; cs.truth = true; cs.plea = "guilty"; cs.mitigated = true;
          cs.how = "They turned themselves in. They walked into the Kage's office alone before dawn and put the document on the clerk's desk themselves.";
          /* continued service is untenable once the document exists, so the
             resignation goes in the same morning and the Daimyo accepts it */
          const nw = handOverSeat(c, c.village, { why: "resigned and surrendered to the high bench" });
          cs.resigned = true;
          P(L, cs.name + " has surrendered to the high bench and resigned as Kage. The daimyo accepted it on the same day.", "e");
          if (nw) P(L, nw.name + " holds the seat now, as " + nw.title + ".", "n");
          newsItem(c, "The " + word + " of " + homeName(c) + ", " + cs.name + ", has admitted to having been part of a plot, and has resigned. The daimyo has accepted it." + (nw ? " " + nw.name + " leads the village now." : ""), "THE COURTS", true);
        }
        /* and the others on the page */
        const fit = CONSPIRACY_ROLES.slice();
        const nCo = rr(2, 4);
        for (let i = 0; i < nCo && fit.length; i++) {
          const rl = fit.splice(Math.floor(Math.random() * fit.length), 1)[0];
          const t2 = roll(rl.odds);
          b.caseNo = (b.caseNo || 0) + 1;
          const rk = pick(rl.ranks);
          b.docket.splice(1 + i, 0, {
            no: b.caseNo, year: c.year, name: freshName(c, null), rank: rk, age: rr(24, 56), pw: rr(55, 88),
            rollId: null, kage: false, anbu: rk === "ANBU", named: null,
            charge: "coup", role: rl.id, truth: t2, extreme: false, escalated: false, fled: false,
            aggravated: t2 && roll(18), mitigated: roll(20),
            evidence: rr(46, 74),
            plea: t2 ? (roll(40) ? "guilty" : "not guilty") : "not guilty",
            steps: [], facts: [], pressure: buildPressure(c, null, null), done: false,
            coOf: cs.name, coOfSurrendered: !!cs.surrendered,
            how: "Their name is on the document " + cs.name + (cs.surrendered ? " carried into the Kage's office." : " was charged over."),
          });
        }
        P(L, "There is a case against the " + (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage + " on your desk, and you have to judge it.", "e");
        newsItem(c, "The high bench in " + homeName(c) + " will put its own " + (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage + " on trial. No village has ever done this before.", "THE COURTS", true);
      }
    }
  }
  if (b.docket.length) P(L, "The clerk has put " + b.docket.length + " case" + (b.docket.length === 1 ? "" : "s") + " on your docket for the year.", "n");
  /* a bench that is never wrong and a bench that is never lenient both get noticed */
  if (b.heard >= 5 && b.years % 4 === 0) {
    if (b.fair >= 74) newsItem(c, "People trust the court in " + homeName(c) + " so much that they ask to be tried there. " + c.name + " has judged " + b.heard + " cases.", "THE COURTS");
    else if (b.fair <= 26) newsItem(c, "Defense lawyers in " + homeName(c) + " do not want their cases to be judged by " + c.name + " anymore. The Kage's office has not answered them.", "THE COURTS");
  }
}
