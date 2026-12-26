/* What a village cares about now, in this life. It begins with the three values in data/customs.js, and it can change until nobody recognizes it.
     c.ethos          { [village]: { Compassion: -12, ... } }   how far each value has moved, from -80 to 80. It goes on to the heir
     scoresOf(c, v)   every value with a number: where the village began, plus what the clans that live there care about, plus what has moved
     caresOf(c, v)    the three strongest, as the pages show them. Without a life (creation) it is what the village began with
     styleOf(c, v)    how the village works: kind, paid, duty, need or strong. Contracts are the first to use it (systems/contract.js)
     move(c, v, { Compassion: -4 }, by)   something happened. by: how much weight the person who did it has
   Nothing here knows the name of a village: any of them can become any other. A rework of politics (Update 22) only has to call move() */
import { CULTURE } from "../data/customs.js";
import { CLANS } from "../data/villages.js";
import { VALUES } from "../data/customs.js";
import { onHeir, onYear } from "../systems/registry.js";

/* what the people of a clan bring along. A clan that is gone brings nothing */
export const CLAN_CARES = {
  Uchiha: ["Strength", "Secrecy"], Hyuga: ["Order", "Secrecy"], Senju: ["Compassion", "Community"], Uzumaki: ["Community", "Knowledge"], Nara: ["Knowledge", "Compassion"], Akimichi: ["Community", "Compassion"], Yamanaka: ["Secrecy", "Community"], Inuzuka: ["Community", "Freedom"], Aburame: ["Secrecy", "Duty"], Sarutobi: ["Community", "Duty"], Hatake: ["Duty", "Endurance"], Suisho: ["Craft", "Freedom"],
  Sabaku: ["Endurance", "Duty"], Kazekari: ["Craft", "Knowledge"], Akabane: ["Endurance", "Craft"], Yuki: ["Secrecy", "Endurance"], Hozuki: ["Strength", "Freedom"], Hoshigaki: ["Strength", "Duty"], Kaguya: ["Strength", "Freedom"], Terumi: ["Order", "Compassion"], Yotsuki: ["Strength", "Community"], Kurogane: ["Knowledge", "Duty"], Kazama: ["Freedom", "Trade"], Kamizuru: ["Order", "Craft"], Gansaku: ["Craft", "Strength"], Kanagi: ["Duty", "Endurance"], Doroki: ["Endurance", "Community"],
};
const BEGIN = [60, 50, 40], CLAN = 3;
const NAMES = Object.keys(VALUES);
export function scoresOf(c, vid) {
  const S = Object.fromEntries(NAMES.map((n) => [n, 0])); ((CULTURE[vid] || {}).cares || []).forEach((v, i) => { S[v] += BEGIN[i]; }); if (!c) return S;
  const gone = (c.extinct || []).concat(c.broken || []); CLANS.forEach((k) => { if (k.v !== vid || gone.includes(k.n)) return; const own = k.n === c.clan && c.village === vid ? 1 + (c.clanStanding || 0) / 100 : 1; (CLAN_CARES[k.n] || []).forEach((v) => { S[v] += CLAN * own; }); });
  Object.entries((c.ethos || {})[vid] || {}).forEach(([v, n]) => { if (S[v] !== undefined) S[v] += n; }); return S;
}
export const caresOf = (c, vid) => { const first = (CULTURE[vid] || {}).cares || []; if (!c || !(c.ethos || {})[vid]) return first; const S = scoresOf(c, vid); return NAMES.slice().sort((a, b) => S[b] - S[a] || first.indexOf(b) - first.indexOf(a)).slice(0, 3); };
/* what it no longer cares about as much as it did */
export const lostCares = (c, vid) => { const now = caresOf(c, vid); return ((CULTURE[vid] || {}).cares || []).filter((v) => !now.includes(v)); };
export function styleOf(c, vid) {
  const S = scoresOf(c, vid), W = { kind: S.Compassion + S.Community * 0.5 + (S.Faith + S.Freedom) * 0.2, paid: S.Strength * 0.6 + S.Secrecy * 0.5 + S.Trade * 0.6, duty: S.Duty + S.Order * 0.6 + S.Faith * 0.3, need: S.Endurance + S.Craft * 0.5, strong: S.Strength * 0.9 + S.Knowledge * 0.5 };
  /* somebody who has stopped to care about others cannot work out of kindness */
  if (S.Compassion < 0) W.kind = 0; return Object.keys(W).sort((a, b) => W[b] - W[a])[0];
}
/* what a style is called where the page about a village says it */
export const STYLE = { kind: "Takes contracts to protect people, and attacks only those who have harmed others.", paid: "Takes every contract that is paid for, and does not ask who deserves what.", duty: "Keeps every agreement, whether the people who carry it out like it or not.", need: "Takes what it needs to get by, and argues about the rest.", strong: "Takes contracts that make others respect it, or that bring it something useful." };
export const weightOf = (c) => (c.rogue ? 0 : c.rank >= 6 ? 3 : c.rank >= 5 ? 1.6 : c.rank >= 4 ? 1 : 0.5) * (0.6 + (c.standing || 0) / 125);
export function move(c, vid, by, weight) { if (!vid || !CULTURE[vid]) return; const E = c.ethos || (c.ethos = {}), M = E[vid] || (E[vid] = {}); Object.entries(by).forEach(([v, n]) => { if (VALUES[v]) M[v] = Math.max(-80, Math.min(80, Math.round(10 * ((M[v] || 0) + n * (weight === undefined ? 1 : weight))) / 10)); }); }
/* decisions that are in the game already, in values */
export const DECREE_MOVES = { borders: { Trade: 12, Freedom: 6, Secrecy: -10 }, conscript: { Duty: 10, Compassion: -8 }, isolate: { Secrecy: 14, Trade: -12 }, registry: { Order: 12, Freedom: -10 }, academy: { Knowledge: 10, Compassion: 5 }, root: { Secrecy: 14, Strength: 8, Compassion: -14, Community: -8 }, works: { Community: 10, Craft: 6 }, tax: { Order: 6, Community: -10 } };
const AXES = { mercy: ["Compassion", 1], order: ["Order", 0.8], open: ["Freedom", 0.6], tradition: ["Faith", 0.7], force: ["Strength", 0.9] };
/* the questions that a council decides are counted in mercy, order, openness, tradition and force (world/minds.js) */
export function moveBy(c, vid, ph, weight) { const by = {}; Object.entries(ph || {}).forEach(([k, n]) => { const a = AXES[k]; if (!a) return; by[a[0]] = (by[a[0]] || 0) + n * a[1]; if (k === "mercy" && n < 0) by.Strength = (by.Strength || 0) - n * 0.6; if (k === "open" && n < 0) by.Secrecy = (by.Secrecy || 0) - n * 0.7; if (k === "open" && n > 0) by.Trade = (by.Trade || 0) + n * 0.5; }); move(c, vid, by, weight); }
/* old habits come back slowly if nobody keeps up a change: about half of it in 45 years */
onYear("what villages care about", (c) => { Object.values(c.ethos || {}).forEach((M) => { Object.keys(M).forEach((v) => { M[v] = Math.abs(M[v]) < 0.3 ? 0 : M[v] * 0.985; if (!M[v]) delete M[v]; }); }); });
onHeir("what villages care about", (old, nc) => { if (old.ethos) nc.ethos = JSON.parse(JSON.stringify(old.ethos)); if (old.ethosWas) nc.ethosWas = { ...old.ethosWas }; });
