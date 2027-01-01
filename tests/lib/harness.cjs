/* Shared Playwright harness for Shinobi Tactics.
   Every suite drives the real built game (index.html + bundle.js) in Chromium:
   it starts a life, uses the owner panel for cheats where a test needs them,
   rewrites the save directly when a test needs a precise situation, and reports
   one PASS or FAIL line per check. Run them all with `npm test`. */
const { chromium } = require('playwright');

const URL = process.env.SL_URL || 'http://localhost:8793/index.html';
const CHROMIUM = process.env.SL_CHROMIUM || '/opt/pw-browsers/chromium';

async function open(opts = {}) {
  const browser = await chromium.launch({
    executablePath: CHROMIUM, headless: true,
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'].concat(opts.args || []),
  });
  const page = await browser.newPage({ viewport: opts.viewport || { width: 1200, height: 950 } });
  page.setDefaultTimeout(15000);
  /* a reload goes straight back into the life, the way it does for somebody in the middle of one. tests/menu.cjs leaves this out */
  if (!opts.title) await page.addInitScript(() => { try { sessionStorage.setItem('shinobiLife.in', '1'); } catch (e) { /* not on this page */ } });
  /* the old front unless NX=1 asks for the new one. Without this the width of the window would decide (src/ShinobiLife.jsx) */
  await page.addInitScript((on) => { window.NEW_FRONT = on; }, !!process.env.NX);
  const errs = [];
  page.on('pageerror', (e) => errs.push('PAGEERR: ' + e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 4).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '')).join(' < ')));
  page.on('console', (m) => { if ((m.type() === 'error' && !m.text().includes('404')) || /tick failed/.test(m.text())) errs.push('CONSOLE: ' + m.text().slice(0, 200)); });
  await page.goto(URL, { waitUntil: 'load' });
  /* prefs: quiet visuals so tests are fast. opts.ui pins an interface; leaving it out
     lets the game choose, which is how a returning player sees it */
  const prefs = { engineMode: 'off', motion: 'reduced', themeId: 'deep', bgMode: 'none', layout: 'stacked', cinema: 'off', touchFx: 'off', tourAsk: 'never', opening: false, /* a click on a training trains at once. tests/drills.cjs plays the games */ minis: false, next: !!process.env.NX, ...(opts.prefs || {}) };
  if (opts.ui) { prefs.ui = opts.ui; prefs.v13 = true; }
  await page.evaluate((p) => { localStorage.clear(); localStorage.setItem('shinobiLife.prefs.v1', JSON.stringify(p)); }, prefs);
  /* hints would sit over whatever a suite wants to press. tests/qol.cjs turns them on */
  await page.evaluate((on) => { if (!on) localStorage.setItem('shinobiLife.tips.v1', JSON.stringify({ hints: false, labels: true, flag: false, off: [] })); }, !!opts.hints);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(350);
  return helpers(page, browser, errs, opts);
}

