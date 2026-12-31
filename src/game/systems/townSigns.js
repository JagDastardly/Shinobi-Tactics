/* What stands in a village, and what it is called. Every building has a sign for everybody: for a child who cannot go in yet, and also behind the main menu.
     signsOf(c)          all places of the village of c in its year, as [{ k, n, d, why }]. why: when the door opens, as a part of a sentence: "as a Genin"
     townOf(c, open)     the same places, with what is open to this life (screens/life.jsx) in the place of what is not. Whatever is not open has closed: 1
   c is a life, or only { village, year } when somebody is just choosing where to be born. Where each place stands is in ui/plan.js (SLOTS) */
import { TT, rankLabel } from "../data/shinobi.js";
import { yearsOf } from "../core/building.js";
import { noDesk } from "../core/leads.js";
import { early } from "../core/oldwords.js";
import { slateHangs } from "./register.js";

const an = (t) => (/^[aeiou]/i.test(t) ? "an " : "a ") + t, SIX = "from the age of six";
export function signsOf(c) {
  const camp = (c.stage || yearsOf(c)) === "camp", whole = c.rank !== undefined, as = (n) => "as " + an((whole && rankLabel(c, n)) || ["", "Student", "Genin", "Chunin", "Jonin"][n]), born = c.clan && c.clan !== "Civilian-born", chief = whole && noDesk(c) ? "not while you rule the country" : "";
  const clan = c.myClan ? "The " + c.myClan.name : born ? "The " + c.clan : c.house ? "Your Land" : whole ? "Land of Your Own" : "The Clan Grounds";
  const l = [
    ["court", "The Daimyo's Court", "The daimyo rules the country and pays for the village.", as(3)],
    camp ? ["academy", "The Clan Yard", "The elders teach the children here how to fight.", SIX] : ["academy", "The Academy", "Children learn here what a shinobi has to know. The exam at the end makes them Genin.", SIX],
    camp ? ["tower", "The Clan Elders", "They decide who leads, and who goes to war.", as(2)] : ["tower", "The Kage's Office", "The Kage leads the village from here, and decides who is promoted.", chief || as(2)],
    camp ? ["desk", "The War Band", "Whoever fights for the clan meets here.", as(2)] : ["desk", "The Mission Desk", "People from the whole country bring their work here.", chief || as(2)],
    !camp && ["tribunal", "The Tribunal", "The court for shinobi who have broken the law.", as(3)],
    !camp && ["anbu", whole ? TT(c, "anbuName") : "ANBU Black Ops", "They work for the Kage, and nobody knows who they are.", "if they ask you"],
    !camp && ["prison", "The Prison", "People who have broken the law of the village are kept here.", "when somebody you know is in there"],
    ["train", camp ? "Training Yard" : "Training", "Posts, targets, and whoever is out there today.", "from the age of four"],
    ["hospital", "The Hospital", "The medics look after whoever is hurt.", "when you are hurt"],
    ["proving", "Practice Battles", "Two people fight here, and nobody gets hurt.", SIX],
    !camp && (c.students || (c.rank || 0) >= 4 ? ["students", "Your Students", "Three Genin to teach.", as(4)] : ["students", "The Team Bridge", "Genin meet their teacher here in the morning.", as(4)]),
    ["clan", clan, born || c.myClan ? "The houses of the clan, and everybody who belongs to it." : "The clans live here, and there is land that somebody can buy.", born || c.myClan ? SIX : as(2)],
    ["streets", "The Streets", "Here live the cook, the smith, the teacher and the others.", SIX],
    ["market", "The Market", "Equipment, medicine and scrolls.", SIX],
    ["realm", "Clan Relations", "Three of the clans that live here, and what they think of each other.", SIX],
    !camp && c.village === "kiri" && !c.founded && slateHangs(c) && ["register", "The Register", "The slate at the harbor, on which every Genin has a place.", as(2)],
    ["bounty", "The Bounty Station", "Rewards for people who are wanted.", chief || as(2)],
    ["hostile", "Hostile Operations", "Attacks on other people and villages begin here.", as(2)],
    ["beyond", "Beyond the Walls", "Other lands, other villages, and the map of all of it.", ""],
    ["border", "The Border", "Whoever wants to come into the country has to pass here.", chief || as(2)],
  ];
  return l.filter(Boolean).map(([k, n, d, why]) => ({ k, n: early(c, n), d: early(c, d), why }));
}
/* what has to happen, as a whole sentence */
export const doorLine = (p) => (!p.closed || !p.why ? "" : p.why.startsWith("not ") ? "Not" + p.why.slice(3) + "." : "You can go in " + p.why + ".");
const SAME = { academy: "school" };
export function townOf(c, open) {
  const used = [], l = signsOf(c).map((s) => { const p = open.find((x) => x.k === s.k || x.k === SAME[s.k]); if (p) { used.push(p); return p; } return { ...s, closed: 1, acts: [] }; });
  return l.concat(open.filter((p) => !used.includes(p)));
}
