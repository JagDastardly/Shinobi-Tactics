/* The Iron Scales */
import "./vault.js"; /* load order: keep this line first */
import { ask } from "../systems/registry.js";
import { lvlOf } from "../world/calendar.js";
import { BEASTS, GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NAMED, eraIndex, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { chron, deed, echo } from "../world/chronicle.js";
import { setFree } from "../world/hosts.js";
import { kageDecide, remember, rememberVillage } from "../world/memory.js";
import { addTitle, villageExists } from "../world/kagelines.js";
import { beastLabel, revealBeast, vName2, there } from "../world/incidents.js";
import { P, cl, pick, randName, roll, rr } from "../core/helpers.js";
import { bookName } from "../powers/arts.js";
import { akaCrew } from "../world/figures.js";
import { firstName } from "../core/text.js";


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
           /* the color of the hall: cold steel, not gold */
export const ironNations = (c) => GREAT_VILLAGES.filter((v) => there(c, v));


/* what Mifune thinks about a case. Each of them is something that the player can use */
export const MIFUNE = [
  "If you rule for the one who has paid you, nobody will obey you again.",
  "Some envoys talk for so long because they have nothing to show. Ask for proof.",
  "I think that both of them are lying. Find out who is lying about the important part.",
  "If both sides tell the same story, ask yourself what both of them are afraid of.",
  "They'll only keep a treaty if breaking it costs them more.",
  "The Land of Iron belongs to neither side, and neither do you.",
  "Ask what each of them has done in a case like this before.",
  "Look at who hasn't come today.",
  "The first story is the one that they've prepared. Ask a second time.",
  "You can order them to obey, but I can't send samurai every time.",
];


/* every case has two parties. a party is a nation (id) or something the world has no village for */
export const IRON_EXTERNAL = {
  iron: "the Land of Iron", toads: "the Toads of Mount Myoboku", snakes: "the Snakes of Ryuchi Cave",
  slugs: "the Slugs of Shikkotsu Forest", guild: "the Wave Country shipping guild", akatsuki: "the Akatsuki",
  dead: "the families of the reanimated dead", beast: "a tailed beast", daimyo: "the daimyo",
};

export const partyLabel = (p) => (p.id && VILLAGES.find((v) => v.id === p.id) ? VILLAGES.find((v) => v.id === p.id).name : p.label || IRON_EXTERNAL[p.ext] || "a party");


/* ---- the kinds of dispute the five bring to the one place none of them own ----
   right: which side the facts actually favor. for: evidence lines, keyed by the
   side they help. special: the ruling particular to this kind of case, and
   when it is the correct one. */
export const IRON_CASES = [
  { id: "border", nations: 2, w: 12,
    t: (a, b) => "The valley between " + a + " and " + b,
    sum: (a, b) => a + " and " + b + " both claim the same valley. The stones that mark the border have been moved at least twice.",
    lines: {
      a: ["Forty years ago both Kage signed a map. On it the border runs along the eastern ridge, so the valley is theirs.", "The people in the valley have always paid their taxes to them.", "The other side's stones are new. They were only made this spring."],
      b: ["The eastern ridge came down in a landslide during the last war, so the old map is wrong.", "Their dead have been buried in that valley since before the other village existed.", "Three farmers say that they were forced to pay the taxes."],
    },
    special: { id: "divide", n: "Divide the valley", d: "The river becomes the border. Neither village gets the whole valley.", fits: "both" } },
  { id: "envoy", nations: 2, w: 10,
    t: (a, b) => "The death of " + a + "'s envoy in " + b,
    sum: (a, b) => a + " says that its envoy was murdered in " + b + ". " + b + " says that the envoy was caught kidnapping a child.",
    lines: {
      a: ["The envoy had a letter of passage, and nobody had even opened it.", "Nobody saw it except the guards who killed the envoy.", "The envoy only carried a kit for sealing letters. Nobody can kidnap a child with that."],
      b: ["A child of the ruling clan was found in the envoy's rooms, and had been drugged.", "The envoy's guards had crossed the border two days before the envoy, and nobody was told.", "The letter of passage was for the city, and not for the house of the clan, where the envoy was found."],
    },
    special: { id: "exchange", n: "Order a formal exchange of apologies", d: "Nobody is found guilty. Both Kage apologize in writing, on the same day and in the same words.", fits: "both" } },
  { id: "extradition", nations: 2, w: 9,
    t: (a, b) => a + " demands a missing-nin from " + b,
    sum: (a, b) => a + " wants a missing-nin handed over. " + b + " has taken them in, and says that they are only wanted because they said something against an elder.",
    lines: {
      a: ["The missing-nin killed a whole squad at the gate when they fled.", "They stole a forbidden scroll and have not given it back.", "Three other villages are looking for the same person."],
      b: ["They were accused one day after they had been a witness against an elder.", "The squad had been sent to kill them, and nobody had signed the order.", "They have lived in a fishing town for nine years, and teach the children there to read."],
    },
    special: { id: "custody", n: "Take them into samurai custody", d: "Neither village gets them. They stay in the Land of Iron until one side can prove its case.", fits: "neither" } },
  { id: "host", nations: 2, w: 8, beast: true,
    t: (a, b, x) => "Custody of " + x,
    sum: (a, b, x) => a + " says that " + x + " belongs to them, because the beasts were divided that way. The jinchuriki lives in " + b + " now, and " + b + " does not want to give them back.",
    lines: {
      a: ["The First Hokage gave that beast to them when the beasts were divided, and the treaty still counts.", "The jinchuriki was born in their village, and the parents still live there.", "The other village took the jinchuriki away in a war, and the peace treaty says nothing about it."],
      b: ["The jinchuriki came over the border alone, at the age of eleven, and asked for help.", "The other village sealed the beast into a child without asking the parents.", "The jinchuriki has a family and a squad here now, and has asked the court to be allowed to stay."],
    },
    special: { id: "choose", n: "Let the jinchuriki choose", d: "Ask the jinchuriki here, in front of both envoys, and do what they say.", fits: "b" } },
  { id: "warcrimes", nations: 2, w: 7, war: true,
    t: (a, b) => a + " accuses " + b + "'s field commander",
    sum: (a, b) => "In the last fighting a small village of " + a + " was burned down with the people in it. " + a + " says that " + b + "'s commander gave the order. " + b + " says that it was an accident.",
    lines: {
      a: ["The order to burn it down still exists, in the commander's handwriting.", "There were no shinobi in the village, and the commander's own scouts had said so.", "People who survived saw the commander stand there and watch."],
      b: ["The village was used as a depot. Weapons and food for the army were found in the ashes.", "The fire was started by a Jonin of the other side, with a Fire Style technique.", "The order must be a forgery. The commander's unit only got that kind of paper a year later."],
    },
    special: { id: "both", n: "Find both armies at fault", d: "Both commanders are guilty, and neither of them may command anybody again.", fits: "both" } },
  { id: "reparations", nations: 2, w: 7,
    t: (a, b) => a + " v. " + b + ": the unpaid reparations",
    sum: (a, b) => b + " signed a peace treaty after the last war and has not paid anything so far. " + a + " wants the court to make them pay.",
    lines: {
      a: ["The treaty is signed, and the daimyo of both countries were witnesses.", "They say that they have no money, but they have built a new tower since the war.", "They should have paid nine times by now, and have not paid once."],
      b: ["There were enemy shinobi in the room when they signed the treaty.", "Half of the money is for things that the other side destroyed itself, when it retreated.", "They have paid with grain during a famine, and have the receipts."],
    },
    special: { id: "halve", n: "Make them pay half of it", d: "They only have to pay half, but on time, and the Land of Iron checks it.", fits: "both" } },
  { id: "ceasefire", nations: 2, w: 0, running: true,
    t: (a, b) => "A ceasefire between " + a + " and " + b,
    sum: (a, b) => a + " asks the court to stop the war with " + b + ". " + b + " wants to go on fighting.",
    lines: {
      a: ["The people in their border towns had to flee twice this year, and nobody has brought in the harvest.", "They have offered to pull back first, and to let the samurai guard the border.", "The war only began because of an insult, and whoever said it is dead."],
      b: ["The other side broke the last ceasefire after less than a month, and people died.", "They only ask for peace because they are losing.", "They would keep the mountain pass if they pulled back as they say."],
    },
    special: { id: "cease", n: "Order a ceasefire", d: "Both sides stop fighting on the day of the ruling, and samurai guard the border. Whoever attacks again has the Land of Iron against them.", fits: "a" } },
  /* ---- the things the world has no village for ---- */
  { id: "contract", ext: ["toads", "snakes"], w: 5,
    t: () => "The Toads of Mount Myoboku v. the Snakes of Ryuchi Cave",
    sum: () => "A summoner signed a contract with the Toads, and in the same year another one with the Snakes. Both clans say that the summoner belongs to them, and neither of them will fight for anybody until it is decided.",
    lines: {
      a: ["The contract with the toads was signed first.", "The snakes used a genjutsu, and the summoner does not remember signing anything.", "The toads have fought for the summoner's family for four generations."],
      b: ["The contract with the toads ended when the summoner's teacher died.", "The summoner says that they went to the snakes themselves, and that nobody used a genjutsu.", "The toads have not come for six years when the summoner called them."],
    },
    special: { id: "void", n: "End both contracts", d: "The summoner has no contract anymore. Nobody will like that, not even the summoner.", fits: "neither" } },
  { id: "beastright", ext: ["beast", null], nations: 1, w: 3, beast: true,
    t: (a, b, x) => x + " asks for its freedom",
    sum: (a, b, x) => x + " has spoken to the court through its jinchuriki. It says that it has a will of its own, and wants to be set free. " + b + ", where it is sealed, is against it.",
    lines: {
      a: ["The beast has talked through its jinchuriki for a month. It is calm, and only wants to be heard.", "It could have tried to break the seal, and has not done it.", "The tailed beasts were free long before there were any villages."],
      b: ["The last time that a beast like this was free, it killed three thousand people.", "The jinchuriki is a child, and is afraid of what the beast says.", "Every other village has said that it will prepare for war if the beast is set free."],
    },
    special: { id: "recognize", n: "Recognize it, and keep the seal", d: "The beast counts as a person, but it stays sealed. Nobody may use its power without asking the beast and the jinchuriki.", fits: "both" } },
  { id: "samurai", ext: ["iron", null], nations: 1, w: 5,
    t: (a, b) => "The Land of Iron v. " + b,
    sum: (a, b) => "Four samurai were killed on a neutral road, and shinobi of " + b + " were the last who saw them. The Land of Iron accuses " + b + ", and you have to judge it, although you work for the Land of Iron.",
    lines: {
      a: ["The wounds come from a technique that every Genin of that village learns.", "The shinobi must have seen the bodies, and told nobody about them.", "A week before, the samurai had stopped the same shinobi and sent them back."],
      b: ["Two missing-nin from another country were on the same road that day.", "The shinobi did tell the next samurai post about it, but the book of that post has disappeared.", "The four samurai had taken money from smugglers."],
    },
    special: { id: "recuse", n: "Say that you cannot judge the land you work for", d: "The four other villages decide the case. Mifune will not like it, but people will see that you are fair.", fits: "b" } },
  { id: "guild", ext: ["guild", null], nations: 1, w: 4,
    t: (a, b) => "The shipping guild v. " + b,
    sum: (a, b) => "A shipping guild says that shinobi of " + b + " ruined its business, because they helped to build a bridge. " + b + " says that people on the island had been starving for ten years because of the guild.",
    lines: {
      a: ["The daimyo had given the guild the right to be the only one who takes goods to the island.", "Shinobi built the bridge on a mission, so the village is responsible for it.", "Forty guild employees are out of work."],
      b: ["The guild had paid the daimyo for that right, and the daimyo has lost the throne because of it.", "Before there was a bridge, one child in five died on the island.", "Most of the people who worked for the guild were hired thugs."],
    },
    special: { id: "toll", n: "Keep the bridge, and put a toll on it for ten years", d: "The bridge stays. The guild gets a part of the toll for ten years.", fits: "b" } },
  { id: "daimyo", ext: ["daimyo", null], nations: 1, w: 4,
    t: (a, b) => b + " v. its own daimyo",
    sum: (a, b) => b + " says that its own daimyo took money from another village, and paid nothing for missions during a war in return.",
    lines: {
      a: ["There was no money left, and everybody may look at the books.", "Two sons of the daimyo died fighting for the village. The daimyo has no reason to harm it.", "The money from the other village was a loan, and is written down in the books."],
      b: ["There was money. The daimyo built a summer palace in the same year.", "A messenger from the other village was seen at the palace four times.", "The village got exactly as much less as the messenger had brought."],
    },
    special: { id: "regent", n: "Keep the daimyo, but give somebody else the money", d: "The daimyo stays, and somebody the village has agreed on looks after the money.", fits: "both" } },
  { id: "dead", ext: ["dead", null], nations: 1, w: 3,
    t: (a, b) => "The families of the dead v. " + b,
    sum: (a, b) => b + " brought dead shinobi of other villages back in the last war, and made them fight their own people. The families accuse " + b + " of it.",
    lines: {
      a: ["Fourteen of the dead were brought back and made to kill their own grandchildren.", "For everybody who was brought back somebody else had to die, and those were prisoners of war.", "The village has not apologized, and still has the scroll."],
      b: ["It was done by a missing-nin, who had left the village years before.", "The dead of the village itself were used as well.", "The scroll has been burned."],
    },
    special: { id: "ban", n: "Forbid the technique in all five villages", d: "Nobody is found guilty, but the technique is forbidden from now on. Any village that uses it again will be judged here.", fits: "both" } },
  { id: "akatsuki", ext: ["akatsuki", null], nations: 0, w: 3, era: 4,
    t: () => "The Five Nations v. the Akatsuki",
    sum: () => "The Akatsuki are missing-nin from all five villages, and catch one tailed beast after the other. The five villages want the court to ban them.",
    lines: {
      a: ["All of them are in the Bingo Book already.", "They have taken jinchuriki from three villages in the last ten years.", "They have a leader, money, and a statue into which they seal the tailed beasts."],
      b: ["Two of the five villages have paid them for secret missions.", "They were founded in the Land of Rain, where the villages kept fighting their wars.", "Some of them want to leave the group, and would then be hunted as well."],
    },
    special: { id: "outlaw", n: "Ban the Akatsuki in all five countries", d: "Every member is wanted everywhere, and every village has to hunt them.", fits: "a" } },
];



/* ---- what each ruling means beyond the case in front of you ----
   Every dispute belongs to a doctrine: a question the Scales answer once and
   are then held to. A ruling takes the doctrine to one of its poles (x, y, or
   the middle), and the next case under the same doctrine arrives with that
   answer already in the book. Follow it, distinguish it, overturn it, or pretend
   it is not there and let the five notice. */
export const DOCTRINES = {
  land: { n: "Land and borders", q: "Who owns land that two villages claim?", x: "The treaty decides who owns land", y: "The people who live on it decide who owns land", mid: "Both villages share land that both of them claim" },
  envoys: { n: "Messengers", q: "What protects a messenger?", x: "Nobody may touch a messenger, whatever the message is", y: "A messenger is only protected while doing what the letter says", mid: "If both sides broke the rules, neither of them is guilty" },
  extradition: { n: "Handing over fugitives", q: "Does a village have to hand over somebody another one is looking for?", x: "Whoever is in the Bingo Book has to be handed over", y: "A village may protect somebody it has taken in", mid: "The court keeps the fugitive until the charge has been proved" },
  personhood: { n: "Who counts as a person", q: "Who has rights in this court?", x: "Beings that were made or summoned have rights as well", y: "Only the people of the villages have rights here", mid: "They have rights, but somebody has to watch them" },
  war: { n: "What is allowed in a war", q: "Who is responsible for what is done in a war?", x: "Everybody is responsible for what they do", y: "In a war things are allowed that are forbidden in peace", mid: "Whoever gave the order is responsible first" },
  debt: { n: "Debts between villages", q: "Does a village have to pay what was signed in its name?", x: "A village has to pay what it has signed", y: "A village does not have to pay what it was forced to sign", mid: "Debts have to be paid, but the court can change them" },
  peace: { n: "Stopping a war", q: "May the court order a war to stop?", x: "The court may stop a war", y: "Villages make peace themselves", mid: "The court may stop a war" },
  contract: { n: "Contracts and property", q: "Can somebody own a summoning contract, a sword, a shrine or a bloodline?", x: "It belongs to whoever signed or made it first", y: "Nobody can own what others carry or choose freely", mid: "It belongs to nobody, and the court keeps it" },
  sovereignty: { n: "Who rules a village", q: "Who has the last word about a village?", x: "The daimyo has the last word", y: "The village has the last word", mid: "Both have a say, and the law says who decides what" },
  evidence: { n: "What counts as evidence", q: "What may the court believe?", x: "The court also listens to the dead and to read memories", y: "Evidence that somebody could have changed with a technique does not count", mid: "The court listens to it, but it is never enough alone" },
  forbidden: { n: "Forbidden techniques", q: "Is the technique the crime, or the person who uses it?", x: "A village is responsible for what is done in its name", y: "A village is not responsible for people who have left it", mid: "The technique itself is forbidden" },
  espionage: { n: "Spying in peacetime", q: "Is it a crime to spy on a neighbor?", x: "Spying in peacetime is a crime", y: "Spying is allowed, because it prevents wars", mid: "Spying is allowed, but using what was found out is not" },
  neutral: { n: "Neutral ground", q: "What does neutral ground protect?", x: "A village is responsible if one of its people kills somebody on neutral ground", y: "On neutral ground the same proof is needed as everywhere else", mid: "Nobody may judge a case in their own house" },
  outlawry: { n: "Banning a group", q: "May the court ban a whole organization?", x: "The court may ban a whole organization", y: "Only single people can be guilty", mid: "The court may ban a whole organization" },
};


/* what the fourteen original disputes mean as law. merged into IRON_CASES below.
   poles/hold/tags are keyed by ruling id: fa, fb, the special, and any alts. */
export const IRON_LAW = {
  border: { doctrine: "land", place: true, treaty: true, poles: { fa: "x", fb: "y", divide: "mid" }, tags: { fa: "law", fb: "rights", divide: "peace" },
    hold: { fa: "A border that two Kage have signed counts until both of them change it.", fb: "If a treaty and the people who live there say different things, the people count.", divide: "Land that two villages can prove to be theirs belongs to neither of them alone." } },
  envoy: { doctrine: "envoys", treaty: true, poles: { fa: "x", fb: "y", exchange: "mid" }, tags: { fa: "order", fb: "sovereignty", exchange: "peace" },
    hold: { fa: "Nobody may touch a messenger who has a letter of passage.", fb: "A letter of passage protects what is written in it, and nothing else that the envoy does.", exchange: "If both sides broke their word, neither of them is guilty, and both have to apologize." } },
  extradition: { doctrine: "extradition", landmark: "The Iron Extradition Case", treaty: true, poles: { fa: "x", fb: "y", custody: "mid" }, tags: { fa: "order", fb: "rights", custody: "law" },
    hold: { fa: "Whoever is wanted for killing somebody has to be handed over, whatever else is true about them.", fb: "A charge that is only there to silence a witness does not count, and a village may protect the witness.", custody: "As long as neither side can prove its claim, the court keeps the fugitive." } },
  host: { doctrine: "personhood", sside: "b", poles: { fa: "y", fb: "mid", choose: "x" }, tags: { fa: "sovereignty", fb: "order", choose: "rights" },
    hold: { fa: "A jinchuriki belongs to the village that was given the beast.", fb: "A jinchuriki stays where they were taken in, until the court decides something else.", choose: "A jinchuriki decides for themselves where they live." } },
  warcrimes: { doctrine: "war", place: "burning", labels: { fa: (a, b) => "Convict " + b + "'s commander", fb: () => "Acquit the commander" }, poles: { fa: "x", fb: "y", both: "x" }, tags: { fa: "rights", fb: "sovereignty", both: "order" },
    hold: { fa: "A commander is responsible for whatever is burned down on their orders.", fb: "A depot may be attacked, whoever is asleep in it.", both: "If neither side behaved as soldiers should, both are responsible." } },
  reparations: { doctrine: "debt", treaty: true, poles: { fa: "x", fb: "y", halve: "mid" }, tags: { fa: "law", fb: "sovereignty", halve: "order" },
    hold: { fa: "A village has to keep what it has signed in front of witnesses.", fb: "What a village was forced to sign does not count.", halve: "The court can make a debt smaller, but the debtor cannot." } },
  ceasefire: { doctrine: "peace", treaty: true, sside: "a", poles: { fa: "x", fb: "y", cease: "x" }, tags: { fa: "peace", fb: "sovereignty", cease: "order" },
    hold: { fa: "The court may order a war to stop, and both armies have to obey.", fb: "Villages that have begun a war have to end it themselves.", cease: "A war that is brought before the court stops on the day of the ruling." } },
  contract: { doctrine: "contract", poles: { fa: "x", fb: "y", void: "mid" }, tags: { fa: "law", fb: "rights", void: "order" },
    hold: { fa: "A second contract does not end the first one.", fb: "A summoner decides for themselves where they go.", void: "Whoever has signed with two clans belongs to neither of them." } },
  beastright: { doctrine: "personhood", landmark: "The First Tailed Beast Ruling", poles: { fa: "x", fb: "y", recognize: "mid" }, tags: { fa: "rights", fb: "sovereignty", recognize: "mercy" },
    labels: { fa: () => "Free it", fb: () => "Keep it sealed as it is" },
    hold: { fa: "A tailed beast is a being with its own will, and may be set free.", fb: "A tailed beast is a weapon of the village where it is sealed.", recognize: "A tailed beast is a person, but stays sealed." } },
  samurai: { doctrine: "neutral", sside: "b", poles: { fa: "x", fb: "y", recuse: "mid" }, tags: { fa: "order", fb: "law", recuse: "law" },
    hold: { fa: "If somebody is killed on neutral ground, the village of the killer is responsible.", fb: "On neutral ground the same proof is needed as everywhere else.", recuse: "Nobody may be the judge in their own house." } },
  guild: { doctrine: "contract", sside: "b", poles: { fa: "x", fb: "y", toll: "mid" }, tags: { fa: "law", fb: "rights", toll: "mercy" },
    hold: { fa: "A right that was bought counts until the court cancels it.", fb: "No right allows anybody to let an island starve.", toll: "What was built for many people stays, and pays those it has ruined." } },
  daimyo: { doctrine: "sovereignty", poles: { fa: "x", fb: "y", regent: "mid" }, tags: { fa: "sovereignty", fb: "rights", regent: "order" },
    hold: { fa: "A daimyo is responsible for the treasury only to the people of the country.", fb: "A village may accuse its daimyo, and the court may remove them.", regent: "A daimyo can keep the title and lose control over the money." } },
  dead: { doctrine: "forbidden", landmark: "The Reanimation Decision", poles: { fa: "x", fb: "y", ban: "mid" }, tags: { fa: "rights", fb: "sovereignty", ban: "order" },
    hold: { fa: "A village is responsible when the dead are brought back in its name.", fb: "A village is not responsible for somebody it has thrown out.", ban: "Impure World Reincarnation is forbidden from now on. Nobody is punished for what has been done so far." } },
  akatsuki: { doctrine: "outlawry", landmark: "The Akatsuki Charter", sside: "a", poles: { fa: "x", fb: "y", outlaw: "x" }, tags: { fa: "order", fb: "rights", outlaw: "order" },
    hold: { fa: "The court may ban a whole organization.", fb: "Only single people can be guilty, and no organization is banned as a whole.", outlaw: "Every member of the Akatsuki is wanted in all five countries." } },
};


/* ---- the new disputes: the weirder corners of a world with summons, clones
   and the dead walking about ---- */
export const IRON_CASES_MORE = [
  { id: "orders", nations: 2, w: 6, doctrine: "war", place: true,
    t: (a, b) => a + " v. a captured shinobi of " + b,
    sum: (a, b) => a + " has caught a Chunin of " + b + " whose unit burned down a town. " + b + " says that he only did what he was told. Both villages have signed a treaty that makes the commander responsible for a unit.",
    lines: {
      a: ["He started the fire himself. Four witnesses saw his face.", "Nobody can say which commander gave the order, and it was not written down.", "He is a Chunin, and knew that there were only farmers in that town."],
      b: ["The treaty says that the commander is responsible, and he commanded nobody.", "His commander has been promoted since then, and nobody accuses him.", "He carried forty people out of the burning houses, one after the other. They have come to Tetsu to say so."],
    },
    labels: { fa: () => "Convict him", fb: () => "Acquit him" },
    special: { id: "reduce", n: "Guilty, and the punishment reduced", d: "He did it, but he also saved forty people that day.", fits: "both", side: "a" },
    alts: [{ id: "commander", n: "Accuse his commander instead", d: "The treaty makes the commander responsible, so this one goes home.", fits: "neither", side: "b" }],
    poles: { fa: "x", fb: "y", reduce: "x", commander: "mid" }, tags: { fa: "order", fb: "sovereignty", reduce: "mercy", commander: "law" },
    hold: { fa: "An order is no excuse for a war crime.", fb: "A soldier who commands nobody is not responsible for the order of a commander.", reduce: "An order is no excuse, but it counts what else the soldier did.", commander: "If a treaty names the commanders, they are judged first." } },
  { id: "shrine", ext: ["toads", "snakes"], w: 3, doctrine: "contract", landmark: "The Shrine That Said No",
    t: () => "The shrine that refuses both",
    sum: () => "The toads and the snakes both say that an old shrine between Mount Myoboku and Ryuchi Cave belongs to them. The shrine itself can speak. It says that it belongs to nobody, and that both of them should go.",
    lines: {
      a: ["An old contract gives the toads the whole mountain, and the shrine stands on it.", "The toads have looked after the shrine for three hundred years.", "The snakes have only wanted it since they found out what is buried under it."],
      b: ["The shrine was built by somebody who summoned snakes. The name is carved over the door.", "The contract of the toads says nothing about the shrine.", "The shrine says that it has often asked the toads to go."],
    },
    special: { id: "itself", n: "Rule that the shrine belongs to itself", d: "It can speak, and it has said no to both of them.", fits: "neither" },
    poles: { fa: "x", fb: "x", itself: "y" }, tags: { fa: "law", fb: "law", itself: "rights" },
    hold: { fa: "The contract of a clan includes the land that it names, and what stands on it.", fb: "What a summoner has built belongs to the clan it was built for.", itself: "A summoning contract gives nobody the right to own anything that can say no." } },
  { id: "beastchild", ext: [null, "foundling"], nations: 1, w: 3, doctrine: "personhood", landmark: "The Foundling Decision",
    t: (a) => a + " v. the foundling",
    sum: (a) => a + " has found a small animal with fur in the forest, and its chakra is like that of a tailed beast. " + a + " wants to seal it before it grows. The animal has learned to talk, and says that it is a person.",
    lines: {
      a: ["It has a tenth of the chakra of the Two-Tails, and twice as much every month.", "It bit off the hand of the shinobi who found it.", "No tailed beast has ever had a child. Nobody knows what this animal is."],
      b: ["It learned to read in a month, and has written to the court itself.", "It only asks not to be sealed into a child.", "The shinobi attacked it first. It has apologized for the bite in two letters."],
    },
    labels: { fa: () => "Order it sealed", fb: () => "Recognize it as a person" },
    special: { id: "watch", n: "It is a person, and stays in Tetsu", d: "It lives in the Land of Iron, and the samurai watch it.", fits: "both" },
    poles: { fa: "y", fb: "x", watch: "mid" }, tags: { fa: "order", fb: "rights", watch: "mercy" },
    hold: { fa: "Something very strong that nobody knows may be sealed before it hurts anybody.", fb: "Whoever can ask this court to be heard has the right to be heard.", watch: "Something that nobody knows is treated as a person, and somebody watches it." } },
  { id: "bloodline", nations: 2, w: 5, doctrine: "contract", landmark: "The Stolen Bloodline Case",
    t: (a, b) => "The stolen bloodline: " + a + " v. " + b,
    sum: (a, b) => b + " took blood, hair and an eye of a dead shinobi of " + a + " from a battlefield, and tries to copy the kekkei genkai of that clan. " + a + " wants all of it destroyed. " + b + " says that nobody can own knowledge.",
    lines: {
      a: ["They took the body of the child away before the family could bury it.", "Three babies in the other village have the eyes of the clan, although their parents are not from it.", "The clan has nothing else that makes it strong."],
      b: ["Some of their own shinobi have ancestors from that clan, and the blood comes from them.", "Every village does this, and the village of the clan does it too.", "The three babies are healthy, and have parents who love them."],
    },
    special: { id: "sealwork", n: "Burn the samples, and lock up what they know", d: "Nobody may go on with it. The three children keep their eyes.", fits: "both" },
    poles: { fa: "x", fb: "y", sealwork: "mid" }, tags: { fa: "rights", fb: "sovereignty", sealwork: "order" },
    hold: { fa: "A bloodline belongs to its clan, and no village may copy it without asking.", fb: "What is known about a bloodline does not belong to the clan that has it.", sealwork: "A bloodline belongs to nobody, but whoever has stolen it has to give it back." } },
  { id: "hero", nations: 2, w: 4, doctrine: "extradition", person: true,
    t: (a) => "The missing-nin who saved a town of " + a,
    sum: (a, b, x, p) => p + ", an S-rank missing-nin of " + b + ", is wanted for killing two Jonin. When a dam broke above a town of " + a + ", " + p + " held it for six hours, until everybody had left the town. " + a + " asks the court to take " + p + " out of the Bingo Book. " + b + " is against it.",
    lines: {
      a: ["All 412 people from the town are alive.", "The two Jonin had been sent to kill them, and were not the first.", "They have been hunted for eleven years, and have attacked nobody in that time."],
      b: ["Two Jonin are dead. Their children have come to Tetsu as well.", "They are wanted for a murder, and a good deed does not change that.", "They were hiding in that town, so they only saved themselves."],
    },
    labels: { fa: () => "Take them out of the book", fb: () => "Leave them in the book" },
    special: { id: "suspend", n: "Nobody may hunt them for ten years", d: "If they do nothing wrong in that time, they are free.", fits: "both" },
    poles: { fa: "y", fb: "x", suspend: "mid" }, tags: { fa: "mercy", fb: "law", suspend: "mercy" },
    hold: { fa: "Whoever has done enough good since then is not wanted anymore.", fb: "Nothing that somebody does later changes what they are wanted for.", suspend: "Whoever behaves well is left alone, but stays in the book." } },
  { id: "surveil", nations: 2, w: 5, doctrine: "espionage", landmark: "The Listening Case", treaty: true,
    t: (a, b) => a + " v. " + b + ": four years of spying",
    sum: (a, b) => "For four years sensory shinobi of " + b + " listened to everything that the council of " + a + " said. " + a + " wants them punished for it. " + b + " says that it prevented a war in that way.",
    lines: {
      a: ["They listened to every meeting for four years, and also know everything about the families.", "There is no war. Whoever spies in peacetime is preparing for one.", "The attack that they prevented was only an exercise, and the orders prove it."],
      b: ["The attack was real. One of the squad has admitted it.", "The other side spies as well. Two of their people were caught.", "They have only used what they heard to keep the peace."],
    },
    special: { id: "fruits", n: "Spying is allowed, but using it is not", d: "Nobody is punished for listening, only for what they do with it.", fits: "both" },
    poles: { fa: "x", fb: "y", fruits: "mid" }, tags: { fa: "sovereignty", fb: "order", fruits: "law" },
    hold: { fa: "Whoever spies in peacetime can be punished by the court.", fb: "Spying on a neighbor is allowed, because it prevents wars.", fruits: "Spying is allowed in peacetime, but using what was found out is not." } },
  { id: "divorce", ext: ["summoner", "slugs"], w: 3, doctrine: "contract", landmark: "The Salt Marsh Divorce",
    t: () => "A summoner v. the Slugs of Shikkotsu Forest",
    sum: () => "A summoner says that the slug left in the middle of a battle, and that they nearly died because of it. The slug says that the summoner had called it into a salt marsh. Both want to end the contract, but whoever broke it has to pay the other.",
    lines: {
      a: ["The slug disappeared while a squad still needed its protection.", "The contract does not say where the slug may be summoned.", "In twenty years the slug had never said no before."],
      b: ["Everybody knows that salt hurts slugs.", "The slug stayed for a long time, although its skin was already burned.", "The summoner also calls it for fun, and the contract forbids that."],
    },
    labels: { fa: () => "Blame the slug", fb: () => "Blame the summoner" },
    special: { id: "notice", n: "End the contract, and blame nobody", d: "It ends after a year, and neither of them has to pay anything.", fits: "both" },
    poles: { fa: "x", fb: "y", notice: "mid" }, tags: { fa: "law", fb: "rights", notice: "peace" },
    hold: { fa: "Summoned animals that leave in the middle of a battle have broken the contract.", fb: "A summoner who puts the summoned animals in danger has broken the contract first.", notice: "Either side may end a summoning contract if it says so in time." } },
  { id: "clone", ext: [null, "clone"], nations: 1, w: 3, doctrine: "personhood", landmark: "The Second-Self Ruling",
    t: (a) => a + " v. the clone",
    sum: (a) => "Researchers of " + a + " made a clone of a famous shinobi from a few hairs. The famous shinobi has found out about it, and wants the clone killed. The clone is nineteen, has a squad and a girlfriend, and says: “I haven't done anything wrong.”",
    lines: {
      a: ["The clone has the same face and the same techniques, and can do things in the other's name.", "Nobody ever asked the famous shinobi.", "There are two more clones in tanks, and what is decided here will count for them too."],
      b: ["The clone has never used the other's name, and chose a new one at the age of twelve.", "The clone has been on eleven missions, and saved the squad leader on two of them.", "The clone has done nothing that anybody could be punished for."],
    },
    labels: { fa: () => "Have the clone killed", fb: () => "The clone is a person" },
    special: { id: "nomore", n: "The clone may live, and nobody may make another", d: "The two in the tanks are never woken up.", fits: "both" },
    poles: { fa: "y", fb: "x", nomore: "x" }, tags: { fa: "sovereignty", fb: "rights", nomore: "order" },
    hold: { fa: "Whoever was copied without being asked may decide what happens to the copy.", fb: "Somebody who was made is a person.", nomore: "Somebody who was made is a person, but nobody may make another one." } },
  { id: "swords", ext: [null, "wielder"], nations: 1, w: 3, doctrine: "contract", landmark: "The Seven Swords Case", prefer: "kiri",
    t: (a) => a + " v. the owner of the sword",
    sum: (a) => a + " wants one of the swords of the Seven Swordsmen of the Mist back. Whoever has it now got it from a teacher who died. There are three old documents about the sword, and every one of them says something else.",
    lines: {
      a: ["The seven swords were made for the Mist, and are in the list of its weapons.", "The teacher had fled from the village, and stole the sword.", "Only their document shows the mark of the smith."],
      b: ["For ninety years every teacher has given it to a student, and nobody complained.", "One document says that it was sold, so it does not belong to the village anymore.", "The sword obeys whoever has it now, and does not do that for everybody."],
    },
    labels: { fa: (a) => "Return it to " + a, fb: () => "They may keep it" },
    special: { id: "tetsu", n: "The sword stays at Tetsu until the records agree", d: "Neither of them gets it.", fits: "neither" },
    poles: { fa: "x", fb: "y", tetsu: "mid" }, tags: { fa: "sovereignty", fb: "rights", tetsu: "law" },
    hold: { fa: "The weapons of a village belong to it, whoever has taken them away.", fb: "What somebody has had for a whole life without a complaint belongs to them.", tetsu: "If no two documents say the same, the court keeps it." } },
  { id: "testimony", nations: 2, w: 3, doctrine: "evidence", landmark: "The Testimony of the Dead", era: 2,
    t: (a, b) => a + " v. " + b + ": the testimony of the dead",
    sum: (a, b) => a + " has brought back a dead general, who is supposed to say that " + b + " killed prisoners in the last war. The general himself says that nobody should believe him. Somebody else controls his body, and he does not know which of his words are his own.",
    lines: {
      a: ["He is the only witness. Nobody who is alive saw what happened.", "The graves are where he said that they would be.", "Whoever controls him says that he can speak freely."],
      b: ["He says himself that he cannot tell which words are his.", "A witness who can be ordered what to say is not a witness.", "Somebody had to die to bring him back."],
    },
    labels: { fa: () => "Listen to the general", fb: () => "Do not listen to him" },
    special: { id: "consent", n: "Release the general, and only hear those who agreed", d: "Only somebody who agreed to it before dying may be brought back as a witness.", fits: "both" },
    poles: { fa: "x", fb: "y", consent: "mid" }, tags: { fa: "order", fb: "rights", consent: "mercy" },
    hold: { fa: "Somebody who was brought back from the dead may be a witness.", fb: "Whoever has to say what somebody else orders is no witness.", consent: "The dead may only be witnesses if they agreed to it while they were alive." } },
  { id: "refugee", nations: 2, w: 4, doctrine: "extradition", landmark: "The Bloodline Refugee Case",
    t: (a, b) => "The bloodline refugee: " + a + " v. " + b,
    sum: (a, b) => "A twelve-year-old with a rare kekkei genkai has fled from " + a + " to " + b + ". " + a + " wants the child back, and " + b + " says no.",
    lines: {
      a: ["The clan has served the village for eleven generations, and the village needs its kekkei genkai.", "An adult took the child over the border, and was paid for it.", "A twelve-year-old is too young to decide that."],
      b: ["The clan wanted to take the child's eyes and give them to an elder.", "The adult who helped was the child's aunt.", "The child has asked the court to be allowed to stay."],
    },
    labels: { fa: () => "Send the child back", fb: () => "The child stays" },
    special: { id: "belongs", n: "The bloodline belongs to the child", d: "The child stays, and may choose a village at sixteen.", fits: "b", side: "b" },
    poles: { fa: "x", fb: "y", belongs: "y" }, tags: { fa: "sovereignty", fb: "rights", belongs: "rights" },
    hold: { fa: "A village may call back a child of one of its clans.", fb: "A child who has fled from danger is not sent back.", belongs: "A bloodline belongs to the person who has it." } },
  { id: "daimyowar", ext: ["daimyo", null], nations: 1, w: 3, doctrine: "sovereignty", landmark: "The Daimyo's Order Case",
    t: (a, b) => b + "'s daimyo v. " + b,
    sum: (a, b) => "The daimyo has ordered " + b + " to attack a neighboring country, and the Kage has refused. The daimyo calls that treason. The Kage says that the village does not have to fight for the quarrels of a daimyo.",
    lines: {
      a: ["The daimyo pays for the village.", "Every Kage swears to obey the daimyo.", "The other country really did burn down a town at the border."],
      b: ["It was bandits who burned the town, and they have been punished already.", "The daimyo owns shares in a mine across that border.", "The last Kage who obeyed such an order lost the war and two hundred shinobi."],
    },
    labels: { fa: () => "The village must obey", fb: () => "The Kage may refuse" },
    special: { id: "divided", n: "Both of them have to agree to a war", d: "If one of them says no, there is no war.", fits: "both" },
    poles: { fa: "x", fb: "y", divided: "mid" }, tags: { fa: "sovereignty", fb: "rights", divided: "order" },
    hold: { fa: "The daimyo may give orders to a village.", fb: "A Kage may refuse to fight a war that is against the law.", divided: "A war can only begin if both the daimyo and the Kage agree." } },
  { id: "accident", nations: 2, w: 4, doctrine: "peace", landmark: "The Border Fort Halt", treaty: true,
    t: (a, b) => a + " and " + b + ": who struck first",
    sum: (a, b) => a + " and " + b + " both say that the other side attacked the fort at the border first. People died on both sides. The samurai think that somebody else began it, who wants a war between the two.",
    lines: {
      a: ["The first kunai in the gate was made in the other village.", "The patrol of the other side was over the border when it began.", "The other side had its army ready after one day, so it must have been prepared."],
      b: ["The kunai is three years old, and nobody in the village uses that kind anymore.", "The other squad sent up the first signal.", "Somebody used a genjutsu on the patrol, and that is why it went over the border."],
    },
    labels: { fa: (a, b) => b + " attacked first", fb: (a) => a + " attacked first" },
    special: { id: "halt", n: "Both sides stop now, and the samurai look for whoever it was", d: "Nobody is guilty before it has been found out.", fits: "neither" },
    poles: { fa: "y", fb: "y", halt: "x" }, tags: { fa: "law", fb: "law", halt: "peace" },
    hold: { fa: "Whoever's weapon was found at the gate is held to have begun.", fb: "Whoever gave the first signal is held to have begun.", halt: "First the war stops, and then the court decides who began it." } },
  { id: "hawk", nations: 2, w: 3, doctrine: "envoys", landmark: "The Messenger Hawk Case",
    t: (a, b) => a + " v. " + b + ": the messenger hawk",
    sum: (a, b) => "An archer of " + b + " has shot a hawk that carried a letter for " + a + ". " + a + " says that nobody may shoot at a messenger. " + b + " says that it was only a hawk. The letter was a secret treaty.",
    lines: {
      a: ["The hawk wore the band of a messenger, and the archer had been waiting for it.", "The treaty protects messengers, and hawks are messengers too.", "The other side has read a secret treaty that is none of its business."],
      b: ["Nine hawks were shot there that month, because they had been taking chickens.", "The band was under the feathers, and nobody could see it from the ground.", "The secret treaty was an alliance against them."],
    },
    labels: { fa: () => "The hawk was a messenger", fb: () => "It was only a hawk" },
    special: { id: "open", n: "Read the secret treaty aloud", d: "Everybody finds out what is in it.", fits: "both" },
    poles: { fa: "x", fb: "y", open: "mid" }, tags: { fa: "order", fb: "sovereignty", open: "law" },
    hold: { fa: "A messenger is protected, whether it is a person or an animal.", fb: "A messenger is only protected if one can see that it is one.", open: "The court may read what a messenger carried in secret." } },
  { id: "lostvillage", ext: ["descendant", null], nations: 1, w: 3, doctrine: "land", landmark: "The Lost Village Case",
    t: (a, b) => "The last descendant v. " + b,
    sum: (a, b) => "Sixty years ago " + b + " destroyed a small village in the hills. The last descendant of its people has a document which says that the land belongs to them, and wants it back. Four thousand people of " + b + " live there now.",
    lines: {
      a: ["The document is real. There is a copy in the archive of the Land of Iron.", "The other side destroyed the village itself, and moved in the next spring.", "The descendant does not want anybody to leave."],
      b: ["The four thousand people were born there, and their grandparents are buried there.", "The small village had begun that war, and lost it.", "The village does not exist anymore, so the document is worth nothing."],
    },
    labels: { fa: () => "Give the land back", fb: (a, b) => "The land stays with " + b },
    special: { id: "name", n: "The people stay, and the old name comes back", d: "The place gets its old name and its shrine back, and the descendant gets a seat in the council.", fits: "both" },
    poles: { fa: "x", fb: "y", name: "mid" }, tags: { fa: "law", fb: "sovereignty", name: "mercy" },
    hold: { fa: "Land still belongs to a clan after most of its people were killed.", fb: "Land belongs to those who have lived on it for generations.", name: "The land belongs to those who live on it now, and a memorial is built for the others." } },
  { id: "timeslip", ext: ["stranger", null], nations: 1, w: 2, doctrine: "evidence", landmark: "The Forty-Year Testimony",
    t: (a, b) => "A stranger from the future v. " + b,
    sum: (a, b) => "A shinobi has appeared in " + b + " and says that they come from the future, forty years from now. They have said three things in advance, and all three have happened. Now they say that " + b + " will begin a war in eleven years, and that the court has to stop it.",
    lines: {
      a: ["They were right three times, with the right days and the right names.", "They know what you were called as a child, and nobody in Tetsu knows that.", "They do not want anybody to be punished. They only want to stop a war."],
      b: ["A good spy could have known these three things as well.", "Nobody can be punished for something that has not happened.", "If the court can stop the war, then it is not certain that there will be one."],
    },
    labels: { fa: () => "Believe the stranger", fb: () => "Do not listen to the stranger" },
    special: { id: "sealedfuture", n: "Write it down, and lock it up", d: "Each part is only opened on the day it is supposed to happen.", fits: "neither" },
    poles: { fa: "x", fb: "y", sealedfuture: "mid" }, tags: { fa: "order", fb: "rights", sealedfuture: "law" },
    hold: { fa: "The court may listen to somebody who has seen the future.", fb: "Nobody can be punished for something that has not happened yet.", sealedfuture: "What somebody has seen of the future is written down, but nobody is judged for it." } },
  { id: "wolf", ext: [null, "wolf"], nations: 1, w: 3, doctrine: "personhood", landmark: "The Gray Wolf Trial",
    t: (a) => a + " v. the gray wolf",
    sum: (a) => "A giant wolf that had been summoned killed nine people in " + a + " when a mission went wrong. " + a + " wants it punished with death. The wolf has come to Tetsu, and says that the laws of people do not count for summoned animals.",
    lines: {
      a: ["It killed nine people because it was hungry. Nobody had ordered it to.", "It can speak, and it understood what it was doing.", "If summoned animals cannot be punished, everybody can use them for a murder."],
      b: ["The summoner was dying, and nobody told the wolf what to do.", "The other wolves have already punished it.", "Human law has never been used for summoned animals, because nobody has ever asked for it."],
    },
    labels: { fa: () => "Punish the wolf", fb: () => "The court cannot judge a wolf" },
    special: { id: "summoner", n: "Punish the summoner instead", d: "Whoever summons an animal is responsible for it.", fits: "both" },
    poles: { fa: "x", fb: "y", summoner: "mid" }, tags: { fa: "order", fb: "sovereignty", summoner: "law" },
    hold: { fa: "A summoned animal that can speak is responsible for what it does.", fb: "The laws of people do not count for summoned animals.", summoner: "The summoner is responsible for what a summoned animal does." } },
  { id: "wardebt", nations: 2, w: 4, doctrine: "debt", landmark: "The Thirty-Year Debt", treaty: true,
    t: (a, b) => a + " v. " + b + ": the war debt",
    sum: (a, b) => a + " wants money for a war that ended thirty years ago, and thirty years of interest as well. The envoy of " + b + " is twenty-six years old and says: “We weren't even alive.”",
    lines: {
      a: ["Their Kage and their daimyo signed it in the name of the village.", "They have never paid any of it, and have become rich since then.", "The towns that burned down in the war are still ruins."],
      b: ["Nobody who signed it is alive.", "The interest alone is more than the village has.", "The Kage who began that war was thrown out of the village for it."],
    },
    special: { id: "inherit", n: "They pay the debt, but no interest", d: "They pay what was signed thirty years ago, and nothing more.", fits: "both" },
    poles: { fa: "x", fb: "y", inherit: "mid" }, tags: { fa: "law", fb: "rights", inherit: "mercy" },
    hold: { fa: "The children have to pay the debts of a village.", fb: "Nobody has to pay for a war they did not fight in.", inherit: "The children have to pay debts, but cannot be punished." } },
  { id: "memory", nations: 2, w: 3, doctrine: "evidence", landmark: "The Borrowed Memory Case",
    t: (a, b) => a + " v. " + b + ": the borrowed memory",
    sum: (a, b) => "A shinobi of " + a + " says that a Jonin of " + b + " attacked their squad. " + b + " has proved that somebody changed the memory of this witness with a genjutsu. Nobody knows who it was, or which memories are wrong.",
    lines: {
      a: ["A Yamanaka has looked at the memory, and says that the attack is real. Something else was changed.", "Two others from the squad are dead, so somebody did attack them.", "The Jonin had a reason, and was on the same road."],
      b: ["If one memory was changed, nobody can trust the others.", "Somebody wanted the witness to say this, or there would have been no genjutsu.", "Somebody says that the Jonin was in another place that day."],
    },
    labels: { fa: () => "Believe the witness", fb: () => "Do not listen to the witness" },
    special: { id: "reading", n: "Show the memory to everybody", d: "A Yamanaka makes it visible for everybody, and one can see what was changed.", fits: "both" },
    poles: { fa: "x", fb: "y", reading: "mid" }, tags: { fa: "order", fb: "rights", reading: "law" },
    hold: { fa: "A memory counts as evidence, unless somebody proves that it is false.", fb: "Whoever's memory has been changed cannot be a witness.", reading: "A memory that was changed is read in front of everybody before it counts." } },
  { id: "nokage", ext: ["claimants", null], nations: 1, w: 3, doctrine: "sovereignty", landmark: "The Empty Hat Recognition",
    t: (a, b) => b + ": the village with no Kage",
    sum: (a, b) => "The Kage of " + b + " died without choosing anybody. The daimyo wants the Jonin commander, the elders want the head of a clan, and the people want a young Jonin who defended the gate in the last attack.",
    lines: {
      a: ["In this country the daimyo appoints the Kage, and the elders only give advice.", "The commander has been responsible for the defense of the village for six years.", "The one the elders want has not been on a mission for twenty years."],
      b: ["When the village was founded, it was written down that the elders choose.", "The one the daimyo wants is a nephew of the daimyo.", "Some of the people who call for the young Jonin were paid for it."],
    },
    labels: { fa: () => "The one the daimyo wants", fb: () => "The one the elders want" },
    special: { id: "people", n: "The one the people want", d: "The young Jonin becomes Kage. There is no rule for it, and no rule against it.", fits: "both" },
    poles: { fa: "x", fb: "y", people: "mid" }, tags: { fa: "sovereignty", fb: "law", people: "rights" },
    hold: { fa: "If a village has no Kage, the daimyo chooses one.", fb: "A village chooses its Kage by its own rules.", people: "If there is no rule, the people of the village vote." } },
  { id: "lab", ext: ["subjects", null], nations: 1, w: 2, doctrine: "personhood", landmark: "The Ryuchi Laboratory Case", era: 3,
    t: (a, b) => "The laboratory under " + b,
    sum: (a, b) => "One of Orochimaru's laboratories has been found under " + b + ", with two hundred people in it. Some are prisoners. Others came because they wanted to, or have grown up there and do not want to leave. " + b + " wants to close it and take all of them away.",
    lines: {
      a: ["Sixty of them came because they wanted to, and have signed for it.", "Those who grew up there have asked to stay.", "The village would only lock them up in its own laboratory."],
      b: ["Nobody can agree to what was done to people there.", "Those who want to stay were taught to say so from childhood.", "There are dangerous things in there, and the court cannot guard them."],
    },
    labels: { fa: () => "Let each of them choose", fb: (a, b) => "Hand all of it to " + b },
    special: { id: "free", n: "Whoever wants to may go, and the rest is guarded", d: "Whoever wants to stay may stay, with samurai at the door. Everything that Orochimaru wrote there is burned.", fits: "both" },
    poles: { fa: "x", fb: "y", free: "mid" }, tags: { fa: "rights", fb: "sovereignty", free: "mercy" },
    hold: { fa: "Everybody decides about their own life, however they came to exist.", fb: "A village decides what happens to whatever was built in its own country.", free: "Whoever was forced is free, whoever wanted it is watched, and the laboratory is destroyed." } },
];

IRON_CASES.forEach((k) => { Object.assign(k, IRON_LAW[k.id] || {}); if (k.sside) k.special.side = k.sside; });

IRON_CASES_MORE.forEach((k) => IRON_CASES.push(k));

Object.assign(IRON_EXTERNAL, {
  foundling: "the foundling", summoner: "a summoner", clone: "the clone", wielder: "the owner of the sword",
  descendant: "the last descendant", stranger: "a stranger from the future", wolf: "the gray wolf",
  claimants: "the daimyo", subjects: "the people in the laboratory",
});

export const ironKind = (id) => IRON_CASES.find((k) => k.id === id);

/* some parties are many: "the Toads are right" */
export const many = (l) => /^the (Toads|Snakes|Slugs|families|Akatsuki|people)/i.test(l || "");
const right1 = (l) => l.charAt(0).toUpperCase() + l.slice(1) + (many(l) ? " are" : " is") + " right";
/* every ruling a dispute can end in, with its name as the hall will hear it */
export function ironRulings(K, al, bl) {
  const L2 = K.labels || {};
  const out = [
    { id: "fa", n: L2.fa ? L2.fa(al, bl) : right1(al), side: "a" },
    { id: "fb", n: L2.fb ? L2.fb(al, bl) : right1(bl), side: "b" },
    { id: K.special.id, n: K.special.n, d: K.special.d, side: K.special.side || null, fits: K.special.fits, special: true },
  ];
  (K.alts || []).forEach((x) => out.push({ id: x.id, n: x.n, d: x.d, side: x.side || null, fits: x.fits, special: true }));
  return out;
}

export const PLACES = ["the Valley of Ash", "Red Ford", "Kori Pass", "Three Pines", "Hollow Bridge", "the Salt Marsh", "Kusa Crossing", "the Cedar Road",
  "Shiro Falls", "Gray Harbor", "the Old Mill", "Tanzaku Ford", "the Lantern Road", "Moon Ridge", "Ishi Gap", "the Nine Wells", "Crow Hill", "the Bell Valley"];


/* ---- world law ----
   Once the five trust the Scales enough, the Scales can write something down
   that binds all of them. Each nation votes with its faith in you, bent by what
   it actually thinks of the idea. */
export const IRON_ACCORDS = [
  { id: "children", n: "The Children's Accord", d: "No village may send anybody under fourteen to war.", lean: { kiri: -14, kumo: -4 }, peace: 1 },
  { id: "charter", n: "The Jinchuriki Charter", d: "Jinchuriki are people. Nobody may trade them, or seal a beast into somebody, without asking.", lean: { kumo: -10, iwa: -6, konoha: 4 }, peace: 0 },
  { id: "neutral", n: "Iron Neutrality", d: "Nobody may fight a war on neutral ground, and all five villages may use the roads in the Land of Iron.", lean: { iwa: -6 }, peace: 2 },
  { id: "summits", n: "The Summit Cycle", d: "The five Kage have to meet every five years.", lean: { suna: 4 }, peace: 1 },
  { id: "forbidden", n: "The Convention on Forbidden Techniques", d: "All five villages forbid Impure World Reincarnation, and stealing a bloodline from a body.", lean: { konoha: -4, kiri: 6 }, peace: 0 },
  { id: "prisoners", n: "The Prisoner Exchange Protocol", d: "Prisoners of war have to be exchanged within a year after the peace. Nobody may be kept to put pressure on the other side.", lean: { iwa: 4, kumo: -4 }, peace: 1 },
  { id: "stations", n: "The Closing of the Bounty Stations", d: "Only the villages may pay for people from the Bingo Book, and private bounty stations are closed.", lean: { suna: -8, kiri: 4 }, peace: 1 },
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
   Authority is whether the world obeys. Favor is whether Tetsu keeps you.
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
  if (A >= 65 && G < 40) return "The five villages do what the court says because they are afraid of it. Hardly anybody thinks that the rulings are fair.";
  if (G >= 65 && A < 40) return "Everybody agrees that the rulings are fair, but hardly anybody does what they say.";
  if (A >= 65 && G >= 65) return "The five villages think that the rulings are fair, and do what they say. Mifune says that he has never seen that before.";
  if (A < 30 && G < 30) return "Nobody is afraid of the court, and nobody believes in it. The envoys only come because they always have.";
  if (A >= 55 && G < 45) return "The five villages mostly do what the court says, but many people do not think that it is fair.";
  if (trust < 40) return "The five villages do not trust the court, and settle more and more quarrels without it.";
  return "The five villages mostly do what the court says, and mostly think that it is fair.";
}


export function ironInit(c) {
  const trust = {};
  GREAT_VILLAGES.forEach((v) => (trust[v] = rr(48, 62)));
  if (c.village && trust[c.village] != null) trust[c.village] = cl(trust[c.village] + 10);
  return ironFix({ seated: false, since: null, trust, walked: [], favor: 60, docket: [], caseNo: 0, heard: 0, right: 0,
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
  if (eraOf(c).hideVillages || ironNations(c).length < 3) return { ok: false, why: "The five villages have not all been founded yet, so there is no court." };
  if (c.rogue) return { ok: false, why: "Too many villages want to have you arrested. Mifune says that you cannot be the judge." };
  if (c.rank >= 6 || c.founded) return { ok: false, why: "You lead a village, and every quarrel that comes to this court could be about it. Mifune says that you cannot be the judge." };
  if (c.age < 25) return { ok: false, why: "You have not judged enough cases yet. Mifune says that you should come back when you have more experience." };
  const judge = c.bench && c.bench.heard >= 6;
  if (c.standing < 55 && !judge) return { ok: false, why: "Nobody outside your own village knows you yet. The Arbiter has to be somebody all five villages know." };
  return { ok: true };
}


/* ---- the people who keep the hall running ---- */
export const IRON_POSTS = [
  { id: "clerk", n: "Chief Clerk", d: "Keeps the files. For every case you see roughly how much each village will trust you after each ruling." },
  { id: "treaty", n: "Treaty Keeper", d: "Knows the archive by heart. When you read the treaties, you find out for certain which side they speak for, and whether the court may decide the case." },
  { id: "evidence", n: "Evidence Keeper", d: "Looks after the evidence. Less of it disappears, and forged secret evidence is noticed more often." },
  { id: "investigator", n: "Samurai Investigator", d: "Your own investigator. You do not have to ask the Land of Iron anymore when you want something looked into, and more is found out." },
  { id: "secretary", n: "Diplomatic Secretary", d: "Knows the envoys well. You can find out who will not obey a ruling, and your own envoys are more successful." },
  { id: "marshal", n: "Enforcement Marshal", d: "Sees to it that rulings are carried out. It works more often, and hunter-nin find people sooner." },
  { id: "archivist", n: "Archivist", d: "Looks after the book of earlier rulings. You always see which of them matter for a case." },
];

export const ironPostName = (id) => (IRON_POSTS.find((p) => p.id === id) || { n: id }).n;

export const STAFF_TRAITS = [
  ["meticulous", "Never makes a mistake in a file."],
  ["ambitious", "Wants to be the Arbiter one day, and says so."],
  ["devout", "Prays before every hearing."],
  ["cynical", "Thinks that every envoy is lying, and has been right more often than not."],
  ["loyal to a fault", "Would even lie for you."],
  ["a gossip", "Knows everything that happens on the Iron road, and tells most of it."],
  ["an idealist", "Came to Tetsu because they believe in the court."],
  ["quiet", "Hardly ever says anything, but it is always useful."],
  ["ruthless", "Gets everything done, and does not care how."],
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
  (s, lab) => lab + "'s daimyo once gave you a present, and you kept it.",
  (s, lab) => "Your family has an old feud with somebody who has come here for " + lab + ".",
  (s, lab) => "This began with a mission that you were on, and " + lab + " knows it.",
];

export function ironConflicts(c, cs) {
  const I = c.iron || {}; const out = [];
  if (cs.home) out.push({ side: cs.a.id === c.village ? "a" : "b", t: "Your own village is one of the two sides." });
  ["a", "b"].forEach((s) => { const p = cs[s]; if (p && p.id && (I.gifts || []).some((g) => g.v === p.id && c.year - g.y <= 6)) out.push({ side: s, t: "You have taken money from " + partyLabel(p) + " in the last six years." }); });
  if (cs.kind === "samurai") out.push({ side: "a", t: "The Land of Iron made you the Arbiter, and is one of the two sides." });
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
  (s) => "An old woman from " + s + " walked all the way to Tetsu to tell the court how her family died.",
  (s) => "The witnesses from " + s + " brought a list of the people who died. It took eleven minutes to read all of the names.",
  (s) => "A child from " + s + " did not want to talk about what happened, and made a drawing of it for the court.",
  (s) => "The witnesses from " + s + " are farmers and traders. They have lost their homes, although none of them ever fought.",
  (s) => "The witnesses from " + s + " told the court how many people starved in the winter because of this quarrel.",
];

export const HUMAN_EVEN = [
  "People from both sides have lost somebody because of this. The court has heard all of them.",
  "The witnesses of both sides told nearly the same story. Both sides have lost about as many people.",
];

export const SECRET_SOURCES = [
  { id: "anbu", n: "ANBU intelligence", t: (N, F) => "A secret ANBU report from " + N + ". It proves what " + F + " says, hour by hour. If you use it, everybody will know who wrote it." },
  { id: "intercept", n: "An intercepted message", t: (N, F, O) => N + " has intercepted and decoded an order from " + O + ". It fits exactly what " + F + " says." },
  { id: "forbidden", n: "Forbidden jutsu records", t: (N, F) => "A page from " + N + "'s list of forbidden scrolls, which shows who took one of them, and when. It helps " + F + "." },
  { id: "ti", n: "An interrogation report", t: (N, F) => "A report from " + N + ". A prisoner said something in an interrogation there that helps " + F + "." },
  { id: "spy", n: "A spy's report", t: (N, F, O) => "A spy has written down what was said in the council of " + O + ". It helps " + F + ". If you use it in public, the spy will be caught." },
  { id: "beast", n: "The word of a tailed beast", t: (N, F) => "A tailed beast has told the court through its jinchuriki what it saw. It helps " + F + ", but not everybody will believe a tailed beast." },
  { id: "akatsuki", n: "Akatsuki intelligence", t: (N, F) => "One of the prisoners in the Vault offers you a file of the Akatsuki about this case. It helps " + F + ". It could also be a forgery." },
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
  cs.heard.push(arg); const from = cs.notes.length;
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
    if (!inv) I.favor = cl(I.favor - 2);
    const who = inv ? "YOUR INVESTIGATOR, " + inv.name.toUpperCase() : "THE SAMURAI WHO WENT TO LOOK";
    if (cs.fog) {
      cs.notes.push({ t: who, d: 0, txt: "They looked for a week and found nothing that is certain. Everybody who knows what happened says nothing." });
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
        : seen === "both" ? "Both of the stories are true, but each side has left out what speaks for the other one."
        : "Both of the stories are false. The samurai say that somebody wants to use this court, and that they do not know who it is." });
      cs.known.evidence = true;
    }
    if (p0 && cs.precSeen) {
      cs.known.distinct = true;
      cs.notes.push({ t: "ON THE PRECEDENT", d: 0, txt: cs.distinct ? "This case is different from “" + p0.name + "” in something important, so you can decide it in another way." : "This case is the same as “" + p0.name + "”. Only the names are different." });
    }
  } else if (arg === "treaty") {
    const keeper = staffOf(c, "treaty");
    const d = move(cs.law === "a" ? -rr(6, 14) : cs.law === "b" ? rr(6, 14) : -Math.round(cs.beam * 0.3));
    cs.notes.push({ t: keeper ? "THE TREATY KEEPER, " + keeper.name.toUpperCase() : "THE TREATIES", d, txt:
      (cs.law === "silent" ? "The treaties say nothing about this, although both envoys say that they do. "
        : "The treaties speak for " + lab(cs.law) + ". ")
      + pick([
        "One part was changed after the Second War, and only one of the envoys has told you about that.",
        "Neither of the envoys has told you everything that is in them.",
        "Both envoys have brought copies that are not quite the same as the original.",
        "One of the villages never signed it, but both have kept to it for thirty years.",
      ])
      + (cs.juris === "none" ? " Neither side has ever signed that this court may judge a case like this one."
        : cs.juris === "contested" ? " It is not clear whether this court may judge the case at all."
        : " The court may judge this case.") });
    cs.known.law = true;
    cs.known.juris = keeper || roll(75) ? true : "unclear";
  } else if (arg === "witness") {
    const d = move(cs.human === "a" ? -rr(3, 8) : cs.human === "b" ? rr(3, 8) : 0);
    cs.notes.push({ t: "THE WITNESSES", d, txt: cs.human === "even" ? pick(HUMAN_EVEN) : pick(HUMAN_LINES)(lab(cs.human)) });
    cs.known.human = true;
  } else if (arg === "secretary") {
    const s = staffOf(c, "secretary");
    cs.notes.push({ t: "THE DIPLOMATIC SECRETARY" + (s ? ", " + s.name.toUpperCase() : ""), d: 0, txt: cs.pol.hard
      ? lab(cs.pol.angry) + " will not obey if you rule against them. Their envoy has already said so to the secretary."
      : lab(cs.pol.angry) + " will complain if you rule against them, but will obey." });
    cs.known.pol = true;
  } else if (arg === "mifune") {
    let txt;
    const lp = (I.precedents || []).slice(-1)[0];
    if (p0 && !cs.precSeen) {
      cs.precSeen = true;
      txt = "“There was a case like this before, in " + p0.year + ": " + p0.name + ". " + (p0.by === c.name ? "You decided it yourself.”" : "Another Arbiter decided it. Look it up.”");
    } else if (cs.law !== "silent" && cs.human !== "even" && cs.law !== cs.human && roll(70)) {
      cs.mifuneAsk = true;
      txt = "“You've read what the treaty says. Have you also asked who will suffer because of it?”";
    } else if (!cs.known.pol && roll(55)) {
      cs.known.pol = true;
      txt = "“" + lab(cs.pol.angry).replace(/^./, (x) => x.toUpperCase()) + "'s envoy " + (cs.pol.hard ? "has already packed his bags. If you rule against his village, they won't obey.”" : "always complains when his village loses. But they've always obeyed.”");
    } else if (lp && roll(50)) {
      txt = lp.right ? "“You were right about " + lp.name + ", even if some people are angry about it.”" : "“I think that you were wrong about " + lp.name + ". Take more time with this one.”";
    } else if (cs.juris !== "clear" && roll(60)) {
      txt = "“Find out first whether this court may judge the case at all.”";
    } else txt = "“" + pick(MIFUNE) + "”";
    const d = move(target === 0 ? 0 : (target < 0 ? -rr(2, 6) : rr(2, 6)));
    cs.notes.push({ t: "MIFUNE", d, txt });
  }
  cs.notes.slice(from).forEach((n) => { n.k = arg; }); /* the page shows an answer where the question was asked */
  if (!cs.secret && cs.heard.length >= 2 && roll(26)) cs.secret = makeSecret(c, cs);
}

