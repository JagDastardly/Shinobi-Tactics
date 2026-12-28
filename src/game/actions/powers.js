/* actions/powers */
import { ask } from "../systems/registry.js";
import { BEASTS, BEAST_STAGES, GREAT_VILLAGES, VILLAGES, tailed } from "../data/villages.js";
import { NC } from "../data/jutsu.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { isGone, lvlOf } from "../world/calendar.js";
import { addTitle, cap } from "../world/kagelines.js";
import { P, cl, learn, pick, power, roll, rr } from "../core/helpers.js";
import { DOJUTSU_PATHS } from "../life/starts.js";
import { RINNEGAN_PATHS, beastWhere, eyeShow, natureAll, rinneOpen, vNameOf } from "../powers/eyes.js";
import { madaraNext, madaraResurrect, madaraSkipTo, madaraTick } from "../story/madara.js";
import { isPlayerNamed } from "../world/court.js";
import { madaraScene } from "../ui/scenes.jsx";
import { door, tried, worn } from "../core/growth.js";
import { there } from "../world/incidents.js";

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
      P(L2, "You landed on " + v.name + " in the middle of the afternoon, and destroyed the gate before anybody had given the alarm.", "e");
      newsItem(c2, "Somebody has attacked " + v.name + " alone, from the sky, and has destroyed the gate.", "WAR", true);
    });
    setTimeout(() => startBattle("chunin", { type: "descent", vid, stage: 0 }, 1,
      "The gate guard and everybody who came running when the gate guard shouted."), 120);
    setModal(null);
    return;
  }
  if (kind === "warpath") {
    const targets = GREAT_VILLAGES.filter((vid2) => there(c, vid2) && !c.razed.includes((VILLAGES.find((v) => v.id === vid2) || {}).name));
    if (!targets.length) { setModal(null); return; }
    const first = targets[0];
    const v = VILLAGES.find((x) => x.id === first);
    commit((c2, L2) => {
      spend(c2);
      c2.warpath = { vid: first, stage: 0, name: v.name, queue: targets.slice(1) };
      addTitle(c2, "Declared war on the Five Great Nations");
      P(L2, "You have declared war on every hidden village that still exists, and " + v.name + " is the first one.", "e");
      newsItem(c2, "One person has declared war on every hidden village at once. " + v.name + " is the first one.", "WAR", true);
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
      if (!path.needs(c2)) { P(L2, "You do not have what these eyes need yet. The page says what is missing.", "b"); return; }
      if ((c2.eyePaths || []).includes(path.id)) { P(L2, "You have these eyes already.", "n"); return; }
      if (path.tier >= 4 && !door(c2, L2, "eye")) return;
      c2.eyePaths = (c2.eyePaths || []).concat([path.id]);
      c2.eye = { t: path.n, lv: 3, mangekyo: path.tier >= 4, rinnegan: path.id === "rinnegan" || path.id === "rinnesharingan", blind: 0, tier: path.tier };
      Object.entries(path.stats || {}).forEach(([k, n]) => { c2.stats[k] = cl(c2.stats[k] + n); });
      (path.grants || []).forEach((j) => learn(c2, L2, j, null));
      addTitle(c2, path.n);
      if (path.id === "rinnesharingan") addTitle(c2, "Planet Destroyer");
      if (path.id === "rinnegan" || path.id === "rinnesharingan") natureAll(c2, L2);
      c2.otsu = (c2.otsu || 0) + 8;
      P(L2, "Your eyes have changed: " + path.n + ". " + path.d, "e");
      newsItem(c2, (c2.epithet ? cap(c2.epithet) : c2.name) + " has been seen with eyes that no clan in any village has.", "BINGO BOOK", true);
      return;
    }
    if (kind === "tree") {
      const v = VILLAGES.find((x) => x.id === (arg || c2.village));
      if (c2.fruit) { P(L2, "The fruit has already been eaten, and there is nothing left in that country.", "n"); return; }
      if ((c2.otsu || 0) < 45) { P(L2, "You do not have enough of the blood of the Otsutsuki to make it grow yet.", "b"); return; }
      if (!door(c2, L2, "tree")) return;
      c2.treePlanted = v ? v.id : c2.village;
      P(L2, "You planted the seed outside " + (v ? v.name : "the village") + ", and a God Tree has grown there in one night. It is sucking the life out of the whole country, and everybody can see it.", "e");
      newsItem(c2, "A huge tree has grown outside " + (v ? v.name : "the village") + " in one night, and the fields around it are dead. Nobody knows what it is.", "WAR", true);
      return;
    }
    if (kind === "harvest") {
      if (!c2.treePlanted) { P(L2, "You have not planted a God Tree.", "b"); return; }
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
      P(L2, "You ate the fruit of the God Tree. You will never be tired again, and you are much stronger than any human. The country around the tree is dead.", "e"); if (v) ask("villageGone", c2, L2, v.id, "you");
      newsItem(c2, "The country around the tree is dead. Somebody has eaten its fruit, and is much stronger than any human now. Four Kage are meeting about it.", "WAR", true);
      return;
    }
    if (kind === "karma") {
      const who = (c2.kids || []).filter((k) => !k.karma)[0] || (c2.students || []).filter((x) => x.alive)[0] || (c2.team || []).filter((x) => x.alive)[0];
      if (!who) { P(L2, "There is nobody close to you who could carry the mark.", "b"); return; }
      who.karma = true;
      c2.karma = who.name;
      addTitle(c2, "Branded a vessel");
      P(L2, "You put the mark on " + who.name + " in the night, without asking. If you die, you will live on in that body.", "e");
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
      if (!who) { P(L2, "Nobody from your squad is dead, so there is nobody you could bring back.", "n"); return; }
      who.alive = true;
      addTitle(c2, "Gave their life for " + who.name);
      newsItem(c2, c2.name + " has died to bring " + who.name + " back to life.", "OBITUARIES", true);
      P(L2, "You gave your own life to bring back " + who.name + ". It worked: " + who.name + " is alive, and you are dead.", "e");
      die(c2, L2, "gave their own life to bring back " + who.name);
      return;
    }
    if (id === "edo") {
      const pool = Object.keys(NAMED).filter((k) => isGone(c2, k) && !(c2.reanimated || []).includes(k) && lvlOf(c2, k) >= 70 && !isPlayerNamed(c2, k))
        .sort((x, y) => lvlOf(c2, y) - lvlOf(c2, x));
      if (!pool.length) { P(L2, "It would not be worth it for anybody among the dead.", "n"); return; }
      const id2 = pool[0];
      c2.reanimated = (c2.reanimated || []).concat([id2]);
      c2.infamy = cl(c2.infamy + 18);
      c2.darkDeeds = (c2.darkDeeds || 0) + 2;
      c2.health = cl(c2.health - rr(4, 10));
      addTitle(c2, "Raised " + NAMED[id2].name);
      P(L2, "You killed a prisoner for the technique, and " + NAMED[id2].name + " is back from the dead, has to obey you, and hates you for it.", "e");
      newsItem(c2, "Somebody has been seen who has been dead for many years. A forbidden technique must have been used.", "BINGO BOOK", true);
      return;
    }
    if (id === "rinne") {
      c2.lifespan = (c2.lifespan || 0) - 10;
      c2.health = cl(c2.health - 30);
      c2.standing = cl(c2.standing + 30);
      addTitle(c2, "Gave a decade back to the dead");
      P(L2, "Everybody who had been killed in this place is alive again. It has cost you ten years of your life.", "e");
      newsItem(c2, "People who had been killed are alive again. Nobody knows the technique.", "THE VILLAGES", true);
      return;
    }
    if (id === "seal") {
      const loose = (c2.world && c2.world.loose) || [];
      if (!loose.length) { P(L2, "No tailed beast is free, so there is nothing to seal.", "n"); return; }
      const bid = loose[0];
      const bd = BEASTS.find((x) => x.id === bid);
      c2.world.loose = loose.filter((x) => x !== bid);
      if (c2.world.hosts[bid]) c2.world.hosts[bid] = { name: freshName(c2, null), village: c2.village, alive: true, loose: false, everTaken: true };
      c2.standing = cl(c2.standing + 20);
      c2.health = cl(c2.health - rr(20, 40));
      addTitle(c2, "Sealed the " + tailed(bd && bd.tails) + "");
      P(L2, "You sealed the beast into somebody else, and it nearly killed you. Your standing has improved.", "e");
      newsItem(c2, "The " + tailed(bd && bd.tails) + " has been sealed again. The village does not say who the host is.", "THE BEASTS", true);
      return;
    }
  });
  setModal(null);
}

