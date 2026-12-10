import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { periodicRelayDependency, periodicRelayChoiceRationale, type PeriodicRelayChoiceFacts } from '../src/sic/periodic-relay-dependency.ts';
import { periodicDetourDependency } from '../src/sic/translate-coupled-pieces.ts';
import type { PeriodicContactMove, PeriodicContactRoute } from '../src/sic/periodic-contact-route.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

type Case = { decisionRef: string; route: PeriodicContactRoute; path: PeriodicContactMove[]; palette: string[] };
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sic-relay-dependency-public.json', import.meta.url), 'utf8')) as {
  front: Case; fit: Case;
};

function rendered(example: Case, index: number) {
  const { route, path, decisionRef } = example, relayDependency = periodicRelayDependency(route, path, index);
  assert.ok(relayDependency);
  const facts: PeriodicRelayChoiceFacts = { kind: 'periodic', selecting: false, contact: false, known: true, timed: true,
    milestone: 'selection', before: path[index - 1]?.pose ?? route.pose, expected: path[index]!.pose,
    plan: path, controls: route.observedControls, targets: route.carriers!.map(carrier => carrier.goal),
    remaining: path.length - index, model: route, relayDependency };
  const choice = periodicRelayChoiceRationale(facts, [decisionRef, ...route.evidence]);
  assert.ok(choice);
  assert.doesNotThrow(() => splitNativeState({ choice }, 'relay-causal-evidence'));
  const captured = captureChoiceRationale(choice, { observationRef: decisionRef, sequence: 220, level: 7, stepIndex: index });
  assert.ok(captured);
  return { proof: relayDependency, text: resolutionSentence(choice.clause, example.palette, captured)!,
    expected: resolutionSentence(choice.expected!, example.palette, captured)! };
}

test('the nine missing approaches cite a future front contact, its reuse and its actual payload consumer', () => {
  const { front } = fixture, unchanged = JSON.stringify(front);
  for (const index of [2, 3, 4, 5, 7, 8, 9, 10, 11]) {
    const { proof, text, expected } = rendered(front, index);
    assert.equal(proof.kind, 'front_contact');
    if (proof.kind !== 'front_contact') throw Error('expected contact dependency');
    assert.equal(proof.approachCommands, 12 - index);
    assert.equal(proof.contactCommands, 20 - index);
    assert.deepEqual(proof.stance, [51, 9]);
    assert.deepEqual(proof.contact, { step: 19, command: 'ACTION3', subject: 1, stance: [51, 9], from: [45, 6], to: [30, 6] });
    assert.deepEqual(proof.reuse, { step: 33, command: 'ACTION3', subject: 0, stance: [36, 9], from: [30, 6], to: [15, 6] });
    assert.deepEqual(proof.extension, { step: 38, sourceAt: [15, 6], payload: 0, ink: 11,
      from: [9, 9], to: [9, 21], goal: [9, 36], phaseBefore: 5, phaseAfter: 0, period: 6, reach: 3 });
    assert.match(text, /contact at pixel \(52, 10\)/);
    assert.match(text, /selection returns control to the piece at pixel \(52, 10\)/);
    assert.match(text, /Left can move the moving front from pixel \(46, 7\) to pixel \(31, 7\)/);
    assert.match(text, /same front from pixel \(31, 7\) to pixel \(16, 7\)/);
    assert.match(text, /yellow piece from pixel \(10, 10\) to pixel \(10, 22\)/);
    assert.match(text, /to approach the matching opening at pixel \(10, 37\)/);
    assert.doesNotMatch(text, /to reach the matching opening at pixel \(10, 37\)/);
    assert.match(expected, /Check that the controlled piece moves from pixel/);
    assert.match(expected, /other piece stays at pixel \(55, 40\)/);
    assert.match(expected, /yellow piece stays at pixel \(10, 10\)/);
    assert.doesNotMatch(expected, /front|contact|pixel \(10, 22\)|pixel \(10, 37\)/,
      'the current Check must not promise the later contact or later cargo transport');
  }
  assert.equal(JSON.stringify(front), unchanged, 'evidence extraction must not change the selected path or model');
});

test('a missing, false or unmeasured future consumer cannot manufacture the contact dependency', () => {
  const { route, path } = fixture.front;
  for (const length of [19, 33, 38]) assert.equal(periodicRelayDependency(route, path.slice(0, length), 2), undefined);
  const noConsumer = structuredClone(path);
  noConsumer[38]!.pose.payloads![0] = noConsumer[37]!.pose.payloads![0]!;
  assert.equal(periodicRelayDependency(route, noConsumer, 2), undefined);
  const wrongSource = structuredClone(path);
  wrongSource[33]!.pose.sources[0]++;
  assert.equal(periodicRelayDependency(route, wrongSource, 2), undefined);
  const unmeasured = structuredClone(route);
  unmeasured.rhythms[0]!.period = null;
  assert.equal(periodicRelayDependency(unmeasured, path, 2), undefined);
  const unknownCommand = structuredClone(route);
  unknownCommand.observedControls = { ...unknownCommand.observedControls, ACTION3: '' };
  assert.equal(periodicRelayDependency(unknownCommand, path, 2), undefined);
});

