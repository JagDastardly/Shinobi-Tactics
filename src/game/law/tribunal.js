/* The tribunal: charges, evidence, sentences */
import "./summit.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { freshName, newsItem } from "../data/shinobi.js";
import { namedAge } from "../world/calendar.js";
import { mostAt } from "../core/grown.js";
import { handOverSeat } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { homeName } from "../world/incidents.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";


/* ============================ THE TRIBUNAL ============================
   A village runs on law nobody puts in the recruitment posters. Desertion.
   Theft out of the armoury. A jonin who sold a mission roster over a border.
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
    d: "The small hall behind the mission desk. Thefts, brawls, genin who walked off a post.",
    rank: 3, standing: 38, heard: 0,
    tries: ["Civilian", "Academy Student", "Genin", "Chunin"] },
  { id: "tribunal", n: "Presiding Judge of the Tribunal", court: "the tribunal",
    d: "The real court. Field officers, special jonin, jonin, and whatever ANBU hands up.",
    rank: 4, standing: 58, heard: 6,
    tries: ["Civilian", "Academy Student", "Genin", "Chunin", "Special Jonin", "Jonin", "ANBU"] },
  { id: "high", n: "Chief Justice of the High Bench", court: "the high bench",
    d: "Three seats, and yours is the middle one. Nobody in the village is above it, which is a sentence in itself.",
    rank: 5, standing: 74, heard: 18,
    tries: ["Civilian", "Academy Student", "Genin", "Chunin", "Special Jonin", "Jonin", "ANBU", "Jonin Commander", "Kage"] },
];

export const benchSeat = (c) => (c && c.bench && c.bench.seat ? BENCH_SEATS.find((x) => x.id === c.bench.seat) : null);


/* sev is roughly how much of a life the charge is worth taking, 0-9 */
export const CHARGES = [
  { id: "desert", n: "Desertion of post", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "left the line and did not come back until it was over",
    pros: ["The post log has them signed on and nobody signed them off.", "Two people on the same watch put them at the gate and then not at the gate.", "They were found nine days later four countries away with a civilian pack."],
    def: ["The order to hold was given by somebody who was already dead when they gave it.", "They carried a wounded chunin out and the log has no column for that.", "The rotation had them on watch forty hours without relief and the Kage's office knew."],
    guilty: "\"I was not going to die for a hill the map does not even name.\"",
    clean: "\"I went where the fighting was. Nobody wrote it down because nobody was left to write it down.\"" },
  { id: "armoury", n: "Theft from the village armoury", sev: 2, ranks: ["Academy Student", "Genin", "Chunin", "Special Jonin"],
    line: "took sealed equipment out of the armoury and sold it",
    pros: ["The quartermaster's count is short and their seal is on the last entry.", "Two of the missing blades turned up on a market stall in the next country with the village mark filed off.", "They paid off eleven months of family debt in one afternoon."],
    def: ["The quartermaster's count has been short for six years and three other people have keys.", "They were the one who reported the shortfall.", "The blades on the stall were a batch the village decommissioned and sold itself."],
    guilty: "\"You do not pay us enough to feed anybody. Take the rank, I have had it since I was twelve.\"",
    clean: "\"I reported it. I am standing here because I reported it.\"" },
  { id: "roster", n: "Selling a mission roster across a border", sev: 7, ranks: ["Chunin", "Special Jonin", "Jonin", "Jonin Commander"],
    line: "sold the movements of their own village to a rival one",
    pros: ["The ambush was waiting at a crossing only four people knew the squad would use.", "Their accounts hold a payment in a foreign denomination the same week.", "A courier was taken with a list in their handwriting."],
    def: ["The crossing was in a standing order any chunin could read.", "The payment was a settlement from their late father's estate, filed with the Kage's office.", "The handwriting comparison was made by somebody who wanted their post."],
    guilty: "\"Four squads. I know what four squads is. I also know what my sister's treatment costs.\"",
    clean: "\"Somebody sold that roster and it was not me, and when you find them I would like to be in the room.\"" },
  { id: "comrade", n: "Killing a comrade in the field", sev: 8, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "killed one of their own squad and reported it as enemy action",
    pros: ["The wound is from a blade issued to their own squad, at an angle that means it came from behind.", "The two of them had been pulled apart twice in the mess in one month.", "They came back with the body and no explanation anybody has been able to follow twice."],
    def: ["The squad was fighting inside a mist jutsu and could not see their own hands.", "The blade pattern is standard issue in three villages, not one.", "They carried the body eleven miles rather than leave it, which is not what a murderer does."],
    guilty: "\"They were going to file on me. You would have had me in this room either way.\"",
    clean: "\"I have carried people out before. This is the first time anybody has called it a murder.\"" },
  { id: "forbidden", n: "Use of a forbidden technique on a civilian", sev: 7, ranks: ["Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "used a technique off the forbidden scroll on somebody with no training and no part in it",
    pros: ["The coroner's note uses a word the village has not had to write down since the last war.", "Four people in the street describe the same seal sequence and none of them are shinobi.", "The scroll's seal was broken and re-set badly."],
    def: ["The technique described does not exist in any scroll the village holds.", "They were the one who stopped it and the witnesses cannot tell two shinobi apart.", "The coroner has since withdrawn the note."],
    guilty: "\"They saw my face. You would rather I let somebody who saw my face walk home?\"",
    clean: "\"I stopped it. Ask the four people in the street what the person who stopped it looked like.\"" },
  { id: "writ", n: "Interrogation past the writ", sev: 6, ranks: ["ANBU", "Jonin", "Special Jonin"],
    line: "kept going in an interrogation room long after the writ had run out",
    pros: ["The prisoner died on the third day and the writ was signed for one.", "The room's own log is missing the hours everybody remembers being there.", "A second interrogator asked to be reassigned and put the reason in writing."],
    def: ["The writ was extended verbally by an officer who has since been killed.", "The prisoner was already dying when they were handed over.", "The log is missing because the department shreds logs, which is department policy."],
    guilty: "\"It worked. You are all standing here because it worked. Write that down too.\"",
    clean: "\"I asked for the extension in front of two people. One of them is dead and one of them is you.\"" },
  { id: "coward", n: "Refusing an order under fire", sev: 4, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "would not move when they were told to move, and people died where they were standing",
    pros: ["The squad went forward and they did not, and four of the squad did not come back.", "Their commanding officer gave the order three times on an open channel.", "They were found in a culvert two hours later without a mark on them."],
    def: ["The order was to charge a fortified line with six people and no cover.", "They pulled two wounded out of that culvert, which is why they were in it.", "The officer who gave the order has given that order before, with the same result."],
    guilty: "\"I was not going to walk into that. I am still not going to, and you can hang me for it.\"",
    clean: "\"I was carrying somebody. You can ask them, they are outside.\"" },
  { id: "smuggle", n: "Smuggling across a closed border", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "ran contraband through a border the Kage's office had closed",
    /* a genin with medicine in a pack is a customs matter. somebody who holds a
       specialist's clearance and knows where the Kage's own seals are thin is
       running a route, and a route is a military asset in somebody else's hands. */
    escalate: { ranks: ["Special Jonin", "Jonin", "Jonin Commander"], sev: 8,
      n: "Espionage: running a closed border",
      line: "held a working route through a sealed border and did not tell the village it existed",
      note: "This is not a customs charge. Somebody at this rank does not carry contraband, they hold a route: tunnels, bought guards and middlemen. A route through a closed border is a military asset that is currently not the village's. The Kage's office has listed it as espionage and the Kage's office is not wrong to." },
    pros: ["Three crossings in a month, all of them logged as training runs.", "The customs house in the next country has their description and a nickname for them.", "They are carrying more money than their rank explains."],
    def: ["The crossings were on a standing supply order the Kage's office itself signed.", "The nickname belongs to somebody a head taller.", "The money is a family inheritance and the paperwork is in the file."],
    guilty: "\"Medicine. It was medicine, and the Kage's office closed the border on a country that needed it.\"",
    clean: "\"I have crossed that border on orders eleven times. Somebody has counted three of them.\"" },
  { id: "human", n: "Experimentation on living subjects", sev: 9, ranks: ["Special Jonin", "Jonin", "ANBU", "Jonin Commander"],
    line: "kept people alive in a basement in order to find out what would happen to them",
    pros: ["Eleven missing persons, and eleven files signed out by the same hand.", "What was found under the building is being described to this court by somebody who has stopped sleeping.", "They kept notes. The notes are numbered, and the numbers are people."],
    def: ["The building was not theirs and the signatures are a department stamp anybody could use.", "The bodies predate their posting by four years.", "The notes are a translation of a captured foreign document, filed as intelligence."],
    guilty: "\"You will use every page of it within ten years and you will not put my name on any of it.\"",
    clean: "\"I found that room. I reported that room. Now I am the one standing in the dock for it.\"" },
  { id: "strike", n: "Striking a superior officer", sev: 2, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "put a superior officer on the floor in front of their own squad",
    pros: ["Six witnesses, one broken jaw, and an officer who will not look at the bench.", "They have been written up twice before for the same thing.", "They did not stop when the officer went down."],
    def: ["The officer had just sent a genin cell into a corridor they knew was mined.", "The officer swung first and twenty people saw it.", "They stopped the moment somebody pulled them off, which is not what the report says."],
    guilty: "\"I would do it again and you know exactly why, because you read the same after-action report I did.\"",
    clean: "\"They came at me. I put my hands up. Everything after that is somebody else's account.\"" },
  { id: "bounty", n: "Taking a bounty on your own village's shinobi", sev: 8, ranks: ["Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "collected foreign money for the head of somebody from their own gate",
    pros: ["A bounty station in a neutral country has their mark on a receipt.", "The dead man was on their own roll and they were the last to see him.", "The sum matches a book entry the Kage's office has been reading for a month."],
    def: ["The mark on the receipt is a standard hunter-nin seal used by four people.", "They brought the body home, which no bounty collector has ever done.", "The book entry is a payment for a legitimate escort contract."],
    guilty: "\"He was going to turn anyway. I got paid for something that was going to happen for free.\"",
    clean: "\"I carried him home. Look at the receipt and then look at the transport manifest.\"" },
  { id: "fund", n: "Embezzling the mission fund", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin", "Jonin Commander"],
    line: "took money out of the fund that pays the squads and covered it with paper",
    pros: ["Nine months of a fund that only ever goes one direction.", "Three missions were paid for that nobody remembers running.", "Their house was rebuilt in a year on a Special Jonin's pay."],
    def: ["The fund has been run out of the same office by four people and the books were a mess before them.", "The three missions were black and are not in the ledger by design.", "The house was rebuilt by their spouse's family and the deeds say so."],
    guilty: "\"The fund pays for a tower extension and a garden. I redirected some of it to people who bleed.\"",
    clean: "\"Audit the four people before me. I am the one who asked for the audit.\"" },
  { id: "coup", n: "Conspiracy against the seat", sev: 9, ranks: ["Jonin", "ANBU", "Jonin Commander", "Kage"],
    line: "moved against the seat itself, with other people, in writing",
    pros: ["Eleven signatures, and theirs is the one at the top of the page.", "Two ANBU squads were moved without an order from the Kage's office, by somebody who could move ANBU squads.", "The night it was meant to happen, they were not where they said they would be."],
    def: ["The page is a petition for a council vote, which is legal, and eleven people signed a legal thing.", "The squads were moved on a standing counter-intelligence order signed by the previous Kage.", "They were with the bench's own clerk that night, who is willing to say so."],
    guilty: "\"Somebody was going to. I would rather it was somebody who intended to hand it back.\"",
    clean: "\"I signed a petition. If a petition is treason then half this room is in the dock with me.\"" },
  { id: "massacre", n: "A killing inside a clan compound", sev: 9, ranks: ["Jonin", "ANBU", "Chunin", "Special Jonin"],
    line: "went through a clan's own compound in a night and left it counting",
    pros: ["The bodies are all from one house and the wounds are all from one hand.", "They were seen leaving through the compound's own gate before dawn.", "They have not denied it once since they were brought in."],
    def: ["The compound had been feuding with two others for a decade and everybody there was armed.", "The person seen leaving was wearing a mask the clan itself issues.", "They have not denied it because they have not said anything at all."],
    guilty: "\"You will not like the order that was given to me, and the person who gave it is not standing here.\"",
    clean: "\"I will not answer that here. Ask the Kage's office what I was doing that night and watch what happens.\"" },
];


/* ---- the rest of the ordinary docket ----
   A court is mostly small ruin: paperwork, money, a punch thrown in a corridor.
   These are the cases that fill the years between the ones people remember. */
export const CHARGES_MORE = [
  { id: "report", n: "Falsifying a mission report", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "wrote down a mission that did not happen the way they wrote it down",
    pros: ["The report has four people at a bridge and two of those people were in the hospital that week.", "The timings are impossible unless somebody ran ninety miles in a night.", "A second squad filed a contradictory account and was told to withdraw it."],
    def: ["The report was compiled from three verbal accounts under a deadline set by the desk.", "The timings match if you use the old road, which the desk's map does not show.", "The second squad withdrew it themselves, in writing, and the withdrawal is in the file."],
    guilty: "\"Everybody rounds it off. I rounded it off in the direction that kept a genin out of a tribunal.\"",
    clean: "\"I wrote what I was told by people who had just watched their squad leader die. Some of it was wrong. None of it was a lie.\"" },
  { id: "civassault", n: "Assault on a civilian", sev: 2, ranks: ["Academy Student", "Genin", "Chunin", "Special Jonin"],
    line: "put a civilian in the hospital over something that was not a mission",
    pros: ["The injuries are the kind a trained person does and an untrained one does not survive twice.", "It happened in a market with fifty people watching and none of them will testify.", "There is a history with this family going back years."],
    def: ["The civilian came at them with a knife and there is a knife in evidence.", "The injuries are consistent with a fall down the market steps.", "The family has filed four complaints against four different shinobi."],
    guilty: "\"They spat at me. I am not going to stand in a street and be spat at by somebody I protect.\"",
    clean: "\"They had a knife. It is on the table in front of you. Ask whose hand it came out of.\"" },
  { id: "debt", n: "Debt to a foreign house", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "owes an amount of money to people in another country that makes them a lever",
    pros: ["The house that holds the note has bought two officers in two other villages this decade.", "The amount is four years of their pay and it is growing monthly.", "They were seen at the house's own table the week before a mission leaked."],
    def: ["The debt is their late brother's and they took it on rather than let the family carry it.", "They reported the debt to the Kage's office themselves, before any of this.", "The leak came from a squad they were not on."],
    guilty: "\"I have not given them anything yet. That is the honest answer and I know exactly how it sounds.\"",
    clean: "\"I declared it. It is in the file. I declared it because this was always going to be the conversation.\"" },
  { id: "memorial", n: "Desecrating the memorial stone", sev: 3, ranks: ["Academy Student", "Genin", "Chunin"],
    line: "took a chisel to the stone with the names on it",
    pros: ["Three names are gone off the stone and one of them was their own father's commanding officer.", "The chisel was found in their quarters with stone dust still on it.", "They have not expressed regret in four interviews."],
    def: ["The names were already weathered past reading and the stonemason had been asked to recut them.", "The chisel is standard issue and half the village owns one.", "They have not expressed regret because they have not been asked a question that was not an accusation."],
    guilty: "\"Those three sold the squad. Their names do not belong next to the people they sold.\"",
    clean: "\"My father's name is on that stone. Look at what you are accusing me of and then look at that again.\"" },
  { id: "abandon", n: "Abandoning a genin cell under fire", sev: 6, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "left three children in a position they could not hold and came back alone",
    pros: ["Three genin went in and one came out, and the one who came out was the one with rank.", "The withdrawal route they took was away from the cell, not through it.", "They filed the loss as enemy action before the bodies were recovered."],
    def: ["They went back twice. The second time they were carried out themselves.", "The route was the only one not under fire and they were drawing it off the cell.", "The filing was done by the desk, not by them, and the desk has admitted it."],
    guilty: "\"Three or four. That was the arithmetic in front of me and I did the arithmetic.\"",
    clean: "\"I went back. Look at my back and then tell me I went the other way.\"" },
  { id: "looting", n: "Stripping the dead on the field", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin"],
    line: "went through the bodies after an engagement and kept what was on them",
    pros: ["Four sets of identification tags were found in their pack, and two of them were ours.", "A family has asked for a ring back that is currently on a pawn ledger.", "They were the last off the field by two hours."],
    def: ["Recovering tags off our own dead is the standing order and they are the only one who did it.", "The ring was given to them by the man who owned it, in front of two witnesses who are also dead.", "They were last off the field because they were carrying somebody."],
    guilty: "\"They were not using it. I have a family. You can hang me for arithmetic if you like.\"",
    clean: "\"I brought back four sets of tags so four families would get a name instead of a number, and this is the hearing I get for it.\"" },
  { id: "summon", n: "Unlicensed summoning inside the walls", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "brought something large through a contract inside the village, without a writ",
    pros: ["Two streets are gone and the contract seal is theirs.", "They have done it twice before and been warned twice before.", "There was no threat in the village that afternoon and no writ on the desk."],
    def: ["There was a threat and it left before anybody official arrived to see it.", "The seal is a clan seal and four people in that clan hold it.", "The streets were condemned and scheduled for demolition, which the file confirms."],
    guilty: "\"Something was in the village. I could not prove it then and I cannot prove it now and I would do it again.\"",
    clean: "\"I was not in the country that afternoon. The travel log is in the file and nobody has looked at it.\"" },
  { id: "hospital", n: "Selling medical supplies out of the hospital", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "moved blood plasma and soldier pills out the back of the hospital for money",
    pros: ["The stock book has been short every month they have held the key.", "Field units have been running short in the same months.", "Their name is on a foreign apothecary's ledger under a different first name."],
    def: ["The hospital has run short every month since the war started and four people hold that key.", "The foreign ledger name belongs to a supplier, not a seller.", "They raised the shortfall with the desk twice in writing."],
    guilty: "\"The stock was expiring on the shelf while the border clinics had nothing. I would call that distribution.\"",
    clean: "\"I am the one who reported the shortfall. Twice. In writing. It is the second page of the file.\"" },
  { id: "impersonate", n: "Impersonating an officer", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin"],
    line: "gave orders they had no rank to give, and people followed them",
    pros: ["A squad of four moved on their word and the word was not theirs to give.", "They were wearing a vest they have never been issued.", "They have done this before, at a different gate, under a different name."],
    def: ["Every officer at that gate was dead and somebody had to move the squad.", "The vest was handed to them by a dying jonin who told them to use it.", "The other gate incident was a training exercise, and it is logged as one."],
    guilty: "\"It worked. Four people are alive. You are going to take my rank for that and I understand why.\"",
    clean: "\"There was nobody left with rank. I did what the manual says to do and the manual is why I am standing here.\"" },
  { id: "quarantine", n: "Breaking quarantine", sev: 5, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "came back through the wall during a plague quarantine and did not report it",
    pros: ["They came over the east wall at night eleven days into a sealed quarantine.", "Forty people in that district were sick within the fortnight.", "They did not present themselves to the hospital at any point."],
    def: ["They came over the wall carrying a child who needed the hospital and the gate was shut.", "The district outbreak was traced to a water source, not to a person.", "They presented themselves the same night and the log for that night is missing."],
    guilty: "\"My mother was inside it. I am not going to stand at a gate and listen to that.\"",
    clean: "\"I carried a child to a hospital through a shut gate. Charge me with that and I will plead to it.\"" },
];


/* ---- and the ones a village gets once in a generation ----
   These do not come up on an ordinary docket. They are rare on purpose, they
   only reach the tribunal and the high bench, and the village does not go back
   to normal afterwards whichever way you decide them. */
export const CHARGES_EXTREME = [
  { id: "sealbreak", n: "Opening a tailed beast's seal inside the walls", sev: 9, rare: true, ranks: ["Special Jonin", "Jonin", "ANBU", "Jonin Commander"],
    line: "broke a jinchuriki's seal inside the village, on purpose, with the village around it",
    pros: ["Nine hundred dead in a night, and the seal array was cut from the outside.", "The cut is a technique held by four people alive and three of them were in another country.", "They were inside the compound that night with no order placing them there."],
    def: ["The seal had been failing for a decade and the Kage's office has the maintenance reports it ignored.", "The technique is taught in two other villages and has been for twenty years.", "They were inside the compound trying to hold the array and have the burns to prove it."],
    guilty: "\"You were all going to be eaten by the next war anyway. I wanted to see what the village was actually worth.\"",
    clean: "\"I had my hands in that array until they stopped working. Look at them. Look at them and ask me again.\"" },
  { id: "selljin", n: "Selling a jinchuriki to a foreign power", sev: 9, rare: true, ranks: ["Jonin", "ANBU", "Jonin Commander"],
    line: "handed the village's own jinchuriki across a border for money",
    pros: ["The host was taken from a room only six people had the key to, and theirs is one.", "A sum arrived in a holding account in a neutral country nine days later.", "They argued against the host's guard rotation at council, twice, in the months before."],
    def: ["The room's keys were reissued twice that year and the list is four years out of date.", "The account belongs to a trading concern their spouse's family has held since before the village.", "They argued against that rotation because it was a bad rotation, which the after-action confirms."],
    guilty: "\"You keep a child in a room and call it a defence policy. I sold a policy. Somebody else bought a child.\"",
    clean: "\"I have spent eleven years guarding that room. You will not find one person who says otherwise, because there is not one.\"" },
  { id: "graves", n: "The graves under the training ground", sev: 9, rare: true, ranks: ["Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "put nineteen people in the ground under a training field over eleven years",
    pros: ["Nineteen. Over eleven years. All of them off the missing-persons list nobody was reading.", "The field is the one they have booked, alone, every eighth day, since they were twenty.", "What was done to the bodies was done the same way nineteen times."],
    def: ["The field has been used by the whole village for forty years and the graves predate their birth by a decade.", "The booking pattern is a training regimen their sensei set and four other students kept.", "The forensic work was done by one person who has since been dismissed for unrelated cause."],
    guilty: "\"Nineteen. You said nineteen. It is twenty-three, and the other four are not under that field.\"",
    clean: "\"I have trained on that field since I was twelve. That is the entire case. That is all of it.\"" },
  { id: "well", n: "Poisoning the village water", sev: 9, rare: true, ranks: ["Chunin", "Special Jonin", "Jonin", "ANBU"],
    line: "put something in the cisterns that killed across four districts before anybody understood why",
    pros: ["The compound is a hospital-grade agent signed out under their authorisation.", "They moved their own family out of the affected districts three weeks before.", "They were the one who suggested the cisterns be tested, on the day it became obvious."],
    def: ["The agent is signed out by that department forty times a year.", "The family moved because the building was condemned, and the notice is in the file.", "They suggested testing because they worked it out first, which is not a confession."],
    guilty: "\"I wanted to know how long it would take the Kage's office to notice a thing happening to poor people. Eleven days.\"",
    clean: "\"I worked it out and I told you, and you have made that the case against me. Think about what that teaches the next person who works something out.\"" },
  { id: "bloodline", n: "A bloodline-harvesting operation in the hospital", sev: 9, rare: true, ranks: ["Special Jonin", "Jonin", "ANBU", "Jonin Commander"],
    line: "ran a theatre inside the village hospital taking bloodline tissue out of living people",
    pros: ["Fourteen patients went in for unrelated procedures and came out missing things nobody can grow back.", "The consent forms are all signed in the same hand and none of the hands are the patients'.", "There is a buyer's list and it is not a village's list."],
    def: ["The procedures were authorised salvage from patients who were already dying, and the authorisations exist.", "The forms were countersigned by an administrator who has left the country.", "The buyer's list was seized from somebody else's office."],
    guilty: "\"Every village does this. This one just does it in a basement in another country and pays somebody like me to fly there.\"",
    clean: "\"I signed nothing. I operated where I was told to operate. Find the administrator and you will have your case.\"" },
  { id: "children", n: "Trafficking children out of the Academy", sev: 9, rare: true, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "moved Academy children out of the village to people who paid for them",
    pros: ["Six children off the register in four years, all of them with no family to ask after them.", "Their travel records put them at the same border crossing within a day of each disappearance.", "One of the six has been found, alive, and has given an account."],
    def: ["The six were transferred to a partner village under a programme the Kage's office ran and then stopped admitting to.", "The border crossing is the only one on that road and they crossed it two hundred times.", "The child's account names somebody a foot taller."],
    guilty: "\"Orphans. Nobody was coming for them. You have a hundred more and you do not know their names either.\"",
    clean: "\"There was a programme. It has a name and a file number and the Kage's office has spent four years pretending neither exists.\"" },
  { id: "edo", n: "Reanimating the village's dead", sev: 9, rare: true, ranks: ["Special Jonin", "Jonin", "ANBU", "Jonin Commander"],
    line: "pulled the village's own dead out of the ground to fight, using living people as the cost",
    pros: ["Four graves in the shinobi cemetery are empty and four of those people were seen walking.", "The sacrifices were prisoners signed out of the cells on their authority.", "The scroll was signed out of the forbidden vault with their seal on the ledger."],
    def: ["The graves were emptied by an enemy reanimator during the war, which is documented.", "The prisoners were transferred on a departmental order, not a personal one.", "The vault ledger has their seal on forty entries and that is what a vault ledger looks like."],
    guilty: "\"You buried the best people this village ever had and then asked the rest of us to hold the line without them.\"",
    clean: "\"An enemy did that. You all watched an enemy do that. And now the war is over you need somebody closer to hand.\"" },
  { id: "gates", n: "Opening the gate to an invading army", sev: 9, rare: true, ranks: ["Jonin", "ANBU", "Jonin Commander", "Kage"],
    line: "gave away the defence seals and let an army walk into the village",
    pros: ["The northern seals were down before the first enemy was sighted, and they held the keys.", "The invading force moved as though it had the wall plans, because it had the wall plans.", "They were not at their post and have never said where they were."],
    def: ["The seals had failed twice that year and the engineer's reports are in the file.", "The wall plans are held in four places and one of them is a foreign embassy.", "They were not at their post because they were pulled off it by an order nobody can now produce."],
    guilty: "\"The village was going to be taken by somebody. I chose who, and I chose the one that would leave a village standing.\"",
    clean: "\"An order pulled me off that wall. Find the order. Somebody in this room knows exactly where it is.\"" },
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
    style: "The ghost execution", secret: true, burn: true,
    where: "in a chamber under the roots of the village that is not on any plan of it",
    by: "a masked team from their own department, none of whom will ever be named",
    log: [
      "There was no hall and no hearing that anybody can point to. They were taken down under the roots of the village, into a chamber that is not on any plan of it.",
      "The executioners were masked and from their own department. Nobody in that room saw another face, including yours.",
      "Hunter-nin took the body before it had finished cooling and burned it with a Fire Style technique developed for exactly this. There was no blood left, and no hair, and nothing for a Yamanaka or a grave-robber or a foreign buyer to read.",
    ],
    after: "The agent simply stops appearing on the active roster. The village is never told there was an execution, because the village was never told there was an agent.",
  },
  "Jonin": {
    style: "The high-security execution", secret: false, burn: true, witnesses: true, suppress: true,
    where: "inside a sealed military facility with the clan heads required to attend",
    by: "the village's own executioner, under barrier jutsu",
    log: [
      "Their chakra was suppressed first, with sealing tags and a barrier team standing by. You do not walk a jonin into a room and hope.",
      "It was done inside a sealed facility with the clan heads and the military command required to be in it. They were required because the point of them being there was that they should have to watch.",
      "Hunter-nin cremated the body under guard. An elite jonin's techniques and whatever is in their blood do not leave the village in a coffin.",
    ],
    after: "It was not public. Everybody knew by evening.",
  },
  "Special Jonin": {
    style: "The high-security execution", secret: false, burn: true, suppress: true,
    where: "inside a sealed military facility",
    by: "the village's own executioner, under barrier jutsu",
    log: [
      "Chakra suppressed, barrier team in the room, and a specialist's death done by specialists.",
      "Hunter-nin burned the body afterwards. A special jonin is a narrow and very deep set of skills plus whatever classified work they were attached to, and none of that leaves the village.",
    ],
    after: "The Kage's office posted the finding and not the method, which is the most anybody gets.",
  },
  "Chunin": {
    style: "The formal disciplinary execution", secret: false, burn: false, strip: true, family: true,
    where: "inside the prison walls, before a panel and a division commander",
    by: "the prison's own executioner",
    log: [
      "They were stripped of the flak jacket and the headband in front of the panel first. That part takes longer than people expect and is meant to.",
      "It was quick and it was procedural, which is what a chunin's execution is: the regular ranks being shown that the regular rules are real.",
      "A sensor went over the body for seals and tracking marks and found none, so it was released to the family for a private burial.",
    ],
    after: "There will be a funeral with nobody official at it.",
  },
  "Genin": {
    style: "The reluctant execution", secret: true, burn: false, family: true, shame: true,
    where: "quietly, inside the prison, with almost nobody told",
    by: "their own squad leader, who asked to do it rather than let a stranger",
    log: [
      "Their own jonin squad leader asked to carry it out rather than let a stranger do it. You let them. They did not thank you.",
      "It was done quietly and the village was not told, because a village that executes its children has to explain how it got children into that position.",
      "The body went home to the parents. The family keeps the name and the name keeps the stain, which is a sentence of its own on people who did nothing.",
    ],
    after: "Somewhere in the Kage's office a file was opened on how a fourteen-year-old got that far without one person stopping it. It will not be finished.",
  },
  "Academy Student": {
    style: "The reluctant execution", secret: true, burn: false, family: true, shame: true,
    where: "quietly, with almost nobody told",
    by: "somebody who volunteered so that it would not be given to somebody who wanted it",
    log: [
      "There is no procedure for this rank because the procedure assumes a soldier. Somebody volunteered so that it would not fall to somebody who wanted it.",
      "The body went home. The Academy has not commented and will not.",
    ],
    after: "Two instructors resigned within the month and neither gave a reason.",
  },
};

export const executionOf = (rank) => EXECUTIONS[rank] || EXECUTIONS["Jonin"];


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
    P(L, "The Yamanaka went in. It took four days and they came out with all of it: " + (ch ? ch.n.toLowerCase() : "the whole thing") + ", exactly as charged, and " + (cs.network.length === 1 ? "one other name" : cs.network.length + " other names") + ": " + joinList(cs.network) + ".", "e");
    P(L, "Every tunnel, every bought guard, every middleman. The border is worth something again, which it was not this morning.", "g");
    return cs.network;
  }
  P(L, "The Yamanaka went in and found nothing, because there was nothing in there to find. They did not do it.", "b");
  P(L, "Four days of somebody walking through the inside of an innocent person's head. They will not be the same and the file will not say why.", "b");
  return [];
}