/* what Mifune meant, if you ask */
export function ironMifuneMeant(c, cs) {
  const al = partyLabel(cs.a), bl = partyLabel(cs.b);
  cs.mifuneAsk = "done"; cs.known.human = true;
  cs.notes.push({ t: "MIFUNE", k: "mifune", d: 0, txt: "“People will suffer whatever you decide,” he said. “Ask yourself which side has more of them.” "
    + (cs.human === "even" ? "He thinks that it is about the same for both." : "He thinks that it is " + (cs.human === "a" ? al : bl) + ".") });
}

/* the file's own reading of what has been established */
export function ironFindings(c, cs) {
  const k = cs.known || {}; const al = partyLabel(cs.a), bl = partyLabel(cs.b); const lab = (s) => (s === "a" ? al : bl);
  const sup = [], not = [];
  if (k.evidence === "fog") not.push("What really happened. Nobody who knows it wants to say anything.");
  else if (k.evidence) { const ev = cs.evSeen || cs.right; sup.push(ev === "a" || ev === "b" ? "What " + lab(ev) + (many(lab(ev)) ? " say" : " says") + " is true." : ev === "both" ? "Both sides have only told a part of the truth." : "Neither side has told the truth."); }
  else not.push("Which of the two stories is true.");
  if (k.law) (cs.law === "silent" ? sup.push("The treaties say nothing about it.") : sup.push("The treaties speak for " + lab(cs.law) + "."));
  else not.push("What the treaties say.");
  if (k.human) sup.push(cs.human === "even" ? "Both sides have suffered about as much." : "The people on the side of " + lab(cs.human) + " have suffered more.");
  else not.push("Which side has suffered more.");
  if (k.juris === true) (cs.juris === "clear" ? sup.push("The court may judge this case.") : cs.juris === "none" ? sup.push("The court may not judge this case.") : not.push("Whether the court may judge this case."));
  else if (k.juris === "unclear") not.push("Whether the court may judge this case. It is not clear from the archive.");
  return { sup, not };
}