test('payload transport distinguishes approaching an opening from actually reaching it', () => {
  const example = structuredClone(fixture.front);
  example.route.payloads![0]!.goal = 150;
  const { text } = rendered(example, 2);
  assert.match(text, /to reach the matching opening at pixel \(10, 22\)/);
  assert.doesNotMatch(text, /to approach the matching opening/);
});

test('full poses and public selection centers are checked, including inactive bodies and phases', () => {
  const { route, path } = fixture.front;
  for (const change of [
    (steps: PeriodicContactMove[]) => { steps[12]!.pose.actor++; },
    (steps: PeriodicContactMove[]) => { steps[12]!.pose.selected = 1; },
    (steps: PeriodicContactMove[]) => { steps[12]!.pose.phases[0]++; },
    (steps: PeriodicContactMove[]) => { steps[14]!.pose.carriers![1]++; },
    (steps: PeriodicContactMove[]) => { steps[19]!.automatic = []; },
  ]) {
    const altered = structuredClone(path); change(altered);
    assert.equal(periodicRelayDependency(route, altered, 2), undefined);
  }
});

test('both fitting detours cite a terrain cut, an actual free passage and preserved placed cargo', () => {
  const { fit } = fixture, unchanged = JSON.stringify(fit);
  for (const index of [2, 3]) {
    const { proof, text, expected } = rendered(fit, index);
    assert.equal(proof.kind, 'fit_detour');
    if (proof.kind !== 'fit_detour') throw Error('expected fitting detour');
    assert.equal(proof.subject, 1);
    assert.equal(proof.consumerStep, 10);
    assert.equal(proof.remainingCommands, 11 - index);
    assert.deepEqual(proof.target, [24, 24]);
    assert.deepEqual(proof.passage, [15, 30]);
    assert.equal(proof.blocked.length, index - 1);
    assert.ok(proof.distanceAfter > proof.distanceBefore);
    assert.deepEqual(proof.preservedPayloads, [{ index: 0, ink: 11, at: [9, 36], goal: [9, 36] }]);
    assert.match(text, /obstacle at pixel \(19, 25\).*matching opening at pixel \(25, 25\)/);
    assert.match(text, /passage at pixel \(16, 31\)/);
    assert.match(text, /yellow piece at pixel \(10, 37\) stays in the matching opening/);
    assert.match(expected, /other piece stays at pixel \(28, 10\)/);
    assert.match(expected, /yellow piece stays in the matching opening at pixel \(10, 37\)/);
    assert.doesNotMatch(expected, /pixel \(25, 25\)|after 9|after 8|contact/,
      'the opening reached later is not the current-command expectation');
    assert.equal(periodicDetourDependency(fit.route, fit.path, index), undefined,
      'the single-body guard must remain separate and closed to this model');
  }
  assert.equal(JSON.stringify(fit), unchanged);
});

test('a free direct approach, missing opening consumer or disturbed cargo leaves a gap', () => {
  const { route, path } = fixture.fit;
  const clear = { ...route, field: route.field.map(value => value === 2 ? 0 : value) };
  assert.equal(periodicRelayDependency(clear, path, 2), undefined);
  assert.equal(periodicRelayDependency(route, path.slice(0, 10), 2), undefined);
  const movedCargo = structuredClone(path);
  movedCargo[4]!.pose.payloads![0]++;
  assert.equal(periodicRelayDependency(route, movedCargo, 2), undefined);
  const falseOpening = structuredClone(path);
  falseOpening[10]!.pose.actor++;
  falseOpening[10]!.pose.carriers![1]++;
  assert.equal(periodicRelayDependency(route, falseOpening, 2), undefined);
});

test('consumer evidence follows translated pixels and remapped measured commands without game identity', () => {
  const example = structuredClone(fixture.front);
  example.route.origin = [11, 7];
  example.route.step = 2;
  const remap: Record<string, string> = { ACTION1: 'ACTION4', ACTION2: 'ACTION3', ACTION3: 'ACTION2', ACTION4: 'ACTION1', ACTION6: 'ACTION6' };
  example.route.observedControls = Object.fromEntries(Object.entries(example.route.observedControls).map(([key, ref]) => [remap[key]!, ref]));
  for (const move of example.path) move.direction = [remap[move.direction[0]]!, move.direction[1], move.direction[2]];
  const { proof, text } = rendered(example, 2);
  assert.equal(proof.kind, 'front_contact');
  if (proof.kind !== 'front_contact') throw Error('expected contact dependency');
  assert.deepEqual(proof.stance, [45, 13]);
  assert.equal(proof.contact.command, 'ACTION2');
  assert.match(text, /Down can move the moving front from pixel \(42, 12\) to pixel \(32, 12\)/);
  assert.doesNotMatch(text, /Left can move/);
});