export function enterSeal(game) {
  const { enterSeal, commit, spend, die, setModal } = game;
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "You had no Training actions left this year.", "n"); return; } const b = c.beast; const bd = BEASTS.find((x) => x.id === b.id);
    if (roll(cl(25 + c.stats.con * 0.5 + c.stats.int * 0.3 + b.rel * 0.4 - b.stage * 6, 5, 90))) {
      b.rel = cl(b.rel + rr(10, 25));
      if (b.stage < 5 && b.rel > b.stage * 18 + 15) {
        b.stage += 1; const st = BEAST_STAGES[b.stage];
        P(L, st.n + ": " + st.d, "e"); st.j.forEach((j) => learn(c, L, j));
        if (b.stage >= 3) { bd.j.forEach((j) => learn(c, L, j)); if (!c.natures.includes(bd.nat) && NC[bd.nat]) { c.natures.push(bd.nat); P(L, "You can use " + bd.nat + " now, because of " + b.name + ".", "e"); } }
        c.stats.cha = cl(c.stats.cha + rr(6, 12));
        if (b.stage === 5) { addTitle(c, "Perfect Jinchuriki"); P(L, "You and the tailed beast trust each other completely, and fight as one.", "e"); }
      } else P(L, "You sat down in front of the cage and talked, and " + b.name + " listened. Bond " + b.rel + ".", "g");
    } else { const d = rr(10, 25); c.health = cl(c.health - d); c.standing = cl(c.standing - rr(3, 10)); b.rel = cl(b.rel - rr(3, 8)); P(L, b.name + " took control of you, and you woke up in a crater. −" + d + " health.", "b"); if (c.health <= 0) die(c, L, "was consumed by the beast inside"); }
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
      ? "The " + tailed(b.tails) + " is in " + vn + ", sealed inside " + w.host + ". Your partner takes the left. The town below does not know yet."
      : "The " + tailed(b.tails) + " has no host. " + b.name + " is loose near " + vn + ", and it saw you first.",
    w.k === "host" ? { name: w.host, title: tailed(b.tails) + " jinchuriki of " + vn } : { name: b.name, title: tailed(b.tails) + ", loose near " + vn });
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
    P(L, "You slept next to the statue for " + n + " years.", "n");
    madaraTick(c2, L);
  });
  setModal(null);
}

