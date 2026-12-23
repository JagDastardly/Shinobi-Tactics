/* actions/powers */
import { BEASTS, BEAST_STAGES, GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NC } from "../data/jutsu.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { isGone } from "../world/calendar.js";
import { addTitle, cap, villageExists } from "../world/kagelines.js";
import { GATES } from "../data/lore.js";
import { P, cl, learn, pick, power, roll, rr } from "../core/helpers.js";
import { DOJUTSU_PATHS } from "../life/starts.js";
import { RINNEGAN_PATHS, beastWhere, eyeShow, natureAll, rinCellOdds, rinneOpen, rinneganOpen, tailsWord, vNameOf } from "../powers/eyes.js";
import { madaraNext, madaraResurrect, madaraSkipTo, madaraTick } from "../story/madara.js";
import { isPlayerNamed } from "../world/court.js";
import { madaraScene } from "../ui/scenes.jsx";
import { door, tried, worn } from "../core/growth.js";

/* entering a form is its own action: it costs up front, then costs every turn */
/* ---------- the celestial clan ---------- */
export function otsuAct(game, kind, arg) {
  const { otsuAct, commit, spend, startBattle, setModal, c } = game;
  if (kind === "descend") {
    const vid = arg;
    const v = VILLAGES.find((x) => x.id === vid);
    commit((c2, L2) => {
      spend(c2);
      c2.descent = { vid, stage: 0, name: v.name };
      P(L2, "You came down on " + v.name + " in the middle of the afternoon and did not announce yourself. The alarm took eleven seconds and by then the gate was gone.", "e");
      newsItem(c2, "SOMETHING HAS COME DOWN ON " + v.name.toUpperCase() + ". It is not a village, it is not a country, and nothing in the archives matches the description.", "WAR", true);
    });
    setTimeout(() => startBattle("chunin", { type: "descent", vid, stage: 0 }, 1,
      "The gate guard and everybody who came running when the gate guard shouted."), 120);
    setModal(null);
    return;
  }
  if (kind === "warpath") {
    const targets = GREAT_VILLAGES.filter((vid2) => villageExists(c, vid2) && !c.razed.includes((VILLAGES.find((v) => v.id === vid2) || {}).name));
    if (!targets.length) { setModal(null); return; }
    const first = targets[0];
    const v = VILLAGES.find((x) => x.id === first);
    commit((c2, L2) => {
      spend(c2);
      c2.warpath = { vid: first, stage: 0, name: v.name, queue: targets.slice(1) };
      addTitle(c2, "Declared war on the Five Great Nations");
      P(L2, "You said it out loud to nobody in particular, and it was true the moment you said it: every hidden village left standing is a target now, starting with " + v.name + ". There is no council to declare it to. There is only you, and where you land next.", "e");
      newsItem(c2, "WAR HAS BEEN DECLARED ON EVERY HIDDEN VILLAGE AT ONCE, BY ONE NAME. No treaty covers this and no alliance was built for it. " + v.name + " is first.", "WAR", true);
    });
    setTimeout(() => startBattle("chunin", { type: "warpath", vid: first, stage: 0, queue: targets.slice(1) }, 1,
      "The gate detail at " + v.name + ", and everyone who came running when they shouted."), 120);
    setModal(null);
    return;
  }
  commit((c2, L2) => {
    spend(c2);
    if (kind === "awaken") {
      const path = DOJUTSU_PATHS.find((x) => x.id === arg);
      if (!path) return;
      if (!path.needs(c2)) { P(L2, "Not yet. It is not going to open because you want it to.", "b"); return; }
      if ((c2.eyePaths || []).includes(path.id)) { P(L2, "You already have those.", "n"); return; }
      if (path.tier >= 4 && !door(c2, L2, "eye")) return;
      c2.eyePaths = (c2.eyePaths || []).concat([path.id]);
      c2.eye = { t: path.n, lv: 3, mangekyo: path.tier >= 4, rinnegan: path.id === "rinnegan" || path.id === "rinnesharingan", blind: 0, tier: path.tier };
      Object.entries(path.stats || {}).forEach(([k, n]) => { c2.stats[k] = cl(c2.stats[k] + n); });
      (path.grants || []).forEach((j) => learn(c2, L2, j, null));
      addTitle(c2, path.n);
      if (path.id === "rinnesharingan") addTitle(c2, "Planet Destroyer");
      if (path.id === "rinnegan" || path.id === "rinnesharingan") natureAll(c2, L2);
      c2.otsu = (c2.otsu || 0) + 8;
      P(L2, "It opened. " + path.n + ": " + path.d, "e");
      newsItem(c2, "Something has been seen with eyes that are not on any clan register in any village. " + (c2.epithet ? cap(c2.epithet) : c2.name) + " is the name attached to the reports.", "BINGO BOOK", true);
      return;
    }
    if (kind === "tree") {
      const v = VILLAGES.find((x) => x.id === (arg || c2.village));
      if (c2.fruit) { P(L2, "It has already been harvested. There is nothing left in that country to take.", "n"); return; }
      if ((c2.otsu || 0) < 45) { P(L2, "You do not have enough in you to make it grow yet.", "b"); return; }
      if (!door(c2, L2, "tree")) return;
      c2.treePlanted = v ? v.id : c2.village;
      P(L2, "You put it in the ground outside " + (v ? v.name : "the village") + " and it came up through the road overnight. It is drinking the country dry and everybody can see it doing that.", "e");
      newsItem(c2, "A tree has come up outside " + (v ? v.name : "the village") + " overnight, taller than the tower, and the fields around it are already dead. Nobody has a name for it.", "WAR", true);
      return;
    }
    if (kind === "harvest") {
      if (!c2.treePlanted) { P(L2, "There is nothing planted.", "b"); return; }
      const v = VILLAGES.find((x) => x.id === c2.treePlanted);
      c2.fruit = true;
      c2.otsu = (c2.otsu || 0) + 30;
      ["nin", "cha", "con", "int", "spd", "str", "tai", "gen"].forEach((k) => { c2.stats[k] = cl(c2.stats[k] + rr(8, 16)); });
      c2.health = 100;
      if (v) { c2.razed.push(v.name); c2.canRaze = (c2.canRaze || []).concat([v.id]); }
      learn(c2, L2, "Expansive Truth-Seeking Ball", null);
      learn(c2, L2, "All-Killing Ash Bones", null);
      addTitle(c2, "Ate the fruit");
      addTitle(c2, "Nation Killer");
      c2.infamy = cl(c2.infamy + 40);
      P(L2, "You took it off the branch and ate it in front of them. Everything is louder and slower and further away and you are not going to be tired again.", "e");
      newsItem(c2, "THE COUNTRY AROUND THE TREE IS DEAD. Everything that grew there has gone to ash and whatever ate the fruit walked away from it changed. Four Kage are meeting.", "WAR", true);
      return;
    }
    if (kind === "karma") {
      const who = (c2.kids || []).filter((k) => !k.karma)[0] || (c2.students || []).filter((x) => x.alive)[0] || (c2.team || []).filter((x) => x.alive)[0];
      if (!who) { P(L2, "There is nobody close enough to you to carry it.", "b"); return; }
      who.karma = true;
      c2.karma = who.name;
      addTitle(c2, "Branded a vessel");
      P(L2, "You put the mark on " + who.name + " while they were asleep. If this body stops, you will finish in theirs, and they will not get a say in it.", "e");
      return;
    }
  });
  setModal(null);
}

