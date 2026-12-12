import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesRetainedSummary, validRetainedOrder } from '../src/sic-lot-1-summary.ts';

function sample() {
  const channels = ['reason', 'expectation', 'result'];
  const operations = [{ sequence: 1, level: 2 }, ...['undo', 'reset'].map((operation, i) => ({
    sequence: 1, level: 2, operation, occurrence: i + 1, operationIndex: i + 2,
  }))];
  const displayed = [];
  const [command, ...recoveries] = operations.map((op, index) => {
    const recovery = index ? [op.operation, op.sequence, index].join(':') : undefined;
    const fields = Object.fromEntries(channels.map(field => {
      const candidate = 'Reviewed ' + (op.operation ?? 'command') + ' ' + field;
      displayed.push({ field, text: candidate, status: 'composed_qualified', recovery });
      return [field, { id: ['SAMPLE', op.level, recovery ?? op.sequence, field].join(':'), candidate, verdict: 'approved' }];
    }));
    return { ...op, fields };
  });
  return { action: { ...command, recoveries }, displayed };
}

test('a command and successive recoveries keep separate approval keys and sequence numbers', () => {
  const { action, displayed } = sample();
  assert.ok(validRetainedOrder([action, { sequence: 2 }]));
  assert.ok(matchesRetainedSummary('SAMPLE', action, displayed, true));
  const collapsed = displayed.filter((_, i) => i !== 1);
  assert.ok(matchesRetainedSummary('SAMPLE', action, collapsed, false));
  assert.ok(!matchesRetainedSummary('SAMPLE', action, collapsed, true));
  assert.ok(!matchesRetainedSummary('SAMPLE', action, displayed.slice(0, -1), false));
});

test('an unkeyed, swapped or repeated field cannot inherit the verdict of its parent', () => {
  for (const change of [{ recovery: undefined }, { recovery: 'reset:1:1' }, { recovery: 'undo:1:2' },
    { text: 'Reviewed command reason' }, { field: 'result' }]) {
    const { action, displayed } = sample();
    Object.assign(displayed[3], change);
    assert.ok(!matchesRetainedSummary('SAMPLE', action, displayed, true));
  }
  const { action, displayed } = sample();
  assert.ok(!matchesRetainedSummary('SAMPLE', action, [...displayed, displayed[3]], true));
  action.recoveries[0].fields.reason.id = action.fields.reason.id;
  assert.ok(!matchesRetainedSummary('SAMPLE', action, displayed, true));
});

test('each white field needs an independent exact verdict even on a recovery', () => {
  const { action, displayed } = sample();
  action.recoveries[1].fields.expectation.verdict = 'rejected';
  assert.ok(!matchesRetainedSummary('SAMPLE', action, displayed, true));
  displayed[7].status = 'prewritten';
  assert.ok(matchesRetainedSummary('SAMPLE', action, displayed, true));
  assert.ok(!matchesRetainedSummary('OTHER', action, displayed, true));
});

test('a conflicting operation index, level, occurrence or sequence breaks the chronological join', () => {
  for (const change of [{ sequence: 2 }, { operationIndex: 2 }, { occurrence: 1 }, { level: 3 }, { operation: 'unknown' }]) {
    const { action } = sample();
    Object.assign(action.recoveries[1], change);
    assert.ok(!validRetainedOrder([action]));
  }
});
