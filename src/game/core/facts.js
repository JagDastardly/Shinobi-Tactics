/* What has happened, kept so that people can talk about it. A line may only mention what is in here, or what is true of the life
   right now (docs/WRITING.md, 19).
     note(c, k, data)     writes one down: { k: kind, y: year, a: your age, ...data }
     seen(c, k, years)    the ones of a kind, newest first, no older than so many years
     placeOf(c)           a town or a road in your country, for something that happened outside the walls. townOf(village) a place where people live
   Kinds: job (pl, who, t, r) · jobs (pl, n, to) · hurt (pl, who) · kill (who, first, n) · death (who, how) · wed (who) · born (who) · rank (to) · broke (who) ·
   kept (who) · spared (who) · refused (what) · fed (who) · taught (who, what) · hostage (who, where) · rescue (who) · dog (who, what) */
export const PLACES = {
  konoha: ["Tanzaku", "Shukuba", "Otafuku", "the Naka river", "the southern post road", "Hikage pass", "the Tani border", "Degarashi harbor"],
  suna: ["the salt road", "the Kagero wells", "the eastern dunes", "Karekawa", "the glass flats", "Roran", "the canyon post", "the Sasori springs"],
  kiri: ["Kasumi harbor", "the outer islands", "Nagi strait", "the lighthouse at Uzu", "Jiro island", "the mangrove road", "Moya village", "the northern reef"],
  kumo: ["the Genbu ridge", "the Tetsuno mines", "the cable bridge", "Raiko pass", "the terraces at Inazuma", "the northern pines", "Hibari village", "the cloud road"],
  iwa: ["the quarry at Doto", "Kikyo pass", "the red canyon", "Ganseki village", "the old mine tunnel", "Tsuchi ford", "the western wall", "Hokori post"],
  /* the bridges Kannabi and Tenchi are in the Land of Grass in the series as well */
  kusa: ["Kannabi bridge", "the Tenchi bridge", "Kayano", "the tall grass", "the mushroom woods", "Susuki ford", "Ogihara"],
  ame: ["Shigure", "Amagasa", "the iron bridge", "the flooded fields", "Tsuyu pass", "the pipe road", "the old front line"],
  taki: ["Takitsubo", "Mizuochi", "the lower falls", "the rope bridge", "the moss stairs", "Kawase ford", "the north gorge"],
  oto: ["Suzuna", "Tanbo", "the rice fields at Inaho", "the bell road", "Fue pass", "the border woods", "the old mill"],
  uzu: ["Shiomi", "Isobe", "the shrine on the cliff", "the red bridge", "the salt gardens", "the reef lights", "the western bay"],
  yuki: ["Shirasato", "Yukimi", "the frozen lake", "Tsurara pass", "the coal mine", "the glacier", "the sledge road"],
  yu: ["Yunohana", "Yumoto", "the steam road", "the sulfur hills", "the lantern stairs", "the border inn", "the lower springs"],
};
/* a village that somebody has made has no list of its own */
const PLAIN = ["the lower town", "the market town", "the old crossing", "the border village", "the upper pass", "the river road"];
/* where people live, for everything that needs a well, a market or a roof */
export const TOWNS = { konoha: ["Tanzaku", "Shukuba", "Otafuku", "Degarashi harbor"], suna: ["Kagero", "Karekawa"], kiri: ["Kasumi harbor", "Moya village", "Nagi"], kumo: ["Hibari village", "Raiko", "Tetsuno"], iwa: ["Ganseki village", "Hokori", "Doto"], kusa: ["Kayano", "Ogihara"], ame: ["Shigure", "Amagasa"], taki: ["Takitsubo", "Mizuochi"], oto: ["Suzuna", "Tanbo"], uzu: ["Shiomi", "Isobe"], yuki: ["Shirasato", "Yukimi"], yu: ["Yunohana", "Yumoto"] };
const KEEP = 170;
/* these are what a life is told by, so they are never thrown away */
const BIG = ["kill", "death", "wed", "born", "rank", "broke", "hostage", "rescue"];
const draw = (l) => l[Math.floor(Math.random() * l.length)];
export const placeOf = (c) => draw(PLACES[c.village] || (c.village ? PLAIN : PLACES.konoha)), townOf = (vid) => draw(TOWNS[vid] || PLAIN.slice(0, 2));
/* the country in which a place lies, or null */
export const VILLAGE_OF_PLACE = (pl) => (pl ? Object.keys(PLACES).find((v) => PLACES[v].includes(pl)) || Object.keys(TOWNS).find((v) => TOWNS[v].includes(pl)) || null : null);
/* A long life has hundreds of missions and fights. They are kept in few lines: the people you killed in one year are one entry with a
   number (n), and missions that are older than ten years are one entry for each place (k: "jobs"). Before 22 they pushed out weddings and
   childhood, because the oldest entry went first when there was no room left */