/* the legendary techniques that were never attacks */
export function ritual(game, id) {
  const { ritual, commit, spend, die, setModal } = game;
  commit((c2, L2) => {
    spend(c2);
    if (id === "chiyo") {
      const gone = (c2.team || []).filter((t) => !t.alive);
      const who = gone.length ? gone[0] : null;
      if (!who) { P(L2, "There is nobody to bring back. Everybody you would spend this on is still breathing.", "n"); return; }
      who.alive = true;
      addTitle(c2, "Gave their life for " + who.name);
      newsItem(c2, c2.name + " is dead, and " + who.name + " is not. Nobody who was there will discuss it.", "OBITUARIES", true);
      P(L2, "You put both hands on them and gave it over. " + who.name + " sat up. You did not.", "e");
      die(c2, L2, "gave their own life to bring back " + who.name);
      return;
    }
    if (id === "edo") {
      const pool = Object.keys(NAMED).filter((k) => isGone(c2, k) && !(c2.reanimated || []).includes(k) && NAMED[k].lvl >= 70 && !isPlayerNamed(c2, k))
        .sort((x, y) => NAMED[y].lvl - NAMED[x].lvl);
      if (!pool.length) { P(L2, "There is nobody in the ground worth the sacrifice.", "n"); return; }
      const id2 = pool[0];
      c2.reanimated = (c2.reanimated || []).concat([id2]);
      c2.infamy = cl(c2.infamy + 18);
      c2.darkDeeds = (c2.darkDeeds || 0) + 2;
      c2.health = cl(c2.health - rr(4, 10));
      addTitle(c2, "Raised " + NAMED[id2].name);
      P(L2, "It needs a living body to anchor it. You had one. " + NAMED[id2].name + " opened their eyes and knew exactly what had been done to them, and said so.", "e");
      newsItem(c2, "A name from the histories has been seen walking, and the histories are certain that name is dead.", "BINGO BOOK", true);
      return;
    }
    if (id === "rinne") {
      c2.lifespan = (c2.lifespan || 0) - 10;
      c2.health = cl(c2.health - 30);
      c2.standing = cl(c2.standing + 30);
      addTitle(c2, "Gave a decade back to the dead");
      P(L2, "Everybody who died where you were standing got up. It took ten years off the end of you and you have not told anybody which ten.", "e");
      newsItem(c2, "The dead got up. There is no name for the technique.", "THE VILLAGES", true);
      return;
    }
    if (id === "seal") {
      const loose = (c2.world && c2.world.loose) || [];
      if (!loose.length) { P(L2, "Nothing is loose. There is nothing to put away.", "n"); return; }
      const bid = loose[0];
      const bd = BEASTS.find((x) => x.id === bid);
      c2.world.loose = loose.filter((x) => x !== bid);
      if (c2.world.hosts[bid]) c2.world.hosts[bid] = { name: freshName(c2, null), village: c2.village, alive: true, loose: false, everTaken: true };
      c2.standing = cl(c2.standing + 20);
      c2.health = cl(c2.health - rr(20, 40));
      addTitle(c2, "Sealed the " + (bd ? bd.tails : "?") + "-Tails");
      P(L2, "You held the seal shut from the outside while somebody else held it from the inside. Only one of you was going to walk away from that.", "e");
      newsItem(c2, "The " + (bd ? bd.tails : "?") + "-Tails has been put away again. Nobody will say who is carrying it and nobody will say who died closing it.", "THE BEASTS", true);
      return;
    }
  });
  setModal(null);
}

