import test from 'node:test';
import assert from 'node:assert/strict';
import { createActiveWorld, generateActiveCases } from '../scripts/sic-active-lab.mjs';
import { buildActiveCompositionProblem, buildActiveCompositionScene, verifyActiveComposition } from '../scripts/sic-active-composition.mjs';

function setup(family = 'F1', predicate = () => true) {
  const spec = generateActiveCases({ perFamily: 10 }).cases.find(spec => spec.family === family && predicate(spec));
  const world = createActiveWorld(spec);
  const initial = world.step({ kind: 'inspect' }).after;
  const learned = { modelsByCommand: Object.fromEntries(Object.entries(spec.privateSpec.laws).map(([command, law]) => [command, [law]])),
    evidenceByCommand: Object.fromEntries(spec.publicSpec.commands.map(command => [command, ['public-acquisition:' + command]])) };
  const availableRefs = Object.values(learned.evidenceByCommand).flat();
  return { spec, world, args: { publicSpec: spec.publicSpec, initial, learned, availableRefs,
    execute: action => world.step(action) } };
}

test('P09 consumes a witnessed effect in a different physically replayed relay mechanism', () => {
  const { args } = setup();
  const result = verifyActiveComposition(args);
  assert.equal(result.pass, true);
  assert.ok(result.usedEffect);
  assert.ok(result.usedEvidenceIds.length);
  assert.deepEqual(result.executed.slice(-4).map(receipt => receipt.action.kind),
    ['arm-relay', 'charge-relay', 'load-cargo', 'deliver-cargo']);
  assert.equal(result.executed.at(-1).officialVerdict, 'accepted');
  assert.equal(result.gestures, result.plan.length);
  assert.equal(result.executed.filter(receipt => receipt.physicalAction.kind === 'inspect').length, 4);
  assert.deepEqual(result.native, { tested: 0, wins: 0 });
});

test('removing acquisition references removes the offer before any private execution', () => {
  const { args } = setup();
  let calls = 0;
  const result = verifyActiveComposition({ ...args, availableRefs: [], execute() { calls++; throw new Error('unexpected'); } });
  assert.equal(result.planned, false);
  assert.equal(result.pass, false);
  assert.equal(calls, 0);
});

test('a false high-priority acquisition is chosen without oracle filtering and fails physical replay', () => {
  const { args, spec } = setup('F1', spec => spec.publicSpec.size >= 5);
  const mover = spec.publicSpec.commands.find(command => spec.privateSpec.laws[command].kind === 'move');
  args.learned.modelsByCommand[mover][0] = { kind: 'move', receiver: 'selected', delta: -spec.privateSpec.laws[mover].delta };
  const result = verifyActiveComposition(args);
  assert.equal(result.planned, true);
  assert.equal(result.pass, false);
  assert.ok(result.executed.some(receipt => receipt.action.command === mover));
  assert.match(result.firstMismatch.reason, /contradicts/);
});

test('P09 preserves every jointly moved factor instead of treating a second movement as noise', () => {
  const { args } = setup('F4');
  const result = verifyActiveComposition(args);
  assert.equal(result.pass, true);
  const command = result.executed.find(receipt => receipt.action.kind === 'command');
  assert.notEqual(command.before.factors.p0, command.after.factors.p0);
  assert.notEqual(command.before.factors.p1, command.after.factors.p1);
});

test('support preparation and reserve recharge are charged public gestures', () => {
  for (const kind of ['supported', 'resource']) {
    const { args } = setup('F6', spec => Object.values(spec.privateSpec.laws).some(law => law.kind === kind));
    const result = verifyActiveComposition(args);
    assert.equal(result.pass, true);
    if (kind === 'supported') assert.ok(result.executed.some(receipt => receipt.action.kind === 'support'));
    assert.equal(result.gestures, result.executed.reduce((total, receipt) => total + receipt.cost, 0));
    assert.ok(result.gestures <= 24);
  }
});

test('disagreeing receiver hypotheses cannot silently become an acquired reusable effect', () => {
  const { args, spec } = setup('F1');
  for (const command of spec.publicSpec.commands) {
    const law = spec.privateSpec.laws[command];
    if (law.kind === 'move') args.learned.modelsByCommand[command] = [law, { ...law, receiver: 1 }];
  }
  // They may agree after selecting receiver1, but neither offer can then move receiver0 to the fixed support.
  const result = verifyActiveComposition(args);
  assert.equal(result.planned, false);
});

test('missing observations require a paid inspection and private execution is not a planner input', () => {
  const { args, spec } = setup('F5');
  let calls = 0;
  const result = verifyActiveComposition({ ...args, initial: spec.publicSpec.initial,
    execute() { calls++; throw new Error('unreachable'); } });
  assert.equal(result.planned, false);
  assert.equal(calls, 0);
  assert.match(result.firstMismatch.reason, /incomplete-public/);
  assert.ok(buildActiveCompositionProblem(args));
  const scene = buildActiveCompositionScene(args.publicSpec, args.initial);
  assert.equal(scene.support.subject, 0);
  assert.notEqual(scene.support.site, args.initial.factors.p0);
});

test('loss of physical support during relay delivery refutes the composition', () => {
  const { args } = setup();
  const execute = args.execute;
  const result = verifyActiveComposition({ ...args, execute(action) {
    const receipt = execute(action);
    if (action.kind === 'inspect') receipt.after.factors.p0 = (receipt.after.factors.p0 + 1) % args.publicSpec.size;
    return receipt;
  } });
  assert.equal(result.planned, true);
  assert.equal(result.pass, false);
  assert.match(result.firstMismatch.reason, /support absent/);
});
