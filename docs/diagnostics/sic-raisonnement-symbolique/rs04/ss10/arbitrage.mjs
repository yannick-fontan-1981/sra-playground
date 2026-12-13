// Seul ce sélecteur de jeux d'essai a accès au classement des contre-exemples.
// Il ne transmet aucune des solutions au moteur.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [lot, sortie, réserve] = process.argv.slice(2);
const labels = ['variantes', 'pénurie', 'extension'];
const groupes = JSON.parse(readFileSync(new URL('../transfert/situations.json', import.meta.url)));
const candidats = groupes[Number(lot) - 1].cas;
const positions = candidats.flatMap((c, i) =>
  c.secours.obstacle && (!réserve || c.secours.obstacle === 'budget') ? [i] : [],
);
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url === new URL('../transfert/variantes.mjs', import.meta.url).href) {
      const p = 'for(const [num,v] of sites.entries()){';
      assert.equal(String(r.source).split(p).length, 2);
      r.source = String(r.source).replace(p, p + 'if(!' + JSON.stringify(positions) + '.includes(num))continue;');
    }
    return r;
  },
});
try {
  process.argv = [
    process.argv[0],
    'banc.mjs',
    'complet',
    sortie,
    '150',
    labels[Number(lot) - 1],
    réserve ? 'égal' : 'strict',
  ];
  await import('./banc.mjs');
  const lignes = readFileSync(sortie, 'utf8')
    .trim()
    .split('\n')
    .map((r) => JSON.parse(r));
  assert.equal(lignes.length, positions.length);
  for (const [j, r] of lignes.entries()) {
    const c = candidats[positions[j]];
    assert.equal(r.vue, c.vue);
    assert.equal(r.issue === 'crédit', !!réserve || c.secours.obstacle === 'admission');
    const trace = JSON.parse(readFileSync(sortie + '.json'))[j];
    if (réserve) assert.equal(trace.extractions, trace.reprise + c.D.extractions);
    console.log(c.vue, c.secours.obstacle, r.issue, r.gestes, trace.extractions);
  }
} finally {
  hook.deregister();
}
