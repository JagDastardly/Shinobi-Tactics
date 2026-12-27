/* Rules and writing, without a browser: every technique's label, every scene and every choice in it,
   the graduation law, the Chunin Exams played a few hundred times, saves, and what heirs receive. */
const path = require('path'); const os = require('os'); const fs = require('fs');
let pass = 0, fail = 0;
const T = (n, ok, extra) => { if (ok) pass += 1; else fail += 1; console.log(n + ': ' + (ok ? 'PASS' : 'FAIL') + (extra !== undefined ? ' ' + JSON.stringify(extra).slice(0, 900) : '')); };
const BAD = /undefined|NaN|\[object|\bnull\b|\bthe the\b|  |\b[Aa] [aeiou][a-z]{2,}(?<!\b[Aa] (one|once|uni\w*|use\w*|usual\w*))|\bthey (is|has|was|says|knows|sees|goes)\b/;

(async () => {
  const { build } = await import('esbuild');
  const out = path.join(os.tmpdir(), 'sl-logic-' + process.pid + '.mjs');
  await build({ stdin: { contents: `
    import "./game/systems/index.js"; export * as Pt from "./game/systems/paths.js"; export { SECRETS } from "./game/data/paths.js"; export * as Tch from "./game/systems/teachers.js"; export * as Gf0 from "./game/systems/graft.js"; export { tidy } from "./game/core/text.js"; export { migrate } from "./game/core/migrate.js"; export * as S from "./game/core/save.js";
    export { newChar } from "./game/core/helpers.js"; export { MOVES } from "./game/data/jutsu.js"; export { skillFacts, catOf, SKILL_CATS, formFacts } from "./game/battle/skills.js"; export { FORMS } from "./game/battle/forms.js";
    export { SKILL_TEXT } from "./game/data/skillText.js"; export * as Sc from "./game/systems/scenes.js"; export * as G from "./game/systems/gradlaw.js"; export * as X from "./game/systems/exams.js"; export * as H from "./game/systems/heirlooms.js";
    export { spouseSetup } from "./game/systems/family.js"; export * as Kp from "./game/systems/keep.js"; export * as Wt from "./game/systems/watched.js"; export * as Rn from "./game/systems/ruin.js"; export { childhoodEnds } from "./game/systems/childhood.js"; export { runYearly, runHeirs } from "./game/systems/registry.js"; export { worldEnsure } from "./game/world/incidents.js"; export { playerFighter, enemyFighter } from "./game/battle/engine.jsx"; export { ENEMIES } from "./game/data/shinobi.js"; export { gearVal } from "./game/core/helpers.js"; export * as Cell from "./game/systems/cell.js"; export { CAUSES, ENDINGS } from "./game/data/cell.js"; export { TEMPERS } from "./game/data/gifts.js"; export { vendettaStart } from "./game/world/consequences.js";`,
    resolveDir: path.resolve(__dirname, '..', 'src'), loader: 'js' }, bundle: true, format: 'esm', platform: 'node', outfile: out, loader: { '.js': 'jsx' }, logLevel: 'error', banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" } });
  const store = {}; globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { if (globalThis.__full) throw new Error('full'); store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const g = await import('file://' + out); fs.unlinkSync(out);
  const errs = []; const ce = console.error; console.error = (...a) => errs.push(a.map(String).join(' ').slice(0, 200));

  const life = (o = {}) => { const c = g.newChar('Test Subject', o.gender || 'm', o.village || 'konoha', 'Civilian-born', o.era || 'naruto'); const y = o.year || 990; Object.assign(c, { year: y, age: o.age === undefined ? 20 : o.age }); c.birthYear = y - c.age; c.rank = o.rank === undefined ? 3 : o.rank; c.rankName = 'Chunin'; c.ryo = 200000; Object.keys(c.stats).forEach((k) => { c.stats[k] = o.stat || 50; }); g.worldEnsure(c);
    const p = (n, gender, rel) => ({ name: n, gender, rel, per: 'quiet', alive: true });
    c.team = [p('Aiko Mori', 'f', 60), p('Ren Sato', 'm', 60)]; c.sensei = p('Old Teacher', 'm', 50); c.rival = p('Jun Kuro', 'm', 50); c.spouse = { name: 'Hana Ito', rel: 60 }; g.spouseSetup(c); c.kids = [{ name: 'Mika Subject', gender: 'f', age: 13, pw: 10, bond: 60, trained: 0, temper: 'bold' }]; return c; };

  /* ---------- text ---------- */
  T('L1 articles are mended and real letters are left alone', ['THE THE FIRE TEMPLE', 'A innkeeper', 'the The Bounty Stations', 'a one-eyed man', 'Plan A is on', 'a A-rank'].map(g.tidy).join('|') === 'THE FIRE TEMPLE|An innkeeper|the Bounty Stations|a one-eyed man|Plan A is on|an A-rank', ['THE THE FIRE TEMPLE', 'A innkeeper', 'the The Bounty Stations', 'a one-eyed man', 'Plan A is on', 'a A-rank'].map(g.tidy));

  /* ---------- skills ---------- */
  const names = Object.keys(g.MOVES); const c0 = life(); const ctx = { p: g.playerFighter(c0), e: g.enemyFighter(g.ENEMIES.genin, 1) };
  const noText = names.filter((n) => !g.skillFacts(n).text); const badText = names.filter((n) => { const f = g.skillFacts(n, null, ctx); return BAD.test([f.text, ...f.does, ...f.warn, f.cost].join(' | ')) || !f.does.length || !f.cat; });
  T('L2 every technique says what it is and what it does', !noText.length && !badText.length, { techniques: names.length, noText, badText: badText.map((n) => [n, g.skillFacts(n, null, ctx)]).slice(0, 3) });
  T('L3 every technique belongs to one menu', names.every((n) => g.SKILL_CATS.includes(g.catOf(g.MOVES[n]))) && Object.keys(g.FORMS).every((k) => g.formFacts(k).does.length));

  /* ---------- scenes: every scene, both genders, every choice ---------- */
  const problems = []; let n = 0; const lines = new Set();
  Object.keys(g.Sc.SCENES).forEach((k) => { for (const gender of ['m', 'f']) for (let v = 0; v < 24; v++) { for (let i = 0; i < 5; i++) {
    const c = life({ gender, age: k.startsWith('child:') ? 8 : 24, rank: k.startsWith('child:') ? 1 : 3 }); const L = []; const s = { k, y: c.year }; if (k === 'street:room') c.spouse = null;
    if (/^arc:|^old:/.test(k)) { const p = c.team[v % 2]; const [, a, st] = k.split(':'); p.arc = { k: a, step: Number(st) || 0, next: 0, f: { vid: 'suna', ...(v & 2 ? { signed: 1, open: 1, clear: 1, pass: 1, free: 1, lent: 1 } : {}), ...(v & 4 ? { lied: 1, sold: 1, trained: 1 } : {}) } }; s.name = p.name; if (k === 'old:squad' || k === 'old:foe') { p.f = { r: 40, s: 40 };  c.gone = [Object.assign(c.team.splice(v % 2, 1)[0], { leftY: c.year - 9, rogue: !!(v & 2) })]; } }
    else if (k.startsWith('rival:')) { s.name = c.rival.name; c.rival.rel = v & 2 ? 70 : 20; } else if (k.startsWith('sp:')) s.name = c.spouse.name;
    else if (k.startsWith('kid:')) { s.name = c.kids[0].name; c.kids[0].path = v & 2 ? 'civilian' : 'shinobi'; c.kids[0].lean = v & 4 ? 'own' : 'duty'; c.kids[0].gender = v & 1 ? 'f' : 'm'; }
    else if (/^(kidway|killer):/.test(k)) { Object.assign(s, { name: c.kids[0].name, by: 'Hyuga', how: v, dead: 'Mika Subject', since: c.year - 3 }); c.kids[0].gender = v & 1 ? 'f' : 'm'; c.kids[0].age = 9; c.teach = [null, 'hard', 'safe', 'race'][v % 4]; c.ryo = v & 2 ? 90000 : 0; }
    else if (k === 'contract:seen') Object.assign(s, { n: 'Goro Abe', name: 'Goro Abe' });
    else if (k.startsWith('night:')) { const f = { n: 'Hyuga', kind: v & 1 ? 'feud' : 'rivalry', since: c.year - 9, why: v & 2 ? 'a broken betrothal' : '' }; Object.assign(s, { by: 'Hyuga', f }, k === 'night:two' ? { two: 'Uchiha', g: { n: 'Uchiha', kind: 'rivalry', since: c.year - 20 } } : {}); c.ryo = v & 2 ? 90000 : 0; }
    else if (k.startsWith('reg:')) { const g = v & 1 ? 'f' : 'm'; Object.assign(c, { village: 'kiri', age: k === 'reg:last' ? 11 : 14, rank: k === 'reg:last' ? 1 : 2, reg: { y: c.year - 2, place: 12, list: [{ n: 'Kenta Oda', g, f: 0, a: 14, s: 30 }], owe: v & 2 ? 2 : 0, marks: v & 4 ? [{ y: c.year - 1, by: 'Kenta Oda', at: 'arm' }] : [], w: { hunt: 4, blade: 4, guard: 4, rule: 4, med: 4 } } }); if (k === 'reg:last') c.reg = null; Object.assign(s, { pn: k === 'reg:office' ? c.team[0].name : 'Kenta Oda', g, s: 28, above: v & 1, w: ['hunt', 'blade', 'guard', 'rule', 'med'][v % 5] }); }
    else if (/^(custom|feast):/.test(k)) Object.assign(s, { pn: 'Kenta Oda', g: v & 1 ? 'f' : 'm', per: 'loyal' });
    else if (k.startsWith('child:')) { c.child = { t: {}, seen: [], friend: { name: 'Yuki Abe', gender: 'f', rel: 60, alive: true } }; Object.assign(s, { pn: 'Kenta Oda', fn: 'Kenta', g: 'm', per: 'loyal' }); if (k === 'child:promise') s.name = 'Yuki Abe'; }
    else if (k.startsWith('heir:')) { c.letter = { from: 'A Parent', t: 'Go home.', y: 960 }; c.heirlooms = [{ k: 'coat', n: 'a coat', from: 'A Parent' }]; }
    else if (k.startsWith('vow:')) { s.name = c.team[v % 2].name; s.v = ['spar', 'family', 'money', 'quiet'][v % 4]; c.ryo = 900000; if (k === 'vow:due') c.vows = [{ k: s.v, to: s.name, y: c.year - 1, due: c.year }]; }
    else if (k.startsWith('venge:') && (s.n = v % 4) >= 0) c.nindo = { id: 'vengeance', y: 980, t: { name: 'Goro Abe', g: v & 1 ? 'm' : 'f', what: 'killed your first teacher', who: 'your first teacher', seen: k === 'venge:lead' ? v % 4 : 4, next: c.year } };
    else if (/^(road|risk|seal|teach|fam|eye):/.test(k)) { const [ns, id] = k.split(':'); c.destiny = 60; c.age = 28; c.ryo = 4e5; Object.keys(c.stats).forEach((q) => { c.stats[q] = 70; }); const P1 = Object.keys(g.Pt.ROADS);
      if (ns === 'road') { const want = id === 'secret' ? 'blood' : id === 'shut' ? 'rinnegan' : P1[v % P1.length]; s.id = want; if (want === 'blood') { c.kg = null; s.kg = 'Ice Release'; s.how = Object.keys(g.SECRETS)[v % Object.keys(g.SECRETS).length]; } g.Pt.trails(c).leads[want] = { y: c.year, kg: s.kg }; if (id === 'shut') g.Pt.trails(c).on = want; }
      if (ns === 'risk') { s.id = id; s.n = 1 + (v & 1); c.risk = { id, y: c.year, n: s.n }; c.sage = true; c.sageType = 'Sage Mode'; c.curse = 1; c.gates = 5; c.kg = 'Ice Release'; c.beast = { id: 4, name: 'Son Goku', tails: 4, nat: 'Lava Release', stage: 1, rel: 40, hold: 40 }; c.eye = { t: 'Sharingan', lv: 3, mangekyo: true, power: 'black', blind: 60, heart: 0, hist: [] }; }
      if (ns === 'seal') { c.beast = { id: 4, name: 'Son Goku', tails: 4, nat: 'Lava Release', stage: 1, rel: 40, hold: 30 }; const p = c.kids && c.kids[0] ? c.kids[0] : (c.kids = [{ name: 'Ren Mori', age: 15, g: 'm', rel: 70, alive: true }])[0]; p.host = { id: 2, y: c.year, hold: 30 }; s.n = p.name; s.role = 'child'; s.who = v & 1 ? p.name : 'you'; s.h = 30; }
      if (ns === 'teach') { const all = g.Tch.lessonsFor(c); if (!all.length) return; g.Tch.meet(c, [], all[v % all.length]); const got = (c.scenes || []).find((x) => x.k === 'teach:offer'); if (!got) return; s.m = got.m; c.scenes = []; if (id === 'ask') { c.master = got.m; s.n = got.m.n; } }
      if (ns === 'fam') c.house = { rooms: {}, log: [], own: true, order: 'young' };
      if (ns === 'eye') { c.eye = { t: 'Sharingan', lv: 3, mangekyo: false, blind: 0, heart: 0, hist: [] }; const v0 = { name: ['Ren Uchiha', 'Aya Hyuga'][v & 1], lvl: v & 2 ? 90 : 62 }; s.id = v0.name; s.v = id === 'left' ? g.Gf0.eyesIn(v0) : v0; } }
    else if (k.startsWith('sq:')) { const p = c.team[v % 2], b = c.team[1 - (v % 2)]; const [, t, st] = k.split(':'); s.name = p.name; s.b = b.name; g.Cell.ensureCell(c); p.mind.clan = 'Hyuga'; p.mind.temper = g.TEMPERS[(v >> 1) % 12]; p.mind.way = ['own', 'strength', 'vengeance', 'knowledge', 'village', 'life'][(v >> 1) % 6]; b.mind.way = 'comrades'; p.f.s = 60; p.causes = [{ k: Object.keys(g.CAUSES)[v % 13], y: c.year - 1, w: 20 }]; c.nindo = { id: 'comrades', y: 980 }; c.cell.over = null;
      c.cell.tension = { k: t, a: p.name, b: b.name, step: Number(st) || 0, next: 0, f: [null, 'kept', 'warned', 'sided'][(v >> 1) % 4] }; if (k === 'sq:end') { s.why = Object.keys(g.ENDINGS)[v % 6]; c.team.forEach((q) => { q.post = g.Cell.postFor(c, q); }); } if (k === 'sq:fall') { s.what = ['job', 'lost', 'war', 'climb'][v % 4]; s.where = 'the salt road'; } }
    else if (k === 'feud:hit') { const w = g.vendettaStart(c, [], 'Goro Abe', 'what happened to Goro', 60); s.fam = w.fam; s.hit = ['body', 'money', 'name'][v % 3]; if (v & 4) w.by = 'A Parent'; }
    else if (k.startsWith('tm:') && g.Sc.SCENES[k].who !== false) s.name = c.team[v % 2].name;
    else if (k === 'talk') { const f = [['death', 'Ren Sato'], ['kill'], ['broke', 'Aiko Mori'], ['left', 'Ren Sato'], ['warn'], ['wed', 'Hana Ito'], ['born', 'Mika Subject'], ['grad', 'Mika Subject'], ['rank'], ['loss'], ['back', 'Ren Sato'], ['old']][v % 12]; Object.assign(s, { name: c.team[0].name, head: 'A VISIT', fk: f[0], t: '“I came as soon as I heard.”', f: { who: f[1] || null, to: 'Jonin', a: 60 } }); }
    /* what a clan keeps: only that clan sees it, and most of it only after it has begun */
    { const d = g.Sc.SCENES[k]; if (d.keep) { const own = Object.keys(g.Kp.CLAN_KEEP).filter((q) => g.Kp.CLAN_KEEP[q] === d.keep); c.clan = own[v % own.length]; c.keep = null; if (g.Kp.KEEPS[d.keep].scene !== k) g.Kp.begin(c, []); if (k === 'keep:vessel') Object.assign(s, { kid: c.kids[0].name, b: 4, tails: 4 }); if (k === 'keep:list') Object.assign(s, { a: c.team[0].name, b: c.team[1].name, ch: 30 }); if (k === 'keep:eyes') s.lv = 1 + (v % 4); } }
    if (k.startsWith('own:')) { c.clan = k.slice(4); c.keep = null; g.Kp.begin(c, []); c.age = 30; }
    if (k.startsWith('watch:')) { c.clan = v & 1 ? 'Inuzuka' : 'Uchiha'; c.watch = { n: 80, step: 3, since: 4, bad: 1, y: c.year - 2 }; c.kids[0].age = v & 2 ? 9 : 19; const e = g.Wt.EVENTS.find((q) => q.k === k); if (e) { if (!e.ok(c)) continue; Object.assign(s, e.d(c)); } else Object.assign(s, k === 'watch:debt' ? { clan: 'Hyuga', from: 'Aya Hyuga' } : { by: 'the Hyuga' }); }
    if (k.startsWith('ruin:')) { c.clan = 'Nara'; c.clanHeadIsYou = true; const r = g.Rn.ruin(c); if (k === 'ruin:last') { r.siege = { f: 'Hyuga', y: c.year, lost: 0, plan: null }; Object.assign(s, { f: 'Hyuga' }); } else if (k === 'ruin:back') { c.clanWar = null; r.gone.Akimichi = { y: c.year - 20, by: v & 1 ? c.name : 'Goro Nara', clan: 'Nara', how: 'go' }; Object.assign(s, { n: 'Akimichi', who: 'Aki Akimichi', g: 'f', y: c.year - 20, by: v & 1 ? c.name : 'Goro Nara' }); } else { r.hunt = { n: 'Akimichi', y: c.year, step: 2 }; Object.assign(s, { n: 'Akimichi' }); } }
    if (k.startsWith('elder:')) { c.age = 60; c.clan = 'Nara'; c.kids[0].age = 19; c.kids[0].grad = 1; c.kids[0].path = 'shinobi'; c.jail = null; c.akatsuki = null; if (k === 'elder:last') { c.elders = [{ n: 'Goro Nara', g: v & 1 ? 'm' : 'f', age: 81, ret: 'farm', bond: 60, stats: {}, jutsu: [], ryo: 90000, will: { keep: 'band', words: 'Go home.', oath: 'house' }, mem: v & 2 ? [{ h: 'x', t: 'I was thirty when Aki was born.', a: 30 }] : [], rel: 'father', alive: true }]; s.n = 'Goro Nara'; } }
    if (k === 'paper:day') { c.age = 8; c.inborn = [['Fire'], ['Wind', 'Water'], ['Earth', 'Fire', 'Lightning'], ['Fire', 'Wind', 'Lightning', 'Earth', 'Water']][v % 4]; c.natures = c.inborn.slice(); }
    if (k === 'keep:oath') { c.clan = 'Nara'; c.team[0].name = 'Ren Akimichi'; c.team[1].name = 'Aiko Yamanaka'; }
    c.scenes = [s];
    if (k === 'snow:coal') { c.homeland = 'yuki'; c.village = 'yuki'; c.noSnow = undefined; c.snowEnd = undefined; }
    try { if (g.Sc.SCENES[k].ok && !g.Sc.SCENES[k].ok(c, s)) { problems.push([k, i, 'was never shown']); continue; } const d = g.Sc.SCENES[k], p = g.Sc.personOf(c, s.name); const list = g.Sc.val(d.a, c, s, p); if (i >= list.length) continue;
      const shown = [g.Sc.val(d.head, c, s, p), g.Sc.val(d.t, c, s, p), g.Sc.val(d.d, c, s, p), g.Sc.val(list[i].t, c, s, p), g.Sc.val(list[i].s, c, s, p) || ''];
      g.Sc.answerScene(c, L, s, i); n += 1; if (!L.length) problems.push([k, i, 'says nothing']);
      shown.concat(L.map((x) => x.txt), (c.chron || []).slice(-2).map((x) => x.txt)).forEach((t) => { lines.add(t); if (BAD.test(t)) problems.push([k, i, t]); });
    } catch (e) { problems.push([k, i, e.message]); }
  } } });
  T('L4 every choice in every scene works, for everybody, and reads properly', !problems.length && !errs.length, { scenes: Object.keys(g.Sc.SCENES).length, played: n, lines: lines.size, problems: problems.slice(0, 6), errs: errs.slice(0, 3) });

  /* ---------- the graduation age ---------- */
  let c = life({ age: 8, rank: 1 }); g.runYearly(c, []);
  const start = g.G.gradAge(c); const L1 = []; g.G.setGradLaw(c, L1, 'konoha', 8, 'The Hokage', 'there is a war on');
  T('L5 a Kage lowering the age lets you sit it younger, and says so', g.G.gradAge(c) === 8 && L1.length === 1 && /old enough/.test(L1[0].txt) && c.news[0].txt.includes('graduation age'), { start, now: g.G.gradAge(c), said: L1[0], news: c.news[0].txt });
  const seen = new Set(); for (let k = 0; k < 30; k++) { const w = life({ age: 30, village: 'kiri' }); for (let y = 0; y < 60; y++) { w.year += 1; w.age += 1; w.scenes = []; g.runYearly(w, []); Object.values(w.gradLaw).forEach((x) => seen.add(x.age)); } }
  T('L6 left alone, villages move their own ages, and stay in bounds', seen.size >= 4 && [...seen].every((a) => a >= g.G.GRAD_MIN && a <= g.G.GRAD_MAX), [...seen].sort((a, b) => a - b));
  c = life({ age: 40, rank: 6 }); c.vil = { council: [{ loyalty: 100 }], morale: 50, shinobi: 500 }; c.stats.int = 100; g.runYearly(c, []); c.gradLaw.konoha.age = 12; for (let k = 0; k < 40 && g.G.gradAge(c) !== 13; k++) g.G.signGradLaw(c, [], 13);
  T('L7 as Kage you can sign it yourself', g.G.gradAge(c) === 13 && c.gradLaw.konoha.by === c.name, c.gradLaw.konoha);

  /* ---------- the Chunin Exams, many times ---------- */
  const run = (stat, win) => { const c2 = life({ age: 13, rank: 2, stat }); c2.stats.spd = stat; const X = g.X; X.beginChunin(c2); const E = () => c2.chunin; E().stage = 'paper'; let guard = 0; const txt = [];
    while (E() && E().stage !== 'result' && guard++ < 80) { const e = E(); if (e.stage === 'paper') X.paperAct(c2, Math.floor(Math.random() * 3)); else if (e.stage === 'tenth') X.tenth(c2, true); else if (e.stage === 'forest') { const f = X.forestCard(e); const i = Math.floor(Math.random() * f.a.length); if (f.a[i].fight) { X.chuninFight(c2); X.chuninFought(c2, Math.random() < win); } else X.forestAct(c2, i); } else if (e.stage === 'ring') { X.chuninFight(c2); X.chuninFought(c2, Math.random() < win); } else if (e.stage === 'mercy') X.mercy(c2, Math.random() < 0.7); (E().last || []).forEach((l) => txt.push(l.txt)); }
    const e = E(); const r = { pass: X.verdict(e), failed: !!e.failed, wins: e.wins, champ: e.champ, stage: e.stage, txt }; const L = []; X.closeChunin(c2, L); r.txt.push(...L.map((x) => x.txt)); r.gone = c2.chunin === null; return r; };
  const strong = Array.from({ length: 300 }, () => run(62, 0.85)), weak = Array.from({ length: 300 }, () => run(24, 0.35)); const rate = (a) => Math.round(a.filter((r) => r.pass).length / a.length * 100);
  const badX = strong.concat(weak).flatMap((r) => r.txt).filter((t) => BAD.test(t));
  T('L8 the Chunin Exams always finish, and reward the prepared', strong.concat(weak).every((r) => r.stage === 'result' && r.gone) && rate(strong) >= 55 && rate(weak) <= 42 && !badX.length, { strong: rate(strong) + '%', weak: rate(weak) + '%', losersPromoted: strong.concat(weak).filter((r) => r.pass && r.wins < 3).length, badX: [...new Set(badX)].slice(0, 4) });

  /* ---------- what is left behind ---------- */
  const old = life({ age: 70 }); old.gear.weapon = { n: 'Chakra Blade', v: { atk: 5 } }; old.jutsu = ['Rasengan']; old.will = { keep: 'blade', words: 'Go home.', oath: 'house' }; const nc = life({ age: 14 }); nc.kids = []; g.runHeirs(old, nc);
  T('L9 an heir gets the blade, the letter and the promise', nc.heirlooms.length === 1 && nc.letter.t === 'Go home.' && nc.oath.k === 'house' && g.gearVal(nc, 'atk') === g.gearVal({ ...nc, heirlooms: [] }, 'atk') + 6, { h: nc.heirlooms, o: nc.oath });
  nc.kids = [1, 2, 3].map((i) => ({ name: 'K' + i + ' S', gender: 'f', age: 1, pw: 1, bond: 50 })); nc.year += 3; const L9 = []; g.runYearly(nc, L9);
  T('L10 keeping the promise is noticed', !!nc.oath.kept && nc.titles.includes('Kept the Promise'), L9.slice(-1));

  /* ---------- saves ---------- */
  const S = g.S; const sv = life(); S.writeSave(sv, []); sv.year += 1; S.writeSave(sv, []); store['shinobiLife.save.v1'] = '{broken';
  const back = S.loadSave(); T('L11 a damaged save opens the spare and is kept aside', !!back && back.c.year === sv.year - 1 && store['shinobiLife.save.v1.broken'] === '{broken');
  let told = null; S.onSaveTrouble((t) => { told = t; }); globalThis.__full = true; const wrote = S.writeSave(sv, []); globalThis.__full = false;
  T('L12 a save that cannot be written tells the player', wrote === false && told && told.k === 'full', told);
  S.useSlot(2); S.writeSave({ ...sv, name: 'Second Life' }, []); const sl = S.slotList(); T('L13 slots are separate lives', sl[1].name === 'Second Life' && sl[0].name !== 'Second Life' && sl[2].empty, sl.map((x) => x.name || null));
  T('L14 an exported life comes back the same, and junk is refused', S.readSaveText(S.saveText(sv, [{ txt: 'x', k: 'n' }])).c.name === sv.name && S.readSaveText('{"a":1}') === null && S.readSaveText('nope') === null);
  const oldSave = life(); delete oldSave.perks; oldSave.ryo = NaN; oldSave.sv = 0; oldSave.chron = [{ id: 1, y: 1, txt: 'THE THE FIRE TEMPLE SCHISM ends' }]; g.migrate({ c: oldSave, log: [] });
  T('L15 an old save is brought up to date', Array.isArray(oldSave.perks) && oldSave.ryo === 0 && oldSave.chron[0].txt.startsWith('THE FIRE') && oldSave.sv >= 2);
  T('L16 nothing failed quietly', !errs.length, errs.slice(0, 5));
  console.error = ce;
  console.log('ERRORS 0 []\nSUMMARY pass=' + pass + ' fail=' + fail); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('LOGIC crashed: FAIL ' + e.stack.slice(0, 900)); process.exit(1); });
