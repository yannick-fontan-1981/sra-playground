import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { mesurer, expériences } from './mesurer.mjs';
const [dir, ref, sortie] = process.argv.slice(2);
const bilan = await mesurer(dir, ref, Object.keys(expériences));
const lire = (code, mode) => bilan.find((b) => b.code === code && b.mode === mode);
for (const [code, coût] of [
  ['SS13', 68],
  ['SS15', 47],
  ['SS18', 39],
]) {
  const b = lire(code, 'complet');
  assert.equal(b.gestes, coût);
  assert.equal(lire(code, 'F').crédit, 0);
  assert.equal(lire(code, 'sans-iv').crédit, 0);
  assert.equal(b.crédit, 1);
  assert.ok(b.consommées.length >= 2);
}
assert.equal(lire('SS14', 'complet').empreinte, lire('SS14', 'F').empreinte);
assert.equal(lire('SS15', 'sans-c06').premierÉcart, 8);
assert.equal(lire('SS15', 'sans-c06').gestes, 73);
assert.equal(lire('SS15', 'complet').réservation[0][0], 'occupationExclusive');
writeFileSync(sortie, JSON.stringify(bilan, null, 2) + '\n');
console.table(
  bilan.map(({ code, mode, gestes, crédit, interventions, continus, retraits, premierÉcart }) => ({
    code,
    mode,
    gestes,
    crédit,
    interventions,
    continus,
    retraits,
    premierÉcart,
  })),
);
