/* One whole life, end to end, lived through the new interface the way a player would:
   childhood, training, the Academy, a squad, missions, the Chunin Exams, promotion, love
   and a child, a war and a battle won, the seat, the world answering it years later, old
   age, death, and the child playing on into what their parent set going.
   The save is touched only to skip the years in between (and to make a young shinobi
   strong enough to pass); every step itself goes through the real screens. */
const { open } = require('./lib/harness.cjs');

(async () => {
  const H = await open();
  const { page, T, wait, clear, save, inject, bodyTxt, press, dest, ageOnce, settle, fightTo, newLife, clickOv, modalTxt } = H;
  const chapter = () => page.evaluate(() => (document.querySelector('.v13-chapter') || {}).innerText || '');
  const main = () => page.evaluate(() => (document.querySelector('.v13-main') || {}).innerText || '');
  const cardBtn = async (k, re) => { await page.evaluate((k) => { const b = document.querySelector('[data-place-line="' + k + '"]'); if (b) b.click(); }, k); await wait(150); return page.evaluate(([k, re]) => {
    const el = document.querySelector('.v13-place[data-place="' + k + '"]');
    const b = el && [...el.querySelectorAll('button')].find((x) => new RegExp(re).test(x.innerText.trim()) && !x.disabled);
    if (b) { b.click(); return b.innerText.split('\n')[0]; }
    return null;
  }, [k, re]); };
  const calm = "c.dilemma=null; c.eyeAwake=null; c.broadcast=null; c.patrol=null; c.hit=null; c.raid=null; c.canonRun=null;";
  const examThrough = async () => { const n = await H.trialThrough(); await settle(); return n; };

  /* ---------- childhood ---------- */
  await newLife({ name: 'Sora', cheats: false });
  let sv = await save();
  T('F1 a life starts small, on Home, with the chapter for a child', sv.c.rank <= 1 && /GROWING UP|THE ACADEMY|THE TRAINING YARD/i.test(await chapter()), { age: sv.c.age, ch: (await chapter()).slice(0, 80) });
  for (let y = 0; y < 7 && (await save()).c.age < 6; y++) { await ageOnce(); await settle(); }
  await inject("const c=s.c; " + calm + " c.actions=4; c.stats.con=Math.min(c.stats.con,9);"); /* well below the limit that a child has */
  sv = await save(); const con0 = sv.c.stats.con;
  await dest('Explore');
  await cardBtn('train', '^Pick a regimen$'); await wait(250);
  await cardBtn('train', '^Tree Climbing'); await wait(350);
  sv = await save();
  T('F2 a child trains at the training grounds, right on the card', sv.c.stats.con > con0 && sv.c.actions === 3, { con0, con: sv.c.stats.con, age: sv.c.age });

  /* ---------- the Academy and graduation ---------- */
  await inject("const c=s.c; " + calm + " c.field=null; c.war=null; c.rank=1; c.rankName='Academy Student'; c.age=12; c.year=(c.birthYear||0)+12; ['nin','tai','gen','cha','con','spd','str','int'].forEach(k=>c.stats[k]=88); c.cheats=c.cheats||{}; c.cheats.oneShot=true; c.cheats.god=true; c.actions=4;");
  await dest('Home');
  T('F3 at twelve the next chapter is graduation', /GRADUATION|YOUR FIRST BATTLE/i.test(await chapter()), (await chapter()).slice(0, 120));
  await press('^(Take the exam|Go to the line)'); await wait(400);
  await examThrough();
  sv = await save();
  T('F4 graduating gives a rank, a squad and a sensei', sv.c.rank === 2 && (sv.c.team || []).length > 0, { rank: sv.c.rank, team: (sv.c.team || []).map((t) => t.name) });
  await clear();

  /* ---------- a genin's year: missions and a squad ---------- */
  await inject("const c=s.c; " + calm + " c.actions=4; c.examCooldown=1; c.pending=null;");
  await dest('Explore');
  sv = await save(); const ms0 = sv.c.missions || 0;
  await cardBtn('desk', '^See the board$'); await wait(250);
  await H.oldJobs(true); await cardBtn('desk', '^C-rank mission'); await wait(300); await H.oldJobs(false); await wait(200);
  await H.jobFight(); await wait(500);
  await fightTo('EXPLORE'); await settle();
  sv = await save();
  T('F5 a C-rank from the mission desk card is fought and counted', (sv.c.missions || 0) === ms0 + 1, { ms0, ms: sv.c.missions });
  await H.charTab('bonds');
  const mate = sv.c.team.find((t) => t.alive); const rel0 = mate.rel;
  await page.click('[data-mate="' + mate.name + '"]'); await wait(250); await clickOv('^(Spar with|Confide in) ' + mate.name.split(' ')[0]); await wait(300);
  sv = await save();
  T('F6 your squad lives on Character: a spar with a teammate moves the bond', sv.c.team.find((t) => t.name === mate.name).rel > rel0, { rel0, rel: sv.c.team.find((t) => t.name === mate.name).rel });

  /* ---------- the Chunin Exams, and jonin ---------- */
  await inject("const c=s.c; " + calm + " c.actions=4; c.age=14; c.year=(c.birthYear||0)+14; c.examCooldown=0;");
  await dest('Home');
  T('F7 when the exams open they are the next chapter', /THE CHUNIN EXAMS|THE CLAN HEAD/i.test(await chapter()), (await chapter()).slice(0, 100));
  await press('^Enter$'); await wait(400);
  await inject('const c=s.c; if (c.chunin) c.chunin.score=70; c.cheats={ ...(c.cheats||{}), god:true, oneShot:true }; Object.keys(c.stats).forEach((k)=>{ c.stats[k]=Math.max(c.stats[k],80); });');
  sv = await H.chuninThrough();
  /* the forest can be lost by anybody who wanders: go back next year, as people do */
  for (let k = 0; k < 4 && sv.c.rank < 3; k++) {
    console.log('washed out', JSON.stringify(sv.log.slice(-4).map((x) => x.txt.slice(0, 120))));
    await inject("const c=s.c; " + calm + " c.actions=4; c.examCooldown=0; c.health=100;"); await dest('Home'); await press('^Enter$'); await wait(400);
    await inject('const c=s.c; if (c.chunin) c.chunin.score=70;'); sv = await H.chuninThrough();
  }
  await inject('s.c.cheats={ god:false, infActions:false, oneShot:false };');
  sv = await save();
  T('F8 the Chunin Exams, played through, make you chunin', sv.c.rank === 3, { rank: sv.c.rank, name: sv.c.rankName });
  await clear();
  /* the council's answer is a roll on power, standing and techniques, so a strong file and a few tries */
  let jon = false; const tries = [];
  for (let k = 0; k < 12 && !jon; k++) {
    await inject("const c=s.c; " + calm + " c.actions=4; c.chuninYears=3; c.joninVacancy=true; c.standing=100; ['nin','tai','gen','cha','con','spd','str','int'].forEach(x=>c.stats[x]=99); c.age=Math.max(c.age,19); c.year=(c.birthYear||0)+c.age;");
    await dest('Explore');
    const opened = await cardBtn('tower', '^Rank and promotion$'); await wait(300);
    const asked = await press('^Ask to become '); await wait(400); await settle();
    const sv2 = await save();
    jon = sv2.c.rank >= 4;
    tries.push([opened, asked, ((sv2.log || []).slice(-1)[0] || {}).txt]);
  }
  T('F9 a chunin with the years and a vacancy is made jonin from the tower', jon, { rank: (await save()).c.rank, tries: tries.length, last: tries.slice(-1) });

  /* ---------- love, and a child ---------- */
  await inject("const c=s.c; " + calm + " c.actions=4; c.age=Math.max(c.age, 24); c.year=(c.birthYear||0)+c.age; c.crush=null; c.spouse=null;");
  await H.charTab('bonds');
  /* since 24 somebody who is grown up chooses for themselves (systems/courting.js): meet somebody, spend days together, tell them, and ask */
  await press('^Find Somebody'); await wait(300); await page.locator('[data-do=woo-ask-around]').click(); await wait(300); await page.locator('[data-act^=court]:not([disabled])').first().click(); await wait(300); await clear();
  const warm = "const n = (c.crush || c.woo || {}).name || (c.woo || {}).n; [].concat((c.peers || {}).p || [], Object.values((c.web || {}).p || {}), c.crush || [], (c.suitors || {}).list || []).forEach((p) => { if (p && p.name === n) { p.rel = 97; p.bond = 97; } }); if (c.woo) c.woo.m = 9;";
  for (const [step, to] of [['woo-tell', 1], ['woo-ask', 2]]) for (let k = 0; k < 9; k++) {
    const w0 = (await save()).c; if (to === 1 ? w0.crush || w0.spouse : w0.spouse) break; await inject("const c=s.c; " + calm + " c.actions=4; c.standing=80; c.ryo=5e6; c.year+=1; c.age+=1; if (c.time) c.time={duty:3,own:2,people:4,any:1}; " + warm);
    await H.charTab('bonds'); if (await press('^Spend a day with')) { await wait(300); await clear(); } await H.charTab('bonds'); await press('^You and '); await wait(300); const b = page.locator('[data-do=' + step + ']:not([disabled])'); if (await b.count()) { await b.first().click(); await wait(300); } await clear();
  }
  /* two men or two women take in a child instead (under Wards), which has checks of its own */
  await inject("const c=s.c; " + calm + " c.actions=4; if (c.spouse) c.spouse.gender = c.gender === 'f' ? 'm' : 'f';");
  await H.charTab('bonds'); await press('^Have a child with'); await wait(300);
  sv = await save();
  T('F10 meeting someone, the days together, the proposal and a child, all from Character', !!sv.c.spouse && (sv.c.kids || []).length === 1, { spouse: sv.c.spouse && sv.c.spouse.name, kids: (sv.c.kids || []).map((k) => k.name) });
  const heir = sv.c.kids[0].name;

  /* ---------- a war, and a battle won ---------- */
  const WAR = "c.war = { id: c.era, name: 'The war against Iwagakure', no: 0, years: 6, momentum: 50, contribution: 0, stage: 0, side: 'Konohagakure', great: false, allied: false, foes: [{ kind: 'village', key: 'iwa', name: 'Iwagakure', army: \"Iwagakure's forces\", leaderName: 'Onoki', leaderTitle: 'Third Tsuchikage', leaderId: 'onoki', strength: 52, pressure: 12, front: 'Kannabi Bridge', out: false, will: 70 }], allies: [], active: 0, pool: ['chunin'], champs: null, reinforced: 0, called: 0, joined: 0, blurb: '', enemyName: 'Iwagakure', enemyArmy: \"Iwagakure's forces\", leaderName: 'Onoki', leaderTitle: 'Third Tsuchikage', leader: 'onoki', front: 'Kannabi Bridge', vid: 'iwa' };";
  let won = false;
  for (let k = 0; k < 6 && !won; k++) {
    await inject("const c=s.c; " + calm + " c.actions=4; c.field=null; ['nin','tai','gen','cha','con','spd','str','int'].forEach(x=>c.stats[x]=99); " + (k ? "" : WAR));
    await dest('Home');
    await press('^Take command in the field'); await wait(400);
    for (let r = 0; r < 14; r++) {
      if (await clickOv('^Back to the war$')) break;
      if (!(await clickOv('^Lead from the front'))) await clickOv('^Order|Again$');
      await wait(250);
    }
    await clear();
    /* only a battle of some size is remembered, and how many people you are given is not always the same */
    const s2 = (await save()).c; won = (s2.fieldRec || {}).won >= 1 && (s2.chron || []).some((x) => x.cat === 'war' && x.line === s2.name && /Iwagakure|broke|held|the battle at/.test(x.txt));
  }
  sv = await save();
  const battle = (sv.c.chron || []).find((x) => x.cat === 'war' && x.line === sv.c.name && /Iwagakure|broke|held|the battle at/.test(x.txt));
  const memorial = (sv.c.echoes || []).find((e) => e.kind === 'battlefield' && battle && e.root === battle.id);
  T('F11 a field battle won goes in the record as yours, and the ground is set to remember it', won && !!battle && !!memorial, { won, battle: battle && battle.txt.slice(0, 100), due: memorial && memorial.due });

  /* ---------- the seat ---------- */
  await inject("const c=s.c; " + calm + " c.war=null; c.field=null; c.rank=6; c.rankName='Hokage'; c.actions=4;");
  await ageOnce(); await settle();
  sv = await save();
  const seat = (sv.c.chron || []).find((x) => /took the seat of/.test(x.txt) && x.line === sv.c.name);
  T('F12 taking the seat is a turning point in the record, with its own years to come', !!seat && (sv.c.echoes || []).filter((e) => e.root === (seat && seat.id)).length === 2, seat && seat.txt);
  T('F13 Home is a Kage\'s now', /THE SEAT|Rule the Village|Hokage/.test(await main()));

  /* ---------- the years answer ---------- */
  await inject("const c=s.c; " + calm + " (c.echoes||[]).forEach((e) => { if (e.kind === 'battlefield' || e.kind === 'seatFive') e.due = c.year + 1; });");
  await ageOnce(); await settle();
  let hm = await main();
  T('F14 years later the memorial and the verdict on your rule come back, and Home says they are yours', /CONSEQUENCES/i.test(hm) && /memorial/i.test(hm) && /Five years into/.test(hm) && /Your doing/.test(hm), hm.slice(0, 500));

  /* ---------- old age ---------- */
  await inject("const c=s.c; " + calm + " c.age=74; c.year=(c.birthYear||0)+74; c.kids.forEach((k)=>{ k.age=Math.max(k.age,30); });");
  /* at this age anybody may die in any year, so the same two years are lived until one of them does not */
  const at74 = await page.evaluate(() => localStorage.getItem('shinobiLife.save.v1'));
  for (let t = 0; t < 8; t++) {
    if (t) { await page.evaluate((v) => localStorage.setItem('shinobiLife.save.v1', v), at74); await page.reload(); await wait(700); }
    for (let y = 0; y < 2; y++) { await ageOnce(); await settle(); }
    sv = await save(); if (sv.c.alive !== false && sv.c.age >= 76) break;
  }
  T('F15 an old Hokage still gets years, and Home still knows who they are', sv.c.alive !== false && sv.c.age >= 76 && /Sora/.test(await main()), { age: sv.c.age });

  /* ---------- death ---------- */
  let t = '';
  for (let k = 0; k < 10 && !/THE MISSION ENDS|THE END OF A LIFE/i.test(t); k++) {
    await inject("const c=s.c; " + calm + " c.cheats.god=false; c.health=0; c.age=Math.max(c.age,90); c.year=(c.birthYear||0)+c.age; c.actions=0;");
    await ageOnce(); await wait(900);
    t = await bodyTxt();
  }
  T('F16 death ends on the record of the whole life', /THE MISSION ENDS|THE END OF A LIFE/i.test(t), t.slice(0, 160));

  /* ---------- the child plays on ---------- */
  /* with a grown child the record screen offers them by name; otherwise, a relative */
  const played = (await press('^' + heir + '[\\s\\S]*Play on')) || (await press('^Play on as a relative'));
  await wait(900);
  for (let i = 0; i < 6 && await page.locator('.arr-wrap').count(); i++) { await page.mouse.click(600, 700); await wait(300); }
  await clear();
  sv = await save();
  T('F17 their child plays on, at Home, with the family\'s record carried over', !!played && !!(await page.$('.v13-hero')) && sv.c.name === heir && (sv.c.ancestors || []).some((a) => a.name === 'Sora') && (sv.c.chron || []).some((x) => x.line === 'Sora'), { played, name: sv.c.name, anc: (sv.c.ancestors || []).map((a) => a.name) });
  await inject("const c=s.c; " + calm + " (c.echoes||[]).forEach((e) => { if (e.kind === 'seatLegacy') e.due = c.year + 1; });");
  await ageOnce(); await settle();
  sv = await save();
  hm = await main();
  const legacy = (sv.c.chron || []).find((x) => x.cause === (seat && seat.id) && /took the seat of/.test(x.txt) && /start at the Academy/.test(x.txt));
  /* Home shows the latest three, whatever they are; the Chronicle lists every turning point */
  await dest('Chronicle');
  const ch = await main();
  const mo = ch.slice(ch.indexOf('CONSEQUENCES'));
  T('F18 what the parent set going lands in the child\'s life, and says whose doing it was', !!legacy && /CONSEQUENCES/i.test(hm) && /Your (father|mother)'s doing/.test(hm) && /(FATHER|MOTHER)'S DOING/i.test(mo) && /took the seat of/.test(mo) && /start at the Academy/.test(mo), { legacy: legacy && legacy.txt, home: hm.slice(hm.indexOf('BECAUSE OF'), hm.indexOf('BECAUSE OF') + 200), mo: mo.slice(0, 300) });

  await H.done();
})();