function helpers(page, browser, errs, opt) {
  let pass = 0, fail = 0;
  const wait = (ms) => page.waitForTimeout(ms);
  const T = (name, ok, extra) => {
    if (ok) pass += 1; else fail += 1;
    console.log(name + ': ' + (ok ? 'PASS' : 'FAIL') + (extra !== undefined ? ' ' + JSON.stringify(extra).slice(0, 600) : ''));
  };
  /* close whatever overlay is open, the way a player would: Back if there is one */
  const clear = async () => {
    for (let g = 0, more = 0; g < 16; g++) {
      /* somebody has left the village: the headband scratches itself, is put on, and the window closes (modals/cut.jsx) */
      if (await page.evaluate(() => { const b = document.querySelector('.cutb [data-do=cut-go]') || document.querySelector('.cutb [data-do=cut-on]') || document.querySelector('.cutb [data-do=cut-auto]'); if (b) b.click(); return !!document.querySelector('.cutb'); })) { await wait(700); continue; }
      const has = await page.evaluate(() => !!document.querySelector('.fixed.inset-0.z-50'));
      /* the second scene of a year comes up a moment after the first one has closed */
      if (!has) { if (g > 0 && more < 2 && await page.evaluate(() => { const v = JSON.parse(localStorage.getItem('shinobiLife.save.v1') || 'null'); return !!(v && v.c && v.c.alive !== false && ((v.c.scenes || []).length || v.c.sceneOut)); })) { more += 1; await wait(350); continue; } return; }
      await page.evaluate(() => {
        const ov = document.querySelector('.fixed.inset-0.z-50');
        const bk = ov.querySelector('button[aria-label="Back"]');
        if (bk) { bk.click(); return; }
        /* what the game asks once in a life: what you were born with, a temperament, a Ninja Way */
        const go = ov.querySelector('[data-do=born-go], [data-do=temper-go], [data-do=way-later], [data-do=keep-way], [data-do=tour-off]') || ov.querySelector('[data-temper]');
        if (go) { go.click(); return; }
        const bs = [...ov.querySelectorAll('button')].filter((x) => !x.disabled && !x.closest('.pv-box')); /* the small photograph in the corner of a memory is no answer */
        if (bs.length) bs[0].click();
      });
      await wait(210);
    }
  };
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('shinobiLife.save.v1')));
  const prefs = () => page.evaluate(() => JSON.parse(localStorage.getItem('shinobiLife.prefs.v1') || 'null'));
  /* rewrite the save and reload, for a precise situation */
  const CASES = [...require('fs').readFileSync(require('path').resolve(__dirname, '../../src/game/data/cases.js'), 'utf8').matchAll(/\bid: "(\w+)"/g)].map((m) => m[1]);
  const inject = async (js) => {
    await page.evaluate(([fs, ids]) => {
      const s = JSON.parse(localStorage.getItem('shinobiLife.save.v1'));
      (new Function('s', fs))(s);
      /* missions that are settled without a fight are tried in v20.cjs; everywhere else the desk hands out fights */
      if (ids && s.c) s.c.talkY = s.c.year;
      if (ids && s.c) s.c.jobs = { ...(s.c.jobs || {}), ...Object.fromEntries(ids.map((k) => [k, s.c.year + 40])) };
      localStorage.setItem('shinobiLife.save.v1', JSON.stringify(s));
    }, [js, opt.cases ? null : CASES]);
    await page.reload({ waitUntil: 'load' });
    await wait(700);
  };
  const modalTxt = () => page.evaluate(() => { const o = document.querySelector('.fixed.inset-0.z-50'); return o ? o.innerText : ''; });
  const ovTxt = () => page.evaluate(() => [...document.querySelectorAll('.fixed.inset-0')].map((o) => o.innerText).join('\n'));
  const bodyTxt = () => page.evaluate(() => document.body.innerText);
  /* press an enabled, visible button whose text matches, inside overlays only */
  const clickOv = (re) => page.evaluate((re) => {
    const r = [...document.querySelectorAll('.fixed.inset-0 button')].find((x) => new RegExp(re).test(x.innerText.trim()) && !x.disabled && x.offsetParent !== null);
    if (r) { const t = r.innerText.split('\n')[0]; r.click(); return t; }
    return null;
  }, re);
  /* press an enabled, visible button anywhere */
  /* on the new front a place has to be opened before its buttons are there */
  const DOOR = [[/See the board/, 'desk'], [/Practice or take a trial/, 'proving'], [/Enter the Chunin Exams|Watch the/, 'desk']];
  const press = async (re) => { const t = await press1(re); if (t || !process.env.NX) return t; const d = DOOR.find(([q]) => q.test(String(re))); if (!d) return t; await page.evaluate((k) => { const b = document.querySelector('.nx-side [data-door="' + k + '"]'); if (b) b.click(); }, d[1]); await wait(260); return press1(re); };
  const press1 = (re) => page.evaluate((re) => {
    const r = [...document.querySelectorAll('button')].find((x) => new RegExp(re).test(x.innerText.trim()) && !x.disabled && x.offsetParent !== null);
    if (r) { const t = r.innerText.split('\n')[0]; r.click(); return t; }
    return null;
  }, re);
  const tile = async (re) => { await clear(); return press(re); };
  /* the V13 destinations, by name */
  const dest = async (n) => {
    await clear();
    const ok = await page.evaluate((n) => {
      const b = [...document.querySelectorAll('.v13-tab, .v13-bt')].find((x) => x.getAttribute('aria-label') === n && x.offsetParent !== null);
      if (b) { b.click(); return true; } const nx = document.querySelector('.nx-roof [data-dest="' + ({ Home: "home", Explore: "explore", Character: "character", World: "world", Chronicle: "chronicle" }[n] || "?") + '"]'); if (nx) { nx.click(); return true; }
      return false;
    }, n);
    await wait(250);
    return ok;
  };
  /* a place on Explore that is only a line until it is pressed */
  const place = async (k) => { const ok = await page.evaluate((k) => { const b = document.querySelector('[data-place-line="' + k + '"]') || document.querySelector('.nx-side [data-door="' + k + '"]'); if (b) b.click(); return !!b; }, k); await wait(150); return ok; };
  const ageOnce = async () => {
    await clear();
    await page.evaluate(() => {
      const a = document.querySelector('.nx-end[data-do=year]:not(:disabled)') || [...document.querySelectorAll('button')].find((x) => /Advance Year →|^Advance year|^Advance to|^End the Year/i.test(x.innerText.trim()) && !x.disabled && x.offsetParent !== null);
      if (a) a.click();
    });
    await wait(500);
    /* the new front asks first when there is time left */
    await page.evaluate(() => { const b = document.querySelector('[data-do=end-anyway], [data-do=year-go]'); if (b) b.click(); }); await wait(process.env.NX ? 500 : 0);
    await clear();
    /* scenes wait for the year to finish turning on screen */
    if (await page.evaluate(() => { const v = JSON.parse(localStorage.getItem('shinobiLife.save.v1') || 'null'); return !!(v && v.c && v.c.alive !== false && ((v.c.scenes || []).length || v.c.sceneOut)); })) { await wait(1000); await clear(); }
  };
  const age = async (n) => { for (let y = 0; y < n; y++) await ageOnce(); };
  /* one step of a battle: form the current seal, continue, or use the strongest move */
  const step = () => page.evaluate(() => {
    const cur = document.querySelector('.sl-seal-step[data-state="current"]');
    if (cur) {
      const id = cur.getAttribute('data-seal');
      const sb = id ? document.querySelector('.sl-seal-btn[data-seal="' + id + '"]') : document.querySelector('.sl-seal-btn');
      if (sb) { sb.click(); return 1; }
    }
    const rel = document.querySelector('.bt-release'); if (rel) { rel.click(); return 1; }
    const done = [...document.querySelectorAll('button')].find((x) => !x.disabled && x.offsetParent !== null && x.innerText.trim() === 'Continue');
    if (done) { done.click(); return 1; }
    const moves = [...document.querySelectorAll('button')].filter((x) => !x.disabled && !x.classList.contains('is-off') && x.offsetParent !== null && /pow \d+/.test(x.innerText));
    const pw = (x) => +((x.innerText.match(/pow (\d+)/) || [])[1] || 0);
    const inst = moves.filter((x) => /instant/.test(x.innerText));
    const pk = (inst.length ? inst : moves).sort((a, b) => pw(b) - pw(a));
    if (pk.length) { pk[0].click(); return 1; }
    /* nothing left to pay for: get some breath back */
    const br = document.querySelector('.bt-act.is-focus:not(:disabled)'); if (br) { br.click(); return 1; }
    return 0;
  });
  const inBattle = () => page.evaluate(() => /Turn \d+/.test(document.body.innerText));
  /* fight until the battle is over and the text re appears (a window, a heading) */
  /* the graduation exam, the first battle or the judgment of the head of a clan, from the first part to the end. o.fight: with the fight of the last part. Without it the surest answer is given every time */
  const trialThrough = async (o) => {
    for (let i = 0; i < 24; i++) {
      const s = await page.evaluate((fight) => { const d = document.querySelector('[data-trial]'); if (!d) return 'none'; const b = [...d.querySelectorAll('button')].filter((x) => !/^Not today/.test(x.innerText.trim())), odds = (x) => (/A fight/.test(x.innerText) ? -1 : +((/(\d+)%/.exec(x.innerText) || [])[1] || 100)); if (d.dataset.stage !== 'part') { b[b.length - 1].click(); return 'on'; } const f = fight && b.find((x) => /A fight/.test(x.innerText)), w = f || b.slice().sort((x, y) => odds(y) - odds(x))[0]; w.click(); return f ? 'fight' : 'answer'; }, !!(o || {}).fight);
      if (s === 'none') return i; if (s === 'fight') { await wait(500); await fightTo('Go on|Hear the result|Go to '); } await wait(330);
    }
    return 0;
  };
  const fightTo = async (re, flee) => {
    for (let s = 0; s < 160; s++) {
      const st = await page.evaluate((re) => ({ vs: !!document.querySelector('.vs-wrap'), turn: /Turn \d+/.test(document.body.innerText), back: new RegExp(re).test([...document.querySelectorAll('.fixed.inset-0')].map((o) => o.innerText).join(' ') + ' ' + document.body.innerText) }), re);
      if (st.back && !st.turn) return true;
      if (st.vs) { await page.mouse.click(600, 500); await wait(250); continue; }
      if (flee) {
        const f = await page.evaluate(() => {
          const w = [...document.querySelectorAll('button')].find((x) => /^(Withdraw|Really withdraw)/.test(x.innerText.trim()) && !x.disabled && x.offsetParent !== null);
          if (w) { w.click(); return 1; }
          const d = [...document.querySelectorAll('button')].find((x) => !x.disabled && x.offsetParent !== null && x.innerText.trim() === 'Continue');
          if (d) { d.click(); return 1; }
          return 0;
        });
        if (f) { await wait(420); continue; } /* it asks a second time */
      }
      await step(); await wait(250);
    }
    return false;
  };
  /* play the Chunin Exams through, taking the brave option when there is one */
  const chuninThrough = async (stages) => {
    for (let i = 0; i < 170; i++) {
      const s = await save(); if (!s.c.chunin && !(await inBattle())) return s;
      if (s.c.chunin && stages) stages.add(s.c.chunin.stage);
      if (await inBattle()) { await step(); await wait(130); continue; }
      await page.evaluate(() => {
        const v = document.querySelector('.vs-wrap'); if (v) { v.click(); return; }
        const r = document.querySelector('.cx-root'); if (!r) return;
        const bs = [...r.querySelectorAll('button')].filter((b) => !b.disabled);
        const pick = bs.find((b) => /^(Go in|Go on to|The three parts|Fight in the matches|Stay|Step into|Step back|Take the vest|Go home|Take it from them|Drive it off|Use it as bait)/.test(b.innerText.trim())) || bs[Math.floor(Math.random() * Math.max(1, bs.length - 1))];
        if (pick) pick.click();
      });
      await wait(140);
    }
    return save();
  };
  /* finish any fight the year threw at us and close stray windows */
  /* a fight with a whole squad on both sides can take several hundred steps */
  const settle = async () => {
    /* closing a scene can start a fight as well: somebody stands in the way, and the first answer is to draw a weapon */
    for (let r = 0, on = true; on && r < 4; r++) {
      for (let s = 0; s < 500; s++) {
        const st = await page.evaluate(() => ({ vs: !!document.querySelector('.vs-wrap'), turn: /Turn \d+/.test(document.body.innerText) }));
        if (!st.turn && !st.vs) break;
        if (st.vs) { await page.mouse.click(600, 500); await wait(250); continue; }
        await step(); await wait(250);
      }
      await clear(); on = await page.evaluate(() => !!document.querySelector('.vs-wrap') || /Turn \d+/.test(document.body.innerText));
    }
  };
  /* the owner panel: five taps on the headband, then its toggles */
  const ownerPanel = async () => {
    const hb = page.locator('div[style*="cursor: pointer"][style*="flex-shrink"]').first();
    for (let i = 0; i < 6; i++) { await hb.click().catch(() => {}); await wait(160); }
    await wait(300);
  };
  const cheat = async (names) => {
    for (const n of names) {
      let ok = await page.evaluate((nn) => { const x = [...document.querySelectorAll('button')].find((y) => y.innerText.split('\n')[0].trim() === nn); if (x) { x.click(); return true; } return false; }, n);
      if (!ok) { await ownerPanel(); ok = await page.evaluate((nn) => { const x = [...document.querySelectorAll('button')].find((y) => y.innerText.split('\n')[0].trim() === nn); if (x) { x.click(); return true; } return false; }, n); }
      await wait(160);
    }
  };
  /* a fresh life: civilian-born, nobody from the histories, then the cheats a suite asks for */
  const newLife = async (o = {}) => {
    if (await page.locator('.tm').count() || await page.locator('[data-do=new-life]').count()) await page.locator('[data-do=new-life]').first().click();
    await page.locator('text=Somebody new').first().click();
    const era = async () => { await wait(150); const l = page.locator('[data-era="' + o.era + '"]'); if (o.era && await l.count()) await l.first().click(); };
    await era(); await page.click('text=Continue →'); await era(); await page.click('text=Continue →');
    await page.fill('input[placeholder*="Name"]', o.name || 'Summit');
    await page.click('text=Continue →');
    await page.click('[data-clan="Civilian-born"]');
    await page.click('[data-do=rest]'); await page.click('[data-combat="' + (o.combat || 'duel') + '"]'); await page.click('[data-do=begin]');
    await wait(500);
    for (let i = 0; i < 6 && await page.locator('.arr-wrap').count(); i++) { await page.mouse.click(600, 700); await wait(280); }
    if (o.cheats !== false) {
      await clear();
      await ownerPanel();
      await cheat(o.cheats || ['God mode', 'Infinite actions', 'Learn every jutsu']);
      if (o.rank !== null) await cheat([o.rank || 'Jonin']);
      await clear();
    }
  };
  /* missions are drawn by lot, and many are decided without a fight. With this on, the lot always falls on one of the older ones, which begin with a fight */
  const oldJobs = async (on) => page.evaluate((o) => { if (o) { window.__rnd = window.__rnd || Math.random; Math.random = () => 0.985; } else if (window.__rnd) { Math.random = window.__rnd; window.__rnd = null; } }, on);
  /* what happens on the way to such a mission, until it comes to the fight. The first answer each time */
  const jobFight = async () => { for (let i = 0; i < 14; i++) { const r = await page.evaluate(() => { const old = [...document.querySelectorAll('.fixed button')].find((b) => /It decides who has the better start/.test(b.innerText)); if (old) { old.click(); return 'fight'; } const x = document.querySelector('[data-case]'); if (!x) return 'none'; const l = [...x.querySelectorAll('button')].filter((b) => !/^Do not take it/.test(b.innerText.trim())), f = l.find((b) => /^Fight\b/.test(b.innerText.trim())); if (f || l[0]) { (f || l[0]).click(); return f ? 'fight' : 'on'; } return 'none'; }); if (r !== 'on') return r; await wait(220); } return 'none'; };
  /* one tab of the Character page */
  /* a scene of the year can come up late, when the computer is busy. Then it is answered first */
  const charTab = async (k) => { for (let i = 0; i < 4; i++) { await dest('Character'); if (await page.click('[data-char-tab=' + k + ']', { timeout: i < 3 ? 2500 : 15000 }).then(() => true, (e) => { if (i === 3) throw e; return false; })) break; await clear(); } await wait(200); };
  /* any window, through the search box under More: old names work too */
  const find = async (q) => { await clear(); if (process.env.NX) { await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.keyboard.press('/'); await wait(250); } await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => (x.innerText.trim() === 'More' || x.getAttribute('aria-label') === 'More') && x.offsetParent); if (b) b.click(); }); await wait(200); await page.fill('[data-more-find]', q); await wait(150); const n = await page.evaluate(() => { const b = document.querySelector('.mm-l button:not(:disabled)'); if (!b) return null; const t = b.querySelector('b').innerText; b.click(); return t; }); await wait(300); return n; };
  /* Appearance shows one part at a time: go to it, then press the choice */
  const partTab = async (slot) => { const c = page.locator('[data-look-part="' + slot + '"]'); if (await c.count()) { await c.click(); await wait(90); } };
  const pickPart = async (slot, id, o) => { await partTab(slot); await page.click('[data-part="' + slot + ':' + id + '"]', o); };
  const shot = (file) => page.screenshot({ path: file });
  const done = async () => {
    console.log('ERRORS', errs.length, JSON.stringify(errs.slice(0, 5)));
    console.log('SUMMARY pass=' + pass + ' fail=' + fail);
    await browser.close();
    process.exitCode = fail || errs.length ? 1 : 0;
  };
  return { oldJobs, jobFight, page, browser, errs, wait, T, clear, save, prefs, inject, modalTxt, ovTxt, bodyTxt, clickOv, press, tile, dest, place, ageOnce, age, step, inBattle, chuninThrough, trialThrough, fightTo, settle, ownerPanel, cheat, charTab, find, partTab, pickPart, newLife, shot, done };
}

module.exports = { open, URL };