/* ---- the third drawer of the ordinary docket ----
   Twenty-four charges was enough that a long career on the bench started to
   hear the same five cases in rotation. These are the rest of what a village
   actually puts in front of a court. */
export const CHARGES_MORE2 = [
  { id: "exams", n: "Cheating the Chunin Exams", sev: 2, ranks: ["Genin", "Chunin"],
    line: "passed the written paper with answers that were not theirs to have",
    pros: ["Their paper matches the proctor's key down to a crossed-out mistake the key also has.", "A proctor has been dismissed and named them in the dismissal hearing.", "They finished the paper in eleven minutes and cannot explain question four now."],
    def: ["The first test is designed to be cheated on, and the proctors say so in the briefing.", "The proctor who named them was dismissed for lying and has named six people since.", "They cannot explain question four because question four was about a technique they have never seen."],
    guilty: "\"Everybody in that room was cheating. I was just the one who was good at it.\"",
    clean: "\"I sat that paper honestly and failed it the year before. Ask to see that one.\"" },
  { id: "answers", n: "Selling Academy exam answers", sev: 3, ranks: ["Chunin", "Special Jonin"],
    line: "sold the graduation exam to children whose parents could afford it",
    pros: ["Nine graduates this year cannot perform the clone they were graded on.", "Their instructor's key has been copied and the copy is in a family's house.", "Their account took nine deposits in the week before the exam."],
    def: ["The key is kept in a drawer that four instructors and a cleaner open daily.", "The nine graduates have since been retested and six of them passed.", "The deposits are private tutoring fees, which are legal and declared."],
    guilty: "\"Those children were going to be killed on their first C-rank regardless. I made some money off a system that was already doing that.\"",
    clean: "\"I tutor. I have tutored for eight years. Half the jonin in this village learned the clone from me for money.\"" },
  { id: "drunk", n: "Drunk on watch", sev: 3, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "was on the wall that night and in no condition to see anything come over it",
    pros: ["The relief found them asleep with a bottle, and the wall section they held is where the intruders came in.", "Two civilians saw them in a bar with forty minutes of their shift left.", "They failed the medics' check an hour after being relieved."],
    def: ["The intruders came in over a section two hundred yards from theirs.", "The bar is where the rotation hands over and they were meeting their relief.", "The medics' check was run on the wrong person and the log has the wrong name."],
    guilty: "\"Eleven nights straight. You try eleven nights on that wall without something to get you through the twelfth.\"",
    clean: "\"I was tired. I was not drunk. Check the wall log for who was actually on the north section.\"" },
  { id: "duel", n: "An unsanctioned duel", sev: 4, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "settled a grievance with another shinobi by fighting them, and the other one did not get up",
    pros: ["The other party is in the hospital with an injury the medics describe as deliberate.", "It was arranged in advance, in writing, and the writing survives.", "Four people watched and nobody stopped it, because they were told not to."],
    def: ["The other party arranged it, in writing, and the writing is in their hand.", "It was a spar that went wrong, and spars go wrong every week in this village.", "The other party is awake and has refused to give evidence against them."],
    guilty: "\"He knew what he was saying about my brother. He knew what would happen when he said it.\"",
    clean: "\"We spar every week. He slipped. I carried him to the hospital. That is the whole of it.\"" },
  { id: "clansecret", n: "Leaking a clan's secret technique", sev: 5, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "taught a technique their clan has held for three hundred years to somebody outside it",
    pros: ["A shinobi of another house performed it in the exams, and nobody outside the clan could have taught them.", "They were paid, and the payment is in the other house's accounts.", "The clan elders have brought it themselves, which they have never done before."],
    def: ["The technique was published in a war-era manual the Kage's office itself released.", "The other shinobi's mother was of the clan and taught her own child, which clan law permits.", "The elders brought it because the defendant voted against them in council."],
    guilty: "\"A technique that can save lives sat in a locked room for three hundred years. I unlocked the room.\"",
    clean: "\"That technique is in a manual in the library. Go and get it. It is on the third shelf.\"" },
  { id: "heir", n: "Abducting a clan heir", sev: 7, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "took a clan's heir out of the compound at night, and the heir has not been fully accounted for since",
    pros: ["The heir was found at the border with them, sedated, heading toward a country that wants that bloodline.", "The compound's guard was drugged with something they had signed out.", "They had been in that country three times that year on no mission anybody can find."],
    def: ["The heir went willingly, and says so, and is sixteen.", "The sedative was issued to half their squad for a mission that week.", "The three trips were black missions and the Kage's office will not confirm them in a court."],
    guilty: "\"Somebody offered me enough to buy my mother out of debt twice over. The child was not going to be hurt.\"",
    clean: "\"She asked me to take her out. She is sixteen and she asked me, and I was trying to talk her out of it at that border.\"" },
  { id: "forgery", n: "Forging the Kage's seal", sev: 6, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "put the Kage's seal on an order the Kage never gave",
    pros: ["An order moved a squad, and the Kage's office has no record of issuing it.", "The seal impression has a flaw the real seal does not have.", "A seal-carver in the lower market has identified them as a customer."],
    def: ["Orders under the Kage's seal are applied by six clerks and one of them has gone missing.", "The flaw is in the wax, not the seal, and the wax is the Kage's own.", "The seal-carver has identified four other people as customers this month."],
    guilty: "\"The order was right. Ask the squad whether it was right. I just did not have time to wait for the Kage's office to agree.\"",
    clean: "\"I have never been inside the room where that seal is kept. Check who has.\"" },
  { id: "contract", n: "Stealing a summoning contract", sev: 5, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "took a summoning scroll that was not theirs and signed it in their own blood",
    pros: ["The scroll went missing from a dead jonin's effects and turned up with their name freshly on it.", "The summons have been seen answering them and the summons are not happy about it.", "The family of the dead jonin has brought the charge."],
    def: ["The dead jonin left it to them in a letter, and the letter is in the file.", "Summoning contracts choose, and this one chose.", "The family wanted to sell the scroll and had no right to."],
    guilty: "\"He was dead. The scroll was going to go into a vault. The toads deserved somebody who was going to use them.\"",
    clean: "\"He gave it to me. He was my sensei. Read his letter.\"" },
  { id: "arson", n: "Setting fire to the village", sev: 4, ranks: ["Academy Student", "Genin", "Chunin"],
    line: "started a fire that took a block of the lower village before it was put out",
    pros: ["The fire started in three places at once, and fire does not do that on its own.", "They were seen running from the second site with their hands burned.", "They have a grievance with the landlord of every building that went up."],
    def: ["The three sites share a gas line the village has known about for years.", "Their hands were burned because they went into the second building for a family.", "Half the district has a grievance with that landlord, which is why the district is on fire in the first place."],
    guilty: "\"Those buildings killed eleven people over the winter with the cold. I killed none with the fire.\"",
    clean: "\"I went into the fire. I did not start it. There is a family alive who will tell you which way I was running.\"" },
  { id: "custody", n: "Killing a prisoner in custody", sev: 6, ranks: ["Chunin", "Jonin", "ANBU"],
    line: "killed a prisoner in the cells who had not yet been tried",
    pros: ["The prisoner was due to testify against a clan the next morning.", "They were the only guard on that corridor between midnight and dawn.", "The death is being recorded as a fall down stairs in a cell block with no stairs."],
    def: ["The prisoner attacked them with a smuggled blade and the blade is in evidence.", "Two other guards had keys to that corridor that night.", "They reported the death themselves within minutes."],
    guilty: "\"That man killed six children and was going to trade his way out of it by morning. I saved you a hearing.\"",
    clean: "\"He came at me with a blade I had searched him for twice. Somebody gave it to him after I searched him.\"" },
  { id: "fightring", n: "Running an illegal fight ring", sev: 4, ranks: ["Chunin", "Special Jonin"],
    line: "took bets on genin fighting each other in a basement for money",
    pros: ["A genin is in the hospital with injuries from a fight nobody sanctioned.", "The ledger of bets is in their handwriting.", "Nine genin have admitted to fighting and named them as the organiser."],
    def: ["The genin arranged the fights themselves and they were only ever a spectator.", "The ledger belongs to a civilian bookmaker who has fled.", "The nine genin were told they would be expelled unless they named somebody."],
    guilty: "\"Those children were going to fight anyway. At least in my basement somebody was there to stop it.\"",
    clean: "\"I went to stop it. I was the one who stopped it. Ask which adult came down those stairs and shut it down.\"" },
  { id: "throw", n: "Throwing a mission for money", sev: 5, ranks: ["Genin", "Chunin", "Jonin"],
    line: "let a mission fail on purpose because somebody paid them to",
    pros: ["The escort was ambushed at the only point on the route where their position was out of sight.", "Their share of a foreign merchant house's profits rose the same season.", "The client is dead and their family is in the hall."],
    def: ["The ambush point was chosen by the mission desk, not by them.", "The merchant house payments are dividends from shares their grandfather bought.", "They took two wounds trying to reach the client."],
    guilty: "\"The client was selling weapons to both sides. I let a war be one shipment shorter.\"",
    clean: "\"I have the scars from that road. Look at them before you look at my accounts.\"" },
  { id: "hoard", n: "Hoarding rations during a famine", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "kept back village rations during the hungry winter and sold them on",
    pros: ["Their storehouse had a full season's grain in it when the district was starving.", "Three families died in the street outside it.", "The ration office's count was short by exactly the amount found."],
    def: ["The storehouse was a strategic reserve they were ordered to hold, in writing.", "They opened it the day the order was rescinded and the date is in the file.", "The ration count was short across four districts, not one."],
    guilty: "\"The army needed to eat first. That was the order and I am the one who carried it out.\"",
    clean: "\"I was ordered to hold it. I held it. I opened it the hour I was allowed to.\"" },
  { id: "harbour", n: "Hiding a missing-nin", sev: 5, ranks: ["Genin", "Chunin", "Special Jonin", "Jonin"],
    line: "kept a listed missing-nin in their house and fed them for a month",
    pros: ["The missing-nin was taken out of their cellar by hunter-nin.", "They lied to two patrols about who was staying with them.", "The missing-nin has named them as the reason they came back."],
    def: ["The missing-nin is their brother and was dying.", "They were going to hand him over once he could walk, and there is a letter to the Kage's office saying so, undelivered.", "The missing-nin has named everybody he has ever met."],
    guilty: "\"He is my brother. Arrest me for it every day and I will do it every day.\"",
    clean: "\"I wrote to the Kage's office. The letter is in my desk. Nobody came to collect it.\"" },
  { id: "dignitary", n: "An unsanctioned assassination", sev: 7, ranks: ["Jonin", "ANBU"],
    line: "killed a foreign official on a trip nobody at the Kage's office authorised",
    pros: ["A minister of a neighbouring country is dead and the wound is a technique taught here.", "They were out of the village the week it happened with no mission on file.", "The neighbouring country has sent a formal protest naming them."],
    def: ["The technique is taught in three villages and was used in two wars.", "They were out of the village on leave, visiting family, as filed.", "The protest names them because they were the last foreign shinobi the minister met with."],
    guilty: "\"That man was going to start a war. You are all alive this year because I did something you would not sign.\"",
    clean: "\"I was at my mother's. She will tell you. So will the three people who were at her table.\"" },
  { id: "genjutsu", n: "Using genjutsu on civilians for profit", sev: 4, ranks: ["Chunin", "Special Jonin"],
    line: "put civilians under genjutsu and had them sign things they would never have signed",
    pros: ["Four deeds transferred to them in a year, from owners who remember nothing of signing.", "A sensor found residue on one of the owners a week after.", "They have no legitimate source for the money they now have."],
    def: ["The deeds were bought at a fair price and the money was paid.", "The residue is from a medical genjutsu used in the hospital.", "The owners have family who want the land back and are prepared to say anything."],
    guilty: "\"They were going to sell to somebody. I simply skipped the part where they argued.\"",
    clean: "\"I paid for every one of those. The receipts are in the file and I signed them in front of a notary.\"" },
  { id: "vote", n: "Tampering with a council vote", sev: 6, ranks: ["Jonin", "Jonin Commander"],
    line: "bought, frightened or forged their way to a council result",
    pros: ["Three elders changed their votes overnight and one of them has since resigned.", "A ballot was cast in the name of an elder who was in the hospital.", "Two elders have described being visited the night before."],
    def: ["Elders change votes overnight every session; it is called lobbying.", "The hospitalised elder cast a proxy vote, which the rules permit.", "The visits were social, and they are old friends."],
    guilty: "\"Half this council has been bought since before I was born. I simply outbid them once.\"",
    clean: "\"I lobbied. That is legal. If lobbying is a crime then empty the council chamber.\"" },
  { id: "crypt", n: "Robbing a clan crypt", sev: 6, ranks: ["Chunin", "Special Jonin", "ANBU"],
    line: "went into a clan crypt and came out with something that was buried with the dead",
    pros: ["The crypt was opened with a seal-breaker only three departments have.", "Eyes are missing from two of the interred and one of those pairs has been sold.", "They were seen near the crypt the night it was opened."],
    def: ["The seal-breaker's log shows it in the department's safe that night.", "The eyes were taken decades ago, before the defendant was born.", "They walk past the crypt every night; it is on their way home."],
    guilty: "\"The dead do not need them. The living were paying well for them.\"",
    clean: "\"I live on that road. I have walked past that crypt every night for twelve years.\"" },
  { id: "blackmail", n: "Blackmailing a council elder", sev: 5, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "held something over an elder and made the elder pay for it, every month, for years",
    pros: ["The elder has come forward and brought four years of ledgers.", "The payments stop the week they were arrested.", "What they held is real and they have admitted to having it."],
    def: ["The elder was paying a debt, and the debt is in writing.", "The payments stopped because the debt was paid.", "They admitted to having the information; they never admitted to using it."],
    guilty: "\"I know what he did to my squad. He pays me every month to not tell you. Now I have told you anyway.\"",
    clean: "\"He owed me money. He paid it back. Look at the loan agreement, it is in his handwriting.\"" },
  { id: "map", n: "Negligence that cost a squad", sev: 4, ranks: ["Chunin", "Special Jonin", "Jonin"],
    line: "sent a squad out on a route they had not checked, and the route killed them",
    pros: ["The map they issued was ten years out of date and they had the new one on their desk.", "Four people are dead at a crossing that washed out two springs ago.", "They were warned about that crossing in writing by the squad leader."],
    def: ["The map was the only one the Kage's office issued; the new one had not been approved.", "They were told the crossing was repaired and the repair was signed off.", "The squad leader's warning arrived the day after the squad left."],
    guilty: "\"I had forty missions that week. I did not check that one. That is the truth and it is not an excuse.\"",
    clean: "\"The crossing was signed as repaired. Ask who signed it. It was not me.\"" },
];


