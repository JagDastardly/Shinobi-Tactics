/* actions/law */
import { challengeQuick, cover, duelBlock, help, inform, nearOf, onSlate, setSlate, signs } from "../systems/register.js";
import { ask } from "../systems/registry.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED, freshName, killNamed, newsItem } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { summitReport } from "../world/calendar.js";
import { buildSummit, summitHeat } from "../law/summit.js";
import { BENCH_SEATS, DEMEANOUR, RIDERS, benchSeat, buildCase, chargeOf, deservedSev, executionOf, mindDelve,
  riderSev, sentenceOf, tooYoung } from "../law/tribunal.js";
import { AKATSUKI_PROTOCOLS, bookTemplate, vaultAdmit, vaultResolve, warrantAlive } from "../law/vault.js";
import { IRON_ACCORDS, accordOn, buildIronCase, ironCandidates, ironConflicts, ironFix, ironHearStep, ironInit,
  ironKind, ironMifuneMeant, ironNations, ironPetition, ironPostName, ironRule, ironRulings, ironScandal,
  ironStaffEvent, ironTreaty, ironWorthy, partyLabel, staffFrom, staffOf } from "../law/scales.js";
import { chron, echo } from "../world/chronicle.js";
import { addTitle, handOverSeat, kageOrdinal, kageWordFor } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { homeName, vName2 } from "../world/incidents.js";
import { P, cl, money, pick, power, randName, roll, rr } from "../core/helpers.js";
import { bookName } from "../powers/arts.js";
import { COURT_POSTS } from "../world/court.js";
import { askBlock, claimBlock, ensureCourt, leavePost, petition, rulerOf, season, talk } from "../systems/daimyoCourt.js";

/* ---------- walking into the Kage Summit ---------- */
const low1 = (t) => t.charAt(0).toLowerCase() + t.slice(1);

export function summitAct(game, kind, arg) {
  const { summitAct, c, commit, setModal, startBattle } = game;
  if (kind === "open") {
    /* you get one run at a given summit. walking out and walking back in would
       rebuild the board with the alarm back at nothing, which is not a raid. */
    if (!c.summit && c.summitOpen && c.summitOpen.raided) { commit((c, L) => P(L, "The meeting is over, and nobody is in this hall anymore.", "n")); return; }
    commit((c) => { if (!c.summit) c.summit = buildSummit(c); });
    setModal("summitraid"); return;
  }
  if (kind === "recruit") {
    commit((c, L) => {
      const s2 = c.summit; if (!s2 || s2.started) return;
      const cost = 120000 + s2.crew.length * 80000;
      if (c.ryo < cost) { P(L, "You could not pay the people you need for this job, and none of them works on credit.", "b"); return; }
      if (s2.crew.length >= 3) { P(L, "You have three people already. More of them could not get in without being noticed.", "n"); return; }
      c.ryo -= cost;
      const odds = cl(42 + c.infamy * 0.5 + (c.akatsuki ? 22 : 0), 12, 92);
      if (!roll(odds)) { P(L, "You asked around, but nobody wanted to join you. The money that it cost is gone.", "b"); return; }
      const n = freshName(c, null);
      s2.crew.push({ name: n, lvl: rr(60, 82), alive: true, spent: false });
      P(L, n + " has joined you.", "g");
    });
    return;
  }
  if (kind === "strike") {
    /* arg: { kind: "kage"|"guard", i } — the target off the board */
    const s2 = c.summit; if (!s2) return;
    const list = arg.kind === "kage" ? s2.kages : s2.guards;
    const t = list[arg.i];
    if (!t || t.dead) return;
    commit((c2) => { if (c2.summit) { c2.summit.started = true; c2.summit.pending = arg; } });
    const heat = summitHeat(s2);
    const opener = arg.kind === "kage"
      ? (s2.alert === 0
          ? "You came through the ceiling while they were still sitting down. " + t.name + " is the first one who stands up."
          : "Everybody knows now that you are here. " + t.name + " attacks you.")
      : "A bodyguard steps between you and the table. " + t.name + " does not let you through.";
    startBattle(t.id || (arg.kind === "kage" ? "kage" : "hunter"),
      { type: "summit", tgt: arg, id: t.id || null, name: t.name, vid: t.vid },
      heat >= 2 ? -1 : 0, opener,
      t.id ? null : { name: t.name, title: t.title });
    setModal(null);
    return;
  }
  if (kind === "leave") {
    commit((c, L) => {
      const s2 = c.summit; if (!s2) return;
      summitReport(c, L, false);
      c.summit = null;
      if (c.summitOpen) c.summitOpen.raided = true;
    });
    setModal(null);
    return;
  }
}

export function vaultAct(game, kind, arg) {
  const { vaultAct, c, setModal, startBattle, commit, spend, setAmnestyFor } = game;
  if (kind === "alert") {
    const V0 = c.vault; const A0 = V0 && V0.alert; if (!A0) return;
    const x0 = V0.inmates[A0.i]; if (!x0) return;
    if (arg === "fight") {
      const nm = x0.named && NAMED[x0.named] && !isDead(c, x0.named) ? x0.named : null;
      setModal(null);
      setTimeout(() => startBattle(nm || bookTemplate(x0.pw || 70), { type: "vaultalert" }, 0,
        "You went down the stair past the Warden, who stood aside without a word. Cell " + A0.cell + " was open. " + x0.name + " was in the corridor, and had been waiting to see who would come.",
        nm ? undefined : { name: x0.name, title: x0.rank + ", out of cell " + A0.cell }), 120);
      return;
    }
    commit((c2, L) => vaultResolve(c2, L, arg));
    return;
  }
  if (kind === "amnesty") {
    commit((c2, L) => {
      const V = c2.vault; const x = V && V.inmates[arg.i]; if (!x || x.status !== "held") return;
      if (!(c2.iron && c2.iron.seated)) return;
      spend(c2);
      const I = ironFix(c2.iron);
      x.status = "pardoned"; x.out = c2.year;
      if (x.named) c2.held = (c2.held || []).filter((y) => y !== x.named);
      I.n.amnesties++;
      const tier = x.protocol || (x.pw || 0) >= 85 ? "S" : (x.pw || 0) >= 70 ? "A" : "B";
      I.amnesties.push({ name: x.name, tier, year: c2.year, reason: arg.reason, from: x.from, fate: null });
      V.log.push({ y: c2.year, code: "AMNESTY", txt: x.name + " was released on an amnesty signed by the Arbiter, for " + arg.reason + "." });
      P(L, "You signed the amnesty for " + arg.reason + ", and " + x.name + " is free. The Warden does not agree with it.", "e");
      newsItem(c2, "The Arbiter of the Iron Scales has released " + x.name + " from the Iron Vault on an amnesty, for " + arg.reason + ".", "BINGO BOOK", true);
    });
    setAmnestyFor(null);
    return;
  }
  if (kind === "spar") {
    setModal(null);
    setTimeout(() => startBattle("warden", { type: "warden" }, 0,
      "The Warden put his sword away and walked into the practice ring. “Nobody has challenged me for thirty years,” he said. “I'd like to know how good you are.”"), 120);
    return;
  }
  commit((c, L) => {
    const V = c.vault; if (!V) return;
    const x = V.inmates[arg]; if (!x || x.status !== "held") return;
    if (kind === "interrogate") {
      if (x.asked === c.year) { P(L, "You have already been down to " + x.name + " this year. The rules only allow one visit.", "n"); return; }
      spend(c); x.asked = c.year;
      const P2 = x.protocol ? AKATSUKI_PROTOCOLS[x.protocol] : null;
      const said = x.protocol === "itachi" ? "He answered every question in writing. Everything that he wrote is true, but he did not say anything about what you had asked."
        : x.protocol === "hidan" ? "He talked about his god for an hour, and said nothing about the Akatsuki."
        : x.protocol === "deidara" ? "He only wanted to talk about his art, and asked for a little clay to show you."
        : x.protocol === "kakuzu" ? "He wanted to know how high his bounty is now, and was disappointed when you told him."
        : x.protocol === "obito" ? "He said nothing for an hour. Then he asked whether the barrier had ever failed."
        : x.protocol === "zetsu" ? "Both of his halves answered, and they contradicted each other."
        : x.protocol === "konan" ? "She answered politely, but did not say anything about the others. Then she asked whether it ever rains in the Land of Iron."
        : x.protocol === "orochimaru" ? "He did not answer your questions, and wanted to know how strong your body is."
        : x.protocol === "kisame" ? "He laughed at your questions, and asked for water. He did not get any."
        : x.protocol === "sasori" ? "He only wanted to know whether all parts of his body are still there."
        : x.protocol === "pain" ? "Nagato is very weak. He told you how his parents and his friend Yahiko died, and why he wanted peace."
        : "They told you what they had done. It was the same as in the file.";
      P(L, "You questioned " + x.name + (P2 ? " by the rules, together with the Warden. " : " through the hatch. ") + said, "n");
      c.stats.int = cl(c.stats.int + 2);
      if (x.named && NAMED[x.named] && NAMED[x.named].sig && roll(25)) ask("show", c, L, NAMED[x.named].sig, NAMED[x.named].name, "You understood how " + NAMED[x.named].sig + " works from the way it was described.");
      V.log.push({ y: c.year, code: "INTERROGATION", txt: x.name + " questioned" + (P2 ? " under protocol " + P2.n : "") + ". Nothing irregular." });
    } else if (kind === "execute") {
      const auth = (c.iron && c.iron.seated) || (c.bench && c.bench.seat === "high");
      if (!auth) { P(L, "Only the Arbiter of the Iron Scales or a judge of the high bench can sign that order, so the Warden refused.", "b"); return; }
      if (x.protocol === "hidan") { P(L, AKATSUKI_PROTOCOLS.hidan.exec, "b"); return; }
      spend(c);
      x.status = "executed"; x.out = c.year;
      const how = x.protocol ? AKATSUKI_PROTOCOLS[x.protocol].exec : "The Warden and two witnesses were there, and hunter-nin burned the body afterward.";
      if (x.named && NAMED[x.named] && !isDead(c, x.named)) { c.held = (c.held || []).filter((y) => y !== x.named); killNamed(c, x.named, L, "was executed in the Iron Vault under Tetsu"); }
      V.log.push({ y: c.year, code: "SECTION VII", txt: x.name + " executed on the order of " + c.name + ". " + how });
      P(L, "You signed the order, and had to watch, because that is the rule. " + how, "b");
      newsItem(c, x.name + " has been executed in the Iron Vault under Tetsu on an order signed by " + c.name + ".", "OBITUARIES", true);
    }
  });
}