const sameYear = (F, y) => F.find((x) => x.k === "kill" && x.y === y && !x.first);
export function fold(c) {
  const F = c.facts || [], out = [], year = {}, road = {};
  F.forEach((x) => {
    if (x.k === "kill" && !x.first && x.y < c.year) { const q = year[x.y]; if (q) { q.n = (q.n || 1) + (x.n || 1); return; } out.push((year[x.y] = x)); return; }
    if ((x.k === "job" && x.pl && c.year - x.y > 10) || x.k === "jobs") { const q = road[x.pl]; if (q) { q.n += x.n || 1; q.to = Math.max(q.to, x.to || x.y); return; } out.push((road[x.pl] = { k: "jobs", y: x.y, a: x.a, pl: x.pl, n: x.n || 1, to: x.to || x.y })); return; }
    out.push(x);
  });
  c.facts = out; return out;
}
export function note(c, k, data) {
  let F = (c.facts = c.facts || []); const e = { k, y: c.year, a: c.age, ...(data || {}) };
  if (k === "kill" && !e.first) { const q = sameYear(F, c.year); if (q) { q.n = (q.n || 1) + 1; return q; } }
  F.push(e); if (F.length > KEEP) F = fold(c);
  if (F.length > KEEP) { let i = F.findIndex((x) => !BIG.includes(x.k)); if (i < 0) i = F.findIndex((x) => x.k === "kill" && !x.first); F.splice(i >= 0 ? i : 0, 1); } return e;
}
export const seen = (c, k, years) => (c.facts || []).filter((x) => x.k === k && (years === undefined || c.year - x.y <= years)).reverse();
export const lastOf = (c, k, years) => seen(c, k, years)[0] || null;

const alive = (p) => !!p && p.alive !== false && !p.dead;
const names = (l) => (l || []).filter(alive).map((p) => p.name);
/* most of it is written down here, in one place, by looking at what an action changed */
export function compare(was, c) {
  if (!was || was.name !== c.name) return; const job = c.jobNow || {};
  if ((c.missions || 0) > (was.missions || 0)) { const who = (c.party && c.party.length ? c.party : names(c.team)).slice(0, 3).filter((n) => typeof n === "string"); note(c, "job", { pl: job.pl || placeOf(c), who, t: job.t || null, r: job.r || null }); }
  c.jobNow = null;
  if ((c.kills || 0) > (was.kills || 0)) note(c, "kill", { who: job.foe || null, first: !(was.kills || 0) });
  if ((c.rank || 0) > (was.rank || 0) && c.rank >= 2) note(c, "rank", { to: c.rankName, r: c.rank });
  if (c.spouse && (!was.spouse || was.spouse.name !== c.spouse.name)) note(c, "wed", { who: c.spouse.name });
  if ((c.kids || []).length > (was.kids || []).length) note(c, "born", { who: c.kids[c.kids.length - 1].name });
  const lost = (list, old, how) => { const now = new Set(names(list)); names(old).forEach((n) => { const p = (list || []).find((x) => x.name === n); if (!now.has(n) && p && (p.dead || p.alive === false)) note(c, "death", { who: n, how }); }); };
  lost(c.team, was.team, "squad"); lost(c.kids, was.kids, "child"); if (was.spouse && alive(was.spouse) && c.spouse && !alive(c.spouse)) note(c, "death", { who: was.spouse.name, how: "spouse" }); if (alive(was.sensei) && c.sensei && !alive(c.sensei)) note(c, "death", { who: c.sensei.name, how: "sensei" });
  ["f", "m"].forEach((k) => { const a = (was.parents || {})[k], b = (c.parents || {})[k]; if (alive(a) && b && !alive(b)) note(c, "death", { who: k === "f" ? "your father" : "your mother", how: "parent" }); });
}
