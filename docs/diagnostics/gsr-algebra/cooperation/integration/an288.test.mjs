import { consequences } from '../../../../../src/gsa/world-contrast.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { scenes } from '../../../../../src/gsa/world-families.mjs';
import {
  WorldEvidence,
  expect,
  observe,
  questionFor,
  investigations,
  implication,
  principle,
} from '../../../../../src/gsa/world-contrast.mjs';
import { comparePlans } from '../../../../../src/gsa/world-branches.mjs';
import patterns from '../../../../../src/sic/coherence-patterns.json' with { type: 'json' };

const entity = (id) => ({ id, type: 'component' });
const trial = (id, a, b, reference, x, baseline, unit = 'bit') => ({
  a: entity(a),
  b: entity(b),
  reference,
  x,
  baseline,
  unit,
  referenceUnit: unit,
  isolated: true,
  tick: 3,
  delay: 2,
});
const seen = (value, unit = 'bit') => ({ value, unit, tick: 5, visible: true });
// Explicit independent measurements. Last value is the observed positive case.
const examples = [
  ['identity', 'colis', 'étiquette', 7, 13, 7, 'code', 13],
  ['assembly', 'rame', 'wagon', 11, 16, 18, 'm', 23],
  ['container', 'caisse', 'livre', 5, 2, 7, 'cm', 4],
  ['clock', 'départ', 'sonnerie', 12, 15, 20, 's', 23],
  ['actor', 'route barrée', 'autre voie', 0, 1, 0, 'bit', 1],
  ['need', 'soif apaisée', 'recherche', 0, 1, 1, 'bit', 0],
  ['passage', 'pont abaissé', 'traversée', 0, 1, 0, 'bit', 1],
  ['tool', 'interrupteur', 'ampoule', 1, 0, 1, 'bit', 0],
  ['resource', 'repas distribués', 'stock', 2, 5, 10, 'portion', 7],
  ['conversion', 'cuve amont', 'cuve aval', 16, 9, 4, 'L', 11],
  ['balance', 'charge gauche', 'charge droite', 4, 6, 9, 'kg', 7],
  ['cause', 'pluie simulée', 'écoulement', 0, 1, 0, 'bit', 1],
  ['pair', 'pièce insérée', 'motif complet', 0, 1, 0, 'bit', 1],
  ['condition', 'badge', 'accès', 0, 1, 0, 'bit', 1],
];
for (const [id, a, b, r, x, y, unit, out] of examples)
  test(id + ' : contrasting observation, missing witness, new names', () => {
    const m = trial(id, a, b, r, x, y, unit),
      q = expect(id, m),
      scene = scenes[id];
    assert(q.ready);
    assert.equal(observe(q, seen(out, unit)).model, scene.expected);
    assert.equal(observe(q, seen(y, unit)).model, scene.rival);
    assert.equal(observe(q, { ...seen(out, unit), visible: false }).answer, 'unknown');
    assert.equal(observe(q, { ...seen(out, unit), tick: 4 }).answer, 'unknown');
    assert.equal(observe(q, { ...seen(out, unit), confounded: true }).answer, 'unknown');
    assert.deepEqual(expect(id, { ...m, a: entity('α'), b: entity('β') }).predictions, q.predictions);
    assert.equal(expect(id, { ...m, x: r }).ready, false);
    assert.equal(expect(id, { ...m, ambiguous: true }).ready, false);
    assert.equal(expect(id, { ...m, referenceUnit: '?' }).reason, 'unit');
  });