export function enterSeal(game) {
  const { enterSeal, commit, spend, die, setModal } = game;
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "There was no time left to train or study this year.", "n"); return; } const b = c.beast; const bd = BEASTS.find((x) => x.id === b.id);
    if (roll(cl(25 + c.stats.con * 0.5 + c.stats.int * 0.3 + b.rel * 0.4 - b.stage * 6, 5, 90))) {
      b.rel = cl(b.rel + rr(10, 25));
      if (b.stage < 5 && b.rel > b.stage * 18 + 15) {
        b.stage += 1; const st = BEAST_STAGES[b.stage];
        P(L, st.n + ": " + st.d, "e"); st.j.forEach((j) => learn(c, L, j));
        if (b.stage >= 3) { bd.j.forEach((j) => learn(c, L, j)); if (!c.natures.includes(bd.nat) && NC[bd.nat]) { c.natures.push(bd.nat); P(L, b.name + "'s nature bleeds into yours: " + bd.nat + ".", "e"); } }
        c.stats.cha = cl(c.stats.cha + rr(6, 12));
        if (b.stage === 5) { addTitle(c, "Perfect Jinchuriki"); P(L, "There is no seam left between you.", "e"); }
      } else P(L, "You sat in the water in front of the cage and talked. " + b.name + " listened. Bond " + b.rel + ".", "g");
    } else { const d = rr(10, 25); c.health = cl(c.health - d); c.standing = cl(c.standing - rr(3, 10)); b.rel = cl(b.rel - rr(3, 8)); P(L, b.name + " nearly took the wheel. You woke in a crater you made. -" + d + " health.", "b"); if (c.health <= 0) die(c, L, "was consumed by the beast inside"); }
  });
  setModal(null);
}

