/* The people of your street */
import { lift, studentAge } from "../core/grown.js";
import { ask } from "../systems/registry.js";
import "../adventure/patrol.js"; /* load order: keep this line first */
import { gradAge } from "../systems/gradlaw.js";
import { freshName, newsItem } from "../data/shinobi.js";
import { chron, echo } from "../world/chronicle.js";
import { myClanWord, preVillage } from "../war/warroom.js";
import { addTitle } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { P, cl, pick, power, roll, rr } from "../core/helpers.js";
import { patrolOdds } from "../adventure/patrol.js";

/* ============================ THE VILLAGE ============================ */
/* Getting stronger used to mean the village went quiet around you: more ranks, more
   missions, and nobody in the street to talk to. Now there are people. The same nine of
   them, every year: they get older, they ask you for things, they remember what you did,
   and the way they talk to you changes as you go from a face at the Academy to a name
   the whole country knows. */
export const FOLK_ROLES = {
  cook: { s: "Noodle cook", n: "runs the noodle stall by the gate", pre: "keeps the cookfire for the war band", perk: 60, pd: "Feeds you whenever you come by: +6 health every year" },
  teacher: { s: "Academy teacher", n: "teaches at the Academy", pre: "teaches the clan children their first seals", perk: 60, pd: "Sends the promising ones your way: your children and students grow faster" },
  smith: { s: "Weaponsmith", n: "forges blades in the market quarter", pre: "keeps the clan forge", perk: 60, pd: "Forged you a blade made for your hand: +4 Taijutsu and +2 Speed, once" },
  veteran: { s: "Old soldier", n: "fought in the last war and sits outside the Kage's office most days", pre: "is the oldest fighter still alive in the clan", perk: 50, pd: "Taught you to read a battlefield: better scout reads in Field Command" },
  medic: { s: "Medic", n: "works the wards at the hospital", pre: "is the clan's healer", perk: 60, pd: "Patches you up between missions: +8 health every year" },
  merchant: { s: "Merchant", n: "trades at the market", pre: "trades with the river towns for the clan", perk: 60, pd: "Cut you into the trade: ryo every year" },
  guard: { s: "Gate guard", n: "stands the main gate", pre: "keeps the watch on the compound wall", perk: 50, pd: "Speaks up for you at the Kage's office: +2 standing every year" },
  elder: { s: "Old neighbour", n: "feeds every stray cat in the village and knows everybody's business", pre: "keeps the shrine and knows everybody's business", perk: 50, pd: "Hears everything and tells you: +1 Intellect every year" },
  apprentice: { s: "Your apprentice", n: "an Academy kid who has decided you are their hero", pre: "a clan child who follows you to the training yard", perk: 50, pd: "Stands with you in a war once they wear a headband: a lieutenant in Field Command" },
};

export const FOLK_ORDER = ["cook", "teacher", "smith", "veteran", "medic", "merchant", "guard", "elder", "apprentice"];

export const FAME_WORD = ["a face from the Academy", "a shinobi people know", "somebody people stop to look at", "a living legend"];

/* how the street sees you */
export function fameTier(c) {
  const pw = power(c);
  if (c.rank >= 6 || pw >= 88 || (c.titles || []).length >= 14 || c.standing >= 95) return 3;
  if (c.rank >= 4 || pw >= 66 || c.standing >= 70) return 2;
  if (c.rank >= 2) return 1;
  return 0;
}

