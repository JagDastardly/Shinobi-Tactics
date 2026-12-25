/* The Iron Scales */
import "./vault.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { BEASTS, GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NAMED, eraIndex, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { chron, deed, echo } from "../world/chronicle.js";
import { kageDecide, remember, rememberVillage } from "../world/memory.js";
import { addTitle, villageExists } from "../world/kagelines.js";
import { beastLabel, revealBeast, vName2, there } from "../world/incidents.js";
import { P, cl, pick, randName, roll, rr } from "../core/helpers.js";
import { AKATSUKI_RINGS, bookName } from "../powers/arts.js";


/* ============================ THE IRON SCALES ============================
   Not on any path. Not on any menu. The Land of Iron has always been the one
   place the five would all agree to stand in, and Mifune has always kept a
   seat in the hall under Tetsu for somebody who belongs to none of them.
   You find the door, or you never know it was there.

   Unlike the village bench there is no single fairness bar. There are five
   pans, one per great nation, and each holds that nation's faith in you. Rule
   against a nation and its pan goes light; let it go light enough and it
   walks out, and a court that three nations have walked out of is not a court.
   Above them all sits the Land of Iron's own patience with you, which is what
   keeps you in the chair. */

export const IRON = "#9fb4c7";
           /* the colour of the hall: cold steel, not gold */
export const ironNations = (c) => GREAT_VILLAGES.filter((v) => there(c, v));


/* Mifune does not give advice. He says things, and you work out afterwards
   that they were advice. */
export const MIFUNE = [
  "A blade that favours the hand that paid for it is not a blade. It is a handle.",
  "The envoy who speaks longest has usually been sent to fill the time.",
  "Both of them are lying. The question is only which lie the world can live with.",
  "When two nations agree on a fact, check whether they are both afraid of the same thing.",
  "A treaty is a promise written by people who did not expect to keep it.",
  "Iron does not take sides. It only takes the shape it is struck into.",
  "The one who asks this hall for mercy has usually been merciful before. The one who asks for justice, usually not.",
  "Look at who is not in the room.",
  "The first account is the one they prepared. The second is the one they believe.",
  "A samurai who draws to settle an argument has already lost it.",
];


/* every case has two parties. a party is a nation (id) or something the world has no village for */
export const IRON_EXTERNAL = {
  iron: "the Land of Iron", toads: "the Toads of Mount Myoboku", snakes: "the Snakes of Ryuchi Cave",
  slugs: "the Slugs of Shikkotsu Forest", guild: "the Wave Country shipping guild", akatsuki: "the Akatsuki",
  dead: "the families of the reanimated dead", beast: "a tailed beast", daimyo: "a daimyo",
};

export const partyLabel = (p) => (p.id && VILLAGES.find((v) => v.id === p.id) ? VILLAGES.find((v) => v.id === p.id).name : p.label || IRON_EXTERNAL[p.ext] || "a party");


/* ---- the kinds of dispute the five bring to the one place none of them own ----
   right: which side the facts actually favour. for: evidence lines, keyed by the
   side they help. special: the ruling particular to this kind of case, and
   when it is the correct one. */
export const IRON_CASES = [
  { id: "border", nations: 2, w: 12,
    t: (a, b) => "The valley between " + a + " and " + b,
    sum: (a, b) => a + " and " + b + " both claim the same valley, and the stones marking it have been moved at least twice in living memory.",
    lines: {
      a: ["A survey sealed by both Kage forty years ago puts the line on the eastern ridge, which makes it theirs.", "The villagers in the valley pay their rice tax to them and always have.", "The other side's markers were cut this spring. The chisel marks are fresh."],
      b: ["The eastern ridge moved in the landslide of the Third War; the survey describes a ridge that is no longer there.", "Their dead are buried in that valley, going back further than the other village existed.", "The rice tax was extracted at swordpoint, and three farmers have testified to it."],
    },
    special: { id: "divide", n: "Divide the valley", d: "Draw a new line down the river. Neither gets all of it and both can say they won something.", fits: "both" } },
  { id: "envoy", nations: 2, w: 10,
    t: (a, b) => "The death of " + a + "'s envoy in " + b,
    sum: (a, b) => a + " says its envoy was murdered inside " + b + "'s walls. " + b + " says the envoy was caught doing something no envoy is sent to do.",
    lines: {
      a: ["The envoy held a sealed writ of passage, and it was found still sealed on the body.", "The only witnesses to the 'attack' are the guards who did the killing.", "The envoy's sealing kit was the diplomatic kind, not the kind you take a child with."],
      b: ["A child of the ruling clan was found drugged in the envoy's rooms.", "The envoy's escort crossed the border two days before the envoy did, which no escort does.", "The writ of passage covered the city, not the compound the envoy was found in."],
    },
    special: { id: "exchange", n: "Order a formal exchange of apologies", d: "No finding of guilt. Both Kage apologise in writing, in the same words, on the same day.", fits: "both" } },
  { id: "extradition", nations: 2, w: 9,
    t: (a, b) => a + " demands a missing-nin from " + b,
    sum: (a, b) => a + " wants a missing-nin handed over. " + b + " has been sheltering them, and says the charges are political.",
    lines: {
      a: ["The missing-nin killed a squad on the way out of the gate. The bodies were not political.", "They took a forbidden scroll with them and it has not been returned.", "Three other villages have the same name in their books."],
      b: ["The 'charges' were filed the day after the missing-nin testified against an elder.", "The squad they killed had been sent to kill them first, on no written order.", "They have lived quietly in a fishing town for nine years and taught its children to read."],
    },
    special: { id: "custody", n: "Take them into samurai custody", d: "Neither village gets them. The Land of Iron holds them until somebody brings the court a better case.", fits: "neither" } },
  { id: "host", nations: 2, w: 8, beast: true,
    t: (a, b, x) => "Custody of " + x,
    sum: (a, b, x) => a + " says " + x + " is theirs by birth and by the Kage's division. " + b + " holds the host now, and does not intend to give them back.",
    lines: {
      a: ["The division of the beasts at the first summit gave that one to them, and the treaty still stands.", "The host was born inside their walls to one of their own families.", "The other village took the host during a war that ended with no terms about it."],
      b: ["The host came over the border on foot, alone, at eleven, asking for somewhere safe.", "The original village sealed that beast into a child without the family's consent.", "The host has a family here now, and a squad, and has asked this court to be left where they are."],
    },
    special: { id: "choose", n: "Let the host choose", d: "It is the host's body and the host's life. Ask them, in this hall, in front of both envoys, and rule by the answer.", fits: "b" } },
  { id: "warcrimes", nations: 2, w: 7, war: true,
    t: (a, b) => a + " accuses " + b + "'s field commander",
    sum: (a, b) => "In the last fighting between them, a village of " + a + "'s civilians was burned. " + a + " names " + b + "'s field commander. " + b + " says it was an accident of war.",
    lines: {
      a: ["The order to burn it survives, in the commander's hand.", "There were no shinobi in the village, and the commander's own scouts had reported as much.", "Survivors describe the commander standing at the treeline watching."],
      b: ["The village was being used as a supply depot, and the stores were found in the ashes.", "The fire started from a Fire Style technique the accusing side's own jonin were using.", "The 'order' is on paper the commander's unit was not issued until a year later."],
    },
    special: { id: "both", n: "Find both armies at fault", d: "Nobody at that treeline behaved like a soldier. Name both commanders and bar both from field command.", fits: "both" } },
  { id: "reparations", nations: 2, w: 7,
    t: (a, b) => a + " v. " + b + ": the unpaid reparations",
    sum: (a, b) => b + " signed terms after the last war and has not paid a single instalment. " + a + " wants the court to compel it.",
    lines: {
      a: ["The terms are signed, sealed and witnessed by the Daimyo of both lands.", "The other side has built a new tower since the war ended, with money it says it does not have.", "Nine instalments are due and none have been paid."],
      b: ["The terms were signed under occupation with enemy shinobi in the council room.", "Half the sum was for damage the other side did to itself retreating.", "They have paid, in kind, in grain, during a famine, and have the receipts."],
    },
    special: { id: "halve", n: "Halve the debt and enforce the rest", d: "Rewrite the terms at half. Pay it, in full, on time, with the Land of Iron counting it.", fits: "both" } },
  { id: "ceasefire", nations: 2, w: 0, running: true,
    t: (a, b) => "A ceasefire between " + a + " and " + b,
    sum: (a, b) => a + " has come to the court asking for the fighting with " + b + " to stop. " + b + " has come to explain why it should not.",
    lines: {
      a: ["Their border towns have been evacuated twice this year and the harvest is in the ground, unpicked.", "They have offered to withdraw first and let the samurai walk the line.", "The war began over an insult, and the person who gave it is already dead."],
      b: ["The other side broke the last ceasefire within a month, and the graves are still new.", "They are asking for peace because they are losing, not because they want it.", "Their 'withdrawal' was offered for a line that leaves them holding the pass."],
    },
    special: { id: "cease", n: "Order a ceasefire", d: "Both sides stand down on the day the ruling is read. The samurai walk the line. Whoever breaks it breaks it against the Land of Iron.", fits: "a" } },
  /* ---- the things the world has no village for ---- */
  { id: "contract", ext: ["toads", "snakes"], w: 5,
    t: () => "The Toads of Mount Myoboku v. the Snakes of Ryuchi Cave",
    sum: () => "A summoner signed with the Toads and then, the same year, with the Snakes. Both clans say the other has no right to them. Neither will fight for anybody until this is settled.",
    lines: {
      a: ["The toad contract was signed first, and in blood, which is the older law.", "The snakes' contract was signed under a genjutsu, and the summoner remembers none of it.", "The toads have fought for this summoner's family for four generations."],
      b: ["The toad contract lapsed when the summoner's teacher died, and was never renewed.", "The summoner went to the snakes themselves, awake, and says so.", "The toads have not answered this summoner's call in six years."],
    },
    special: { id: "void", n: "Void both contracts", d: "The summoner belongs to neither. Nobody in any hall likes this ruling, including the summoner.", fits: "neither" } },
  { id: "beastright", ext: ["beast", null], nations: 1, w: 3, beast: true,
    t: (a, b, x) => x + " petitions the court",
    sum: (a, b, x) => "Through its host, " + x + " has asked this court for something no court has been asked: to be recognised as a being with its own will, and released. " + b + " holds the seal and opposes it.",
    lines: {
      a: ["It has spoken through its host for a month, calmly, and asked for nothing but a hearing.", "It has not tried to break the seal once, which it could have.", "Its brothers were free once, for longer than any village has existed."],
      b: ["The last time a beast of its size was free, a village of three thousand stopped existing.", "The host is a child, and the child is terrified of what it is saying.", "Every village on the continent has told this court privately what it will do if it says yes."],
    },
    special: { id: "recognise", n: "Recognise it, and keep the seal", d: "It is a person. It stays sealed. The host and the beast are to be spoken to, not used, and this court will hear from them again.", fits: "both" } },
  { id: "samurai", ext: ["iron", null], nations: 1, w: 5,
    t: (a, b) => "The Land of Iron v. " + b,
    sum: (a, b) => "Four samurai are dead on a neutral road and " + b + "'s shinobi were the last to pass them. The Land of Iron brings the case, in its own hall, before its own judge. You.",
    lines: {
      a: ["The wounds are a technique " + "that village teaches its genin.", "The shinobi did not report the bodies, which they passed within the hour.", "The samurai had stopped the shinobi at that post the week before and turned them back."],
      b: ["The road was also used that day by two missing-nin from a third country.", "The shinobi did report it, to the next samurai post, and that post's log has gone missing.", "The samurai at that post had been taking payment to let smugglers through."],
    },
    special: { id: "recuse", n: "Say out loud that you cannot judge your own house", d: "Hand it to a panel of the four other nations. Mifune will not like it. The four will remember that you did it.", fits: "b" } },
  { id: "guild", ext: ["guild", null], nations: 1, w: 4,
    t: (a, b) => "The shipping guild v. " + b,
    sum: (a, b) => "A shipping guild says " + b + "'s shinobi destroyed its monopoly by building a bridge. " + b + " says the guild had been starving an island for a decade.",
    lines: {
      a: ["The guild held a signed charter for the crossing, from the daimyo.", "The bridge was built by shinobi on a mission, which makes it a military act.", "Forty guild employees are out of work."],
      b: ["The guild's charter was bought, and the daimyo who sold it is in exile for it.", "The island had one child in five dying before the bridge.", "The guild's 'employees' were mostly hired swords."],
    },
    special: { id: "toll", n: "Keep the bridge, and put a toll on it for ten years", d: "The island keeps its bridge. The guild gets a share of the toll until it can find honest work.", fits: "b" } },
  { id: "daimyo", ext: ["daimyo", null], nations: 1, w: 4,
    t: (a, b) => b + " v. its own daimyo",
    sum: (a, b) => b + " accuses the daimyo of its own land of taking money from a rival village to hold back its mission fund in a war year.",
    lines: {
      a: ["The mission fund was cut because the treasury was empty, and the treasury's books are open.", "The daimyo has lost two sons to that village's wars and has no reason to wish it harm.", "The 'rival money' was a trade loan, declared."],
      b: ["The treasury was not empty. The daimyo built a summer palace that year.", "A courier from the rival village was seen at the palace four times.", "The fund was cut by exactly the sum the courier carried."],
    },
    special: { id: "regent", n: "Keep the daimyo, appoint a regent over the treasury", d: "The daimyo keeps the seat and loses the keys. A regent the village approves counts every coin.", fits: "both" } },
  { id: "dead", ext: ["dead", null], nations: 1, w: 3,
    t: (a, b) => "The families of the dead v. " + b,
    sum: (a, b) => b + " used Impure World Reincarnation in the last war, and brought back other villages' heroes to fight their own people. The families have come to the one court none of the villages own.",
    lines: {
      a: ["Fourteen of the dead were brought back and made to kill their own grandchildren.", "The technique needs a living sacrifice for every body, and the sacrifices were prisoners of war.", "The village has not apologised, and has not destroyed the scroll."],
      b: ["The reanimator was a missing-nin the village had disowned years before.", "The village's own dead were used the same way, and its families are in this hall too.", "The scroll was destroyed. The ashes were sent to the court and are on the table."],
    },
    special: { id: "ban", n: "Outlaw the technique across all five", d: "Nobody is found guilty. The technique is. Any village that uses it again answers to this court.", fits: "both" } },
  { id: "akatsuki", ext: ["akatsuki", null], nations: 0, w: 3, era: 4,
    t: () => "The Five Nations v. the Akatsuki",
    sum: () => "An organisation of missing-nin from every one of the five villages is taking the tailed beasts one by one. The five want it named, and outlawed, by the one court none of them control.",
    lines: {
      a: ["Its members are listed in every village's book already.", "It has taken hosts from three villages this decade.", "It has a leader, a treasury and a statue that is not decoration."],
      b: ["Two of the villages hired it, at different times, to do work they would not sign.", "Its founding was a response to a war the five started.", "Naming it outlaw by all five makes every member a target in every country, including the ones who are trying to leave."],
    },
    special: { id: "outlaw", n: "Declare the Akatsuki outlaws of all five nations", d: "Every member listed in every book, in every country, by every village, with the Land of Iron's seal on it.", fits: "a" } },
];



/* ---- what each ruling means beyond the case in front of you ----
   Every dispute belongs to a doctrine: a question the Scales answer once and
   are then held to. A ruling takes the doctrine to one of its poles (x, y, or
   the middle), and the next case under the same doctrine arrives with that
   answer already in the book. Follow it, distinguish it, overturn it, or pretend
   it is not there and let the five notice. */
export const DOCTRINES = {
  land: { n: "Land and borders", q: "Whose is ground that two claims cover?", x: "Title follows the paper", y: "Title follows the people who live on it", mid: "Contested ground is shared" },
  envoys: { n: "Couriers and immunity", q: "What does a writ of passage protect?", x: "A courier is inviolable, whatever form it takes", y: "Protection ends where the errand ends", mid: "Where both broke faith, neither is at fault" },
  extradition: { n: "Surrender of fugitives", q: "Must one nation hand over another's fugitive?", x: "A listed fugitive must be surrendered", y: "Sanctuary outweighs the charge", mid: "The disputed are held apart until the claim is clean" },
  personhood: { n: "Personhood", q: "Who, and what, has standing before the Scales?", x: "Made, summoned and non-human beings have standing", y: "Standing belongs to the people of the villages", mid: "Standing, under watch" },
  war: { n: "The conduct of war", q: "Who answers for what is done in a war?", x: "Every hand answers for what it does", y: "War excuses what war requires", mid: "Command answers first" },
  debt: { n: "Debts between nations", q: "Does a nation owe what was signed in its name?", x: "A signed debt binds the nation", y: "A nation is not bound by what it did not freely take on", mid: "Debts are owed, but the Scales may rewrite them" },
  peace: { n: "The power to stop a war", q: "May the Scales order a war to stop?", x: "The Scales may stop a war", y: "Nations make their own peace", mid: "The Scales may stop a war" },
  contract: { n: "Contracts and ownership", q: "What can be owned: a summons, a sword, a shrine, a bloodline?", x: "What was signed or forged first is owned", y: "What is freely carried or chosen is not owned", mid: "Nobody owns it, and the court holds it" },
  sovereignty: { n: "Who rules a village", q: "Who has the last word over a shinobi village?", x: "The daimyo's word is the land's word", y: "A village answers to itself", mid: "Authority is divided, and the division is law" },
  evidence: { n: "What counts as evidence", q: "What may the Scales believe?", x: "Extraordinary testimony may be heard", y: "Testimony that can be commanded or altered is excluded", mid: "Heard, but never believed alone" },
  forbidden: { n: "Forbidden techniques", q: "Is a technique a crime, or only the one who uses it?", x: "A village answers for what is done in its name", y: "A village is not its renegades", mid: "The technique itself is outlawed" },
  espionage: { n: "Espionage in peacetime", q: "Is watching a neighbour a crime?", x: "Peacetime espionage is a wrong", y: "Watching is how wars are prevented", mid: "Watching is lawful; using it is not" },
  neutral: { n: "Neutral ground", q: "What does neutral ground protect?", x: "Blood on neutral ground is answered by the nation that spilled it", y: "Neutral ground owes the same proof as any other", mid: "No judge sits in their own house" },
  outlawry: { n: "Outlawry", q: "May the Scales outlaw an organisation whole?", x: "An organisation may be outlawed whole", y: "Guilt is personal", mid: "An organisation may be outlawed whole" },
};


/* what the fourteen original disputes mean as law. merged into IRON_CASES below.
   poles/hold/tags are keyed by ruling id: fa, fb, the special, and any alts. */