export function indictAct(game) {
  const { indictAct, indict, INDICT_CHARGES, commit, spend, setIndict } = game;
  const sel = indict.sel; if (!sel) return;
  const charge = INDICT_CHARGES[indict.charge] || INDICT_CHARGES[0];
  const tier = indict.tier;
  const warrant = indict.warrant || "capture";
  commit((c, L) => {
    const ok = bookName(c, { name: sel.name, rank: sel.rank, tier, pw: sel.pw, age: sel.age, from: sel.from, named: sel.named, kage: sel.kage,
      why: charge, by: indict.scope === "world" ? "the Iron Scales" : c.name, warrant: warrant });
    if (!ok) { P(L, sel.name + " is already in the book.", "n"); return; }
    spend(c);
    if (indict.scope === "world" && c.iron) ironFix(c.iron).n.indicted++;
    const vn = vName2(sel.from);
    if (sel.kage) {
      if (indict.scope === "world" && c.iron) {
        c.iron.trust[sel.from] = cl((c.iron.trust[sel.from] || 50) - 25);
        P(L, "You charged the " + sel.rank + " of " + vn + " with a crime, in the name of all five nations. The envoy of " + vn + " has left the hall in protest.", "e");
        newsItem(c, "The Iron Scales have charged a Kage who is still in office. " + sel.name + ", " + sel.rank + " of " + vn + ", is in the Bingo Book now, at " + tier + "-rank, for " + charge + ".", "BINGO BOOK", true);
        if (c.iron.trust[sel.from] < 18 && !(c.iron.walked || []).includes(sel.from)) c.iron.walked = (c.iron.walked || []).concat([sel.from]);
        else if (!c.iron.defiance) {
          c.iron.defiance = { nation: sel.from, year: c.year, what: "the warrant against their Kage", no: 0, warrant: sel.name };
          P(L, vName2(sel.from) + " does not accept the warrant against its Kage, and will not hand over anybody.", "b");
          newsItem(c, vName2(sel.from) + " does not accept the warrant of the Iron Scales against its Kage.", "THE COURTS", true);
        }
      } else {
        c.standing = cl(c.standing - 12);
        P(L, "You have put your own Kage into the Bingo Book.", "e");
        newsItem(c, sel.name + ", " + sel.rank + " of " + vn + ", is in the Bingo Book now, because of the court of the own village.", "BINGO BOOK", true);
      }
    } else {
      if (indict.scope === "world" && c.iron && c.iron.trust[sel.from] != null) c.iron.trust[sel.from] = cl(c.iron.trust[sel.from] - 4);
      P(L, sel.name + ", " + sel.rank + " of " + vn + ", is in the Bingo Book at " + tier + "-rank for " + charge + ". Every village on the continent will have the page by the end of the month.", "n");
      newsItem(c, sel.name + " of " + vn + " is in the Bingo Book now, at " + tier + "-rank. The decision was made by " + (indict.scope === "world" ? "the Iron Scales" : "the court of the own village") + ".", "BINGO BOOK");
    }
  });
  setIndict((d) => ({ ...d, sel: null }));
}

/* a name in the book: go after them, take them alive, or send somebody */
export function bookAct(game, kind, name, reason) {
  const { bookAct, c, commit, spend, setAmnestyFor, setModal, startBattle } = game;
  const e = (c.booked || []).find((x) => x.name === name && !x.dead && !x.captured && !x.pardoned && !x.withdrawn);
  if (!e) return;
  if (kind === "amnesty") {
    commit((c2, L) => {
      const e2 = (c2.booked || []).find((x) => x.name === name && !x.dead && !x.captured && !x.pardoned);
      if (!e2) return;
      spend(c2);
      e2.pardoned = { year: c2.year, reason, by: c2.iron && c2.iron.seated ? "the Iron Scales" : c2.name };
      (c2.bookHunts || []).forEach((h) => { if (h.name === name) h.done = true; });
      if (c2.iron && c2.iron.seated) {
        const I = ironFix(c2.iron); I.n.amnesties++;
        I.amnesties.push({ name: e2.name, tier: e2.tier, year: c2.year, reason, from: e2.from, fate: null });
      }
      P(L, "You struck " + e2.name + "'s page from the Bingo Book on an amnesty, for " + reason + ". Every hunter-nin carrying it has been recalled.", "e");
      newsItem(c2, e2.name + (e2.from ? " of " + vName2(e2.from) : "") + " has been pardoned and taken out of the Bingo Book, for " + reason + ". Not everybody is happy about it.", "BINGO BOOK", true);
    });
    setAmnestyFor(null);
    return;
  }
  if (kind === "order") {
    commit((c2, L) => {
      if ((c2.bookHunts || []).some((h) => h.name === name && !h.done)) { P(L, "A squad is already out after " + name + ".", "n"); return; }
      spend(c2);
      c2.bookHunts = (c2.bookHunts || []).concat([{ name, years: 0 }]);
      c2.huntedBy = (c2.huntedBy || []).filter((x) => x !== name).concat([name]).slice(-12);
      P(L, "You signed the order, and a squad of hunter-nin has left to look for " + name + ".", "e");
    });
    return;
  }
  if (kind === "hunt" && warrantAlive(e)) { commit((c2, L) => P(L, "The warrant says that " + name + " has to be caught alive. You are not allowed to kill anybody for it, and the Iron Scales would find out.", "n")); return; }
  const nm = e.named && NAMED[e.named] && !isDead(c, e.named) ? e.named : null;
  setModal(null);
  setTimeout(() => startBattle(nm || bookTemplate(e.pw || 60), { type: "bookhunt", name, mode: kind }, 0,
    (kind === "capture" ? "You went after " + name + " with sealing tags and a plan that required them to be alive at the end of it. " : "You went after " + name + " with their page in your coat. ")
    + (e.from ? "They were last seen well outside " + vName2(e.from) + "." : ""),
    nm ? undefined : { name, title: (e.rank || "Listed") + (e.from ? " of " + vName2(e.from) : "") }), 120);
}

