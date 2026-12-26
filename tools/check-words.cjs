/* npm run words: what the game must not say. Reads every string in the source that is long enough to be a sentence.
   The rules came out of the V17 writing pass; docs/WRITING.md says why. Add to BAD when a habit creeps in. */
const fs = require('fs'), path = require('path'); const SRC = path.join(__dirname, '..', 'src');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.jsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
const BAD = [
  [/\bits own kind of\b|\bis its own (answer|statement|problem|lesson|punishment)\b/i, 'says something has a meaning instead of saying what happened'],
  [/, which (is|was) (worse|the (whole |entire )?point|how you know)/i, 'explains its own point'],
  [/\bthat (is|was) the (whole|entire) point\b/i, 'explains its own point'],
  [/\band (you|everybody|everyone|they both) knows? it\./i, 'tells the player what everybody thinks'],
  [/\bnobody is (pretending|calling it)\b/i, 'tells the player what everybody thinks'],
  [/\bwill (remember|think about) (it|this|that) (the next time|for years|for a long time|longer than)/i, 'promises something the game does not keep track of'],
  [/\bsomething (dark|old|worse|terrible) (lies|is|was|waits|sleeps|stirs)\b|\bor so it seems\b|\bnothing will ever be the same\b|\bthe (real|true) (enemy|price|cost) (is|was)\b|\bknow that (you|they) know\b/i, 'suggests something instead of saying it: rule 21'],
  [/did not make it weird|would not shut up|sober\b/i, 'the wrong century'],
  [/ (—|\\u2014) /, 'an em dash: use a full stop, a comma or a colon'],
  [/[a-z]{3}\. [a-z]{2}(?![a-z.]*[.@/])/, 'a sentence that starts with a small letter'],
  [/\b(\w{3,}) \1\b(?!-)/, 'the same word twice'],
  [/\bAge up\b|\bNinja [Pp]ath\b|What you are made of|in What you bring|under Special\b|the Proving Ground|scroll broker|Your next chapter/, 'a name that changed in 17.5: see docs/ARCHITECTURE.md'],
];
const FINE = /that that|had had|changelog|very very|now, now|yes, yes|no, no|again again/i; let n = 0, read = 0;
walk(SRC).filter((f) => !/changelog|changes\.js/.test(f)).forEach((f) => { const s = fs.readFileSync(f, 'utf8'); for (const m of s.matchAll(/"((?:[^"\\\n]|\\.){24,})"/g)) { const x = m[1]; if ((x.match(/ /g) || []).length < 4 || /rgba|gradient|px |^import|=>|className/.test(x)) continue; read += 1; BAD.forEach(([re, why]) => { if (re.test(x) && !FINE.test((x.match(re) || [''])[0])) { n += 1; console.log(path.relative(SRC, f) + ':' + (s.slice(0, m.index).split('\n').length) + '  ' + why + '\n    ' + x.slice(0, 170)); } }); } });
/* a heading is the name of the thing: docs/WRITING.md, rule 10 */
walk(SRC).filter((f) => /modals|screens/.test(f)).forEach((f) => { for (const m of fs.readFileSync(f, 'utf8').matchAll(/<(?:Lab|Head) t="(?:\d+\. )?((?:What|How|Where|Why|Who|The way|Its|It)\b[^"]*)"/gi)) { n += 1; console.log(path.relative(SRC, f) + '  a heading that is not a name: ' + m[1]); } });
/* names are written like titles: docs/WRITING.md, rule 20 */
const SMALL = new Set('a an the and or but nor of to in on at by for as via from with into over upon near'.split(' ')), title = (x) => { const w = x.split(' '); return w.every((y, i) => !/^[A-Za-z]/.test(y) || /^[A-Z]/.test(y) || (i && i < w.length - 1 && SMALL.has(y))); };
['fighters', 'gifts', 'house', 'paths', 'terms', 'training', 'techniques', 'jutsu', 'masteries', 'passives', 'clanTechs', 'nindo', 'ways'].forEach((f) => { const p = path.join(SRC, 'game/data', f + '.js'); if (!fs.existsSync(p)) return; for (const m of fs.readFileSync(p, 'utf8').matchAll(/\bn: "([^".!?]* [^".!?]*)"/g)) if (/^[A-Z]/.test(m[1]) && m[1].length < 48 && !/, /.test(m[1]) && !title(m[1])) { n += 1; console.log(f + '.js  a name with a small letter  ' + m[1]); } });
console.log(read + ' lines read, ' + (n ? n + ' to look at' : 'nothing to look at')); process.exit(n ? 1 : 0);
