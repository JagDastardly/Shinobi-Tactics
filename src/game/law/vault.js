/* The Iron Vault */
import "./tribunal.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { NAMED, killNamed, newsItem } from "../data/shinobi.js";
import { hasDefected, isDead, namedVillage } from "../world/named.js";
import { ironFix } from "./scales.js";
import { AGELESS } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";
import { bookName } from "../powers/arts.js";
import { villageRoll } from "../world/histories.js";


/* ============================ THE IRON VAULT ============================
   Hozuki Castle is a foreign prison run by the Hidden Grass, and the court
   has already learned what that costs. The Iron Vault is the other thing:
   cut into the mountain under Tetsu, three rings deep, run for thirty years
   by a Kage-level warden who has never lost a prisoner. It holds the people
   nobody else can hold. Every Akatsuki member it takes gets a protocol written
   for exactly what they are, because a cell that holds Kisame does not hold
   Obito, and a guard who is safe with Deidara is dead with Itachi. */

export const VAULT_WARDEN = { name: "Kurogane Jūzō", title: "Warden of the Iron Vault", lvl: 95,
  about: "Neither samurai nor shinobi and trained as both. Took the Vault thirty years ago, when it held eleven people and lost two a year. It has not lost one since." };


export const VAULT_RINGS = [
  { n: "The Outer Ring", d: "Dangerous, but ordinary. Stone cells, chakra suppression at the door, guards in pairs." },
  { n: "The Middle Ring", d: "Jonin-level and above. Suppression seals in the walls themselves, meals through a hatch, no two inmates within sight of each other." },
  { n: "The Deep", d: "S-rank, the Akatsuki and anybody who has worn a hat. Every cell has its own written protocol, and the Warden walks it himself." },
];


/* the five it already held before you ever came up the Iron road: the worst
   each of the great villages ever produced and could not keep */
export const VAULT_SEED = [
  { name: "Rokurō Asagiri", from: "kiri", rank: "Former Jonin", pw: 88, age: 51, yrs: 12, crime: "killed his whole graduating class, all nineteen of them, to find out whether he could" },
  { name: "Tenma Hōkō", from: "iwa", rank: "Former Jonin Commander", pw: 90, age: 58, yrs: 20, crime: "buried a Kumogakure border town in its own hillside on the second day of a truce" },
  { name: "Kasane the Hollow", from: "konoha", rank: "Former Special Jonin", pw: 86, age: 44, yrs: 7, desig: "blackscroll", crime: "walked into forty minds on interrogation duty and did not always come back out alone" },
  { name: "Sōen of the Nine Wells", from: "suna", rank: "Former Jonin", pw: 84, age: 66, yrs: 25, desig: "blackscroll", crime: "poisoned nine wells across three countries in one dry season" },
  { name: "Raijin Kaminari", from: "kumo", rank: "Former ANBU Captain", pw: 89, age: 39, yrs: 5, crime: "assassinated two daimyo on commission and a third for nothing" },
];


/* ---- what it takes to hold each of them ----
   code: the emergency most likely to be called on them. never: the single
   rule that, broken, is the whole failure. exec: whether and how the Vault
   can end them if it has to. */