/* ---- how it came to be in front of you ----
   The same charge arriving the same way every time is most of why the docket
   reads like a rota. Every case now arrives by some particular road, and the
   road is shown in the hall. */
export const HOW_TO_COURT = [
  "A squadmate filed it, and asked for a transfer the same afternoon.",
  "It came in as an anonymous letter under the clerk's door, in handwriting nobody has matched.",
  "An audit found it. Nobody was looking; the auditors were checking something else.",
  "They were caught in the act by a patrol that was not supposed to be on that street.",
  "A civilian walked into the Kage's office and would not leave until somebody wrote it down.",
  "It surfaced during somebody else's trial, when that defendant traded a name for a lighter sentence.",
  "ANBU handed it over sealed, with a note saying they would prefer a court did this one.",
  "Their own clan brought it, which the clan has never done before and will not explain.",
  "A foreign village complained formally, and the Kage's office needs to be seen doing something.",
  "They turned themselves in. Nobody in the hall knows what to do with that.",
  "A dying jonin named them in the hospital, in front of two medics and a chaplain.",
  "The mission desk flagged it after the fourth report in a row did not add up.",
  "A sensor on the wall caught chakra where there should not have been any.",
  "Their own sensei brought it, and asked to sit at the back while it was heard.",
  "A rival brought it. Everybody knows it is a rival. That does not make it untrue.",
  "Their spouse brought it, and has not been home since.",
  "An Academy student saw something and told an instructor, who could not leave it alone.",
  "It came up in the Yamanaka wing, from a prisoner's memory rather than any witness.",
  "The daimyo's office forwarded it with no covering letter at all.",
  "A merchants' guild brought it, with a ledger and three advocates.",
  "It was in the Shinobi Times before it was on the docket.",
  "A hunter-nin brought them in from the border, which is not normally how anything starts.",
  "An elder raised it in council, and the council voted to send it here rather than deal with it.",
  "It has been sitting in a drawer for four years and somebody finally opened the drawer.",
];