/* ---- the Book of Precedent ---- */
export function ironPrecName(I, K, cs, al, bl, year) {
  let nm = K.landmark && !(I.precedents || []).some((p) => p.kind === K.id) ? K.landmark
    : cs.place && K.place === "burning" ? "The Burning of " + cs.place
    : cs.place ? "The " + cs.place.replace(/^the /, "").replace(/^./, (x) => x.toUpperCase()) + " Precedent"
    : cs.title;
  if ((I.precedents || []).some((p) => p.name === nm)) nm += " (" + year + ")";
  return nm;
}

export function ironReversal(c, L) {
  const I = c.iron; I.reversals.push(c.year);
  const recent = I.reversals.filter((y) => c.year - y < 10).length;
  I.authority = cl(I.authority - 2);
  if (recent > 3) {
    I.authority = cl(I.authority - 6);
    P(L, "You have changed " + recent + " of your rulings in ten years. The envoys say that nobody has to obey a court that keeps changing its mind.", "b");
  }
}


/* ---- petitions for reconsideration ---- */
export const PETITION_GROUNDS = {
  evidence: { n: "New evidence", d: "A witness has turned up nobody had heard." },
  procedure: { n: "A mistake in the hearing", d: "You decided without having heard both sides." },
  treaty: { n: "A treaty that nobody read", d: "They say that there is a treaty which decides the case, and that you have not read it." },
  corruption: { n: "Proof that you were paid", d: "They have a receipt in your handwriting." },
  changed: { n: "Something has changed", d: "Your ruling was based on something that is not true anymore." },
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
    if (!staffOf(c, "investigator")) I.favor = cl(I.favor - 3);
    P(L, p.genuine ? "The samurai talked to " + p.byLabel + ", and the petition is justified: " + G.n.toLowerCase() + "." : "The samurai talked to " + p.byLabel + ", and the petition is not as strong as it sounds: " + G.n.toLowerCase() + ", but only a little of it is true.", "n");
    return;
  }
  p.done = choice; I.n.petitions++;
  if (choice === "reject") {
    if (p.genuine) { I.legit = cl(I.legit - 4); if (p.byId) I.trust[p.byId] = cl(I.trust[p.byId] - 6); P(L, "You rejected the petition of " + p.byLabel + ". It was justified, and they tell everybody about it. Fewer people think now that you are fair.", "n"); }
    else { I.authority = cl(I.authority + 2); I.legit = cl(I.legit + 1); P(L, "You rejected the petition of " + p.byLabel + ". It was not justified, and most people agree with you.", "n"); }
  } else if (choice === "reopen") {
    const r = JSON.parse(JSON.stringify(p.cs));
    I.caseNo = (I.caseNo || 0) + 1;
    Object.assign(r, { no: I.caseNo, reopened: p.no, done: false, ruling: null, year: c.year, fromPrec: p.cs.made != null ? p.cs.made : null, made: null, secret: r.secret && r.secret.done ? r.secret : null });
    if (r.prec != null && r.prec === r.fromPrec) r.prec = null;
    r.envelope = null;
    const target = r.right === "a" ? -70 : r.right === "b" ? 70 : 0;
    const d = p.genuine ? Math.round((target - r.beam) * 0.35) : 0;
    r.beam = Math.max(-100, Math.min(100, r.beam + d));
    r.notes.push({ t: "THE PETITION", d, txt: G.n + ": " + G.d + (p.genuine ? " That is true." : " Only a little of that is true.") });
    I.docket = (I.docket || []).concat([r]);
    I.legit = cl(I.legit + 1);
    P(L, "You will judge " + p.title + " again. It is number " + r.no + " on your list of cases now.", "n");
  } else if (choice === "revise") {
    if (p.byId) I.trust[p.byId] = cl(I.trust[p.byId] + 6);
    if (oid) I.trust[oid] = cl(I.trust[oid] - 3);
    I.legit = cl(I.legit + (p.genuine ? 2 : -2)); I.authority = cl(I.authority - 1);
    P(L, "You changed a part of the ruling in " + p.title + ". Both sides got something, and neither of them is happy about it.", "n");
  } else if (choice === "overturn") {
    if (p.byId) I.trust[p.byId] = cl(I.trust[p.byId] + 10);
    if (oid) I.trust[oid] = cl(I.trust[oid] - 8);
    I.legit = cl(I.legit + (p.genuine ? 5 : -6)); I.authority = cl(I.authority - 4);
    ironReversal(c, L); I.n.overturned++;
    if (made && !made.overturned) made.overturned = c.year;
    P(L, "You overturned your own ruling in " + p.title + ". " + (p.genuine ? "It had been wrong, and it was right to admit it. People trust your rulings a little less all the same." : "The first ruling had been right, and this one is wrong."), p.genuine ? "g" : "b");
    newsItem(c, "The Iron Scales have changed their own ruling in the case “" + p.title + "”, because " + p.byLabel + " had asked for it. Not everything can be undone.", "THE COURTS", true);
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
    I.favor = cl(I.favor + (correct ? rr(2, 5) : defensible ? -1 : -rr(2, 5)));
    I.renown = (I.renown || 0) + (correct ? 2 : 1);
    I.legit = cl(I.legit + (correct ? 2 : -3));
    if (correct) I.authority = cl(I.authority + 1);
  }
  /* whether the hall had the power to decide it at all */
  if (cs.juris === "none" && merits) { I.legit = cl(I.legit - 4); I.authority = cl(I.authority + 1); said.push("This court had no right to judge it, because neither side has ever signed anything that allows it. Both of them have said so."); }
  if (arg === "nojuris") {
    if (cs.juris === "none") { I.legit = cl(I.legit + 3); said.push("You said that the court may not judge this case, and you were right. People trust you more because of it."); }
    else if (cs.juris === "clear") { I.authority = cl(I.authority - 4); if (cs.a.id) I.trust[cs.a.id] = cl(I.trust[cs.a.id] - 6); said.push("The court could have judged this case. " + al + " says that you were afraid to decide."); }
  }
  if (!merits && !o.panel) I.n.dismissals++;
  /* the letter against the people */
  if (side && cs.law === side && cs.law !== right) { I.authority = cl(I.authority + 2); I.legit = cl(I.legit - 2); said.push("You did what the treaty says, although the facts spoke for the other side. The villages will keep to their treaties more, but fewer people think that you are fair."); }
  if (side && cs.human === side && cs.human !== "even") I.legit = cl(I.legit + 2);
  const tag = temper ? "mercy" : (K.tags || {})[base] || (arg === "nojuris" ? "law" : null);
  if (tag && !o.panel) I.lean[tag] = (I.lean[tag] || 0) + 1;
  /* a ruling that went the way the money went */
  if (cs.bribedBy && side === cs.bribedBy) I.boughtRulings = (I.boughtRulings || 0) + 1;
  /* a judge with a stake in it */
  if (!o.panel && side) {
    const cf = ironConflicts(c, cs);
    if (cf.length) {
      if (cf.some((x) => x.side === side)) { I.legit = cl(I.legit - 6); said.push("You had something to gain from this case, judged it all the same, and ruled for your own side. Everybody has noticed it."); }
      else { I.legit = cl(I.legit + 2); said.push("You had something to gain from this case, and ruled against your own side. More people think now that you are fair."); }
    }
  }
  /* your own village in the dock of the world */
  if (cs.home && !o.panel) {
    if (lid === c.village) { c.standing = cl(c.standing - rr(4, 9)); said.push("You ruled against your own village. People at home are angry with you, and the other villages trust you more."); ns.forEach((v) => { if (v !== c.village) I.trust[v] = cl(I.trust[v] + 3); }); }
    else if (wid === c.village && !correct) { ns.forEach((v) => { if (v !== c.village) I.trust[v] = cl(I.trust[v] - 4); }); said.push("You ruled for your own village, and you were wrong. The other villages trust you less now."); }
  }
  if (c.world && c.world.stability) {
    if (wid) c.world.stability[wid] = cl((c.world.stability[wid] || 50) + rr(2, 6));
    if (lid) c.world.stability[lid] = cl((c.world.stability[lid] || 50) - rr(2, 6));
  }
  const lowV = (t) => (t.startsWith(al) || t.startsWith(bl) ? t : t.charAt(0).toLowerCase() + t.slice(1)), mild = temper ? ", but the ruling is mild" : "";
  const rulingName = arg === "dismiss" ? "there was not enough for a ruling" : arg === "nojuris" ? "this court may not judge it" : lowV(R.n) + mild;
  P(L, (o.panel ? "The four envoys decided the case “" : "You decided the case “") + cs.title + "”: " + rulingName + "." + (o.panel ? "" : cs.fog ? " Nobody knows whether that was right." : correct ? "" : " It was the wrong ruling."), correct ? "g" : "n");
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
    P(L, "Both sides obeyed the ruling. " + vName2(x) + " and " + vName2(y) + " have stopped fighting, and samurai guard the border between them.", "e");
    newsItem(c, "The Iron Scales have ended a war. " + vName2(x) + " and " + vName2(y) + " have stopped fighting, and samurai from the Land of Iron guard the border between them.", "WAR", true);
    return true;
  };
  if (cs.kind === "host" && cs.beast != null && W.hosts && W.hosts[cs.beast]) {
    const bx = BEASTS.find((x) => x.id === cs.beast);
    const to = arg === "fa" || arg === "ta" ? cs.a.id : arg === "fb" || arg === "tb" ? cs.b.id : arg === "choose" ? (cs.right === "a" ? cs.a.id : cs.b.id) : null;
    if (to && W.hosts[cs.beast].village !== to) {
      W.hosts[cs.beast].village = to; big = true;
      newsItem(c, "The Iron Scales have decided that the jinchuriki of " + beastLabel(c, bx) + " has to go back to " + vName2(to) + ". " + (arg === "choose" ? "The jinchuriki had been asked, and wanted that." : "Nobody had asked the jinchuriki."), "THE BEASTS", true);
    } else if (to) newsItem(c, "The Iron Scales have decided that " + beastLabel(c, bx) + " stays with " + vName2(to) + ". " + (arg === "choose" ? "The jinchuriki had been asked, and wanted that." : ""), "THE BEASTS");
  }
  if (cs.kind === "ceasefire" && (arg === "cease" || arg === "fa" || arg === "ta") && cs.war) {
    const refuser = cs.b.id;
    const war = (W.wars || []).find((x) => x.years > 0 && ((x.a === cs.war.a && x.b === cs.war.b) || (x.a === cs.war.b && x.b === cs.war.a)));
    if (war && (I.trust[refuser] || 0) >= 40 - Math.round((I.authority - 50) / 4)) stopWar(cs.war.a, cs.war.b);
    else if (war) {
      I.defiance = { nation: refuser, year: c.year, what: "the ceasefire", no: cs.no };
      P(L, vName2(refuser) + " left the hall, and does not accept the ruling. The war goes on.", "b");
    }
  }
  if (cs.kind === "accident" && arg === "halt" && cs.a.id && cs.b.id) {
    if (!stopWar(cs.a.id, cs.b.id)) P(L, vName2(cs.a.id) + " and " + vName2(cs.b.id) + " had not begun to fight yet, and both of them have called their soldiers home. The samurai are still looking for whoever attacked the fort.", "g");
    I.after.push({ due: c.year + rr(1, 3), kind: "hand", no: cs.no, title: cs.title, a: cs.a.id, b: cs.b.id });
  }
  if (cs.kind === "akatsuki" && (arg === "outlaw" || arg === "fa" || arg === "ta")) {
    let n2 = 0; big = true;
    akaCrew(c).forEach((id) => { if (bookName(c, { name: NAMED[id].name, tier: "S", why: "outlawed by all five nations under the Iron Scales", by: "the Iron Scales", named: id, pw: lvlOf(c, id), warrant: "fugitive" })) n2++; });
    ns.forEach((v) => (I.trust[v] = cl(I.trust[v] + 3)));
    P(L, "The Akatsuki are outlaws in all five nations now. " + n2 + " name" + (n2 === 1 ? " is" : "s are") + " in every Bingo Book.", "e");
    newsItem(c, "The Iron Scales have made the Akatsuki outlaws. All of its members are wanted at S-rank in all five nations.", "BINGO BOOK", true);
  }
  if (cs.kind === "daimyo" && (arg === "fb" || arg === "tb") && c.daimyo && cs.b.id && c.daimyo[cs.b.id]) {
    const old = c.daimyo[cs.b.id].name; const land = (VILLAGES.find((v) => v.id === cs.b.id) || {}).land || "the land";
    c.daimyo[cs.b.id] = { name: randName(roll(50) ? "m" : "f"), since: c.year }; big = true;
    newsItem(c, "The Iron Scales have removed the Daimyo of " + land + " from office. " + c.daimyo[cs.b.id].name + " rules the country instead of " + old + " now.", "THE COURTS", true);
  }
  if (cs.kind === "samurai") {
    if (arg === "fa" || arg === "ta") { I.favor = cl(I.favor + 8); if (cs.b.id) I.trust[cs.b.id] = cl(I.trust[cs.b.id] - 6); }
    else if (arg === "fb" || arg === "tb" || arg === "recuse") { I.favor = cl(I.favor - (arg === "recuse" ? 3 : 8)); ns.forEach((v) => (I.trust[v] = cl(I.trust[v] + (arg === "recuse" ? 4 : 2)))); P(L, arg === "recuse" ? "You did not want to judge the Land of Iron, because you work for it. Mifune is disappointed, but understands it." : "You ruled against the Land of Iron in its own hall. Mifune bowed to you afterward, because it proved that the court is fair.", "e"); }
  }
  if (cs.kind === "beastright" && cs.beast != null && W.hosts && W.hosts[cs.beast]) {
    const bx = BEASTS.find((x) => x.id === cs.beast);
    if (arg === "fa" || arg === "ta") {
      big = true; setFree(c, cs.beast, { how: "friend", from: W.hosts[cs.beast].name, v: W.hosts[cs.beast].village });
      ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 10)));
      addTitle(c, "Freed " + (bx ? bx.name : "a tailed beast"));
      P(L, "You ordered the beast to be freed. " + (bx ? bx.name : "The beast") + " broke through a wall and hurt nobody, and the jinchuriki is alive.", "e");
      newsItem(c, "The Iron Scales have set a tailed beast free: " + (bx ? bx.name : "one of the nine") + ". All five nations have protested against it.", "THE BEASTS", true);
    } else if (arg === "recognize") {
      revealBeast(c, cs.beast); big = true;
      newsItem(c, "The Iron Scales have decided that " + (bx ? bx.name : "a tailed beast") + " is a person, and has to be asked before it is used. It stays sealed all the same. The villages do not know yet what that means for them.", "THE BEASTS", true);
    }
  }
  if (cs.kind === "contract" && c.summon) {
    const won = arg === "fa" || arg === "ta" ? "Toads of Mount Myoboku" : arg === "fb" || arg === "tb" ? "Snakes of Ryuchi Cave" : null;
    if (won && c.summon === won) { c.stats.cha = cl(c.stats.cha + 4); P(L, "The " + won.split(" ")[1] + " have heard about your ruling, and come faster than before when you call them.", "g"); }
    else if (won) P(L, "Your own summons have heard about your ruling, and are angry with you.", "n");
  }
  if (cs.kind === "hero" && cs.person) {
    if (arg === "fb" || arg === "tb") bookName(c, { name: cs.person, rank: "S-rank missing-nin", tier: "S", why: "the murder of two Jonin, upheld by the Iron Scales", by: "the Iron Scales", from: cs.b.id, pw: rr(80, 90), age: rr(30, 48), warrant: "capture" });
    newsItem(c, arg === "fa" || arg === "ta" ? "The Iron Scales have taken " + cs.person + " out of the Bingo Book, who held a broken dam above a town of " + al + " for six hours. The families of the two Jonin in " + bl + " are angry about it." : arg === "suspend" ? "The Iron Scales have decided that nobody may hunt " + cs.person + " for ten years." : cs.person + " stays in the Bingo Book. The Iron Scales have decided that saving a town does not change that.", "BINGO BOOK");
  }
  if (cs.kind === "daimyowar" && (arg === "fa" || arg === "ta") && cs.b.id && W.wars && roll(50)) {
    const tgt = pick(ns.filter((v) => v !== cs.b.id));
    if (tgt && !W.wars.some((w) => w.years > 0 && [w.a, w.b].includes(cs.b.id) && [w.a, w.b].includes(tgt))) {
      W.wars.push({ a: cs.b.id, b: tgt, years: rr(1, 3), great: false, no: 0 }); I.n.warsBegun++; big = true;
      newsItem(c, vName2(cs.b.id) + " has attacked " + vName2(tgt) + ", because its daimyo ordered it. The Iron Scales had decided that it has to obey.", "WAR", true);
    }
  }
  if (["nokage", "lab", "clone", "beastchild", "wolf", "refugee", "timeslip", "swords", "lostvillage", "bloodline"].includes(cs.kind) && merits) big = big || roll(40);
  /* ---- the Book of Precedent ---- */
  const pole = merits ? (K.poles || {})[base] || null : null;
  let newPrec = !!pole;
  if (cs.fromPrec != null && pole) {
    const op = I.precedents.find((x) => x.id === cs.fromPrec);
    if (op && !op.overturned) {
      if (op.pole === pole) { op.cites = (op.cites || 0) + 1; newPrec = false; P(L, "The case was heard again, with the same result. " + op.name + " is stronger now than before.", "n"); }
      else { op.overturned = c.year; op.overturnedBy = cs.no; I.n.overturned++; ironReversal(c, L); P(L, "The case was heard again, and you decided the opposite. " + op.name + " is no longer valid.", "n"); }
    }
  }
  const p0 = cs.prec != null ? I.precedents.find((x) => x.id === cs.prec) : null;
  if (p0 && pole && !p0.overturned) {
    if (p0.pole === pole) {
      p0.cites = (p0.cites || 0) + 1; newPrec = false;
      if (!o.panel) { I.legit = cl(I.legit + 2); I.authority = cl(I.authority + 2); }
      P(L, "The ruling is the same as in " + p0.name + ", and the five nations respect the court for that.", "n");
    } else {
      const st = o.panel ? "panel" : o.stance || "ignore";
      if (st === "panel") {
        p0.distinguished = (p0.distinguished || 0) + 1;
        P(L, "The four envoys decided differently from " + p0.name + ", and explained why.", "n");
      } else if (st === "distinguish") {
        if (cs.distinct) { I.legit = cl(I.legit + 1); p0.distinguished = (p0.distinguished || 0) + 1; P(L, "You explained why this case is different from " + p0.name + ", and you were right. Both of the rulings are valid.", "n"); }
        else { I.legit = cl(I.legit - 4); I.authority = cl(I.authority - 1); P(L, "You said that this case is different from " + p0.name + ", but it is the same one, and everybody in the hall has noticed it.", "b"); }
      } else if (st === "overturn") {
        p0.overturned = c.year; p0.overturnedBy = cs.no; I.n.overturned++;
        ironReversal(c, L);
        I.authority = cl(I.authority - 3);
        I.legit = cl(I.legit + (p0.right ? -3 : 4));
        P(L, "You overturned " + p0.name + ". " + (p0.right ? "It had been a good ruling, and it is not valid anymore." : "It had been wrong since " + p0.year + ", and it is not valid anymore."), p0.right ? "b" : "g");
        newsItem(c, "The Iron Scales have overturned " + p0.name + " from " + p0.year + ".", "THE COURTS", true);
      } else {
        I.legit = cl(I.legit - 5); I.authority = cl(I.authority - 3);
        P(L, "You ruled against " + p0.name + " and did not say why. There are two rulings now that contradict each other, and both envoys have noticed it.", "b");
        newsItem(c, "The Arbiter has ruled against " + p0.name + " without saying why. There are two rulings now that contradict each other.", "THE COURTS");
      }
    }
  }
  if (newPrec) {
    const first = !I.precedents.some((x) => x.doctrine === K.doctrine);
    const pr = { id: ++I.precNo, no: cs.no, year: c.year, kind: K.id, doctrine: K.doctrine, pole, name: ironPrecName(I, K, cs, al, bl, c.year),
      holding: (K.hold || {})[base] || "", ruling: arg, right: correct, landmark: first || big, overturned: null, cites: 0, distinguished: 0,
      by: o.panel ? "a panel of the four" : c.name, title: cs.title, parties: [cs.a, cs.b].map((p) => p && p.id).filter(Boolean) };
    I.precedents.push(pr); cs.made = pr.id;
    if (pr.landmark) newsItem(c, "The Iron Scales have decided the case “" + cs.title + "”: " + rulingName + ". Other courts will follow this ruling.", "THE COURTS", true);
    else if (roll(55)) newsItem(c, "The Iron Scales have decided the case “" + cs.title + "”: " + rulingName + ".", "THE COURTS");
  }
  /* ---- will they obey ---- */
  if (lid && !I.defiance && !o.panel) {
    const hardLoser = cs.pol.hard && cs[cs.pol.angry] && cs[cs.pol.angry].id === lid;
    if ((I.trust[lid] || 0) < 40 || hardLoser) {
      const ch = cl(Math.round(58 - (I.authority - 50) * 0.8 - (I.legit - 50) * 0.3 + (hardLoser ? 24 : 0) + (cs.juris === "none" ? 15 : 0) - (temper ? 15 : 0)), 5, 90);
      if (roll(ch)) {
        I.defiance = { nation: lid, year: c.year, what: "the ruling in the case “" + cs.title + "”", no: cs.no };
        P(L, vName2(lid) + " says that it does not accept the ruling. The Iron Scales have no army, and you have to decide what to do about it.", "b");
      }
    }
  }
  /* ---- and will they stay ---- */
  ns.forEach((v) => {
    if (!(I.walked || []).includes(v) && (I.trust[v] || 0) < 18) {
      I.walked = (I.walked || []).concat([v]); I.n.withdrawals++; I.authority = cl(I.authority - 3);
      P(L, "The envoy of " + vName2(v) + " stood up in the middle of the next hearing and left. " + vName2(v) + " does not take part in the Iron Scales anymore.", "b");
      newsItem(c, vName2(v) + " does not take part in the Iron Scales anymore. Its envoy left in the middle of a hearing.", "THE COURTS", true);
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
    P(L, vName2(cs.a.id) + " and " + vName2(cs.b.id) + " would both sign a treaty now, if you write one.", "n");
  }
  I.ledger = (I.ledger || []).concat([{ y: c.year, txt: cs.title + ": " + rulingName + "." + (o.panel ? " (The four other villages decided it.)" : "") }]).slice(-30);
  if (I.heard === 10) addTitle(c, "Ten rulings at Tetsu");
  if (I.heard >= 20 && (I.right || 0) / I.heard >= 0.7) addTitle(c, "The Iron Hand");
}


/* ---- scandals ---- */
export const IRON_SCANDALS = {
  missing: { n: "The Missing Evidence", t: (x) => "The sealed exhibits from " + x.title + " are gone from the archive under Tetsu. The cabinet was still sealed, but empty.",
    opts: [["search", "Close the archive and search every clerk", "It takes a week, and Mifune will not like it. You may find out who it was."], ["announce", "Tell the five villages about it", "It is honest. Everybody will know then that the archive can be robbed."], ["rebuild", "Quietly rebuild the file from your own notes", "Nobody will find out, unless somebody talks."]] },
  witness: { n: "The False Witness", t: (x) => "A witness in " + x.title + " was drunk and told a samurai that every word in court had been a lie, and paid for.",
    opts: [["reopen", "Open the case again and change the ruling", "People will see that you had been wrong, and that you are fair."], ["indict", "Put the witness in the Bingo Book", "The ruling stays as it is."], ["stand", "Keep it secret, and pay the witness for it", "The ruling stays as it is. Fewer people will think that you are fair."]] },
  samurai: { n: "The Bribed Samurai", t: (x) => "One of the samurai who carry out your investigations has been in the pay of " + vName2(x.v) + " for two years.",
    opts: [["mifune", "Hand him to Mifune", "Mifune will be grateful."], ["turn", "Keep him, and tell him what you want {v} to believe", "It can be useful, but it is not fair, and it can come out."], ["expose", "Tell everybody about it", "People will see that you are fair, and also that your investigators can be bought."]] },
  seal: { n: "The Stolen Seal", t: (x) => "Somebody in " + vName2(x.v) + " has a copy of your seal, and has decided three quarrels there in your name.",
    opts: [["hunt", "Look for whoever it was", "They are put into the Bingo Book."], ["repudiate", "Say in public that these rulings are false", "Everybody will know that your seal can be copied."], ["honor", "Say that the rulings were yours", "They were good rulings. If it comes out, nobody will trust you."]] },
  forged: { n: "The Forged Treaty", t: () => "A treaty in the archive, which the court has used in more than one case, is a forgery. It was made sixty years ago, and nobody had noticed it.",
    opts: [["void", "Cancel every ruling that was based on it", "It is fair, but people will see that the court can be wrong."], ["quiet", "Look at them again, one after the other", "It takes years, and not everybody will believe you."], ["binding", "Say that it counts anyway, after sixty years", "The rulings stay as they are. Some people will say that you made that up."]] },
  dead: { n: "The Dead Witness", t: (x) => "A witness in " + x.title + " was found dead on the road to Tetsu, two miles from the hall.",
    opts: [["investigate", "Wait, and send samurai to find out who did it", "Mifune will not like it. They may find nothing."], ["proceed", "Go on without the witness", "Whoever did it gets away with it."], ["accuse", "Accuse {v} in front of everybody", "You do not know it for certain. If you are wrong, {v} will not forgive you."]] },
  leak: { n: "The Leaked Verdict", t: (x) => "Your ruling in " + x.title + " was in the papers of three countries the day before you read it out. Somebody in the hall is selling what you write.",
    opts: [["find", "Dismiss somebody from your own staff for it", "You are not certain that it is the right person."], ["change", "Change the ruling, so that the papers were wrong", "People will notice why you did it."], ["read", "Read it out as it is", "Everybody knows it already."]] },
  letter: { n: "The Anonymous Letter", t: (x) => "A letter without a name has come about " + x.title + ". In it is a document that would decide the case. You do not know who sent it, or whether it is real.",
    opts: [["enter", "Use it as evidence", "It may be a forgery."], ["burn", "Burn it", "You only use what you can be sure of."], ["verify", "Give it to the Evidence Keeper", "You need an Evidence Keeper, who can tell whether it is real."]] },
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
  P(L, "A scandal: " + IRON_SCANDALS[id].n.charAt(0).toLowerCase() + IRON_SCANDALS[id].n.slice(1) + ". " + IRON_SCANDALS[id].t(I.scandal), "b");
  newsItem(c, "There is a scandal at the Iron Scales: " + IRON_SCANDALS[id].n.toLowerCase().replace(/^the /, "the ") + ".", "THE COURTS");
}

export function ironScandal(c, L, opt, lapsed) {
  const I = ironFix(c.iron); const S = I.scandal; if (!S) return;
  const v = S.v; const ek = staffOf(c, "evidence");
  const cs = S.no != null ? (I.docket || []).find((x) => x.no === S.no && !x.done) : null;
  const pr = S.prec != null ? I.precedents.find((x) => x.id === S.prec) : null;
  const tr = (n, d) => { if (n && I.trust[n] != null) I.trust[n] = cl(I.trust[n] + d); };
  const say = (t, k) => P(L, (lapsed ? "You did not answer in time. " : "") + t, k || "n");
  const key = S.id + "." + opt;
  switch (key) {
    case "missing.search": I.favor = cl(I.favor - 4); I.authority = cl(I.authority + 2); if (roll(50)) { tr(v, -6); say("It was one of the clerks, and " + vName2(v) + " had paid for it. The exhibits were found in a trunk.", "g"); } else say("All of the clerks were searched, and nothing was found. The archive has better locks now."); break;
    case "missing.announce": I.legit = cl(I.legit + 3); I.authority = cl(I.authority - 4); say("You told the five villages about it. They thanked you for being honest, and took their own papers out of the archive."); break;
    case "missing.rebuild": I.after.push({ due: c.year + rr(1, 4), kind: "rebuilt", title: S.title }); say("You wrote the file again from your own notes, and nobody knows that it is not the real one."); break;
    case "witness.reopen": I.legit = cl(I.legit + 4); ironReversal(c, L); if (pr && !pr.overturned) { pr.overturned = c.year; I.n.overturned++; } say("You opened the case again and changed the ruling. More people think now that you are fair." + (pr ? " The ruling “" + pr.name + "” does not count anymore." : ""), "g"); break;
    case "witness.indict": bookName(c, { name: freshName(c, null), rank: "Witness", tier: "B", why: "perjury before the Iron Scales", by: "the Iron Scales", pw: rr(40, 60), warrant: "capture" }); I.authority = cl(I.authority + 2); I.legit = cl(I.legit - 1); I.n.indicted++; say("The witness is in the Bingo Book now, for lying in court. The ruling has not changed."); break;
    case "witness.stand": I.legit = cl(I.legit - 6); say("The ruling is still valid, although it is based on a lie.", "b"); break;
    case "samurai.mifune": I.favor = cl(I.favor + 2); I.legit = cl(I.legit + 1); { const inv = staffOf(c, "investigator"); if (inv && inv.secret && inv.secret.k === "pay" && inv.secret.v === v) { I.staff.investigator = null; } } say("Mifune took him away, and you did not see him again."); break;
    case "samurai.turn": I.authority = cl(I.authority + 2); I.legit = cl(I.legit - 3); I.after.push({ due: c.year + rr(2, 5), kind: "turned", v, title: "the turned samurai" }); tr(v, -2); say("You kept him, and tell him what " + vName2(v) + " is supposed to believe. " + vName2(v) + " has made some strange decisions since then."); break;
    case "samurai.expose": I.legit = cl(I.legit + 4); I.authority = cl(I.authority - 2); tr(v, -10); say("You told everybody who he was, and that " + vName2(v) + " had paid him. " + vName2(v) + " trusts you much less now, and everybody else thinks that you are fair.", "g"); break;
    case "seal.hunt": bookName(c, { name: freshName(c, null), rank: "Impersonator of the Arbiter", tier: "A", why: "forging the seal of the Iron Scales", by: "the Iron Scales", from: v, pw: rr(55, 75), warrant: "capture" }); I.authority = cl(I.authority + 3); I.n.indicted++; say("Whoever used your name is in every Bingo Book now."); break;
    case "seal.repudiate": I.authority = cl(I.authority - 3); I.legit = cl(I.legit + 2); say("You said in public that the three rulings were false. Everybody knows now that your seal can be copied."); break;
    case "seal.honor": I.authority = cl(I.authority + 2); I.legit = cl(I.legit - 6); I.after.push({ due: c.year + rr(2, 5), kind: "honored", title: "the false rulings" }); say("You said that the three rulings were yours. Nobody has asked about it so far."); break;
    case "forged.void": I.legit = cl(I.legit + 6); I.authority = cl(I.authority - 6); ironReversal(c, L); ironReversal(c, L); say("You canceled every ruling that was based on it. People trust the court to be fair now, but fewer of them obey it.", "g"); break;
    case "forged.quiet": I.legit = cl(I.legit + 1); I.authority = cl(I.authority - 1); I.favor = cl(I.favor - 2); say("You have begun to look at all of them again. It will take years."); break;
    case "forged.binding": I.authority = cl(I.authority + 3); I.legit = cl(I.legit - 4); say("You said that the treaty counts, because both sides have kept it for sixty years. The rulings stay as they are, and some people do not think that it is fair."); break;
    case "dead.investigate": I.favor = cl(I.favor - 3); if (roll(55)) { tr(v, -12); I.authority = cl(I.authority + 3); say("The samurai found out who did it. It was somebody from " + vName2(v) + ", and you said so in public.", "g"); } else say("The samurai did not find out who did it."); break;
    case "dead.proceed": I.legit = cl(I.legit - 3); say("The case went on without the witness, and nobody has been punished for the murder."); break;
    case "dead.accuse": if (roll(55)) { tr(v, -14); I.authority = cl(I.authority + 4); I.legit = cl(I.legit + 2); say("You accused " + vName2(v) + " in front of everybody, and you were right: the envoy admitted it.", "g"); } else { tr(v, -18); I.legit = cl(I.legit - 6); say("You accused " + vName2(v) + ", and it was not them. They trust you much less now.", "b"); } break;
    case "leak.find": { const st = Object.entries(I.staff || {}).filter(([, s]) => s).sort((a, b) => a[1].loyalty - b[1].loyalty)[0]; if (st) { I.staff[st[0]] = null; say("It was your " + ironPostName(st[0]) + ", " + st[1].name + ", and had to leave the same day."); } else say("It was one of the samurai at the door. Mifune has dismissed him."); I.legit = cl(I.legit + 1); } break;
    case "leak.change": I.legit = cl(I.legit - 5); I.authority = cl(I.authority - 2); say("You changed the ruling, so that the papers were wrong. Everybody noticed why, and fewer people think now that you are fair.", "b"); break;
    case "leak.read": I.authority = cl(I.authority - 1); say("You read out the ruling, although everybody had read it in the papers."); break;
    case "letter.enter": if (cs) { const fake = roll(50); const dir = fake ? (cs.right === "a" ? 1 : -1) : (cs.right === "a" ? -1 : cs.right === "b" ? 1 : pick([-1, 1])); cs.beam = Math.max(-100, Math.min(100, cs.beam + dir * 25)); cs.notes.push({ t: "AN ANONYMOUS LETTER", d: dir * 25, txt: "Nobody has signed it. Whoever sent it knows this case very well." }); } I.legit = cl(I.legit - 1); say("You used it as evidence. Nobody says who sent it."); break;
    case "letter.burn": I.legit = cl(I.legit + 1); say("You burned it without reading it. You will never know whether it was true."); break;
    case "letter.verify": if (ek && cs) { const d = cs.right === "a" ? -20 : cs.right === "b" ? 20 : 0; cs.beam = Math.max(-100, Math.min(100, cs.beam + d)); cs.notes.push({ t: "THE EVIDENCE KEEPER, " + ek.name.toUpperCase(), d, txt: roll(50) ? "The letter is real. The paper comes from a mill that sells only to one office." : "The letter is a very good forgery. Whoever sent it wanted you to decide the wrong way." }); say("Your Evidence Keeper examined it, and told you whether it was real."); } else { I.legit = cl(I.legit + 1); say("You have no Evidence Keeper, so you burned the letter."); } break;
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
    if (s && e.kind === "poach") { I.staff[e.post] = null; P(L, "You did not answer in time, and your " + ironPostName(e.post) + ", " + s.name + ", works for " + vName2(e.v) + " now.", "n"); }
    I.staffEvent = null;
  }
  const still = Object.keys(I.staff).filter((k) => I.staff[k]);
  if (!I.staffEvent && still.length && roll(14)) {
    const post = pick(still); const s = I.staff[post];
    if (!s) return;
    if (s.secret && !s.secret.known && roll(50)) {
      s.secret.known = true;
      I.staffEvent = { post, kind: "secret", year: c.year };
      P(L, "You have found out that your " + ironPostName(post) + ", " + s.name + ", is " + staffSecret(s) + ".", "b");
    } else {
      const v = pick(ironNations(c).filter((x) => x !== s.from));
      if (v) { I.staffEvent = { post, kind: "poach", v, year: c.year }; P(L, vName2(v) + " has offered a post to your " + ironPostName(post) + ", " + s.name + ".", "n"); }
    }
  }
}

export function ironStaffEvent(c, L, choice) {
  const I = c.iron; const e = I.staffEvent; if (!e) return;
  const s = I.staff[e.post]; if (!s) { I.staffEvent = null; return; }
  if (e.kind === "poach") {
    if (choice === "match") { c.ryo = Math.max(0, c.ryo - 80000); s.loyalty = cl(s.loyalty + 15); P(L, "You offered " + s.name + " the same money out of your own pay, and " + firstName(s.name) + " has stayed.", "n"); }
    else if (choice === "oath") {
      if (s.loyalty >= 60 || roll(s.loyalty)) { s.loyalty = cl(s.loyalty + 5); P(L, "You reminded " + s.name + " of the oath, and " + firstName(s.name) + " has stayed.", "g"); }
      else { I.staff[e.post] = null; I.legit = cl(I.legit - 2); P(L, "You reminded " + s.name + " of the oath, but it did not help. " + firstName(s.name) + " works for " + vName2(e.v) + " now.", "b"); }
    } else { I.staff[e.post] = null; P(L, "You let " + s.name + " go to " + vName2(e.v) + ", together with everything that " + firstName(s.name) + " knows about your cases.", "n"); }
  } else if (e.kind === "secret") {
    if (choice === "dismiss") { I.staff[e.post] = null; I.legit = cl(I.legit + 1); P(L, "You dismissed " + s.name + " and told nobody why. The post is free.", "n"); }
    else if (choice === "mifune") { I.staff[e.post] = null; I.favor = cl(I.favor + 3); I.legit = cl(I.legit + 1); P(L, "You handed " + s.name + " over to Mifune, and the Land of Iron is grateful to you. The post is free.", "n"); }
    else { s.loyalty = cl(s.loyalty + 10); P(L, "You told " + s.name + " that you know about it, and nothing else happened. " + firstName(s.name) + " has been very loyal to you since then.", "n"); }
  }
  I.staffEvent = null;
}


/* ---- treaties drawn at Tetsu ---- */
export const TREATY_PROVS = [
  { id: "nomil", n: "No military presence", d: "Neither side keeps soldiers there.", ea: -4, eb: 6, peace: 3 },
  { id: "civil", n: "Civilian passage", d: "Farmers, traders and families may cross the border.", ea: 3, eb: 3, peace: 2 },
  { id: "patrol", n: "Shared patrols", d: "Squads from both villages guard the border together.", ea: 2, eb: -2, peace: 2 },
  { id: "resource", n: "Water, timber and ore for one side", d: "Whoever brought the case keeps them.", ea: 10, eb: -10, peace: 0 },
  { id: "crossing", n: "Emergency crossing rights", d: "Either side may cross to fight a fire, a flood or a beast.", ea: 2, eb: 2, peace: 1 },
  { id: "extra", n: "Handing over fugitives", d: "Fugitives are handed back within a season.", ea: 4, eb: -3, peace: 1 },
  { id: "pow", n: "Prisoner exchange", d: "Every prisoner from the last fighting goes home within a year.", ea: 3, eb: 3, peace: 2 },
  { id: "comp", n: "Compensation", d: "The other side pays whoever brought the case for what was lost.", ea: 10, eb: -12, peace: 1 },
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
    I.favor = cl(I.favor + 3); I.authority = cl(I.authority + 2);
    addTitle(c, "Drafted " + name); ask("press", c, T0.a, T0.b, -(8 + peace * 3), name, { keep: 1 }); /* fewer reasons for a war, not only one paper more */
    P(L, vName2(T0.a) + " and " + vName2(T0.b) + " have signed " + name + ".", "e");
    newsItem(c, vName2(T0.a) + " and " + vName2(T0.b) + " have signed " + name + ": " + PV.map((x) => x.n.toLowerCase()).join(", ") + ".", "THE COURTS", true);
  } else {
    const who = sa < 52 && sb < 52 ? "Both of them" : vName2(sa < 52 ? T0.a : T0.b);
    I.trust[T0.a] = cl(I.trust[T0.a] - 2); I.trust[T0.b] = cl(I.trust[T0.b] - 2);
    P(L, who + " did not sign the treaty. " + (sa < 52 && sb < 52 ? "Neither of the two sides liked it." : "The other side would have gotten too much."), "b");
  }
}

