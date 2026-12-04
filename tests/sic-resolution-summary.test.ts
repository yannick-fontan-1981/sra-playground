import assert from 'node:assert/strict';
import test from 'node:test';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';

function receipt(sequence: number, fromLevel: number, reason: string, matched: boolean | null = null): DirectionalReturn {
  return {
    sessionId: 'trial', sequence, command: 4, fromLevel, toLevel: fromLevel,
    changes: null, translation: null, stationary: null,
    nativeCheck: { reason, matched, family: 'fixture' },
  };
}

test('summary records a real score increase and reports incomplete explanation coverage', () => {
  const history = new ResolutionHistory();
  for (let sequence = 1; sequence <= 105; sequence++) {
    history.observe({ sessionId: 'trial', level: 1, sequence, command: 4, completed: sequence === 105 });
  }
  history.capture({ ...receipt(100, 1, 'official_boundary'), toLevel: 2 }, null);
  history.capture(receipt(101, 1, 'unsupported_pattern', false), null);
  history.capture(receipt(105, 1, 'official_boundary'), null);
  const [level] = history.within('trial');
  assert.equal(level?.actions, 105);
  assert.equal(level?.completedAt, 105);
  assert.equal(level?.checks, 1);
  assert.equal(level?.contradictions, 1);
  assert.equal(level?.omitted, 105);
  assert.equal(level?.phases.find(phase => phase.action === 100)?.result, 'The game returned a level or state boundary.');
  assert.equal(level?.phases.at(-1)?.title, 'Complete the level');
});

test('summary groups repeated verified footholds and keeps completed levels after progress advances', () => {
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 4, completed: false });
  history.capture(receipt(1, 1, 'crate_formed_crossing_foothold'), null);
  history.observe({ sessionId: 'trial', level: 1, sequence: 2, command: 4, completed: false });
  history.capture(receipt(2, 1, 'crate_formed_crossing_foothold'), null);
  history.observe({ sessionId: 'trial', level: 1, sequence: 3, command: 5, completed: true });
  history.observe({ sessionId: 'trial', level: 2, sequence: 4, command: 6, completed: false });
  const [completed, pending] = history.within('trial');
  assert.deepEqual(completed?.phases.map(phase => [phase.action, phase.latest, phase.count]), [[1, 2, 2], [3, 3, 1]]);
  assert.equal(completed?.checks, 2);
  assert.equal(pending?.completedAt, undefined);
  history.observe({ sessionId: 'restart', level: 1, sequence: 1, command: 2, completed: false });
  assert.deepEqual(history.within('trial'), []);
});
