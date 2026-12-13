import assert from 'node:assert/strict';
import test from 'node:test';
import { compareProbeClasses, discriminatingTests, reviewResponse } from '../../../../src/sic/coherence-probe.ts';
import { observedCommandFrontier, rememberCommandReturn } from '../../../../src/sic/observed-command-frontier.ts';
import { supposer } from '../rs04/supposer.mjs';

const target = (x, y, w, h, color, area = w * h) => ({
  box: [x, y, x + w - 1, y + h - 1],
  shape: { color, area },
  marker: false,
  repeated: false,
});
const key = (x, y) => 'ACTION6:' + x + ',' + y;
function probe({
  ink = 7,
  width = 3,
  height = 1,
  x = 8,
  y = 9,
  area = width * height,
  other = ink,
  duplicate = false,
  late = false,
  conflict = false,
  unreadable = false,
  defer = false,
  tried = false,
  prior = 'prior',
  shift = 0,
} = {}) {
  const action = key(x, y),
    first = key(x + 14, y + 1),
    second = key(x + 2, y + 18),
    third = key(x + 21, y + 20);
  const targets = new Map([
    [first, target(x + 14, y + 1, 6, 6, ink)],
    [second, target(x + 2, y + 18, height, width, other, area)],
  ]);
  if (duplicate) targets.set(third, target(x + 21, y + 20, height, width, other, area));
  const graph = {};
  rememberCommandReturn(graph, 'a', 'b', action, unreadable ? '' : 'response');
  if (conflict) rememberCommandReturn(graph, 'a', 'c', action, 'refutation');
  if (tried) rememberCommandReturn(graph, 'z', 'z', second, 'prior-try');
  const change = {
    action,
    destination: late ? 'a' : 'b',
    evidence: 'response',
    response: { before: 'a', ref: prior, control: { ink, width: width + shift, height } },
  };
  const keys = [...targets.keys()];
  let choice;
  const result = observedCommandFrontier(
    graph,
    'b',
    keys,
    1,
    () => keys,
    defer ? second : undefined,
    (c) => (choice = c),
    (tied) => compareProbeClasses(tied, targets, graph, 'b', change),
  );
  return { result, choice, first, second, third };
}

test('Le départage exige deux modèles et deux effets pour un même essai disponible', () => {
  const a = { model: 'A', action: 'T', outcome: 'changed' },
    b = { model: 'B', action: 'T', outcome: 'stable' };
  assert.equal(discriminatingTests(['T'], [a, b]).length, 1);
  for (const candidate of [
    { ...b, model: 'A' },
    { ...b, outcome: 'changed' },
    { ...b, action: 'U' },
  ]) {
    assert.deepEqual(discriminatingTests(['T'], [a, candidate]), []);
  }
  assert.deepEqual(discriminatingTests(['U'], [a, b]), []);
});
test('Transfert natif, nouvelle forme, autre orientation, teinte et commande adressée', () => {
  for (const data of [
    {},
    { ink: 0, width: 2, height: 6, x: 24, y: 7 },
    { ink: 5, width: 7, height: 4, x: 9, y: 22 },
  ]) {
    const { result, choice, first, second } = probe(data);
    assert.equal(result.action, second);
    assert.equal(result.depth, 0);
    assert.equal(choice.alternative, first);
    assert.equal(choice.discrimination.evidence, 'response');
    assert.equal(choice.discrimination.verdicts.changed, 'confirmed');
  }
});
test('Ambiguïté entre homologues, un seul essai et les autres restent disponibles', () => {
  const { choice, result, second, third } = probe({ duplicate: true });
  assert.equal(result.action, second);
  assert.ok(choice.nearestAlternatives.some((item) => item.action === third));
  assert.equal(choice.otherInputs, 2);
});
test('Retrait local en cas de conflit, prémisse absente, priorité différente ou forme non comparable', () => {
  for (const data of [
    { conflict: true },
    { unreadable: true },
    { late: true },
    { prior: '' },
    { other: 12 },
    { area: 2 },
    { defer: true },
    { tried: true },
    { shift: 1 },
  ]) {
    const { result, choice, first } = probe(data);
    assert.equal(result.action, first);
    assert.equal(choice.discrimination, undefined);
  }
  assert.equal(reviewResponse(null, 'a', 'r').verdicts.changed, 'suspended');
  assert.equal(reviewResponse('a', 'a', 'r').verdicts.changed, 'contradicted');
  assert.equal(reviewResponse('b', 'a', 'r').verdicts.changed, 'confirmed');
});
test('Le C13 natif et le couple de formes instancient les règles du catalogue', () => {
  const t = probe().choice.discrimination;
  const facts = [
    ['disponible', t.action],
    ...t.predictions.map((p) => ['prévoit', p.model, p.action, p.outcome]),
    ['forme', t.actionTested, 'horizontal'],
    ['forme', t.action, 'vertical'],
    ['interface', t.actionTested, 'clic'],
    ['interface', t.action, 'clic'],
  ];
  const claims = supposer(
    facts.map((fait, i) => ({ fait, instant: 1, ref: 'p' + i, contexte: 'lecture' })),
    { instant: 1, contexte: 'lecture' },
  );
  assert.ok(claims.some((h) => h.id === t.rule && h.roles.T === t.action));
  assert.ok(claims.some((h) => h.id === t.analogy && h.roles.A === t.actionTested && h.roles.B === t.action));
});
