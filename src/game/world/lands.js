/* The lands and their people */
import "./chronicle.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { newsItem } from "../data/shinobi.js";
import { chron } from "./chronicle.js";
import { orgStr } from "./organisations.js";
import { villageExists } from "./kagelines.js";
import { P, cl, pick, roll, rr } from "../core/helpers.js";
import { ask } from "../systems/registry.js";
import { there } from "./incidents.js";



/* ============================ THE LANDS ============================
   Every war in this game used to be fought on an empty map. There are people
   under it now: how many live in each country, how well they are doing, what
   things cost, what has run out, who has fled and where they went. None of it
   is a strategy layer. It is the part of the world that pays for everything
   the shinobi do, and it shows up in the prices, the paper and the Chronicle. */
export const LAND_POP = { konoha: 420, suna: 190, kiri: 260, kumo: 300, iwa: 280, uzu: 60, ame: 110, taki: 70, kusa: 90, yu: 80, yuki: 70, oto: 50 };

export const SHORTAGES = ["rice", "steel", "medicine", "salt", "paper", "lamp oil", "horses"];

export const SETTLEMENT_NAMES = ["New Hope", "Second Bridge", "the Ash Terraces", "Low Ford", "Willow Camp", "the Lantern Quarter", "Stonefield", "Nameless", "Kaede Hollow", "the Returners' Town", "Shiori Crossing", "the Well of Nine"];

export const landOf = (vid) => ((VILLAGES.find((v) => v.id === vid) || {}).land || "the border country");

export function landsInit(c) {
  const out = {};
  VILLAGES.forEach((v) => { out[v.id] = { pop: LAND_POP[v.id] || 80, prosper: rr(45, 62), price: 100, shortage: null, rebuild: 0, displaced: 0, peak: LAND_POP[v.id] || 80 }; });
  return out;
}

export const landAt = (c, vid) => (c.world && c.world.lands && c.world.lands[vid]) || null;

/* what the tower pays for a mission tracks what bread costs in the market */
export function landPayMult(c) {
  const Ld = landAt(c, c.village);
  return (Ld ? Math.max(0.85, Math.min(1.6, Ld.price / 100)) : 1) * (ask("clanPay", c) || 1) * (1 + ((ask("villageFx", c) || {}).pay || 0) / 100);
}

export const atWarWith = (c, vid) => ((c.world && c.world.wars) || []).filter((w) => w.years > 0 && (w.a === vid || w.b === vid)).map((w) => (w.a === vid ? w.b : w.a));

export const CIVIL_LINES = {
  war: ["A baker on the east road has started selling bread by weight instead of by the loaf.", "The schools in the border towns have closed. The teachers went north with the children.", "Every smith in the country is making arrowheads, and nobody can get a hinge mended.", "A woman at the gate asked you whether her son's unit was the one on the ridge. You did not know. She thanked you anyway.", "There are more funerals than priests this year. Some families have started doing their own."],
  shortage: ["There has been no {s} in the market for a month. People trade for it in doorways.", "The price of {s} doubled again. A merchant was beaten for hoarding it, and it turned out he had not been."],
  good: ["A teahouse has opened on the corner where the old one burned down. The owner is the old owner's daughter.", "The harvest came in early and the festival ran three days instead of one.", "A merchant caravan from three countries away arrived in the market square, and half the village went just to look.", "The road crews finished the new bridge. Children have been daring each other to walk the railings."],
  rebuild: ["They are still rebuilding. Every morning there is the sound of saws before there is the sound of birds.", "A mason told you the new walls are better than the old ones. He did not look like he believed it."],
};