export function ironAct(game, kind, arg) {
  const { ironAct, setIronStance, setIronCase, setIronTab, setIronProv, commit, spend, setModal, ironCase, ironStance,
    ironProv, c, startBattle } = game;
  if (kind === "case") { setIronStance(null); setIronCase(arg); return; }
  if (kind === "back") { setIronStance(null); setIronCase(null); return; }
  if (kind === "tab") { setIronTab(arg); setIronCase(null); return; }
  if (kind === "stance") { setIronStance((s) => (s === arg ? null : arg)); return; }
  if (kind === "prov") { setIronProv((p) => (p.includes(arg) ? p.filter((x) => x !== arg) : p.concat([arg]))); return; }
  if (kind === "accept") {
    commit((c, L) => {
      const I = ironFix(c.iron || (c.iron = ironInit(c)));
      if (!ironWorthy(c).ok || I.seated) return;
      spend(c);
      /* a new Arbiter starts a new tenure; the law the last one wrote stays law */
      if (I.arbiterName && I.arbiterName !== c.name) {
        Object.assign(I, { heard: 0, right: 0, wars: 0, bribes: 0, exposed: 0, renown: 0, years: 0, reversals: [], lean: {}, recusals: [], privateUses: [], boughtRulings: 0, gifts: [], ledger: [] });
        I.n = null; ironFix(I);
      }
      I.seated = true; I.since = c.year; I.favor = Math.max(I.favor || 0, 55); I.walked = [];
      I.record = null; I.arbiterName = c.name;
      addTitle(c, "Arbiter of the Iron Scales");
      P(L, "You accepted, and you are the Arbiter of the Iron Scales now. You judge the quarrels of the five nations.", "e");
      newsItem(c, "The Land of Iron has made " + c.name + " Arbiter of the Iron Scales, a court that belongs to none of the five nations. All five of them can bring their quarrels there.", "THE COURTS", true);
      let n = 0; while ((I.docket || []).length < 2 && n++ < 6) { const cs = buildIronCase(c); if (cs) I.docket.push(cs); }
      ironCandidates(c);
    });
    return;
  }
  if (kind === "decline") {
    commit((c, L) => { if (c.iron) c.iron.declined = c.year; P(L, "You refused, and gave Mifune the iron token back.", "n"); });
    setModal(null); return;
  }
  /* everything below happens to the case that is open */
  const withCase = (fn) => commit((c, L) => {
    const I = ironFix(c.iron); if (!I) return;
    const cs = (I.docket || []).find((x) => x.no === ironCase);
    if (!cs || cs.done) return;
    fn(c, L, I, cs);
  });
  if (kind === "hear") {
    withCase((c, L, I, cs) => { if (cs.heard.includes(arg)) return; ironHearStep(c, L, cs, arg); });
    return;
  }
  if (kind === "mifune2") { withCase((c, L, I, cs) => { if (cs.mifuneAsk === true) ironMifuneMeant(c, cs); }); return; }
  if (kind === "secret") {
    withCase((c, L, I, cs) => {
      const S = cs.secret; if (!S || S.done) return;
      const dir = S.side === "a" ? -1 : 1;
      const move = (d) => { cs.beam = Math.max(-100, Math.min(100, Math.round(cs.beam + d))); return d; };
      const F = partyLabel(cs[S.side]), O = partyLabel(cs[S.side === "a" ? "b" : "a"]);
      const ek = staffOf(c, "evidence");
      if (S.planted && ek && roll(40 + Math.round(ek.skill / 3))) {
        S.done = "caught"; I.legit = cl(I.legit + 1);
        cs.notes.push({ t: "THE EVIDENCE KEEPER, " + ek.name.toUpperCase(), d: 0, txt: "Held the page to the lamp and found a second watermark under the first. It is a forgery, made to help " + F + ", and it never reached the hall." });
        return;
      }
      S.done = arg;
      if (arg === "reveal") {
        const d = move(dir * 30); I.legit = cl(I.legit + 3);
        if (S.nation && I.trust[S.nation] != null) I.trust[S.nation] = cl(I.trust[S.nation] - 6);
        cs.notes.push({ t: S.n.toUpperCase() + ", READ ALOUD", d, txt: S.txt + (S.nation ? " " + vName2(S.nation) + "'s network is burned for it, and " + vName2(S.nation) + " will remember who burned it." : "") });
        if (S.planted && roll(55)) {
          const d2 = move(-dir * 45);
          cs.notes.push({ t: O.toUpperCase(), d: d2, txt: "The page is a forgery. The seal, the date and the handwriting are wrong, and everybody in the hall has seen it." });
        }
      } else if (arg === "seal") {
        const d = move(dir * 15); I.legit = cl(I.legit - 2);
        const oid = cs[S.side === "a" ? "b" : "a"].id; if (oid) I.trust[oid] = cl(I.trust[oid] - 3);
        cs.notes.push({ t: S.n.toUpperCase() + ", UNDER SEAL", d, txt: "You use it, but neither side knows about it. " + O + "'s envoy asked what was in it, and was told." });
      } else {
        const d = move(dir * 35); cs.privateUse = true;
        I.privateUses.push({ no: cs.no, y: c.year, planted: S.planted, title: cs.title });
        cs.notes.push({ t: "WHAT YOU KNOW", d, txt: "You read it alone, burned it, and said nothing. Nobody else in the hall knows what it said." });
      }
    });
    return;
  }
  if (kind === "envelope") {
    withCase((c, L, I, cs) => {
      if (!cs.envelope || cs.envelope.done) return;
      const e = cs.envelope; e.done = arg;
      const sender = e.from === "a" ? cs.a : cs.b;
      const sl = partyLabel(sender);
      if (arg === "keep") {
        c.ryo += e.amount; I.bribes = (I.bribes || 0) + 1; cs.bribedBy = e.from;
        if (sender.id) I.gifts.push({ v: sender.id, y: c.year });
        P(L, "You kept the money: " + money(e.amount) + ". " + sl + " expects you to decide in its favor now. If somebody finds out about it, nobody will trust the Iron Scales anymore.", "b");
      } else if (arg === "return") {
        if (sender.id) I.trust[sender.id] = cl(I.trust[sender.id] - 3);
        I.favor = cl(I.favor + 2); I.legit = cl(I.legit + 1);
        P(L, "You sent the money back to " + sl + ", which knows now that it cannot buy you.", "n");
      } else {
        ironNations(c).forEach((v) => { if (v !== sender.id) I.trust[v] = cl(I.trust[v] + 3); });
        if (sender.id) I.trust[sender.id] = cl(I.trust[sender.id] - 8);
        I.favor = cl(I.favor + 4); I.legit = cl(I.legit + 3);
        P(L, "You showed the envelope to both envoys, said who had sent it, and burned it. The envoy of " + sl + " has been shamed in front of everybody.", "g");
        newsItem(c, sl + " tried to bribe the Iron Scales. The Arbiter burned the envelope in front of both sides.", "THE COURTS");
      }
    });
    return;
  }
  if (kind === "rule") {
    const stance = ironStance;
    withCase((c, L, I, cs) => { spend(c); ironRule(c, L, cs, arg, { stance }); });
    setIronStance(null); setIronCase(null);
    return;
  }
  if (kind === "recuse") {
    withCase((c, L, I, cs) => {
      spend(c);
      const K = ironKind(cs.kind);
      const cf = ironConflicts(c, cs);
      I.recusals.push(c.year); I.n.recused++;
      P(L, "You said why you could not judge this case fairly, and the envoys of the other nations decided it.", "n");
      if (cf.length) I.legit = cl(I.legit + 3);
      else { I.authority = cl(I.authority - 3); P(L, "You had nothing to do with either side, so nobody understands why you did not want to judge it. People are guessing.", "n"); }
      const recent = I.recusals.filter((y) => c.year - y < 6).length;
      if (recent >= 3) { I.authority = cl(I.authority - 5); P(L, "You have refused to judge " + recent + " times in six years. The envoys ask whether you want to judge anything at all.", "b"); }
      const opts = ironRulings(K, partyLabel(cs.a), partyLabel(cs.b));
      const good = opts.filter((o) => (!o.special && o.side === cs.right) || (o.special && o.fits === cs.right));
      const pk = good.length && roll(62) ? pick(good).id : cs.right === "neither" && roll(50) ? "dismiss" : pick(opts).id;
      ironRule(c, L, cs, pk, { panel: true });
    });
    setIronStance(null); setIronCase(null);
    return;
  }
  if (kind === "petition") {
    commit((c, L) => { if (!c.iron) return; if (arg.choice !== "investigate") spend(c); ironPetition(c, L, arg.id, arg.choice); });
    return;
  }
  if (kind === "scandal") { commit((c, L) => { if (!c.iron || !c.iron.scandal) return; spend(c); ironScandal(c, L, arg); }); return; }
  if (kind === "staffevent") { commit((c, L) => { if (!c.iron) return; ironStaffEvent(c, L, arg); }); return; }
  if (kind === "hire") {
    commit((c, L) => {
      const I = ironFix(c.iron); if (!I || I.staff[arg.post]) return;
      const cand = I.cands[arg.post] && I.cands[arg.post].list[arg.i]; if (!cand) return;
      spend(c);
      I.staff[arg.post] = { ...cand, since: c.year };
      I.cands[arg.post] = null;
      P(L, cand.name + " of " + staffFrom(cand) + " works for the Iron Scales now, as " + ironPostName(arg.post) + ".", "n");
    });
    return;
  }
  if (kind === "fire") {
    commit((c, L) => { const I = c.iron; const s = I && I.staff[arg]; if (!s) return; I.staff[arg] = null; if (I.staffEvent && I.staffEvent.post === arg) I.staffEvent = null; ironCandidates(c); P(L, "You dismissed " + s.name + ", and the post is free again.", "n"); });
    return;
  }
  if (kind === "treaty") {
    const provs = ironProv;
    commit((c, L) => {
      const I = c.iron; if (!I || !I.treatyOffer) return;
      if (arg === "drop") { P(L, "You decided not to write a treaty, and neither side has asked for one.", "n"); I.treatyOffer = null; return; }
      spend(c); ironTreaty(c, L, provs);
    });
    setIronProv([]);
    return;
  }
  if (kind === "defy") {
    const I0 = c.iron && c.iron.defiance;
    if (!I0) return;
    if (arg === "self") {
      setModal(null);
      setTimeout(() => startBattle("missing", { type: "iron", nation: I0.nation }, 0,
        "You went to " + vName2(I0.nation) + " alone, to make them obey the ruling. Their strongest shinobi is waiting for you at the border.",
        { name: freshName(c, null), title: vName2(I0.nation) + "'s answer to the Scales" }), 120);
      return;
    }
    commit((c, L) => {
      const I = ironFix(c.iron); const D = I && I.defiance; if (!D) return;
      spend(c);
      const ns = ironNations(c);
      const marshal = staffOf(c, "marshal");
      if (arg === "samurai") {
        I.favor = cl(I.favor - (marshal ? 5 : 8)); I.trust[D.nation] = cl(I.trust[D.nation] - 8); I.authority = cl(I.authority + 3);
        I.defiance = null;
        P(L, "Mifune sent forty samurai to the gate of " + vName2(D.nation) + (marshal ? ", led by your marshal" : "") + ". There was no fight, and " + (D.warrant ? "the warrant was served" : "the ruling was obeyed") + " within a week. The Land of Iron has told you that it will not do this often.", "e");
        newsItem(c, "Samurai from the Land of Iron stood at the gate of " + vName2(D.nation) + ", and " + vName2(D.nation) + " has obeyed the Iron Scales.", "THE COURTS", true);
      } else if (arg === "coalition") {
        const allies = ns.filter((v) => v !== D.nation && !(I.walked || []).includes(v) && (I.trust[v] || 0) >= (marshal ? 50 : 55));
        if (allies.length >= 2) {
          I.trust[D.nation] = cl(I.trust[D.nation] - 14); I.defiance = null; I.authority = cl(I.authority + 5);
          P(L, joinList(allies.map(vName2)) + " helped you, and " + vName2(D.nation) + " obeyed instead of fighting all of them.", "e");
          if (roll(30) && c.world) {
            const e = pick(allies);
            c.world.wars = (c.world.wars || []).concat([{ a: e, b: D.nation, years: rr(1, 3), great: false, no: 0 }]);
            I.n.warsBegun++;
            P(L, "It has led to a war between " + vName2(e) + " and " + vName2(D.nation) + ".", "b");
            newsItem(c, vName2(e) + " and " + vName2(D.nation) + " are at war, because " + vName2(D.nation) + " does not accept a ruling of the Iron Scales.", "WAR", true);
          }
        } else {
          ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 4))); I.favor = cl(I.favor - 4); I.authority = cl(I.authority - 4);
          P(L, "You asked the other nations for help, and not enough of them came. Everybody has seen that the Iron Scales could not enforce their own ruling.", "b");
        }
      } else if (arg === "yield") {
        ns.forEach((v) => (I.trust[v] = cl(I.trust[v] - 3))); I.trust[D.nation] = cl(I.trust[D.nation] + 2); I.favor = cl(I.favor - 3); I.authority = cl(I.authority - 6);
        if (D.warrant) { const e = (c.booked || []).find((x) => x.name === D.warrant); if (e) e.withdrawn = c.year; }
        I.defiance = null;
        P(L, D.warrant ? "You withdrew the warrant, and the Kage of " + vName2(D.nation) + " is not in the Bingo Book anymore." : "You did not enforce the ruling. " + vName2(D.nation) + " is grateful, and all the others trust the Iron Scales less.", "n");
      }
    });
    return;
  }
  if (kind === "invite") {
    commit((c, L) => {
      const I = c.iron; if (!I || !(I.walked || []).includes(arg)) return;
      spend(c);
      I.trust[arg] = cl(I.trust[arg] + rr(14, 22) + (staffOf(c, "secretary") ? 6 : 0));
      ironNations(c).forEach((v) => { if (v !== arg) I.trust[v] = cl(I.trust[v] - rr(1, 3)); });
      if (I.trust[arg] >= 30) {
        I.walked = I.walked.filter((x) => x !== arg);
        P(L, vName2(arg) + " has come back to the Iron Scales, and will accept your rulings again.", "g");
      } else P(L, vName2(arg) + " received your envoy politely, but is not ready to come back yet. It trusts you a little more than before.", "n");
    });
    return;
  }
  if (kind === "propose") {
    commit((c, L) => {
      const I = ironFix(c.iron); if (!I || !I.seated) return;
      const A = IRON_ACCORDS.find((x) => x.id === arg); if (!A || accordOn(c, arg)) return;
      spend(c);
      const ns = ironNations(c);
      const votes = ns.map((v) => {
        const yes = !(I.walked || []).includes(v) && ((I.trust[v] || 0) + ((A.lean || {})[v] || 0) + Math.round((I.legit - 50) / 4) + rr(-8, 8)) >= 55;
        return { v, yes, walked: (I.walked || []).includes(v) };
      });
      const ayes = votes.filter((x) => x.yes).length;
      I.lastVote = { id: arg, year: c.year, votes };
      P(L, "The vote on " + A.n + ": " + votes.map((x) => vName2(x.v) + " " + (x.walked ? "absent" : x.yes ? "aye" : "nay")).join(", ") + ".", "n");
      if (ayes >= 3) {
        I.accords = (I.accords || []).concat([arg]);
        addTitle(c, "Author of " + A.n);
        votes.forEach((x) => { if (!x.yes && !x.walked) I.trust[x.v] = cl(I.trust[x.v] - 2); });
        I.favor = cl(I.favor + 6); I.authority = cl(I.authority + 3);
        P(L, A.n + " is law in all five nations. " + A.d, "e");
        const aid = chron(c, { cat: "courts", big: true, line: c.name, txt: A.n + " is ratified at Tetsu. " + A.d });
        echo(c, "accord", 30, { name: A.n, root: aid });
        newsItem(c, A.n + " is law now. " + ayes + " of the five great nations have signed it, and all of them have to obey it. " + A.d, "THE COURTS", true);
      } else {
        I.failed = (I.failed || []).concat([{ id: arg, year: c.year }]);
        I.favor = cl(I.favor - 3);
        P(L, A.n + " failed, " + ayes + " to " + (ns.length - ayes) + ". It can be brought again, but not soon.", "b");
      }
    });
    return;
  }
}