/* what they say when you stop by, by how famous you have become */
export const FOLK_SAY = {
  cook: ["Waves you to a stool and asks whether you are eating properly. You are not.", "Slides you an extra egg and wants to hear about the mission.", "Has your order going before you sit down. Two customers ask if that is really you.", "There is a framed picture of you behind the counter now. They pretend not to know how it got there."],
  teacher: ["Remembers which seal you always got wrong and tells you so.", "Asks you to stop by the class sometime. They want the children to meet a real one.", "Says half the class wants to be you. The other half wants to beat you.", "Admits they tell the children about you as a warning against giving up. Then as an example."],
  smith: ["Looks at your kunai, sighs, and sharpens it without being asked.", "Wants to know what you are fighting so they know what to make.", "Has a blade on the wall they say is not for sale. They keep glancing at you.", "Says they have customers from four countries asking for 'what that one uses'."],
  veteran: ["Tells you the same story about the bridge. You let them.", "Asks what the front looks like these days, and listens to the answer.", "Stands up when you arrive, which they do not do for anybody.", "Says they have seen three people like you in their life, and two of them are on the monument."],
  medic: ["Checks the bandage you did yourself and redoes it properly.", "Has a bed with your name on it, they say, and not as a joke.", "Tells you which of your scars they stitched. It is most of them.", "Says the hospital runs on what people like you send back. Then sends you away to rest."],
  merchant: ["Tries to sell you something you do not need, warmly.", "Gives you the price they give friends, and tells you that is what it is.", "Says business is good when you are seen in the market.", "Has your name on a sign now. They insist it was the customers' idea."],
  guard: ["Waves you through the gate with a yawn.", "Asks how the mission went, and actually waits for the answer.", "Straightens up when you pass. Then grins.", "Says the gate is the safest place in the country while you are inside it."],
  elder: ["Tells you which neighbour is feuding with which, in detail.", "Has heard what you did, and has opinions about it.", "Says the whole street talks about you. They are most of the street.", "Tells everybody you were always going to be somebody. They told you the opposite at the time."],
  apprentice: ["Follows you around asking how to throw a kunai properly.", "Shows you a technique they have been practising. It is nearly right.", "Has started dressing like you. Badly.", "Introduces you to their friends like they discovered you."],
};