/* a treaty standing between two nations about to go to war */
export function treatyHolds(c, L, a, b) {
  const I = c.iron; if (!I || !I.treaties) return false;
  const tr = I.treaties.find((t) => !t.broken && ((t.a === a && t.b === b) || (t.a === b && t.b === a)));
  if (!tr) return false;
  if (roll(cl(45 + (tr.peace || 0) * 5 + Math.round((I.authority - 50) / 5), 40, 90))) {
    newsItem(c, vName2(a) + " and " + vName2(b) + " nearly went to war this year, and " + tr.name + " prevented it.", "WAR");
    return true;
  }
  tr.broken = c.year;
  newsItem(c, vName2(a) + " and " + vName2(b) + " are at war. " + tr.name + " is not valid anymore.", "WAR", true);
  return false;
}


/* ---- amnesty ---- */
export const AMNESTY_REASONS = ["cooperation", "testimony", "saving civilians", "surrender", "a political settlement", "medical necessity", "information about the Akatsuki"];


/* ---- the record ---- */
export const LEAN_LINES = {
  rights: (n) => n + " is remembered for protecting single people, even against their own villages.",
  sovereignty: (n) => n + " is remembered for letting the villages decide about their own affairs.",
  order: (n) => n + " is remembered for strict rulings. Whoever broke the rules was punished.",
  mercy: (n) => n + " is remembered for mild rulings. Some people still think that they were too mild.",
  law: (n) => n + " is remembered for doing exactly what the treaties said.",
  peace: (n) => n + " is remembered for preventing wars. That was more important than anything else in these rulings.",
};