/* ---------- the bench ---------- */
export function benchAct(game, kind, arg) {
  const { benchAct, setModal, setBenchRiders, setBenchCase, c, startBattle, commit, spend, freshBench, benchCase,
    benchRiders, removeFromRoll, kageCrisis, demoteOnRoll } = game;
  if (kind === "open") { setModal("bench"); return; }
  if (kind === "case") { setBenchRiders([]); setBenchCase(arg); return; }
  if (kind === "back") { setBenchRiders([]); setBenchCase(null); return; }
  if (kind === "rider") { setBenchRiders((r) => (r.includes(arg) ? r.filter((x) => x !== arg) : r.concat([arg]))); return; }
  if (kind === "duel") {
    const bd = c.bench && c.bench.duel; if (!bd) return;
    setModal(null); setBenchCase(null);
    setTimeout(() => startBattle("missing", { type: "trial", no: bd.no, name: bd.name }, 0,
      "Everybody else has left the hall. " + bd.name + " has said nothing since you demanded a trial by combat.",
      { name: bd.name, title: bd.rank + ", answering the charge" }), 120);
    return;
  }
  if (kind === "take") {
    commit((c, L) => {
      spend(c);
      if (!c.bench) c.bench = freshBench();
      const seat = BENCH_SEATS.find((x) => x.id === arg);
      if (!seat) return;
      const b = c.bench;
      if (c.rank < seat.rank || c.standing < seat.standing || b.heard < seat.heard) {
        P(L, "You were refused, because you do not have the rank, the standing or the experience for this seat yet.", "b"); return;
      }
      const was = b.seat;
      b.seat = seat.id;
      c.standing = cl(c.standing + (seat.id === "high" ? 14 : 8));
      addTitle(c, seat.n);
      P(L, was ? "You have moved up to " + seat.court + "." : "You are " + seat.n + " now, and the first cases are waiting for you.", "e");
      newsItem(c, c.name + " is " + seat.n + " in " + homeName(c) + " now.", "THE COURTS", seat.id === "high");
      b.docket = (b.docket || []);
      const want = seat.id === "high" ? 3 : 2;
      while (b.docket.length < want) { const nc2 = buildCase(c, seat); if (!nc2) break; b.docket.push(nc2); }
    });
    return;
  }
  if (kind === "leave") {
    commit((c, L) => {
      const b = c.bench; if (!b || !b.seat) return;
      b.seat = null; b.docket = [];
      P(L, "You gave up your seat, and somebody else judges your cases now.", "n");
    });
    setBenchCase(null); return;
  }
  /* ---- inside a hearing ---- */
  if (kind === "hear") {
    const step = arg;
    commit((c, L) => {
      const b = c.bench; if (!b) return;
      const cs = (b.docket || []).find((x) => x.no === benchCase);
      if (!cs || cs.done || cs.steps.includes(step)) return;
      const ch = chargeOf(cs);
      cs.steps.push(step);
      const t = cs.truth;
      /* each way of looking at it moves the evidence, and a guilty file moves
         further under pressure than a clean one, but never reliably enough
         that you can stop thinking about it */
      if (step === "pros") {
        const line = pick(ch.pros);
        const w = t ? rr(9, 20) : rr(2, 11);
        cs.evidence = cl(cs.evidence + w);
        cs.facts.push({ t: "PROSECUTION", txt: line, w });
      } else if (step === "def") {
        const line = pick(ch.def);
        const w = t ? -rr(2, 10) : -rr(9, 21);
        cs.evidence = cl(cs.evidence + w);
        cs.facts.push({ t: "DEFENSE", txt: line, w });
      } else if (step === "ask") {
        const line = (t ? ch.guilty : ch.clean) + " " + pick(DEMEANOUR);
        const w = t ? rr(6, 16) : -rr(6, 16);
        cs.evidence = cl(cs.evidence + w);
        cs.facts.push({ t: "THE DEFENDANT", txt: line, w });
      } else if (step === "wit") {
        const honest = roll(cl(50 + c.stats.int * 0.5, 20, 88));
        const w = honest ? (t ? rr(8, 18) : -rr(8, 18)) : (t ? -rr(4, 12) : rr(4, 12));
        cs.evidence = cl(cs.evidence + w);
        cs.facts.push({ t: "WITNESS", txt: (w > 0 ? "The witness says that they did it. " : "The witness says that it was not them. ") + (honest
          ? pick(["The witness tells the same story twice, and has nothing to gain from it.",
                  "The witness is nervous, but not because of the accused.",
                  "The witness answers every question briefly, and nobody seems to have practiced it before."])
          : pick(["The witness answers before you have finished the question.",
                  "The witness keeps looking at somebody at the back of the hall.",
                  "The witness tells it differently than in the written statement."])), w });
      } else if (step === "file") {
        const clean2 = !t || roll(35);
        const w = clean2 ? -rr(4, 12) : rr(4, 14);
        cs.evidence = cl(cs.evidence + w);
        cs.facts.push({ t: "THE SERVICE RECORD", txt: clean2
          ? pick(["There is no complaint in eleven years, and two officers were very satisfied.",
                  "There is nothing in the file except dates and signatures.",
                  "Two officers have written good things in it, although nobody had asked them."])
          : pick(["One page of the file is sealed, and nobody wants to say why.",
                  "This is the third time. The first two were settled without a court.",
                  "They were moved to another post four years ago, and nobody has written down why."]), w });
      } else if (step === "ti") {
        /* not a hearing. the opposite of one. */
        const net = mindDelve(c, L, cs);
        c.standing = cl(c.standing + (cs.truth ? rr(2, 6) : -rr(4, 10)));
        b.delves = (b.delves || 0) + 1;
        if (!cs.truth) { b.fair = cl((b.fair == null ? 50 : b.fair) - rr(6, 14)); b.tortured = (b.tortured || 0) + 1; }
        cs.facts.push({ t: "TORTURE AND INTERROGATION", txt: cs.truth
          ? "The Yamanaka searched their memory for four days. They did it, and " + (net.length === 1 ? "one other person" : net.length + " other people") + " helped them."
          : "The Yamanaka searched their memory for four days, and found nothing. They did not do it.", w: 0 });
        /* the network goes on your own docket, because a closed border is
           useless while one person still knows a way through */
        if (net.length) {
          const seat2 = benchSeat(c);
          net.forEach((nm) => {
            const nc3 = buildCase(c, seat2);
            if (!nc3) return;
            nc3.name = nm; nc3.charge = cs.charge; nc3.escalated = false; nc3.fled = false;
            nc3.truth = true; nc3.evidence = rr(62, 84); nc3.named = null; nc3.rollId = null;
            nc3.fromNetwork = cs.name;
            b.docket.push(nc3);
          });
          P(L, "You have to judge them as well now. The village wants to know about every tunnel, every guard who was paid and everybody who helped.", "n");
          newsItem(c, "A secret way through the border of " + homeName(c) + " has been found and closed. " + net.length + " more " + (net.length === 1 ? "person has" : "people have") + " been charged.", "THE COURTS");
        }
      } else if (step === "anbu") {
        if (c.standing < 30) { P(L, "You asked ANBU to check the file, and did not get an answer, because your standing is too low.", "b"); cs.steps = cs.steps.filter((x) => x !== "anbu"); return; }
        c.standing = cl(c.standing - 4);
        /* the one thing that actually tells you */
        cs.revealed = true;
        cs.evidence = cl(t ? rr(72, 92) : rr(8, 28));
        cs.facts.push({ t: "ANBU VERIFICATION", txt: t
          ? "ANBU has looked into it. It happened as the file says."
          : "ANBU has looked into it. It did not happen. Somebody has made it up.", w: 0 });
        P(L, "ANBU verified the file. It cost you four points of standing.", "n");
      }
    });
    return;
  }
  if (kind === "hunt") {
    commit((c, L) => {
      const b = c.bench; if (!b) return;
      const cs = (b.docket || []).find((x) => x.no === benchCase);
      if (!cs || cs.done) return;
      const ch = chargeOf(cs);
      spend(c);
      cs.done = true; cs.sentence = "hunt";
      b.heard = (b.heard || 0) + 1;
      b.convicted = (b.convicted || 0) + 1;
      b.hunts = (b.hunts || []).concat([{ name: cs.name, rank: cs.rank, pw: cs.pw, charge: ch.n, since: c.year, years: 0 }]);
      b.precedents = (b.precedents || []).concat([{ y: c.year, txt: cs.name + ", " + cs.rank + ", " + ch.n.toLowerCase() + ": sentenced without being there, and wanted at S-rank." }]).slice(-40);
      bookName(c, { name: cs.name, rank: cs.rank, tier: "S", pw: cs.pw, why: ch.n.toLowerCase() + ", sentenced without being there", by: c.name });
      P(L, cs.name + " is wanted at S-rank now, and you signed the order. A squad of hunter-nin has crossed the border, without asking the other country.", "e");
      newsItem(c, cs.name + " of " + homeName(c) + " is in the Bingo Book now, at S-rank, and is to be killed on sight. The village does not say why.", "BINGO BOOK", true);
    });
    setBenchRiders([]); setBenchCase(null); return;
  }
  if (kind === "rule") {
    const sid = arg;
    commit((c, L) => {
      const b = c.bench; if (!b) return;
      const cs = (b.docket || []).find((x) => x.no === benchCase);
      if (!cs || cs.done) return;
      const sen = sentenceOf(sid); if (!sen || tooYoung(cs, sen)) return;
      const ch = chargeOf(cs);
      spend(c);
      cs.done = true; cs.sentence = sid;
      b.heard = (b.heard || 0) + 1;
      /* whatever you decided, the village has now had its constitutional crisis
         for this generation — trying the hat twice in ten years is not a court */
      if (cs.kage) b.kageTried = c.year;
      /* what you took off them is the sentence plus everything you hung on it */
      const rid = (benchRiders || []).filter((r) => { const R = RIDERS.find((x) => x.id === r); return R && R.ok(sen, cs); });
      cs.riders = rid.slice();
      const took = cl(sen.sev + riderSev(rid), 0, 12);
      const deserved = deservedSev(cs);
      /* house arrest is the sentence built for somebody who handed themselves in */
      const houseFit = sen.house && cs.surrendered ? 1 : 0;
      const err = Math.max(0, Math.abs(took - deserved) - houseFit);
      const unjust = took > deserved ? Math.ceil((took - deserved) / 3) : 0;
      /* the record */
      if (["dismiss", "acquit"].includes(sen.id)) b.acquitted = (b.acquitted || 0) + 1; else b.convicted = (b.convicted || 0) + 1;
      if (cs.cast && sen.free) ask("castFate", c, cs.cast, ["dismiss", "acquit"].includes(sen.id) ? "free" : "mild", { by: sen.id, wrong: !cs.truth });
      if (cs.cast && cs.close && cs.truth && took < deserved - 1) { c.standing = cl(c.standing - 4); P(L, "People say that you were kind to " + cs.name + " because the two of you know each other. Your standing has suffered.", "b"); }
      b.fair = cl((b.fair == null ? 50 : b.fair) + (err <= 1 ? rr(3, 7) : err <= 3 ? -rr(1, 4) : -rr(5, 11)));
      /* what people say about it. They do not know the truth either, but they have heard the same witnesses */
      const talk = err <= 1 ? "Most people think that the sentence was right, and trust your court a little more." : took > deserved ? "Many people think that the sentence was too hard, and trust your court " + (err <= 3 ? "a little less." : "much less than before.") : "Many people think that the sentence was too mild, and trust your court " + (err <= 3 ? "a little less." : "much less than before.");
      b.fear = cl((b.fear || 0) + (took >= 7 ? rr(4, 9) : took >= 4 ? rr(1, 4) : -rr(0, 3)));
      c.standing = cl(c.standing + (err <= 1 ? rr(2, 6) : -rr(1, 5)));
      b.precedents = (b.precedents || []).concat([{ y: c.year, txt: cs.name + ", " + cs.rank + ", " + ch.n.toLowerCase() + ": " + low1(sen.n) + (rid.length ? " " + rid.map((r) => (RIDERS.find((x) => x.id === r) || {}).n).join(" ") : "") + "." }]).slice(-40);

      const who = cs.name + ", " + (cs.rank === "Kage" ? "the " + (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage : cs.rank);
      /* ---- what the sentence actually does to them ---- */
      if (sen.death) {
        const ex = executionOf(cs.rank);
        let saved = false;
        /* ---- the mind-delve comes first, and it is not optional ----
           Nobody at rank is put down before the village has confirmed they
           acted alone. Being mind-controlled by a foreign handler or bought
           by an elder inside the Kage's office is not a defense the court hears, it
           is a thing the Kage's office has to know either way. */
        if (!cs.delved) {
          P(L, "Before the execution, the Torture and Interrogation Force searched the memory of " + cs.name + ", because the village wanted to be certain that nobody else was behind it.", "n");
          const net = mindDelve(c, L, cs);
          saved = !cs.truth;
          if (cs.truth && roll(18)) {
            P(L, "Somebody else was behind it: a person in another country had controlled " + cs.name + " for years. It does not change the sentence.", "e");
            newsItem(c, "It has turned out that somebody in another country was behind a crime in " + homeName(c) + ", and that a shinobi has already been executed for it. The Kage's office does not say which case it was.", "THE COURTS");
          } else if (cs.truth && roll(12)) {
            P(L, "It turned out that somebody in the Kage's office had paid for it. You are not allowed to judge that person, and were told that the office will take care of it.", "b");
            b.buried = (b.buried || 0) + 1;
          }
          if (net && net.length) P(L, "They also found out who else had been involved: " + joinList(net) + ".", "n");
        }
        /* somebody who has not done it does not die because of a paper that is already signed */
        if (saved) {
          rid.length = 0; cs.riders = [];
          b.precedents[b.precedents.length - 1].txt = cs.name + ", " + cs.rank + ", " + low1(ch.n) + ": to be executed, and saved because it turned out that it was not true.";
          b.fair = cl(b.fair - rr(6, 12));
          if (cs.cast) ask("castFate", c, cs.cast, "free");
          P(L, "The execution was stopped, and " + cs.name + " is free. People ask how you could have decided it like that.", "n");
          newsItem(c, "An execution in " + homeName(c) + " was stopped at the last moment, because the accused had not done it. The judge was " + c.name + ".", "THE COURTS", true);
          return;
        }
        b.executed = (b.executed || 0) + 1;
        removeFromRoll(c, cs, L, "death");
        P(L, cs.name + " was executed " + ex.where + ", by " + ex.by + ".", "b");
        ex.log.forEach((line) => P(L, line, "b"));
        P(L, ex.after, "n");
        /* a secret execution is secret. it does not go in the paper. */
        if (ex.secret) {
          b.quiet = (b.quiet || 0) + 1;
          newsItem(c, cs.rank === "ANBU" ? "A member of ANBU in " + homeName(c) + " has been taken off the list. The village does not say why." : "A shinobi of " + homeName(c) + " has been taken off the register. The village does not say why.", "NOTICES");
        } else {
          newsItem(c, who + " has been executed in " + homeName(c) + " for " + ch.n.toLowerCase() + ". The judge was " + c.name + "." + (ex.witnesses ? " The heads of the clans and all of the commanders had to watch." : ""), "OBITUARIES", true);
        }
        if (!cs.truth) {
          b.wrong = (b.wrong || []).concat([{ n: cs.name, y: c.year, ...(ex.burn ? { burned: 1 } : {}) }]);
          P(L, cs.delved ? "You had known that " + cs.name + " had not done it, and you signed the sentence all the same." : cs.name + " had not done it, and the court does not know that.", "b");
          if (ex.burn) P(L, "The body has been burned, so nobody will ever be able to prove it.", "b");
        }
        if (cs.kage) kageCrisis(c, L, cs, "executed");
      } else if (sen.exile) {
        b.exiled = (b.exiled || 0) + 1;
        removeFromRoll(c, cs, L, "exile");
        b.exiled2 = (b.exiled2 || []);
        b.exiledList = (b.exiledList || []).concat([{ name: cs.name, rank: cs.rank, pw: cs.pw, why: ch.n.toLowerCase(), since: c.year, grudge: cl(45 + unjust * 20, 10, 100) }]);
        P(L, cs.name + " has been banned from the village, and was taken to the gate.", "b");
        bookName(c, { name: cs.name, rank: cs.rank, tier: took >= 7 ? "A" : "B", pw: cs.pw, why: ch.n.toLowerCase() + ", exiled", by: c.name });
        newsItem(c, who + " has been banned from " + homeName(c) + " for " + ch.n.toLowerCase() + ", and is in the Bingo Book now.", "BINGO BOOK", true);
        if (cs.kage) kageCrisis(c, L, cs, "exiled");
      } else if (sen.years) {
        removeFromRoll(c, cs, L, "prison");
        b.prison = (b.prison || []).concat([{
          name: cs.name, rank: cs.rank, age: cs.age, pw: cs.pw, charge: ch.n, named: cs.named || null,
          years: sen.years, left: sen.years, served: 0, since: c.year, status: "serving",
          sealed: !!sen.seal, hard: !!sen.hard, unjust, sentence: sen.n,
        }]);
        P(L, "You sentenced " + cs.name + " to " + low1(sen.n) + ".", "n");
        /* Hozuki Castle is run by the Hidden Grass. An elite carrying
           classified tactical work and a marketable bloodline is, once they
           are inside it, an asset sitting in somebody else's country. */
        if (sen.hard && ["Special Jonin", "Jonin", "ANBU", "Jonin Commander", "Kage"].includes(cs.rank)) {
          const held2 = (b.prison || [])[(b.prison || []).length - 1];
          if (held2) held2.foreign = true;
          P(L, "The Blood Prison belongs to Kusagakure, whose own people guard it. " + cs.name + " knows how your village fights, and your village cannot protect that knowledge there.", "b");
          b.abroad = (b.abroad || 0) + 1;
        }
        if (sen.hard || sen.years >= 25 || cs.rank === "Kage" || cs.rank === "Jonin Commander") {
          newsItem(c, who + " has been sentenced to " + low1(sen.n) + " in " + homeName(c) + ", for " + ch.n.toLowerCase() + ". The judge was " + c.name + ".", "THE COURTS", true);
        }
        if (cs.kage) kageCrisis(c, L, cs, "imprisoned");
      } else if (sen.vault) {
        removeFromRoll(c, cs, L, "prison");
        b.toVault = (b.toVault || 0) + 1;
        vaultAdmit(c, L, { name: cs.name, named: cs.named, from: c.village, rank: cs.rank, pw: cs.pw, age: cs.age, crime: ch.n.toLowerCase(), kage: cs.kage });
        if (cs.kage) kageCrisis(c, L, cs, "imprisoned");
      } else if (sen.vanish) {
        /* ANBU does not file, so there is no register entry and no way back */
        removeFromRoll(c, cs, L, "prison");
        b.vanished = (b.vanished || 0) + 1;
        b.fear = cl(b.fear + rr(6, 12));
        P(L, "You handed " + cs.name + " over to ANBU. Nobody signed anything, and you will not be told what happened afterward.", "b");
        if (!cs.truth) P(L, cs.name + " had not done it, and there is no paper left that says that there ever was a case.", "b");
      } else if (sen.combat) {
        /* the old way: they answer the charge with their hands, against you */
        cs.done = false; b.heard -= 1;
        b.duel = { no: cs.no, name: cs.name, rank: cs.rank, pw: cs.pw };
        P(L, "You decided on a trial by combat, and you have to fight it yourself.", "e");
      } else if (sen.wipe) {
        demoteOnRoll(c, cs);
        P(L, "The memory of it was taken from " + cs.name + ", who is free now, keeps the same rank, and does not know what the trial was about.", "n");
        newsItem(c, "The court in " + homeName(c) + " has taken a memory from " + who + " instead of a punishment. People in the village do not agree whether that is mercy.", "THE COURTS");
      } else if (sen.clanhand) {
        removeFromRoll(c, cs, L, "prison");
        b.toClans = (b.toClans || 0) + 1;
        P(L, "You handed " + cs.name + " over to the clan. The clan thanked the court, and will not tell you what the punishment is.", "n");
      } else if (sen.reserve) {
        demoteOnRoll(c, cs);
        P(L, cs.name + " has been moved to the reserve, and will not be sent on missions anymore.", "n");
      } else if (sen.suspended || sen.probation) {
        P(L, sen.suspended ? cs.name + " is free, but has to go to prison for two years if something like this happens again." : cs.name + " is on probation for three years: a report every month, no missions, and no travel.", "n");
      } else if (sen.id === "strip") {
        demoteOnRoll(c, cs);
        P(L, "You took away the rank of " + cs.name + " in front of the whole court.", "n");
      } else {
        P(L, sen.id === "fine" ? cs.name + " has to pay a fine, and every officer will be able to read about it in the file." : "It could not be proven. " + cs.name + " is free, and keeps the same rank.", "n");
        if (cs.kage) {
          P(L, "You found the " + (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage + " not guilty. Half of the village thinks that you were paid for it.", "n");
          newsItem(c, "The high bench in " + homeName(c) + " has found the " + (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage + " not guilty.", "THE COURTS", true);
        }
        if (cs.truth && sen.free) {
          b.walked = (b.walked || 0) + 1;
          if (roll(45)) newsItem(c, "A court in " + homeName(c) + " has let somebody go, because it could not be proven. The families of the victims are angry.", "THE COURTS");
        }
      }
      /* ---- and everything you hung on it ---- */
      if (rid.length && !sen.combat) {
        const held = (b.prison || [])[(b.prison || []).length - 1];
        rid.forEach((r) => {
          if (r === "rstrip") { demoteOnRoll(c, cs); P(L, cs.name + " has lost the rank as well.", "n"); }
          if (r === "rseal") { if (held && held.name === cs.name) held.sealed = true; P(L, "The chakra of " + cs.name + " has been sealed for good.", "b"); }
          if (r === "rfine") { c.ryo += rr(20000, 90000); P(L, "The village has taken the house, the land and the money of " + cs.name + ". A part of it goes to the court.", "n"); }
          if (r === "rbar") { P(L, cs.name + " may never join ANBU or lead a squad again.", "n"); }
          if (r === "rclan") {
            P(L, "The clan has to strike " + cs.name + " from its register, and will hold it against you.", "b");
            ask("clanHears", c, String(cs.name).split(" ").pop(), "You had " + cs.name + " struck from our register", -14);
            c.standing = cl(c.standing - rr(2, 6));
          }
          if (r === "rbook") {
            const tier = took >= 8 ? "S" : took >= 6 ? "A" : took >= 3 ? "B" : "C";
            bookName(c, { name: cs.name, rank: cs.rank, tier, pw: cs.pw, why: ch.n.toLowerCase(), by: c.name });
            P(L, cs.name + " is in the Bingo Book now, at " + tier + "-rank.", "b");
            newsItem(c, cs.name + " of " + homeName(c) + " is in the Bingo Book now, at " + tier + "-rank, because of a sentence of its court.", "BINGO BOOK");
          }
          if (r === "rexile") { if (held && held.name === cs.name) held.exileAfter = true; P(L, cs.name + " will be banned from the village at the end of the prison sentence.", "b"); }
          if (r === "rfamily") {
            P(L, "The family of " + cs.name + " does not get any money from the village anymore, although it had nothing to do with it.", "b");
            b.fair = cl(b.fair - rr(1, 4));
          }
        });
      }
      P(L, talk, err <= 1 ? "g" : "n");
      /* pressure answered or defied */
      const pr = cs.pressure;
      if (pr && pr.want) {
        const gave = (pr.want === "convict") === !sen.free;
        if (gave) { c.standing = cl(c.standing + Math.round(pr.strength / 3)); }
        else {
          c.standing = cl(c.standing - Math.round(pr.strength / 2));
          b.defied = (b.defied || 0) + 1;
          P(L, pr.who + " had wanted another decision, and is angry with you. Your standing has suffered.", "b");
        }
      }
      if (b.heard === 10) addTitle(c, "The village judge");
      if (b.heard >= 25 && b.fair >= 70) addTitle(c, "The fair hand");
      if (b.executed >= 5) addTitle(c, "The hanging judge");
    });
    setBenchRiders([]);
    setBenchCase(null);
    return;
  }
  if (kind === "pardon" || kind === "commute") {
    commit((c, L) => {
      const b = c.bench; if (!b) return;
      const pr = (b.prison || [])[arg]; if (!pr || pr.status !== "serving") return;
      spend(c);
      if (kind === "pardon") {
        pr.status = "pardoned"; pr.out = c.year;
        if (pr.named) c.held = (c.held || []).filter((x) => x !== pr.named);
        c.standing = cl(c.standing - rr(2, 6));
        P(L, "You pardoned " + pr.name + ", who still had " + Math.max(0, pr.left) + " years to serve. The Kage's office wants to know why.", "g");
        newsItem(c, c.name + " has pardoned " + pr.name + " in " + homeName(c) + ", after " + pr.served + " years of " + pr.sentence.toLowerCase() + ".", "THE COURTS");
      } else {
        const cut = Math.max(1, Math.round(pr.left / 2));
        pr.left -= cut;
        P(L, "You shortened the sentence of " + pr.name + " by " + cut + " years.", "n");
      }
    });
    return;
  }
  if (kind === "face") {
    const b = c.bench; const inc = b && b.incoming;
    if (!inc) return;
    setModal(null);
    setTimeout(() => startBattle("missing", { type: "bench", name: inc.name }, 0,
      inc.name + " was waiting for you. Somebody must have said where you would be.",
      { name: inc.name, title: "Sentenced by you" }), 120);
    return;
  }
}

/* somebody sentenced is off the roll — the register should not still be promoting them */
export function removeFromRoll(game, c, cs, L, how) {
  const { removeFromRoll } = game;
  if (cs.cast) ask("castFate", c, cs.cast, how, { why: String((chargeOf(cs) || {}).n || "").toLowerCase(), wrong: !cs.truth });
  if (cs.rollId && c.roll && c.roll[c.village]) {
    c.roll[c.village] = c.roll[c.village].filter((x) => x.id !== cs.rollId);
  }
  /* a named character does not keep standing on the roll with a title while
     they are in a cell, in exile, or in the ground */
  if (cs.named) {
    if (how === "death") killNamed(c, cs.named, L, "was executed by order of " + (c.name || "the court") + "'s bench");
    else c.held = (c.held || []).concat([cs.named]);
  }
}

/* sentencing the person in the hat is not a normal day at work */
export function kageCrisis(game, c, L, cs, what) {
  const { kageCrisis } = game;
  /* somebody who resigned and walked in is a former Kage. The village had
     its crisis the morning they surrendered; this is just the sentence. */
  if (cs.resigned) {
    const word = (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage;
    P(L, "The former " + word + " accepted the sentence, and thanked the court.", "n");
    newsItem(c, cs.name + ", former " + word + " of " + homeName(c) + ", has been " + what + " by the high bench. The sentence was lighter because of the surrender.", "THE COURTS", true);
    return;
  }
  c.standing = cl(c.standing - rr(6, 16));
  c.bench.crisis = (c.bench.crisis || 0) + 1;
  P(L, "You have just " + what + " the " + (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage + ", and the village needs a new leader.", "e");
  newsItem(c, "The Kage of " + homeName(c) + " has been " + what + " by the court of the own village. The village has no leader now.", "THE COURTS", true);
  /* a Kage who surrendered has already resigned, so the seat has already moved */
  if (!cs.resigned && c.kages && c.kages[c.village] && c.kages[c.village].name === cs.name) {
    const nw = handOverSeat(c, c.village, { why: what + " by the high bench" });
    if (nw) P(L, nw.name + " holds the seat now, as " + nw.title + ".", "n");
  }
}


/* the slate of Kirigakure (systems/register.js) */
export function regAct(game, kind, arg) {
  const { c, commit, startBattle, setModal } = game; if (kind === "slate") { commit((c2, L) => setSlate(c2, L, arg)); return; } if (!onSlate(c)) return;
  if (kind === "fight") { const x = nearOf(c).find((q) => q.n === arg.n); if (!x || duelBlock(c, arg.t)) return; if (arg.t === "hit") { commit((c2, L) => challengeQuick(c2, L, x.n, "hit")); return; } if (arg.t === "death" && !signs(c, x)) return; setModal(null); startBattle("chunin", { type: "register", who: x, terms: arg.t, lvl: x.s, vid: "kiri", rules: { solo: true } }, 0, x.n + " has read the paper, " + (arg.t === "death" ? "and has signed it as you have. " : "and nods. ") + "The registrar steps back.", { name: x.n, title: "Place " + x.place + " on the slate" }); return; }
  commit((c2, L) => { if (kind === "quick") challengeQuick(c2, L, arg.n, arg.t); else if (kind === "help") help(c2, L); else if (kind === "tell") inform(c2, L, arg); else if (kind === "cover") cover(c2, L, arg); });
}
export function courtAct(game, kind, arg) {
  const { c, commit, spend, V, stageInvestiture, setModal } = game;
  if (kind === "look") { if (!c.court || !c.court.folk || c.court.at !== c.village || c.court.dm !== rulerOf(c)) commit((c2, L) => { ensureCourt(c2, L); }); return; }
  if (kind === "talk") { commit((c2, L) => { spend(c2, "people"); talk(c2, L, arg); }); return; }
  if (kind === "leave") { commit((c2, L) => leavePost(c2, L)); return; }
  if (kind === "ask") { if (askBlock(c, arg)) return; commit((c2, L) => { spend(c2); petition(c2, L, arg); }); return; }
  if (kind === "claim" && claimBlock(c)) return;
  commit((c, L) => {
    spend(c);
    const land = V ? V.land : c.land;
    ensureCourt(c, L);
    const dm = c.daimyo && c.daimyo[c.village] ? c.daimyo[c.village] : null;
    if (kind === "post") {
      const p2 = COURT_POSTS.find((x) => x.id === arg);
      if (!p2) return;
      const okRank = c.rank >= (p2.need.rank || 0);
      const okStat = (!p2.need.int || c.stats.int >= p2.need.int) && (!p2.need.standing || c.standing >= p2.need.standing);
      if (!okRank || !okStat) { P(L, "You applied for a post at court, and were refused because you do not have the rank or the learning for it yet.", "b"); return; }
      if (roll(cl(30 + c.standing * 0.4 + c.stats.int * 0.25, 8, 88))) {
        c.court.post = p2.id; c.court.favor = cl(c.court.favor + p2.favor);
        addTitle(c, p2.n);
        P(L, "You have been given a post at court: " + p2.n + ". " + p2.d, "e");
        newsItem(c, c.name + " has been appointed " + p2.n + " to the Daimyo of the " + land + ".", "THE COURTS");
      } else P(L, "You applied for the post at court, and it went to somebody whose family the court already knew.", "b");
    } else if (kind === "serve") { season(c, L);
    } else if (kind === "marry") {
      if (roll(cl(18 + c.court.favor * 0.5 + c.standing * 0.2, 4, 80))) {
        c.court.married = true; c.court.favor = cl(c.court.favor + 25);
        const sg = c.gender === "f" ? "m" : "f", nm = randName(sg);
        c.spouse = { name: nm, rel: rr(50, 75), gender: sg, alive: true, age: Math.max(18, c.age + rr(-4, 4)) };
        P(L, "You have married into the court. " + nm + " is a cousin of the daimyo, and both families have agreed to it.", "e");
        newsItem(c, c.name + " has married into the ruling house of the " + land + ".", "NOTICES", true);
      } else P(L, "The family of the daimyo has declined the match in a polite letter.", "b");
    } else if (kind === "claim") {
      const heir = c.court.folk.h, odds = cl(c.court.favor * 0.45 + heir.trust * 0.2 + c.standing * 0.2 + (c.court.married ? 20 : 0) + (c.rank >= 6 ? 12 : 0) - 15, 2, 82);
      if (roll(odds)) {
        c.daimyoSeat = { land, vid: c.village, since: c.year, tax: 0, unrest: 20, years: 0, how: "named" };
        addTitle(c, "Daimyo of the " + land);
        c.standing = 100;
        if (c.daimyo) c.daimyo[c.village] = { name: c.name };
        P(L, (dm ? dm.name : "The daimyo") + " gave up the seat. " + heir.name + ", the heir, " + (heir.trust >= 55 ? "asked the court to choose you instead" : "had too few friends at court") + ", and you are Daimyo of the " + land + " now.", "e");
        newsItem(c, c.name + " is the Daimyo of the " + land + " now. No shinobi has ever been a daimyo before.", "THE COURTS", true);
        stageInvestiture(c, { title: "Daimyo of the " + land, seat: land, how: "named", line: "It is the first time that a shinobi rules there, and many at court are against it." });
      } else { c.court.favor = cl(c.court.favor - 12); P(L, "You put yourself forward for the seat, and the court refused. " + (heir.trust < 55 ? heir.name + ", the heir, spoke against you." : "Most of them do not want a shinobi to rule."), "b"); }
    } else if (kind === "seize") {
      const odds = cl(power(c) * 0.5 + (c.rank >= 6 ? 15 : 0) - (c.court.favor * 0.1), 10, 88);
      if (roll(odds)) {
        c.daimyoSeat = { land, vid: c.village, since: c.year, tax: 1, unrest: 55, years: 0, how: "seized" };
        addTitle(c, "Daimyo of the " + land); c.infamy = cl(c.infamy + 30);
        if (c.daimyo) c.daimyo[c.village] = { name: c.name };
        P(L, "You walked into the residence with people who follow you, and the guards did not fight for the daimyo. You rule the " + land + " now.", "e");
        newsItem(c, c.name + " has taken the residence of the Daimyo of the " + land + ", and rules the country now.", "THE COURTS", true);
        stageInvestiture(c, { title: "Daimyo of the " + land, seat: land, how: "seized", line: "The seat was taken by force, and nobody at court has dared to say so." });
      } else { c.health = cl(c.health - rr(15, 35)); c.standing = cl(c.standing - 20); P(L, "You tried to take the residence, and the guards fought you off. You were hurt and got away, and everybody knows about it.", "b"); }
    }
  });
  if (kind !== "post") setModal(null);
}

export function daimyoAct(game, kind, arg) {
  const { daimyoAct, commit, spend, setModal } = game;
  commit((c, L) => {
    spend(c);
    const ds = c.daimyoSeat; if (!ds) return;
    if (kind === "stipend") {
      ds.stipend = arg;
      if (arg === "generous") { c.ryo -= 300000; ds.unrest = cl((ds.unrest || 20) - 12); c.standing = cl(c.standing + 8); P(L, "You funded the villages properly. Your standing with them rose.", "g"); }
      else if (arg === "lean") { c.ryo += 200000; ds.unrest = cl((ds.unrest || 20) + 10); P(L, "You cut the shinobi budget. The treasury is fatter and every hidden village in your country has noticed.", "b"); }
      else { P(L, "You held the stipend where it was. Nobody has complained in writing.", "n"); }
    } else if (kind === "tax") {
      ds.tax = cl((ds.tax || 0) + 1, 0, 3);
      ds.unrest = cl((ds.unrest || 20) + rr(8, 16));
      P(L, "The land tax is up again. Your income rises, and so does the number of people who would be glad to see you gone.", "n");
      newsItem(c, "The " + ds.land + " has raised its land tax for the " + (ds.tax === 1 ? "first" : ds.tax === 2 ? "second" : "third") + " time under " + c.name + ".", "THE MARKETS");
    } else if (kind === "appoint") {
      const ln = c.line && c.line[ds.vid];
      if (!ln || (ln.current && ln.current.player)) { P(L, "You already hold that seat as well.", "n"); return; }
      const nm = freshName(c, null);
      if (ln.current) ln.past.push({ ...ln.current, to: c.year });
      ln.current = { id: null, name: nm, from: c.year, term: rr(12, 22), player: false, installed: true };
      c.kages[ds.vid] = { named: null, name: nm, title: kageOrdinal(ln) + " " + kageWordFor(c, ds.vid) };
      ds.unrest = cl((ds.unrest || 20) + 10);
      P(L, "You have put " + nm + " into the seat. The village had suggested two other people.", "e");
      newsItem(c, nm + " has been installed as " + c.kages[ds.vid].title + " by order of the Daimyo of the " + ds.land + ".", "THE COURTS", true);
    } else if (kind === "court") {
      ds.unrest = cl((ds.unrest || 20) - rr(8, 18));
      c.standing = cl(c.standing + 6);
      P(L, pick([
        "A day of petitions. Two land disputes, a bad marriage, and a man who wanted his brother executed. You sent the brother home.",
        "You heard forty petitions and settled thirty-one. The rest need witnesses who have not arrived.",
        "You held court in the open, where people could watch. It took the whole day.",
      ]), "g");
    } else if (kind === "levy") {
      if (c.ryo < 400000) { P(L, "You cannot pay for an army on what is in the treasury.", "b"); return; }
      c.ryo -= 400000; ds.army = (ds.army || 0) + 1;
      P(L, "You have raised " + (ds.army * 1200) + " samurai. They are slow, they are expensive, and they answer to you rather than to any village.", "e");
      newsItem(c, "The Daimyo of the " + ds.land + " has raised an army of samurai. The hidden villages want to know what it is for.", "THE COURTS", true);
    } else if (kind === "decree") {
      ds.edicts = (ds.edicts || 0) + 1;
      ds.unrest = cl((ds.unrest || 20) + rr(4, 12));
      c.standing = cl(c.standing + 4);
      const ed = pick([
        "every shinobi contract in the country must be registered with the court",
        "no hidden village may take a foreign client without a seal from the capital",
        "the roads are to be patrolled by samurai rather than shinobi",
        "bloodline registries are to be held by the court, not the villages",
      ]);
      P(L, "You issued an edict: " + ed + ". The villages have said they will comply.", "e");
      newsItem(c, "By edict of the Daimyo of the " + ds.land + ", " + ed + ".", "THE COURTS", true);
    }
  });
  setModal(null);
}
