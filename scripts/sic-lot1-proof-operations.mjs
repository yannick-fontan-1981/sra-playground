/** Reconcile the proof's two arrays with the displayed operations in order.
 * Older receipts only have actions. A recovery always has its own identity. */
import assert from 'node:assert/strict';

export const operationKey = row => row.operation
  ? [row.operation, row.sequence, row.occurrence].join(':') : 'action:' + row.sequence;

export function orderedLot1Proof(proof, viewer) {
  const operations = [...proof.examples, ...proof.recoveryExamples ?? []];
  const byId = new Map(operations.map(row => [operationKey(row), row]));
  assert.equal(byId.size, operations.length, 'Unique proof operation IDs');
  assert.equal(viewer.actions.length, proof.examples.length);
  const result = [];
  for (const [i, action] of viewer.actions.entries()) {
    assert.equal(action.sequence, i + 1);
    for (const [occurrence, record] of [action, ...action.recoveries ?? []].entries()) {
      assert.equal(record.sequence, action.sequence, 'A recovery belongs to the preceding action');
      if (occurrence) {
        assert.ok(['reset', 'undo'].includes(record.operation));
        assert.equal(record.occurrence, occurrence);
        assert.equal(record.operationIndex, result.length + 1);
      } else assert.ok(!record.operation);
      const example = byId.get(operationKey(record));
      assert.ok(example, 'Every displayed operation has its own native example');
      assert.equal(example.level, record.level);
      if (proof.chronology || occurrence) {
        const native = proof.chronology?.[result.length];
        assert.equal(native?.operationIndex, result.length + 1);
        assert.equal(example.operationIndex, native.operationIndex);
        assert.equal(native.kind, occurrence ? 'recovery' : 'action');
        assert.equal(example.kind, native.kind);
        assert.equal(native.level, record.level);
        assert.equal(operationKey(native), operationKey(record));
        assert.deepEqual(native.location, occurrence ? example.locations.recovery : example.locations.executed);
      }
      result.push({ example, record });
    }
  }
  assert.equal(result.length, operations.length, 'No operation can be dropped');
  if (proof.chronology) assert.equal(result.length, proof.chronology.length);
  return result;
}
