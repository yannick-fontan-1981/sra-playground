import assert from 'node:assert/strict';
import test from 'node:test';
import { traceReadings } from '../src/sic/inner-voice-lineage.ts';
import { independentPredictionSupport, type PredictionTrial } from '../src/sic/independent-prediction.ts';
import { compareContinuations, issuedConsensus } from '../src/sic/inner-voice-continuations.ts';

test('P05 cuts every branch that requires a reading, preserving a separate proof of the same claim', () => {
  const uses = [
    { claim: 'perimeter', source: 'a' },
    { claim: 'diameter', source: 'a' },
    { claim: 'aliased', source: 'a' },
    { claim: 'aliased', source: 'b' },
    { claim: 'position', source: 'c' },
    { claim: 'unknown' },
  ];
  const result = traceReadings('here', uses);
  assert.deepEqual(result.shared, ['a']);
  assert.deepEqual(result.unresolved, ['unknown']);
  assert.equal(result.independence, 'unknown');
  const later = traceReadings('here', uses, 'a');
  assert.deepEqual(later.evidence, [
    { source: 'b', claims: ['aliased'] },
    { source: 'c', claims: ['position'] },
  ]);
  assert.deepEqual(later.unresolved, ['perimeter', 'diameter', 'unknown']);
  assert.deepEqual(traceReadings('here', uses, 'foreign'), result);
  assert.equal(traceReadings('', uses).evidence.length, 0);
  assert.equal(traceReadings('here', [uses[0]!, uses[0]!]).shared.length, 0);
});

const trial = (source: string, address: string, actual = 4): PredictionTrial<number> => ({
  ref: source,
  source,
  address,
  expected: actual,
  actual,
  hypotheses: ['h'],
});
const support = (rows: PredictionTrial<number>[], without?: string) =>
  independentPredictionSupport(['h'], rows, 'chosen', without)[0]!;

test('C24 requires a measured origin for a derived prediction and rejects contradictory provenance', () => {
  const a = trial('a', 'p');
  for (const b of [
    { ...trial('b', 'q'), source: undefined },
    { ...trial('b', 'q'), source: null },
    { ...trial('b', 'q'), source: '' },
    { ...trial('b', 'q'), actual: null },
    trial('b', 'p'),
    { ...trial('b', 'q'), hypotheses: ['k'] },
  ])
    assert.deepEqual(support([a, b]).matches, [a]);
  assert.deepEqual(support([a, { ...a, ref: 'copy', actual: 8 }]).matches, []);
  assert.deepEqual(support([a, { ...a, ref: 'copy', actual: 8, expected: 8 }]).matches, []);
  assert.deepEqual(support([a, { ...trial('b', 'q'), ref: 'a' }]).matches, []);
  assert.deepEqual(support([a, trial('b', 'q')]).matches.length, 2);
});

test('P05 never promotes a duplicate even if renamed, displaced or read first', () => {
  for (const [shape, cell, tint] of [
    ['ring', '1,2', 5],
    ['arc', '13,6', 2],
    ['notch', '4,7', 11],
  ] as const) {
    const a = trial(shape, cell, tint);
    const b = trial('other', '1,5', tint);
    const copy = { ...a, address: b.address, ref: 'copy' };
    for (const list of [
      [a, copy],
      [copy, a],
    ]) {
      assert.deepEqual(support(list).matches, [a]);
      assert.deepEqual(support(list).lineage.shared, [shape]);
      assert.equal(support(list, shape).matches.length, 0);
      assert.deepEqual(support([...list, b]).matches, [a, b]);
      assert.deepEqual(support([...list, b], shape).matches, [b]);
      assert.equal(support([...list, { ...b, address: a.address }]).matches.length, 1);
    }
  }
});

test('C15 two distinct derivations can agree on a command while sharing their only observation', () => {
  for (const command of ['ACTION3', 'ACTION6:11,22', 'ACTION6:7,9']) {
    const models = ['mass', 'distance'];
    const voices = models.map((model) => ({
      history: 'state',
      observation: 'state',
      model,
      allowed: [command],
      grounds: new Map([[command, [model]]]),
    }));
    const table = compareContinuations('state', models, [command], voices)!;
    assert.deepEqual(table.rows[0]!.lineage?.evidence, [{ source: 'state', claims: models }]);
    assert.equal(issuedConsensus(table, 'state', command), true);
    const stale = compareContinuations(
      'state',
      models,
      [command],
      [voices[0]!, { ...voices[1]!, observation: 'elsewhere' }],
    )!;
    assert.deepEqual(stale.rows[0]!.lineage?.shared, []);
    assert.deepEqual(stale.rows[0]!.lineage?.unresolved, ['distance']);
    assert.deepEqual(stale.common, [command]);
  }
});