/* the Akatsuki's hunt: you pick the beast, and the file tells you where it is and who is carrying it */
export function akHunt(game, id) {
  const { akHunt, c, startBattle, setModal } = game;
  const b = BEASTS.find((x) => x.id === id);
  if (!b) return;
  const w = beastWhere(c, b);
  if (w.k === "statue" || w.k === "yours") return;
  const vn = vNameOf(w.vid || b.v);
  startBattle("jin", { type: "akhunt", beast: id, vid: w.vid || b.v }, 0,
    w.k === "host"
      ? "The " + tailsWord(b.tails) + " is in " + vn + ", sealed inside " + w.host + ". Your partner takes the left. The town below does not know yet."
      : "The " + tailsWord(b.tails) + " has no host. " + b.name + " is loose near " + vn + ", and it saw you first.",
    w.k === "host" ? { name: w.host, title: tailsWord(b.tails) + " jinchuriki of " + vn } : { name: b.name, title: tailsWord(b.tails) + ", loose near " + vn });
  setModal(null);
}

/* Madara's chapters: a choice, a fight, or the long wait for the war */
export function madaraChoose(game, choiceId) {
  const { madaraChoose, c, commit, startBattle, cRef, setScreen } = game;
  const s0 = c.scene;
  const b0 = s0 && madaraScene(s0.beat);
  if (!b0) return;
  const ch = (b0.choices || []).find((x) => x.id === choiceId);
  if (!ch) return;
  if (ch.later) { commit((c2) => { c2.scene = null; }); return; }
  if (ch.fight && b0.fight) {
    const F = b0.fight;
    commit((c2) => { c2.scene = null; });
    setTimeout(() => startBattle(F.foe, { type: "madara", beat: b0.id }, 0, F.opener, { name: F.name || (NAMED[F.foe] ? NAMED[F.foe].name : F.foe), title: F.title }), 140);
    return;
  }
  commit((c2, L) => {
    c2.scene = null;
    if (ch.resurrect) { madaraResurrect(c2, L); return; }
    if (b0.id !== "death") { c2.madara.done[b0.id] = c2.year; c2.madara.picks[b0.id] = ch.id; }
    if (ch.fx) ch.fx(c2, L);
    madaraTick(c2, L);
  });
  setTimeout(() => { if (cRef.current && cRef.current.alive === false) setScreen("dead"); }, 700);
}

export function madaraSleep(game) {
  const { madaraSleep, commit, setModal } = game;
  commit((c2, L) => {
    const nb = madaraNext(c2);
    if (!nb || !c2.madara || c2.madara.phase !== "cave" || nb.y <= c2.year) return;
    const n = madaraSkipTo(c2, L, nb.y);
    P(L, "You slept beside the statue for " + n + " years. The world above did what it does.", "n");
    madaraTick(c2, L);
  });
  setModal(null);
}

export function openGate(game) {
  const { openGate, commit, spend, setModal } = game;
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "There was no time left to train or study this year.", "n"); return; } const next = c.gates; if (next >= 8) return;
    if (next === 3 && !door(c, L, "gates")) return;
    if (next === 7) { c.gates = 8; addTitle(c, "Opened the Eighth Gate"); learn(c, L, "Evening Elephant"); learn(c, L, "Night Guy"); c.health = 12; P(L, "You opened the Gate of Death. For a few minutes you were the strongest shinobi alive. Your heart will not forgive it.", "e"); return; }
    if (roll(worn(c, "gate" + next, cl(48 - next * 8 + c.stats.tai * 0.45, 4, 85)))) { c.gates = next + 1; c.stats.tai = cl(c.stats.tai + rr(4, 8)); c.stats.spd = cl(c.stats.spd + rr(3, 7)); learn(c, L, GATES[next], "You forced open the " + GATES[next] + "."); }
    else { tried(c, "gate" + next); c.health = cl(c.health - rr(10, 25)); P(L, "You tried to force the " + GATES[next] + " and tore muscle instead.", "b"); }
  });
  setModal(null);
}

