/* Seals that protect the eyes of a clan. The one of the Hyuga is connected (systems/keeps/house.js, sealedEyes in systems/graft.js). The rest is a PROTOTYPE:
   any other clan with a dojutsu can work toward its own: the Uchiha, a clan somebody has founded, or a family that carries stolen eyes.
     family.eyeSeal = { kind, who, where, color, level: 1 to 3, command: true | false, y, by }
     person.eyeSealed = true | undefined      a seal is given to a person. It is not in the genes, only the eyes are
   What each kind does is said by three questions: what a thief gets, whether a relative can be given the eyes, and what it leaves on the person */
export const KINDS = {
  talisman: { n: "Talisman", d: "A slip of sealed paper, worn at the ear or behind the headband. Nobody can touch the eyes while it is worn.", need: 40, fuin: 20, thief: "all", worn: true, give: true, anger: 0, cost: "It can be taken off a body, and then the eyes can be taken too." },
  family: { n: "Family Seal", d: "The eyes only work for somebody who carries the same blood. Anybody else sees nothing with them.", need: 90, fuin: 45, thief: "blind", give: true, anger: 4, cost: "A husband or wife from another clan cannot be given the eyes either." },
  closing: { n: "Closing Seal", d: "The eyes are destroyed when the person who carries the seal dies.", need: 70, fuin: 35, thief: "none", give: false, anger: 8, cost: "Nobody can be given the eyes of a relative who has died, so a Mangekyo Sharingan cannot be saved with them." },
};
export const COMMAND = { n: "Command", d: "The head of the clan can cause pain through the seal, and shut the eyes for a day. This is what the Hyuga have done.", anger: 30, order: 25 };
export const WHO = { ask: ["Whoever Wants It", "Every adult decides alone. Some eyes stay without a seal.", 0], out: ["Everybody Who Goes on Missions", "It is given on the day somebody becomes a Genin.", 6], all: ["The Whole Family, With the Head", "Everybody carries it, and the head of the clan does too.", 3], side: ["Only the Side Family", "The main family stays without a seal, and gives the orders.", 28] };
export const WHERE = { brow: ["On the Forehead", "Everybody can see it, and thieves know what it means. A headband covers it."], neck: ["On the Back of the Neck", "Only the family knows about it, so it does not keep thieves away."], lid: ["Under the Eyes", "It is the strongest place, because it is the closest to the eyes. It also hurts the most when it is made."] };
const PLACE = { brow: { warn: 25, hold: 0 }, neck: { warn: 0, hold: 0 }, lid: { warn: 8, hold: 12 } }, cl = (n, a, b) => Math.max(a, Math.min(b, n));
/* the seal of the Hyuga in the same words, so that every system asks only once */
export const HYUGA = { kind: "closing", who: "side", where: "brow", color: "#3f7a5a", level: 3, command: true };
export const sealOf = (clan, family) => (family && family.eyeSeal) || (clan === "Hyuga" ? HYUGA : null);
/* may a family begin? fuin: the best Fuinjutsu in the family or of a teacher they pay, 0 to 100. Returns what is missing, in words */
export function missing(f, kind) { const K = KINDS[kind], l = []; if (!f.dojutsu) l.push("Your family needs a dojutsu."); if ((f.fuin || 0) < K.fuin) l.push(`Somebody in your family has to know Fuinjutsu to ${K.fuin}, or you pay a teacher from another clan.`); if (f.eyeSeal && f.eyeSeal.kind === kind && f.eyeSeal.level >= 3) l.push("This seal is already as good as it gets."); return l; }
/* how angry it makes the family, 0 to 100, on top of what is there */
export const angerOf = (s) => cl(KINDS[s.kind].anger + WHO[s.who][2] + (s.command ? COMMAND.anger : 0) + (s.where === "lid" ? 4 : 0), 0, 100);
/* does this person carry it? p: { main, genin, adult, wants, head } */
export const carries = (s, p) => !!s && (s.who === "all" || (s.who === "side" && !p.main) || (s.who === "out" && !!p.genin) || (s.who === "ask" && !!p.adult && !!p.wants));
/* chance in 100 that a thief who has the body breaks the seal first. thief: their Fuinjutsu, 0 to 100 */
export const breakOdds = (s, thief) => (KINDS[s.kind].worn ? 100 : Math.round(cl((thief || 0) * 0.6 - s.level * 12 - PLACE[s.where].hold, 0, 45)));
/* chance in 100 that a thief leaves somebody alone, because they can see that it is useless */
export const warns = (s) => (KINDS[s.kind].worn ? 0 : PLACE[s.where].warn + (s.where === "neck" ? 0 : s.level * 5));
/* what a thief gets. alive: taken from somebody who lives. blood: the thief belongs to the family. broke: the seal was broken first */
export function gets(s, sealed, o) { const x = o || {}; if (!s || !sealed || x.broke) return "eyes"; const K = KINDS[s.kind]; if (K.worn) return x.alive ? "none" : "eyes"; if (K.thief === "blind") return x.blood ? "eyes" : "blind"; return x.alive ? "eyes" : "none"; }
/* can a relative be given the eyes of somebody who has died? This decides about the Eternal Mangekyo Sharingan */
export const canGive = (s, sealed, blood) => !s || !sealed || (KINDS[s.kind].give && (s.kind !== "family" || !!blood));
/* clans that nobody plays begin on their own after eyes were stolen from them. It is slow, and most of them take what fits their ways. ways: { order, care } 0 to 100 */
export function ownWay(ways, stolen, years) { if (!stolen || years < 12 - Math.min(8, stolen * 2)) return null; const o = ways.order || 50, k = ways.care || 50; return { kind: k > 65 ? "family" : o > 60 ? "closing" : "talisman", who: o > 75 && k < 40 ? "side" : o > 60 ? "out" : k > 65 ? "all" : "ask", where: o > 60 ? "brow" : "neck", level: 1, command: o > 80 && k < 35 }; }
