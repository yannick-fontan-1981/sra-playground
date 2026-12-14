import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { compileRecoveryPack, defaultRecoveryPack } from '../src/sic/active-recovery.ts';
import { deliberate, rules, coverageEdits } from '../src/sic/relation-hypotheses.ts';
import { RelationEngine, visibleGap } from '../src/sic/relation-engine.ts';
import { observedCommandFrontier } from '../src/sic/observed-command-frontier.ts';
import { peerChange } from '../src/sic/visible-peer-change.ts';

const observation = (rows: number[][], revision: number) =>
  measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: String(revision),
      level: 1,
      levels_completed: 0,
      state: 'NOT_FINISHED',
      available_action_refs: ['ACTION6'],
    },
    revision,
  );
test('the original configuration stays distinct from both opt-in policies', () => {
  const pack = { ...defaultRecoveryPack, solver: 'sic' };
  assert.deepEqual(compileRecoveryPack(pack), pack);
  for (const relationMode of ['observe', 'active'])
    assert.equal(compileRecoveryPack({ ...pack, relationMode }).relationMode, relationMode);
  for (const relationMode of ['unknown', null, true])
    assert.throws(() => compileRecoveryPack({ ...pack, relationMode }));
  assert.throws(() => compileRecoveryPack({ ...pack, solver: 'sic-fallback', relationMode: 'active' }));
});
test('a single missing premise suspends the edit, and conflicting evidence does not survive a reset', () => {
  const event = { before: 'p', after: 'q', command: 'turn' };
  const reading = {
    values: [1, 2],
    source: { ...event, from: [0, 2], to: [1, 2], axis: 0 },
    event,
    reference: 'q',
    correspondence: true,
    incomplete: true,
  };
  const edit = { axis: 1, protect: 0, action: 'fill', expected: [1, 3], cost: 1 };
  assert.deepEqual(deliberate(reading, [edit]).active, rules);
  assert.ok(deliberate(reading, [edit]).selected);
  for (const change of [
    { reference: 'wrong' },
    { values: [0, 2] },
    { event: { ...event, command: 'skip' } },
    { correspondence: false },
    { incomplete: false },
    { event: undefined },
  ]) {
    assert.equal(deliberate({ ...reading, ...change }, [edit]).selected, undefined);
  }
  for (const change of [
    { axis: 0 },
    { protect: 1 },
    { expected: [1, 2] },
    { expected: [2, 3] },
    { cost: Infinity },
  ])
    assert.equal(deliberate(reading, [{ ...edit, ...change }]).selected, undefined);
});
test('completion chooses the alternative with a remaining non-repeating route, leaving ties in input order', () => {
  const missing = new Set(['1,1', '1,0', '0,2', '1,2']);
  const options = coverageEdits(
    [0, 1],
    [
      [0, 1],
      [0, 1, 2],
    ],
    ['x', 'y'],
    missing,
  );
  assert.deepEqual(
    options.map((o) => o.cost),
    [1, 0],
  );
  const event = { before: 'old', after: 'new', command: 'press' };
  const reading = {
    reference: 'new',
    source: { ...event, from: [0, 0], to: [0, 1], axis: 1 },
    event,
    values: [0, 1],
    correspondence: true,
    incomplete: true,
  };
  assert.equal(deliberate(reading, options).selected?.edit.action, 'y');
  assert.equal(
    deliberate(
      reading,
      options.map((e) => ({ ...e, cost: 0 })),
    ).selected?.edit.action,
    'x',
  );
  assert.equal(missing.size, 4);
});
const row = (inks: number[], vertical = false) => {
  const rows = Array.from({ length: 44 }, () => Array<number>(44).fill(5));
  inks.forEach((v, i) => {
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 4; b++) {
        const x = 3 + i * 8 + a,
          y = 10 + b;
        rows[vertical ? x : y]![vertical ? y : x] = v;
      }
  });
  return rows;
};
for (const vertical of [false, true]) {
  test('a gap is a hypothesis without a ticket, orientation ' + vertical, async () => {
    const rows = row([4, 4, 5, 4, 4], vertical);
    const o = await observation(rows, 1);
    const engine = new RelationEngine('active');
    const frame = engine.prepare(o, rows, {});
    assert.equal(frame.gap?.vertical, vertical);
    assert.equal(engine.prepare(o, rows, {}), frame);
    assert.equal(engine.report().scanned, 1);
    assert.equal(engine.report().counts.C02!.activated, 1);
    assert.equal(engine.report().receipts.length, 0);
    const full = row([4, 4, 4, 4, 4], vertical);
    assert.equal(visibleGap(await observation(full, 2), full), undefined);
  });
  test(
    'a uniform observed edit can change a real frontier tie with no plan or catalogue, orientation ' +
      vertical,
    async () => {
      const first = row([2, 4, 4, 2], vertical),
        next = row([4, 4, 4, 2], vertical);
      const b = await observation(first, 1),
        a = await observation(next, 2);
      const cmd = { action_ref: 'ACTION6', data: vertical ? { x: 11, y: 4 } : { x: 4, y: 11 } };
      const engine = new RelationEngine('active');
      engine.prepare(b, first, {});
      engine.observe(b, a, cmd, first, next, { actions: [cmd], kind: 'unrelated', status: 'proposed' }, 0);
      const f = engine.prepare(a, next, {});
      const action = vertical ? 'ACTION6:11,28' : 'ACTION6:28,11';
      assert.equal(f.peer?.evaluation.selected?.edit.action, action);
      const tie = ['ACTION6:8,8', action];
      const pick = (offered: string[]) =>
        observedCommandFrontier(
          {},
          'current',
          offered,
          3,
          () => offered,
          undefined,
          () => {},
          () => undefined,
          action,
        );
      assert.equal(pick(tie)?.action, action);
      assert.equal(pick(tie.slice(0, 1))?.action, tie[0]);
      assert.equal(peerChange(b, a, cmd, first, row([4, 4, 4, 4], vertical)), undefined);
      assert.equal(peerChange(b, a, cmd, first, row([4, 4, 4, 7], vertical)), undefined);
      assert.equal(engine.prepare(await observation(next, 3), next, {}).peer, undefined);
    },
  );
}
