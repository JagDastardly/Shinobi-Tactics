/* Things that are not obvious, said once, at the moment they matter.
   { id, ch: skipped once this tutorial chapter is done, t: title, d: what to know, when: (g) => boolean }. g has c, modal, dest and bt. The first that applies is
   shown, so what matters most comes first. Which have been put away for good is ui/tips.jsx.
   To add one: add a line. Keep it to two sentences, about something the screen does not already say. */
import { hasTime } from "../core/time.js";
import { atWall, primeEnds } from "../core/growth.js";
import { STAT_KEYS } from "../core/helpers.js";
import { fightable } from "../combat/loadout.js";
import { canSign, habitSlots, techSlots } from "../core/slots.js";
import { edge } from "./natures.js";
import { MASTERIES } from "./masteries.js";
import { mastBlock } from "../systems/masteries.js";

const home = (g) => !g.modal && !g.bt && g.c.alive !== false; const grid = (g) => g.bt && g.bt.mode === "grid" && !g.bt.over; const duel = (g) => g.bt && g.bt.mode !== "grid" && !g.bt.over;
const walls = (c) => STAT_KEYS.filter(([k]) => atWall(c, k)).length;
export const HINTS = [
  { id: "moved23", t: "Some things have moved", d: "You began this life in an older version. The search box under More knows the old names, and the changelog says what is new.", when: (g) => home(g) && !g.c.from },
  { id: "report", t: "Something wrong or unclear?", d: "Press F8 at any time, or the small tab on the left edge. The game adds the version and what is going on, and you decide where the report goes.", when: (g) => home(g) && g.c.age >= 8 && (g.c.year - (g.c.birthYear || g.c.year)) >= 8 && g.c.rank >= 1 },
  /* fights */
  { id: "grid", ch: "fight", t: "Your turn", d: "Move and act once each, in either order, then choose which way to face. Hits from behind are harder and cannot be dodged, and high ground helps whoever has it.", when: (g) => grid(g) && g.bt.turn <= 2 },
  { id: "duel", ch: "fight", t: "Reading an opponent", d: "The line under their name is what they are about to do. Guard against a heavy blow, interrupt a technique while it is forming, and catch your breath when they do.", when: (g) => duel(g) && (g.bt.turn || 1) <= 2 },
  { id: "inspect", t: "Look properly at somebody", d: "Point at anybody to see what is on them and what it does. Press them and choose Inspect for the rest. The sharper your eye, the more you can tell about an enemy.", when: (g) => g.bt && !g.bt.over && g.bt.turn >= 2 },
  { id: "forming", t: "They are forming something big", d: "You have one turn. A technique that interrupts will stop it, and so will any release that beats it.", when: (g) => g.bt && !g.bt.over && g.bt.e && g.bt.e.weaving },
  { id: "held", t: "You are in an illusion", d: "It hurts every turn and makes you miss. Break it before it goes three layers deep.", when: (g) => g.bt && !g.bt.over && g.bt.p && g.bt.p.fx && g.bt.p.fx.held > 0 },
  { id: "nature", t: "Releases", d: "Fire beats Wind, Wind beats Lightning, Lightning beats Earth, Earth beats Water, and Water beats Fire. Techniques that are strong or weak against this opponent are marked.", when: (g) => g.bt && !g.bt.over && g.bt.e && g.bt.p && g.bt.e.nature && (g.bt.p.natures || []).some((n) => edge(n, g.bt.e.nature) !== 0) },
  { id: "composure", ch: "fight", t: "Composure", d: "Every hit wears it down. When it breaks they lose a turn, and everything lands a third harder.", when: (g) => g.bt && !g.bt.over && g.bt.e && g.bt.e.poise > g.bt.e.poiseMax * 0.4 },
  { id: "again", t: "They have seen that one", d: "Repeating a technique makes it weaker and easier to avoid. Alternate between a few.", when: (g) => g.bt && !g.bt.over && (g.bt.recent || (g.bt.p && g.bt.p.recent) || []).some((n, i, a) => a.indexOf(n) !== i) },
  /* the squad */
  { id: "squad", ch: "genin", t: "Your squad", d: "Whether a teammate comes on a mission depends on Trust and Respect. Both are on the Relationships tab, with what you can do about them.", when: (g) => home(g) && g.c.rank >= 2 && !g.c.rogue && !!g.c.cell && !g.c.cell.over },
  { id: "party", t: "Who goes with you", d: "You choose who comes on missions, and which techniques they bring. Family, old friends and former students can come too. It is on the mission board, under Change.", when: (g) => g.modal === "mission" && g.c.rank >= 2 && g.c.missions >= 2 },
  { id: "sore", t: "Somebody is unhappy with you", d: "A teammate is holding something against you. Open them on the Relationships tab to ask what it is, or to make amends.", when: (g) => home(g) && !!g.c.cell && (g.c.team || []).some((p) => p.alive !== false && p.f && p.f.s >= 20) },
  { id: "feud", t: "A family wants you to pay", d: "You do not have to wait for them. Family Feuds, under More, has everything you can do to end it.", when: (g) => home(g) && (g.c.vendettas || []).some((v) => !v.ended) },
  /* the year */
  { id: "year", ch: "year", t: "How a year works", d: "The dots at the top are your time: duty, training, people and spare. When they are gone, or whenever you like, advance the year.", when: (g) => home(g) && g.c.age >= 5 && g.c.actions > 0 },
  { id: "trained", t: "No Training actions left", d: "Training has its own share of the year, and yours is used. You may still have time for duty or people, and you get more training when the year turns.", when: (g) => g.c.age >= 5 && g.c.actions > 0 && !hasTime(g.c, "own") && home(g) },
  { id: "wall", ch: "school", t: "A limit", d: "Training alone will not take this any further. Breakthroughs do, and they come from what you do: missions, promotions, hard fights. Spend them under Character, in Skills.", when: (g) => g.c.age >= 6 && walls(g.c) > 0 && (home(g) || g.modal === "train") },
  /* what you carry */
  { id: "carry", ch: "name", t: "More techniques than places", d: "You know more techniques than you can bring to a fight. The best are chosen for you, or you can pick them yourself under Character, in Combat. The number grows with your rank.", when: (g) => home(g) && fightable(g.c).length > techSlots(g.c) },
  { id: "habits", t: "Battle Habits", d: "You have a place for one now: something that is always on in a fight. Choose which under Character, in Combat.", when: (g) => home(g) && habitSlots(g.c) > 0 },
  { id: "own", t: "A technique of your own", d: "You are good enough to take one technique you know, change what it does, and name it. It is Signature Technique, under Character, in Combat.", when: (g) => home(g) && canSign(g.c) && !g.c.sig },
  { id: "mastery", t: "More hours in the year", d: "Some techniques can be mastered until they give you time back. Shadow Clones are one. It is years of work, under Character, in Skills.", when: (g) => home(g) && g.c.age >= 14 && Object.keys(MASTERIES).some((id) => MASTERIES[id].can(g.c) && !mastBlock(g.c, id)) && !g.c.mast },
  /* the clan */
  { id: "paper", ch: "school", t: "Your releases", d: "The chakra paper has shown which elements your chakra can turn into. What each of them beats, and how to learn another one, is under Character, in Skills.", when: (g) => home(g) && g.c.age >= 8 && (g.c.natures || []).length > 0 && !g.c.canonId },
  { id: "keep", ch: "clan", t: "Something your clan keeps", d: "Your clan has something of its own, and once a year you decide something about it. It is on the Clan tab of the Character page.", when: (g) => home(g) && !!g.c.keep && g.c.keep.used === null },
  { id: "handover", t: "You can go on as your child", d: "One of your children is grown up. You can play on as them now, and stay in the family as an elder. It is at the bottom of the Relationships tab.", when: (g) => home(g) && g.c.age >= 45 && (g.c.kids || []).some((k) => !k.dead && !k.estranged && k.age >= 16) },
  /* a life */
  { id: "spec", t: "Your specialty", d: "It decides what you hit hardest with and gives you one thing nobody else has. Two Battle Habits come with it as you improve.", when: (g) => home(g) && !!g.c.specialty },
  { id: "hurt", t: "You are not well", d: "Health carries into fights, so going in hurt means starting hurt. The hospital treats injuries, and some of it mends by itself when the year turns.", when: (g) => home(g) && g.c.age >= 8 && g.c.health < 45 },
  { id: "clan", t: "A clan of your own", d: "Buy land, put up three buildings on it, and you can found a clan and design its bloodline. It starts with the house, on the family page.", when: (g) => home(g) && g.c.age >= 20 && !g.c.myClan && g.c.clan === "Civilian-born" && g.c.ryo >= 60000 },
  { id: "fade", t: "Past its best", d: "The body fades before the mind does. Training a skill in the year slows it.", when: (g) => home(g) && STAT_KEYS.some(([k]) => (g.c.stats[k] || 0) >= 30 && g.c.age >= primeEnds(g.c, k)) },
  { id: "heir", ch: "line", t: "It does not have to end with you", d: "When this life is over you can go on as one of your children. What you taught them and what you built goes with them.", when: (g) => home(g) && g.c.age >= 35 && (g.c.kids || []).some((k) => !k.dead && k.age >= 6) },
  { id: "rogue", t: "Outside the villages", d: "No village will heal you, pay you or promote you now. Work, shelter and company are on the road, under The Road.", when: (g) => home(g) && !!g.c.rogue },
  { id: "saves", t: "This saves by itself", d: "Every action is kept. You can hold several lives at once and take a copy out as a file, under More, in Lives and Saves.", when: (g) => home(g) && g.c.age >= 8 },
];
