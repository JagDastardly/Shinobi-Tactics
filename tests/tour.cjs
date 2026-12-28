/* The tutorial, every chapter and every step: whatever a step talks about is on the screen and framed, and doing what it asks leads to the next one (data/tour.js, ui/tour.jsx) */
const { open } = require('./lib/harness.cjs'), { load, runner } = require('./lib/years.cjs');
const KEY = 'shinobiLife.tour.v1';
(async () => {
  const g = await load('export * as Tr from "./data/tour.js";'); const TOUR = g.Tr.TOUR;
  /* two people who have really lived: somebody at the Academy whose clan has given them something, and a grown Jonin with a family */
  const life = (year, age, rank, clan) => { const c = g.K.newChar('Sora ' + clan, 'm', 'konoha', clan, 'naruto'); Object.assign(c, { year: year - 6, birthYear: year - age, age: age - 6 }); if (age > 12) { c.rank = rank; c.rankName = 'Jonin'; } g.worldEnsure(c); const r = runner(g, c, 1); for (let i = 0; i < 6; i++) { c.health = 100; c.scenes = []; c.dilemma = null; r.year(); } return c; };
  const quiet = (c) => Object.assign(c, { alive: true, health: 90, pending: null, scenes: [], sceneOut: null, dilemma: null, moment: null, killFlash: null, broadcast: null, temperAsk: null, bornAsk: null, tourAsk: null, nindoAsk: null, scene: null, watching: null, war: null, eyeAwake: null, hit: null, raid: null, patrol: null, canonRun: null, chunin: null, contractRun: null, investiture: null, rogue: false, time: null, actions: 6, study: null, epilogue: null, talkY: c.year, traits: (c.traits || []).filter((t) => t.from !== 'temper').concat([{ id: 'curious', lv: 0, xp: 0, y: 4, from: 'temper' }]) });
  const kid = quiet(life(980, 10, 1, 'Nara')), grown = quiet(life(992, 30, 4, 'Nara')); kid.rank = 1; kid.rankName = 'Academy Student'; kid.sp = { ...(kid.sp || {}), n: 3 };
  grown.kids = grown.kids && grown.kids.length ? grown.kids : [{ name: 'Mio Nara', gender: 'f', age: 7, born: 985, alive: true, rel: 70, stats: {} }]; grown.team = (grown.team || []).filter((p) => p.alive !== false); if (!grown.team.length) grown.team = [{ name: 'Rei Oda', gender: 'f', rel: 60, alive: true }, { name: 'Jun Kato', gender: 'm', rel: 55, alive: true }]; grown.nindo = grown.nindo || { id: 'protect', y: 975 };
  const G = await open({ viewport: { width: 1360, height: 900 } }), { page, wait, T } = G;
  const put = async (c, id) => { await page.evaluate(([life, k, id2, all]) => { const s = { c: life, log: [], at: Date.now() }; localStorage.setItem('shinobiLife.save.v1', JSON.stringify(s)); localStorage.setItem(k, JSON.stringify({ mode: 'all', done: all.filter((x) => x !== id2), cur: { id: id2, i: 0 } })); }, [c, KEY, id, TOUR.map((x) => x.id)]); await page.reload({ waitUntil: 'load' }); await wait(900); if (await page.locator('.tm').count()) { await G.press('^Continue'); await wait(500); } };
  const at = () => page.evaluate(() => { const e = document.querySelector('[data-tour]'); return e ? e.getAttribute('data-tour') + ':' + e.getAttribute('data-step') : null; }), framed = () => page.evaluate(() => { const b = document.querySelector('.to-box'); if (!b) return false; const r = b.getBoundingClientRect(); return r.width > 20 && r.height > 14 && r.bottom > 40 && r.top < innerHeight - 20; });
  const until = async (f, ms) => { for (let t = 0; t < ms; t += 150) { if (await f()) return true; await wait(150); } return false; };
  let n = 0; const lost = [], stuck = [], quietly = [];
  for (const ch of TOUR) {
    const child = ['you', 'year', 'school', 'points', 'self', 'clan', 'fight'].includes(ch.id); await put(child ? kid : grown, ch.id); if (!(await until(async () => (await at()) !== null, 5000))) { stuck.push(ch.id + ' does not begin'); continue; }
    for (let i = 0; i < ch.steps.length; i++) {
      const s = ch.steps[i], here = ch.id + ':' + i; if (s.done) await wait(260); const now = await at(); if (s.done && now === ch.id + ':' + (i + 1)) continue; /* there is nothing to do for it */ if (now !== here) { if (s.in === 'fight' && now === null) break; stuck.push(here + ' but the card says ' + now); break; } n += 1;
      if (s.at && !(await until(framed, 5600))) lost.push(here + ' ' + s.t);
      if (s.done && !s.act && s.in !== 'fight') { /* what the step asks for, done by the frame it points at */
        const el = s.at && page.locator(s.at.split(',')[0]).first(); if (el && !/sheet|data-row|data-wheel|tq-new/.test(s.at) && await el.count()) { await wait(1300); /* nobody presses it in the first second, and what they open has to stay open */ await el.click({ timeout: 3000, force: true }).catch(() => {}); if (!(await until(async () => (await at()) !== here, 3000))) quietly.push(here); }
      }
      if ((await at()) === here) { const b = page.locator('[data-do=tour-act], [data-do=tour-next], [data-do=tour-skip]').first(); if (await b.count()) await b.click({ timeout: 3000 }).catch(() => {}); await until(async () => (await at()) !== here, 4000); }
      if (i + 1 < ch.steps.length && (await at()) === null && !(await until(async () => (await at()) !== null, 4000)) && ch.steps[i + 1].in !== 'fight') { stuck.push(here + ' leads nowhere'); break; }
    }
  }
  T('TU1 every step of the tutorial frames something that is really on the screen', !lost.length && n >= 30, { steps: n, lost });
  T('TU2 every chapter goes from its first step to its last', !stuck.length, stuck);
  T('TU3 pressing what is framed leads to the next step', !quietly.length, quietly);
  /* learning a technique: choosing it is not the end, the next step has you train it */
  await put(kid, 'school'); await until(framed, 5000); await wait(1300); await page.click('[data-do=study]'); await until(async () => (await at()) === 'school:1', 4000); await until(async () => await page.locator('[data-learn]').count() > 0, 5000); await page.locator('[data-learn]').first().click(); const third = await until(async () => (await at()) === 'school:2' && await page.locator('[data-do=study-on]').count() === 1, 5000); await page.click('[data-do=study-on]'); const fourth = await until(async () => (await at()) === 'school:3', 4000), wheel = await until(async () => await page.locator('.rel-both, [data-term=natures]').count() > 0, 5000), spent = (await G.save()).c;
  T('TU4 a technique is chosen, then trained, and then the releases are shown', third && fourth && wheel && (spent.yr || {}).study === 1, { third, fourth, wheel, yr: spent.yr });
  /* somebody who goes somewhere else is not pulled back, and can come back with one press */
  await put(kid, 'you'); await until(framed, 5000); await page.click('[data-dest=explore]'); await wait(2600); const left = await page.evaluate(() => (document.querySelector('[data-dest=explore]') || { className: '' }).getAttribute('aria-current') || document.querySelectorAll('[data-place]').length); const button = await page.locator('[data-do=tour-back]').count() === 1 || await framed(); await put(kid, 'school'); await until(framed, 5000); await page.click('[data-dest=world]'); await wait(2600); const away = !(await page.locator('[data-do=study]').count()), back = await page.locator('[data-do=tour-back]').count() === 1; if (back) await page.click('[data-do=tour-back]'); T('TU5 whoever goes somewhere else is not pulled back, and “Show Me” leads there again', !!left && button && away && back && await until(framed, 4000), { left, button, away, back });
  await G.done();
})().catch((e) => { console.log('CRASH', e.stack.slice(0, 600)); process.exit(1); });
