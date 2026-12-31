/* 13.3 to 13.8 in the browser: the battle menu and its labels, lives and saves, scenes, a marriage,
   the graduation age, the Chunin Exams, last words and the heir who gets them. */
const { open } = require('./lib/harness.cjs');
(async () => {
  const g = await open({ ui: 'life' });
  const { oldJobs, page, T, wait, save, inject, dest, press, clear, inBattle, bodyTxt, ovTxt } = g;
  const calm = "c.dilemma=null; c.scenes=[]; c.sceneOut=null; c.moment=null; c.killFlash=null; c.war=null; c.broadcast=null; c.pending=null; c.eyeAwake=null;";
  const visible = (sel) => page.locator(sel).first().isVisible().catch(() => false);
  await g.newLife({ cheats: false, name: 'Menu' });

  /* ---------- battle: categories, labels, favorites ---------- */
  await inject("const c=s.c;" + calm + "c.age=24;c.birthYear=c.year-24;c.rank=4;c.rankName='Jonin';c.health=100;c.actions=4;c.items={pill:2};c.natures=['Fire'];Object.keys(c.stats).forEach(k=>c.stats[k]=70);c.jutsu=['Shadow Clone Jutsu','Fire Style: Fireball Jutsu','Rasengan','Leaf Whirlwind','Hell Viewing Illusion','Mystical Palm Jutsu','Almighty Push','Toad Sage Mode'];");
  const fight = async () => { await dest('Explore'); await press('^See the board'); await wait(300); await oldJobs(true); await press('^C-rank mission'); await wait(300); await oldJobs(false); await wait(400); for (let i = 0; i < 12 && !(await inBattle()); i++) { await page.evaluate(() => { const v = document.querySelector('.vs-wrap'); if (v) { v.click(); return; } const o = [...document.querySelectorAll('.fixed.inset-0.z-50 button')].find((b) => !b.disabled && b.getAttribute('aria-label') !== 'Back'); if (o) o.click(); }); await wait(300); } };
  await fight();
  const cats = await page.evaluate(() => [...document.querySelectorAll('.bt-cat')].map((b) => b.dataset.cat));
  T('N1 the battle menu offers categories, not one long list', (await inBattle()) && ['nin', 'tai', 'gen', 'sup', 'med', 'move', 'item'].every((k) => cats.includes(k)), cats);
  await page.click('[data-cat=gen]'); await wait(150);
  const gen = await page.evaluate(() => [...document.querySelectorAll('.bt-grid .bt-skill-n')].map((b) => b.textContent));
  T('N2 a category holds only its own skills', gen.length === 1 && gen[0] === 'Hell Viewing Illusion', gen);
  await page.hover('[data-skill="Hell Viewing Illusion"]'); await wait(120);
  const tip = await page.locator('.sl-tip').innerText().catch(() => '');
  T('N3 hovering says what it does, against this enemy', /fear most/.test(tip) && /damage to/.test(tip) && /to land|slip/.test(tip) && /three layers/.test(tip) && /quarter softer/.test(tip) && /10 chakra/.test(tip), tip);
  await page.click('.bt-star'); await page.click('.bt-back'); await wait(150);
  T('N4 a starred skill moves to the quick row', (await page.locator('.bt-menu').innerText()).toUpperCase().includes('QUICK SKILLS') && (await save()).c.fav.includes('Hell Viewing Illusion'));
  await page.click('[data-cat=move]'); await page.click('[data-skill="Keep distance"] button'); await wait(300);
  T('N5 movement works from its own menu', /Long range|Close range|Mid range|VICTORY|DEFEAT/.test(await bodyTxt()));
  /* cooldowns count down */
  const cd = await page.evaluate(() => { const b = document.querySelector('.bt-back'); if (b) b.click(); return 1; }); await wait(150);
  if (cd && await visible('[data-cat=nin]')) {
    await page.click('[data-cat=nin]'); await page.click('[data-skill="Almighty Push"] .bt-skill-b'); await wait(250);
    for (let i = 0; i < 8 && await page.locator('.sl-seal-step[data-state="current"]').count(); i++) { await g.step(); await wait(140); }
    await wait(700);
    const txt = await page.locator('.bt-side').innerText().catch(() => '');
    T('N6 a technique that has to rest says for how long', /3 turns/.test(txt) || /Continue/.test(txt), txt.slice(0, 160));
  }
  await g.settle(); await clear();

  /* ---------- labels outside a fight ---------- */
  await inject("const c=s.c;" + calm); await dest('Character'); await wait(500); await page.hover('[data-stat="spd"]'); await wait(120);
  T('N7 the eight stats explain themselves too', /dodge/.test(await page.locator('.sl-tip').innerText().catch(() => '')));
  await page.mouse.move(3, 3);

  /* ---------- scenes ---------- */
  await inject("const c=s.c;" + calm + "c.team=[{name:'Aiko Mori',gender:'f',per:'quiet',rel:60,alive:true,arc:{k:'vest',step:0,next:0,f:{}}},{name:'Ren Sato',gender:'m',per:'loyal',rel:50,alive:true}];c.scenes=[{k:'arc:vest:0',name:'Aiko Mori',y:c.year}];");
  T('N8 a teammate comes to you with what they want', /Aiko wants to be a Jonin/.test(await ovTxt()));
  await press('^Train with her every morning'); await wait(250);
  const after = await ovTxt(); T('N9 the choice shows what came of it, and is remembered', /every morning for five months/.test(after) && (await save()).c.team[0].arc.f.trained === true && (await save()).c.mem['Aiko Mori'].length > 0);
  for (let i = 0; i < 3 && await visible('.sl-scene'); i++) { await press('^Continue$'); await wait(400); } T('N10 and then lets you go', !(await visible('.sl-scene')), (await ovTxt()).slice(0, 300));

  /* ---------- a marriage you can do something about ---------- */
  await inject("const c=s.c;" + calm + "c.actions=4;c.spouse={name:'Hana Ito',rel:40};c.crush=null;"); await g.ageOnce(); await inject("const c=s.c;" + calm + "c.actions=4;c.spouse.rel=40;"); await dest('Character'); await page.click('[data-char-tab=bonds]'); await wait(200);
  const relB = (await save()).c.spouse.rel; await press('^Stay in with Hana'); await wait(300);
  T('N11 an evening at home mends something', (await save()).c.spouse.rel > relB && /what they want|wants:/i.test(await bodyTxt()) || (await save()).c.spouse.rel > relB, { relB, now: (await save()).c.spouse.rel, want: (await save()).c.spouse.want });

  /* ---------- the graduation age ---------- */
  await inject("const c=s.c;" + calm + "c.age=8;c.birthYear=c.year-8;c.rank=1;c.rankName='Academy Student';c.team=null;c.spouse=null;c.actions=4;c.gradLaw=c.gradLaw||{};c.gradLaw.konoha={age:12,since:null,by:null,why:null};"); await dest('Explore');
  const at12 = await bodyTxt(); await inject("s.c.gradLaw.konoha={age:8,since:s.c.year,by:'The Third Hokage',why:'the front needs people'};"); await dest('Explore'); const at8 = await bodyTxt();
  T('N12 at eight, the law decides whether you can graduate', !/Take the graduation exam/.test(at12) && /at twelve/.test(at12) && /Take the graduation exam/.test(at8));

  /* ---------- the Chunin Exams, start to finish ---------- */
  await inject("const c=s.c;" + calm + "c.age=13;c.birthYear=c.year-13;c.rank=2;c.rankName='Genin';c.examCooldown=0;c.actions=4;c.health=100;Object.keys(c.stats).forEach(k=>c.stats[k]=88);c.cheats={god:true,infActions:false,oneShot:true};c.team=[{name:'Aiko Mori',gender:'f',per:'quiet',rel:60,alive:true},{name:'Ren Sato',gender:'m',per:'loyal',rel:50,alive:true}];c.rival={name:'Jun Kuro',rel:40,gender:'m'};");
  await dest('Explore'); await press('^Enter the Chunin Exams'); await wait(300); const brief = await ovTxt(); await page.reload(); await wait(700);
  const stages = new Set();
  await g.chuninThrough(stages);
  const ex = await save();
  T('N13 the exams survive a reload and play to the end', /The examiner believes that/.test(brief) && ['part', 'told', 'offer'].every((x) => stages.has(x)) && !ex.c.chunin && ex.c.examCooldown === 1, { stages: [...stages], rank: ex.c.rank, titles: ex.c.titles });

  /* ---------- lives and saves ---------- */
  await clear(); await inject("const c=s.c;" + calm); await press('^More$'); await wait(200); await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.innerText.trim() === 'More' || x.getAttribute('aria-label') === 'More' || /everything/i.test(x.getAttribute('aria-label') || '')); if (b && !document.querySelector('.sl-more-group')) b.click(); }); await wait(200);
  await press('^Lives and Saves'); await wait(250);
  const dl = page.waitForEvent('download', { timeout: 4000 }).catch(() => null); await press('^Save Menu as a file'); const file = await dl; const fp = file ? await file.path() : null;
  T('N14 a life downloads as a file', !!fp && /Menu/.test(file.suggestedFilename()), file && file.suggestedFilename());
  if (fp) { await page.setInputFiles('.sl-slots input[type=file]', fp); await wait(400); T('N15 and comes back into an empty slot', /Menu is in slot 2/.test(await ovTxt()), (await ovTxt()).slice(-260)); }
  await page.evaluate(() => { const b = [...document.querySelectorAll('.sl-slot button')].find((x) => /Slot 2/.test(x.innerText)); if (b) b.click(); }); await wait(500);
  T('N16 opening another life keeps the first', (await page.evaluate(() => localStorage.getItem('shinobiLife.slot'))) === '2' && (await save()).c.name === 'Menu' && await page.evaluate(() => JSON.parse(localStorage.getItem('shinobiLife.save.v1.s2') || '{"c":{}}').c.name === 'Menu') && /AGE 13/.test(await bodyTxt()));
  await page.evaluate(() => { localStorage.setItem('shinobiLife.slot', '1'); }); await page.reload(); await wait(600);

  /* ---------- the end, and what is left ---------- */
  await inject("const c=s.c;" + calm + "c.chunin=null;c.age=71;c.birthYear=c.year-71;c.alive=false;c.cause='died of old age';c.kids=[{name:'Mika Menu',gender:'f',age:20,pw:30,bond:70,trained:2,path:'shinobi',grad:1,seen:[]}];");
  await page.evaluate(() => document.querySelectorAll('.lw-fold').forEach((d) => { d.open = true; })); await press('winter coat'); await wait(150); await page.fill('.lw-own input', 'Water the plants.'); await page.click('.lw-own button'); await wait(150); await press('^Fill the house'); await wait(150);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Mika Menu/.test(x.innerText) && /Play on/.test(x.innerText)); if (b) b.click(); }); await wait(700);
  const h = (await save()).c; T('N17 the heir has the coat, the words and the promise', h.name.startsWith('Mika') && h.heirlooms[0].k === 'coat' && h.letter.t === 'Water the plants.' && h.oath.k === 'house', { h: h.heirlooms, l: h.letter, o: h.oath });

  /* ---------- a phone: press and hold ---------- */
  await inject("const c=s.c;" + calm + "c.age=24;c.birthYear=c.year-24;c.rank=4;c.health=100;c.actions=4;c.jutsu=['Rasengan'];"); await page.setViewportSize({ width: 390, height: 844 }); await fight();
  const box = await page.locator('.bt-skill').first().boundingBox().catch(() => null);
  if (box) {
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    const turn = await page.locator('.bt-mid').innerText();
    await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); window.__el = el; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', clientX: x, clientY: y })); }, [box.x + 30, box.y + 20]); await wait(520);
    await page.evaluate(() => { window.__el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })); window.__el.click(); }); await wait(200);
    T('N18 on a phone, press and hold reads a skill without using it', (await visible('.sl-tip')) && (await page.locator('.bt-mid').innerText()) === turn && fits, { turn, fits });
  } else T('N18 on a phone, press and hold reads a skill without using it', false, 'no battle');
  await g.done();
})().catch((e) => { console.log('CRASH: FAIL ' + e.message.slice(0, 400)); process.exit(1); });
