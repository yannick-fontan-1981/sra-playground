import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseReading, justifyReadings, reviewReading } from '../src/sic/inner-voice-readings.ts';
import type { Fact, Scene } from '../src/sic/expected-coherence.ts';

const sources = ['oak', 'lime', 'ash'],
  at = 'current';
const known: Fact = { source: 'oak', value: 'A', prior: 'first', returned: 'second' };
const extra = { source: 'lime', value: 'B', prior: 'second', returned: 'third' };
const scene: Scene = {
  sources,
  links: sources.map((source, i) => ({ control: 'button/' + i, source })),
  choices: [],
  requests: [],
};
const pair = { ...scene, sources: sources.slice(0, 2), links: scene.links.slice(0, 2) };
const empty = new Set<string>();
const answer = {
  ...pair,
  links: [],
  requests: ['lime'],
  choices: ['A', 'B'].map((value, i) => ({ control: 'answer/' + i, value })),
};
test('P20 separates delivery of information from a simultaneous change of access', () => {
  const common = { ...pair, links: pair.links.map((x) => ({ ...x, source: 'oak' })) };
  const choice = chooseReading(at, common, [], empty)!;
  assert.deepEqual(choice.proof.rules, ['C13']);
  assert.equal(choice.proof.comparisons![0]!.information, 'same');
  const value = { ...known, prior: at, returned: 'later' };
  for (const opened of [true, false])
    for (const measured of [true, false]) {
      const r = reviewReading(choice, 'later', opened ? pair : common, measured ? [value] : [], true)!;
      assert.equal(r.access, opened);
      assert.equal(r.acquired, measured);
      assert.ok(r.result?.joint?.length);
      assert.equal(r.result.contradiction, false);
    }
  const masked = reviewReading(choice, 'later', pair, [], false)!;
  assert.equal(masked.access, true);
  assert.equal(masked.acquired, null);
  assert.equal(masked.result?.joint, null);
  assert.equal(reviewReading(choice, at, pair, [], true), undefined);
  assert.equal(reviewReading(choice, 'later', null, [], true), undefined);
});
test('A finer measurement beats a redundant one. Distinct unread targets can cross and retain their order', () => {
  const a = chooseReading(at, scene, [known], empty)!;
  assert.equal(a.trial.source, 'lime');
  assert.deepEqual(
    a.proof.comparisons?.map((p) => p.information),
    ['second-finer', 'crossed'],
  );
  assert.deepEqual(a.proof.rules, ['C24', 'C13', 'C10', 'C27']);
  const alt = chooseReading(at, { ...scene, links: scene.links.slice().reverse() }, [known], empty)!;
  assert.equal(alt.trial.source, 'ash');
  const blocked = chooseReading(at, pair, [known], new Set(['button/1']))!;
  assert.equal(blocked.trial.kind, 'reconfigure');
  assert.equal(blocked.proof.correction, undefined);
});
test('P16 checks the prior binding and the new one, without assigning the untouched sources', () => {
  const p = chooseReading(at, scene, [known], empty)!;
  const fresh = { ...extra, prior: at, returned: 'then' };
  const review = (facts: Fact[]) => reviewReading(p, 'then', scene, facts, true)!.update;
  assert.equal(review([fresh, known])?.matched, true);
  assert.deepEqual(review([known])?.lost, ['lime']);
  assert.deepEqual(review([fresh])?.lost, ['oak']);
  assert.deepEqual(review([fresh, { ...known, value: 'B' }])?.lost, ['oak']);
  assert.deepEqual(review([fresh, { ...known, prior: 'other' }])?.lost, ['oak']);
  assert.equal(reviewReading(p, 'then', scene, [], false)?.update, null);
});
test('C24 and P05 handle a shared observation as one root and reject undocumented, duplicate or stale claims', () => {
  const f = [known, extra];
  const roots = justifyReadings(at, f)!;
  assert.equal(roots.length, 3);
  assert.equal(roots.find((t) => t.source === 'second')!.claims.length, 2);
  for (const source of ['first', 'second', 'third']) {
    assert.equal(chooseReading(at, answer, f, empty, 'all', source), null);
  }
  for (const patch of [
    { prior: '' },
    { returned: '' },
    { value: '' },
    { prior: 'third' },
    { returned: 'second' },
  ]) {
    assert.equal(chooseReading(at, answer, [known, { ...extra, ...patch }], empty), null);
  }
  assert.equal(chooseReading(at, answer, f, empty, 'all', 'unrelated')?.trial.control, 'answer/1');
});
test('C01 requires the unique corresponding mark. The choice can change with the history alone', () => {
  const read = (a: string, b: string) =>
    chooseReading(
      at,
      answer,
      [
        { ...known, value: a },
        { ...extra, value: b },
      ],
      empty,
    );
  assert.equal(read('A', 'B')?.trial.control, 'answer/1');
  assert.equal(read('B', 'A')?.trial.control, 'answer/0');
  assert.equal(read('B', 'B')?.trial.control, 'answer/1');
  const doubled = { ...answer, choices: [...answer.choices, { control: 'also', value: 'B' }] };
  assert.equal(chooseReading(at, doubled, [known, extra], new Set(['also'])), null);
  assert.equal(chooseReading(at, { ...answer, requests: ['oak', 'lime'] }, [known, extra], empty), null);
});
