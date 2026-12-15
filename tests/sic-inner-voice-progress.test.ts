import test from 'node:test';
import assert from 'node:assert/strict';
import { assessProgress, type Assessment } from '../src/sic/inner-voice-progress.ts';
import { populationForecasts, populationProgress } from '../src/sic/population-progress.ts';
import {
  recordEffectUsefulness,
  revisitedEffect,
  orderEffectOffers,
  type EffectUsefulnessMemory,
} from '../src/sic/effect-usefulness.ts';

const row: Assessment = {
  before: 't',
  after: 'u',
  expected: 'place',
  observed: 'place',
  goal: 'receive',
  obligations: [
    { role: 'first', before: true, after: true },
    { role: 'last', before: false, after: false },
  ],
  readings: [{ name: 'control', value: 'open', prior: { value: 'open', source: 'earlier' } }],
};
test('confirmation, usefulness and the information in one observation are independent', () => {
  const common = assessProgress(row)!;
  assert.equal(common.effect, 'confirmed');
  assert.equal(common.progress, 'unchanged');
  assert.equal(common.information, 'known');
  assert.equal(common.redundant, true);
  assert.ok(common.preserved);
  const first = assessProgress({ ...row, readings: [{ name: 'control', value: 'open' }] })!;
  assert.equal(first.information, 'new');
  assert.equal(first.redundant, false);
  const conflict = assessProgress({
    ...row,
    readings: [{ name: 'control', value: 'open', prior: { value: 'other', source: 'old' } }],
  })!;
  assert.equal(conflict.effect, 'confirmed');
  assert.equal(conflict.information, 'conflict');
  const gain = assessProgress({
    ...row,
    observed: 'different',
    obligations: [{ role: 'one', before: false, after: true }],
  })!;
  assert.equal(gain.effect, 'contradicted');
  assert.equal(gain.progress, 'gain');
  assert.equal(gain.information, 'known');
  assert.equal(assessProgress({ ...row, before: row.after }), null);
  assert.equal(
    assessProgress({ ...row, readings: [{ name: 'm', value: 'x', prior: { value: 'x', source: 'u' } }] })
      ?.information,
    'unknown',
  );
  assert.equal(assessProgress({ ...row, readings: [{ name: 'm', value: null }] })?.information, 'unknown');
});

test('the first acquisition of a transfer input cannot displace a justified choice by mere repetition', () => {
  const memory: EffectUsefulnessMemory = {};
  const send = (ref: string, source?: string, scope = 'same', at = 'land', goal = 'goal') =>
    recordEffectUsefulness(memory, {
      before: 'same',
      after: scope,
      outcome: at,
      reference: ref,
      confirmed: true,
      satisfiesObligation: at === goal,
      transport: {
        source: 'before-' + ref,
        from: 'start',
        command: 'enter',
        goals: [goal],
        expected: 'land',
        ...(source ? { learned: { command: 'enter', source } } : {}),
      },
    });
  send('first');
  send('second', 'first');
  send('second', 'first');
  send('other', 'first', 'changed');
  send('credit', 'first', 'same', 'land', 'land');
  send('wrong', 'first', 'same', 'different');
  assert.equal(revisitedEffect(memory, 'same', 'land'), undefined);
  send('third', 'first');
  const repeatedEffect = revisitedEffect(memory, 'same', 'land');
  assert.deepEqual(repeatedEffect, ['second', 'third']);
  const primary = { score: 9, steps: [1], repeatedEffect },
    secondary = { score: 4, steps: [1, 2] };
  assert.equal(orderEffectOffers([primary, secondary], () => false)[0], primary);
  assert.equal(orderEffectOffers([primary, secondary], () => true)[0], secondary);
});

for (const shift of [0, 3])
  test('reuses only predicted neighborhood readings at offset ' + shift, () => {
    type Cell = [number, number];
    const scene = (c: Cell, a: number, n: number) => ({
      reference_digest: 'board',
      bodies: [
        { cell: [shift, shift] as Cell, appearance: 9 },
        { cell: [shift, shift + 2] as Cell, appearance: n },
        { cell: c, appearance: a },
      ],
    });
    const start: Cell = [shift + 2, shift + 2],
      moved: Cell = [shift + 1, shift + 2],
      end: Cell = [shift + 1, shift + 3];
    const a = scene(start, 4, 4),
      b = scene(moved, 5, 6);
    const route = [
      { cell: start, expected: moved },
      { cell: moved, expected: end },
    ];
    const required = [JSON.stringify([shift, shift]), JSON.stringify(end)];
    const memory = { 1: { ref: 'left', appearance: 5 }, 2: { ref: 'right', appearance: 6 } };
    const [forecast] = populationForecasts('at', a, required, memory, route);
    const read = (response = forecast, last = b) =>
      populationProgress(response, 'at', 'at', 'after', a, last);
    assert.equal(read()?.continueKnown, true);
    assert.deepEqual(new Set(read()?.evidence), new Set(['left', 'right']));
    assert.equal(read(forecast, scene(moved, 5, 7))?.information, 'conflict');
    assert.equal(read(forecast, { ...b, reference_digest: 'foreign' }), null);
    assert.equal(read(forecast, scene(end, 5, 6)), null);
    const [fresh] = populationForecasts('at', a, required, { 1: memory[1] }, route);
    assert.equal(read(fresh)?.information, 'new');
    assert.equal(read(fresh)?.continueKnown, false);
    const [ambiguous] = populationForecasts(
      'at',
      a,
      required,
      { 1: memory[1], 2: { ref: 'conflict', appearance: null } },
      route,
    );
    assert.equal(read(ambiguous)?.information, 'unknown');
    memory[2].appearance = 7;
    assert.equal(read()?.continueKnown, true);
    assert.equal(populationProgress(forecast, 'foreign', 'at', 'after', a, b), null);
  });
