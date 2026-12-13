import { examiner } from './propositions.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { avant, après, source } = JSON.parse(readFileSync(process.argv[2]));
assert.equal(après.source.split(':epoch:')[0], source.split(':epoch:')[0]);
assert.notEqual(source, après.source);
const initial = examiner(avant.base, avant.propositions);
assert.deepEqual(initial.journal, avant.journal);
assert.ok(initial.faits.maintenir && !initial.faits.pont);
const révisé = examiner(avant.base, après.hypothèses);
assert.ok(!révisé.faits.maintenir && révisé.faits.ouverture && révisé.faits.pont);
assert.deepEqual(après.journal.slice(0, révisé.journal.length), révisé.journal);
const retrait = examiner({ ...avant.base, relève: false }, après.hypothèses);
assert.ok(retrait.journal.every((c) => c.verdict === 'suspended'));
const décision = examiner(après.ressources, après.suite);
assert.ok(décision.faits.réaffecter);
for (const besoin of après.suite[0].besoins) {
  const essai = examiner({ ...après.ressources, [besoin]: false }, après.suite);
  assert.deepEqual(essai.journal[0].manque, [besoin]);
  assert.ok(!essai.faits.réaffecter);
}
console.log('Révision vérifiée. Dépendances retirées séparément', après.suite[0].besoins);