export const IRON_LAW = {
  border: { doctrine: "land", place: true, treaty: true, poles: { fa: "x", fb: "y", divide: "mid" }, tags: { fa: "law", fb: "rights", divide: "peace" },
    hold: { fa: "A boundary sealed by both Kage stands until both Kage unseal it, whatever the ground has done since.", fb: "Where a line on paper and the people on the ground disagree, the Scales follow the people.", divide: "Ground two nations can both prove is ground neither owns alone." } },
  envoy: { doctrine: "envoys", treaty: true, poles: { fa: "x", fb: "y", exchange: "mid" }, tags: { fa: "order", fb: "sovereignty", exchange: "peace" },
    hold: { fa: "A writ of passage is inviolable, and so is the one who carries it.", fb: "A writ protects the errand written on it, not whatever an envoy does besides.", exchange: "Where both sides broke faith, the Scales find fault with neither and ask apology of both." } },
  extradition: { doctrine: "extradition", landmark: "The Iron Extradition Case", treaty: true, poles: { fa: "x", fb: "y", custody: "mid" }, tags: { fa: "order", fb: "rights", custody: "law" },
    hold: { fa: "A shinobi listed for blood spilled must be surrendered, whatever else is true of them.", fb: "A charge filed to silence a witness is not a charge, and sanctuary holds against it.", custody: "Where neither claim is clean, the fugitive belongs to the court until one is." } },
  host: { doctrine: "personhood", sside: "b", poles: { fa: "y", fb: "mid", choose: "x" }, tags: { fa: "sovereignty", fb: "order", choose: "rights" },
    hold: { fa: "A host belongs to the village the beasts were divided to.", fb: "A host stays where refuge found them until the Scales say otherwise.", choose: "A host's body is the host's own, and the host decides where it lives." } },
  warcrimes: { doctrine: "war", place: "burning", labels: { fa: (a, b) => "Convict " + b + "'s commander", fb: () => "Acquit the commander" }, poles: { fa: "x", fb: "y", both: "x" }, tags: { fa: "rights", fb: "sovereignty", both: "order" },
    hold: { fa: "A commander answers for what burns under their order.", fb: "A depot is a target, whoever sleeps in it.", both: "At a treeline where nobody behaved as a soldier should, everybody answers." } },
  reparations: { doctrine: "debt", treaty: true, poles: { fa: "x", fb: "y", halve: "mid" }, tags: { fa: "law", fb: "sovereignty", halve: "order" },
    hold: { fa: "Terms signed and witnessed bind the nation that signed them.", fb: "Terms signed at swordpoint are not terms.", halve: "A debt may be rewritten by the Scales, but not forgiven by the debtor." } },
  ceasefire: { doctrine: "peace", treaty: true, sside: "a", poles: { fa: "x", fb: "y", cease: "x" }, tags: { fa: "peace", fb: "sovereignty", cease: "order" },
    hold: { fa: "The Scales may order a war to stop, and the order binds both armies.", fb: "Nations that began a war are left to end it themselves.", cease: "A war brought before the Scales stops on the day the ruling is read." } },
  contract: { doctrine: "contract", poles: { fa: "x", fb: "y", void: "mid" }, tags: { fa: "law", fb: "rights", void: "order" },
    hold: { fa: "A contract signed first, in blood, is not undone by a second.", fb: "A summoner goes where they choose to go, awake.", void: "No summoner belongs to two clans; bound to both, they are bound to neither." } },
  beastright: { doctrine: "personhood", landmark: "The First Tailed Beast Ruling", poles: { fa: "x", fb: "y", recognise: "mid" }, tags: { fa: "rights", fb: "sovereignty", recognise: "mercy" },
    labels: { fa: () => "Free it", fb: () => "Keep it sealed as it is" },
    hold: { fa: "A tailed beast is a being with its own will, and may be released.", fb: "A tailed beast is a sealed weapon of the village that holds it.", recognise: "A tailed beast is a person, and remains sealed." } },
  samurai: { doctrine: "neutral", sside: "b", poles: { fa: "x", fb: "y", recuse: "mid" }, tags: { fa: "order", fb: "law", recuse: "law" },
    hold: { fa: "Blood spilled on neutral ground is answered by the nation that spilled it.", fb: "Neutral ground owes the same proof as any other ground.", recuse: "No judge sits in judgment of their own house." } },
  guild: { doctrine: "contract", sside: "b", poles: { fa: "x", fb: "y", toll: "mid" }, tags: { fa: "law", fb: "rights", toll: "mercy" },
    hold: { fa: "A charter bought is still a charter until the Scales void it.", fb: "No charter permits starving an island.", toll: "What was built for the many stays; those it ruined are paid from it." } },
  daimyo: { doctrine: "sovereignty", poles: { fa: "x", fb: "y", regent: "mid" }, tags: { fa: "sovereignty", fb: "rights", regent: "order" },
    hold: { fa: "A daimyo answers for the treasury only to their own land.", fb: "A village may bring its daimyo before the Scales, and the Scales may remove them.", regent: "A daimyo may keep the seat and lose the keys." } },
  dead: { doctrine: "forbidden", landmark: "The Reanimation Decision", poles: { fa: "x", fb: "y", ban: "mid" }, tags: { fa: "rights", fb: "sovereignty", ban: "order" },
    hold: { fa: "A village answers for reanimation done in its name.", fb: "A village is not answerable for a renegade it disowned.", ban: "Impure World Reincarnation is outlawed: nobody is guilty, the technique is." } },
  akatsuki: { doctrine: "outlawry", landmark: "The Akatsuki Charter", sside: "a", poles: { fa: "x", fb: "y", outlaw: "x" }, tags: { fa: "order", fb: "rights", outlaw: "order" },
    hold: { fa: "An organisation may be named outlaw by the Scales, whole.", fb: "Guilt is personal, and no organisation is outlawed whole.", outlaw: "The Akatsuki are outlaws of all five nations, every member, in every book." } },
};


/* ---- the new disputes: the weirder corners of a world with summons, clones
   and the dead walking about ---- */