/* things they will ask you for. min is how famous you need to be before they would ask */
export const FOLK_REQ = {
  cook: [
    { id: "rush", min: 0, n: "Help out on festival night", d: "Three hundred bowls and one pair of hands.", stat: "spd", dc: 30, bond: 14, hp: 6, gain: { spd: 1 }, ok: "You ran bowls until midnight and they fed you until you could not stand.", no: "You dropped a tray of twelve bowls. They laughed about it for a week, warmly." },
    { id: "racket", min: 1, n: "Some men have been leaning on the stall for money", d: "They come round at closing time.", fight: "thug", ftitle: "Protection racketeer", bond: 20, stand: 3, ok: "They will not be back. You are not allowed to pay for anything for a month.", no: "They ran off when the guard came. They will be back." },
    { id: "bowl", min: 3, n: "Let them name a bowl after you", d: "Your face on a sign over the counter, and you eat the first one in public.", bond: 15, stand: 4, ok: "There is a queue down the street. It is a very good bowl.", news: "The noodle stall by the gate of {V} has named its biggest bowl after {name}. There is a queue." },
  ],
  teacher: [
    { id: "lecture", min: 1, n: "Talk to the graduating class", d: "Twenty eleven-year-olds who think they know what the job is.", stat: "int", dc: 30, bond: 14, stand: 2, gain: { int: 1 }, ok: "They asked a hundred questions and three of them were good ones.", no: "They spent the whole hour asking how many people you have fought. You did not answer well." },
    { id: "demo", min: 2, n: "Show the class a real technique", d: "In the yard, slowly, so they can see the seals.", stat: "nin", dc: 50, bond: 16, gain: { nin: 1 }, ok: "Nobody in that class will forget it.", no: "It went off bigger than you meant. The yard needs a new fence.", news: "Students at the Academy in {V} watched {name} demonstrate a technique in the yard this week. Applications to the Academy are up." },
    { id: "speech", min: 3, n: "Give the graduation address", d: "The whole village comes to this one.", bond: 18, stand: 6, ok: "You kept it short. They will be quoting it for years.", news: "{name} gave this year's graduation address at the Academy in {V}. Several graduates have asked for the speech in writing." },
  ],
  smith: [
    { id: "test", min: 0, n: "Test a new blade against you", d: "They want to know if it breaks before it ships.", stat: "tai", dc: 35, bond: 12, gain: { tai: 1 }, ok: "It held. They wrote down everything you said about the balance.", no: "It broke on the third exchange. They were delighted to find out now." },
    { id: "ore", min: 1, n: "Bring back chakra metal from the old mine", d: "Something has moved into the mine.", fight: "beast", ftitle: "Mine crawler", fname: "Thing in the Mine", bond: 18, gain: { tai: 1 }, ok: "They held the ore up to the light for a long time without saying anything.", no: "You came back without the ore and with a limp." },
  ],
  veteran: [
    { id: "story", min: 0, n: "Sit and hear about the war", d: "The real one, not the one in the books.", bond: 12, gain: { int: 2 }, ok: "It was not the version in the books. You understand some things better now." },
    { id: "grave", min: 1, n: "Walk them out to an old friend's grave", d: "It is a long walk and their knee is bad.", stat: "str", dc: 35, bond: 18, gain: { str: 1 }, ok: "They talked to the grave for an hour. You kept watch and said nothing.", no: "You had to carry them the last mile. They did not mind, and neither did you." },
    { id: "drill", min: 2, n: "Run the young chunin through a drill with them", d: "They have the plan; you have the reputation.", stat: "int", dc: 45, bond: 15, stand: 3, ok: "The chunin will never move like that again without thinking of you two.", no: "It was chaos. The old soldier said it was exactly like the real thing." },
  ],
  medic: [
    { id: "ward", min: 0, n: "Help on the wards for a week", d: "Chakra for the healers who have run out.", stat: "con", dc: 35, bond: 14, stand: 2, gain: { con: 2 }, ok: "You slept for a day afterwards. Nobody you sat with got worse.", no: "You ran out before they did. They sent you home to rest." },
    { id: "herb", min: 1, n: "Fetch a herb that only grows on the cliffs", d: "It only grows where it is hard to get to.", stat: "spd", dc: 35, bond: 14, hp: 8, ok: "You came back with a basket of it. Half the hospital came out to see.", no: "You found three stems. They said it was enough, kindly." },
  ],
  merchant: [
    { id: "haggle", min: 0, n: "Help close a deal with the river traders", d: "They do better when a shinobi is in the room.", stat: "int", dc: 35, bond: 12, ryo: [5000, 15000], ok: "You did not say a word. The price dropped by a third anyway.", no: "The traders were not impressed. The deal closed at the old price." },
    { id: "escort", min: 1, n: "Escort a caravan to the coast", d: "Bandits on the second day, every time.", fight: "bandit", ftitle: "Road bandit", bond: 16, ryo: [15000, 40000], ok: "The caravan got through. Your share was generous.", no: "They took one cart. The merchant said it was cheaper than losing all of them." },
    { id: "hall", min: 3, n: "Open the new market hall", d: "Cut the ribbon. Everybody will be there.", bond: 15, stand: 4, ok: "The market hall is open and there is a carving of you over the door that you did not ask for.", news: "The new market hall in {V} was opened by {name}. Traders from three countries came for the day." },
  ],
  guard: [
    { id: "shift", min: 0, n: "Cover their night shift", d: "Their kid is sick.", bond: 16, gain: { cha: 1 }, ok: "A long quiet night on the gate. They brought you breakfast." },
    { id: "spar", min: 0, n: "Spar with them at shift change", d: "They want to know how far behind you they are.", fight: "chunin", spar: true, bond: 14, ok: "They lost, and asked for a rematch next year.", no: "They won, and will be telling people about it for the rest of their life." },
    { id: "wall", min: 2, n: "Something came over the wall last night", d: "They saw it, and nobody believes them.", fight: "hunter", ftitle: "Intruder on the wall", bond: 18, stand: 5, ok: "They were right. Now everyone believes them.", no: "It got away. At least now people believe them.", news: "An intruder was stopped on the wall of {V} by {name} before the alarm had finished sounding." },
  ],
  elder: [
    { id: "cat", min: 0, n: "Find the cat. Again.", d: "It is called Mochi and it does not want to be found.", stat: "spd", dc: 30, bond: 15, ok: "You found Mochi on the Kage's office roof. Mochi scratched you. Worth it.", no: "Mochi came home on their own three days later, looking smug." },
    { id: "shrine", min: 0, n: "Help clean the old shrine", d: "Nobody else remembers what it is for.", bond: 12, gain: { int: 1 }, ok: "They told you what it is for. It is a better story than you expected." },
  ],
  apprentice: [
    { id: "teach", min: 0, n: "Teach them a technique", d: "They have been doing the hand signs wrong for a month.", bond: 15, mentor: 1, ok: "They got it on the fortieth try, and would not stop doing it." },
    { id: "throw", min: 0, n: "Watch them practise their throwing", d: "Eight out of ten, they say. It is four.", stat: "tai", dc: 25, bond: 12, mentor: 1, ok: "It is six out of ten now. They are insufferable about it.", no: "One of them went into the river. You both pretended it did not happen." },
    { id: "exam", min: 0, need: (c, f) => f.rank === 1, n: "Come and watch their chunin exam", d: "They will not say they want you there. They do.", bond: 18, mentor: 2, ok: "They looked up at the stands before every match to check you were still there." },
  ],
};

export const folkReq = (f) => (f && f.req ? (FOLK_REQ[f.role] || []).find((r) => r.id === f.req) : null);

