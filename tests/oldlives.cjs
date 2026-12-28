/* Lives from released versions (tests/fixtures, written by 19.1, 20.1, 21.1 and 22.0 themselves) open in today's game: everybody is there, with the same face, no page breaks, and they live on */
const fs = require('fs'), path = require('path'), zlib = require('zlib'); const { open } = require('./lib/harness.cjs');
const ODD = /undefined|NaN|\[object|\bnull\b/;
(async () => {
  const g = await open(), { page, wait, T, dest, charTab, clear, ageOnce, settle, save, bodyTxt, errs, done } = g, dir = path.join(__dirname, 'fixtures');
  const people = (c) => { const o = {}, put = (p) => { if (p && p.name) o[p.name] = JSON.stringify(p.look || null); }; [c.spouse, c.sensei, c.rival, c.crush].forEach(put); (c.team || []).concat(c.kids || [], c.students || []).forEach(put); return o; };
  let k = 0; for (const f of fs.readdirSync(dir).filter((x) => /^life-.*\.json\.gz$/.test(x)).sort()) {
    k += 1; const v = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir, f)))), name = f.replace(/^life-|\.json\.gz$/g, ''), a = JSON.parse(v['shinobiLife.save.v1']).c, bad = [], e0 = errs.length;
    await page.evaluate((o) => { ['shinobiLife.save.v1', 'shinobiLife.save.v1.spare', 'shinobiLife.slots.v1'].forEach((q) => localStorage.removeItem(q)); Object.entries(o).forEach(([q, x]) => localStorage.setItem(q, x)); }, v); await page.reload({ waitUntil: 'load' }); await wait(900); if (await page.locator('.tm').count()) await g.press('^Continue'); await clear();
    const look = async (when) => { const see = async (n) => { const x = await bodyTxt(), m = ODD.exec(x); if (m) bad.push([when, n, x.slice(Math.max(0, m.index - 50), m.index + 30)]); if (x.trim().length < 120) bad.push([when, n, 'nearly empty']); }; for (const d of ['Home', 'Explore', 'World', 'Chronicle']) { if (!(await dest(d)) && !(d === 'Explore' && await dest('The Road'))) bad.push([when, d, 'cannot be opened']); await see(d); } for (const t of ['overview', 'skills', 'combat', 'arts', 'bonds', 'clan', 'career']) { try { await charTab(t); await see(t); } catch (e) { bad.push([when, t, e.message.slice(0, 80)]); } } };
    await look('at once'); await ageOnce(); await settle(); const c = (await save()).c, A = people(a), B = people(c); Object.keys(A).forEach((n) => { if (!(n in B) && !(c.gone || []).concat((c.peers || {}).p || [], c.formerStudents || []).some((p) => p.name === n)) bad.push([n, 'is not there anymore']); else if (n in B && A[n] !== 'null' && A[n] !== B[n] && !(c.team || []).some((p) => p.name === n)) bad.push([n, 'has another face']); });
    if (c.name !== a.name || c.clan !== a.clan || c.village !== a.village || c.rank < a.rank || c.age !== a.age + 1) bad.push(['you', [a.name, c.name, a.clan, c.clan, a.village, c.village, a.rank, c.rank, a.age, c.age]]); if (a.look && JSON.stringify(a.look.hair) !== JSON.stringify((c.look || {}).hair)) bad.push(['you', 'have other hair']);
    for (let y = 0; y < 3; y++) { await ageOnce(); await settle(); if ((await save()).c.alive === false) break; } if ((await save()).c.alive !== false) await look('later'); if (errs.length > e0) bad.push(['errors', errs.slice(e0, e0 + 2).join(' ').slice(0, 240)]);
    T('OL' + k + ' a life from ' + name + ' opens as it was, and goes on', !bad.length, { age: c.age, people: Object.keys(A).length, bad: bad.slice(0, 4) });
  }
  await done();
})().catch((e) => { console.log('CRASH', e.message); process.exit(1); });
