import test from 'node:test';
import assert from 'node:assert/strict';
import { compilePremises } from '../src/sic/inner-voice-premises.ts';
import { deliberate, triggers, type RelationFacts } from '../src/sic/relation-hypotheses.ts';
import { explainProofDraft, identity } from '../src/sic/inner-voice-proofs.ts';

const ids = ['C01', 'C02', 'C08', 'C11', 'C13', 'C24', 'C25'] as const;
const names = [
  'correspondence',
  'incomplete',
  'isolated',
  'intervention',
  'linked',
  'retained',
  'contrast',
] as const;
const subsets = <T>(xs: readonly T[]) =>
  Array.from({ length: 2 ** xs.length }, (_, n) => xs.filter((_, i) => n & (1 << i)));

test('the selective proof agrees with the informed seven-premise control under every independent withdrawal', () => {
  const policy = compilePremises(triggers);
  const masks = subsets(ids);
  let comparisons = 0,
    shortcuts = 0;
  for (const present of subsets(names)) {
    const f = Object.fromEntries(names.map((x) => [x, present.includes(x)])) as RelationFacts;
    // Frozen reference, deliberately independent of the new compiler.
    const positive = [
      f.correspondence,
      f.correspondence && f.incomplete,
      f.isolated,
      f.isolated && f.intervention && f.linked,
      f.contrast,
      f.linked,
      f.linked && f.retained,
    ];
    for (const lost of masks)
      for (const witness of [true, false]) {
        const active = ids.filter((id, i) => positive[i] && !lost.includes(id));
        const expected = witness && active.length === ids.length;
        const result = policy.decide(f, witness, lost);
        assert.deepEqual(result.active, active);
        assert.deepEqual(
          result.missing,
          ids.filter((id) => !active.includes(id)),
        );
        assert.equal(result.admitted, expected);
        assert.equal(Boolean(result.proof), expected);
        if (
          witness &&
          !expected &&
          (['C02', 'C11', 'C13', 'C25'] as const).every((id) => active.includes(id))
        )
          shortcuts++;
        comparisons++;
      }
  }
  assert.equal(comparisons, 32768);
  assert.equal(shortcuts, 7);
});

test('a separate vocabulary keeps alternatives, duplicate conditions, explicit vetoes and context boundaries', () => {
  const definitions = {
    known: ['id'],
    copy: ['id'],
    left: ['id', 'x'],
    right: ['y', 'id'],
    both: ['z'],
  } as const;
  const p = compilePremises(definitions);
  const all = { id: true, x: true, y: true, z: true };
  const proof = p.decide(all, true).proof!;
  assert.deepEqual(
    proof.basis.map((c) => c.id),
    ['left', 'right', 'both'],
  );
  assert.deepEqual(proof.derived, [
    { id: 'known', from: ['left', 'right'] },
    { id: 'copy', from: ['left', 'right'] },
  ]);
  assert.equal(p.decide(all, true, ['known']).admitted, false);
  for (const key of Object.keys(all)) assert.equal(p.decide({ ...all, [key]: false }, true).admitted, false);
  assert.equal(p.decide(Object.create(all), true).admitted, false);
  proof.derived[0]!.from.pop();
  assert.equal(p.decide(all, true).proof!.derived[0]!.from.length, 2);
  assert.throws(() => compilePremises({ unconditional: [] }));
  assert.throws(() => compilePremises({}));
  const aliases = compilePremises({ a: ['x'], b: ['x'] });
  assert.equal(aliases.decide({ x: true }, true, ['b']).admitted, false);
  assert.deepEqual(aliases.decide({ x: true }, true).proof?.derived, [{ id: 'b', from: ['a'] }]);
});

test('a transition shared by several derivations counts once, its withdrawal preserves scene evidence', () => {
  const event = { before: 'old', after: 'now', command: 'turn' };
  const reading = {
    event,
    source: { ...event, from: [3, 1], to: [3, 8], axis: 1 },
    reference: 'now',
    values: [3, 8],
    correspondence: true,
    incomplete: true,
  };
  const edits = [{ axis: 0, protect: 1, action: 'next', expected: [7, 8], cost: 1 }];
  for (const id of ids) {
    const masked = deliberate({ ...reading, withdrawn: [id] }, edits);
    assert.equal(masked.selected, undefined);
    assert.deepEqual(masked.missing, [id]);
    assert.equal(masked.active.length, 6);
  }
  const r = deliberate(reading, edits);
  assert.deepEqual(
    r.dependence?.premises?.basis.map((c) => c.id),
    ['C02', 'C11', 'C13', 'C25'],
  );
  assert.deepEqual(r.dependence?.premises?.derived, [
    { id: 'C01', from: ['C02'] },
    { id: 'C08', from: ['C11'] },
    { id: 'C24', from: ['C11', 'C25'] },
  ]);
  const { graph, readers } = explainProofDraft({
    at: 'now',
    order: 2,
    level: 1,
    index: 0,
    revision: 2,
    family: 'observer',
    command: 'next',
    experiments: [],
    dependencies: [{ ...r.dependence!, reader: 'probe', from: 1, producer: 'origin' }],
  });
  const key = readers[0]!;
  const root = identity(event);
  const node = (id: string) => JSON.stringify([key, root, id]);
  assert.equal(graph.provenance(key).experiments, 1);
  assert.equal(graph.rules().filter((e) => e.claim === node('C24')).length, 2);
  assert.equal(graph.provenance(node('C24')).experiments, 1);
  const cut = graph.withdraw(root)!;
  assert.equal(cut.explain(key).status, 'unknown');
  for (const id of ids)
    assert.equal(cut.explain(node(id)).status, ['C01', 'C02'].includes(id) ? 'supported' : 'unknown');
  for (const wrong of [
    undefined,
    { ...event, before: 'alien' },
    { ...event, after: 'alien' },
    { ...event, command: 'alien' },
  ]) {
    const lost = deliberate({ ...reading, event: wrong }, edits);
    assert.equal(lost.selected, undefined);
    assert.equal(lost.proof, undefined);
    assert.ok(lost.missing.includes('C24'));
  }
  assert.deepEqual(deliberate({ ...reading, source: undefined, event: undefined }, edits).active, [
    'C01',
    'C02',
  ]);
});