export function ironRecord(c) {
  const I = ironFix(c.iron || ironInit(c)); const n = I.n;
  const land = (I.precedents || []).filter((p) => p.landmark && p.by === c.name);
  const rows = [
    ["Cases", (I.heard || 0) + (n.recused || 0)], ["Rulings", Math.max(0, (I.heard || 0) - (n.dismissals || 0))],
    ["Cases not accepted", n.dismissals || 0], ["Cases given away", n.recused || 0], ["Petitions answered", n.petitions || 0],
    ["Rulings changed", (I.reversals || []).length], ["Laws for all villages", (I.accords || []).length], ["Treaties drawn up", (I.treaties || []).filter((t) => !t.by || t.by === c.name).length],
    ["Wars ended", I.wars || 0], ["Wars begun by a ruling", n.warsBegun || 0], ["People accused", n.indicted || 0],
    ["Akatsuki sent to the Vault", n.akatsuki || 0], ["Villages that left", n.withdrawals || 0],
    ["Rulings others follow", (I.precedents || []).filter((p) => p.by === c.name || p.by === "a panel of the four").length], ["Famous rulings", land.length], ["People let go", n.amnesties || 0],
  ];
  const nm = c.name; const lines = [];
  const lean = Object.entries(I.lean || {}).sort((a, b) => b[1] - a[1]);
  const top = lean.length && lean[0][1] >= 2 ? lean[0][0] : null;
  lines.push(top && LEAN_LINES[top] ? LEAN_LINES[top](nm) : nm + " did not follow one principle, and decided every case by itself.");
  const A = I.authority, G = I.legit;
  if (A >= 65 && G < 40) lines.push("The five villages obeyed " + nm + " because they were afraid of the court.");
  else if (G >= 65 && A < 40) lines.push("Everybody agreed " + nm + "'s rulings were fair, although not everybody obeyed them.");
  else if (A >= 65 && G >= 65) lines.push("The five villages obeyed " + nm + ", and thought that the rulings were fair. No Arbiter had managed both before.");
  const contested = land.find((p) => p.overturned || !p.right);
  if (contested) lines.push("Historians still argue about one ruling: " + contested.name + ".");
  else if (land.length) lines.push("The most important ruling is still taught in the academies: " + land[0].name + ".");
  if ((I.wars || 0) > 0) lines.push((I.wars === 1 ? "A war" : I.wars + " wars") + " ended because the court ordered it.");
  if (n.warsBegun) lines.push(n.warsBegun === 1 ? "One war began because of a ruling." : n.warsBegun + " wars began because of rulings.");
  if (I.exposed) lines.push("It came out that " + nm + " had taken money for a ruling.");
  const bad = (I.amnesties || []).find((x) => x.fate === "bad");
  if (bad) lines.push(nm + " also let " + bad.name + " go, who killed two people afterward.");
  if (n.withdrawals) lines.push((n.withdrawals === 1 ? "One village" : n.withdrawals + " villages") + " left the court in those years.");
  return { rows, lines, landmarks: land.map((p) => p.name) };
}


