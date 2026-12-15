import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { requireRecordedTrajectory } from './sic-continuity-contract.mjs';
import { checkArchivedReader } from './sic-check-archived.mjs';

const read = (name) =>
  readFileSync(new URL('../docs/diagnostics/sic-raisonnement-symbolique/rs10o/' + name, import.meta.url));
export function requireInventoryPrefix({ records, decisions, outcomes }) {
  requireRecordedTrajectory('KEYD', records);
  const orders = new Map(records.map((t) => [t.ref, t.order]));
  assert.equal(orders.size, records.length);
  const early = records.filter((t) => t.level === 1);
  assert.equal(early.at(-1).actual.outcome.reason, 'official_boundary');
  assert.equal(early.filter((t) => !t.index).length, 13);
  const approach = early.filter((t) => t.order >= 9 && t.order <= 15);
  assert.deepEqual(
    approach.map((t) => t.index),
    [0, 1, 2, 3, 4, 5, 6],
  );
  assert.deepEqual(
    records.filter((t) => t.level === 2).map((t) => t.index),
    [0, 1, 2, 3, 0, 1],
  );
  const at = (order) => outcomes.find((t) => orders.get(t.at) === order);
  const first = at(8);
  assert.equal(first.settled[0].read.status, 'used');
  assert.equal(first.settled[0].present, false);
  assert.equal(first.vacancy.after, records[8].ref);
  const pickup = decisions.find((d) => d.usesSlot);
  assert.equal(orders.get(pickup.at), 24);
  assert.deepEqual(pickup.usesSlot.refs, [first.at, first.after]);
  const transitions = outcomes.flatMap((x) =>
    x.settled.map((t) => [orders.get(t.read.start), orders.get(x.at), t.read.status, t.present]),
  );
  assert.ok(transitions.some(([a, b, s]) => a === 43 && b === 54 && s === 'expired'));
  assert.ok(transitions.some(([a, b, s]) => a === 62 && b === 66 && s === 'used'));
  assert.deepEqual(
    transitions.filter(([a]) => a === 99),
    [
      [99, 105, 'used', true],
      [99, 118, 'used', true],
    ],
  );
  assert.deepEqual(
    transitions.filter(([a]) => a === 129),
    [
      [129, 132, 'used', false],
      [129, 132, 'expired', false],
    ],
  );
  assert.equal(transitions.filter((t) => t[2] === 'used').length, 11);
  return transitions;
}

export async function checkRecordedInventory() {
  const { createSicVerifyInventoryTransfer } = await import('../src/sic/inventory-access.ts');
  const { NativeKnowledgeStore } = await import('../src/logos-engine/v6-knowledge-store.ts');
  const archive = JSON.parse(gunzipSync(read('temoins.json.gz'))).find((t) => t.name === 'native');
  const levels = JSON.parse(read('parcours.json')).find((t) => t.name === 'native').levels;
  const uses = requireInventoryPrefix(archive);
  const reader = createSicVerifyInventoryTransfer();
  await reader.attachPrograms(new NativeKnowledgeStore('sic-continued-preparations', 'L1'));
  const inputs = [1, 2, 3, 4, 5].map((n) => 'ACTION' + n);
  const continued = await checkArchivedReader(archive, levels, reader, inputs, {
    proposed({ t, proposal }) {
      const chosen = archive.decisions.find((d) => d.at === t.ref);
      assert.equal(proposal.cited?.use.start, chosen.cited?.use.start);
      assert.deepEqual(proposal.usesSlot, chosen.usesSlot);
    },
    returned({ t, result }) {
      const expected = archive.outcomes.find((r) => r.at === t.ref)?.settled ?? [];
      const actual = result.events
        .filter((x) => x.kind === 'sic_preparation_return')
        .map(({ read, present }) => ({ read, present }));
      assert.deepEqual(actual, expected);
    },
  });
  return {
    code: 'KEYD',
    start: 1,
    protected: levels.map((l) => l.level),
    commands: archive.records.length,
    continued,
    used: uses.filter((t) => t[2] === 'used').length,
  };
}