/* the eighth. The first seven are paths: systems/paths.js */
export function openGate(game) {
  const { commit, spend, setModal } = game;
  commit((c, L) => { if (c.gates !== 7) return; if (!spend(c, "own")) { P(L, "You had no Training actions left this year.", "n"); return; } c.gates = 8; addTitle(c, "Opened the Eighth Gate"); learn(c, L, "Evening Elephant"); learn(c, L, "Night Guy"); c.health = 12; P(L, "You opened the Gate of Death. For a few minutes you were stronger than anybody alive. It has destroyed your body, and nobody has ever survived it for long.", "e"); });
  setModal(null);
}

export function eyeAction(game, kind) {
  const { eyeAction, commit, spend, setModal } = game;
  commit((c, L) => {
    if (!spend(c, "own")) { P(L, "You had no Training actions left this year.", "n"); return; }
    if (kind === "eternal") { c.eye.eternal = true; c.eye.blind = 0; c.sibling.alive = false; learn(c, L, "Perfect Susanoo"); addTitle(c, "Eternal Mangekyo"); P(L, c.sibling.name + " gave you both eyes, and died. You will never go blind now.", "e");
      eyeShow(c, { stage: "emk", lv: 3, mk: c.eye.power || null, k: "eternal", head: "TWO PAIRS, ONE SIGHT", title: "Eternal Mangekyo Sharingan", story: "You have the eyes of " + c.sibling.name + " now. You will never go blind, and your Susanoo is complete.", gains: [], unlock: ["Perfect Susanoo"], btn: "Open your eyes", btn2: null, dh: 0 }); }
    if (kind === "path") {
      if (!c.eye || !c.eye.rinnegan) return;
      const have = c.eye.paths || [];
      const left = RINNEGAN_PATHS.filter((r) => !have.includes(r.id));
      if (!left.length) { P(L, "You can use all seven of the paths. Nobody else has done that since the Sage of the Six Paths.", "n"); return; }
      const odds = cl(34 + (power(c) - 80) * 1.6 - have.length * 8, 5, 82);
      if (roll(odds)) {
        const r = pick(left);
        c.eye.paths = have.concat([r.id]);
        learn(c, L, r.j, "The " + r.n + " opened. " + r.d);
        c.stats.nin = cl(c.stats.nin + rr(3, 7));
        if (c.eye.paths.length >= 7) { addTitle(c, "All Six Paths and the Outer"); newsItem(c, c.name + " can use all seven of the paths. Only the Sage of the Six Paths could do that before.", "BINGO BOOK", true); }
        else P(L, "You can use " + c.eye.paths.length + " of the seven paths now.", "e");
      } else { c.health = cl(c.health - rr(8, 20)); P(L, "You tried to learn another path, and it did not work. It has cost you some health.", "b"); }
      return;
    }
    if (kind === "rinne") { if (!rinneOpen(c, L)) P(L, "You do not have this eye yet. You need all nine beasts inside you at once, or the fruit of the God Tree.", "b"); }
    if (kind === "curse2") { if (roll(worn(c, "curse", cl(20 + c.stats.con * 0.45, 8, 65)))) { c.curse = 2; c.stats.nin = cl(c.stats.nin + 10); c.stats.str = cl(c.stats.str + 8); learn(c, L, "Curse Mark: Second State"); P(L, "The mark has spread over your whole body, and you can control it. Your skin becomes dark when you use it, and you are much stronger then.", "e"); } else { tried(c, "curse"); c.health = cl(c.health - rr(15, 30)); P(L, "The mark spread over your body, and you could not control it. You only just got it back. It has cost you a lot of health.", "b"); } }
  });
  setModal(null);
}
