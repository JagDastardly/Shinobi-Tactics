/* How far a clan has come, what that opens, and what the world remembers. Pure functions, without drawing and without a save.

   DEVELOPMENT. A clan has points. Each step counts only once. They grow slowly by themselves, faster if the clan is doing well,
   and by everything that somebody in the clan does for the first time. Five levels follow from the points, and the level decides which steps can be learned.
   It is the same for every clan, so the power of the world rises with the ages, as it does in the story. */
export const LEVELS = [
  { g: "D", n: "Family Secret", at: 0, rank: "Genin", d: "What the clan can do is passed from parent to child. You can learn its first step, the first step of each style, and one kind of work that it does." },
  { g: "C", n: "Clan Style", at: 20, rank: "Chunin", d: "Enough people know it to learn from each other. You can learn the second step of each style and the other kind of its work, and the clan can take over a technique that you made." },
  { g: "B", n: "Clan School", at: 45, rank: "Jonin", d: "It is written down and taught. You can learn the mastery." },
  { g: "A", n: "Famous Clan", at: 76, rank: "Jonin", d: "Other countries have heard of it. The clan can take over a second technique of yours. In a later update, every step gets a second form." },
  { g: "S", n: "Legend", at: 115, rank: "Jonin", d: "The great clans get here around 1080, and others hardly before 1100. The mastery has a great form, and people are afraid of what it can do." }];
export const levelOf = (points) => LEVELS.filter((l) => points >= l.at).length;
/* points a year, by how the clan is doing. The words are the ones the game already uses (data/realm.js) */
export const DRIFT = { "wiped out": 0, scattered: -0.25, waning: 0.12, steady: 0.3, strong: 0.42, thriving: 0.55 };
/* what counts, and each only the first time for each step or person. If nobody alive knows a step any more, it is gone, and whoever brings it back counts as the first again, but only after forty years, so that nobody lets a step be forgotten on purpose */
export const DEEDS = { first: { p: 3, d: "Somebody in the clan is the first to take a step" }, wrote: { p: 2, d: "A step is written down" }, taught: { p: 1, d: "A step is taught to somebody for the first time" }, own: { p: 4, d: "A technique of your own is taken up by three relatives" }, lost: { p: 6, d: "A lost style is found again" } };
export const START = { great: 22, other: 9 };
/* somebody who has finished what is open may try a step one level ahead of the clan. It takes twice as long and counts double, so nobody has to sit and wait */
export const AHEAD = { time: 2, worth: 2 };
/* level a step needs. key: s, a1, b2, m, w0, l1 and so on, as in the tree */
export const needs = (key) => (key === "s" || /^[a-h]1$/.test(key) || key === "w0" ? 1 : key === "m" ? 3 : /^[a-h][2-9]$|^w/.test(key) ? 2 : /^l/.test(key) ? 2 : 4);
/* how strong an ordinary Jonin and a rare one are in a year. Enemies follow this and never you, so getting better makes the world easier, and time makes it harder */
export const AGES = [[850, 1, 2], [890, 1.6, 3], [927, 2.2, 3.6], [960, 2.6, 4], [1001, 3.1, 4.6], [1060, 3.5, 5]];
export const normal = (y) => { let i = AGES.length - 1; while (i && AGES[i][0] > y) i--; const a = AGES[i], b = AGES[i + 1] || a, t = b === a ? 0 : (y - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };

/* WHAT THE WORLD REMEMBERS. Eight numbers from 0 to 100, kept from now on and shown nowhere. A later update can let a great danger grow out of the
   highest of them, so that it comes from what has happened in this world. up: what raises it. down: what lowers it. later: the kind of danger it could become */
export const STRAINS = {
  beasts: { d: "How many tailed beasts one power holds", up: "A village or an organization takes another beast", down: "A beast is set free, or its carrier is treated well", later: "Somebody gathers them all" },
  dead: { d: "How far forbidden techniques have spread", up: "Somebody uses one, or sells the scroll", down: "The scroll is sealed, or its user is judged", later: "People who died come back and do not belong to themselves" },
  thirst: { d: "How much chakra is stored, drained and sold", up: "Chakra is taken from people, land or animals", down: "Stores are opened, or a technique is given up", later: "Something under the ground begins to drink" },
  graves: { d: "How many people a war has left without a home", up: "A village falls, or orphans are left alone", down: "They are taken in", later: "An organization of people who want an end to the villages" },
  fear: { d: "How afraid people are of bloodlines", up: "A bloodline is used against civilians, or a clan attacks others and wins", down: "A clan heals, teaches or marries outside", later: "All villages hunt bloodlines together" },
  land: { d: "How much land has been ruined by battles", up: "A battle with S-rank techniques", down: "Somebody plants a forest or moves a river back", later: "Hunger, floods, and whole countries that move" },
  sky: { d: "How much has reached the people beyond the moon", up: "A stone tablet is read, or a very old power wakes", down: "The tablet is left where it is", later: "They come to take back what they planted" },
  crown: { d: "How far one country is ahead of the others", up: "It wins a war, or its village knows much more", down: "It shares what it knows, or loses", later: "Everybody else goes to war against it" } };
export const strain = (s, k, n) => { s[k] = Math.max(0, Math.min(100, (s[k] || 0) + n)); return s; };
/* the danger that is closest, if one is close enough to have signs */
export const nearest = (s, from) => { const l = Object.entries(s).sort((a, b) => b[1] - a[1])[0]; return l && l[1] >= (from || 60) ? l[0] : null; };