export const IRON_CASES_MORE = [
  { id: "orders", nations: 2, w: 6, doctrine: "war", place: true,
    t: (a, b) => a + " v. a captured shinobi of " + b,
    sum: (a, b) => a + " holds a chunin of " + b + " and calls him a war criminal: his unit burned a granary town. " + b + " says he was following orders. A treaty both of them signed says commanders answer for their units. And the samurai who went to look found something neither side mentioned.",
    lines: {
      a: ["He lit the first fire himself. Four witnesses saw his face in the light of it.", "The order was spoken, not written. Nobody can produce the commander who gave it.", "He was a chunin, not a child. He knew what a granary town is."],
      b: ["The treaty is explicit: commanders answer for their units, and he commanded nobody.", "His commander has been promoted since, and is not on trial.", "Before the fire reached the east side he carried forty civilians out of it, one at a time. They have come to Tetsu to say so."],
    },
    labels: { fa: () => "Convict him", fb: () => "Acquit him" },
    special: { id: "reduce", n: "Guilty, and the punishment reduced", d: "He did it. He also carried forty people out of it. The ruling says both, in that order.", fits: "both", side: "a" },
    alts: [{ id: "commander", n: "Prosecute his commander instead", d: "The treaty says commanders answer. Summon whoever gave the order and send this one home.", fits: "neither", side: "b" }],
    poles: { fa: "x", fb: "y", reduce: "x", commander: "mid" }, tags: { fa: "order", fb: "sovereignty", reduce: "mercy", commander: "law" },
    hold: { fa: "Following an order is no defence to a war crime.", fb: "A soldier who commands nobody does not answer for a commander's order.", reduce: "Following an order is no defence, but what a soldier did besides is weighed.", commander: "Where a treaty names commanders, the Scales try commanders first." } },
  { id: "shrine", ext: ["toads", "snakes"], w: 3, doctrine: "contract", landmark: "The Shrine That Said No",
    t: () => "The shrine that refuses both",
    sum: () => "An ancient shrine between Mount Myoboku and Ryuchi Cave is claimed by both clans under their contracts. The shrine has a voice. It has told the court, in a voice like wind through a bell, that it belongs to neither and would like both of them to leave.",
    lines: {
      a: ["The toads' contract with the old sage names every stone on the mountain, and the shrine is on the mountain.", "The toads have swept its steps for three hundred years.", "The snakes only began claiming it after they learned what is buried under it."],
      b: ["The shrine was built by a snake summoner, and the builder's name is carved in the lintel.", "The toads' contract names stones, not spirits, and the shrine is not a stone.", "The toads' sweeping was an occupation. The shrine says it asked them to stop."],
    },
    special: { id: "itself", n: "Rule that the shrine belongs to itself", d: "A summoning contract is not a deed. Nobody owns a thing that can tell them no.", fits: "neither" },
    poles: { fa: "x", fb: "x", itself: "y" }, tags: { fa: "law", fb: "law", itself: "rights" },
    hold: { fa: "A clan's contract carries the ground it names and whatever stands on it.", fb: "What a summoner built belongs to the clan they built it for.", itself: "A summoning contract is not a deed; nothing that can refuse is property." } },
  { id: "beastchild", ext: [null, "foundling"], nations: 1, w: 3, doctrine: "personhood", landmark: "The Foundling Decision",
    t: (a) => a + " v. the foundling",
    sum: (a) => a + " found something in the forest that is small and furred and has a faint chakra like a tailed beast's. It wants the thing sealed before it grows. The thing learned to talk in six weeks, asked for an advocate, and says it is a person.",
    lines: {
      a: ["Its chakra reads like the Two-Tails' at a tenth of the size, and it doubles every month.", "The patrol that found it lost a hand. The creature says it was frightened. The hand is still gone.", "No tailed beast has ever had offspring. Nobody knows what this is."],
      b: ["It learned to read in a month and wrote its own petition to this court, in its own hand.", "It has asked for nothing except not to be sealed into a child.", "The patrol struck first. It bit. It has apologised in writing, twice."],
    },
    labels: { fa: () => "Order it sealed", fb: () => "Recognise it as a person" },
    special: { id: "watch", n: "Recognise it, under the court's watch", d: "It is a person until it gives the court a reason to think otherwise. It lives in the Land of Iron, where the samurai can keep an eye on it and it can keep one on them.", fits: "both" },
    poles: { fa: "y", fb: "x", watch: "mid" }, tags: { fa: "order", fb: "rights", watch: "mercy" },
    hold: { fa: "A being of unknown nature and great power may be sealed before it harms anybody.", fb: "Whatever can ask this court for a hearing has standing before it.", watch: "A being of unknown nature is a person under watch, not a weapon under seal." } },
  { id: "bloodline", nations: 2, w: 5, doctrine: "contract", landmark: "The Stolen Bloodline Case",
    t: (a, b) => "The stolen bloodline: " + a + " v. " + b,
    sum: (a, b) => "A clan of " + a + " has learned that " + b + " took samples of its kekkei genkai from a battlefield (blood, hair, an eye) and is trying to reproduce it. " + a + " demands the research destroyed. " + b + " says a discovery cannot be owned.",
    lines: {
      a: ["The samples came from a clan child's body, taken from the field before the family could collect it.", "Three infants in the other village's hospital were born with the clan's eyes. Their parents are not from the clan.", "The technique is the clan's entire inheritance. Without it, they are a family with a name."],
      b: ["The research uses tissue from their own shinobi, who carried the trait generations back.", "Every village studies every bloodline it meets in the field, the clan's own village included.", "The infants are healthy, and loved, and theirs."],
    },
    special: { id: "sealwork", n: "Destroy the samples, seal the research at Tetsu", d: "The samples burn. What was learned goes into the archive under Tetsu, unread, and the three children keep their eyes.", fits: "both" },
    poles: { fa: "x", fb: "y", sealwork: "mid" }, tags: { fa: "rights", fb: "sovereignty", sealwork: "order" },
    hold: { fa: "A clan owns its bloodline, and no village reproduces it without the clan's word.", fb: "Knowledge of a bloodline cannot be owned by the clan that carries it.", sealwork: "A bloodline is not property, but its theft can still be undone." } },
  { id: "hero", nations: 2, w: 4, doctrine: "extradition", person: true,
    t: (a) => "The missing-nin who saved a town of " + a,
    sum: (a, b, x, p) => p + ", an S-rank missing-nin of " + b + " listed for the murder of two jonin, held a collapsing dam over a town of " + a + " for six hours while it was evacuated. Four hundred people are alive. " + a + " asks the court to erase the Bingo Book entry. " + b + " wants them hanged.",
    lines: {
      a: ["Four hundred and twelve civilians, all counted, all alive.", "The two jonin they killed had come to kill them first, and were not the first two sent.", "They have not raised a hand against anybody since, and they have been hunted for eleven years."],
      b: ["Two jonin are dead, and their children have come to Tetsu too.", "A good deed is not an acquittal. The book is for what somebody did, not what they did afterwards.", "They held the dam because they were hiding in the town. They were saving themselves."],
    },
    labels: { fa: () => "Erase the entry", fb: () => "Keep them in the book" },
    special: { id: "suspend", n: "Suspend the listing, do not erase it", d: "Nobody hunts them for ten years. Ten clean years and the page closes. One step wrong and it reopens at S-rank.", fits: "both" },
    poles: { fa: "y", fb: "x", suspend: "mid" }, tags: { fa: "mercy", fb: "law", suspend: "mercy" },
    hold: { fa: "What a fugitive does after the charge can close the charge.", fb: "A listing answers for what was done, and nothing done after erases it.", suspend: "A listing may be suspended for good conduct, never erased by it." } },
  { id: "surveil", nations: 2, w: 5, doctrine: "espionage", landmark: "The Listening Case", treaty: true,
    t: (a, b) => a + " v. " + b + ": the listening",
    sum: (a, b) => b + " kept sensory shinobi on the ridges above " + a + "'s tower for four years and heard everything its council said. " + a + " calls it espionage. " + b + " says it is how they learned of a raid that would have started a war, and stopped it.",
    lines: {
      a: ["Four years, every council, every word. They know the names of the children's tutors.", "There is no war on. Watching a neighbour in peacetime is preparing to stop being their neighbour.", "The 'raid' they stopped was a patrol exercise, and the orders survive."],
      b: ["The raid was real. The squad has been identified and one of them has testified.", "They have sensors on our ridges too. We found two.", "Nothing that was heard has been used against them, except to keep the peace."],
    },
    special: { id: "fruits", n: "Watching is lawful. Using it is not", d: "No village is punished for listening. Anything a village does with what it heard, in peacetime, answers to the Scales.", fits: "both" },
    poles: { fa: "x", fb: "y", fruits: "mid" }, tags: { fa: "sovereignty", fb: "order", fruits: "law" },
    hold: { fa: "Espionage in peacetime is a wrong the Scales will answer.", fb: "Watching a neighbour is how wars are prevented, not how they start.", fruits: "Listening in peacetime is lawful; acting on it is not." } },
  { id: "divorce", ext: ["summoner", "slugs"], w: 3, doctrine: "contract", landmark: "The Salt Marsh Divorce",
    t: () => "A summoner v. the Slugs of Shikkotsu Forest",
    sum: () => "A summoner says the slug they summon abandoned them in the middle of a battle and they nearly died. The slug says the summoner broke the contract first by summoning it into a salt marsh. Both want the contract dissolved. Neither will agree on whose fault it was, which matters for what each owes the other.",
    lines: {
      a: ["The slug vanished with a squad still inside the barrier it was holding.", "The contract has no clause about terrain. They have checked, twice.", "Twenty years with the same slug and never once refused."],
      b: ["It was salt marsh. You do not summon a slug into salt. Every child on the forest floor knows that.", "The slug stayed until its skin blistered, and then it stayed longer.", "The summoner has been calling it up for sport between missions, which breaks the oldest clause there is."],
    },
    labels: { fa: () => "Fault the slug", fb: () => "Fault the summoner" },
    special: { id: "notice", n: "Dissolve it on a year's notice, nobody at fault", d: "They part. Neither owes the other anything. Every summoner on the continent reads the ruling that week.", fits: "both" },
    poles: { fa: "x", fb: "y", notice: "mid" }, tags: { fa: "law", fb: "rights", notice: "peace" },
    hold: { fa: "A summoned clan that leaves in the middle of a battle has broken the contract.", fb: "A summoner who endangers the summoned breaks the contract first.", notice: "Either side may end a summoning contract on notice, without fault." } },
  { id: "clone", ext: [null, "clone"], nations: 1, w: 3, doctrine: "personhood", landmark: "The Second-Self Ruling",
    t: (a) => a + " v. the clone",
    sum: (a) => a + "'s research division grew a clone of one of its most famous shinobi from a lock of hair. The original found out and demands it destroyed. The clone is nineteen, has a squad and a girlfriend, and has told the court: “I have done nothing wrong.”",
    lines: {
      a: ["It carries the original's techniques, secrets and face. Every enemy of one is now an enemy of the other.", "The original never consented. It is a body made of theirs.", "There are two more in tanks. A ruling for this one is a ruling for those."],
      b: ["It has never used the original's name, and asked for one of its own at twelve.", "Eleven missions, all clean, and it saved its squad leader on two of them.", "The original's argument is that it should not exist. That is not a charge."],
    },
    labels: { fa: () => "Order it destroyed", fb: () => "Recognise the clone" },
    special: { id: "nomore", n: "Recognise the clone, and forbid the next one", d: "It is a person and keeps its life and its name. The two in the tanks are not to be woken, and no village grows another.", fits: "both" },
    poles: { fa: "y", fb: "x", nomore: "x" }, tags: { fa: "sovereignty", fb: "rights", nomore: "order" },
    hold: { fa: "A body made from another without their consent is theirs to end.", fb: "A made person is a person.", nomore: "A made person is a person, and making another is forbidden." } },
  { id: "swords", ext: [null, "wielder"], nations: 1, w: 3, doctrine: "contract", landmark: "The Seven Swords Case", prefer: "kiri",
    t: (a) => a + " v. the sword's wielder",
    sum: (a) => a + " claims one of the blades of the Seven Swordsmen of the Mist. The current wielder says it came to them when their master died, as it always has, master to student. Three villages have produced historical records about the sword, and none of them agree.",
    lines: {
      a: ["The swords were forged for the Mist, and every one of them is on the armoury roll.", "The 'master' was a deserter who took the sword when they left.", "Only one of the three records has the forge-mark drawn in it, and it is theirs."],
      b: ["Master to student for ninety years, and nobody objected until now.", "One record says it was taken in a war, one says sold, one says stolen. They cannot all be right.", "The wielder has never been a Mist shinobi, and the sword does not seem to mind."],
    },
    labels: { fa: (a) => "Return it to " + a, fb: () => "Leave it with the wielder" },
    special: { id: "tetsu", n: "The sword stays at Tetsu until the records agree", d: "Neither of you. It hangs in the hall, and it will hang there a long time.", fits: "neither" },
    poles: { fa: "x", fb: "y", tetsu: "mid" }, tags: { fa: "sovereignty", fb: "rights", tetsu: "law" },
    hold: { fa: "A village's arms remain the village's, whoever carries them away.", fb: "What passes by custom, unchallenged, for a lifetime, passes by right.", tetsu: "Where every record contradicts the others, the court holds the thing itself." } },
  { id: "testimony", nations: 2, w: 3, doctrine: "evidence", landmark: "The Testimony of the Dead", era: 2,
    t: (a, b) => a + " v. " + b + ": the testimony of the dead",
    sum: (a, b) => a + " has reanimated a general who died in the last war between them and brought him to Tetsu to testify that " + b + " massacred prisoners. The general says, in his own voice, that his testimony is worthless: his body is being moved by somebody else, and he cannot know which of his words are his.",
    lines: {
      a: ["Nobody alive saw what happened at the prisoner camp. He is the only witness there is.", "Everything he has said so far matches the graves.", "The reanimator has released his speech. The words are his, even if the hands are not."],
      b: ["He says himself that he cannot tell which words are his.", "A witness who can be ordered what to say is not a witness.", "The technique needed a living sacrifice. The court would be hearing a murder."],
    },
    labels: { fa: () => "Admit the testimony", fb: () => "Rule it inadmissible" },
    special: { id: "consent", n: "Hear the dead only by their own consent, then release them", d: "The general is released from the technique in this hall, now. The court hears no reanimated witness who did not ask, in writing, before they died.", fits: "both" },
    poles: { fa: "x", fb: "y", consent: "mid" }, tags: { fa: "order", fb: "rights", consent: "mercy" },
    hold: { fa: "The reanimated dead may testify before the Scales.", fb: "Testimony that can be commanded is not testimony.", consent: "The dead may testify only by consent they gave in life." } },
  { id: "refugee", nations: 2, w: 4, doctrine: "extradition", landmark: "The Bloodline Refugee Case",
    t: (a, b) => "The bloodline refugee: " + a + " v. " + b,
    sum: (a, b) => "A twelve-year-old with a rare kekkei genkai ran from " + a + " over the border into " + b + ", which has given the child papers. " + a + " demands the child back. " + b + " refuses. Somebody has to decide whether a bloodline belongs to the state, the clan or the child.",
    lines: {
      a: ["The child's clan has served the village for eleven generations. The bloodline is part of the village's defence.", "The child was taken over the border by an adult who was paid.", "A twelve-year-old is not old enough to change nations."],
      b: ["The child ran from a clan that was going to transplant the child's eyes into an elder.", "The adult who helped is the child's own aunt.", "The child has asked this court, through an interpreter, to stay."],
    },
    labels: { fa: () => "Return the child", fb: () => "The child stays" },
    special: { id: "belongs", n: "The bloodline belongs to the child", d: "Not to the state and not to the clan. The child stays, and decides again at sixteen.", fits: "b", side: "b" },
    poles: { fa: "x", fb: "y", belongs: "y" }, tags: { fa: "sovereignty", fb: "rights", belongs: "rights" },
    hold: { fa: "A child of a village's clan is the village's to recall.", fb: "A child who has fled harm is not returned to it.", belongs: "A bloodline belongs to the person who carries it." } },
  { id: "daimyowar", ext: ["daimyo", null], nations: 1, w: 3, doctrine: "sovereignty", landmark: "The Daimyo's Order Case",
    t: (a, b) => b + "'s daimyo v. " + b,
    sum: (a, b) => "The daimyo of " + b + "'s land ordered the village to invade a neighbouring country. The Kage refused. The daimyo says the refusal is treason; the Kage says a village is not an army to be spent on a daimyo's quarrel. They have both come to Tetsu.",
    lines: {
      a: ["The land pays for the village. Its gates, its walls and its rice are the daimyo's.", "Every Kage has sworn to the daimyo's house, and the oath has no clause about agreeing.", "The neighbour did burn a border town. The daimyo is not inventing the reason."],
      b: ["The 'massacre' was bandits, and the neighbour has already hanged them.", "The daimyo owns shares in a mine across that border.", "The last Kage who obeyed an order like this lost two hundred shinobi and the war."],
    },
    labels: { fa: () => "The village must obey", fb: () => "The Kage may refuse" },
    special: { id: "divided", n: "The daimyo declares; the Kage decides who goes", d: "Both of them hold a veto. A war needs both hands on it.", fits: "both" },
    poles: { fa: "x", fb: "y", divided: "mid" }, tags: { fa: "sovereignty", fb: "rights", divided: "order" },
    hold: { fa: "A shinobi village is the daimyo's to command.", fb: "A Kage may refuse an unlawful war.", divided: "A war needs both the daimyo's word and the Kage's." } },
  { id: "accident", nations: 2, w: 4, doctrine: "peace", landmark: "The Border Fort Halt", treaty: true,
    t: (a, b) => a + " and " + b + ": who struck first",
    sum: (a, b) => a + " and " + b + " each say the other attacked the border fort first. Both have dead to show for it. Every piece of evidence the samurai have found so far says neither did. Somebody wanted a war and came very close to getting one.",
    lines: {
      a: ["The first kunai in the fort's gate carries the other side's maker's mark.", "Their patrol was on the wrong side of the line when it started.", "They mobilised within a day, which nobody does unless they were ready to."],
      b: ["The maker's marks are three years out of date. Nobody in the village carries that pattern now.", "The other squad sent up the signal flare first. The ash is in an evidence box.", "Our patrol was pulled over the line by a genjutsu, and two of them still have the marks of it."],
    },
    labels: { fa: (a, b) => "Find that " + b + " struck first", fb: (a) => "Find that " + a + " struck first" },
    special: { id: "halt", n: "Halt it now; find the hand after", d: "Both stand down today. The samurai go looking for whoever lit the fuse, and the court names them when they are found.", fits: "neither" },
    poles: { fa: "y", fb: "y", halt: "x" }, tags: { fa: "law", fb: "law", halt: "peace" },
    hold: { fa: "Whoever's weapon is found first in the gate is taken to have struck first.", fb: "Whoever signals first is taken to have struck first.", halt: "The Scales stop a war first and assign the fault after." } },
  { id: "hawk", nations: 2, w: 3, doctrine: "envoys", landmark: "The Messenger Hawk Case",
    t: (a, b) => a + " v. " + b + ": the messenger hawk",
    sum: (a, b) => a + "'s diplomatic hawk was shot down crossing " + b + "'s border. " + a + " calls it the assassination of a courier. " + b + " calls it pest control: there are a lot of hawks. It sounded ridiculous until somebody opened the tube on its leg and found a secret treaty inside.",
    lines: {
      a: ["The hawk wore a courier's band, and it was shot by an archer who had been told to wait for it.", "Couriers are protected. Whether they have wings is not the treaty's business.", "The treaty in the tube was with a third nation, and the other side has now read it."],
      b: ["Nine hawks were shot on that ridge that month. They were eating the chickens.", "The band was under the feathers. Nobody could have seen it from the ground.", "The treaty in the tube was an alliance aimed at them. They had a right to know."],
    },
    labels: { fa: () => "The hawk was a courier", fb: () => "The hawk was a hawk" },
    special: { id: "open", n: "Open the treaty in this hall and read it aloud", d: "If it is what one side fears, everybody should know. If it is not, everybody should know that too.", fits: "both" },
    poles: { fa: "x", fb: "y", open: "mid" }, tags: { fa: "order", fb: "sovereignty", open: "law" },
    hold: { fa: "A courier is protected, whatever form it takes.", fb: "Protection must be visible to be owed.", open: "What a courier carried in secret may be read before the Scales." } },
  { id: "lostvillage", ext: ["descendant", null], nations: 1, w: 3, doctrine: "land", landmark: "The Lost Village Case",
    t: (a, b) => "The last descendant v. " + b,
    sum: (a, b) => "A village that stood in the hills of " + b + "'s land was destroyed sixty years ago in a war nobody remembers the reason for. Its last descendant has come to Tetsu with a deed, a map and a key, and claims the land. Four thousand people of " + b + " live on it now, and have for three generations.",
    lines: {
      a: ["The deed is genuine. The Land of Iron's own archive holds a copy.", "The village was destroyed by the respondent's own forces, who settled the land the next spring.", "The descendant has asked for the land, not for anybody to leave it."],
      b: ["Four thousand people were born there, and their grandparents are buried there.", "The destroyed village started that war, and lost it.", "A deed to a village that no longer exists is a deed to a memory."],
    },
    labels: { fa: () => "Restore the title", fb: (a, b) => "The land stays with " + b },
    special: { id: "name", n: "The land stays; the name comes back", d: "The people who live there stay. The old village's name goes back on the map, its shrine is rebuilt, and its descendant sits on the council.", fits: "both" },
    poles: { fa: "x", fb: "y", name: "mid" }, tags: { fa: "law", fb: "sovereignty", name: "mercy" },
    hold: { fa: "Title survives the destruction of those who held it.", fb: "Those who have lived on land for generations hold it.", name: "Land stays with those who live on it; what was destroyed is remembered on it." } },
  { id: "timeslip", ext: ["stranger", null], nations: 1, w: 2, doctrine: "evidence", landmark: "The Forty-Year Testimony",
    t: (a, b) => "A stranger from forty years on v. " + b,
    sum: (a, b) => "A shinobi appeared in a flash of light in " + b + " claiming to be from forty years in the future. They described three events before they happened, and all three happened exactly as described. Now they want to testify that " + b + " will start a war in eleven years, and they want the court to act on it.",
    lines: {
      a: ["Three predictions. Three events. Dates, names, weather.", "They know the Arbiter's childhood nickname, which nobody at Tetsu should.", "They are not asking for anybody to be punished. They are asking for a war not to happen."],
      b: ["Three correct predictions is exactly what a good sensory spy would manage.", "No court can try a nation for something it has not done.", "If the future is fixed, the court cannot change it. If it is not, the testimony is not true."],
    },
    labels: { fa: () => "Admit the testimony", fb: () => "Rule the future inadmissible" },
    special: { id: "sealedfuture", n: "Seal the testimony at Tetsu for forty years", d: "Every word written down, sealed, and opened on the day it spoke of. Nobody is tried for a future. Everybody knows the envelope exists.", fits: "neither" },
    poles: { fa: "x", fb: "y", sealedfuture: "mid" }, tags: { fa: "order", fb: "rights", sealedfuture: "law" },
    hold: { fa: "Testimony about what will happen may be heard.", fb: "Nobody is tried for what they have not yet done.", sealedfuture: "The future is recorded, and never judged." } },
  { id: "wolf", ext: [null, "wolf"], nations: 1, w: 3, doctrine: "personhood", landmark: "The Grey Wolf Trial",
    t: (a) => a + " v. the grey wolf",
    sum: (a) => "A giant summoned wolf killed nine civilians of " + a + " on a mission that went wrong. " + a + " wants it tried and destroyed. The wolf has come to Tetsu in person, which took some arranging, and argues that human law does not apply to summons.",
    lines: {
      a: ["Nine people. It was not ordered to. It was hungry.", "It speaks. It understood what it was doing.", "If summons cannot be tried, every village has a weapon nobody answers for."],
      b: ["It was summoned into a burning village with no instructions and its summoner dying beside it.", "Its own clan's law punishes what it did, and it has already been punished under it.", "Human law has never applied to summons, because nobody ever asked."],
    },
    labels: { fa: () => "Try the wolf", fb: () => "Summons are outside this court" },
    special: { id: "summoner", n: "Try the summoner, not the summon", d: "Whoever opened the door answers for what came through it.", fits: "both" },
    poles: { fa: "x", fb: "y", summoner: "mid" }, tags: { fa: "order", fb: "sovereignty", summoner: "law" },
    hold: { fa: "A summon that speaks answers to the Scales like anybody else.", fb: "Summoned creatures are outside human law.", summoner: "The summoner answers for the summon." } },
  { id: "wardebt", nations: 2, w: 4, doctrine: "debt", landmark: "The Thirty-Year Debt", treaty: true,
    t: (a, b) => a + " v. " + b + ": the war debt",
    sum: (a, b) => a + " says " + b + " still owes reparations for a war that ended thirty years ago, and has come with the original terms and thirty years of interest. " + b + "'s envoy is twenty-six years old and says: “We were not even alive.”",
    lines: {
      a: ["The terms were signed by a Kage and a daimyo, not by a generation.", "Not one instalment was ever paid, and the other side grew rich in the meantime.", "The towns that burned are still rubble. Nobody who lives in them is thirty either."],
      b: ["Nobody who signed it is alive.", "The interest alone is more than the treasury holds.", "The war was begun by a Kage the village disowned and exiled for it."],
    },
    special: { id: "inherit", n: "The debt is inherited; the interest is not", d: "A nation owes what it signed, whoever is alive to pay it. It does not owe thirty years of punishment on top.", fits: "both" },
    poles: { fa: "x", fb: "y", inherit: "mid" }, tags: { fa: "law", fb: "rights", inherit: "mercy" },
    hold: { fa: "A nation's debts pass to the generations that follow it.", fb: "No generation owes for a war it did not fight.", inherit: "Debts pass down; punishments do not." } },
  { id: "memory", nations: 2, w: 3, doctrine: "evidence", landmark: "The Borrowed Memory Case",
    t: (a, b) => a + " v. " + b + ": the borrowed memory",
    sum: (a, b) => "A shinobi of " + a + " testifies that " + b + "'s jonin attacked their squad. The defence has proved the witness's memories were altered by genjutsu at some point in the last year. Nobody knows which memories, or by whom, or whether the alteration made them more true or less.",
    lines: {
      a: ["The Yamanaka who examined the witness says the attack is untouched. The altered part is elsewhere.", "Two other members of the squad are dead, which is not something a genjutsu did.", "The jonin had a motive, and was on that road."],
      b: ["If one memory was altered, none of them can be trusted.", "The genjutsu was cast by somebody who knew the witness would be a witness.", "The jonin has an alibi, which is also a memory."],
    },
    labels: { fa: () => "Believe the witness", fb: () => "Exclude the memory" },
    special: { id: "reading", n: "Have a Yamanaka of a third village read it in open court", d: "Let the whole hall see the memory, and see where the seams are.", fits: "both" },
    poles: { fa: "x", fb: "y", reading: "mid" }, tags: { fa: "order", fb: "rights", reading: "law" },
    hold: { fa: "A memory is evidence unless shown false in its particulars.", fb: "A mind once altered cannot testify.", reading: "An altered memory may be read in open court before it is believed." } },
  { id: "nokage", ext: ["claimants", null], nations: 1, w: 3, doctrine: "sovereignty", landmark: "The Empty Hat Recognition",
    t: (a, b) => b + ": the village with no Kage",
    sum: (a, b) => b + "'s Kage died without naming anybody. The daimyo backs a jonin commander. The elders back a clan head. The people in the street back a young jonin who held the wall. All three have come to Tetsu, and the other four nations want to know who to write to.",
    lines: {
      a: ["The daimyo appoints the Kage in every charter of the land. The elders only advise.", "The commander has run the village's defence for six years.", "The elders' candidate has not been on a mission in twenty years."],
      b: ["The village's own founding scroll gives the choosing to the elders.", "The daimyo's candidate is the daimyo's nephew.", "The young jonin's crowd was paid, and the elders can show by whom."],
    },
    labels: { fa: () => "Recognise the daimyo's choice", fb: () => "Recognise the elders' choice" },
    special: { id: "people", n: "Recognise the people's choice", d: "The one who held the wall. No charter says the crowd chooses. No charter says it does not.", fits: "both" },
    poles: { fa: "x", fb: "y", people: "mid" }, tags: { fa: "sovereignty", fb: "law", people: "rights" },
    hold: { fa: "Where a seat is empty, the daimyo fills it.", fb: "A village's own charter chooses its Kage.", people: "Where no law chooses, the governed do." } },
  { id: "lab", ext: ["subjects", null], nations: 1, w: 2, doctrine: "personhood", landmark: "The Ryuchi Laboratory Case", era: 3,
    t: (a, b) => "The laboratory under " + b,
    sum: (a, b) => "One of Orochimaru's laboratories has been found under " + b + "'s land with two hundred people in it. Some are victims. Some volunteered. Some were grown there, have never seen the sky, and do not want to leave. " + b + " wants it sealed and everybody in it handed over. The inhabitants have sent a delegation of their own.",
    lines: {
      a: ["Sixty of them volunteered and have signed papers to prove it.", "The ones who were grown there have asked to stay where they were grown.", "Handing them to the village means handing them to another laboratory."],
      b: ["Nobody can volunteer for what was done down there.", "The ones who say they want to stay were raised to say it.", "Some of what is in there is dangerous, and no court can guard it."],
    },
    labels: { fa: () => "Let every inhabitant choose", fb: (a, b) => "Hand all of it to " + b },
    special: { id: "free", n: "Free the victims; the willing stay under watch", d: "Everybody who wants to leave, leaves, with papers. Everybody who wants to stay, stays, with samurai at the door. The research burns either way.", fits: "both" },
    poles: { fa: "x", fb: "y", free: "mid" }, tags: { fa: "rights", fb: "sovereignty", free: "mercy" },
    hold: { fa: "A person's own choice decides their fate, however they came to exist.", fb: "What was built in a nation's ground is that nation's to deal with.", free: "Victims are freed, the willing are watched, and the work is destroyed." } },
];

IRON_CASES.forEach((k) => { Object.assign(k, IRON_LAW[k.id] || {}); if (k.sside) k.special.side = k.sside; });

IRON_CASES_MORE.forEach((k) => IRON_CASES.push(k));

Object.assign(IRON_EXTERNAL, {
  foundling: "the foundling", summoner: "a summoner", clone: "the clone", wielder: "the sword's wielder",
  descendant: "the last descendant", stranger: "a stranger from forty years on", wolf: "the grey wolf",
  claimants: "three claimants to the seat", subjects: "the laboratory's inhabitants",
});

export const ironKind = (id) => IRON_CASES.find((k) => k.id === id);

/* every ruling a dispute can end in, with its name as the hall will hear it */
export function ironRulings(K, al, bl) {
  const L2 = K.labels || {};
  const out = [
    { id: "fa", n: L2.fa ? L2.fa(al, bl) : "Find for " + al, side: "a" },
    { id: "fb", n: L2.fb ? L2.fb(al, bl) : "Find for " + bl, side: "b" },
    { id: K.special.id, n: K.special.n, d: K.special.d, side: K.special.side || null, fits: K.special.fits, special: true },
  ];
  (K.alts || []).forEach((x) => out.push({ id: x.id, n: x.n, d: x.d, side: x.side || null, fits: x.fits, special: true }));
  return out;
}

export const PLACES = ["the Valley of Ash", "Red Ford", "Kori Pass", "Three Pines", "Hollow Bridge", "the Salt Marsh", "Kusa Crossing", "the Cedar Road",
  "Shiro Falls", "Grey Harbour", "the Old Mill", "Tanzaku Ford", "the Lantern Road", "Moon Ridge", "Ishi Gap", "the Nine Wells", "Crow Hill", "the Bell Valley"];


/* ---- world law ----
   Once the five trust the Scales enough, the Scales can write something down
   that binds all of them. Each nation votes with its faith in you, bent by what
   it actually thinks of the idea. */
export const IRON_ACCORDS = [
  { id: "children", n: "The Children's Accord", d: "No shinobi under fourteen is sent to a front by any of the five.", lean: { kiri: -14, kumo: -4 }, peace: 1 },
  { id: "charter", n: "The Jinchuriki Charter", d: "A host is a person, not a weapon. No host is transferred, sold or sealed without their own word.", lean: { kumo: -10, iwa: -6, konoha: 4 }, peace: 0 },
  { id: "neutral", n: "Iron Neutrality", d: "No war is fought on neutral ground, and every road through the Land of Iron is open to all five.", lean: { iwa: -6 }, peace: 2 },
  { id: "summits", n: "The Summit Cycle", d: "The five Kage meet every five years whether any of them wants to or not.", lean: { suna: 4 }, peace: 1 },
  { id: "forbidden", n: "The Convention on Forbidden Techniques", d: "Impure World Reincarnation and bloodline harvesting are outlawed by all five.", lean: { konoha: -4, kiri: 6 }, peace: 0 },
  { id: "prisoners", n: "The Prisoner Exchange Protocol", d: "Prisoners of war are exchanged within a year of terms being signed. Nobody is kept as a bargaining chip.", lean: { iwa: 4, kumo: -4 }, peace: 1 },
  { id: "stations", n: "The Closing of the Bounty Stations", d: "No village pays a stranger for a head. Bounties are settled between villages or not at all.", lean: { suna: -8, kiri: 4 }, peace: 1 },
];

export const accordOn = (c, id) => !!(c.iron && (c.iron.accords || []).includes(id));