/* ---- the delayed consequences of rulings already made ---- */
export const FUSE_HANDS = ["a cell of Root", "the Akatsuki, who wanted a war between the two villages", "the ANBU of a third village", "a trader who sells weapons to both armies", "a missing-nin who hates both villages"];

export function ironAfterTick(c, L) {
  const I = c.iron; const W = c.world || {};
  const due = I.after.filter((x) => c.year >= x.due);
  I.after = I.after.filter((x) => c.year < x.due);
  due.forEach((x) => {
    if (x.kind === "truth") {
      I.legit = cl(I.legit + (x.correct ? 4 : -4));
      P(L, "It has come out what really happened in " + x.title + ". " + (x.correct ? "Your ruling was right, and now everybody knows it." : "Your ruling was wrong, although nobody could have known it at that time."), x.correct ? "g" : "b");
      newsItem(c, "New evidence in the case “" + x.title + "” shows that the ruling of the Iron Scales was " + (x.correct ? "right" : "wrong") + ".", "THE COURTS");
    } else if (x.kind === "war" && x.a && x.b && villageExists(c, x.a) && villageExists(c, x.b) && W.wars && !W.wars.some((w) => w.years > 0 && [w.a, w.b].includes(x.a) && [w.a, w.b].includes(x.b))) {
      if (treatyHolds(c, L, x.a, x.b)) return;
      W.wars.push({ a: x.a, b: x.b, years: rr(1, 3), great: false, no: 0 }); I.n.warsBegun++;
      P(L, vName2(x.a) + " and " + vName2(x.b) + " are at war because of your ruling in " + x.title + ". " + (x.correct ? "It was the right ruling all the same." : "It was the wrong ruling."), "b");
      newsItem(c, vName2(x.a) + " and " + vName2(x.b) + " are at war because of the ruling of the Iron Scales in the case “" + x.title + "”.", "WAR", true);
    } else if (x.kind === "loophole" && x.w && x.l) {
      I.trust[x.l] = cl((I.trust[x.l] || 50) - 6); I.authority = cl(I.authority - 3);
      P(L, vName2(x.w) + " uses a sentence in your ruling in " + x.title + " for something that you had not intended. It is legal, and you cannot do anything about it.", "b");
    } else if (x.kind === "fraud") {
      I.legit = cl(I.legit - 6);
      P(L, "It has turned out that a piece of evidence in " + x.title + " was forged, and your ruling was based on it.", "b");
      newsItem(c, "Newspapers say that a piece of evidence in the case “" + x.title + "” was forged. The Iron Scales had based their ruling on it.", "THE COURTS", true);
      if (x.slim) { const pt = ironMakePetition(c, x.slim, x.by); pt.genuine = true; pt.ground = "evidence"; pt.year = c.year; I.petitions.push(pt); }
    } else if (x.kind === "hand") {
      const who = pick(FUSE_HANDS);
      I.authority = cl(I.authority + 3);
      P(L, "The samurai have found out who attacked the fort: " + who + ". You have said it in public.", "e");
      newsItem(c, "The Iron Scales have found out who caused the fight between " + vName2(x.a) + " and " + vName2(x.b) + ": " + who + ".", "THE COURTS", true);
    } else if (["rebuilt", "honored", "turned"].includes(x.kind) && roll(40)) {
      I.legit = cl(I.legit - 8);
      P(L, x.kind === "rebuilt" ? "Somebody has noticed that the file is in your own handwriting." : x.kind === "honored" ? "It has come out that you had let people believe that somebody else's forged rulings were yours. The five nations want to know what else is not true." : "It has come out that you had a samurai who worked for you as a spy.", "b");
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
      P(L, judged ? "A samurai in plain gray sat at the back of your hall today, and left an iron token for you with one word on it: Tetsu. The Land of Iron wants you as its judge." : "A samurai stopped you on the road and gave you an iron token with one word on it: Tetsu. The Land of Iron wants you as its judge.", "e");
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
      P(L, vName2(v) + " takes part in the Iron Scales again, and has sent an envoy.", "g");
    }
  });
  if (I.favor < 50) I.favor = cl(I.favor + 2);
  if (I.authority < 20) { I.favor = cl(I.favor - 4); P(L, "Mifune has told you that the Land of Iron will close the court if nobody obeys it.", "b"); }
  I.authority = cl(I.authority + (I.authority < 50 ? 1 : I.authority > 70 ? -1 : 0));
  I.legit = cl(I.legit + (I.legit > 70 ? -2 : I.legit < 35 ? 1 : 0));
  /* an unanswered defiance costs the court its teeth */
  /* a full year to answer it: the tick after the ruling is not the year after it */
  if (I.defiance && c.year - I.defiance.year >= 2) {
    ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 4)));
    I.favor = cl(I.favor - 8); I.authority = cl(I.authority - 8);
    P(L, vName2(I.defiance.nation) + " has not obeyed your ruling for a year, and nothing has happened to it. The other villages will obey you less, too.", "b");
    newsItem(c, vName2(I.defiance.nation) + " has not obeyed the Iron Scales for a year, and nothing has happened to it.", "THE COURTS", true);
    I.defiance = null;
  }
  /* an envelope you kept can surface */
  if (I.bribes > I.exposed && roll(9)) {
    I.exposed += 1;
    ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 14)));
    I.favor = cl(I.favor - 22); I.legit = cl(I.legit - 20);
    P(L, "It has come out that you took money for a ruling. Every nation knows how much it was.", "b");
    newsItem(c, "The Arbiter of the Iron Scales has taken money for a ruling. A receipt proves it.", "THE COURTS", true);
  }
  /* evidence you used without showing anybody */
  (I.privateUses || []).forEach((u) => {
    if (u.exposed || c.year - u.y > 6 || !roll(12)) return;
    u.exposed = c.year; I.legit = cl(I.legit - 10);
    ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 3)));
    P(L, "It has come out that your ruling in " + u.title + " was based on secret evidence." + (u.planted ? " The evidence was forged as well, and you had not noticed it." : ""), "b");
    newsItem(c, "The Arbiter of the Iron Scales has decided the case “" + u.title + "” with secret evidence that neither side had seen.", "THE COURTS", true);
  });
  /* what an amnesty turned into */
  (I.amnesties || []).forEach((x) => {
    if (x.fate || c.year - x.year < 1 || !roll(14)) return;
    if ((x.tier === "S" || x.tier === "A") && roll(50)) {
      x.fate = "bad"; I.legit = cl(I.legit - 8);
      P(L, x.name + ", whom you had pardoned in " + x.year + ", has disappeared, and two people were found dead on the same road.", "b");
      newsItem(c, "The Arbiter of the Iron Scales let " + x.name + " go in " + x.year + ", for " + x.reason + ". Now " + x.name + " has disappeared, and two people have been killed.", "BINGO BOOK", true);
    } else {
      x.fate = "good"; I.legit = cl(I.legit + 3);
      P(L, x.name + ", whom you had pardoned in " + x.year + ", has saved a family from a flood in the Land of Rivers.", "g");
    }
  });
  ironAfterTick(c, L);
  if (I.favor <= 0) { ironEnd(c, L, "favor"); return; }
  const walked = (I.walked || []).filter((v) => ns.includes(v));
  if (walked.length >= 3) { ironEnd(c, L, "collapse"); return; }
  /* petitions nobody answered lapse, and people remember */
  (I.petitions || []).forEach((p) => { if (!p.done && c.year - p.year >= 3) { p.done = "lapsed"; I.legit = cl(I.legit - 1); } });
  if (I.scandal && c.year - I.scandal.year >= 1) ironScandal(c, L, IRON_SCANDALS[I.scandal.id].opts[2][0], true);
  ironScandalRoll(c, L);
  ironStaffTick(c, L);
  ironCandidates(c);
  if (I.treatyOffer && c.year - I.treatyOffer.year > 2) { P(L, vName2(I.treatyOffer.a) + " and " + vName2(I.treatyOffer.b) + " have waited for a treaty for too long, and do not want one from you anymore.", "n"); I.treatyOffer = null; }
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
  if (I.docket.length) P(L, "There " + (I.docket.length === 1 ? "is one case" : "are " + I.docket.length + " cases") + " waiting for you in the hall under Tetsu.", "n");
}


