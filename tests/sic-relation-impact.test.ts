import test from 'node:test';
import assert from 'node:assert/strict';
import { rankInputTrials, type InputTrial } from '../src/sic/input-trial-evidence.ts';
import { relationImpact } from '../src/sic/relation-impact.ts';
import { VoiceProofs, proofSummary } from '../src/sic/inner-voice-proofs.ts';
import { compareVisibleRole, type VisibleRole } from '../src/sic/visible-relations.ts';

const cmd = 'ACTION6:8,3',
  ordinary = 'ACTION6:1,2',
  shift = 'ACTION6:3,4';
const at = (n: number, l = 2) => ({
  observation_ref: 's' + n,
  revision: n,
  level_epoch: l,
  levels_completed: l - 1,
});
const ticket = (n: number, command: string, level = 2) => ({
  order: n,
  at: 's' + n,
  revision: n,
  level,
  command,
  family: 'reader' + n,
  index: 0,
});
const role: VisibleRole = {
  key: 'peer',
  ref: 's1',
  evidence: 's2',
  actionTested: cmd,
  box: [7, 2, 9, 4],
  shift: { before: 's2', after: 's3', from: [2, 3, 4, 5], to: [5, 3, 7, 5], contact: shift },
};
const tied = [ordinary, cmd];
const targets = new Map([[cmd, { box: role.box }]]);
function trial(peer?: string) {
  let value: InputTrial | undefined;
  rankInputTrials(tied, peer, [() => compareVisibleRole(role, tied, targets)], (data) => {
    value = { at: 's3', ...data };
  });
  assert.ok(value);
  return value;
}
test('the prior role and the change must each have a witness', () => {
  for (const broken of [
    { ...role, key: '' },
    { ...role, ref: role.evidence },
    { ...role, shift: { ...role.shift!, to: role.shift!.from } },
    { ...role, shift: { ...role.shift!, contact: '' } },
  ]) {
    assert.equal(compareVisibleRole(broken, tied, targets), undefined);
  }
  const result = trial();
  assert.deepEqual(
    result.questions?.map((q) => [q.source, q.id]),
    [
      ['s3', 'C24'],
      ['s3', 'C11'],
    ],
  );
});
function history(credit = true) {
  const p = new VoiceProofs();
  const level = credit ? 1 : 2;
  p.release(ticket(1, cmd, level), []);
  p.settle(at(1, level), at(2), cmd, 0);
  p.release(ticket(2, shift), []);
  p.settle(at(2), at(3), shift, 0);
  return p;
}