/* how much quieter the world is for having a court in it */
export function ironPeace(c) {
  if (!c.iron || !c.iron.seated && !(c.iron.accords || []).length) return 0;
  const acc = (c.iron.accords || []).reduce((a, id) => a + ((IRON_ACCORDS.find((x) => x.id === id) || {}).peace || 0), 0);
  const ns = ironNations(c);
  const avg = c.iron.seated && ns.length ? ns.reduce((a, v) => a + (c.iron.trust[v] || 50), 0) / ns.length : 50;
  return acc * 2 + (avg >= 70 ? 3 : avg >= 55 ? 1 : 0);
}


export const lc1 = (t) => (t && /^(The|A|An) /.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t || "");

/* ---- the court as an institution: four numbers, not one ----
   Authority is whether the world obeys. Favour is whether Tetsu keeps you.
   Trust is the five pans taken together. Legitimacy is whether anybody thinks
   the rulings were fair. They move separately, and a court can be feared
   without being believed, or believed without being obeyed. */
export const ironTrustAvg = (c) => {
  const I = c.iron; if (!I) return 0;
  const ns = ironNations(c).filter((v) => !(I.walked || []).includes(v));
  return ns.length ? Math.round(ns.reduce((a, v) => a + (I.trust[v] == null ? 50 : I.trust[v]), 0) / ns.length) : 0;
};

export function ironMood(I, trust) {
  const A = I.authority, G = I.legit;
  if (A >= 65 && G < 40) return "The five obey the Scales because they are afraid of them. Nobody calls the rulings fair, and nobody ignores them either.";
  if (G >= 65 && A < 40) return "Everybody agrees the rulings are fair. Hardly anybody does what they say.";
  if (A >= 65 && G >= 65) return "Obeyed and believed, both at once. Mifune says he has not seen it before and does not expect it to last.";
  if (A < 30 && G < 30) return "Neither feared nor believed. The envoys still come, the way people still go to a shrine whose god has left.";
  if (A >= 55 && G < 45) return "The five mostly do what the Scales say. Fewer of them than you would like think it is fair.";
  if (trust < 40) return "The five pans are light. Whatever the Scales decide, the nations have started deciding for themselves first.";
  return "A court the five mostly obey and mostly believe, which is more than any of them expected of it.";
}


export function ironInit(c) {
  const trust = {};
  GREAT_VILLAGES.forEach((v) => (trust[v] = rr(48, 62)));
  if (c.village && trust[c.village] != null) trust[c.village] = cl(trust[c.village] + 10);
  return ironFix({ seated: false, since: null, trust, walked: [], favour: 60, docket: [], caseNo: 0, heard: 0, right: 0,
           ledger: [], accords: [], failed: [], defiance: null, bribes: 0, exposed: 0, renown: 0, offered: false });
}

/* saves from before the court had an institution get one, at neutral */
export function ironFix(I) {
  if (!I) return I;
  if (I.authority == null) I.authority = 50;
  if (I.legit == null) I.legit = 50;
  ["precedents", "petitions", "recusals", "after", "treaties", "amnesties", "gifts", "reversals", "privateUses"].forEach((k) => { if (!Array.isArray(I[k])) I[k] = []; });
  if (!I.staff) I.staff = {};
  if (!I.cands) I.cands = {};
  if (!I.lean) I.lean = {};
  if (!I.n) I.n = {};
  ["dismissals", "recused", "petitions", "warsBegun", "indicted", "akatsuki", "withdrawals", "amnesties", "overturned"].forEach((k) => { if (I.n[k] == null) I.n[k] = 0; });
  if (I.precNo == null) I.precNo = 0;
  /* a dispute already on the docket from before cases had a shape gets a plain one */
  (I.docket || []).forEach((cs) => {
    if (cs.pol) return;
    cs.pol = { angry: "b", hard: false }; cs.law = cs.law || (cs.right === "a" || cs.right === "b" ? cs.right : "silent");
    cs.human = cs.human || "even"; cs.juris = cs.juris || "clear"; cs.known = cs.known || {};
    cs.exhibits = cs.exhibits || 3; cs.treaties = cs.treaties || 2; cs.witnesses = cs.witnesses || 2;
    if (cs.prec === undefined) cs.prec = null;
  });
  return I;
}


/* who the door opens for */
export function ironWorthy(c) {
  if (eraOf(c).hideVillages || ironNations(c).length < 3) return { ok: false, why: "There are not five nations yet. There is nothing in this hall to judge, and the hall knows it." };
  if (c.rogue) return { ok: false, why: "The Scales do not seat somebody half the world is hunting. Mifune said it without looking up." };
  if (c.rank >= 6 || c.founded) return { ok: false, why: "You wear a hat. The Scales do not seat somebody who is already a party to everything that will ever come through that door." };
  if (c.age < 25) return { ok: false, why: "Come back when you have been badly wrong about something that mattered. The Scales have no use for anybody who has not." };
  const judge = c.bench && c.bench.heard >= 6;
  if (c.standing < 55 && !judge) return { ok: false, why: "Nobody outside your own village knows your name yet. The Scales need a name all five will sit still for." };
  return { ok: true };
}


/* ---- the people who keep the hall running ---- */
export const IRON_POSTS = [
  { id: "clerk", n: "Chief Clerk", d: "Keeps the case files. With one, every file shows roughly what each ruling will cost you with each nation." },
  { id: "treaty", n: "Treaty Keeper", d: "Knows the archive by heart. A treaty reading tells you exactly where the law points and whether the hall may hear the case at all." },
  { id: "evidence", n: "Evidence Keeper", d: "Holds the exhibits. Fewer things go missing, and forged secret evidence is caught more often." },
  { id: "investigator", n: "Samurai Investigator", d: "Your own investigator. Sending someone to look stops costing the Land of Iron's patience, and they look harder." },
  { id: "secretary", n: "Diplomatic Secretary", d: "Reads envoys. Adds a hearing step that tells you who will defy a ruling, and your envoys to walked-out nations persuade better." },
  { id: "marshal", n: "Enforcement Marshal", d: "Carries rulings to gates. Samurai and coalitions enforce more reliably, and hunter-nin orders find their mark sooner." },
  { id: "archivist", n: "Archivist", d: "Keeps the Book of Precedent. No precedent that bears on a case is ever hidden from you." },
];

export const ironPostName = (id) => (IRON_POSTS.find((p) => p.id === id) || { n: id }).n;

export const STAFF_TRAITS = [
  ["meticulous", "Nothing leaves their desk with a comma out of place."],
  ["ambitious", "Wants your chair, and is honest enough to say so."],
  ["devout", "Prays before every hearing. Nobody has asked to whom."],
  ["cynical", "Assumes every envoy is lying, and has so far been right more than wrong."],
  ["loyal to a fault", "Would lie for you. You would rather they did not."],
  ["a gossip", "Knows everything that happens on the Iron road, and tells most of it."],
  ["an idealist", "Came to Tetsu because they believe in it. Try not to cure them of that."],
  ["quiet", "Has said perhaps forty words to you in a year. All of them were useful."],
  ["ruthless", "Gets it done. Do not ask how until you are sure you want to know."],
];

export const STAFF_SECRETS = [
  { k: "pay", t: (v) => "in the pay of " + vName2(v) },
  { k: "missing", t: () => "a former missing-nin, living under another name" },
  { k: "forged", t: () => "the author of the forged papers that got them this post" },
  { k: "family", t: (v) => "raising a child in " + vName2(v) + " that nobody at Tetsu knows about" },
  { k: "akatsuki", t: () => "somebody who once carried messages for the Akatsuki" },
];

export function staffCandidate(c, post) {
  const ns = ironNations(c);
  const from = roll(35) ? "iron" : pick(ns);
  const sec = roll(28) ? pick(STAFF_SECRETS) : null;
  const tr = pick(STAFF_TRAITS);
  const sv = sec && (sec.k === "pay" || sec.k === "family") ? (pick(ns.filter((x) => x !== from)) || pick(ns)) : null;
  return { name: randName(roll(50) ? "m" : "f"), age: rr(24, 61), from, trait: tr[0], about: tr[1], loyalty: rr(35, 92), skill: rr(40, 96),
    secret: sec ? { k: sec.k, v: sv, known: false } : null, since: null, post };
}

export const staffOf = (c, post) => (c && c.iron && c.iron.staff && c.iron.staff[post]) || null;

export const staffSecret = (s) => { if (!s || !s.secret) return ""; const d = STAFF_SECRETS.find((x) => x.k === s.secret.k); return d ? d.t(s.secret.v) : ""; };

export const staffFrom = (s) => (s.from === "iron" ? "the Land of Iron" : vName2(s.from));

export function ironCandidates(c) {
  const I = c.iron;
  IRON_POSTS.forEach((p) => { if (!I.staff[p.id] && (!I.cands[p.id] || I.cands[p.id].year !== c.year)) I.cands[p.id] = { year: c.year, list: [0, 1, 2].map(() => staffCandidate(c, p.id)) }; });
}


/* ---- the reasons you may not be the right person to hear something ---- */
export const IRON_TIES = [
  (s, lab) => "You fought " + lab + "'s field commander in a border skirmish years ago, and you both remember how it ended.",
  (s, lab) => "One of " + lab + "'s envoys trained beside you on an exchange when you were both twelve.",
  (s, lab) => lab + "'s daimyo once sent you a gift you did not send back.",
  (s, lab) => "Your family has an old blood feud with a family sitting in " + lab + "'s delegation.",
  (s, lab) => "You were on the mission that started this. Your name is in " + lab + "'s file on it.",
];

export function ironConflicts(c, cs) {
  const I = c.iron || {}; const out = [];
  if (cs.home) out.push({ side: cs.a.id === c.village ? "a" : "b", t: "Your own village is a party." });
  ["a", "b"].forEach((s) => { const p = cs[s]; if (p && p.id && (I.gifts || []).some((g) => g.v === p.id && c.year - g.y <= 6)) out.push({ side: s, t: "You kept an envelope from " + partyLabel(p) + " within the last six years." }); });
  if (cs.kind === "samurai") out.push({ side: "a", t: "The Land of Iron seated you, and it is a party to this case." });
  if (cs.tie) out.push({ side: cs.tie.side, t: cs.tie.t });
  return out;
}


/* ---- a dispute ---- */
export function buildIronCase(c, force) {
  const I = ironFix(c.iron);
  const ns = ironNations(c).filter((v) => !(I.walked || []).includes(v));
  const running = ((c.world && c.world.wars) || []).filter((w) => w.years > 0 && ns.includes(w.a) && ns.includes(w.b));
  const pool = IRON_CASES.filter((k) => {
    if (k.era != null && eraIndex(c) < k.era) return false;
    if (k.running) return running.length > 0;
    if (k.beast && !BEASTS.some((b) => c.world && c.world.hosts && c.world.hosts[b.id] && c.world.hosts[b.id].alive && !c.world.hosts[b.id].you)) return false;
    return (k.nations || 0) <= ns.length;
  });
  if (!pool.length) return null;
  /* a running war nearly always gets to the court first */
  const recent = I.recent || [];
  let kind = force && force.kind ? ironKind(force.kind) : running.length && roll(50) ? IRON_CASES.find((k) => k.id === "ceasefire") : null;
  if (!kind) {
    const fresh = pool.filter((k) => !recent.includes(k.id) && k.w > 0);
    const src = fresh.length ? fresh : pool.filter((k) => k.w > 0);
    const bag = src.flatMap((k) => Array(k.w).fill(k));
    kind = pick(bag);
  }
  if (!kind) return null;
  I.recent = recent.concat([kind.id]).slice(-8);
  let a, b, beastId = null, war = null;
  if (kind.id === "ceasefire") {
    war = pick(running);
    const aFirst = roll(50);
    a = { id: aFirst ? war.a : war.b }; b = { id: aFirst ? war.b : war.a };
  } else if (kind.nations === 2 || (kind.nations === undefined && !kind.ext)) {
    const x = kind.prefer && ns.includes(kind.prefer) ? kind.prefer : pick(ns); const y = pick(ns.filter((v) => v !== x));
    a = { id: x }; b = { id: y };
  } else if (kind.ext && kind.ext[0] === null) {
    a = { id: kind.prefer && ns.includes(kind.prefer) ? kind.prefer : pick(ns) }; b = { ext: kind.ext[1] };
  } else if (kind.ext && kind.ext[1] === null) {
    a = { ext: kind.ext[0] }; b = { id: force && force.b && ns.includes(force.b) ? force.b : pick(ns) };
  } else if (kind.ext) {
    a = { ext: kind.ext[0] }; b = { ext: kind.ext[1] };
  } else { a = { id: pick(ns) }; b = { id: pick(ns.filter((v) => v !== a.id)) }; }
  if (kind.beast) {
    const held = BEASTS.filter((bb) => c.world.hosts[bb.id] && c.world.hosts[bb.id].alive && !c.world.hosts[bb.id].you);
    const bb = held.find((h) => c.world.hosts[h.id].village === b.id) || pick(held);
    beastId = bb.id;
    const holder = c.world.hosts[bb.id].village;
    if (holder && ns.includes(holder)) b = { id: holder };
    if (kind.id === "host") {
      /* the claimant is the village the beast was originally divided to, if that is somebody else */
      const orig = bb.v && ns.includes(bb.v) && bb.v !== b.id ? bb.v : pick(ns.filter((v) => v !== b.id));
      a = { id: orig };
    }
  }
  const al = partyLabel(a), bl = partyLabel(b);
  const bx = beastId != null ? beastLabel(c, BEASTS.find((x) => x.id === beastId)) : null;
  const person = kind.person ? freshName(c, null) : null;
  /* which way the facts actually lean */
  const rightPool = kind.special.fits === "both" ? ["a", "b", "both", "both"] : kind.special.fits === "neither" ? ["a", "b", "neither"] : ["a", "b", "b", "a"];
  const right = pick(rightPool);
  const other = (s) => (s === "a" ? "b" : "a");
  /* the hidden shape of it: the paper, the people, the politics and the power
     to hear it at all do not have to agree with the facts, or with each other */
  const law = right === "a" || right === "b" ? (roll(64) ? right : other(right)) : pick(["a", "b", "silent"]);
  const human = right === "a" || right === "b" ? (roll(56) ? right : roll(55) ? other(right) : "even") : pick(["a", "b", "even"]);
  const juris = ["ceasefire", "akatsuki", "samurai", "accident"].includes(kind.id) ? "clear" : roll(9) ? "none" : roll(22) ? "contested" : "clear";
  const precs = (I.precedents || []).filter((p) => !p.overturned && p.doctrine === kind.doctrine);
  const prec = precs.length ? (precs.filter((p) => p.landmark).pop() || precs[precs.length - 1]) : null;
  I.caseNo = (I.caseNo || 0) + 1;
  const tieSide = roll(50) ? "a" : "b";
  const cs = {
    no: I.caseNo, year: c.year, kind: kind.id, a, b,
    title: kind.t(al, bl, bx, person), sum: kind.sum(al, bl, bx, person),
    right, law, human, juris, pol: { angry: roll(50) ? "a" : "b", hard: roll(35) },
    fog: !["ceasefire", "akatsuki"].includes(kind.id) && roll(9), distinct: roll(50), known: {},
    prec: prec ? prec.id : null,
    precSeen: prec ? (!!staffOf(c, "archivist") || c.year - prec.year < 8 || roll(35)) : false,
    exhibits: rr(2, 7), treaties: rr(1, 4), witnesses: rr(1, 6),
    place: kind.place ? pick(PLACES) : null, person,
    tie: roll(11) && (tieSide === "a" ? a : b).id ? { side: tieSide, t: pick(IRON_TIES)(tieSide, partyLabel(tieSide === "a" ? a : b)) } : null,
    beam: rr(-12, 12), heard: [], notes: [],
    beast: beastId, war: war ? { a: war.a, b: war.b } : null,
    home: a.id === c.village || b.id === c.village,
    envelope: roll(22) ? { from: roll(50) ? "a" : "b", amount: rr(90, 420) * 1000 } : null,
    done: false,
  };
  if (cs.place && kind.place === "burning") cs.title = cs.title + ", at " + cs.place;
  /* external parties do not send envelopes unless they are a guild or a daimyo */
  if (cs.envelope && ((cs.envelope.from === "a" && a.ext && !["guild", "daimyo"].includes(a.ext)) || (cs.envelope.from === "b" && b.ext && !["guild", "daimyo"].includes(b.ext)))) cs.envelope = null;
  return cs;
}


/* ---- things said in the hall that are not argument ---- */
export const HUMAN_LINES = [
  (s) => "A grandmother from " + s + " came up the Iron road on foot to say one sentence to the court. She said it and went home.",
  (s) => "The witnesses for " + s + " brought a list of names. It took eleven minutes to read.",
  (s) => "A child from " + s + " was asked what happened and drew it instead. The court kept the drawing.",
  (s) => "Nobody on " + s + "'s side of the hall is a soldier. That was the whole of what the witnesses came to say.",
  (s) => s + "'s witnesses did not argue the law. They described a winter.",
];

export const HUMAN_EVEN = [
  "Both sides' witnesses have buried people. The court heard every one of them, and it did not make anything simpler.",
  "The witnesses on each side said nearly the same things about nearly the same losses, and did not look at each other once.",
];

export const SECRET_SOURCES = [
  { id: "anbu", n: "ANBU intelligence", t: (N, F) => "A sealed ANBU file, sent by " + N + " under a black ribbon. It puts " + F + "'s account at the scene hour by hour, and burns an agent nine years under cover to do it." },
  { id: "intercept", n: "An intercepted message", t: (N, F, O) => "A message intercepted and decoded by " + N + "'s cipher corps: orders in " + O + "'s own hand that fit " + F + "'s story exactly." },
  { id: "forbidden", n: "Forbidden jutsu records", t: (N, F) => "A page from " + N + "'s register of forbidden techniques: who signed out what, and when. It helps " + F + "." },
  { id: "ti", n: "An interrogation report", t: (N, F) => "A report from " + N + "'s Torture and Interrogation division. The prisoner in it broke on the second day and said something that helps " + F + "." },
  { id: "spy", n: "A spy's report", t: (N, F, O) => "A spy inside " + O + "'s council has sent a copy of the minutes. They help " + F + ". Using them in the open burns the spy." },
  { id: "beast", n: "The word of a tailed beast", t: (N, F) => "A tailed beast, speaking through its host, has told the court what it saw from inside the seal. It helps " + F + ", if the court can take a beast's word for anything." },
  { id: "akatsuki", n: "Akatsuki intelligence", t: (N, F) => "One of the Vault's inmates has offered, through the slot, an Akatsuki file on the whole affair. It helps " + F + ". It is also exactly what an Akatsuki member would forge." },
];

export function makeSecret(c, cs) {
  const ns = ironNations(c);
  const src = pick(SECRET_SOURCES.filter((x) => x.id !== "akatsuki" || (c.vault && c.vault.inmates.some((i) => i.status === "held" && i.protocol))));
  const truth = cs.right === "a" || cs.right === "b" ? cs.right : pick(["a", "b"]);
  const planted = roll(src.id === "akatsuki" ? 50 : 22);
  const side = planted ? (truth === "a" ? "b" : "a") : truth;
  const N = src.id === "beast" || src.id === "akatsuki" ? null : pick(ns);
  const F = partyLabel(cs[side]), O = partyLabel(cs[side === "a" ? "b" : "a"]);
  return { src: src.id, n: src.n, txt: src.t(N ? vName2(N) : "", F, O), side, planted, nation: N, done: null };
}