export function ironEnd(c, L, why) {
  const I = c.iron; if (!I || !I.seated) return;
  I.seated = false; I.docket = []; I.defiance = null; I.ended = c.year; I.endedWhy = why;
  I.scandal = null; I.staffEvent = null; I.treatyOffer = null;
  const rec = ironRecord(c);
  I.record = { name: c.name, since: I.since, until: c.year, why, rows: rec.rows, lines: rec.lines, landmarks: rec.landmarks };
  const line = {
    hat: ["You are a Kage now, and a Kage cannot be the Arbiter. Mifune came himself to take the iron token back, and thanked you.", "The Arbiter of the Iron Scales has become a Kage, and is not the Arbiter anymore."],
    office: ["You have another office now, and the Arbiter of the Iron Scales cannot have two. Mifune came himself to take the iron token back, and thanked you.", "The Arbiter of the Iron Scales has taken another office, and is not the Arbiter anymore."],
    rogue: ["You are a missing-nin now, and a missing-nin cannot be the Arbiter. Somebody has taken the iron token out of your bag.", "The Arbiter of the Iron Scales has become a missing-nin and lost the office."],
    favor: ["Mifune is not satisfied with you anymore, and has taken the iron token back. You are not the Arbiter anymore.", "The Land of Iron has dismissed the Arbiter of the Iron Scales."],
    collapse: ["Three of the five villages have left the court, so the Land of Iron has closed it. You are not the Arbiter anymore.", "The Land of Iron has closed the Iron Scales, because three of the five great villages had left the court."],
  }[why] || ["You are not the Arbiter anymore.", "The Iron Scales have no Arbiter at the moment."];
  P(L, line[0], "b");
  newsItem(c, line[1], "THE COURTS", true);
  P(L, "Your time as the Arbiter: " + rec.lines[0], "e");
  newsItem(c, c.name + " was the Arbiter of the Iron Scales from " + I.since + " to " + c.year + ". " + rec.lines.slice(0, 2).join(" "), "THE COURTS");
}