export const AKATSUKI_PROTOCOLS = {
  pain: { n: "Pain / Nagato", code: "BLACK RODS",
    threat: "Six bodies moved by one will through black chakra receivers, and the Rinnegan behind all of them.",
    measures: ["Every chakra receiver extracted from all six bodies on admission, counted twice, and destroyed in front of the Warden.", "The six bodies held in six separate cells in six separate corridors, with no line of sight between any two.", "Nagato's own body kept in the Deep on the Vault's medical support, eyes bound under a triple seal.", "No metal rod, pin or spike of any colour permitted below the outer ring."],
    never: "Not one black rod, not one pin, ever brought within the outer ring.",
    exec: "Only with the Rinnegan removed first and sealed separately, and all six bodies destroyed within the same hour." },
  konan: { n: "Konan", code: "WET PAGE",
    threat: "She is paper. Six hundred billion explosive tags have been folded out of less.",
    measures: ["No paper anywhere in the Vault. Records below the outer ring are kept on slate.", "Her cell held at saturation humidity, day and night, so nothing in it will hold a fold.", "Fire-suppression seals in the walls, the floor and the ceiling of her corridor.", "Every guard searched for paper at the top of the stair, including receipts, including letters from home."],
    never: "Not one sheet of paper below the outer ring. Not a note. Not a label.",
    exec: "Possible, by water, and done quickly. She will not resist it; the protocol is written so that she cannot." },
  itachi: { n: "Itachi Uchiha", code: "SILENT EYES",
    threat: "Every fight with him is a genjutsu you lost before it started. So is every conversation.",
    measures: ["His eyes sealed under cloth and a suppression seal, checked every shift.", "All communication in writing, through a slot, with the guard's face turned away.", "Guards rotated every two hours; every guard coming off shift is checked by a Yamanaka before leaving the Deep.", "No mirror, no polished metal and no still water anywhere on his corridor. Crows shot on sight on the mountain."],
    never: "No guard ever meets his eyes. A guard who does is relieved and examined, whatever he says afterwards.",
    exec: "Possible. Blindfolded, in silence, by a guard who has never been assigned to his corridor." },
  kisame: { n: "Kisame Hoshigaki", code: "DRY WELL",
    threat: "Chakra enough for three jonin, a sword that eats more of it, and anywhere with water is his.",
    measures: ["Samehada sealed in a separate vault at the far end of the Iron road. It is never in the same building as him.", "His cell kept bone dry; humidity checked every hour; meals without soup.", "Reversed chakra-drain seals on his cell, feeding what he has back into the walls.", "No drain, no pipe and no standing water within a hundred yards."],
    never: "No standing water within a hundred yards of his cell, for any reason, including a fire.",
    exec: "Possible, with Samehada destroyed first. The sword is the part that remembers him." },
  deidara: { n: "Deidara", code: "ASH",
    threat: "Mouths in both hands and one in his chest, and anything he can knead becomes a bomb.",
    measures: ["The mouths in both palms sealed shut with suppression stitching, resealed at every dawn.", "The mouth in his chest sealed under a separate plate that only the Warden can open.", "No clay, soil, ceramic or bread dough in his cell or his meals. He is fed through a hatch.", "His cell shielded against blast on all six sides, with the corridor clear of other inmates."],
    never: "Nothing that could be kneaded ever reaches his hands.",
    exec: "Possible, with the chest seal checked by the Warden immediately beforehand. He has said he would like to go out as art. He will not." },
  sasori: { n: "Sasori of the Red Sand", code: "CUT STRINGS",
    threat: "His body is a puppet. The only living part of him is a single cylinder in his chest.",
    measures: ["The body dismantled on admission and its parts held in separate vaults in separate rings.", "The core cylinder kept alone in a sealed case in the Deep.", "Antidotes to every poison he is known to have used stocked at every guard post.", "Chakra-thread detection seals on every corridor he could reach."],
    never: "The core and the body are never in the same ring.",
    exec: "Possible. One blade, through the core. It is the only part that matters, and it has always known that." },
  hidan: { n: "Hidan", code: "BLOOD RING",
    threat: "He cannot be killed. With a drop of your blood and a circle to stand in, he can kill you by hurting himself.",
    measures: ["Held in separated, sealed containers, in the Deep, in the dark.", "No blade carried by any guard in his ring. Not a knife, not a razor.", "Nobody's blood is ever drawn in his ring: medical work is done two rings up.", "The floor of his ring is uneven stone, so no circle can be drawn on it."],
    never: "Not one drop of anybody's blood ever spilled within his ring.",
    exec: "Impossible. Hidan cannot be executed. His protocol is permanent separation, which the guards renew every month." },
  kakuzu: { n: "Kakuzu", code: "FIVE HEARTS",
    threat: "Five hearts, five natures, and he takes more from anybody he can reach.",
    measures: ["His four spare hearts removed with their masks and sealed in four separate vaults.", "Earth Grudge threads suppressed by binding seals at every joint.", "Nobody living ever within his reach, including the Warden, including for meals.", "A heart count every shift. The count is always one."],
    never: "Never let him touch a living person. He does not want to hurt you. He wants your heart.",
    exec: "Possible, only with all five hearts destroyed within the same minute, in five different rooms, on one signal." },
  obito: { n: "Obito Uchiha", code: "BLACK WATER",
    threat: "Kamui. He can step out of any room into a dimension of his own and back into any other.",
    measures: ["His cell sits inside a space-time anchoring barrier that fixes space itself; Kamui cannot open inside it.", "The barrier is held by four sealers in rotation, never fewer than four, never all from one village.", "His Sharingan sealed and, if he carries a Rinnegan, the Rinnegan removed and held elsewhere.", "The Warden checks the barrier personally at every change of the watch."],
    never: "The barrier around his cell is never down. Not for one breath. Not for any reason.",
    exec: "Possible, inside the barrier, with the Warden present and the four sealers holding. It must be done in the space it is contained in." },
  zetsu: { n: "Zetsu", code: "SPORE",
    threat: "It comes up out of floors, merges with anything that grew, and splits into copies of itself.",
    measures: ["A cell of iron and glass only, suspended off the floor on chains.", "No wood, no cloth made from plants, no living thing anywhere in the Deep.", "A spore check of every guard and every inmate every day; anything that has split is burned.", "It is fed through a hatch, and the hatch is iron."],
    never: "Nothing that ever grew is allowed in the Deep.",
    exec: "Uncertain. The Vault can destroy what is in the cell. Nobody has ever been sure that is all of it." },
  orochimaru: { n: "Orochimaru", code: "WHITE SNAKE",
    threat: "Formerly of the organisation. Takes bodies. Sheds his own when it is inconvenient.",
    measures: ["Nobody is ever alone with him. Not the guards, not the Warden, not the Arbiter.", "No snake on the mountain survives the day it is seen. The Vault keeps cats.", "Any shinobi carrying a cursed seal is barred from the Vault, permanently.", "Anything he sheds, skin, hair, blood, is burned the same hour it is found."],
    never: "Nobody is ever alone with him.",
    exec: "Possible, and it must be checked. He has died several times before and considered each one an appointment." },
};