/* how the defendant said what they said — the same answer reads differently
   out of a different face */
export const DEMEANOUR = [
  "They said it to the floor.", "They said it straight to you, and did not blink.",
  "They said it to the back of the hall, where their family was.", "They said it quietly enough that the clerk asked them to repeat it.",
  "They laughed once before saying it, and nobody else did.", "They had clearly said it to themselves a hundred times already.",
  "Their hands did not stop moving the whole time.", "They looked at their advocate before answering, and their advocate looked away.",
  "They said it as though they were reading it off a wall.", "They were crying and did not seem to notice.",
  "They stood to say it, which nobody had asked them to do.", "They said it and then sat down before you had dismissed them.",
];


export const ALL_CHARGES = CHARGES.concat(CHARGES_MORE).concat(CHARGES_MORE2).concat(CHARGES_EXTREME);


export const SENTENCES = [
  { id: "dismiss", n: "Dismiss the case", sev: 0, d: "No charge to answer. They walk out with the record wiped.", free: true },
  { id: "acquit", n: "Acquit", sev: 0, d: "Heard, found not proven, and that is on the record too.", free: true },
  { id: "suspend", n: "Suspended sentence", sev: 1, d: "Nothing today. Two years hanging over them, and if they come back through that door it is doubled.", free: true, suspended: true },
  { id: "fine", n: "A fine and a mark on the file", sev: 1, d: "Money and a line in their record that follows them to every posting.", free: true },
  { id: "probation", n: "Probation under an officer's watch", sev: 2, d: "Three years of somebody signing for them every month. No field work, no travel, no privacy.", free: true, probation: true },
  { id: "reserve", n: "Reduced to the reserve list", sev: 2, d: "Off the active roll and onto the list nobody is ever called off. A career ended without a cell.", reserve: true },
  { id: "strip", n: "Strip them of rank", sev: 2, d: "Back down the roll, publicly, and everybody they trained under knows by evening." },
  { id: "labour1", n: "One year's hard labour", sev: 2, years: 1, d: "A short one. The quarries until next winter and then back to whatever is left of their life.", labour: true },
  { id: "labour", n: "Two years' hard labour", sev: 3, years: 2, d: "Not the cells. The quarries, the wall, the drainage under the village.", labour: true },
  { id: "house", n: "House arrest", sev: 3, years: 5, d: "Five years inside their own walls with a guard on the gate. No cell, no quarry, no visitors the Kage's office has not approved. What a village gives somebody it cannot quite bring itself to lock up.", house: true },
  { id: "labour5", n: "Five years' hard labour", sev: 4, years: 5, d: "Five years of the quarries. People come out of that unable to stand straight and unable to go back to the work they were trained for.", labour: true },
  { id: "labour10", n: "Ten years' hard labour", sev: 6, years: 10, d: "Ten years on the wall and under it. Most of a working life, spent, and the village gets the wall.", labour: true },
  { id: "penance", n: "The penal unit", sev: 4, years: 4, d: "Four years in the units that go first and are not replaced. Fewer than half come back.", penal: true },
  { id: "p5", n: "Five years", sev: 4, years: 5, d: "Long enough that the people they graduated with will be jonin when they come out." },
  { id: "p10", n: "Ten years", sev: 5, years: 10, d: "Long enough to come out to a village that has rearranged itself without them." },
  { id: "p15", n: "Fifteen years", sev: 6, years: 15, d: "They go in knowing roughly who will still be alive when they come out, and it is not many." },
  { id: "seal", n: "Chakra sealed, then prison", sev: 7, years: 15, d: "Fifteen years, and they come out unable to do the only thing they were ever taught.", seal: true },
  { id: "p25", n: "Twenty-five years", sev: 7, years: 25, d: "A sentence nobody serves all of. They either die inside it or leave through a hole." },
  { id: "clanhand", n: "Hand them to their clan", sev: 4, d: "Their house deals with it under its own law. You will not be told what that turned out to mean.", clanhand: true },
  { id: "memory", n: "Their memory of it sealed", sev: 6, d: "They keep their rank, their life and their name, and lose the part of themselves that did it. Nobody agrees whether this is mercy.", wipe: true },
  { id: "combat", n: "Trial by combat", sev: 5, d: "The old way. They fight, and if they are still standing the charge is answered. You are the one standing across from them.", combat: true },
  { id: "exile", n: "Exile: struck from the roll", sev: 6, d: "Out of the gate with nothing. They are a missing-nin by nightfall, and they will remember who said it.", exile: true },
  { id: "vault", n: "The Iron Vault", sev: 8, d: "Under Tetsu, three rings deep, with a Kage-level warden who has not lost a prisoner in thirty years. Where the five send the people none of them can hold.", vault: true },
  { id: "blood", n: "The Blood Prison", sev: 8, years: 99, d: "Hozuki Castle. The sentence has no number on it and nobody has ever been released from it by a court.", hard: true },
  { id: "life", n: "Life, no appeal", sev: 8, years: 99, d: "The cells under the Kage's office until they stop. No appeal means no appeal." },
  { id: "anbuhand", n: "Hand them to ANBU", sev: 8, d: "Out of your hall and into a department that does not file. There is no register entry for this and there never will be.", vanish: true },
  { id: "death", n: "Execution", sev: 9, d: "Carried out by the village, in the village's name, which from today means partly in yours.", death: true },
];