export function landsTick(c, L) {
  const W = c.world || (c.world = {});
  if (!W.lands) W.lands = landsInit(c);
  if (!W.refugees) W.refugees = [];
  if (!W.settlements) W.settlements = [];
  const live = VILLAGES.filter((v) => there(c, v.id) && !(c.razed || []).includes(v.name));
  const medics = orgStr(c, "medics"), monks = orgStr(c, "monks");
  VILLAGES.forEach((v) => {
    const Ld = W.lands[v.id] || (W.lands[v.id] = { pop: LAND_POP[v.id] || 80, prosper: 50, price: 100, shortage: null, rebuild: 0, displaced: 0, peak: LAND_POP[v.id] || 80 });
    if (!villageExists(c, v.id)) return;
    if ((c.razed || []).includes(v.name) && !Ld.burned) {
      Ld.burned = c.year; const lost = Math.round(Ld.pop * 0.4); Ld.pop -= lost; Ld.prosper = 15; Ld.rebuild = rr(8, 14); Ld.price = 160;
      W.refugees.push({ from: v.id, to: pickRefuge(c, v.id, live), n: lost, year: c.year });
    }
    const foes = atWarWith(c, v.id).concat(c.war && c.village === v.id ? ["you"] : []);
    if (foes.length) {
      Ld.prosper = cl(Ld.prosper - rr(3, 7));
      Ld.price = Math.min(260, Ld.price + rr(4, 10));
      const flee = Math.round(Ld.pop * rr(2, 5) / 100 * (medics >= 60 ? 0.7 : 1));
      if (flee > 0) {
        Ld.pop -= flee; Ld.displaced += flee;
        const to = pickRefuge(c, v.id, live);
        const ex = W.refugees.find((r) => r.from === v.id && r.to === to && !r.settled && c.year - r.year < 3);
        if (ex) ex.n += flee; else W.refugees.push({ from: v.id, to, n: flee, year: c.year });
        if (v.id === c.village && c.war && L) P(L, "The war that your village is fighting has driven " + (flee * 1000).toLocaleString() + " people out of the " + v.land + " this year" + (to ? ", most of them into the " + landOf(to) : "") + ".", "b");
      }
      if (!Ld.shortage && roll(30)) {
        Ld.shortage = pick(SHORTAGES);
        chron(c, { cat: "villages", txt: "A shortage of " + Ld.shortage + " in the " + v.land + ", brought on by the war." });
        if (v.id === c.village) newsItem(c, "There is no " + Ld.shortage + " to be had in the " + v.land + ". The Kage's office has asked families not to hoard.", "THE VILLAGES");
      }
    } else {
      Ld.prosper = cl(Ld.prosper + (Ld.prosper < 70 ? rr(1, 3) : 0));
      Ld.price = Math.max(90, Ld.price - rr(2, 5));
      if (Ld.shortage && roll(40)) { if (v.id === c.village && L) P(L, "There is " + Ld.shortage + " in the market again. People queued anyway, out of habit.", "n"); Ld.shortage = null; }
      if (Ld.pop < Ld.peak) Ld.pop += Math.max(1, Math.round(Ld.pop * 0.01));
    }
    if (Ld.rebuild > 0) { Ld.rebuild -= 1; Ld.prosper = cl(Ld.prosper + 2); if (Ld.rebuild === 0) chron(c, { cat: "villages", txt: "The rebuilding of " + v.name + " is finished, " + (c.year - (Ld.burned || c.year)) + " years after it burned." }); }
    const tr = ((c.iron && c.iron.treaties) || []).filter((t) => !t.broken && (t.a === v.id || t.b === v.id)).length;
    if (tr) Ld.prosper = cl(Ld.prosper + tr);
    if (W.stability) W.stability[v.id] = cl((W.stability[v.id] || 50) + (Ld.prosper >= 65 ? 1 : Ld.prosper <= 25 ? -1 : 0));
    if (v.id === c.village && c.vil && c.vil.prosperity != null) c.vil.prosperity = cl(c.vil.prosperity + (Ld.prosper > c.vil.prosperity ? 1 : Ld.prosper < c.vil.prosperity ? -1 : 0));
  });
  /* the ones who never went home */
  W.refugees.forEach((r) => {
    if (r.settled || c.year - r.year < (r.wait || (r.wait = rr(8, 14)))) return;
    r.settled = c.year;
    const to = r.to && W.lands[r.to] ? r.to : null;
    const back = Math.round(r.n * (monks >= 60 ? 0.5 : 0.3));
    if (W.lands[r.from]) { W.lands[r.from].pop += back; W.lands[r.from].displaced = Math.max(0, W.lands[r.from].displaced - r.n); }
    const stay = r.n - back;
    if (stay < 3 || !to) return;
    const nm = pick(SETTLEMENT_NAMES.filter((x) => !W.settlements.some((s) => s.name === x))) || "the new town";
    W.settlements.push({ name: nm, land: landOf(to), in: to, from: r.from, pop: stay, founded: c.year });
    W.lands[to].pop += stay;
    chron(c, { cat: "villages", big: true, txt: "The refugee population from the " + landOf(r.from) + " has established a new settlement, " + nm + ", in the " + landOf(to) + ". " + (stay * 1000).toLocaleString() + " people live there." });
    newsItem(c, (stay * 1000).toLocaleString() + " people who fled the " + landOf(r.from) + " " + (c.year - r.year) + " years ago have founded a town of their own in the " + landOf(to) + ". They are calling it " + nm + ".", "THE VILLAGES", true);
  });
  W.refugees = W.refugees.filter((r) => !r.settled || c.year - r.settled < 20);
  /* ordinary life, where you live */
  const home = W.lands[c.village];
  if (home && L && c.age >= 8 && roll(16)) {
    const pool = home.rebuild > 0 ? CIVIL_LINES.rebuild : home.shortage ? CIVIL_LINES.shortage : atWarWith(c, c.village).length || c.war ? CIVIL_LINES.war : home.prosper >= 60 ? CIVIL_LINES.good : null;
    if (pool) P(L, pick(pool).replace("{s}", home.shortage || "anything"), "n");
  }
}

export function pickRefuge(c, from, live) {
  const ok = (live || []).filter((v) => v.id !== from && !atWarWith(c, v.id).length);
  if (!ok.length) return null;
  return ok.sort((a, b) => ((landAt(c, b.id) || {}).prosper || 50) - ((landAt(c, a.id) || {}).prosper || 50))[0].id;
}

/* what the people of a land do for a living, which shifts with the times */
export function landTrades(Ld, war) {
  const base = { Farmers: 46, Merchants: 12, Craftsmen: 14, Smiths: 4, Doctors: 2, Teachers: 3, Couriers: 3, "Tavern keepers": 3, Labourers: 13 };
  if (war) { base.Smiths += 6; base.Doctors += 2; base.Merchants -= 5; base.Farmers -= 3; }
  if (Ld.prosper >= 65) { base.Merchants += 5; base.Teachers += 2; base.Labourers -= 5; }
  if (Ld.rebuild > 0) { base.Labourers += 8; base.Craftsmen += 4; base.Merchants -= 4; }
  const tot = Object.values(base).reduce((a, b) => a + b, 0);
  return Object.entries(base).map(([k, v]) => [k, Math.round((v / tot) * 100)]);
}