/* one thing heard in the hall */
export function ironHearStep(c, L, cs, arg) {
  const I = ironFix(c.iron); const K = ironKind(cs.kind);
  const al = partyLabel(cs.a), bl = partyLabel(cs.b);
  const lab = (s) => (s === "a" ? al : bl);
  const target = cs.right === "a" ? -70 : cs.right === "b" ? 70 : 0;
  if (!cs.known) cs.known = {};
  cs.heard.push(arg);
  const move = (d) => { cs.beam = Math.max(-100, Math.min(100, Math.round(cs.beam + d))); return d; };
  const p0 = cs.prec != null ? (I.precedents || []).find((x) => x.id === cs.prec) : null;
  if (arg === "a") {
    const d = move(-(cs.right === "a" ? rr(12, 24) : rr(4, 11)));
    cs.notes.push({ t: al.toUpperCase(), txt: pick(K.lines.a), d });
  } else if (arg === "b") {
    const d = move(cs.right === "b" ? rr(12, 24) : rr(4, 11));
    cs.notes.push({ t: bl.toUpperCase(), txt: pick(K.lines.b), d });
  } else if (arg === "samurai") {
    const inv = staffOf(c, "investigator");
    if (!inv) I.favour = cl(I.favour - 2);
    const who = inv ? "YOUR INVESTIGATOR, " + inv.name.toUpperCase() : "THE SAMURAI WHO WENT TO LOOK";
    if (cs.fog) {
      cs.notes.push({ t: who, d: 0, txt: "They looked for a week and came back with more questions than they left with. Whatever happened, nobody who knows is going to say, and nobody who is going to say knows." });
      cs.known.evidence = "fog";
    } else {
      const acc = inv ? 0.45 + inv.skill / 250 : 0.6;
      /* samurai can be fooled, or bought. a good investigator is harder to do either to */
      const reliable = roll(inv ? cl(78 + Math.round(inv.skill / 5), 78, 97) : 80);
      const seen = reliable ? cs.right : pick(["a", "b", "both", "neither"].filter((x) => x !== cs.right));
      cs.evSeen = seen;
      const tgt = seen === "a" ? -70 : seen === "b" ? 70 : 0;
      const d = move(Math.round((tgt - cs.beam) * acc));
      cs.notes.push({ t: who, d, txt: seen === "a" ? pick(K.lines.a) + " They checked it twice."
        : seen === "b" ? pick(K.lines.b) + " They checked it twice."
        : seen === "both" ? "Both accounts are true and both are missing the half that makes the other side look better. The samurai says so, and says it is the most ordinary thing about the case."
        : "Neither account survived a week of somebody actually looking. The samurai came back and said this court is being used, and did not say by whom." });
      cs.known.evidence = true;
    }
    if (p0 && cs.precSeen) {
      cs.known.distinct = true;
      cs.notes.push({ t: "ON THE PRECEDENT", d: 0, txt: cs.distinct ? "It differs from " + p0.name + " in one respect that matters, and the samurai can say which." : "It is " + p0.name + " again, with different names on it." });
    }
  } else if (arg === "treaty") {
    const keeper = staffOf(c, "treaty");
    const d = move(cs.law === "a" ? -rr(6, 14) : cs.law === "b" ? rr(6, 14) : -Math.round(cs.beam * 0.3));
    cs.notes.push({ t: keeper ? "THE TREATY KEEPER, " + keeper.name.toUpperCase() : "THE TREATIES", d, txt:
      (cs.law === "silent" ? "The treaties say nothing about this at all. Both envoys have been quoting a silence. "
        : "Read in full, the treaties favour " + lab(cs.law) + ". ")
      + pick([
        "The clause they are both quoting was amended after the Second War, and only one of them is quoting the amendment.",
        "The treaty says what the envoys say it says. It also says two other things, further down, that neither envoy mentioned.",
        "The original in the Land of Iron's archive differs from both of the copies the envoys brought.",
        "One of the councils never ratified it. Everybody has behaved for thirty years as though it had.",
      ])
      + (cs.juris === "none" ? " And nothing either nation ever signed gives this hall the power to hear it."
        : cs.juris === "contested" ? " Whether this hall may hear it at all turns on a clause the archive holds in two different versions."
        : " The hall's power to hear it is plain.") });
    cs.known.law = true;
    cs.known.juris = keeper || roll(75) ? true : "unclear";
  } else if (arg === "witness") {
    const d = move(cs.human === "a" ? -rr(3, 8) : cs.human === "b" ? rr(3, 8) : 0);
    cs.notes.push({ t: "THE WITNESSES", d, txt: cs.human === "even" ? pick(HUMAN_EVEN) : pick(HUMAN_LINES)(lab(cs.human)) });
    cs.known.human = true;
  } else if (arg === "secretary") {
    const s = staffOf(c, "secretary");
    cs.notes.push({ t: "THE DIPLOMATIC SECRETARY" + (s ? ", " + s.name.toUpperCase() : ""), d: 0, txt: cs.pol.hard
      ? lab(cs.pol.angry) + " will not accept losing this. Their envoy has already drafted the refusal, and showed it to me by accident on purpose."
      : lab(cs.pol.angry) + "'s envoy will complain beautifully if they lose, and then comply. The other side has not decided yet." });
    cs.known.pol = true;
  } else if (arg === "mifune") {
    let txt;
    const lp = (I.precedents || []).slice(-1)[0];
    if (p0 && !cs.precSeen) {
      cs.precSeen = true;
      txt = "“The scales remember.” He said nothing else for a while. Then: “" + p0.year + ". " + p0.name + ". " + (p0.by === c.name ? "You were in that chair.”" : "You were not in that chair. The Scales were.”");
    } else if (cs.law !== "silent" && cs.human !== "even" && cs.law !== cs.human && roll(70)) {
      cs.mifuneAsk = true;
      txt = "ARBITER: The treaty permits it.\nMIFUNE: Permits?\nARBITER: Yes.\nMIFUNE: I did not ask what the paper permits.";
    } else if (!cs.known.pol && roll(55)) {
      cs.known.pol = true;
      txt = "“" + lab(cs.pol.angry) + "'s envoy " + (cs.pol.hard ? "has had his bags packed since the first morning. I do not think he means to carry them home empty.”" : "complains beautifully. I have never once seen him disobey anything.”");
    } else if (lp && roll(50)) {
      txt = lp.right ? "“" + lp.name + " was sound. It will cost you anyway.”" : "“I have thought about " + lp.name + " since. I have not stopped.”";
    } else if (cs.juris !== "clear" && roll(60)) {
      txt = "“Before you ask who is right, ask whether this hall should be hearing it at all.”";
    } else txt = "“" + pick(MIFUNE) + "”";
    const d = move(target === 0 ? 0 : (target < 0 ? -rr(2, 6) : rr(2, 6)));
    cs.notes.push({ t: "MIFUNE", d, txt });
  }
  if (!cs.secret && cs.heard.length >= 2 && roll(26)) cs.secret = makeSecret(c, cs);
}

/* what Mifune meant, if you ask */
export function ironMifuneMeant(c, cs) {
  const al = partyLabel(cs.a), bl = partyLabel(cs.b);
  cs.mifuneAsk = "done"; cs.known.human = true;
  cs.notes.push({ t: "MIFUNE", d: 0, txt: "“Ask who will be burying people whichever way you rule,” he said. “Then ask who will be burying more.” "
    + (cs.human === "even" ? "He looked at both sides of the hall for a long time, and not at either one for longer." : "For a moment he looked toward " + (cs.human === "a" ? al : bl) + "'s side of the hall, and then he looked at his sword.") });
}

/* the file's own reading of what has been established */
export function ironFindings(c, cs) {
  const k = cs.known || {}; const al = partyLabel(cs.a), bl = partyLabel(cs.b); const lab = (s) => (s === "a" ? al : bl);
  const sup = [], not = [];
  if (k.evidence === "fog") not.push("What actually happened. Nobody who knows is saying.");
  else if (k.evidence) { const ev = cs.evSeen || cs.right; sup.push(ev === "a" || ev === "b" ? "The account given by " + lab(ev) + "." : ev === "both" ? "Part of each account, and neither in full." : "Neither account, in any particular that matters."); }
  else not.push("Which account is true. Not everything has been heard.");
  if (k.law) (cs.law === "silent" ? not.push("Anything in the treaties. They are silent.") : sup.push("A reading of the treaties that favours " + lab(cs.law) + "."));
  else not.push("What the treaties actually say.");
  if (k.human) sup.push(cs.human === "even" ? "That both sides have lost about the same." : "That the heavier human cost of this falls on " + lab(cs.human) + ".");
  else not.push("Who pays for this ruling in lives.");
  if (k.juris === true) (cs.juris === "clear" ? sup.push("The hall's power to hear it.") : cs.juris === "none" ? not.push("That this hall has any power to decide it.") : not.push("Jurisdiction, beyond argument."));
  else if (k.juris === "unclear") not.push("Jurisdiction. The archive's reading was unclear.");
  return { sup, not };
}


/* ---- the Book of Precedent ---- */
export function ironPrecName(I, K, cs, al, bl, year) {
  let nm = K.landmark && !(I.precedents || []).some((p) => p.kind === K.id) ? K.landmark
    : cs.place && K.place === "burning" ? "The Burning of " + cs.place
    : cs.place ? "The " + cs.place.replace(/^the /, "").replace(/^./, (x) => x.toUpperCase()) + " Precedent"
    : al.replace(/^the /, "") + " v. " + bl.replace(/^the /, "");
  if ((I.precedents || []).some((p) => p.name === nm)) nm += " (" + year + ")";
  return nm;
}

export function ironReversal(c, L) {
  const I = c.iron; I.reversals.push(c.year);
  const recent = I.reversals.filter((y) => c.year - y < 10).length;
  I.authority = cl(I.authority - 2);
  if (recent > 3) {
    I.authority = cl(I.authority - 6);
    P(L, "That is " + recent + " reversals in ten years. A court that keeps changing its mind is not a court anybody has to obey, and the envoys have started saying so.", "b");
  }
}


/* ---- petitions for reconsideration ---- */
export const PETITION_GROUNDS = {
  evidence: { n: "New evidence", d: "A witness nobody called has come forward with a sealed account." },
  procedure: { n: "Procedural error", d: "The Scales ruled without hearing one of the parties in full." },
  treaty: { n: "A treaty overlooked", d: "A signed clause the Scales never read, which they say decides the matter." },
  corruption: { n: "Proof of corruption", d: "A receipt, in the Arbiter's own hand." },
  changed: { n: "Changed circumstances", d: "What the ruling assumed is no longer true." },
};

export function ironMakePetition(c, cs, by) {
  const I = c.iron;
  const g = [];
  if (cs.bribedBy && cs.bribedBy !== by) g.push("corruption");
  if (!(cs.heard.includes("a") && cs.heard.includes("b"))) g.push("procedure");
  if (!cs.heard.includes("treaty") && cs.law === by) g.push("treaty");
  g.push("evidence", "changed");
  const ground = roll(70) ? g[0] : pick(g);
  const genuine = ["corruption", "procedure", "treaty"].includes(ground) ? true : cs.correct ? roll(15) : roll(72);
  I.petNo = (I.petNo || 0) + 1;
  const slim = JSON.parse(JSON.stringify(cs));
  return { id: I.petNo, no: cs.no, title: cs.title, by, byLabel: partyLabel(cs[by]), byId: cs[by].id || null, ground, genuine,
    year: c.year + 1, filed: c.year, done: null, investigated: false, cs: slim };
}

export function ironPetition(c, L, id, choice) {
  const I = ironFix(c.iron); const p = I.petitions.find((x) => x.id === id && !x.done); if (!p) return;
  const G = PETITION_GROUNDS[p.ground];
  const oid = p.cs[p.by === "a" ? "b" : "a"].id || null;
  const made = p.cs.made != null ? I.precedents.find((x) => x.id === p.cs.made) : null;
  if (choice === "investigate") {
    if (p.investigated) return;
    p.investigated = true;
    if (!staffOf(c, "investigator")) I.favour = cl(I.favour - 3);
    P(L, p.genuine ? "The samurai came back from " + p.byLabel + " and said the petition is sound. " + G.n + ", and it is real." : "The samurai came back and said the petition is thinner than it looks. " + G.n + ", of a sort.", "n");
    return;
  }
  p.done = choice; I.n.petitions++;
  if (choice === "reject") {
    if (p.genuine) { I.legit = cl(I.legit - 4); if (p.byId) I.trust[p.byId] = cl(I.trust[p.byId] - 6); P(L, "You rejected " + p.byLabel + "'s petition. It was a good petition, and they will say so to anybody who asks.", "n"); }
    else { I.authority = cl(I.authority + 2); I.legit = cl(I.legit + 1); P(L, "You rejected " + p.byLabel + "'s petition in one sentence. It deserved no more than that, and the hall knew it.", "n"); }
  } else if (choice === "reopen") {
    const r = JSON.parse(JSON.stringify(p.cs));
    I.caseNo = (I.caseNo || 0) + 1;
    Object.assign(r, { no: I.caseNo, reopened: p.no, done: false, ruling: null, year: c.year, fromPrec: p.cs.made != null ? p.cs.made : null, made: null, secret: r.secret && r.secret.done ? r.secret : null });
    if (r.prec != null && r.prec === r.fromPrec) r.prec = null;
    r.envelope = null;
    const target = r.right === "a" ? -70 : r.right === "b" ? 70 : 0;
    const d = p.genuine ? Math.round((target - r.beam) * 0.35) : 0;
    r.beam = Math.max(-100, Math.min(100, r.beam + d));
    r.notes.push({ t: "THE PETITION", d, txt: G.n + ": " + G.d + (p.genuine ? " It holds up when the hall looks at it." : " It is thinner than it looked when it arrived.") });
    I.docket = (I.docket || []).concat([r]);
    I.legit = cl(I.legit + 1);
    P(L, "You reopened " + p.title + ". It is back on the docket as No. " + r.no + ", with everything the hall heard the first time still on file.", "n");
  } else if (choice === "revise") {
    if (p.byId) I.trust[p.byId] = cl(I.trust[p.byId] + 6);
    if (oid) I.trust[oid] = cl(I.trust[oid] - 3);
    I.legit = cl(I.legit + (p.genuine ? 2 : -2)); I.authority = cl(I.authority - 1);
    P(L, "You revised the ruling in " + p.title + " in part. Nobody was entirely satisfied, which at Tetsu is a kind of success.", "n");
  } else if (choice === "overturn") {
    if (p.byId) I.trust[p.byId] = cl(I.trust[p.byId] + 10);
    if (oid) I.trust[oid] = cl(I.trust[oid] - 8);
    I.legit = cl(I.legit + (p.genuine ? 5 : -6)); I.authority = cl(I.authority - 4);
    ironReversal(c, L); I.n.overturned++;
    if (made && !made.overturned) made.overturned = c.year;
    P(L, "You overturned your own ruling in " + p.title + ". " + (p.genuine ? "It was the right thing, and it was expensive." : "It was not wrong the first time. It is now."), p.genuine ? "g" : "b");
    newsItem(c, "The Iron Scales have overturned their own ruling in " + lc1(p.title) + " on a petition from " + p.byLabel + ". What was done under the old ruling cannot all be undone.", "THE COURTS", true);
    I.ledger = (I.ledger || []).concat([{ y: c.year, txt: p.title + ", overturned on petition." }]).slice(-30);
  }
}


/* ---- a ruling, and everything it does ----
   o.panel: the four other nations ruled because you stepped aside.
   o.stance: what you said about a precedent you are departing from. */
