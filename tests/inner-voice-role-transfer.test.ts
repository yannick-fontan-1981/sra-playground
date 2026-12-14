import test from 'node:test';
import assert from 'node:assert/strict';
import { compareProbeClasses, reviewResponse } from '../src/sic/coherence-probe.ts';
import { learnRole, transferRole } from '../src/sic/inner-voice-role-transfer.ts';
import type { NativeBox } from '../src/logos-engine/v6-native-types.ts';

function probe(
  w: number,
  h: number,
  ink: number,
  old: NativeBox,
  box: NativeBox,
  action: string,
  other: string,
) {
  const from = 'old',
    source = 'now',
    ref = 'receipt/1',
    evidence = 'receipt/2';
  const edge = { action, destination: source, evidence };
  const response = { before: from, ref, box: old, control: { width: w, height: h, ink } };
  const region = (box: NativeBox) => ({
    box,
    shape: { area: w * h, color: ink },
    marker: false,
    repeated: false,
  });
  const targets = new Map([[other, region(box)]]);
  const tied = ['neutral', other];
  const run = () => compareProbeClasses(tied, targets, { [from]: [edge] }, source, { ...edge, response });
  assert.equal(run()?.action, other);
  assert.deepEqual(
    run()?.predictions.map((t) => t.outcome),
    ['stable', 'changed'],
  );
  targets.set(other, region([box[0] + 10, box[1], box[2] + 10, box[3]]));
  assert.equal(run(), undefined);
  targets.set(other, region(box));
  targets.set('rival', region([box[0] + 1, box[1], box[2] + 1, box[3]]));
  assert.equal(run(), undefined);
  targets.delete('rival');
  assert.equal(run()?.action, other);
  response.box = [0, 0, w - 1, h - 1];
  assert.equal(run(), undefined);
  response.box = old;
  edge.destination = from;
  assert.equal(run(), undefined);
  assert.deepEqual(reviewResponse(from, from, evidence).propose.keep, ['stable']);
}
test('a point must hit its unique region again after the interface turns', () => {
  probe(1, 3, 2, [7, 8, 7, 10], [24, 4, 26, 4], 'ACTION6:7,9', 'ACTION6:25,4');
});
test('a different scale and orientation still require the command to bind to one region', () => {
  probe(4, 2, 9, [18, 11, 21, 12], [3, 21, 4, 24], 'ACTION6:20,12', 'ACTION6:4,23');
});
test('a transfer is an experiment with one conclusion, its original receipts and no refutation', () => {
  const rule = learnRole('a', { input: 'pulse', subject: 'dot', site: 'left' }, [
    ['aim', 'pulse', 'left'],
    ['inside', 'left', 'dot'],
  ]);
  const learned = {
    rule,
    before: 'a',
    after: 'b',
    appearance: { subject: 'dot', shape: 'circle', port: 'touch' },
  };
  const current = {
    source: 'c',
    input: 'press',
    appearance: { subject: 'key', shape: 'square', port: 'touch' },
    site: 'right',
    relations: [
      ['aim', 'press', 'right'],
      ['inside', 'right', 'key'],
    ],
  };
  assert.deepEqual(transferRole(learned, current), ['a', 'b']);
  for (const bad of [{ before: '' }, { after: '' }, { before: 'misbound' }, { after: 'a' }])
    assert.equal(transferRole({ ...learned, ...bad }, current), undefined);
  assert.equal(
    transferRole(learned, { ...current, relations: [...current.relations, ['inside', 'right', 'switch']] }),
    undefined,
  );
  assert.equal(
    transferRole(learned, {
      ...current,
      opposed: [{ atom: ['inside', 'right', 'key'], truth: false, source: 'c', time: 0 }],
    }),
    undefined,
  );
  assert.equal(transferRole(learned, { ...current, site: 'elsewhere' }), undefined);
  assert.deepEqual(transferRole(learned, current), ['a', 'b']);
});