test('coverage and abstention', () => {
  assert.deepEqual(new Set(examples.map((e) => e[0])), new Set(Object.keys(scenes)));
  for (const p of patterns) assert(questionFor(p).alternatives.length);
  assert.equal(questionFor({ id: 'C12' }).mode, 'observation');
  assert.equal(questionFor({ id: 'C25' }).control, null);
  const options = investigations(
    { id: 'C06' },
    { resource: trial('resource', 'usage', 'stock', 1, 3, 7, 'L') },
  );
  assert.deepEqual(
    options.map((o) => o.trial.ready),
    [false, true],
  );
  assert.equal(observe(options[1].trial, seen(3, 'L')).answer, 'outside');
  assert.deepEqual(
    implication([
      [false, false],
      [true, false],
      [true, true],
      [true, null],
    ]),
    { necessary: 'consistent', sufficient: 'refuted', missing: 1 },
  );
  assert.equal(implication([[false, true]]).necessary, 'refuted');
  assert.equal(implication([]).necessary, 'unknown');
});
test('remember scoped contradictions and retract the consequences of one source after restart', () => {
  const book = new WorldEvidence(),
    q = expect('passage', trial('passage', 'pont', 'rive', 0, 1, 0));
  const cause = expect('cause', trial('cause', 'treuil', 'levée', 0, 1, 0));
  const e = { id: 'a', source: 'sensor', question: q, observation: seen(1) };
  book.record(e);
  book.record(e);
  assert.equal(book.status(q.scope)['verrou unique'].support.length, 1);
  book.record({ ...e, id: 'b', source: 'camera', observation: seen(0) });
  book.record({ ...e, id: 'c', source: 'inference', question: cause, depends: ['a'] });
  assert.equal(book.status(q.scope)['verrou unique'].state, 'conflict');
  const resumed = new WorldEvidence(JSON.parse(JSON.stringify(book.export())));
  assert.equal(resumed.revoke('sensor', 8), 1);
  assert.deepEqual(resumed.status(cause.scope), {});
  assert.equal(resumed.status(q.scope)['verrou unique'].state, 'against');
  assert.deepEqual(new WorldEvidence(resumed.export()).status(cause.scope), {});
});
test('only known untargeted principles, always pending', () => {
  for (const source of ['llm', 'human', 'induction'])
    assert(principle({ source, relation: 'passage' }).pending);
  assert.throws(() => principle({ source: 'human', relation: '???' }));
  assert.throws(() => principle({ source: 'llm', relation: 'passage', command: 1 }));
});
test('water circuit: inspect a valve only if either reading leads to a safe supply plan', () => {
  const q = expect('tool', trial('tool', 'vanne', 'débit', 0, 1, 0));
  const actions = [
    { id: 'ouvrir', needs: { flow: 1 }, effects: { supply: 1 } },
    { id: 'dériver', needs: { flow: 0 }, effects: { supply: 1 } },
    { id: 'remplir', needs: { supply: 1 }, effects: { full: 1 } },
    { id: 'livrer', needs: { full: 1 }, effects: { done: 1 } },
  ];
  const context = {
    state: { access: 1 },
    probe: { reading: 'flow', needs: { access: 1 }, effects: {} },
    actions,
    goal: { done: 1 },
    budget: 5,
  };
  const plan = comparePlans(q, context);
  assert.equal(plan.choice, 'probe');
  assert.equal(plan.worst, 5);
  assert.deepEqual(
    plan.branches.map((b) => b.plan[0]),
    ['ouvrir', 'dériver'],
  );
  for (const cut of actions)
    assert.equal(
      comparePlans(q, { ...context, actions: actions.filter((a) => a !== cut) }).choice,
      'suspend',
    );
  assert.equal(comparePlans(q, { ...context, budget: 4 }).choice, 'suspend');
  assert.equal(comparePlans(q, { ...context, probe: null }).reason, 'unavailable');
  assert.equal(
    comparePlans(q, { ...context, actions: [...actions, { id: 'réserve', needs: {}, effects: { done: 1 } }] })
      .choice,
    'direct',
  );
  assert.throws(() => comparePlans(q, { ...context, actions: [{ ...actions[0], needs: { flow: '??' } }] }));
});

test('a cart carries a crate containing a book: predict, then cut the chain at the contradicted link', () => {
  const cart = entity('chariot'),
    crate = entity('caisse'),
    book = entity('livre');
  const change = { a: cart, reference: 10, x: 14, unit: 'cm', tick: 0 };
  const edges = [
    { relation: 'assembly', a: cart, b: crate, baseline: 13, unit: 'cm', isolated: true },
    { relation: 'container', a: crate, b: book, baseline: 15, unit: 'cm', isolated: true },
  ];
  const [root] = consequences(change, edges);
  assert.equal(root.trial.due, 1);
  assert.equal(root.branches[1].children.length, 0);
  const [content] = root.branches[0].children;
  assert.equal(content.trial.due, 2);
  assert.deepEqual(
    content.branches.map((b) => b.value),
    [19, 15],
  );
  const data = new WorldEvidence();
  const entry = {
    source: 'vision',
    id: 'cart',
    question: root.trial,
    observation: { ...seen(17, 'cm'), tick: 1 },
  };
  data.record(entry);
  data.record({
    source: 'vision',
    id: 'book',
    question: content.trial,
    observation: { ...seen(15, 'cm'), tick: 2 },
    depends: ['cart'],
  });
  assert.equal(data.status(content.trial.scope).transport.state, 'against');
  data.record({ ...entry, observation: { ...seen(13, 'cm'), tick: 1 } });
  assert.deepEqual(data.status(content.trial.scope), {});
  assert.equal(
    consequences(change, [...edges, { ...edges[1], a: book, b: cart }])[0].branches[0].children[0].branches[0]
      .children[0].reason,
    'cycle',
  );
  assert.equal(consequences(change, [...edges, { ...edges[0], a: book }])[0].reason, 'confounded');
  assert.equal(consequences(change, edges, 1)[0].branches[0].children[0].reason, 'depth');
});