export function ironRule(c, L, cs, arg, o = {}) {
  const I = ironFix(c.iron); const K = ironKind(cs.kind); if (!K) return;
  const ns = ironNations(c);
  const al = partyLabel(cs.a), bl = partyLabel(cs.b);
  const opts = ironRulings(K, al, bl);
  const temper = arg === "ta" || arg === "tb";
  const base = arg === "ta" ? "fa" : arg === "tb" ? "fb" : arg;
  const R = opts.find((x) => x.id === base) || null;
  cs.done = true; cs.ruling = arg; cs.ruledYear = c.year;
  if (!o.panel) I.heard = (I.heard || 0) + 1;
  const right = cs.right;
  const merits = !["dismiss", "nojuris"].includes(arg);
  let correct = false;
  if (arg === "fa" || arg === "fb") correct = right === R.side;
  else if (temper) correct = right === R.side || right === "both";
  else if (arg === "dismiss") correct = right === "neither";
  else if (arg === "nojuris") correct = cs.juris === "none" || (cs.juris === "contested" && right === "neither");
  else if (R) correct = R.fits === right;
  cs.correct = correct;
  if (!o.panel && correct) I.right = (I.right || 0) + 1;
  const side = merits && R ? R.side : null;
  const win = side === "a" ? cs.a : side === "b" ? cs.b : null;
  const lose = side === "a" ? cs.b : side === "b" ? cs.a : null;
  const wid = win && win.id, lid = lose && lose.id;
  const k = (temper ? 0.5 : 1) * (o.panel ? 0.5 : 1);
  const said = [];
  /* the pans */
  if (!o.panel && lid) { rememberVillage(c, lid, "The Arbiter ruled against us at Tetsu", -4); const lk = c.line && c.line[lid] && c.line[lid].current; if (lk && lk.name) remember(c, lk.name, "You ruled against my village at Tetsu in " + c.year, -5); kageDecide(c, lid, "rejected", "lost a case at Tetsu, and said so"); }
  if (!o.panel && wid) { rememberVillage(c, wid, "The Arbiter found for us at Tetsu", 3); kageDecide(c, wid, "accepted", "won a case at Tetsu"); }
  if (lid) I.trust[lid] = cl(I.trust[lid] - Math.round(rr(8, 14) * k));
  if (wid) I.trust[wid] = cl(I.trust[wid] + Math.round(rr(3, 7) * k));
  ns.forEach((v) => { if (v !== wid && v !== lid) I.trust[v] = cl(I.trust[v] + (correct ? rr(2, 4) : -rr(1, 3))); });
  /* the side that was right and lost does not forget */
  const rightSide = right === "a" ? cs.a : right === "b" ? cs.b : null;
  if (!correct && rightSide && rightSide.id && rightSide.id === lid) I.trust[lid] = cl(I.trust[lid] - Math.round(rr(10, 18) * k));
  if (!correct && merits && (right === "both" || right === "neither")) ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 1)));
  /* a wrong ruling that the law or the witnesses would defend is not the same as a wrong one */
  const defensible = !correct && merits && R && R.side && (R.side === cs.law || R.side === cs.human);
  if (!o.panel) {
    I.favour = cl(I.favour + (correct ? rr(2, 5) : defensible ? -1 : -rr(2, 5)));
    I.renown = (I.renown || 0) + (correct ? 2 : 1);
    I.legit = cl(I.legit + (correct ? 2 : -3));
    if (correct) I.authority = cl(I.authority + 1);
  }
  /* whether the hall had the power to decide it at all */
  if (cs.juris === "none" && merits) { I.legit = cl(I.legit - 4); I.authority = cl(I.authority + 1); said.push("Nothing either party ever signed gave this hall the power to decide that. You decided it anyway, and they both know it."); }
  if (arg === "nojuris") {
    if (cs.juris === "none") { I.legit = cl(I.legit + 3); said.push("You said the hall had no power to hear it, and you were right. It is a strange thing to be thanked for."); }
    else if (cs.juris === "clear") { I.authority = cl(I.authority - 4); if (cs.a.id) I.trust[cs.a.id] = cl(I.trust[cs.a.id] - 6); said.push("The hall plainly had the power to hear it. Declining looked like fear, and " + al + " said so on the steps."); }
  }
  if (!merits && !o.panel) I.n.dismissals++;
  /* the letter against the people */
  if (side && cs.law === side && cs.law !== right) { I.authority = cl(I.authority + 2); I.legit = cl(I.legit - 2); said.push("You ruled by the letter of the treaty, against the weight of the facts. The five will know exactly what the Scales will do with a treaty. They will not all think it was just."); }
  if (side && cs.human === side && cs.human !== "even") I.legit = cl(I.legit + 2);
  const tag = temper ? "mercy" : (K.tags || {})[base] || (arg === "nojuris" ? "law" : null);
  if (tag && !o.panel) I.lean[tag] = (I.lean[tag] || 0) + 1;
  /* a ruling that went the way the money went */
  if (cs.bribedBy && side === cs.bribedBy) I.boughtRulings = (I.boughtRulings || 0) + 1;
  /* a judge with a stake in it */
  if (!o.panel && side) {
    const cf = ironConflicts(c, cs);
    if (cf.length) {
      if (cf.some((x) => x.side === side)) { I.legit = cl(I.legit - 6); said.push("You had a stake in this, you did not step aside, and you found for the side you had the stake in. The hall noticed."); }
      else { I.legit = cl(I.legit + 2); said.push("You had a stake in this, and you found against it. That was noticed too."); }
    }
  }
  /* your own village in the dock of the world */
  if (cs.home && !o.panel) {
    if (lid === c.village) { c.standing = cl(c.standing - rr(4, 9)); said.push("You found against your own village in front of the world. Home will not thank you. The other four have taken note."); ns.forEach((v) => { if (v !== c.village) I.trust[v] = cl(I.trust[v] + 3); }); }
    else if (wid === c.village && !correct) { ns.forEach((v) => { if (v !== c.village) I.trust[v] = cl(I.trust[v] - 4); }); said.push("You found for your own village and you were wrong to. Everybody in the hall saw exactly which way the Arbiter leaned."); }
  }
  if (c.world && c.world.stability) {
    if (wid) c.world.stability[wid] = cl((c.world.stability[wid] || 50) + rr(2, 6));
    if (lid) c.world.stability[lid] = cl((c.world.stability[lid] || 50) - rr(2, 6));
  }
  const rulingName = arg === "dismiss" ? "dismissed" : arg === "nojuris" ? "dismissed for want of jurisdiction"
    : (arg === "fa" || arg === "ta") && !(K.labels && K.labels.fa) ? "for " + al + (temper ? ", with the remedy tempered" : "")
    : (arg === "fb" || arg === "tb") && !(K.labels && K.labels.fb) ? "for " + bl + (temper ? ", with the remedy tempered" : "")
    : R.n.charAt(0).toLowerCase() + R.n.slice(1) + (temper ? ", with the remedy tempered" : "");
  P(L, (o.panel ? "The panel of the four ruled in " : "The Scales have ruled in ") + lc1(cs.title) + ": " + rulingName + "."
    + (o.panel ? "" : cs.fog ? " Nobody in the hall knows whether that was right. Perhaps nobody ever will." : correct ? "" : " Somewhere in the hall somebody knows you got it wrong."), correct ? "g" : "n");
  said.forEach((s) => P(L, s, "n"));

  /* ---- what it actually does to the world ---- */
  let big = false;
  const W = c.world || {};
  const stopWar = (x, y) => {
    const war = (W.wars || []).find((w) => w.years > 0 && ((w.a === x && w.b === y) || (w.a === y && w.b === x)));
    if (!war) return false;
    war.years = 0; I.wars = (I.wars || 0) + 1; big = true;
    addTitle(c, "Ended a war from Tetsu");
    const wid2 = chron(c, { cat: "war", big: true, line: c.name, txt: "The Iron Scales halt the war between " + vName2(x) + " and " + vName2(y) + ". The Arbiter, " + c.name + ", ordered both armies to stand down." });
    echo(c, "warEnded", 25, { a: x, b: y, root: wid2, by: c.name });
    deed(c, L, "impossiblepeace", c.name);
    P(L, "It held. " + vName2(x) + " and " + vName2(y) + " stood down on the day the ruling was read, and the samurai walked the line between them.", "e");
    newsItem(c, "THE IRON SCALES HAVE ENDED A WAR. " + vName2(x) + " and " + vName2(y) + " have stood down by order of the court at Tetsu, and samurai of the Land of Iron are walking the line between them.", "WAR", true);
    return true;
  };
  if (cs.kind === "host" && cs.beast != null && W.hosts && W.hosts[cs.beast]) {
    const bx = BEASTS.find((x) => x.id === cs.beast);
    const to = arg === "fa" || arg === "ta" ? cs.a.id : arg === "fb" || arg === "tb" ? cs.b.id : arg === "choose" ? (cs.right === "a" ? cs.a.id : cs.b.id) : null;
    if (to && W.hosts[cs.beast].village !== to) {
      W.hosts[cs.beast].village = to; big = true;
      newsItem(c, "By ruling of the Iron Scales, the host of " + beastLabel(c, bx) + " is to be returned to " + vName2(to) + ". " + (arg === "choose" ? "The host was asked, in open session, and answered." : "Nobody asked the host."), "THE BEASTS", true);
    } else if (to) newsItem(c, "The Iron Scales have left " + beastLabel(c, bx) + " where it is, with " + vName2(to) + ". " + (arg === "choose" ? "The host chose to stay, out loud, in front of both envoys." : ""), "THE BEASTS");
  }
  if (cs.kind === "ceasefire" && (arg === "cease" || arg === "fa" || arg === "ta") && cs.war) {
    const refuser = cs.b.id;
    const war = (W.wars || []).find((x) => x.years > 0 && ((x.a === cs.war.a && x.b === cs.war.b) || (x.a === cs.war.b && x.b === cs.war.a)));
    if (war && (I.trust[refuser] || 0) >= 40 - Math.round((I.authority - 50) / 4)) stopWar(cs.war.a, cs.war.b);
    else if (war) {
      I.defiance = { nation: refuser, year: c.year, what: "the ceasefire", no: cs.no };
      P(L, vName2(refuser) + " heard the ruling and walked out of the hall before it was finished being read. The war goes on, and now it goes on in defiance of you.", "b");
    }
  }
  if (cs.kind === "accident" && arg === "halt" && cs.a.id && cs.b.id) {
    if (!stopWar(cs.a.id, cs.b.id)) P(L, vName2(cs.a.id) + " and " + vName2(cs.b.id) + " were not yet fighting when the ruling was read, and both sets of troops went home from the fort. The samurai stayed, to find out who lit it.", "g");
    I.after.push({ due: c.year + rr(1, 3), kind: "hand", no: cs.no, title: cs.title, a: cs.a.id, b: cs.b.id });
  }
  if (cs.kind === "akatsuki" && (arg === "outlaw" || arg === "fa" || arg === "ta")) {
    let n2 = 0; big = true;
    AKATSUKI_RINGS.forEach((r) => { if (NAMED[r.who] && !isDead(c, r.who) && bookName(c, { name: NAMED[r.who].name, tier: "S", why: "outlawed by all five nations under the Iron Scales", by: "the Iron Scales", named: r.who, pw: lvlOf(c, r.who), warrant: "fugitive" })) n2++; });
    ns.forEach((v) => (I.trust[v] = cl(I.trust[v] + 3)));
    P(L, "The Akatsuki are outlaws of all five nations. " + n2 + " name" + (n2 === 1 ? "" : "s") + " went into every Bingo Book on the continent with the Land of Iron's seal on the page, every one of them an international fugitive.", "e");
    newsItem(c, "THE AKATSUKI ARE OUTLAWED. By ruling of the Iron Scales, every member of the organisation is listed S-rank in all five nations at once.", "BINGO BOOK", true);
  }
  if (cs.kind === "daimyo" && (arg === "fb" || arg === "tb") && c.daimyo && cs.b.id && c.daimyo[cs.b.id]) {
    const old = c.daimyo[cs.b.id].name; const land = (VILLAGES.find((v) => v.id === cs.b.id) || {}).land || "the land";
    c.daimyo[cs.b.id] = { name: randName(roll(50) ? "m" : "f"), since: c.year }; big = true;
    newsItem(c, "The Daimyo of " + land + " has been deposed by ruling of the Iron Scales. " + old + " leaves for the coast; " + c.daimyo[cs.b.id].name + " takes the seat and the empty treasury.", "THE COURTS", true);
  }
  if (cs.kind === "samurai") {
    if (arg === "fa" || arg === "ta") { I.favour = cl(I.favour + 8); if (cs.b.id) I.trust[cs.b.id] = cl(I.trust[cs.b.id] - 6); }
    else if (arg === "fb" || arg === "tb" || arg === "recuse") { I.favour = cl(I.favour - (arg === "recuse" ? 3 : 8)); ns.forEach((v) => (I.trust[v] = cl(I.trust[v] + (arg === "recuse" ? 4 : 2)))); P(L, arg === "recuse" ? "You would not judge your own house. Mifune said nothing at all for the rest of the day." : "You found against the Land of Iron, in the Land of Iron. Mifune bowed to you afterwards, which he has never done.", "e"); }
  }
  if (cs.kind === "beastright" && cs.beast != null && W.hosts && W.hosts[cs.beast]) {
    const bx = BEASTS.find((x) => x.id === cs.beast);
    if (arg === "fa" || arg === "ta") {
      W.hosts[cs.beast].alive = false; W.hosts[cs.beast].released = true; big = true;
      W.loose = (W.loose || []).concat([cs.beast]);
      ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 10)));
      addTitle(c, "Freed " + (bx ? bx.name : "a tailed beast"));
      P(L, "You freed it. The seal came off in the hall itself, with the host holding your hand, and " + (bx ? bx.name : "it") + " walked out through a wall and went east, and did not hurt anybody on the way.", "e");
      newsItem(c, "THE IRON SCALES HAVE RELEASED A TAILED BEAST. " + (bx ? bx.name : "A tailed beast") + " is free for the first time since the villages divided the nine. All five nations have lodged objections. It has not answered any of them.", "THE BEASTS", true);
    } else if (arg === "recognise") {
      revealBeast(c, cs.beast); big = true;
      newsItem(c, "The Iron Scales have ruled that " + (bx ? bx.name : "a tailed beast") + " is a person, and must be spoken to as one. It stays sealed. Nobody in any village is sure what to do with the first half of that ruling.", "THE BEASTS", true);
    }
  }
  if (cs.kind === "contract" && c.summon) {
    const won = arg === "fa" || arg === "ta" ? "Toads of Mount Myoboku" : arg === "fb" || arg === "tb" ? "Snakes of Ryuchi Cave" : null;
    if (won && c.summon === won) { c.stats.cha = cl(c.stats.cha + 4); P(L, "The next time you summoned, the " + won.split(" ")[1] + " came quicker than they have ever come. They remember who sat in that hall.", "g"); }
    else if (won) P(L, "Your own summons were very quiet the next time you called. They know which way you ruled.", "n");
  }
  if (cs.kind === "hero" && cs.person) {
    if (arg === "fb" || arg === "tb") bookName(c, { name: cs.person, rank: "S-rank missing-nin", tier: "S", why: "the murder of two jonin, upheld by the Iron Scales", by: "the Iron Scales", from: cs.b.id, pw: rr(80, 90), age: rr(30, 48), warrant: "capture" });
    newsItem(c, arg === "fa" || arg === "ta" ? "The Iron Scales have erased the Bingo Book entry of " + cs.person + ", who held a dam over a town of " + al + " for six hours. Two families in " + bl + " have said they will not stop looking." : arg === "suspend" ? "The Iron Scales have suspended the listing of " + cs.person + " for ten years. Every hunter-nin on the continent has been told to leave them alone, for now." : cs.person + " stays in the Bingo Book, by ruling of the Iron Scales, dam or no dam.", "BINGO BOOK");
  }
  if (cs.kind === "daimyowar" && (arg === "fa" || arg === "ta") && cs.b.id && W.wars && roll(50)) {
    const tgt = pick(ns.filter((v) => v !== cs.b.id));
    if (tgt && !W.wars.some((w) => w.years > 0 && [w.a, w.b].includes(cs.b.id) && [w.a, w.b].includes(tgt))) {
      W.wars.push({ a: cs.b.id, b: tgt, years: rr(1, 3), great: false, no: 0 }); I.n.warsBegun++; big = true;
      newsItem(c, vName2(cs.b.id) + " has marched on " + vName2(tgt) + " at its daimyo's order, which the Iron Scales ruled it must obey.", "WAR", true);
    }
  }
  if (["nokage", "lab", "clone", "beastchild", "wolf", "refugee", "timeslip", "swords", "lostvillage", "bloodline"].includes(cs.kind) && merits) big = big || roll(40);
  /* ---- the Book of Precedent ---- */
  const pole = merits ? (K.poles || {})[base] || null : null;
  let newPrec = !!pole;
  if (cs.fromPrec != null && pole) {
    const op = I.precedents.find((x) => x.id === cs.fromPrec);
    if (op && !op.overturned) {
      if (op.pole === pole) { op.cites = (op.cites || 0) + 1; newPrec = false; P(L, "Heard again, it came out the same way. " + op.name + " stands, and stands firmer for it.", "n"); }
      else { op.overturned = c.year; op.overturnedBy = cs.no; I.n.overturned++; ironReversal(c, L); P(L, "Heard again, it came out the other way. " + op.name + " is overturned by its own author.", "n"); }
    }
  }
  const p0 = cs.prec != null ? I.precedents.find((x) => x.id === cs.prec) : null;
  if (p0 && pole && !p0.overturned) {
    if (p0.pole === pole) {
      p0.cites = (p0.cites || 0) + 1; newPrec = false;
      if (!o.panel) { I.legit = cl(I.legit + 2); I.authority = cl(I.authority + 2); }
      P(L, "It follows " + p0.name + ". The Scales said the same thing twice, and the five heard it both times.", "n");
    } else {
      const st = o.panel ? "panel" : o.stance || "ignore";
      if (st === "panel") {
        p0.distinguished = (p0.distinguished || 0) + 1;
        P(L, "The panel departed from " + p0.name + " and explained why at considerable length. Nobody blamed you for it. Nobody credited you either.", "n");
      } else if (st === "distinguish") {
        if (cs.distinct) { I.legit = cl(I.legit + 1); p0.distinguished = (p0.distinguished || 0) + 1; P(L, "You distinguished it from " + p0.name + ", and it was a real distinction. Both rulings stand.", "n"); }
        else { I.legit = cl(I.legit - 4); I.authority = cl(I.authority - 1); P(L, "You distinguished it from " + p0.name + ". It was the same case with different names on it, and everybody in the hall could see that.", "b"); }
      } else if (st === "overturn") {
        p0.overturned = c.year; p0.overturnedBy = cs.no; I.n.overturned++;
        ironReversal(c, L);
        I.authority = cl(I.authority - 3);
        I.legit = cl(I.legit + (p0.right ? -3 : 4));
        P(L, "You overturned " + p0.name + ". " + (p0.right ? "It was sound law, and it is gone." : "It was wrong, and it has been wrong since " + p0.year + ". It is gone."), p0.right ? "b" : "g");
        newsItem(c, "The Iron Scales have overturned " + p0.name + " (" + p0.year + "). " + DOCTRINES[K.doctrine].n + " means something different this morning.", "THE COURTS", true);
      } else {
        I.legit = cl(I.legit - 5); I.authority = cl(I.authority - 3);
        P(L, "You ruled against " + p0.name + " without saying a word about it. The Book of Precedent now says two different things, and both envoys have a copy.", "b");
        newsItem(c, "Envoys at Tetsu noted that the Arbiter ruled directly against " + p0.name + " and did not mention it. Advocates in all five villages are now citing whichever one suits them.", "THE COURTS");
      }
    }
  }
  if (newPrec) {
    const first = !I.precedents.some((x) => x.doctrine === K.doctrine);
    const pr = { id: ++I.precNo, no: cs.no, year: c.year, kind: K.id, doctrine: K.doctrine, pole, name: ironPrecName(I, K, cs, al, bl, c.year),
      holding: (K.hold || {})[base] || "", ruling: arg, right: correct, landmark: first || big, overturned: null, cites: 0, distinguished: 0,
      by: o.panel ? "a panel of the four" : c.name, title: cs.title };
    I.precedents.push(pr); cs.made = pr.id;
    if (pr.landmark) newsItem(c, "The Iron Scales have ruled in " + lc1(cs.title) + ": " + rulingName + ". Advocates are already calling it " + pr.name + ", and it will be cited for a long time.", "THE COURTS", true);
    else if (roll(55)) newsItem(c, "The Iron Scales have ruled in " + lc1(cs.title) + ": " + rulingName + ".", "THE COURTS");
  }
  /* ---- will they obey ---- */
  if (lid && !I.defiance && !o.panel) {
    const hardLoser = cs.pol.hard && cs[cs.pol.angry] && cs[cs.pol.angry].id === lid;
    if ((I.trust[lid] || 0) < 40 || hardLoser) {
      const ch = cl(Math.round(58 - (I.authority - 50) * 0.8 - (I.legit - 50) * 0.3 + (hardLoser ? 24 : 0) + (cs.juris === "none" ? 15 : 0) - (temper ? 15 : 0)), 5, 90);
      if (roll(ch)) {
        I.defiance = { nation: lid, year: c.year, what: "the ruling in " + lc1(cs.title), no: cs.no };
        P(L, vName2(lid) + " has said, through its envoy, that it does not recognise the ruling. The Scales have no army. What you do next is the whole of the court's authority.", "b");
      }
    }
  }
  /* ---- and will they stay ---- */
  ns.forEach((v) => {
    if (!(I.walked || []).includes(v) && (I.trust[v] || 0) < 18) {
      I.walked = (I.walked || []).concat([v]); I.n.withdrawals++; I.authority = cl(I.authority - 3);
      P(L, vName2(v) + "'s envoy stood up in the middle of the next hearing, bowed to nobody, and left. Their chair is empty.", "b");
      newsItem(c, vName2(v) + " has withdrawn from the Iron Scales. Its envoy left the hall under Tetsu mid-session and has not returned.", "THE COURTS", true);
    }
  });
  /* ---- the losing side can ask again ---- */
  if (lose && !o.panel && !cs.reopened) {
    const pch = (correct ? 12 : 42) + (cs.bribedBy ? 15 : 0) + (cs.privateUse ? 10 : 0);
    if (roll(pch)) I.petitions.push(ironMakePetition(c, cs, lose === cs.a ? "a" : "b"));
  }
  /* ---- the Scales can be wrong, and sometimes they are right and it goes wrong anyway ---- */
  if (cs.fog) I.after.push({ due: c.year + rr(2, 6), kind: "truth", no: cs.no, title: cs.title, correct });
  else if (merits && roll(14)) {
    const pool2 = [];
    if (cs.a.id && cs.b.id) pool2.push("war");
    if (lid && wid) pool2.push("loophole", "loophole");
    if (cs.privateUse || cs.bribedBy || (cs.secret && cs.secret.planted && cs.secret.done && cs.secret.done !== "caught")) pool2.push("fraud", "fraud", "fraud");
    const kd = pool2.length ? pick(pool2) : null;
    if (kd) I.after.push({ due: c.year + rr(1, 4), kind: kd, no: cs.no, title: cs.title, a: cs.a.id || null, b: cs.b.id || null, w: wid || null, l: lid || null, correct,
      slim: kd === "fraud" && lose ? JSON.parse(JSON.stringify(cs)) : null, by: lose === cs.a ? "a" : "b" });
  }
  /* ---- a treaty, if both are willing to write one ---- */
  if (K.treaty && merits && cs.a.id && cs.b.id && !I.treatyOffer && roll(50)) {
    I.treatyOffer = { a: cs.a.id, b: cs.b.id, year: c.year, place: cs.place || pick(PLACES), no: cs.no, title: cs.title };
    P(L, vName2(cs.a.id) + " and " + vName2(cs.b.id) + " have both said, separately and without enthusiasm, that they would sign a treaty drawn up at Tetsu.", "n");
  }
  I.ledger = (I.ledger || []).concat([{ y: c.year, txt: cs.title + ": " + rulingName + "." + (o.panel ? " (A panel of the four; the Arbiter recused.)" : "") }]).slice(-30);
  if (I.heard === 10) addTitle(c, "Ten rulings at Tetsu");
  if (I.heard >= 20 && (I.right || 0) / I.heard >= 0.7) addTitle(c, "The Iron Hand");
}


