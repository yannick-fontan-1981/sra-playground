import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVE_FAMILIES, activeMechanicalSignature, createActiveWorld, generateActiveCases,
  publicSpec, enumerateCommandHypotheses, predictActive, goalHypotheses, evaluateGoal, transferActiveCase } from '../scripts/sic-active-lab.mjs';

test('the pilot reproduces80 distinct mechanical cases and eight equal quotas', () => {
  const a = generateActiveCases(), b = generateActiveCases();
  assert.deepEqual(a, b);
  assert.equal(a.cases.length, 80);
  assert.equal(new Set(a.cases.map(spec => spec.signature)).size, 80);
  for (const family of ACTIVE_FAMILIES) assert.equal(a.cases.filter(spec => spec.family === family.id).length, 10);
});

test('public projection has no private law, family, seed, goal or solution', () => {
  for (const spec of generateActiveCases({ perFamily: 1 }).cases) {
    const config = publicSpec(spec);
    for (const key of ['family', 'seed', 'privateSpec', 'laws', 'goal', 'solution']) assert.equal(key in config, false);
    const second = publicSpec(spec);
    config.commands.pop();
    assert.equal(second.commands.length, 2);
    assert.ok(enumerateCommandHypotheses(second).length > 20);
    assert.equal(goalHypotheses(second).length, 12);
  }
});

test('joint and remote changes are preserved; returns do not mutate earlier observations', () => {
  const spec = generateActiveCases({ perFamily: 1 }).cases.find(spec => spec.family === 'F4');
  const world = createActiveWorld(spec);
  const start = world.observation(), command = spec.publicSpec.commands.find(command => spec.privateSpec.laws[command].kind === 'joint');
  const receipt = world.step({ kind: 'command', command });
  assert.notEqual(receipt.after.factors.p0, receipt.before.factors.p0);
  assert.notEqual(receipt.after.factors.p1, receipt.before.factors.p1);
  const unchanged = structuredClone(receipt);
  world.step({ kind: 'command', command });
  assert.deepEqual(receipt, unchanged);
  assert.deepEqual(start, receipt.before);
  receipt.after.factors.p0 = -100;
  assert.notEqual(world.observation().factors.p0, -100);
});

test('masked factors stay absent until a paid inspection and cannot decide a goal', () => {
  const spec = generateActiveCases({ perFamily: 1 }).cases.find(spec => spec.family === 'F5');
  const world = createActiveWorld(spec);
  assert.equal(world.observation().factors.remote, undefined);
  assert.equal(evaluateGoal({ kind: 'occupied', remote: 1 }, { p0: spec.publicSpec.destinations[0].site,
    p1: spec.publicSpec.destinations[1].site }, spec.publicSpec), undefined);
  const inspected = world.step({ kind: 'inspect' });
  assert.equal(inspected.cost, 1);
  assert.ok(Number.isInteger(inspected.after.factors.remote));
  const subsequent = world.step({ kind: 'select', subject: 1 });
  assert.equal(subsequent.after.factors.remote, undefined);
});

test('material placement and official goal are distinct; CHECK is counted and nonterminal', () => {
  for (const spec of generateActiveCases({ perFamily: 2 }).cases.filter(spec => ['F7', 'F8'].includes(spec.family))) {
    const world = createActiveWorld(spec);
    assert.equal(world.observation().materialPlacement, true);
    const rejected = world.step({ kind: 'check' });
    assert.equal(rejected.after.materialPlacement, true);
    assert.equal(rejected.after.officialVerdict, 'rejected');
    assert.equal(rejected.cost, 1);
    assert.equal(world.step({ kind: 'support' }).after.officialVerdict, null);
  }
});

test('same initial return does not identify selected versus fixed receiver', () => {
  const spec = generateActiveCases({ perFamily: 1 }).cases.find(spec => spec.family === 'F8');
  const [first, second] = spec.publicSpec.commands.map(command => spec.privateSpec.laws[command]);
  const input = { kind: 'command', command: spec.publicSpec.commands[0] };
  const initial = spec.privateSpec.initial;
  assert.deepEqual(predictActive(spec.publicSpec, initial, input, first), predictActive(spec.publicSpec, initial, input, second));
  assert.notDeepEqual(predictActive(spec.publicSpec, { ...initial, selected: 1 }, input, first),
    predictActive(spec.publicSpec, { ...initial, selected: 1 }, input, second));
});

