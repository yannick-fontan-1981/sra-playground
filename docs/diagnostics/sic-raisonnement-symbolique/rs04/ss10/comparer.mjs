import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const groupes = JSON.parse(readFileSync(new URL('../transfert/situations.json', import.meta.url)));
const synthèse = [];
for (const { lot, condition, cas } of groupes) {
  const nom = process.argv[2] + '/a164c' + lot + '.jsonl';
  const reçus = readFileSync(nom, 'utf8')
    .trim()
    .split('\n')
    .map((s) => JSON.parse(s));
  const traces = JSON.parse(readFileSync(nom + '.json'));
  assert.equal(reçus.length, cas.length);
  assert.equal(traces.length, cas.length);
  const stats = {
    lot,
    condition,
    crédits: 0,
    extractions: 0,
    gestes: 0,
    continus: 0,
    secondesTentatives: 0,
    auDelà: [],
    identiques: 0,
    gestesD: 0,
    extractionsD: 0,
    continusD: 0,
  };
  for (const [i, r] of reçus.entries()) {
    const c = cas[i],
      t = traces[i],
      d = c.DComposé ?? c.rappelComposé;
    assert.equal(r.vue, c.vue);
    assert.equal(r.issue, 'crédit');
    assert.ok(r.applications && t.extractions <= 78000);
    stats.crédits++;
    stats.extractions += t.extractions;
    stats.gestes += r.gestes;
    stats.continus += r.continus;
    stats.gestesD += d.gestes;
    stats.extractionsD += d.extractions;
    stats.continusD += d.continus;
    if (t.reprise) stats.secondesTentatives++;
    if (t.extractions > 65000) {
      assert.equal(c.secours.obstacle, 'budget');
      stats.auDelà.push([c.vue, t.extractions]);
    }
    if (c.secours?.empreinte) assert.equal(c.secours.empreinte, r.empreinte);
    if (r.empreinte === d.empreinte) stats.identiques++;
  }
  synthèse.push(stats);
}
console.log(JSON.stringify(synthèse, null, 2));