export const folkPerk = (c, role) => !!(c && c.folk && !c.rogue && (c.folk.list || []).some((f) => f.role === role && f.alive !== false && f.bond >= FOLK_ROLES[role].perk));

export function folkBond(c, role, n) { const f = c && c.folk && (c.folk.list || []).find((x) => x.role === role); if (f) f.bond = cl(f.bond + n); }

export const folkVillageName = (c) => (c.founded ? c.founded.name : preVillage(c) ? "the " + myClanWord(c) + " compound" : vName2(c.village));

export const folkHome = (c) => (c.founded ? "founded:" + c.founded.name : preVillage(c) ? "clan:" + myClanWord(c) : c.village);

export function folkInit(c) {
  const surname = preVillage(c) && c.clan && c.clan !== "Civilian-born" ? c.clan : null;
  c.folk = {
    home: folkHome(c), since: c.year, fest: null, tier: fameTier(c),
    list: FOLK_ORDER.map((r, i) => ({
      id: r + i, role: r, name: freshName(c, ["veteran", "teacher", "medic", "apprentice"].includes(r) ? surname : null),
      age: r === "apprentice" ? rr(7, 9) : r === "veteran" || r === "elder" ? rr(62, 76) : rr(24, 50),
      bond: r === "apprentice" ? rr(18, 26) : rr(4, 14), alive: true, seen: null, req: null, rank: 0, mentor: 0, perked: false,
    })),
  };
  return c.folk;
}

/* make sure the list belongs to where you live now */
export function folkEnsure(c, L) {
  if (c.rogue) return c.folk || null;
  if (!c.folk) return folkInit(c);
  if (c.folk.home !== folkHome(c)) {
    if (L) P(L, "You left the people whom you knew behind. It will take a while to get to know anybody in the new place.", "n");
    return folkInit(c);
  }
  return c.folk;
}

export function folkReqFor(c, f) {
  const tier = fameTier(c);
  const opts = (FOLK_REQ[f.role] || []).filter((r) => r.min <= tier && (!r.need || r.need(c, f)));
  if (!opts.length) return null;
  /* the most famous thing they could ask, more often than not */
  const top = opts.filter((r) => r.min === Math.max(...opts.map((x) => x.min)));
  return (roll(55) ? pick(top) : pick(opts)).id;
}

export function folkVisit(c, L, id) {
  const F = folkEnsure(c, L); if (!F) return;
  const f = F.list.find((x) => x.id === id); if (!f || f.seen === c.year) return;
  f.seen = c.year;
  const tier = fameTier(c);
  if (c.rogue) {
    if (!roll(patrolOdds(c, "spd", 45))) { c.infamy = cl(c.infamy + 2); P(L, "Somebody in the street where " + f.name + " lives recognized you. You got away before the guard came, but you did not see " + f.name + ".", "b"); return; }
    f.bond = cl(f.bond + rr(2, 5));
    P(L, "You visited " + f.name + " after dark for a few minutes. They did not ask where you had been.", "n");
    return;
  }
  const add = rr(3, 7) + tier;
  f.bond = cl(f.bond + add);
  const line = FOLK_SAY[f.role][Math.min(tier, FOLK_SAY[f.role].length - 1)];
  P(L, f.name + " (" + FOLK_ROLES[f.role].s.toLowerCase() + "): " + line, "n");
  if (f.role === "cook" && roll(30)) c.health = cl(c.health + 3);
  if (!f.req && roll(35)) f.req = folkReqFor(c, f);
  folkPerkCheck(c, L, f);
}

export function folkPerkCheck(c, L, f) {
  const R2 = FOLK_ROLES[f.role];
  if (f.perked || f.bond < R2.perk) return;
  f.perked = true;
  P(L, f.name + " would do anything for you now. " + R2.pd + ".", "e");
  if (f.role === "smith") { c.stats.tai = cl(c.stats.tai + 4); c.stats.spd = cl(c.stats.spd + 2); }
}