/* ---- riders ----
   A sentence on its own is a blunt thing. Hard labour and stripped of rank are
   two different decisions and a court makes both of them in the same breath, so
   they are two different controls. Every rider adds to what you took off the
   person, which is counted against what the case was actually worth. */
export const RIDERS = [
  { id: "rlabour", n: "and hard labour", d: "Not the cells. The quarries, the wall, and the drainage under the village, every day of it.", sev: 1,
    ok: (sen) => !!sen.years && !sen.hard },
  { id: "rstrip", n: "and strip them of rank", d: "Down the roll, publicly, on top of whatever else you just said.", sev: 1,
    ok: (sen, cs) => !sen.free && cs.rank !== "Civilian" && cs.rank !== "Academy Student" },
  { id: "rseal", n: "and seal their chakra", d: "They keep their life and lose the only thing anybody ever trained them to do.", sev: 2, seat: 1,
    ok: (sen) => !sen.free && !sen.wipe },
  { id: "rfine", n: "and a fine against everything they hold", d: "The village takes the house, the land and whatever is in the account.", sev: 1,
    ok: (sen) => !sen.death },
  { id: "rbar", n: "and barred from ANBU and field command for life", d: "They may serve. They will never again be given anybody to lose.", sev: 1,
    ok: (sen, cs) => cs.rank !== "Civilian" && cs.rank !== "Academy Student" },
  { id: "rclan", n: "and struck from the clan register", d: "Their house is told to remove the name. Their house will remember who told them to.", sev: 1,
    ok: (sen) => !sen.free },
  { id: "rbook", n: "and the name published in the Bingo Book", d: "Every village on the continent gets the file. There is no quiet life after this one.", sev: 1,
    ok: (sen) => !sen.free },
  { id: "rexile", n: "and exile on release", d: "They serve every year of it and then they are walked to the gate anyway.", sev: 2, seat: 1,
    ok: (sen) => !!sen.years && sen.years < 99 },
  { id: "rfamily", n: "and the family's stipend stopped", d: "The people who did not do it stop being paid for the person who did.", sev: 2,
    ok: (sen) => !sen.free },
];