test('appearance, color, translation and reflection twins do not inflate mechanical quotas', () => {
  for (const spec of generateActiveCases({ perFamily: 2 }).cases) for (const variant of [1, 2]) {
    const twin = transferActiveCase(spec, variant);
    assert.notDeepEqual(twin.publicSpec, spec.publicSpec);
    assert.equal(activeMechanicalSignature(twin), activeMechanicalSignature(spec));
    assert.equal(twin.transfer.countedAsMechanic, false);
  }
});

test('public preparation does not erase state or actions; budget is enforced', () => {
  const spec = generateActiveCases({ perFamily: 1 }).cases[0];
  spec.publicSpec.budget = 3;
  const world = createActiveWorld(spec, { prefix: 'trial' });
  const selected = world.step({ kind: 'select', subject: 1 });
  assert.equal(selected.after.ref, 'trial:o1');
  const supported = world.step({ kind: 'support' });
  assert.equal(supported.after.factors.selected, 1);
  assert.equal(supported.after.factors.support, 1 - spec.privateSpec.initial.support);
  assert.equal(world.step({ kind: 'recharge' }).after.factors.reserve, 3);
  assert.throws(() => world.step({ kind: 'check' }), /budget exhausted/);
});

test('command binding is independent of display order and every actual law belongs to the common grammar', () => {
  const cases = generateActiveCases().cases;
  const positionKinds = new Set(cases.filter(spec => spec.family === 'F1').map(spec => spec.privateSpec.laws[spec.publicSpec.commands[0]].kind));
  assert.deepEqual(positionKinds, new Set(['move', 'remote']));
  for (const spec of cases) {
    const grammar = enumerateCommandHypotheses(spec.publicSpec);
    for (const law of Object.values(spec.privateSpec.laws)) {
      const expected = predictActive(spec.publicSpec, spec.privateSpec.initial, { kind: 'command' }, law);
      assert.ok(grammar.some(model => JSON.stringify(predictActive(spec.publicSpec, spec.privateSpec.initial,
        { kind: 'command' }, model)) === JSON.stringify(expected)));
    }
  }
});

test('invalid seeds and invalid actions fail before advancing the world', () => {
  for (const seed of [-1, 2 ** 32, NaN, 1.25]) assert.throws(() => generateActiveCases({ seed }), /uint32/);
  const spec = generateActiveCases({ perFamily: 1 }).cases[0], world = createActiveWorld(spec);
  const initial = world.observation();
  assert.throws(() => world.step({ kind: 'command', command: 'SECRET' }), /Unavailable/);
  assert.throws(() => world.step({ kind: 'select', subject: 2 }), /Unknown selected/);
  assert.deepEqual(world.observation(), initial);
});

test('renaming commands and permuting object identities do not create another mechanical case', () => {
  for (const original of generateActiveCases({ perFamily: 2 }).cases) {
    const renamed = structuredClone(original), names = [...renamed.publicSpec.commands];
    renamed.publicSpec.commands = ['opaque-z', 'opaque-a'];
    renamed.privateSpec.laws = { 'opaque-z': renamed.privateSpec.laws[names[1]], 'opaque-a': renamed.privateSpec.laws[names[0]] };
    assert.equal(activeMechanicalSignature(renamed), original.signature);
    const permuted = structuredClone(original), state = permuted.privateSpec.initial;
    [state.p0, state.p1] = [state.p1, state.p0];
    state.selected = 1 - state.selected;
    permuted.publicSpec.objects.reverse();
    permuted.publicSpec.visibility.hiddenFactors = permuted.publicSpec.visibility.hiddenFactors.map(key =>
      key === 'p0' ? 'p1' : key === 'p1' ? 'p0' : key);
    for (const model of Object.values(permuted.privateSpec.laws)) {
      if (model.receiver !== undefined && model.receiver !== 'selected') model.receiver = 1 - model.receiver;
      if (model.kind === 'joint' && model.opposed) model.delta *= -1;
    }
    if (permuted.privateSpec.goal.kind === 'matching') permuted.privateSpec.goal.kind = 'crossed';
    else if (permuted.privateSpec.goal.kind === 'crossed') permuted.privateSpec.goal.kind = 'matching';
    assert.equal(activeMechanicalSignature(permuted), original.signature);
  }
});
