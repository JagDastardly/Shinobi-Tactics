/* The five destinations, life stage, because of you */
import "../world/memory.js"; /* load order: keep this line first */
import { newsItem } from "../data/shinobi.js";
import { ECHOES, chron, chronById, echo, isAncestor, relOf } from "../world/chronicle.js";
import { shortTxt } from "../world/memory.js";
import { myClanWord, preVillage, warRole } from "../war/warroom.js";
import { villageExists } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { P, cl } from "../core/helpers.js";

/* ============================ V13: A LIFE WORTH LIVING ============================ */
/* The screen used to show every system at once. Now it asks what stage of life you are
   in and puts that first. This never removes anything: every action stays reachable from
   its destination and from More. It only decides what comes first. */
export function lifeStage(c) {
  if (!c) return "child";
  if (c.daimyoSeat) return "daimyo";
  if (c.retired) return "retired";
  if (c.akatsuki) return "akatsuki";
  if (c.rogue) return "rogue";
  /* the same test the game uses for whether you rule: the seat (or a village you founded), or the head of your clan before there were villages */
  if (((c.rank >= 6 || !!c.founded) && !c.retired) || (preVillage(c) && !c.retired && (c.clanRole === "Clan Head" || (c.myClan && c.myClan.headIsYou)))) return "kage";
  if (c.iron && c.iron.seated) return "arbiter";
  if (c.anbu) return "anbu";
  if (c.rank >= 4) return "jonin";
  if (c.rank === 3) return "chunin";
  if (c.rank === 2) return "genin";
  if (c.rank === 1) return "academy";
  return "child";
}

/* the four acts of a life, as the Home screen names them */
export function lifeChapter(c) {
  const s = lifeStage(c);
  if (s === "child" || s === "academy") return { n: "The Beginning", d: "Family, the Academy, first friends and first rivals." };
  if (s === "genin" || s === "chunin") return { n: "The Shinobi", d: "Missions, teammates, promotions and the choices that define you." };
  if (s === "kage" || s === "daimyo" || s === "arbiter" || s === "retired" || c.age >= 55) return { n: "The Legacy", d: "What you lead, who you raise, and what survives you." };
  return { n: "The Path", d: "Your own way now: a specialist, a leader, a missing-nin, or something stronger." };
}

export const healthWord = (h) => (h >= 80 ? "Healthy" : h >= 55 ? "Bruised" : h >= 30 ? "Hurt" : "Badly hurt");

export function repWord(c) {
  if (c.rogue) return c.infamy >= 80 ? "Feared" : c.infamy >= 55 ? "Notorious" : c.infamy >= 30 ? "Wanted" : "Unknown";
  return c.standing >= 85 ? "Revered" : c.standing >= 65 ? "Respected" : c.standing >= 40 ? "Trusted" : c.standing >= 20 ? "Known" : "Doubted";
}

/* the five places the whole game now lives */
export const DESTS = [["home", "Home", "home"], ["explore", "Explore", "compass"], ["character", "Character", "profile"], ["world", "World", "globe"], ["chronicle", "Chronicle", "scroll"]];

/* which destination each of the old hubs belongs to, so a hub opened from World only shows World's tabs */
/* a missing-nin's Explore is The Road */
export const destsOf = (c) => DESTS.map((d) => (d[0] === "explore" && c && c.rogue ? ["explore", "The Road", "bingo"] : d));

export const HUB_GROUP = { life: "character", people: "character", records: "chronicle", world: "world", politics: "world", society: "world", law: "world", power: "world" };

/* whether you have a real part in running the war, not only fighting in it */
export const warLeadOf = (c) => !!c.war && ["kage", "jonin", "anbu", "arbiter"].includes(warRole(c));

/* ---------- cause and effect ----------
   Every Chronicle entry can name the entry that caused it. These are the entries, from a
   given year on, whose chain of causes leads back to something you, or your line, did:
   the world's answer to it, not the deed itself. */