/* ---- scandals ---- */
export const IRON_SCANDALS = {
  missing: { n: "The Missing Evidence", t: (x) => "The sealed exhibits from " + x.title + " are gone from the archive under Tetsu. The seal on the cabinet is intact. The cabinet is empty.",
    opts: [["search", "Seal the archive and search every clerk", "Thorough and humiliating, and the Land of Iron pays for the lost week."], ["announce", "Announce it to the five", "Honest. It also tells them the archive can be robbed."], ["rebuild", "Quietly rebuild the file from your own notes", "Nobody need ever know. Unless somebody does."]] },
  witness: { n: "The False Witness", t: (x) => "A witness in " + x.title + " has confessed, to a samurai, drunk, that every word of their testimony was paid for.",
    opts: [["reopen", "Reopen it and rule again", "It counts as a reversal. It is also the truth."], ["indict", "Put the witness in the Bingo Book", "Punish the lie, leave the ruling."], ["stand", "Let the ruling stand", "The case stays closed. So does the witness's mouth, for a price."]] },
  samurai: { n: "The Bribed Samurai", t: (x) => "One of the samurai who carry out your investigations has been in the pay of " + vName2(x.v) + " for two years.",
    opts: [["mifune", "Hand him to Mifune", "The Land of Iron deals with its own."], ["turn", "Keep him, and feed him what you want {v} to hear", "Dangerous, and useful, and not what a court is for."], ["expose", "Expose it in open session", "Everybody learns what was done. Everybody learns your investigators can be bought."]] },
  seal: { n: "The Stolen Seal", t: (x) => "Somebody has been issuing rulings in " + vName2(x.v) + " under the seal of the Iron Scales. Three disputes have been 'settled' there by an Arbiter who was not you.",
    opts: [["hunt", "Hunt the impersonator", "Their name goes in the book, whoever they are."], ["repudiate", "Repudiate the false rulings publicly", "Say out loud that your seal can be stolen."], ["honour", "Honour the false rulings as your own", "They were not bad rulings. Nobody need know they were not yours."]] },
  forged: { n: "The Forged Treaty", t: () => "A treaty in the Land of Iron's archive, one the Scales have relied on more than once, has been found to be a forgery. It is sixty years old and very good.",
    opts: [["void", "Void every ruling that relied on it", "Right, and ruinous for the court's record."], ["quiet", "Re-examine them quietly, one at a time", "Slow and fair. Nobody will believe it was either."], ["binding", "Declare it binding anyway: both sides lived by it for sixty years", "Custom makes law. Or the Scales just decided it does."]] },
  dead: { n: "The Dead Witness", t: (x) => "The witness who was to testify in " + x.title + " was found dead on the Iron road, two miles from the hall.",
    opts: [["investigate", "Postpone, and send samurai after it", "Costs the Land of Iron's patience. May find out who."], ["proceed", "Proceed without them", "The case goes on. So does whoever did it."], ["accuse", "Accuse {v} in open session", "You are fairly sure. Fairly."]] },
  leak: { n: "The Leaked Verdict", t: (x) => "Your ruling in " + x.title + " was printed in three capitals the morning before you read it out. Somebody in the hall is selling drafts.",
    opts: [["find", "Find the leak on your own staff", "Somebody is dismissed. Hopefully the right somebody."], ["change", "Change the ruling so the leak is wrong", "It will look exactly like what it is."], ["read", "Read it out as written", "The leak stands. So does the ruling."]] },
  letter: { n: "The Anonymous Letter", t: (x) => "An unsigned letter arrived about " + x.title + ", with a document inside that would decide it. There is no way to know who sent it or whether it is real.",
    opts: [["enter", "Enter it into evidence", "It moves the beam. It may be a trap."], ["burn", "Burn it unread", "The court decides on what it can stand behind."], ["verify", "Give it to the Evidence Keeper", "Needs an Evidence Keeper, who will know."]] },
};

export function ironScandalRoll(c, L) {
  const I = c.iron; if (I.scandal || (I.heard || 0) < 3) return;
  const staff = Object.values(I.staff || {}).filter(Boolean);
  const paid = staff.find((s) => s.secret && s.secret.k === "pay");
  const disloyal = paid || staff.some((s) => s.loyalty < 45);
  const ek = staffOf(c, "evidence");
  if (!roll(9 + (disloyal ? 6 : 0) - (ek ? 3 : 0))) return;
  const open = (I.docket || []).filter((x) => !x.done);
  const ns = ironNations(c);
  const last = (I.precedents || []).slice(-1)[0];
  const ids = ["samurai", "seal", "forged"];
  if (open.length) ids.push("dead", "letter", "letter");
  if (last) ids.push("witness", "leak");
  if (last && !ek) ids.push("missing", "missing");
  const id = pick(ids);
  const cs = open.length && ["dead", "letter"].includes(id) ? pick(open) : null;
  const v = id === "samurai" && paid ? paid.secret.v : cs ? (cs.b.id || cs.a.id || pick(ns)) : pick(ns);
  I.scandal = { id, year: c.year, title: cs ? cs.title : last ? last.title : "an old case", no: cs ? cs.no : null, prec: last ? last.id : null, v };
  P(L, "SCANDAL AT TETSU: " + IRON_SCANDALS[id].n + ". " + IRON_SCANDALS[id].t(I.scandal), "b");
  newsItem(c, "Scandal at Tetsu: " + IRON_SCANDALS[id].n.toLowerCase().replace(/^the /, "the ") + ". The Land of Iron says the Arbiter is aware.", "THE COURTS");
}

export function ironScandal(c, L, opt, lapsed) {
  const I = ironFix(c.iron); const S = I.scandal; if (!S) return;
  const v = S.v; const ek = staffOf(c, "evidence");
  const cs = S.no != null ? (I.docket || []).find((x) => x.no === S.no && !x.done) : null;
  const pr = S.prec != null ? I.precedents.find((x) => x.id === S.prec) : null;
  const tr = (n, d) => { if (n && I.trust[n] != null) I.trust[n] = cl(I.trust[n] + d); };
  const say = (t, k) => P(L, (lapsed ? "You never answered it, and the year answered for you. " : "") + t, k || "n");
  const key = S.id + "." + opt;
  switch (key) {
    case "missing.search": I.favour = cl(I.favour - 4); I.authority = cl(I.authority + 2); if (roll(50)) { tr(v, -6); say("It was a clerk, and it was " + vName2(v) + "'s money. The exhibits were found in a trunk on the Iron road.", "g"); } else say("Every clerk searched, every drawer opened. Nothing. The archive is locked now in a way it was not before."); break;
    case "missing.announce": I.legit = cl(I.legit + 3); I.authority = cl(I.authority - 4); say("You told the five. They thanked you for your honesty, and every one of them moved their own papers out of the archive that month."); break;
    case "missing.rebuild": I.after.push({ due: c.year + rr(1, 4), kind: "rebuilt", title: S.title }); say("You rebuilt the file from your own notes, in your own hand, in one long night. It is a good file. It is not the file."); break;
    case "witness.reopen": I.legit = cl(I.legit + 4); ironReversal(c, L); if (pr && !pr.overturned) { pr.overturned = c.year; I.n.overturned++; } say("You reopened it, heard it without the liar, and ruled the other way." + (pr ? " " + pr.name + " is struck from the Book." : ""), "g"); break;
    case "witness.indict": bookName(c, { name: freshName(c, null), rank: "Witness", tier: "B", why: "perjury before the Iron Scales", by: "the Iron Scales", pw: rr(40, 60), warrant: "capture" }); I.authority = cl(I.authority + 2); I.legit = cl(I.legit - 1); I.n.indicted++; say("The witness is in the Bingo Book for lying to the Scales. The ruling they lied in stands."); break;
    case "witness.stand": I.legit = cl(I.legit - 6); say("The ruling stands. So does the lie underneath it.", "b"); break;
    case "samurai.mifune": I.favour = cl(I.favour + 2); I.legit = cl(I.legit + 1); { const inv = staffOf(c, "investigator"); if (inv && inv.secret && inv.secret.k === "pay" && inv.secret.v === v) { I.staff.investigator = null; } } say("Mifune took him away. You did not see him again, and you did not ask."); break;
    case "samurai.turn": I.authority = cl(I.authority + 2); I.legit = cl(I.legit - 3); I.after.push({ due: c.year + rr(2, 5), kind: "turned", v, title: "the turned samurai" }); tr(v, -2); say("You kept him, and began telling him things. " + vName2(v) + " has been making some very strange decisions since."); break;
    case "samurai.expose": I.legit = cl(I.legit + 4); I.authority = cl(I.authority - 2); tr(v, -10); say("You named him, and named who paid him, in open session. " + vName2(v) + "'s envoy has asked for the transcript to be amended. It will not be.", "g"); break;
    case "seal.hunt": bookName(c, { name: freshName(c, null), rank: "Impersonator of the Arbiter", tier: "A", why: "forging the seal of the Iron Scales", by: "the Iron Scales", from: v, pw: rr(55, 75), warrant: "capture" }); I.authority = cl(I.authority + 3); I.n.indicted++; say("The impersonator is in every Bingo Book on the continent, and the page says what they did."); break;
    case "seal.repudiate": I.authority = cl(I.authority - 3); I.legit = cl(I.legit + 2); say("You repudiated every false ruling by name. It took a morning, and it told the world your seal can be stolen."); break;
    case "seal.honour": I.authority = cl(I.authority + 2); I.legit = cl(I.legit - 6); I.after.push({ due: c.year + rr(2, 5), kind: "honoured", title: "the false rulings" }); say("You let them stand as your own. They were not bad rulings. They were not yours."); break;
    case "forged.void": I.legit = cl(I.legit + 6); I.authority = cl(I.authority - 6); ironReversal(c, L); ironReversal(c, L); say("You voided every ruling that stood on it. The Book of Precedent is thinner this morning and more honest.", "g"); break;
    case "forged.quiet": I.legit = cl(I.legit + 1); I.authority = cl(I.authority - 1); I.favour = cl(I.favour - 2); say("You began going through them one by one. It will take years."); break;
    case "forged.binding": I.authority = cl(I.authority + 3); I.legit = cl(I.legit - 4); say("Sixty years of both sides living by it made it law, you said. Some of the envoys nodded. Some wrote it down."); break;
    case "dead.investigate": I.favour = cl(I.favour - 3); if (roll(55)) { tr(v, -12); I.authority = cl(I.authority + 3); say("The samurai found who did it. The trail went straight back to " + vName2(v) + ", and you said so.", "g"); } else say("The samurai found nothing. The road does not remember."); break;
    case "dead.proceed": I.legit = cl(I.legit - 3); say("The case went on without them. Whoever did it got exactly what they paid for."); break;
    case "dead.accuse": if (roll(55)) { tr(v, -14); I.authority = cl(I.authority + 4); I.legit = cl(I.legit + 2); say("You accused " + vName2(v) + " in open session, and their envoy's face was the whole of the evidence anybody needed.", "g"); } else { tr(v, -18); I.legit = cl(I.legit - 6); say("You accused " + vName2(v) + ", and it was not them. It will be a long time before they forget.", "b"); } break;
    case "leak.find": { const st = Object.entries(I.staff || {}).filter(([, s]) => s).sort((a, b) => a[1].loyalty - b[1].loyalty)[0]; if (st) { I.staff[st[0]] = null; say("It was your " + ironPostName(st[0]) + ", " + st[1].name + ". They left the hall that afternoon."); } else say("It was a samurai on the door. Mifune found him before you did."); I.legit = cl(I.legit + 1); } break;
    case "leak.change": I.legit = cl(I.legit - 5); I.authority = cl(I.authority - 2); say("You changed it so the leak would be wrong. It was the wrong reason to change a ruling, and it read like one.", "b"); break;
    case "leak.read": I.authority = cl(I.authority - 1); say("You read it out as written, to a hall that had already read it."); break;
    case "letter.enter": if (cs) { const fake = roll(50); const dir = fake ? (cs.right === "a" ? 1 : -1) : (cs.right === "a" ? -1 : cs.right === "b" ? 1 : pick([-1, 1])); cs.beam = Math.max(-100, Math.min(100, cs.beam + dir * 25)); cs.notes.push({ t: "AN ANONYMOUS LETTER", d: dir * 25, txt: "Entered into evidence, unsigned. Whoever sent it knew exactly what the court needed to see." }); } I.legit = cl(I.legit - 1); say("You entered it into evidence. Nobody has claimed it."); break;
    case "letter.burn": I.legit = cl(I.legit + 1); say("You burned it unread. If it was real, somebody went to a lot of trouble for nothing."); break;
    case "letter.verify": if (ek && cs) { const d = cs.right === "a" ? -20 : cs.right === "b" ? 20 : 0; cs.beam = Math.max(-100, Math.min(100, cs.beam + d)); cs.notes.push({ t: "THE EVIDENCE KEEPER, " + ek.name.toUpperCase(), d, txt: roll(50) ? "The letter was genuine. The keeper traced the paper to a mill that only sells to one office." : "The letter was forged, very well, by someone who wanted the court to lean the wrong way. The keeper says which way that was." }); say("Your Evidence Keeper took it apart and told you what it was."); } else { I.legit = cl(I.legit + 1); say("You have no Evidence Keeper. The letter went into the fire unread."); } break;
    default: break;
  }
  if (lapsed) I.legit = cl(I.legit - 2);
  I.scandal = null;
}


/* ---- staff: who comes and goes ---- */
export function ironStaffTick(c, L) {
  const I = c.iron;
  const posts = Object.keys(I.staff).filter((k) => I.staff[k]);
  if (posts.length) c.ryo = Math.max(0, c.ryo - posts.length * 12000);
  posts.forEach((k) => { I.staff[k].age += 1; });
  if (I.staffEvent && c.year - I.staffEvent.year >= 1) {
    const e = I.staffEvent; const s = I.staff[e.post];
    if (s && e.kind === "poach") { I.staff[e.post] = null; P(L, "You never answered " + vName2(e.v) + "'s offer, so " + s.name + " did. Your " + ironPostName(e.post) + " left for " + vName2(e.v) + " in the spring.", "n"); }
    I.staffEvent = null;
  }
  const still = Object.keys(I.staff).filter((k) => I.staff[k]);
  if (!I.staffEvent && still.length && roll(14)) {
    const post = pick(still); const s = I.staff[post];
    if (!s) return;
    if (s.secret && !s.secret.known && roll(50)) {
      s.secret.known = true;
      I.staffEvent = { post, kind: "secret", year: c.year };
      P(L, "You have learned that your " + ironPostName(post) + ", " + s.name + ", is " + staffSecret(s) + ".", "b");
    } else {
      const v = pick(ironNations(c).filter((x) => x !== s.from));
      if (v) { I.staffEvent = { post, kind: "poach", v, year: c.year }; P(L, "Your " + ironPostName(post) + ", " + s.name + ", has been offered a position by " + vName2(v) + ".", "n"); }
    }
  }
}

export function ironStaffEvent(c, L, choice) {
  const I = c.iron; const e = I.staffEvent; if (!e) return;
  const s = I.staff[e.post]; if (!s) { I.staffEvent = null; return; }
  if (e.kind === "poach") {
    if (choice === "match") { c.ryo = Math.max(0, c.ryo - 80000); s.loyalty = cl(s.loyalty + 15); P(L, "You matched the offer out of your own stipend. " + s.name + " stayed, and knows exactly what they are worth now.", "n"); }
    else if (choice === "oath") {
      if (s.loyalty >= 60 || roll(s.loyalty)) { s.loyalty = cl(s.loyalty + 5); P(L, "You reminded " + s.name + " of the oath they took in this hall. They were quiet for a while, and then they tore up the letter.", "g"); }
      else { I.staff[e.post] = null; I.legit = cl(I.legit - 2); P(L, "You reminded " + s.name + " of their oath. They reminded you of their salary, and left for " + vName2(e.v) + ".", "b"); }
    } else { I.staff[e.post] = null; P(L, s.name + " left for " + vName2(e.v) + " with your thanks and, you assume, most of what they know.", "n"); }
  } else if (e.kind === "secret") {
    if (choice === "dismiss") { I.staff[e.post] = null; I.legit = cl(I.legit + 1); P(L, "You dismissed " + s.name + " quietly. The post is empty.", "n"); }
    else if (choice === "mifune") { I.staff[e.post] = null; I.favour = cl(I.favour + 3); I.legit = cl(I.legit + 1); P(L, "You handed " + s.name + " to Mifune. The Land of Iron was grateful, in the way it is grateful, which is to say it said nothing.", "n"); }
    else { s.loyalty = cl(s.loyalty + 10); P(L, "You kept " + s.name + " and told them you knew. They have not missed a day since.", "n"); }
  }
  I.staffEvent = null;
}


/* ---- treaties drawn at Tetsu ---- */
export const TREATY_PROVS = [
  { id: "nomil", n: "No military presence", d: "Neither side garrisons the ground.", ea: -4, eb: 6, peace: 3 },
  { id: "civil", n: "Civilian passage", d: "Farmers, traders and families cross freely.", ea: 3, eb: 3, peace: 2 },
  { id: "patrol", n: "Shared patrols", d: "Mixed squads walk the line together.", ea: 2, eb: -2, peace: 2 },
  { id: "resource", n: "Resource rights to the claimant", d: "The claimant keeps the water, timber and ore.", ea: 10, eb: -10, peace: 0 },
  { id: "crossing", n: "Emergency crossing rights", d: "Either side may cross to fight a fire, a flood or a beast.", ea: 2, eb: 2, peace: 1 },
  { id: "extra", n: "Extradition obligations", d: "Fugitives from either side are handed back within a season.", ea: 4, eb: -3, peace: 1 },
  { id: "pow", n: "Prisoner exchange", d: "Everybody held from the last fighting goes home within the year.", ea: 3, eb: 3, peace: 2 },
  { id: "comp", n: "Compensation to the claimant", d: "The respondent pays for what was lost.", ea: 10, eb: -12, peace: 1 },
];