export const isAkatsukiId = (id) => !!AKATSUKI_PROTOCOLS[id];


/* ---- the emergencies the Vault has a word for ---- */
export const VAULT_CODES = [
  { code: "RED LANTERN", n: "An escape attempt in progress",
    trigger: "Any inmate outside their cell, or any cell door open without the Warden's order.",
    acts: ["Every gate between the rings drops at once and does not rise until the Warden says so.", "Suppression in the Deep raised to full; every inmate below the outer ring is effectively without chakra.", "Guards withdraw to the ring above. Nobody engages.", "The Warden goes down alone."],
    done: "The attempt ends in the ring it started in. The inmate is returned to a new cell, and the old one is examined for how." },
  { code: "SILENT EYES", n: "Genjutsu on the staff",
    trigger: "A guard acting on an order nobody gave, or unable to account for a stretch of their shift.",
    acts: ["Every guard on that shift relieved at once, including anybody who says they are fine.", "A Yamanaka examines each of them before they leave the Deep.", "The inmate's hatch sealed for three days.", "The guard's rotation is changed so they never serve that corridor again."],
    done: "The guard is treated, not punished. The inmate loses a privilege they were never told they had." },
  { code: "ASH", n: "An explosion inside a cell",
    trigger: "Heat, light or sound from a cell that nothing inside it should be able to make.",
    acts: ["Blast doors drop on both ends of the corridor.", "Fire seals triggered from outside.", "Medics wait at the stair for the Warden's all-clear."],
    done: "The cell is rebuilt, the seals on the inmate re-cut, and whatever they made it from is found and traced." },
  { code: "BLACK WATER", n: "A space-time disturbance",
    trigger: "The anchoring barrier fluctuating, or anything appearing or vanishing inside the Deep.",
    acts: ["The four barrier sealers are joined by four more from the reserve.", "Everybody else leaves the Deep.", "The Warden takes the barrier's anchor himself until it is steady."],
    done: "The barrier holds. It has always held. The reserve sealers stay for a week." },
  { code: "DRY WELL", n: "Water where there must be none",
    trigger: "Humidity rising in a dry cell, or water found within the forbidden distance.",
    acts: ["The source traced and sealed.", "The cell dried with heat seals, and the inmate moved while it is."],
    done: "Whoever let the water in is found. It has so far always been an accident." },
  { code: "CUT STRINGS", n: "Chakra threads detected",
    trigger: "Thread-detection seals triggered on any corridor.",
    acts: ["Every dismantled part of the inmate checked against the inventory.", "Suppression raised in the rings holding the parts."],
    done: "The part that moved is moved again, to somewhere further." },
  { code: "BLOOD RING", n: "Blood in a ring where there must be none",
    trigger: "A wound, a nosebleed, a cut hand, anything, in Hidan's ring.",
    acts: ["The bleeding person is carried up two rings before anything else happens.", "The blood is burned, and the stone it touched is cut out."],
    done: "The ring is scrubbed and the guard is given a week somewhere warm." },
  { code: "FIVE HEARTS", n: "A heart count that is not one",
    trigger: "Any count of Kakuzu's hearts other than the one he is allowed.",
    acts: ["Every living person on his corridor counted and checked, immediately.", "The four heart vaults opened and counted by the Warden."],
    done: "The count has always, eventually, come back to one." },
  { code: "SPORE", n: "A copy found",
    trigger: "A spore check that finds anything that has split.",
    acts: ["Whatever split is burned where it is found.", "The whole Deep checked again, twice."],
    done: "The Vault does not know if it got all of it. It acts as though it did not." },
  { code: "WHITE SNAKE", n: "An attempt to take a body",
    trigger: "Anybody found alone with Orochimaru, or a snake anywhere on the mountain.",
    acts: ["The person is removed and examined by a Yamanaka for somebody else inside them.", "The mountain is searched."],
    done: "It has never worked here. The protocol is written as though it will one day." },
  { code: "BLACK RODS", n: "A chakra receiver inside the Vault",
    trigger: "Any black metal found below the outer ring.",
    acts: ["It is destroyed where it is found, by the Warden.", "All six of Pain's cells are checked, and the six bodies counted."],
    done: "Nobody has ever found out how the last one got in." },
  { code: "IRON SILENCE", n: "A riot across a ring",
    trigger: "Three or more inmates acting together.",
    acts: ["Every cell in the ring locked, and every hatch.", "Food withheld for a day.", "The Warden walks the ring, alone, slowly, and speaks to each of them."],
    done: "It ends when the Warden has finished walking. It has never needed a second walk." },
  { code: "DAWN", n: "An attack on the Vault from outside",
    trigger: "Anybody armed on the Iron road who should not be.",
    acts: ["The Land of Iron's samurai to the gate.", "Every inmate in the Deep sedated.", "The Arbiter informed within the hour."],
    done: "Nobody has come for anybody in the Vault in thirty years. The Vault behaves as if somebody is always on the road." },
  { code: "FINAL SEAL", n: "Containment cannot be guaranteed",
    trigger: "Only when the Warden judges that an inmate will get out, and that nothing in the protocol can stop it.",
    acts: ["The Warden may end the inmate without a hearing.", "It is reported to the Arbiter of the Iron Scales within the hour, in writing, in full."],
    done: "It has been invoked twice in thirty years. The Warden will not say on whom." },
];

