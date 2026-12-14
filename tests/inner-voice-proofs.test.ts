import test from 'node:test';
import assert from 'node:assert/strict';
import { VoiceProofs, withdraw, type Finding } from '../src/sic/inner-voice-proofs.ts';
import { deliberate } from '../src/sic/relation-hypotheses.ts';
import { reuseScope, type FunctionalView } from '../src/sic/functional-memory.ts';

const stamp = (revision: number, level_epoch = 1) => ({
  observation_ref: 'r' + revision,
  revision,
  level_epoch,
  levels_completed: level_epoch - 1,
});
const ticket = (n: number) => ({
  order: n,
  level: 1,
  at: 'r' + n,
  revision: n,
  command: 'a' + n,
  index: 0,
  family: 'worker' + n,
});
const source = { before: 'r1', after: 'r2', command: 'a1' };
const claim: Finding = {
  reader: 'other',
  source,
  rules: ['C13'],
  supported: ['C13'],
  independent: [],
  withProof: null,
  withoutProof: 'a1',
};
function start() {
  const p = new VoiceProofs();
  p.release(ticket(1), []);
  p.settle(stamp(1), stamp(2), 'a1', 0);
  p.begin('r2');
  return p;
}

test('one transition is shared across readers, copies do not vote and control roots survive', () => {
  const p = start();
  for (const f of [claim, structuredClone(claim), { ...claim, reader: 'third' }]) p.read('r2', f);
  p.release(ticket(2), []);
  assert.deepEqual(
    p.draft?.dependencies.map((d) => [d.reader, d.from]),
    [
      ['other', 1],
      ['third', 1],
    ],
  );
  const unrelated = { before: 'r0', after: 'r1' };
  assert.deepEqual(withdraw([source, unrelated, { ...source }], source), [unrelated]);
  p.settle(stamp(2), stamp(3), 'a2', 0);
  p.settle(stamp(2), stamp(3), 'a2', 0);
  assert.equal(p.report().length, 1);
  assert.deepEqual(
    p.report()[0]?.dependencies.map((d) => d.producer),
    ['worker1', 'worker1'],
  );
});

test('late acquisition attaches to its own return while the following ticket remains open', () => {
  const p = start();
  p.read('r2', claim);
  p.release(ticket(2), [{ domain: 'trial', action: 'a2', attributed: true }]);
  p.settle(stamp(2), stamp(3), 'a2', 0);
  p.begin('r3');
  p.read('r3', claim);
  p.release(ticket(3), []);
  p.effect('r2', 'r3', 'a2', 'trial', 'contradicted');
  p.settle(stamp(3), stamp(4), 'a3', 0);
  assert.deepEqual(
    p.report().map((r) => [r.order, r.dependencies.length, r.effects.length]),
    [
      [2, 1, 1],
      [3, 1, 0],
    ],
  );
});

test('unknown, late, foreign or mismatched sources cannot become dependencies', () => {
  const p = start();
  for (const change of [
    { before: '' },
    { before: 'r0' },
    { after: 'r1' },
    { after: 'r3' },
    { command: 'other' },
  ])
    p.read('r2', { ...claim, source: { ...source, ...change } });
  p.read('r1', claim);
  p.release(ticket(2), []);
  p.read('r2', claim);
  assert.equal(p.draft, undefined);
});

test('discarded proposal, same independent command, effect and official credit are distinct', () => {
  for (const [action, attributed] of [
    ['a3', false],
    ['a2', false],
    ['a2', true],
  ] as const) {
    const p = start();
    p.read('r2', claim);
    p.release(ticket(2), [{ domain: 'example', action, attributed }]);
    const verdict = action === 'a2' ? 'credit' : 'unselected';
    p.settle(stamp(2), stamp(3, 2), 'a2', 0);
    p.effect('r2', 'unrelated', 'a2', 'example', 'contradicted');
    p.effect('r2', 'r3', 'a2', 'example', verdict);
    p.effect('r2', 'r3', 'a2', 'example', 'contradicted');
    assert.equal(p.report()[0]!.effects.length, 1);
    const [entry] = p.report();
    assert.equal(entry!.credit, true);
    assert.equal(entry!.experiments[0]!.attributed, attributed);
    assert.equal(entry!.effects[0]!.verdict, verdict);
    p.begin('r3');
    p.read('r3', claim);
    p.release({ ...ticket(3), level: 2 }, []);
    assert.equal(p.draft, undefined);
  }
});

test('return of another command, step, revision, or a missed observation expires the receipt', () => {
  for (const [n, cmd, index] of [
    [3, 'x', 0],
    [3, 'a2', 1],
    [4, 'a2', 0],
  ] as const) {
    const p = start();
    p.read('r2', claim);
    p.release(ticket(2), []);
    p.settle(stamp(2), stamp(n), cmd, index);
    assert.deepEqual(p.report(), []);
  }
  for (const reason of ['undo', 'reset', 'expiry']) {
    const p = start();
    p.release(ticket(2), []);
    if (reason !== 'expiry') p.expire();
    p.begin('r3');
    p.read('r3', claim);
    p.release(ticket(3), []);
    assert.equal(p.draft, undefined);
  }
});

test('renaming controls, changing arity and swapping axes preserves exactly the causal subset', () => {
  let cases = 0;
  for (let size = 2; size <= 8; size++)
    for (let i = 0; i < size; i++)
      for (let j = 0; j < size; j++) {
        if (i === j) continue;
        const from = Array.from({ length: size }, (_, k) => size * 19 - k * 7);
        const to = from.slice();
        to[i]! += 42;
        const expected = to.slice();
        expected[j]! -= 3;
        const reading = {
          reference: source.after,
          source: { ...source, from, to, axis: i },
          event: source,
          values: to,
          correspondence: true,
          incomplete: true,
        };
        const edits = [{ axis: j, protect: i, expected, action: 'edit-' + j, cost: 1 }];
        const { dependence: d } = deliberate(reading, edits);
        assert.deepEqual(d?.supported, ['C08', 'C11', 'C13', 'C24', 'C25']);
        assert.deepEqual(d?.independent, ['C01', 'C02']);
        assert.equal(d?.withoutProof, null);
        assert.equal(d?.withProof, 'edit-' + j);
        assert.equal(
          deliberate({ ...reading, event: { ...source, command: 'unrelated' } }, edits).dependence,
          undefined,
        );
        cases++;
      }
  assert.equal(cases, 168);
});

test('withdrawing a different actual silence leaves the refusal intact, including with copies', () => {
  const q = { point: [2, 3] as const, key: 'site', projection: 'pixels' };
  const fact = {
    ...source,
    question: q,
    owner: 'author',
    frame: 'now',
    settled: true,
    frames: 1,
    transient: false,
  };
  const other = { ...fact, question: { ...q, key: 'other' }, before: 'r2', after: 'r3' };
  const view: FunctionalView = { frame: 'now', tests: [fact, other, structuredClone(fact)] };
  const read = (root: typeof source | typeof other) =>
    reuseScope({ ...view, tests: withdraw(view.tests, root) }, 'consumer', q);
  assert.equal(read(other)?.action, 'ACTION6:2,3');
  assert.equal(read(source), undefined);
  assert.equal(reuseScope(view, 'author', q), undefined);
  assert.equal(reuseScope(view, 'consumer', { ...q, projection: 'changed' }), undefined);
});