export function ironTreaty(c, L, provs) {
  const I = ironFix(c.iron); const T0 = I.treatyOffer; if (!T0 || !provs || !provs.length) return;
  const PV = TREATY_PROVS.filter((x) => provs.includes(x.id));
  const bend = (I.legit - 50) / 5;
  const sa = (I.trust[T0.a] || 50) + PV.reduce((s, x) => s + x.ea, 0) + rr(-6, 6) + bend;
  const sb = (I.trust[T0.b] || 50) + PV.reduce((s, x) => s + x.eb, 0) + rr(-6, 6) + bend;
  const name = "The Treaty of " + T0.place;
  I.treatyOffer = null;
  if (sa >= 52 && sb >= 52) {
    const peace = PV.reduce((s, x) => s + x.peace, 0);
    I.treaties.push({ name, a: T0.a, b: T0.b, provs: PV.map((x) => x.id), year: c.year, peace, broken: null, by: c.name });
    const tid = chron(c, { cat: "courts", big: true, line: c.name, txt: name + " is signed at Tetsu between " + vName2(T0.a) + " and " + vName2(T0.b) + ", drawn up by the Arbiter " + c.name + "." });
    echo(c, "treaty", rr(15, 35), { name, root: tid, author: c.name });
    I.trust[T0.a] = cl(I.trust[T0.a] + 3); I.trust[T0.b] = cl(I.trust[T0.b] + 3);
    I.favour = cl(I.favour + 3); I.authority = cl(I.authority + 2);
    addTitle(c, "Drafted " + name);
    P(L, name + " is signed. " + vName2(T0.a) + " and " + vName2(T0.b) + " put their seals to it in the hall, on the same table, at the same moment, which took most of a morning to arrange.", "e");
    newsItem(c, name.toUpperCase() + " IS SIGNED at Tetsu between " + vName2(T0.a) + " and " + vName2(T0.b) + ": " + PV.map((x) => x.n.toLowerCase()).join(", ") + ".", "THE COURTS", true);
  } else {
    const who = sa < 52 && sb < 52 ? "Both of them" : vName2(sa < 52 ? T0.a : T0.b);
    I.trust[T0.a] = cl(I.trust[T0.a] - 2); I.trust[T0.b] = cl(I.trust[T0.b] - 2);
    P(L, who + " read the draft and would not sign it. " + (sa < 52 && sb < 52 ? "It is not easy to write a treaty that both sides hate, and you managed it." : "It gave the other side too much, they said, and they may have been right."), "b");
  }
}

/* a treaty standing between two nations about to go to war */
export function treatyHolds(c, L, a, b) {
  const I = c.iron; if (!I || !I.treaties) return false;
  const tr = I.treaties.find((t) => !t.broken && ((t.a === a && t.b === b) || (t.a === b && t.b === a)));
  if (!tr) return false;
  if (roll(cl(45 + (tr.peace || 0) * 5 + Math.round((I.authority - 50) / 5), 40, 90))) {
    newsItem(c, tr.name + " held. " + vName2(a) + " and " + vName2(b) + " came to the edge of a war this year and stopped at the line the treaty drew.", "WAR");
    return true;
  }
  tr.broken = c.year;
  newsItem(c, vName2(a) + " and " + vName2(b) + " have gone to war across the line " + tr.name + " drew. The treaty is dead.", "WAR", true);
  return false;
}


/* ---- amnesty ---- */
export const AMNESTY_REASONS = ["cooperation", "testimony", "saving civilians", "surrender", "a political settlement", "medical necessity", "information about the Akatsuki"];


/* ---- the record ---- */
export const LEAN_LINES = {
  rights: (n) => "The Scales of " + n + " were remembered for placing individual rights above sovereignty.",
  sovereignty: (n) => "Under " + n + ", the Iron Scales became the court the five nations trusted not to interfere with them, which is to say the court that let them do as they liked.",
  order: (n) => "Under " + n + ", the Iron Scales became an instrument of international order.",
  mercy: (n) => n + "'s court is remembered as the one that forgave, and the argument about whether it forgave too much has never ended.",
  law: (n) => n + " was a judge of the letter. The treaties were read exactly, and the world learned to write them carefully.",
  peace: (n) => n + " measured every ruling by whether it kept a war from starting, and more of them did not start than anybody expected.",
};

export function ironRecord(c) {
  const I = ironFix(c.iron || ironInit(c)); const n = I.n;
  const land = (I.precedents || []).filter((p) => p.landmark && p.by === c.name);
  const rows = [
    ["Cases heard", (I.heard || 0) + (n.recused || 0)], ["Rulings", Math.max(0, (I.heard || 0) - (n.dismissals || 0))],
    ["Dismissals", n.dismissals || 0], ["Recusals", n.recused || 0], ["Petitions answered", n.petitions || 0],
    ["Reversals", (I.reversals || []).length], ["Accords in force", (I.accords || []).length], ["Treaties drawn up", (I.treaties || []).filter((t) => !t.by || t.by === c.name).length],
    ["Wars ended", I.wars || 0], ["Wars begun after the Scales ruled", n.warsBegun || 0], ["Indictments issued", n.indicted || 0],
    ["Akatsuki sent to the Vault", n.akatsuki || 0], ["Nations that withdrew", n.withdrawals || 0],
    ["Precedents established", (I.precedents || []).filter((p) => p.by === c.name || p.by === "a panel of the four").length], ["Landmark rulings", land.length], ["Amnesties granted", n.amnesties || 0],
  ];
  const nm = c.name; const lines = [];
  const lean = Object.entries(I.lean || {}).sort((a, b) => b[1] - a[1]);
  const top = lean.length && lean[0][1] >= 2 ? lean[0][0] : null;
  lines.push(top && LEAN_LINES[top] ? LEAN_LINES[top](nm) : "The Scales of " + nm + " never leaned far in any direction, which historians describe, depending on the historian, as balance or as timidity.");
  const A = I.authority, G = I.legit;
  if (A >= 65 && G < 40) lines.push("The five obeyed " + nm + " because they were afraid of the court, and never quite forgave it.");
  else if (G >= 65 && A < 40) lines.push("Everybody agreed " + nm + "'s rulings were fair. Not everybody complied with them.");
  else if (A >= 65 && G >= 65) lines.push("Rare in any court and unheard of at Tetsu: a judge who was both obeyed and believed.");
  const contested = land.find((p) => p.overturned || !p.right);
  if (contested) lines.push("Historians still disagree over " + contested.name + ".");
  else if (land.length) lines.push(land[0].name + " is still taught in all five academies as the moment the Scales became a court.");
  if ((I.wars || 0) > 0) lines.push((I.wars === 1 ? "A war" : I.wars + " wars") + " ended by order from Tetsu, which nobody had thought a court could do.");
  if (n.warsBegun) lines.push("At least one war began because the Scales ruled. Whether it counts against the court or for it is still argued.");
  if (I.exposed) lines.push("It is not possible to write about " + nm + "'s court without the receipt.");
  const bad = (I.amnesties || []).find((x) => x.fate === "bad");
  if (bad) lines.push("The amnesty granted to " + bad.name + " is still argued over.");
  if (n.withdrawals) lines.push("Nations walked out of the hall " + (n.withdrawals === 1 ? "once" : n.withdrawals + " times") + ", and it was never quite full again.");
  return { rows, lines, landmarks: land.map((p) => p.name) };
}


/* ---- the delayed consequences of rulings already made ---- */
export const FUSE_HANDS = ["a Root cell nobody admits exists", "the Akatsuki, testing how easily two villages could be set on each other", "a third village's ANBU, since recalled and since very quiet", "a merchant house that sells to both armies", "a single missing-nin with a grudge and a good forger"];

export function ironAfterTick(c, L) {
  const I = c.iron; const W = c.world || {};
  const due = I.after.filter((x) => c.year >= x.due);
  I.after = I.after.filter((x) => c.year < x.due);
  due.forEach((x) => {
    if (x.kind === "truth") {
      I.legit = cl(I.legit + (x.correct ? 4 : -4));
      P(L, "The truth of " + x.title + " came out at last, years after you ruled. " + (x.correct ? "You had it right. Nobody could have known that at the time, and now everybody does." : "You had it wrong. Nobody could have known that at the time. It does not help."), x.correct ? "g" : "b");
      newsItem(c, "New evidence in " + lc1(x.title) + " shows the Iron Scales " + (x.correct ? "ruled correctly" : "got it wrong") + ", years after the fact.", "THE COURTS");
    } else if (x.kind === "war" && x.a && x.b && villageExists(c, x.a) && villageExists(c, x.b) && W.wars && !W.wars.some((w) => w.years > 0 && [w.a, w.b].includes(x.a) && [w.a, w.b].includes(x.b))) {
      if (treatyHolds(c, L, x.a, x.b)) return;
      W.wars.push({ a: x.a, b: x.b, years: rr(1, 3), great: false, no: 0 }); I.n.warsBegun++;
      P(L, vName2(x.a) + " and " + vName2(x.b) + " are at war over the ruling in " + x.title + ". " + (x.correct ? "You were right. It happened anyway." : "Perhaps if you had ruled the other way. Perhaps not."), "b");
      newsItem(c, vName2(x.a) + " and " + vName2(x.b) + " have gone to war over the Iron Scales' ruling in " + lc1(x.title) + ".", "WAR", true);
    } else if (x.kind === "loophole" && x.w && x.l) {
      I.trust[x.l] = cl((I.trust[x.l] || 50) - 6); I.authority = cl(I.authority - 3);
      P(L, vName2(x.w) + " has found a use for a clause of your ruling in " + x.title + " that nobody in the hall anticipated, least of all you. It is entirely lawful.", "b");
    } else if (x.kind === "fraud") {
      I.legit = cl(I.legit - 6);
      P(L, "Something the Scales relied on in " + x.title + " has turned out to be forged. The ruling rested on it.", "b");
      newsItem(c, "Evidence relied on by the Iron Scales in " + lc1(x.title) + " was forged, according to papers circulating in three capitals.", "THE COURTS", true);
      if (x.slim) { const pt = ironMakePetition(c, x.slim, x.by); pt.genuine = true; pt.ground = "evidence"; pt.year = c.year; I.petitions.push(pt); }
    } else if (x.kind === "hand") {
      const who = pick(FUSE_HANDS);
      I.authority = cl(I.authority + 3);
      P(L, "The samurai found who lit the fuse at the border fort in " + x.title + ": " + who + ". You named them in open session.", "e");
      newsItem(c, "The Iron Scales have named who engineered the clash between " + vName2(x.a) + " and " + vName2(x.b) + ": " + who + ".", "THE COURTS", true);
    } else if (["rebuilt", "honoured", "turned"].includes(x.kind) && roll(40)) {
      I.legit = cl(I.legit - 8);
      P(L, x.kind === "rebuilt" ? "Somebody noticed the rebuilt file was in your handwriting. All of it." : x.kind === "honoured" ? "It came out that the false rulings you honoured as your own were never yours. The five want to know what else is." : "The samurai you turned has been found out, and so has the fact that the Arbiter was running him.", "b");
    }
  });
}


/* the year, seen from the hall under Tetsu */
export function ironTick(c, L) {
  const I = ironFix(c.iron);
  if (!I) return;
  /* the hint: somebody from the Land of Iron has been watching */
  if (!c.ironToken && !I.seated && ironWorthy(c).ok) {
    const judged = c.bench && c.bench.heard >= 10 && (c.bench.fair == null ? 50 : c.bench.fair) >= 62;
    if ((judged && roll(35)) || (c.standing >= 78 && c.rank >= 4 && c.age >= 30 && roll(3))) {
      c.ironToken = c.year;
      P(L, judged
        ? "A samurai in plain grey sat at the back of your hall today and left before the verdict. On the bench afterwards: a small iron token, stamped with one word. Tetsu."
        : "A samurai courier stopped you on the road, handed you a small iron token stamped with one word, Tetsu, and rode off before you could ask what it was for.", "e");
    }
  }
  if (!I.seated) return;
  const ns = ironNations(c);
  /* things that end a seat on their own */
  if (c.rank >= 6 || c.founded) { ironEnd(c, L, "hat"); return; }
  if (c.rogue) { ironEnd(c, L, "rogue"); return; }
  I.years = (I.years || 0) + 1;
  c.ryo += 60000 + (I.renown || 0) * 1500;
  /* faith drifts home toward the middle; walked-out nations drift back slowly */
  ns.forEach((v) => {
    const t = I.trust[v] == null ? 50 : I.trust[v];
    I.trust[v] = cl(t + (t < 50 ? 1 : t > 70 ? -1 : 0) - (I.legit < 30 ? 1 : 0));
    if ((I.walked || []).includes(v) && I.trust[v] >= 38 && roll(30)) {
      I.walked = I.walked.filter((x) => x !== v);
      P(L, vName2(v) + " has sent its envoy back to the hall under Tetsu. Nobody said anything about the empty chair.", "g");
    }
  });
  if (I.favour < 50) I.favour = cl(I.favour + 2);
  if (I.authority < 20) { I.favour = cl(I.favour - 4); P(L, "The Land of Iron does not keep a court nobody obeys. Mifune has said so, once, which is as many times as he says anything.", "b"); }
  I.authority = cl(I.authority + (I.authority < 50 ? 1 : I.authority > 70 ? -1 : 0));
  I.legit = cl(I.legit + (I.legit > 70 ? -2 : I.legit < 35 ? 1 : 0));
  /* an unanswered defiance costs the court its teeth */
  /* a full year to answer it: the tick after the ruling is not the year after it */
  if (I.defiance && c.year - I.defiance.year >= 2) {
    ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 4)));
    I.favour = cl(I.favour - 8); I.authority = cl(I.authority - 8);
    P(L, vName2(I.defiance.nation) + " ignored the Scales for a year and nothing happened to it. Every other nation noticed.", "b");
    newsItem(c, vName2(I.defiance.nation) + " has openly defied the Iron Scales for a full year without consequence. Envoys of the other four are said to be reconsidering what their own signatures are worth.", "THE COURTS", true);
    I.defiance = null;
  }
  /* an envelope you kept can surface */
  if (I.bribes > I.exposed && roll(9)) {
    I.exposed += 1;
    ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 14)));
    I.favour = cl(I.favour - 22); I.legit = cl(I.legit - 20);
    P(L, "Somebody kept a copy of the receipt. The whole continent now knows the Scales can be bought, and exactly how much you cost.", "b");
    newsItem(c, "THE IRON SCALES WERE PAID. A receipt in the Arbiter's hand has surfaced in three capitals at once. The Land of Iron has not commented.", "THE COURTS", true);
  }
  /* evidence you used without showing anybody */
  (I.privateUses || []).forEach((u) => {
    if (u.exposed || c.year - u.y > 6 || !roll(12)) return;
    u.exposed = c.year; I.legit = cl(I.legit - 10);
    ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 3)));
    P(L, "It has come out that the Scales ruled in " + u.title + " on evidence nobody else was allowed to see." + (u.planted ? " Worse: it was forged, and you were fooled by it in private." : ""), "b");
    newsItem(c, "The Arbiter of the Iron Scales decided " + lc1(u.title) + " on secret evidence the parties never saw, papers in two capitals allege.", "THE COURTS", true);
  });
  /* what an amnesty turned into */
  (I.amnesties || []).forEach((x) => {
    if (x.fate || c.year - x.year < 1 || !roll(14)) return;
    if ((x.tier === "S" || x.tier === "A") && roll(50)) {
      x.fate = "bad"; I.legit = cl(I.legit - 8);
      P(L, x.name + ", whom you pardoned in " + x.year + ", has disappeared. Two bodies were found on the road they took.", "b");
      newsItem(c, "The Arbiter of the Iron Scales released " + x.name + ", " + x.tier + "-rank, in " + x.year + " for " + x.reason + ". " + x.name + " has since disappeared, and two people are dead on the road they were last seen on.", "BINGO BOOK", true);
    } else {
      x.fate = "good"; I.legit = cl(I.legit + 3);
      P(L, x.name + ", pardoned in " + x.year + ", pulled a family out of a flood in the Land of Rivers this spring. Somebody sent you the newspaper.", "g");
    }
  });
  ironAfterTick(c, L);
  if (I.favour <= 0) { ironEnd(c, L, "favour"); return; }
  const walked = (I.walked || []).filter((v) => ns.includes(v));
  if (walked.length >= 3) { ironEnd(c, L, "collapse"); return; }
  /* petitions nobody answered lapse, and people remember */
  (I.petitions || []).forEach((p) => { if (!p.done && c.year - p.year >= 3) { p.done = "lapsed"; I.legit = cl(I.legit - 1); } });
  if (I.scandal && c.year - I.scandal.year >= 1) ironScandal(c, L, IRON_SCANDALS[I.scandal.id].opts[2][0], true);
  ironScandalRoll(c, L);
  ironStaffTick(c, L);
  ironCandidates(c);
  if (I.treatyOffer && c.year - I.treatyOffer.year > 2) { P(L, "The offer to draw up a treaty between " + vName2(I.treatyOffer.a) + " and " + vName2(I.treatyOffer.b) + " lapsed. Neither of them asked about it.", "n"); I.treatyOffer = null; }
  /* the world quoting you back to yourself */
  const land = (I.precedents || []).filter((p) => p.landmark && !p.overturned);
  if (land.length && roll(14)) {
    const p = pick(land); const v1 = pick(ns); const v2 = pick(ns.filter((x) => x !== v1));
    if (v2) newsItem(c, "Advocates for " + vName2(v1) + " cited " + p.name + " (" + p.year + ") in a dispute with " + vName2(v2) + " this month: “" + p.holding + "”", "THE COURTS");
  }
  /* the docket */
  I.docket = (I.docket || []).filter((x) => !x.done && c.year - x.year <= 2);
  const want = cl(1 + Math.floor((I.years || 0) / 4) + (staffOf(c, "clerk") ? 1 : 0), 1, 4);
  let n = 0;
  while (I.docket.length < want && n++ < 6) { const cs = buildIronCase(c); if (cs) I.docket.push(cs); }
  if (I.docket.length) P(L, "The hall under Tetsu has " + I.docket.length + " dispute" + (I.docket.length === 1 ? "" : "s") + " waiting for you.", "n");
}


export function ironEnd(c, L, why) {
  const I = c.iron; if (!I || !I.seated) return;
  I.seated = false; I.docket = []; I.defiance = null; I.ended = c.year; I.endedWhy = why;
  I.scandal = null; I.staffEvent = null; I.treatyOffer = null;
  const rec = ironRecord(c);
  I.record = { name: c.name, since: I.since, until: c.year, why, rows: rec.rows, lines: rec.lines, landmarks: rec.landmarks };
  const line = {
    hat: ["You took a hat, and the Scales do not seat a hat. Mifune came for the token himself, and bowed, and did not say anything else.", "The Arbiter of the Iron Scales has become a Kage and stepped down from the hall under Tetsu, as the hall requires."],
    rogue: ["You are a missing-nin now. The token was gone from your pack the next morning and nobody saw who took it.", "The Arbiter of the Iron Scales has been removed. The Land of Iron will not say why and does not have to."],
    favour: ["Mifune asked you to walk with him, and at the gate he asked for the token back. There was no argument to have.", "The Land of Iron has dismissed its Arbiter. The hall under Tetsu is empty, and the five are pretending not to be relieved."],
    collapse: ["Three of the five chairs have been empty for a year. A court that most of the world has walked out of is not a court, and the doors of the hall under Tetsu were closed this morning.", "THE IRON SCALES HAVE COLLAPSED. Three of the five great nations have abandoned the court at Tetsu and the Land of Iron has closed the hall."],
  }[why] || ["The seat is empty.", "The hall under Tetsu is empty."];
  P(L, line[0], "b");
  newsItem(c, line[1], "THE COURTS", true);
  P(L, "THE RECORD OF ARBITER " + c.name.toUpperCase() + ": " + rec.lines[0], "e");
  newsItem(c, "Historians are already writing about the tenure of " + c.name + " at Tetsu, " + I.since + "–" + c.year + ". " + rec.lines.slice(0, 2).join(" "), "THE COURTS");
}