export const vaultCode = (id) => VAULT_CODES.find((x) => x.code === id);


/* ---- what the Vault calls the people it holds ----
   Not classes and not numbers. The guards needed words they could shout down a
   stair and be understood by somebody half asleep, and the words stuck. */
export const VAULT_DESIG = [
  { id: "snowbound", n: "Snowbound", col: "#b9c6d3", d: "Dangerous in the ordinary way. Held above the snowline in stone, with a door sealed against chakra and a guard who has never once been bored." },
  { id: "whetstone", n: "Whetstone", col: "#8fb3a8", d: "Jonin-level. Sharp enough to cut the guards if they are ever left alone with them, so they never are. Pairs on every door, meals through a hatch." },
  { id: "blackscroll", n: "Blackscroll", col: "#9b86c9", d: "Users of forbidden techniques. Hands bound in sealing cloth, mouths watched, and no paper, blood or ink allowed within reach of either." },
  { id: "ninefold", n: "Ninefold", col: "#d99a4e", d: "Anything a tailed beast has touched. The walls are sealed nine times over and every seal is read aloud at dawn." },
  { id: "reddusk", n: "Red Dusk", col: "#d0564a", d: "The Akatsuki and the Kage-level. The organisation named itself for the dawn. The Vault named this for where the dawn ends." },
  { id: "unopened", n: "The Unopened", col: "#f2f2f2", d: "Do not open without the Arbiter and the Warden, together, in person. Nobody has ever stood in the room while both keys turned." },
];