export function eyeAction(game, kind) {
  const { eyeAction, commit, spend, setModal } = game;
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "There was no time left to train or study this year.", "n"); return; }
    if (kind === "eternal") { c.eye.eternal = true; c.eye.blind = 0; c.sibling.alive = false; learn(c, L, "Perfect Susanoo"); addTitle(c, "Eternal Mangekyo"); P(L, c.sibling.name + " gave you their eyes, and their name. The blindness stopped. The weight did not.", "e");
      eyeShow(c, { stage: "emk", lv: 3, mk: c.eye.power || null, k: "eternal", head: "TWO PAIRS, ONE SIGHT", title: "Eternal Mangekyo Sharingan", story: c.sibling.name + " gave you their eyes. The patterns lock together, yours and theirs, and the dark that was closing in from the edges pulls back for good.", gains: [], unlock: ["Perfect Susanoo"], btn: "SEE WITH BOTH", btn2: null, dh: 0 }); }
    if (kind === "path") {
      if (!c.eye || !c.eye.rinnegan) return;
      const have = c.eye.paths || [];
      const left = RINNEGAN_PATHS.filter((r) => !have.includes(r.id));
      if (!left.length) { P(L, "All seven. There is nothing in the records about somebody holding all of them at once.", "n"); return; }
      const odds = cl(34 + (power(c) - 80) * 1.6 - have.length * 8, 5, 82);
      if (roll(odds)) {
        const r = pick(left);
        c.eye.paths = have.concat([r.id]);
        learn(c, L, r.j, "The " + r.n + " opened. " + r.d);
        c.stats.nin = cl(c.stats.nin + rr(3, 7));
        if (c.eye.paths.length >= 7) { addTitle(c, "All Six Paths and the Outer"); newsItem(c, c.name + " has been seen using every one of the paths. There is one record of this and it is religious rather than historical.", "BINGO BOOK", true); }
        else P(L, "That is " + c.eye.paths.length + " of the seven.", "e");
      } else { c.health = cl(c.health - rr(8, 20)); P(L, "You reached for a path that did not open. It took something out of you instead.", "b"); }
      return;
    }
    if (kind === "rinnegan") {
      if (!door(c, L, "eye")) { c.health = cl(c.health - rr(12, 24)); return; }
      if (!c.eye || c.eye.t !== "Sharingan") { if (roll(cl(20 + (power(c) - 80) * 2, 3, 60))) { c.eye.rinnegan = true; addTitle(c, "Rinnegan"); c.eye.paths = ["deva"]; ["Almighty Push", "Universal Pull", "Chibaku Tensei"].forEach((j) => learn(c, L, j)); c.eye.blind = 0; natureAll(c, L); P(L, "The rings spread across both irises.", "e"); } else { c.health = cl(c.health - rr(15, 30)); P(L, "Your body rejected the transplant. You spent a year in the dark.", "b"); } return; }
      if (roll(worn(c, "eye", rinCellOdds(c)))) rinneganOpen(c, L, "cells");
      else if (!c.senjuCells && roll(45)) { c.senjuCells = c.age; c.health = cl(c.health - rr(8, 16)); P(L, "The Senju cells took. The eyes did not change. You are carrying something that might wake in a year or in thirty: Madara's took most of his life.", "e"); }
      else { tried(c, "eye"); c.health = cl(c.health - rr(15, 30)); P(L, "Your body rejected the transplant. You spent a year in the dark.", "b"); }
    }
    if (kind === "rinne") { if (!rinneOpen(c, L)) P(L, "Not yet. The Ten-Tails' eye needs all nine beasts in you at once, or the God Tree's fruit.", "b"); }
    if (kind === "tenseigan") { if (!door(c, L, "eye")) return; if (roll(worn(c, "eye", cl(15 + (power(c) - 75) * 2, 2, 50)))) { c.eye.tenseigan = true; addTitle(c, "Tenseigan"); ["Tenseigan Chakra Mode", "Truth-Seeking Orbs"].forEach((j) => learn(c, L, j)); P(L, "Your Byakugan turned. Pale blue, ringed, older than your clan.", "e"); } else { tried(c, "eye"); P(L, "Nothing happened. Your eyes are still just very good eyes.", "b"); } }
    if (kind === "curse2") { if (roll(worn(c, "curse", cl(20 + c.stats.con * 0.45, 8, 65)))) { c.curse = 2; c.stats.nin = cl(c.stats.nin + 10); c.stats.str = cl(c.stats.str + 8); learn(c, L, "Curse Mark: Second State"); P(L, "You let the mark spread across your whole body. Your skin changed colour. So did your voice.", "e"); } else { tried(c, "curse"); c.health = cl(c.health - rr(15, 30)); P(L, "The mark spread and nearly ate you. You clawed it back.", "b"); } }
  });
  setModal(null);
}
