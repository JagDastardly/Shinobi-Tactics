/* npm run check: catches the mistakes a split codebase makes and a bundler lets through.
   - a name used in a file that neither declares nor imports it
   - a name taken out of `game` that ShinobiLife.jsx never puts in
   - a file nothing imports
   Needs TypeScript only to read the code: npm i --no-save typescript */
const fs = require('fs'); const path = require('path');
let ts; try { ts = require('typescript'); } catch (e) { console.log('check needs typescript: npm i --no-save typescript'); process.exit(2); }
const SRC = path.resolve(__dirname, '..', 'src');
const files = [];
(function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.jsx?$/.test(e.name)) files.push(p); }); })(SRC);
const GLOBALS = new Set('XMLSerializer fetch ResizeObserver CustomEvent TextEncoder TextDecoder Uint8Array sessionStorage WeakMap Path2D DOMMatrix window document localStorage Math JSON Object Array String Number Boolean Date Set Map Symbol Promise RegExp Error Infinity NaN undefined isNaN isFinite parseInt parseFloat setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame console navigator Image Blob URL FileReader performance Audio Float32Array Uint8Array encodeURIComponent decodeURIComponent arguments globalThis'.split(' '));
const prog = ts.createProgram(files, { allowJs: true, jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.Latest, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, noLib: true });
const ck = prog.getTypeChecker();
let bad = 0;
const say = (sf, n, m) => { bad += 1; console.log(path.relative(SRC, sf.fileName) + ':' + (sf.getLineAndCharacterOfPosition(n.getStart()).line + 1) + '  ' + m); };
const provided = new Set(); const imported = new Set();
(function v(n) {
  if (ts.isCallExpression(n) && n.expression.getText() === 'Object.assign' && n.arguments[0].getText() === 'game') n.arguments[1].properties.forEach((p) => provided.add(p.name.getText()));
  ts.forEachChild(n, v);
})(prog.getSourceFile(path.join(SRC, 'ShinobiLife.jsx')));
files.forEach((f) => {
  const sf = prog.getSourceFile(f);
  sf.statements.filter(ts.isImportDeclaration).forEach((s) => {
    const m = s.moduleSpecifier.text; if (!m.startsWith('.')) return;
    const t = path.resolve(path.dirname(f), m);
    if (!fs.existsSync(t)) { say(sf, s, 'imports a file that is not there: ' + m); return; }
    imported.add(t);
    const nb = s.importClause && s.importClause.namedBindings;
    if (nb && ts.isNamedImports(nb)) nb.elements.forEach((e) => { const sy = ck.getSymbolAtLocation(e.name); const r = sy && ck.getAliasedSymbol(sy); if (!r || !r.declarations) say(sf, e, m + ' does not export ' + e.name.text); });
  });
  (function v(n) {
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const isName = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || ts.isJsxAttribute(p)
        || (ts.isBindingElement(p) && p.propertyName === n) || ((ts.isJsxOpeningLikeElement(p) || ts.isJsxClosingElement(p)) && /^[a-z]/.test(n.text)) || ts.isMethodDeclaration(p) || ts.isImportSpecifier(p);
      if (!isName) {
        const s = ts.isShorthandPropertyAssignment(p) ? ck.getShorthandAssignmentValueSymbol(p) : ck.getSymbolAtLocation(n);
        if ((!s || !s.declarations || !s.declarations.length) && !GLOBALS.has(n.text)) say(sf, n, 'uses ' + n.text + ', which it neither declares nor imports');
      }
    }
    if (ts.isVariableDeclaration(n) && n.initializer && n.initializer.getText() === 'game' && ts.isObjectBindingPattern(n.name)) n.name.elements.forEach((e) => { const k = (e.propertyName || e.name).getText(); if (!provided.has(k)) say(sf, e, 'takes ' + k + ' from game, but ShinobiLife.jsx does not put it there'); });
    ts.forEachChild(n, v);
  })(sf);
});
files.forEach((f) => { if (!imported.has(f) && !/main\.jsx$|core[\\/](known|lean|examMaker|genesMore|suggest)\.js$|data[\\/](examParts|examClans|examScenes|forms|eyeSeals|wishes)\.js$|ui[\\/]sceneMaker\.js$|systems[\\/]suggestFacts\.js$|score[\\/]/.test(f) /* ground for 22, only its tests use it so far */) { bad += 1; console.log(path.relative(SRC, f) + '  is not imported by anything'); } });
console.log(files.length + ' files, ' + provided.size + ' names in game, ' + (bad ? bad + ' problem' + (bad === 1 ? '' : 's') : 'no problems'));
process.exit(bad ? 1 : 0);