export const vDesig = (id) => VAULT_DESIG.find((x) => x.id === id) || VAULT_DESIG[0];

export function vaultDesig(c, x) {
  if (x.desig) return x.desig;
  if (["obito", "zetsu", "hidan", "pain"].includes(x.protocol)) return "unopened";
  if (x.protocol || x.kage || (x.pw || 0) >= 92) return "reddusk";
  if (x.named && c.world && c.world.hosts && Object.values(c.world.hosts).some((h) => h && h.named === x.named)) return "ninefold";
  if (/forbidden|reanimat|mind|poison|jutsu|seal/i.test(x.crime || "")) return "blackscroll";
  return (x.pw || 0) >= 70 ? "whetstone" : "snowbound";
}


/* ---- when a cell opens anyway ---- */
export const VAULT_ALERT_OPTS = [
  { id: "seal", n: "Seal the entire prison", d: "Every gate in the mountain drops at once. Nobody in the Vault gets food or light until it lifts, including the ones who did nothing." },
  { id: "guards", n: "Pull the guards out; the Warden goes down alone", d: "What the Standing Orders say. It depends on whether the Warden is still enough." },
  { id: "samurai", n: "Send the samurai down", d: "Mifune's men, forty of them, into a corridor built for two. Some of them will not come back up." },
  { id: "fight", n: "Go down yourself", d: "You, the stair, and whoever is at the bottom of it." },
  { id: "evacuate", n: "Evacuate the ring", d: "Get every guard out alive and hold the stair above. The ring is theirs until you take it back." },
  { id: "sacrifice", n: "Sacrifice one prisoner to stop another", d: "Drop the gate on the corridor between them. The inmate in the next cell is in the way. The Warden will do it if you say the words." },
];


/* somebody got out. The record ends here, and the book gets a new page */
export function vaultEscape(c, L, x) {
  const V = c.vault;
  x.status = "escaped"; x.out = c.year; V.escapes = (V.escapes || 0) + 1;
  if (x.named) c.held = (c.held || []).filter((y) => y !== x.named);
  const e = (c.booked || []).find((y) => y.name === x.name);
  if (e) { e.captured = false; e.dead = false; e.pardoned = null; e.withdrawn = null; e.tier = "S"; e.warrant = "fugitive"; e.why = "escaped the Iron Vault"; }
  else bookName(c, { name: x.name, rank: x.rank, tier: "S", why: "escaped the Iron Vault", by: "the Iron Scales", from: x.from, pw: x.pw, age: x.age, named: x.named, warrant: "fugitive" });
  if (c.iron) { const I = ironFix(c.iron); I.authority = cl(I.authority - 10); I.favour = cl(I.favour - 10); }
  V.log.push({ y: c.year, code: "ESCAPE", txt: x.name + " is out of the Iron Vault. " + (V.escapes === 1 ? "The first in thirty years." : "Again.") });
  P(L, x.name + " is out of the Iron Vault. " + (V.escapes === 1 ? "The Warden's record of thirty years ended in the time it took to decide. He did not say that he blamed you." : "It has happened before now, under you. It will be remembered that way.") + " They are in every Bingo Book on the continent as an international fugitive.", "b");
  newsItem(c, "THE IRON VAULT HAS LOST A PRISONER. " + x.name + (x.from ? " of " + vName2(x.from) : "") + " is out of the prison under Tetsu" + (V.escapes === 1 ? ", the first escape in thirty years." : ".") + " All five nations have been told to consider them loose.", "BINGO BOOK", true);
}