export const riderSev = (ids) => (ids || []).reduce((a, id) => a + ((RIDERS.find((r) => r.id === id) || {}).sev || 0), 0);


/* ---- the other names on the page ----
   A conspiracy against the seat is a document with signatures on it, and the
   people on it did different things. The one who wrote it and the one who
   carried the letters are not the same case and should not get the same
   sentence, so each co-conspirator is tried on their own part. */
export const CONSPIRACY_ROLES = [
  { id: "drafter", n: "drafted the document", sev: 9, odds: 88, ranks: ["Jonin", "Jonin Commander"],
    line: "wrote the document the others signed, in their own hand, across several drafts that were found" },
  { id: "squads", n: "moved the ANBU squads", sev: 8, odds: 84, ranks: ["ANBU", "Jonin Commander"],
    line: "moved two ANBU squads on the night without any order from the Kage's office" },
  { id: "signer", n: "signed it", sev: 6, odds: 86, ranks: ["Jonin", "Special Jonin", "ANBU"],
    line: "put their name to the document knowing what it was for" },
  { id: "silent", n: "knew and said nothing", sev: 4, odds: 62, ranks: ["Jonin", "Special Jonin", "Chunin"],
    line: "was told what was being planned and did not report it to anybody" },
  { id: "courier", n: "carried the letters", sev: 3, odds: 70, ranks: ["Chunin", "Special Jonin"],
    line: "carried the correspondence between the signatories and never opened any of it, or so they say" },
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
  } else if (onRoll.length && roll(72)) {
    const r = pick(onRoll);
    who = { name: r.name, rank: r.rank, age: r.age, pw: r.pw, rollId: r.id };
  }
  if (!who) { const [from, lo, hi] = STRANGER[rank] || STRANGER.Chunin, age = rr(from, from + (from < 12 ? 5 : 26)); who = { name: freshName(c, null), rank, age, pw: Math.min(rr(lo, hi), mostAt(age)) }; }
  const truth = roll(62);
  b.caseNo = (b.caseNo || 0) + 1;
  const out = {
    no: b.caseNo, year: c.year, name: who.name, rank: who.rank, age: who.age, pw: who.pw,
    rollId: who.rollId || null, kage: !!who.kage, anbu: !!who.anbu, named: who.named || null,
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
     say so, and a court has always counted that in their favour. */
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
  { who: "The Kage's office", want: "free", txt: "The Kage's office has let it be known that a conviction here would be inconvenient in a year it cannot afford inconvenience." },
  { who: "The Kage's office", want: "convict", txt: "The Kage's office wants this one finished and wants it finished publicly." },
  { who: "The council", want: "free", txt: "Two of the elders have found reasons to be in the corridor outside." },
  { who: "The clans", want: "convict", txt: "The clans have sent somebody to sit at the back with their arms folded, which is the whole message." },
  { who: "ANBU", want: "free", txt: "ANBU has requested the file be sealed and the request came back before you asked for it." },
  { who: "The families", want: "convict", txt: "The families of the dead are outside the hall and they have been outside the hall since dawn." },
  { who: "The daimyo", want: "convict", txt: "A clerk of the daimyo is taking notes at the side and not pretending otherwise." },
  { who: "Nobody", want: null, txt: "Nobody has leaned on this one. It is you, the file, and whoever is in the dock." },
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
      P(L, pr.name + " has been taken out of the Blood Prison by people who were not breaking in so much as collecting. Everything they know about this village left with them.", "b");
      newsItem(c, "A " + pr.rank.toLowerCase() + " of " + homeName(c) + ", held at Hozuki Castle under a sentence from its own court, is no longer at Hozuki Castle. The Hidden Grass says the paperwork is in order.", "WAR", true);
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
      P(L, pr.name + " is out of the cells. They did not go through the gate and nobody saw which way they went.", "b");
      newsItem(c, pr.name + " has escaped custody in " + homeName(c) + ", " + pr.served + " years into a sentence handed down by " + (c.name || "the bench") + ". The hunter-nin have been given the file.", "NOTICES", true);
      return;
    }
    if (pr.age && roll(pr.age > 58 ? 7 : 2)) {
      pr.status = "died"; pr.out = c.year;
      P(L, pr.name + " died in the cells, " + pr.served + " years into " + (pr.years >= 99 ? "a life sentence" : pr.years + " years") + ".", "b");
      return;
    }
    if (pr.left <= 0) {
      pr.status = "released"; pr.out = c.year;
      if (pr.named) c.held = (c.held || []).filter((x) => x !== pr.named);
      if (pr.exileAfter) {
        pr.status = "exiled"; 
        b.exiledList = (b.exiledList || []).concat([{ name: pr.name, rank: pr.rank, pw: pr.pw, why: pr.charge.toLowerCase(), since: c.year, grudge: cl(60 + pr.unjust * 15, 20, 100) }]);
        P(L, pr.name + " finished " + pr.served + " years and was walked straight from the cell to the gate, because that is what you ordered.", "b");
      }
      const bitter = pr.unjust >= 2;
      if (bitter) b.grudges = (b.grudges || []).concat([{ name: pr.name, rank: pr.rank, why: "served " + pr.served + " years for something they did not do", since: c.year, pw: pr.pw }]);
      P(L, pr.name + " has finished " + pr.served + " years and walked out of the gate. " + (bitter ? "They did not do it, and they know you know." : "They did not look up."), bitter ? "b" : "n");
    }
  });
  /* the squads that went out after the ones who made it over the border */
  (b.hunts || []).forEach((h) => {
    if (h.done) return;
    h.years += 1;
    const odds = cl(26 + h.years * 9 - (h.pw || 60) / 5, 6, 76);
    if (roll(odds)) {
      h.done = true; h.out = c.year; h.result = "killed";
      (c.booked || []).forEach((x) => { if (x.name === h.name) x.dead = true; });
      P(L, "The hunter-nin found " + h.name + ". It took " + h.years + " year" + (h.years === 1 ? "" : "s") + " and two countries, and what came back was a confirmation and the property, not a body.", "g");
      newsItem(c, h.name + ", listed S-rank out of " + homeName(c) + ", has been killed in foreign territory. The country it happened in has lodged a protest that everybody expects to go nowhere.", "OBITUARIES", true);
      return;
    }
    if (roll(7)) {
      h.done = true; h.out = c.year; h.result = "lost";
      P(L, "The squad that went after " + h.name + " has not reported in eleven months. The department has stopped describing them as overdue.", "b");
      b.loose = (b.loose || []).concat([{ name: h.name, rank: h.rank, charge: h.charge, grudge: 85, since: c.year, pw: h.pw }]);
      return;
    }
    if (h.years >= 9) {
      h.done = true; h.out = c.year; h.result = "cold";
      P(L, h.name + "'s file has gone cold. The order stands, but nobody is working it.", "n");
      b.loose = (b.loose || []).concat([{ name: h.name, rank: h.rank, charge: h.charge, grudge: 70, since: c.year, pw: h.pw }]);
    }
  });
  /* somebody you exiled or somebody who got out comes back for you */
  const hunters = (b.loose || []).concat(b.exiled || []);
  if (hunters.length && roll(9)) {
    const h = pick(hunters);
    b.incoming = { name: h.name, rank: h.rank, pw: h.pw || 60, why: h.why || h.charge || "a sentence you passed", grudge: h.grudge || 60 };
    P(L, "A message reached you before the person did. " + h.name + " is in the country and is not hiding it.", "b");
    newsItem(c, "A name struck from " + homeName(c) + "'s roll has been seen inside its borders again. The bench that struck it has been advised to travel with people.", "NOTICES");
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
      P(L, "The clerk put one file down separately from the others and did not put it on the stack. " + nc2.name + ". " + (ch3 ? ch3.n + "." : ""), "e");
      newsItem(c, "A charge of " + (ch3 ? ch3.n.toLowerCase() : "something the court will not name") + " has been listed in " + homeName(c) + ". The hall will be closed to the public and the bench is " + (c.name || "unnamed") + ".", "THE COURTS", true);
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
          P(L, cs.name + " surrendered to the high bench this morning and resigned the seat in the same hour. The Daimyo accepted the resignation before noon, formally, in a letter nobody expected to be so short.", "e");
          if (nw) P(L, nw.name + " holds the seat now, as " + nw.title + ".", "n");
          newsItem(c, "THE " + word.toUpperCase() + " HAS SURRENDERED. " + cs.name + " walked into the Kage's office in " + homeName(c) + " and handed over a document naming themselves and others in a move against the seat. The resignation has been accepted by the Daimyo." + (nw ? " " + nw.name + " succeeds them." : ""), "THE COURTS", true);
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
        P(L, "A file was put in front of you this morning with the " + (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage + "'s name on the front of it. The clerk did not stay in the room.", "e");
        newsItem(c, "The high bench in " + homeName(c) + " has accepted a charge against the sitting " + (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage + ". No court in any village has done this before and nobody is certain it can be undone.", "THE COURTS", true);
      }
    }
  }
  if (b.docket.length) P(L, "The clerk has put " + b.docket.length + " case" + (b.docket.length === 1 ? "" : "s") + " on your docket for the year.", "n");
  /* a bench that is never wrong and a bench that is never lenient both get noticed */
  if (b.heard >= 5 && b.years % 4 === 0) {
    if (b.fair >= 74) newsItem(c, "The bench in " + homeName(c) + " has acquired a reputation nobody expected it to: people are asking to be tried there. " + c.name + " has heard " + b.heard + " cases.", "THE COURTS");
    else if (b.fair <= 26) newsItem(c, "Defence advocates in " + homeName(c) + " have begun asking for cases to be moved away from " + c.name + "'s court. The Kage's office has not answered them.", "THE COURTS");
  }
}
