/* 14.0 in the browser: the battle screen, orders, weaving, loadouts, the armoury, the smith, the Proving Ground */
const { open } = require('./lib/harness.cjs');
(async () => {
  const g = await open({ ui: 'life' }); const { page, T, wait, save, inject, dest, press, inBattle, bodyTxt, ovTxt } = g;
  const calm = "c.traits=[];c.dilemma=null;c.scenes=[];c.sceneOut=null;c.moment=null;c.killFlash=null;c.war=null;c.broadcast=null;c.pending=null;c.eyeAwake=null;c.cheats={god:false,infActions:false,oneShot:false};";
  const J = "['Shadow Clone Jutsu','Fire Style: Fireball Jutsu','Rasengan','Leaf Whirlwind','Hell Viewing Illusion','Mystical Palm Jutsu','Substitution Jutsu','Almighty Push','Lightning Style: Lightning Blade','Water Style: Water Dragon Bullet','Lightning Style: Kirin','Earth Style: Mud Wall','Water Style: Water Prison','Whirlwind Heel Drop','Dancing Leaf Shadow','Fire Style: Phoenix Flower','Iron Fist Combination']";
  const vis = (s) => page.locator(s).first().isVisible().catch(() => false); const back = async () => { await page.evaluate(() => { const b = [...document.querySelectorAll('.sl-modal-sheet button')].find((x) => /Back/.test(x.innerText)); if (b) b.click(); }); await wait(250); };
  const tap = async (t) => { await page.evaluate((t) => { const b = [...document.querySelectorAll('button')].filter((x) => x.innerText.trim() === t && x.offsetParent !== null && !x.disabled).pop(); if (b) b.click(); }, t); await wait(300); };
  const skip = async () => { for (let i = 0; i < 4 && await vis('.vs-wrap'); i++) { await page.evaluate(() => { const v = document.querySelector('.vs-wrap'); if (v) v.click(); }); await wait(250); } };
  await g.newLife({ cheats: false, name: 'Tenka' });
  await inject("const c=s.c;" + calm + "c.age=24;c.birthYear=c.year-24;c.rank=4;c.rankName='Jonin';c.health=100;c.actions=4;c.items={pill:2,senbon:3};c.natures=['Fire'];c.specialty='nin';Object.keys(c.stats).forEach(k=>c.stats[k]=90);c.summon='War Hawks';c.mats={iron:9,hide:4,herb:6,paper:5};c.ryo=900000;c.gear={weapon:{id:'kunai',n:'Kunai & Wire Set',v:{atk:5},slot:'weapon',kind:'gear'},armor:null};c.team=[{name:'Aiko Mori',gender:'f',per:'quiet',rel:60,alive:true}];c.jutsu=" + J + ";");

  /* ---------- loadout ---------- */
  await dest('Explore'); await page.evaluate(() => { const b = document.querySelector('[data-place-line="proving"]'); if (b) b.click(); }); await wait(150); await tap('Practice or take a trial'); T('V1 the Proving Ground opens', /PRACTICE BATTLES/.test(await ovTxt()) && /TRIALS 0\/24/.test(await ovTxt()));
  await tap('Battle Techniques'); const n1 = await page.locator('[data-load=in]').count(); const first = await page.locator('[data-load=in]').first().getAttribute('data-skill'); const spare = await page.locator('[data-load=out]').first().getAttribute('data-skill');
  await page.click('[data-load=in]'); await page.locator('[data-load=out]').first().click(); await wait(250); const c1 = (await save()).c;
  T('V2 as many are carried as a Jonin can hold, and one can be swapped for another', n1 >= 11 && c1.load.length === n1 && c1.load.includes(spare) && !c1.load.includes(first), { n1, first, spare, load: c1.load }); await back();

  /* ---------- armoury ---------- */
  await dest('Explore'); await g.place('market'); await tap('Armoury'); await press('^Workbench'); await wait(200); const b0 = (await save()).c; await page.click('[data-recipe="make:food"] button'); await wait(250); const b1 = (await save()).c;
  T('V3 the bench makes what it says and takes what it says', b1.items.food === 3 && b1.mats.herb === b0.mats.herb - 2);
  await press('^Worn'); await wait(150); await tap('Go to the market'); T('V4 the smith has a shelf', /THE SMITH, THIS YEAR/i.test(await ovTxt()) && await page.locator('.ar-piece').count() >= 6);
  const r0 = (await save()).c.ryo; await page.evaluate(() => { const b = [...document.querySelectorAll('.ar-piece .ar-b')].find((x) => !x.disabled); b.click(); }); await wait(250); const s1 = (await save()).c; T('V5 buying puts it on, and what you had goes in the bag', s1.ryo < r0 && Object.values(s1.gear).filter(Boolean).length + (s1.bag || []).length === 2, { gear: s1.gear, bag: s1.bag }); await back();

  /* ---------- a fight ---------- */
  await inject("const c=s.c;" + calm + "c.load=['Lightning Style: Kirin','Rasengan','Leaf Whirlwind','Hell Viewing Illusion','Mystical Palm Jutsu','Substitution Jutsu','Almighty Push','Lightning Style: Lightning Blade'];c.actions=4;"); await dest('Explore'); await press('^See the board'); await wait(300); await press('^A-rank mission'); await wait(600);
  for (let i = 0; i < 14 && !(await inBattle()); i++) { await page.evaluate(() => { const v = document.querySelector('.vs-wrap'); if (v) { v.click(); return; } const o = [...document.querySelectorAll('.fixed.inset-0 button')].filter((x) => !x.disabled && x.innerText.trim() && !/close|back/i.test(x.innerText)); const f = o.find((x) => /fight|engage|begin|go/i.test(x.innerText)) || o[0]; if (f) f.click(); }); await wait(350); } await skip();
  T('V6 the fight shows what is coming, composure on both sides, and who is with you', await vis('.bt-intent') && await page.locator('.bt-poise').count() === 2 && /Aiko Mori/.test(await page.locator('.bt-ally').innerText().catch(() => '')));
  await page.hover('.bt-intent'); await wait(150); T('V7 and says how well you are reading it', /read|tell/.test(await page.locator('.sl-tip').innerText().catch(() => ''))); await page.mouse.move(2, 2);
  const turn = await page.locator('.bt-mid b').innerText(); await page.click('.bt-orders button:nth-child(2)'); await wait(150); T('V8 an order does not use your turn', await page.locator('.bt-orders button:nth-child(2)').getAttribute('aria-pressed') === 'true' && await page.locator('.bt-mid b').innerText() === turn);
  await page.click('.bt-load'); await wait(250); T('V9 the eight can be changed before it starts', /BATTLE TECHNIQUES/.test(await ovTxt())); await back();
  await page.click('.bt-act.is-guard'); await wait(250); T('V10 a guard uses the turn', await page.locator('.bt-mid b').innerText() !== turn && !(await vis('.bt-load')));
  if (await vis('[data-cat=nin]')) { await page.click('[data-cat=nin]'); await page.click('[data-skill="Lightning Style: Kirin"] .bt-skill-b'); await wait(250); for (let i = 0; i < 9 && await page.locator('.sl-seal-step[data-state="current"]').count(); i++) { await g.step(); await wait(140); } await wait(700); const t = await page.locator('.bt-side').innerText(); T('V11 a great technique is formed first and released after', /Release Lightning Style: Kirin/.test(t) || /comes to nothing|falls apart/.test(await bodyTxt()) || /Continue/.test(t), t.slice(0, 120)); if (await vis('.bt-release')) await page.click('.bt-release'); await wait(300); }
  for (let i = 0; i < 90 && await inBattle(); i++) { await g.step(); await wait(110); }
  const af = (await save()).c; T('V12 the fight ends and the game goes on', !(await inBattle()) && af.actions < 4, { last: (await save()).log.slice(-3).map((x) => x.txt) });

  /* ---------- the Proving Ground ---------- */
  await inject("const c=s.c;" + calm + "c.health=100;c.actions=3;c.cheats.oneShot=true;c.prove=undefined;"); const h0 = (await save()).c;
  await dest('Explore'); await page.evaluate(() => { const b = document.querySelector('[data-place-line="proving"]'); if (b) b.click(); }); await wait(150); await tap('Practice or take a trial'); await press('^The Post That Hits Back'); await wait(400); await skip(); for (let i = 0; i < 40 && await inBattle(); i++) { await g.step(); await wait(120); } await wait(300); const p1 = (await save()).c;
  T('V13 a trial pays, opens another, and leaves your health alone', p1.prove && p1.prove.done.post !== undefined && p1.ryo === h0.ryo + 4000 && p1.health === h0.health && p1.actions === 2 && /TRIALS 1\/24/.test(await ovTxt()), { prove: p1.prove, dr: p1.ryo - h0.ryo });
  await press('^Climb'); await wait(400); await skip(); let top = 0; for (let i = 0; i < 60; i++) { await skip(); if (await inBattle()) await g.step(); await wait(120); const s = (await save()).c; top = (s.prove || {}).best || 0; if (top >= 3) break; } T('V14 the stair goes on from one opponent to the next', top >= 3, { top });
  await inject("s.c.cheats.oneShot=false;"); await page.setViewportSize({ width: 390, height: 844 }); await wait(300); await page.reload(); await wait(600);
  await dest('Explore'); await page.evaluate(() => { const b = document.querySelector('[data-place-line="proving"]'); if (b) b.click(); }); await wait(150); await tap('Practice or take a trial'); await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Missing-nin|Kage/i.test(x.innerText) && /Practise/.test(x.innerText)); if (b) b.click(); }); await wait(500); await skip();
  const fit = await page.evaluate(() => ({ w: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('.bt-root *')].filter((e) => e.children.length === 0 && e.textContent.trim() && e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 10).length })); await page.screenshot({ path: process.env.SL_SHOT || '/tmp/v14-phone.png' });
  T('V15 on a phone it fits', await inBattle() && fit.w <= 1 && fit.small === 0, fit);
  await g.done();
})().catch((e) => { console.log('CRASH: FAIL ' + e.message.slice(0, 500)); process.exit(1); });
