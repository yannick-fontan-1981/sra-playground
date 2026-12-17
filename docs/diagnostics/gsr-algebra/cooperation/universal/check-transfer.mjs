// Link the diagnostic arm to the blinded SS07 receipt and a matched generic run.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { replay } from './compare.mjs';
import { placementSchema } from './placement-schema.mjs';
const [reference, dir, out] = process.argv.slice(2);
const read = (name) => readFileSync(join(dir, name), 'utf8').trim();
const lines = (name) => read(name).split('\n').map(JSON.parse);
const base = replay(reference);
assert.equal(read('cases.json'), readFileSync(join(reference, 'cases.json'), 'utf8').trim());
const { cases } = JSON.parse(read('cases.json'));
const schema = placementSchema(cases);
const contrast = (f) => schema({ ...cases[0].facts, ...f }, 'query', 32);
assert.equal(contrast({ transport: 'route' }).method, 'assign');
assert.equal(contrast({ mustArrive: 'visitor' }).status, 'abstain');
assert.equal(contrast({ end: 'sequential' }).status, 'abstain');
const [one, two] = lines('structural-DIM2.levels').map((t) => t.level);
assert.equal(one.prefixHash, base.prefix);
assert.deepEqual(two.budget, base.budget);
assert.equal(two.prefixHash, base.comparison.generic.hash);
const probes = lines('structural-DIM2.method').filter((t) => t.arm === 'structural');
assert.ok(
  probes.length > 0 &&
    probes.every(
      (t) =>
        t.method === 'assign' &&
        t.status === 'probe' &&
        t.groups === 1 &&
        t.proofs.length === 1 &&
        t.proofs[0].receipt === cases[0].receipt,
    ),
);
const [historical, binary] = ['base', 'binary'].map((tag) => lines(tag + '-FT09.levels')[0].level);
assert.ok(binary.won && historical.won && historical.prefixHash === binary.prefixHash);
const tests = JSON.parse(read('ledger.json')).probes;
const transfer = tests.find((p) => p.name.startsWith('Transfer by functional'));
assert.equal(transfer.state, 'positive');
writeFileSync(
  out,
  JSON.stringify(
    {
      control: { actions: binary.actions, hash: binary.prefixHash },
      transfer: transfer.result,
      diagnostic: {
        prefix: one.prefixHash,
        won: two.won,
        actions: two.actions,
        hash: two.prefixHash,
        calls: probes.length,
        first: probes[0],
        gain: base.comparison.generic.actions - two.actions,
      },
    },
    null,
    2,
  ) + '\n',
);
