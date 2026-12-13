// Protocole RS-04C. Pilote figé au commit 06fd9db5a. Chaque bras repart de L1.
import { registerHooks } from 'node:module';
import { writeFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
const [bras, sortie, cap = '150', jeu = '10', partage = 'strict'] = process.argv.slice(2);
assert.ok(['150', '160'].includes(cap));
assert.ok(['publié', 'pilote', 'complet', 'sans-bca', 'sans-iv'].includes(bras) && sortie && !existsSync(sortie));
const expérience = !['publié', 'pilote'].includes(bras);
assert.ok(
  jeu === '10' ||
    (expérience && ['11', 'variantes', 'pénurie', 'extension', 'combiné', 'transfert'].includes(jeu)),
);
assert.ok(['strict', 'égal'].includes(partage));
const traces = [];
const entrées = new Set();
globalThis.départ = (o, h) => {
  if (entrées.has(o.level_epoch)) return;
  entrées.add(o.level_epoch);
  console.log('entrée', o.level_epoch, o.observation_ref);
  if (o.level_epoch >= 7)
    writeFileSync(
      sortie + '.' + o.level_epoch + '.json',
      JSON.stringify({ source: o.observation_ref, transfer: h.transfer }),
    );
};
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      assert.equal(String(r.source).split(a).length, 2, a);
      r.source = String(r.source).replace(a, b);
    }
    if (url === new URL('../transfert/phases.mjs', import.meta.url).href) {
      edit(
        "if(process.argv[3]!=='transfert')assert.ok(journal.length);",
        "console.log('décompositions',journal.length);",
      );
    }
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      const p = '    async propose(o,rows,_,remaining,execution) {';
      edit(p, p + 'globalThis.départ(o,h);');
      if (raccord)
        raccord(edit, bras, (t) => {
          traces.push(t);
          writeFileSync(sortie + '.preuves.json', JSON.stringify(traces));
          console.log('projection', t.source, t.ordre, t.gestes, t.extractions);
        });
    }
    if (url === new URL('../transfert/banc.mjs', import.meta.url).href) {
      edit("['7','150']", "['8','" + cap + "']");
      // Seule la seconde tentative dispose du même quota que la première.
      if (expérience && partage === 'égal') edit('maxNodes:options.maxNodes-premier,', 'maxNodes:premier,');
      if (expérience) edit('const {preparer}=', 'await globalThis.brancher();const {preparer}=');
    }
    return r;
  },
});
// Le modèle de transitions doit d'abord recevoir les sondes de RS-04B.
let raccord;
globalThis.brancher = async () => {
  raccord = (await import('./construction.mjs')).raccorder;
};
try {
  if (bras === 'publié') {
    Object.assign(process.env, { SIC_STUDY_CONTINUITY: '1', SIC_STUDY_WORKERS: '1', SIC_STUDY_SOLVER: 'sic' });
    process.argv = [process.argv[0], 'scripts/compare-source100.mjs', '.', '.', sortie, 'SS10', '1', '8', cap];
    await import('../../../../../scripts/compare-source100.mjs');
  } else {
    process.argv = [process.argv[0], 'banc.mjs', 'secours', jeu, sortie];
    await import(expérience ? '../transfert/phases.mjs' : '../transfert/banc.mjs');
  }
} finally {
  hook.deregister();
  delete globalThis.départ;
  delete globalThis.construction;
  delete globalThis.brancher;
}