/* the Arbiter's word, given at the top of the stair */
export function vaultResolve(c, L, opt) {
  const V = c.vault; const A = V && V.alert; if (!A) return;
  const x = V.inmates[A.i]; V.alert = null;
  if (!x || x.status !== "held") return;
  const dg = vaultDesig(c, x); const hi = dg === "reddusk" || dg === "unopened";
  const I = c.iron ? ironFix(c.iron) : null;
  const held = (t) => { V.log.push({ y: c.year, code: A.code, txt: t }); P(L, t, "g"); };
  if (opt === "sacrifice") {
    const pool = V.inmates.filter((y) => y !== x && y.status === "held");
    const near = pool.filter((y) => y.ring === x.ring);
    const v = pick(near.length ? near : pool);
    if (!v) opt = "seal";
    else {
      v.status = "killed"; v.out = c.year;
      if (v.named && NAMED[v.named] && !isDead(c, v.named)) { c.held = (c.held || []).filter((y) => y !== v.named); killNamed(c, v.named, L, "was killed in the Iron Vault when a gate was dropped on their corridor to stop another inmate"); }
      if (I) I.legit = cl(I.legit - 4);
      V.log.push({ y: c.year, code: "FINAL SEAL", txt: "On the Arbiter's word the gate between cell " + A.cell + " and the next corridor was dropped. " + x.name + " was stopped. " + v.name + ", in the corridor, was not a party to any of it, and is dead." });
      P(L, "You said the words. The Warden dropped the gate between them. " + x.name + " was stopped. " + v.name + " was in the corridor behind it, and is dead, without a hearing, on your word.", "b");
      newsItem(c, v.name + " has died in the Iron Vault. The Land of Iron describes it as a containment measure.", "OBITUARIES");
      return;
    }
  }
  if (opt === "seal") {
    if (I) I.favour = cl(I.favour - 1);
    if (roll(dg === "unopened" ? 85 : 97)) held("Every gate in the mountain dropped at once and stayed down for a day and a night. " + x.name + " was found where the gate had stopped them, and walked back into a new cell without a word. Everybody else in the Vault spent the day in the dark for it.");
    else vaultEscape(c, L, x);
  } else if (opt === "guards") {
    if (roll(cl(60 + (95 - (x.pw || 70)) * 3, 35, 97))) held("The guards came up the stair and the Warden went down it alone, as the Standing Orders say. He came back up an hour later with his sleeve torn and " + x.name + " back behind a door.");
    else vaultEscape(c, L, x);
  } else if (opt === "samurai") {
    if (I) I.favour = cl(I.favour - 3);
    if (roll(hi ? 78 : 92)) held("Forty samurai went down into a corridor built for two. " + x.name + " was taken back to a cell. " + rr(2, 6) + " samurai did not come back up the stair.");
    else vaultEscape(c, L, x);
  } else if (opt === "evacuate") {
    if (roll(hi ? 45 : 70)) held("Every guard came out alive and the stair was held from above. " + x.name + " had the ring to themselves for two days, found no way out of it, and was talked back into a cell on the third.");
    else vaultEscape(c, L, x);
  } else if (opt === "won") {
    if (I) I.authority = cl(I.authority + 3);
    held("You put " + x.name + " down on the floor of the corridor outside cell " + A.cell + ", and the Warden sealed them again where they lay.");
  } else if (opt === "lost") {
    if (roll(50)) vaultEscape(c, L, x);
    else held("You lost, at the bottom of the stair. The Warden stepped over you and finished it, and " + x.name + " went back into a cell. He carried you up himself.");
  }
}


/* ---- what a warrant from the Scales authorises ---- */
export const WARRANTS = [
  { id: "capture", n: "Capture", d: "Bring them in alive. Lethal force is not authorised." },
  { id: "kill", n: "Kill", d: "Lethal force authorised. Alive is optional." },
  { id: "seize", n: "Seize", d: "Take their weapons, scrolls and holdings. Take them too, if they resist." },
  { id: "interrogate", n: "Interrogate", d: "Alive, and specifically for questioning in the Vault." },
  { id: "protect", n: "Protective detention", d: "Held for their own protection. Technically not a punishment. Technically." },
  { id: "fugitive", n: "International fugitive", d: "All five villages are authorised, and expected, to pursue them." },
];

