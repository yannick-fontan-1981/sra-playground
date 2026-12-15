import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessHandover, extendHandover, type PhaseReading } from '../src/sic/inner-voice-handover.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';

const row = (id: string, ...during: (boolean | null)[]): PhaseReading => ({
  id,
  initial: true,
  during,
  final: true,
});
const packet = {
  before: 'start',
  after: 'next',
  contact: 'control',
  occupant: 'initial',
  substitute: 'new',
  replaced: true,
  outputs: [row('left', true, true), row('right', true, true)],
};
const observed = (name: string, entered = false) => ({ ...row(name, true), entered });

test('Endpoints, coverage and substitution are independent checks', () => {
  for (const [reading, expected] of [
    [row('g', true, true), 'confirmed'],
    [row('g', true, null), 'unknown'],
    [row('g'), 'unknown'],
    [row('g', null, false, true), 'contradicted'],
  ] as const) {
    const proof = assessHandover({ ...packet, outputs: [reading] })!;
    assert.equal(proof.preserved, 'confirmed');
    assert.equal(proof.continuity, expected);
    assert.equal(proof.replaced, 'confirmed');
    retainNativeJson(proof);
  }
  for (const changed of [
    { after: packet.before },
    { contact: '' },
    { occupant: 'new' },
    { outputs: [] },
    { outputs: [row('same'), row('same')] },
  ])
    assert.equal(assessHandover({ ...packet, ...changed }), undefined);
  const lost = assessHandover({ ...packet, replaced: false })!;
  assert.deepEqual(
    [lost.replaced, lost.preserved, lost.continuity],
    ['contradicted', 'suspended', 'suspended'],
  );
});
test('Missing samples are not manufactured by later confirmations, first use is per effect', () => {
  const proof = assessHandover(packet)!;
  assert.equal(extendHandover(proof, 'next', 't3', true, true, [observed('left')]), false);
  const [left, right] = proof.labels;
  assert.equal(left!.status, 'confirmed');
  assert.equal(right!.status, 'unknown');
  assert.equal(right!.firstGap, 't3');
  const expected = structuredClone(proof);
  extendHandover(proof, 'next', 't3', true, true, [observed('right')]);
  assert.deepEqual(proof, expected);
  extendHandover(proof, 't3', 't4', true, true, [
    { ...observed('left', true), final: null },
    observed('right'),
  ]);
  assert.equal(left!.use?.operation, 'enter');
  assert.equal(left!.use?.prior, 'confirmed');
  assert.equal(right!.status, 'unknown');
  const captured = structuredClone(left);
  extendHandover(proof, 't4', 't5', true, false, [{ ...observed('right'), final: false }]);
  assert.deepEqual(left, captured);
  assert.equal(right!.use?.operation, 'release');
  assert.equal(right!.use?.prior, 'unknown');
  assert.equal(right!.interruption, undefined);
  retainNativeJson(proof);
});
test('A later break overrides uncertainty locally even between identical endpoint readings', () => {
  const proof = assessHandover(packet)!;
  extendHandover(proof, 'elsewhere', 'next2', true, true, [observed('left'), observed('right')]);
  assert.ok(proof.labels.every((t) => t.status === 'unknown'));
  assert.ok(
    extendHandover(proof, 'next2', 'next3', true, true, [
      { ...observed('left'), during: [false, true] },
      observed('right'),
    ]),
  );
  assert.equal(proof.labels[0]!.interruption, 'next3');
  assert.equal(proof.labels[1]!.status, 'unknown');
  assert.equal(proof.continuity, 'confirmed');
});