/* the result of helping, once you know whether it went well */
export function folkDone(c, L, id, ok) {
  const F = c.folk; if (!F) return;
  const f = F.list.find((x) => x.id === id); const r = folkReq(f); if (!r) return;
  const V = folkVillageName(c);
  f.req = null;
  f.bond = cl(f.bond + (ok ? r.bond : Math.round(r.bond / 2)));
  if (ok) {
    if (r.stand) c.standing = cl(c.standing + r.stand);
    if (r.hp) c.health = cl(c.health + r.hp);
    if (r.ryo) c.ryo += rr(r.ryo[0], r.ryo[1]);
    Object.entries(r.gain || {}).forEach(([k, v]) => { c.stats[k] = cl(c.stats[k] + v); });
    if (r.mentor) f.mentor = (f.mentor || 0) + r.mentor;
    if (r.mentor && f.role === "apprentice" && !f.root) f.root = chron(c, { cat: "villages", line: c.name, txt: c.name + " started teaching " + f.name + ", " + (preVillage(c) ? "a clan child" : "an Academy kid") + " in " + V + "." });
    if (r.news) newsItem(c, r.news.replace("{V}", V).replace("{name}", c.name), "THE VILLAGES", r.min >= 3);
    F.helped = (F.helped || 0) + 1;
    if (F.helped === 10) { addTitle(c, "Everybody's Shinobi"); newsItem(c, "Ask anybody in " + V + " who to go to when something goes wrong, and you will hear the same name: " + c.name + ".", "THE VILLAGES"); }
  }
  P(L, f.name + ": " + (ok ? r.ok : r.no || r.ok), ok ? "g" : "n");
  folkPerkCheck(c, L, f);
}

/* a year in the street */
export function folkTick(c, L) {
  if (c.rogue || c.alive === false || c.age < 6) return;
  const F = folkEnsure(c, null); if (!F) return;
  const V = folkVillageName(c);
  const tier = fameTier(c);
  F.list.forEach((f) => {
    if (f.alive === false) return;
    f.age += 1;
    if (f.role === "apprentice") {
      const was = f.rank;
      if (f.rank === 0 && f.age >= gradAge(c)) f.rank = 1;
      else if (f.rank === 1 && f.age >= gradAge(c) + 2 && roll(28 + (f.mentor || 0) * 8)) f.rank = 2;
      else if (f.rank === 2 && f.age >= 19 && roll(14 + (f.mentor || 0) * 4)) f.rank = 3;
      if (f.rank > was) {
        const word = ["", preVillage(c) ? "fought in their first battle" : "graduated from the Academy", "made chunin", "made jonin"][f.rank];
        P(L, f.name + (c.age < 16 ? ", a child from your street, " : ", the child who used to follow you around, ") + word + ". They came to tell you first.", "e");
        if (f.bond >= 40) newsItem(c, f.name + " " + word + " in " + V + " this year. They credit " + c.name + ", who they have been following around since they were eight.", "THE VILLAGES");
        if (f.root) chron(c, { cat: "villages", cause: f.root, txt: f.name + " " + word + " in " + V + ". " + c.name + " taught them." });
        if (f.root && f.rank === 3) echo(c, "apprenticeCell", 6, { root: f.root, name: c.name, ap: f.name });
        if (f.rank >= 1 && f.bond >= FOLK_ROLES.apprentice.perk) P(L, f.name + " will fight on your side if there is a war.", "n");
      }
    }
    if (f.bond >= FOLK_ROLES[f.role].perk) {
      folkPerkCheck(c, L, f);
      if (f.role === "cook") c.health = cl(c.health + 6);
      if (f.role === "medic") c.health = cl(c.health + 8);
      if (f.role === "merchant") c.ryo += Math.round(rr(6000, 20000) * (1 + tier * 0.5));
      if (f.role === "guard") c.standing = cl(c.standing + 2);
      if (f.role === "elder") c.stats.int = cl(c.stats.int + 1);
      if (f.role === "teacher") { (c.kids || []).forEach((k) => { if (k.age >= 5) ask("teachKid", c, k, 2); }); (c.students || []).forEach((s) => { if (s.alive) lift(s, 2, studentAge(c, s), { by: power(c) }); }); }
    }
    if (!f.req && roll(40)) f.req = folkReqFor(c, f);
  });
  if (tier > (F.tier || 0)) {
    F.tier = tier;
    P(L, ["", "People in your street have begun to say hello to you first.", "People in " + V + " talk about you when you walk into a room.", "Everybody in " + V + " knows your name now."][tier], "n");
  }
  if (tier >= 3 && !F.fest) {
    F.fest = c.year;
    addTitle(c, "Pride of " + V);
    P(L, V + " held a festival in your honor. You were away and heard about it afterwards.", "e");
    const ftxt = V + " held a festival day this year for " + c.name + ". Every stall on the main street was named after something they did.";
    const root = chron(c, { cat: "villages", big: true, line: c.name, txt: ftxt });
    newsItem(c, ftxt, "THE VILLAGES", true);
    echo(c, "festival", 10, { root, name: c.name, V });
  }
}
