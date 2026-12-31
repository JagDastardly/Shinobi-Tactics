/* What a step that works by itself changes: which of the techniques you have prepared, for the pages of the trees (modals/trees.jsx).
     affects(c, s)   null when it has nothing to do with your own attacks, otherwise { on: [names], text, none: what is missing when there are none }
   One line for each kind of step. The test has to be the same one that the fight uses (tactics/steps.js, combat/rules.js): tests/affects.cjs compares the most important ones with a real fight */
import { movesOf } from "../combat/loadout.js";
import { aimOf } from "../tactics/shapes.js";
import { rolesOf } from "../data/skillRoles.js";

const blow = (m) => ["tai", "ken", "wep"].includes(m.kind), at = (m) => { try { return aimOf(m) || {}; } catch (e) { return {}; } }, area = (m) => at(m).a !== "one" && !["friend", "self"].includes(at(m).on), hits = (m) => (m.pow || 0) > 0, nats = (c) => (c.natures || []).length > 1;
const R = {
  edge: [(m) => blow(m) && at(m).a === "one" && at(m).r === 1, "Reaches one tile farther", "You have prepared no blow that reaches exactly one tile."],
  combo: [(m, c) => m.kind === "nin" && !!m.nature && nats(c), "Stronger after a different release", "It needs ninjutsu of two different releases."], suit: [(m, c) => m.kind === "nin" && nats(c), "Takes the best of your releases", "It needs ninjutsu, and more than one release."],
  scroll: [(m) => m.kind === "nin", "One of them is free in every fight, whichever comes first", "You have prepared no ninjutsu."], safe: [area, "Does not hurt teammates", "None of your techniques hits a whole area."],
  hitmove: [blow, "Lets you move one tile after a hit", "You have prepared no blow and no weapon technique."], pass: [(m) => rolesOf(m).includes("push"), "Pushes an enemy toward a teammate", "None of your techniques pushes anybody."],
  firstcut: [blow, "The first hit ignores a guard and does a third more", "You have prepared no blow and no weapon technique."], forged: [blow, "A tenth more damage", "You have prepared no blow and no weapon technique."], masterpiece: [blow, "A sixth more damage, also through a guard", "You have prepared no blow and no weapon technique."],
  blood: [hits, "Stronger against somebody who is bleeding", "You have prepared no attack."], again: [hits, "Lets you act again when it knocks somebody out", "You have prepared no attack."], track: [hits, "Cannot be avoided by hiding", "You have prepared no attack."],
  conduct: [(m) => m.nature === "Lightning", "Jumps from enemy to enemy in water", "You have prepared no Lightning technique."], insight: [(m) => m.kind === "gen", "Afterward this enemy misses you more often", "You have prepared no illusion."],
};
/* steps that have no key of their own in data/trees.js */
const BY = { "Genjutsu:A2": [(m) => m.kind === "gen", "Has a second layer", "You have prepared no illusion."], "Chakra:B2": [(m) => (m.cost || 0) >= 30, "A teammate next to you pays half", "None of your techniques costs that much."], "Control:B1": [(m) => (m.cost || 0) > 0 && hits(m), "Half of the chakra comes back when it knocks somebody out", "You have prepared no technique that costs chakra."], "Control:B2": [(m) => (m.cost || 0) > 0 && hits(m), "Most of the chakra comes back when it misses", "You have prepared no technique that costs chakra."], "Control:M": [area, "Passes through teammates without harm", "None of your techniques hits a whole area."] };
/* what everybody can always do (tactics/battle.js) */ const STRIKE = { name: "Strike", kind: "tai", pow: 14, cost: 0, nature: null };
export function affects(c, s) {
  if (!s || typeof s.how !== "string" || !s.how.startsWith("always")) return null; const r = R[s.how.split(":")[1]] || BY[s.id]; if (!r) return null; const l = [STRIKE].concat(movesOf(c)).filter((m) => m && m.name && r[0](m, c));
  return { on: l.map((m) => m.name), text: r[1], none: r[2] };
}
export const AFFECTS = { R, BY };
