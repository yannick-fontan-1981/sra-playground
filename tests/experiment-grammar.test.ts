import assert from 'node:assert/strict';
import test from 'node:test';
import { checkExperimentReturn, experimentInstruction, experimentTransitionId, experimentTransitions, isExperimentTest,
  planExperiment, prepareExperiment, readExperimentReturn, recoverExperimentRoute, resolveExperiment } from '../src/sic/experiment-grammar.ts';
import { experimentReturnSentence } from '../src/sic/experiment-language-en.ts';
import { explainClaims } from '../src/sic/experiment-justification.ts';
import type { RelayModel, RelayState } from '../src/sic/observed-relay-plan.ts';
import { resolutionExperiments, type ResolutionStep } from '../src/sic/resolution-summary.ts';
import { loadControlHoldingPolicy, readControlHoldingClaim } from '../src/logos-engine/v6-control-language.ts';
import { controlHoldingSentence } from '../src/sic/control-language-en.ts';

const search = { maxNodes: 80, singleStep: true, yieldControl: async () => {} };
const square = (x: number, y: number) => y * 64 + x;

test('an observed handoff licenses a composed sentence with an exact evidence reference', async () => {
  const project = await loadControlHoldingPolicy();
  const mark = square(5, 4), passage = square(9, 8);
  const witness = { sameLevel: true, matched: true, reflectorHoldsControl: true,
    controlledPiecesOffControl: true, passageOpenBefore: true, passageOpenAfter: true,
    holderCell: mark, controlCell: mark, passageCell: passage, departingInk: 1, accentInk: 2, returnRef: 'observed-handoff' };
  const claim = project(witness);
  assert.ok(claim);
  assert.equal(claim.predicate, 'sic.control.maintains_activation');
  assert.equal(claim.evidenceRef, witness.returnRef);
  assert.deepEqual(controlHoldingSentence(claim, ['#000000', '#00c000']), {
    sentence: 'The reflector kept the passage open while the green actor left the marked square.',
    subject: 'the reflector', verb: 'kept', object: 'the passage', result: 'open',
    circumstance: 'while the green actor left the marked square',
  });
  const pull = { source: square(6, 4), actorDestination: square(4, 4), capabilityRef: 'observed-pull' };
  const coupled = project({ ...witness, pull });
  assert.ok(coupled);
  assert.equal(controlHoldingSentence(coupled, ['#000000', '#00c000', '#f5a9c8']).sentence,
    'The reflector kept the pink passage open when the green actor pulled it onto the pink marked square.');
  assert.equal(project({ ...witness, pull: { ...pull, actorDestination: square(4, 3) } }), undefined);
  for (const missing of ['sameLevel', 'matched', 'reflectorHoldsControl', 'controlledPiecesOffControl',
    'passageOpenBefore', 'passageOpenAfter'] as const) {
    assert.equal(project({ ...witness, [missing]: false }), undefined, missing);
  }
  assert.equal(project({ ...witness, holderCell: passage }), undefined);
  assert.equal(readControlHoldingClaim(claim, 'other-return'), undefined);
});

test('the planned instruction controls both progression and the explanation of the checked return', () => {
  const before: RelayState = { actors: [square(5, 4)], reflectors: [square(6, 4)], loads: [], supports: [] };
  const prepared = { ...before, actors: [square(4, 4)], reflectors: [square(5, 4)] };
  const after = { ...prepared, actors: [square(5, 6)] };
  const setup = { actor: 0, action: 'ACTION3', before, after: prepared, projected: [] };
  const transfer = { actor: 0, action: 'ACTION5', before: prepared, after, projected: [after.actors[0]!] };
  const trial = prepareExperiment('trial', { kind: 'occupy_destinations', destinations: after.actors }, [], [setup, transfer]);
  const observation = { official: false, failed: false, measured: true, matches: true };
  const instruction = experimentInstruction(trial, setup);
  assert.equal(instruction.next, transfer);
  const continued = checkExperimentReturn(trial, instruction, 'returned-preparation', observation);
  assert.equal(continued.stop, false);
  assert.equal(experimentReturnSentence(continued), 'SIC continued the trial because the reflector moved to the planned square.');
  const revised = checkExperimentReturn(trial, instruction, 'without-preview', { ...observation, premiseChanged: true });
  assert.equal(revised.stop, true);
  assert.equal(revised.verdict, 'undecided');
  assert.match(experimentReturnSentence(revised), /lost its matching landing preview/);
  assert.equal(readExperimentReturn(revised, 'returned-preparation'), undefined);
  assert.deepEqual(readExperimentReturn(revised, 'without-preview'), revised);
  const finished = checkExperimentReturn(trial, experimentInstruction(trial, transfer), 'finished', { ...observation, official: true });
  assert.equal(finished.stop, true);
  assert.match(experimentReturnSentence(finished), /game recorded level completion/);
});

