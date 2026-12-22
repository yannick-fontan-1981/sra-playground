import { trainGate } from '../../../../../src/gsa/phase-gate.mjs';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import assert from 'node:assert/strict';
const old = unpack('AN489'),
  rows = unpack('AN487').map((g, j) => {
    assert.equal(g.code, old[j].code);
    const { guard } = trainGate(g.trials, old[j].chosen);
    return { code: g.code, split: g.split, fold: g.fold, guard };
  });
publish('AN499.json', { rows });
console.log(
  JSON.stringify(rows.filter((r) => r.guard.terms).map((r) => [r.code, r.guard.mode, r.guard.terms])),
);