export const warrantOf = (e) => WARRANTS.find((w) => w.id === (e && e.warrant)) || null;

export const warrantAlive = (e) => !!(e && ["capture", "seize", "interrogate", "protect"].includes(e.warrant));


export function vaultInit(c) {
  return {
    since: c.year, warden: { ...VAULT_WARDEN, alive: true, sparred: 0 },
    inmates: VAULT_SEED.map((x) => ({ name: x.name, named: null, from: x.from, rank: x.rank, pw: x.pw, age: x.age,
      crime: x.crime, since: c.year - x.yrs, ring: x.pw >= 85 ? 2 : 1, protocol: null, status: "held", desig: x.desig || null })),
    log: [], incidents: 0, attempts: 0, escapes: 0,
  };
}

export const vaultKnown = (c) => !!(c && c.vault && (c.vault.known || (c.iron && c.iron.seated) || (c.bench && c.bench.seat)));


/* ---- somebody taken alive, going down the stair ---- */
export function vaultAdmit(c, L, p) {
  if (!c.vault) c.vault = vaultInit(c);
  const V = c.vault; V.known = true;
  if (V.inmates.some((x) => x.status === "held" && x.name === p.name)) return null;
  const prot = p.named && AKATSUKI_PROTOCOLS[p.named] ? p.named : null;
  const ring = p.ring != null ? p.ring : prot || p.kage || (p.pw || 0) >= 85 ? 2 : (p.pw || 0) >= 68 ? 1 : 0;
  const inm = { name: p.name, named: p.named || null, from: p.from || null, rank: p.rank || "unranked", pw: p.pw || 60,
    age: p.age || null, crime: p.crime || "listed in the Bingo Book", since: c.year, ring, protocol: prot, status: "held", kage: !!p.kage };
  V.inmates.push(inm);
  if (prot && c.iron && c.iron.seated) { ironFix(c.iron); c.iron.n.akatsuki += 1; }
  if (p.named) c.held = (c.held || []).filter((x) => x !== p.named).concat([p.named]);
  V.log.push({ y: c.year, code: "ADMISSION", txt: p.name + " taken down the stair to " + VAULT_RINGS[ring].n.toLowerCase() + ". Stripped, searched twice, sealed at the gate and examined by a Yamanaka for anybody else inside them." + (prot ? " Protocol " + AKATSUKI_PROTOCOLS[prot].n + " in force from the first minute." : "") });
  P(L, p.name + " went down the stair into the Iron Vault. " + (prot ? "Their protocol was in force before they reached the bottom: " + AKATSUKI_PROTOCOLS[prot].never : "The Warden met them at the gate himself.") , "e");
  newsItem(c, p.name + (p.rank ? ", " + p.rank + (p.from ? " of " + vName2(p.from) : "") + "," : "") + " has been taken alive and sent to the Iron Vault under Tetsu." + (prot ? " The Vault has written a protocol for them. It has never yet had to use the last page of one." : ""), "BINGO BOOK", true);
  return inm;
}


/* ---- a year in the Vault ----
   Attempts happen. Escapes do not. Every attempt is met by the procedure that
   was written for it, and the Vault's record is the whole point of it. */
