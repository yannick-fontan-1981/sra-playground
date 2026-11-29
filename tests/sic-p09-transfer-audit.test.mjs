import assert from 'node:assert/strict';
import test from 'node:test';
import { generateCases } from '../experiments/sic-p09-compositions/generator.mjs';
import { structuralSignature } from '../experiments/sic-p09-compositions/audit-transfer.mjs';

function renamed(spec) {
  const names = new Map(Object.keys(spec.initialFacts).map((name, index) => [name, `renamed-fact-${100 - index}`]));
  const ids = new Map(spec.private.rules.map((rule, index) => [rule.id, `renamed-control-${100 - index}`]));
  const vocabularies = new Map();
  function valueOf(fact, value) {
    if (typeof value !== 'string') return value;
    if (!vocabularies.has(fact)) vocabularies.set(fact, new Map());
    const vocabulary = vocabularies.get(fact);
    if (!vocabulary.has(value)) vocabulary.set(value, `renamed-value-${vocabulary.size}`);
    return vocabulary.get(value);
  }
  const conditions = terms => terms.map(({ fact, value }) => ({ fact: names.get(fact), value: valueOf(fact, value) })).reverse();
  const writes = input => Object.fromEntries(Object.entries(input).map(([fact, value]) =>
    [names.get(fact), valueOf(fact, value)]).reverse());
  const rule = item => ({ ...structuredClone(item), id: ids.get(item.id), label: `Renamed ${ids.get(item.id)}`,
    primitive: item.primitive === 'P07' ? 'P05' : 'P07',
    command: { action_ref: 'ACTION6', data: { x: item.command.data.x + 1, y: item.command.data.y + 1 } },
    requires: conditions(item.requires), maintains: conditions(item.maintains), writes: writes(item.writes),
    confirmation: conditions(item.confirmation) });
  const result = { ...structuredClone(spec), id: 'irrelevant-presentation', family: 'renamed-family', seed: 123,
    initialFacts: writes(spec.initialFacts),
    initialGoal: { id: 'renamed-initial-goal', conditions: conditions(spec.initialGoal.conditions) },
    controls: spec.controls.map(rule).reverse(),
    private: { ...structuredClone(spec.private), rules: spec.private.rules.map(rule).reverse(),
      finalGoal: conditions(spec.private.finalGoal) } };
  if (spec.private.refusal) result.private.refusal = {
    commandId: ids.get(spec.private.refusal.commandId),
    revealControls: spec.private.refusal.revealControls.map(rule).reverse(),
    goal: { id: 'renamed-revised-goal', conditions: conditions(spec.private.refusal.goal.conditions) },
  };
  return { spec: result, opaqueFact: names.get('armed') };
}

test('the structural audit is invariant to fact and value names, button positions, owner tags, and presentation order', () => {
  const c1 = generateCases({ cycle: 1, perFamily: 1 }), c2 = generateCases({ cycle: 2, perFamily: 1 });
  for (const source of [c1[0], c1[2], c2[1], c2[5]]) {
    const transformed = renamed(source);
    assert.deepEqual(structuralSignature(transformed.spec, { opaqueFact: transformed.opaqueFact }), structuralSignature(source));
  }
});

test('rewiring a fork into a sequential dependency changes the structure without changing node or edge counts', () => {
  const fork = generateCases({ cycle: 2, perFamily: 1 })[0], sequential = structuredClone(fork);
  const left = sequential.private.rules.find(rule => rule.label === 'Prepare the left carrier');
  const right = sequential.private.rules.find(rule => rule.label === 'Prepare the right carrier');
  const output = Object.keys(right.writes)[0];
  left.requires[0] = { fact: output, value: true };
  const original = structuralSignature(fork), changed = structuralSignature(sequential);
  assert.equal(changed.nodes, original.nodes);
  assert.equal(changed.edges, original.edges);
  assert.notEqual(changed.signature, original.signature);
  assert.match(original.distinctnessMeaning, /equal signatures would not prove isomorphism/);
});