test('a credited role and a local shift jointly support one executed test, only after its matching return', () => {
  const p = history(),
    t = trial();
  p.release(ticket(3, cmd), [], t);
  assert.deepEqual(
    p.draft?.dependencies.map((d) => d.from),
    [1, 2],
  );
  assert.equal(proofSummary(p.draft!).length, 1);
  assert.deepEqual(p.report(), []);
  p.settle(at(3), at(4, 3), cmd, 0);
  p.settle(at(3), at(4, 3), cmd, 0);
  const result = relationImpact([], [], p.report());
  assert.equal(result.executed, 1);
  assert.equal(result.decisive, 1);
  assert.equal(result.decisions[0]?.result, 'credit');
  assert.deepEqual(result.decisions[0]?.decisive, ['C24', 'C11', 'C13']);
  assert.equal(Object.keys(result.counts).length, 28);
  assert.equal(result.counts.C08?.read ?? 0, 0);
  assert.equal(result.counts.C25?.read ?? 0, 0);
  assert.deepEqual(result.counts.C11, { read: 1, proposed: 1, executed: 1, compared: 1, decisive: 1 });
});
test('unmatched evidence, discontinuity or wrong command can never certify the role', () => {
  for (const fault of [
    'prior',
    'contact',
    'no credit',
    'gap',
    'expired',
    'order',
    'index',
    'command',
    'stale',
    'wrong return',
    'missing return',
  ]) {
    const p = history(fault !== 'no credit'),
      t = trial(),
      k = ticket(3, cmd);
    if (fault === 'prior') t.sources[0]!.before = 'foreign';
    if (fault === 'contact') t.sources[1]!.command = ordinary;
    if (fault === 'gap') p.begin('missing');
    if (fault === 'expired') p.expire();
    if (fault === 'order') k.order = 2;
    if (fault === 'index') k.index = 1;
    if (fault === 'command') k.command = ordinary;
    if (fault === 'stale') t.at = 's2';
    p.release(k, [], t);
    if (fault !== 'missing return')
      p.settle(at(3), at(4), fault === 'wrong return' ? ordinary : k.command, k.index);
    assert.equal(relationImpact([], [], p.report()).executed, 0, fault);
  }
});
test('neither crossing another boundary nor quoting the previous credit as an ordinary event is valid', () => {
  const p = history(),
    t = trial();
  t.sources[0]!.credit = false;
  p.release(ticket(3, cmd), [], t);
  assert.equal(p.draft, undefined);
  p.settle(at(3), at(4, 3), cmd, 0);
  p.release(ticket(4, shift, 3), []);
  p.settle(at(4, 3), at(5, 3), shift, 0);
  const stale = trial();
  stale.at = 's5';
  stale.sources[1]!.before = 's4';
  stale.sources[1]!.after = 's5';
  p.release(ticket(5, cmd, 3), [], stale);
  assert.equal(p.draft, undefined);
});
test('identical outcomes from the peer fallback count as comparisons, not changed choices', () => {
  const p = history(),
    t = trial(cmd);
  p.release(ticket(3, cmd), [], t);
  p.settle(at(3), at(4), cmd, 0);
  const shared = {
    level: 2,
    revision: 3,
    actual: cmd,
    applied: true,
    result: 'confirmed',
    rules: ['C13', 'C01'] as const,
  };
  const reading = { at: '[2,3]', rules: t.rules, proposed: cmd };
  const result = relationImpact([reading, reading], [shared, shared], p.report());
  assert.equal(result.executed, 1);
  assert.equal(result.decisive, 0);
  assert.deepEqual(result.counts.C13, { read: 1, proposed: 1, executed: 1, compared: 1, decisive: 0 });
  assert.equal(result.counts.C01.compared, 0);
});
test('a masked reader yields to an alternative before falling back to the original action', () => {
  const test = compareVisibleRole(role, tied, targets)!;
  const active: boolean[] = [];
  const rival = (actual: boolean) => {
    active.push(actual);
    return {
      rule: test.rule,
      action: cmd,
      original: ordinary,
      actionTested: cmd,
      ref: 's1',
      evidence: 's2',
      predictions: test.predictions,
      analogy: 'C20' as const,
      control: { width: 1, height: 2, ink: 3 },
      verdicts: {},
    };
  };
  const result = rankInputTrials(tied, undefined, [() => test, rival], (record) => {
    // The role and the rotated interface now both need provenance.
    assert.deepEqual(record.without, { C24: ordinary, C11: cmd, C13: ordinary });
  });
  const independent = () => ({
    ...testWithoutRelation(), producer: 'reader',
    controlBank: {source: 1, target: 2, novel: true, rejected: [] as number[]},
  });
  function testWithoutRelation() {
    return { rule: test.rule, action: cmd, original: ordinary, actionTested: cmd, ref: 's1', evidence: 's2',
      predictions: test.predictions, verdicts: {} };
  }
  rankInputTrials(tied, undefined, [() => test, independent], (record) => {
    assert.deepEqual(record.without, { C24: cmd, C11: cmd, C13: ordinary });
  });
  assert.equal(result, test);
  assert.deepEqual(active, [false]);
  rankInputTrials(tied, undefined, [() => test, rival]);
  assert.deepEqual(active, [false]);
});
test('only a live control of the measured owner can cross a credit outside the generic proof history', () => {
  const command = 'ACTION6:11,16';
  const effect = {
    owner: 'reader1',
    ref: 's1',
    evidence: 's2',
    actionTested: command,
    ink: 2,
    verdicts: { remote: 'confirmed' as const },
  };
  for (const condition of [
    'exact',
    'owner',
    'self',
    'other input',
    'unsupported',
    'refused',
    'return',
    'before',
    'reset',
    'other level',
    'ordinary',
  ]) {
    const p = new VoiceProofs();
    p.release(ticket(1, command, 1), []);
    p.settle(at(1, 1), at(2, 1), command, 0);
    p.release(ticket(2, cmd, 1), []);
    p.settle(at(2, 1), at(3), cmd, 0);
    const witness = { ...effect };
    if (condition === 'return') witness.evidence = 'foreign';
    if (condition === 'owner') witness.owner = 'alien';
    if (condition === 'before') witness.ref = 's0';
    if (condition === 'other input') witness.actionTested = 'ACTION1';
    if (condition !== 'unsupported')
      p.retainControls(
        condition === 'other level' ? 's0' : 's3',
        condition === 'refused' ? [] : [{ key: 'bank', effects: [witness], rejected: [] }],
      );
    if (condition === 'reset') p.expire();
    const t = trial(),
      k = ticket(3, cmd);
    if (condition === 'self') k.family = 'reader1';
    t.rules = ['C13'];
    t.sources = [
      {
        before: 's1',
        after: 's2',
        command,
        credit: false,
        rules: ['C13'],
        ...(condition === 'ordinary' ? {} : { controlOwner: 'reader1' }),
      },
    ];
    p.release(k, [], t);
    assert.equal(p.draft?.dependencies.length ?? 0, condition === 'exact' ? 1 : 0, condition);
  }
});

test('a visible role without a shift yields a reading without attributing a command', () => {
  const observations: string[][] = [];
  const choice = compareVisibleRole({ ...role, shift: undefined }, tied, targets, (ids) =>
    observations.push(ids),
  );
  assert.equal(choice, undefined);
  assert.deepEqual(observations, [['C24']]);
  const report = relationImpact([{ at: '[2,3]', rules: ['C24'] }], [], []);
  assert.deepEqual(report.counts.C24, { read: 1, proposed: 0, executed: 0, compared: 0, decisive: 0 });
});
