import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { analyse, inspect, notes, lineage, table, verifyTestSource } from '../../../scripts/knowledge/atlas/inheritance.mjs';
const input = notes(),
  index = lineage(),
  book = compileAtlas();
const result = analyse(input, index, book);

test('all 226 pairs have unique contrasts and both historic claims are traceable', () => {
  const d = result.summary;
  assert.equal(d.count, 226);
  assert.equal(d.model.programs, 208);
  assert.equal(d.principle.programs, 199);
  assert.equal(d.equalAddress, 30);
  assert.equal(d.programs, 371);
  assert.equal(d.pivots, 144);
  assert.equal(d.references, 210);
  assert.deepEqual(
    result.waves.map((x) => x.count),
    [60, 60, 60, 46]
  );
  assert.equal(result.rows.filter((x) => x.initial).length, 207);
  const out = readFileSync(
    new URL('../../../docs/knowledge/atlas/correspondances.md', import.meta.url),
    'utf8'
  );
  assert.equal(out.replaceAll('\r\n', '\n').trim(), table(result).trim());
});

test('a repeated address does not collapse the two claims or confer a decision', () => {
  const [d] = inspect(result, 'W002');
  assert.equal(d.model.address, d.principle.address);
  assert.notEqual(d.model.check, d.principle.check);
  assert.notEqual(d.model.status, d.principle.status);
  assert.equal(d.model.status, '!');
  assert(!Object.hasOwn(d.model, 'activated'));
  assert(inspect(result, d.model.address).includes(d));
  const [s] = inspect(result, 'W063');
  assert(s.pivot.consumers.includes('mobilization.oversight.survive'));
  assert(inspect(result, 'reasoning.revision.scope').includes(s));
  assert.equal(inspect(result, '?').length, 2);
  assert.throws(() => inspect(result, 'W227'));
});

test('missing references, ungrounded matches and duplicated or constant probes are rejected', () => {
  for (const damage of [
    (a) => a.pop(),
    (a) => a[0].model.ids.push('unknown'),
    (a) => (a[0].model.ids[0] = 'broken'),
    (a) => a[0].principle.ids.pop(),
    (a) => (a[0].pair[1] = a[0].pair[0]),
    (a) => (a[0].operator = 'world.goal.links'),
    (a) => (a[1] = { ...a[0], id: 'W002', pair: a[0].pair.toReversed() }),
    (a) => (a[1].pair[0][0] = [99])
  ]) {
    const bad = structuredClone(input);
    damage(bad);
    assert.throws(() => analyse(bad, index, book));
  }
});

test('The change of dispatch prototype cannot admit a change to any test case',()=>{
  const load=p=>readFileSync(new URL('../../../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n');
  const edit=JSON.parse(load('docs/unified/evidence/C1b-test-adapter.json'));
  const current=load('tests/unified/'+edit.name);
  const original=current.replace(edit.current,()=>edit.prior);
  verifyTestSource(edit.name,current,edit.from);
  verifyTestSource(edit.name,original,edit.from);
  assert.throws(()=>verifyTestSource(edit.name,current.replace('W214 M','W215 M'),edit.from));
  assert.throws(()=>verifyTestSource(edit.name,current,edit.to.slice(1)));
});
