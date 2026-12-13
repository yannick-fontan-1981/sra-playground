// Comparaison indépendante des parcours continus. Le pilote conserve son
// amorce de mémoire SS10, seule la sélection du jeu par le banc change.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { existsSync, writeFileSync } from 'node:fs';
const [bras, code, sortie] = process.argv.slice(2);
assert.match(code, /^SS(1[2-9]|2[0-5])$/);
assert.ok(['référence', 'E', 'F'].includes(bras) && sortie && !existsSync(sortie));
Object.assign(process.env, {
  SIC_STUDY_CONTINUITY: '1',
  SIC_STUDY_WORKERS: '1',
  SIC_STUDY_SOLVER: 'sic',
  SIC_STUDY_PROGRESS: '1',
});
const audit = {};
function relever(k, fn) {
  return (input) => {
    const d = (audit[input.o.level_epoch] ??= {});
    const e = (d[k] ??= { appels: 0, plans: 0 });
    e.appels++;
    const p = fn(input);
    if (p?.line?.length) e.plans++;
    return p;
  };
}
globalThis.relever = relever;
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function remplacer(a, b) {
      assert.equal(String(r.source).split(a).length, 2, a);
      r.source = String(r.source).replace(a, b);
    }
    if (url.endsWith('/transfert/banc.mjs')) {
      remplacer("sortie,'SS'+jeu,'1',depth,cap", "sortie,'" + code + "','1',depth,cap");
      remplacer('assert.ok(traces.length);', "console.log('rappels',traces.length);");
    }
    if (url.endsWith('/hypotheses/banc.mjs') && bras === 'F')
      remplacer(
        'globalThis.essayerF = (input) => proposer(input, mode, journal);',
        "globalThis.essayerF = globalThis.relever('F',(input)=>proposer(input,mode,journal));",
      );
    if (url.endsWith('/revision/banc.mjs'))
      remplacer(
        '  globalThis.poursuivre = (input)',
        "  globalThis.essayerE=globalThis.relever('E+F',globalThis.essayerE);globalThis.poursuivre = (input)",
      );
    if (url.endsWith('/scripts/compare-source100.mjs')) {
      remplacer(
        '    for (let level = start; level <= finish; level++) {',
        "    for (let level = start; level <= finish; level++) {console.log('niveau',code,level,issued);",
      );
    }
    return r;
  },
});
try {
  if (bras === 'référence') {
    process.argv = [process.argv[0], 'scripts/compare-source100.mjs', '.', '.', sortie, code, '1', '8', '240'];
    await import('../../../../../scripts/compare-source100.mjs');
  } else {
    process.argv = [process.argv[0], 'banc.mjs', bras === 'F' ? 'complet' : 'témoin', sortie];
    await import('../hypotheses/banc.mjs');
  }
} finally {
  hook.deregister();
  delete globalThis.relever;
  writeFileSync(sortie + '.audit.json', JSON.stringify(audit));
}