export const lineNames = (c) => [c.name].concat((c.lineage || []).map((h) => h.name), (c.ancestors || []).map((a) => a.name)).filter(Boolean);

export function becauseOf(c, since) {
  const names = lineNames(c);
  const byId = {};
  (c.chron || []).forEach((x) => { byId[x.id] = x; });
  const out = [];
  (c.chron || []).forEach((x) => {
    if (x.y < since || !x.cause) return;
    let p = byId[x.cause]; let root = null; const seen = {};
    while (p && !seen[p.id]) { seen[p.id] = 1; if (names.includes(p.line)) root = p; p = p.cause ? byId[p.cause] : null; }
    if (root) out.push({ x, root, mine: root.line === c.name });
  });
  return out.sort((a, b) => b.x.y - a.x.y || b.x.id - a.x.id);
}

/* how many things you or your line set going are still on their way */
export function echoesPending(c) {
  const names = lineNames(c);
  return (c.echoes || []).filter((e) => { const r = chronById(c, e.root || e.entry); return r && names.includes(r.line); }).length;
}

/* an echo speaks to you if it is yours, and to your family if it was your parent's */
export function echoSay(c, L, e, mine, theirs, k) {
  if (e.name === c.name) P(L, mine, k || "n");
  else if (theirs && isAncestor(c, e.name)) P(L, theirs, "n");
  else return;
  L[L.length - 1].echo = true;
}

/* the sentence that says why, without the newspaper shouting it first */
export const whyTxt = (t, n) => shortTxt(String(t || "").replace(/^[^a-z]{6,}?\.\s+/, ""), n || 110);

/* the turning points of a life leave something behind, years later */
export function milestoneTick(c, L) {
  if (c.alive === false || c.watching) return;
  const seat = lifeStage(c) === "kage";
  const M = c.v13m;
  /* a save from before this, or a new life, starts from where it is rather than inventing a past */
  if (!M || M.name !== c.name) { c.v13m = { name: c.name, rogue: !!c.rogue, seat, vid: c.village }; return; }
  if (c.rogue && !M.rogue && M.vid && villageExists(c, M.vid) && c.canonId !== "madara") {
    const root = chron(c, { y: c.year - 1, cat: "villages", line: c.name, big: true, txt: c.name + " left " + vName2(M.vid) + " and did not come back." });
    M.leftRoot = root;
    /* the root is dated to the year that just ended, so these land two and ten years after it */
    echo(c, "leftBehind", 1, { root, name: c.name, vid: M.vid });
    echo(c, "leftLong", 9, { root, name: c.name, vid: M.vid });
  }
  if (seat && !M.seat) {
    const place = c.founded ? c.founded.name : villageExists(c, c.village) ? vName2(c.village) : "the " + myClanWord(c) + " clan";
    const root = chron(c, { y: c.year - 1, cat: "villages", line: c.name, big: true, txt: c.name + " took the seat of " + place + " as " + c.rankName + "." });
    echo(c, "seatFive", 4, { root, name: c.name, vid: c.village, place, title: c.rankName });
    echo(c, "seatLegacy", 11, { root, name: c.name, vid: c.village, place, title: c.rankName });
  }
  M.rogue = !!c.rogue; M.seat = seat;
  if (!c.rogue) M.vid = c.village;
}