export function vaultTick(c, L) {
  const V = c.vault; if (!V) return;
  /* an alert nobody answered: the Warden follows the Standing Orders, which always work */
  if (V.alert && c.year > V.alert.year) {
    V.log.push({ y: c.year, code: V.alert.code, txt: "The Arbiter gave no word, so the Warden went down alone, as the Standing Orders say. " + V.alert.name + " was back in a cell before the stair lamps were relit." });
    P(L, "Nobody answered the alert from the Vault, so the Warden went down the stair alone. " + V.alert.name + " is back in a cell. The Warden wrote to ask whether the Arbiter had received his message.", "n");
    V.alert = null;
  }
  V.inmates.forEach((x) => { if (x.status === "held" && x.age) x.age += 1; });
  const held = V.inmates.filter((x) => x.status === "held");
  held.forEach((x) => {
    const risk = x.protocol ? 14 : x.ring === 2 ? 7 : 3;
    if (!roll(risk)) return;
    V.attempts += 1; V.incidents += 1;
    const codeId = x.protocol ? (roll(70) ? AKATSUKI_PROTOCOLS[x.protocol].code : "RED LANTERN") : (roll(20) && held.length >= 3 ? "IRON SILENCE" : "RED LANTERN");
    const code = vaultCode(codeId) || vaultCode("RED LANTERN");
    /* with an Arbiter in the chair, the worst of them wait for a word from the chair */
    if (c.iron && c.iron.seated && !V.alert && roll(x.protocol || x.ring === 2 ? 45 : 20)) {
      V.alert = { i: V.inmates.indexOf(x), name: x.name, cell: rr(3, 64), code: code.code, year: c.year };
      V.log.push({ y: c.year, code: code.code, txt: x.name + ": " + code.n.toLowerCase() + ". The Warden has the corridor held and is waiting for the Arbiter's word." });
      P(L, "IRON VAULT ALERT. Cell " + V.alert.cell + " has been breached: " + x.name + ", " + vDesig(vaultDesig(c, x)).n + ". CODE " + code.code + " is running. The Warden is holding the corridor and waiting for your word.", "b");
      return;
    }
    V.log.push({ y: c.year, code: code.code, txt: x.name + ": " + code.n.toLowerCase() + ". " + code.acts[0] + " " + code.done });
    if (V.log.length > 60) V.log.shift();
    if ((V.known || vaultKnown(c)) && roll(45)) P(L, "CODE " + code.code + " in the Iron Vault. " + x.name + " tried, and the procedure was already running before they had finished trying. Nobody got out." + (V.escapes ? "" : " Nobody ever has."), "n");
  });
  /* thirty years, now thirty-one */
  V.years = (V.years || 0) + 1;
}


/* ---- who can be indicted: every name on the five rolls ---- */
/* somebody with no recorded birth year still has an age: derived from their
   name so it never changes between looks, and it grows with the calendar */
export function steadyAge(c, name, lo, span, since) {
  let h = 0; const t = String(name || "");
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
  return lo + (h % span) + Math.max(0, (c.year || 0) - (since || c.year || 0));
}

export function indictRoster(c, vid) {
  const r = villageRoll(c, vid);
  if (!r) return [];
  const out = [];
  const k = c.kages && c.kages[vid];
  r.rows.forEach((row) => {
    if (row.rank === "Academy Student") return;
    row.people.forEach((pp) => {
      if (pp.you) return;
      const isKage = row.rank === "Kage";
      const seatFrom = isKage && c.line && c.line[vid] && c.line[vid].current ? c.line[vid].current.from : null;
      const age = pp.age || (isKage ? steadyAge(c, pp.name, 34, 22, seatFrom) : steadyAge(c, pp.name, 22, 30, null));
      out.push({ name: pp.name, rank: isKage && k ? k.title : row.rank, pw: pp.pw || 50, age, from: vid,
        named: pp.named || (isKage && k ? k.named : null) || null, kage: isKage });
    });
  });
  return out;
}

export const bookTemplate = (pw) => (pw >= 90 ? "kage" : pw >= 80 ? "missing" : pw >= 70 ? "swordsman" : pw >= 58 ? "hunter" : pw >= 45 ? "chunin" : "genin");

/* what rank a named person holds, for the book */
export function namedRank(c, id) {
  if (!NAMED[id]) return "";
  const vid = namedVillage(id);
  if (vid && c.kages && c.kages[vid] && c.kages[vid].named === id) return c.kages[vid].title;
  const l = lvlOf(c, id);
  if (AGELESS.includes(id) || l >= 100) return "Beyond any rank";
  if (hasDefected(c, id)) return "S-rank missing-nin" + (isAkatsukiId(id) && id !== "orochimaru" ? ", Akatsuki" : "");
  if (isAkatsukiId(id) && id !== "orochimaru") return "S-rank, Akatsuki";
  if (!vid) return l >= 85 ? "S-rank, no village" : "Unaffiliated";
  return l >= 74 ? "Jonin" : l >= 60 ? "Special Jonin" : "Chunin";
}