test('the same experiment selects transfers in different orientations and excludes an exact refuted forecast', async () => {
  for (const [pivot, from, to, trigger] of [
    [square(8, 8), 64, 1, 'ACTION5'],
    [square(17, 13), -1, -64, 'ACTION7'],
  ] as const) {
    const pose: RelayState = { actors: [pivot - from - to], reflectors: [pivot], loads: [], supports: [],
      subjects: [pivot + 3 * from, pivot + 4 * to] };
    const floor = new Set([pivot, ...pose.actors, ...pose.subjects!,
      ...[1, 2, 3, 4].flatMap(i => [pivot + i * from, pivot + i * to])]);
    const model: RelayModel = { floor, water: new Set(), gates: [], plate: null, goals: [],
      arms: [[from, to]], controls: [[]], capacity: [0], trigger, nearestReflection: true, cancelAdjacentSubjects: true };
    const goal = { kind: 'separate_from_loss_risk', before: 2, expected: 0 } as const;
    const [transfer] = await planExperiment(goal, model, pose, search);
    assert.equal(transfer?.action, trigger);
    assert.deepEqual(transfer.after.subjects, []);
    assert.deepEqual(transfer.projected, [pivot + 3 * to]);
    const experiment = prepareExperiment('trial', goal, ['earlier-return'], [transfer]);
    assert.ok(isExperimentTest(experiment, structuredClone(transfer)));
    const refuted = new Set([experimentTransitionId(transfer)]);
    assert.deepEqual(await planExperiment(goal, { ...model, refutedTransitions: refuted }, pose, search), []);
  }
});

test('preparation continues after a witnessed move and ends when the holding condition is checked', async () => {
  const row = square(6, 19), control = row + 4;
  const model: RelayModel = { floor: new Set([row, row + 1, row + 2, row + 3, control]), water: new Set(),
    gates: [], plate: control, goals: [], arms: [], controls: [[{ action: 'ACTION2', axis: 1 }]], capacity: [1], trigger: '' };
  const pose: RelayState = { actors: [row], loads: [row + 3], reflectors: [], supports: [] };
  const goal = { kind: 'gain_access', expected: control } as const;
  const route = await planExperiment(goal, model, pose, search);
  assert.equal(route.length, 3);
  const experiment = prepareExperiment('hold', goal, ['movement-return'], route);
  assert.deepEqual(experimentTransitions(experiment.clause), route);
  assert.equal(route.at(-1)?.after.loads[0], control);
  assert.deepEqual(route.map(step => isExperimentTest(experiment, step)), [false, false, true]);
  const checked = { official: false, failed: false, measured: true, matches: true, test: false };
  assert.equal(resolveExperiment(checked).stop, false);
  assert.deepEqual(resolveExperiment({ ...checked, test: true }), { verdict: 'supported', stop: true, reason: 'measured_target_effect' });
  assert.equal(resolveExperiment({ ...checked, measured: false }).verdict, 'undecided');
  assert.equal(resolveExperiment({ ...checked, matches: false }).verdict, 'refuted');
  assert.equal(resolveExperiment({ ...checked, premiseChanged: true }).reason, 'changed_premise');
});

test('the summary keeps the proposed test and its measured closure together across prefixes', () => {
  const step = (action: number, phase: 'preparation' | 'test', verdict?: 'supported'): ResolutionStep => ({
    action, latest: action, count: 1, command: 1, title: 'Observe the passage', result: 'Measured return',
    experiment: { id: 'hold', phase }, check: { reason: null, matched: true, experimentVerdict: verdict },
  });
  const [trial] = resolutionExperiments([step(1, 'preparation'), step(2, 'preparation'), step(3, 'test', 'supported')]);
  assert.equal(trial?.prepared, 2);
  assert.equal(trial?.first.action, 1);
  assert.equal(trial?.last.action, 3);
  assert.equal(trial?.verdict, 'supported');
});

test('an exhausted reflector layout allows a restart only with a route from the observed entrance', async () => {
  const pivot = square(8, 8), resting = pivot + 64, goal = pivot + 1, trapped = goal + 1;
  const model: RelayModel = { floor: new Set([pivot, resting, goal, trapped]), water: new Set(), gates: [],
    plate: null, goals: [goal], arms: [[64, 1]], controls: [[]], capacity: [0], trigger: 'ACTION7', nearestReflection: true };
  const entry: RelayState = { actors: [resting], reflectors: [pivot], loads: [], supports: [] };
  const current = { ...entry, reflectors: [trapped] };
  assert.equal(await recoverExperimentRoute(model, current, entry, 0, { ...search, maxNodes: 0 }), undefined);
  assert.equal(await recoverExperimentRoute(model, entry, current, 0, search), undefined);
  const recovery = await recoverExperimentRoute(model, current, entry, 0, search);
  assert.equal(recovery?.length, 1);
  assert.equal(recovery[0]?.action, 'ACTION7');
  assert.deepEqual(recovery[0]?.after.actors, [goal]);
  assert.equal(await recoverExperimentRoute(model, current, current, 0, search), undefined);
});

test('a conditional, a causal link, and a conjunction compose from separately named relations', () => {
  assert.equal(explainClaims({
    kind: 'if',
    premise: { kind: 'and', clauses: [
      { kind: 'relation', subject: 'the object', verb: 'holds', complement: 'the mark' },
      { kind: 'relation', subject: 'the passage', verb: 'stays', complement: 'open' },
    ] },
    conclusion: { kind: 'because',
      conclusion: { kind: 'relation', subject: 'SIC', verb: 'can test', complement: 'the crossing' },
      premise: { kind: 'relation', subject: 'both pieces', verb: 'are', complement: 'free to move' },
    },
  }), 'If the object holds the mark and the passage stays open, SIC can test the crossing because both pieces are free to move.');
});