Object.assign(ECHOES, {
  /* you left: the village keeps your name, one way or another */
  leftBehind: (c, L, e) => {
    const V = vName2(e.vid);
    const txt = V + " has taken " + e.name + "'s name off the village roll.";
    chron(c, { cat: "villages", cause: e.root, txt });
    newsItem(c, txt, "THE VILLAGES");
    echoSay(c, L, e, "Word reached you from " + V + ": they have taken your name off the roll.", "Your " + (relOf(c, e.name) || "family") + "'s name is off " + V + "'s roll. People still ask you about it.", "b");
  },
  leftLong: (c, L, e) => {
    const V = vName2(e.vid);
    const back = e.name === c.name && !c.rogue;
    const txt = back
      ? "Ten years after " + e.name + " walked out of " + V + ", the village tells it as the story of how they came home."
      : "Ten years after " + e.name + " walked out of " + V + ", people there tell the story in a way that nobody who was there would recognize.";
    chron(c, { cat: "villages", cause: e.root, txt });
    echoSay(c, L, e, back ? "Ten years since you left " + V + ". They tell it now as the story of how you came home." : "Ten years since you left " + V + ". People there tell the story in a way that you would not recognize.", txt);
  },
  /* the seat: what the village makes of you, and then what it cannot remember being without */
  seatFive: (c, L, e) => {
    const st = c.world && c.world.stability ? c.world.stability[e.vid] : null;
    const good = st != null ? st >= 55 : c.standing >= 60;
    const txt = "Five years into " + e.name + "'s time as " + e.title + ", " + e.place + " is " + (good ? "in a better state than before." : "restless, and the council complains openly.");
    chron(c, { cat: "villages", cause: e.root, big: !good, txt });
    newsItem(c, txt, "THE VILLAGES", !good);
    if (e.name === c.name && lifeStage(c) === "kage") { P(L, "It is your fifth year as " + e.title + ", and " + e.place + " is " + (good ? "in a better state than before." : "restless. The council complains openly."), good ? "g" : "b"); L[L.length - 1].echo = true; c.standing = cl(c.standing + (good ? 2 : -3)); }
  },
  seatLegacy: (c, L, e) => {
    const txt = "The children born the year " + e.name + " took the seat of " + e.place + " start at the Academy this year. They have never known another " + e.title + ".";
    const still = e.name === c.name && lifeStage(c) === "kage";
    chron(c, { cat: "villages", cause: e.root, txt: still ? txt : "The children born the year " + e.name + " took the seat of " + e.place + " start at the Academy this year. They know the name from their lessons." });
    if (still) { P(L, "The children who were born in the year you took office start at the Academy this year. They have never known another " + String(e.title).split(" ").pop() + ".", "e"); L[L.length - 1].echo = true; }
  },
  /* a battle you won: the ground remembers it */
  battlefield: (c, L, e) => {
    const txt = "A memorial stands at " + e.site + ", ten years after the " + e.unit + " under " + e.name + " broke " + e.cmdr + "'s line there. Both sides bring flowers.";
    chron(c, { cat: "war", cause: e.root, big: true, txt });
    newsItem(c, txt, "HISTORY");
    echoSay(c, L, e, "They put up a memorial at " + e.site + ". Your name is on it, with the " + (e.lost || 0).toLocaleString() + " of yours who did not come home.", "They put up a memorial at " + e.site + ". Your " + (relOf(c, e.name) || "family") + "'s name is on it.", "e");
  },
  /* the village honored you once, and kept doing it */
  festival: (c, L, e) => {
    const txt = e.V + " still keeps its festival day for " + e.name + ", after ten years. Most of the stalls are new, and the name on the banner is still the same.";
    chron(c, { cat: "villages", cause: e.root, txt });
    newsItem(c, txt, "THE VILLAGES");
    echoSay(c, L, e, e.V + " still has a festival day in your honor, after ten years. Most of the stalls are new, and your name is still on the banner.", e.V + " still keeps its festival day for your " + (relOf(c, e.name) || "family") + ". You were taken to it as a child.", "e");
  },
  /* the kid you taught, grown */
  apprenticeCell: (c, L, e) => {
    const txt = e.ap + ", who learned from " + e.name + ", has a Genin cell of their own now, and teaches them the way they were taught.";
    chron(c, { cat: "villages", cause: e.root, txt });
    echoSay(c, L, e, e.ap + " has a Genin cell of their own now. You caught them teaching one of the kids your old throwing grip.", e.ap + " has a Genin cell of their own now. They tell their students about your " + (relOf(c, e.name) || "family") + ".", "e");
  },
});
