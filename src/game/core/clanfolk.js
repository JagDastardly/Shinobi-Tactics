/* The people of your clan, as records that can be changed. They stand in c.clanMembers, and for a clan that you have made yourself in c.myClan.members. There is one list, and everybody gets it here.
     rosterOf(c, clan)    everybody on the list, the dead included. Without a clan: your own
     folkOf(c)            those of your own clan who are alive
     clanPerson(c, n)     one of them by name
     fightsFor(m)         somebody who can be sent into a fight
     captainsAt(c)        how many War Captains a clan of this size has
     asOf(c, m)           who that is to you, as in "War Captain of your clan"
   m: { name, gender, g, b, age, role, pw, alive, diedY, how, temper, rank, shin, trade, wed, par: [names], log, rel, st }.  Their lives are in systems/clanlife.js */
export const inClan = (c) => !!(c && c.clan && c.clan !== "Civilian-born" && c.clan !== "Otsutsuki");
export function rosterOf(c, clan) { const n = clan || (c && c.clan), mc = c && c.myClan; if (!n || n === "Civilian-born") return []; if (mc && mc.name === n) return mc.members || (mc.members = []); return (c.clanMembers || {})[n] || []; }
const live = (m) => !!m && !!m.name && m.alive !== false && !m.dead;
export const folkOf = (c) => (inClan(c) ? rosterOf(c).filter((m) => live(m) && m.name !== c.name) : []);
export const clanPerson = (c, n) => (inClan(c) && n && n !== c.name ? rosterOf(c).find((m) => m && m.name === n) || null : null);
export const fightsFor = (m) => live(m) && !m.st && !m.trade && (m.age || 0) >= 12 && m.role !== "Elder" && m.shin !== 0;
export const captainsAt = (c) => Math.max(2, Math.min(6, Math.round(folkOf(c).filter(fightsFor).length / 7)));
export const asOf = (c, m) => ((m.age || 0) < 12 ? "Child of your clan" : m.role === "Clan Head" ? "Head of your clan" : ["War Captain", "Warrior", "Elder"].includes(m.role) ? m.role + " of your clan" : "From your clan");
