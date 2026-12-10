import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicTranslateCoupledPieces, periodicDetourDependency } from '../src/sic/translate-coupled-pieces.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { contactDetourChoiceRationale, type ContactDetourChoiceFacts } from '../src/sic/choice-contact-detour-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { planPeriodicContact, type PeriodicContactRoute, type PeriodicContactMove } from '../src/sic/periodic-contact-route.ts';
import type { Direction } from '../src/sic/rectangular-contact-route.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-contact-prefix-public.json.gz', import.meta.url))).toString());
const session = fixture.observationRef.split(':epoch:')[0];
async function measure(board: any, revision: number) {
  return measureNativeObservation({ frame_rows: board.frame, frame_hash: await publicFrameHash(board.frame), level: board.level,
    levels_completed: board.levelsCompleted, state: board.state, palette: board.palette,
    available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id) }, revision, session);
}
async function prefix(memory = fixture.memory) {
  const family = createSicTranslateCoupledPieces();
  family.restore(structuredClone(memory));
  const observation = await measure(fixture.before, fixture.sequence);
  const proposal = await family.propose(observation, fixture.before.frame, [], fixture.remaining);
  assert.ok(proposal);
  return { family, observation, proposal };
}
function sentence(facts: ContactDetourChoiceFacts) {
  const choice = contactDetourChoiceRationale(facts, [fixture.observationRef]);
  assert.ok(choice);
  const captured = captureChoiceRationale(choice, { observationRef: fixture.observationRef, sequence: 141, level: 5, stepIndex: 0 });
  assert.ok(captured);
  return resolutionSentence(choice.clause, fixture.before.palette, captured)!;
}

// This is the actual native prefix that candidate C executed before failing to
// persist it after action 153. Its fourth move is action 145, not action 154.
test('the whole observed prefix survives native persistence, including the farther detour', async () => {
  const { proposal } = await prefix();
  assert.deepEqual(proposal.actions, fixture.actions);
  assert.equal(proposal.steps!.length, 12);
  assert.doesNotThrow(() => splitNativeState({ proposal }, 'prefix_evidence:142'));
  const choice = proposal.steps![3]!.resolutionExplanation!.choice!;
  assert.equal(choice.criterion, 'contacts.detour_for_complete_fitting_route');
  assert.deepEqual(choice.facts.detour, {
    from: [27, 27], to: [27, 24], target: [48, 27], distanceBefore: 21, distanceAfter: 24,
    blocked: [{ at: [30, 27], terrain: 'separator' }], remainingCommands: 9, without: [27, 30],
  });
  const text = sentence(choice.facts as unknown as ContactDetourChoiceFacts);
  assert.match(text, /separator at pixel \(31, 28\) blocks the direct approach/);
  assert.match(text, /increases.*21 pixels to 24 pixels/);
  assert.match(text, /remaining route can reach.*pixel \(49, 28\) after 9 commands/);
  assert.match(text, /8 remaining commands would leave the controlled piece at pixel \(28, 31\) if SIC removes this move/);
  assert.match(text, /detour moves the controlled piece from pixel \(28, 28\) to pixel \(28, 25\)\./);
  assert.doesNotMatch(text, /reduces/);
  const broken = structuredClone(proposal);
  broken.steps![3]!.resolutionExplanation!.choice = undefined;
  assert.throws(() => splitNativeState({ proposal: broken }, 'prefix_evidence:142'), /explicit JSON/);
});

test('an unsupported multi-body explanation remains a gap without breaking the native prefix', async () => {
  const memory = structuredClone(fixture.memory);
  // An explicit empty payload collection follows the payload projection. It
  // does not authorize the separate single-piece detour certificate.
  memory.periodic.payloads = [];
  const { proposal } = await prefix(memory);
  assert.deepEqual(proposal.actions, fixture.actions);
  const explanation = proposal.steps![3]!.resolutionExplanation!;
  assert.equal(Object.hasOwn(explanation, 'choice'), false);
  assert.ok(explanation.why);
  assert.doesNotThrow(() => splitNativeState({ proposal }, 'unqualified-contact-prefix'));
});

test('the real detour return confirms the projection and an altered piece invalidates it', async () => {
  const { family, proposal } = await prefix();
  const row = fixture.detourReturn, before = await measure(row.before, row.sequence), after = await measure(row.after, row.sequence + 1);
  const accepted = family.after!(proposal, 3, before, after, row.before.frame, row.after.frame, row.after.frames);
  assert.equal(accepted.matched, true);
  const changed = structuredClone(row.after);
  for (let y = 24; y < 27; y++) for (let x = 27; x < 30; x++) changed.frame[y][x] = 0;
  const contradicted = await measure(changed, row.sequence + 1);
  const rejected = family.after!(proposal, 3, before, contradicted, row.before.frame, changed.frame, [changed.frame]);
  assert.equal(rejected.matched, false);
  assert.equal(rejected.seal_prefix, true);
});

const ordinary: Direction[] = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]];
const permuted: Direction[] = [['ACTION4', 0, -1], ['ACTION3', 0, 1], ['ACTION2', -1, 0], ['ACTION1', 1, 0]];
function toy(rotated: boolean): PeriodicContactRoute {
  const field = Array<number>(49).fill(0), actor = rotated ? 9 : 15, goal = rotated ? 37 : 19;
  for (let i = 0; i <= 3; i++) field[rotated ? 14 + i : i * 7 + 2] = 1;
  return { epoch: 1, size: [7, 7], origin: rotated ? [11, 4] : [0, 0], step: rotated ? 2 : 3, field, goal,
    actorInk: rotated ? 8 : 14, actorMarker: rotated ? 3 : 0, sources: [], splits: [], rhythms: [],
    pose: { actor, sources: [], phases: [] }, evidence: [fixture.observationRef], samples: 0, stopped: false,
    observedControls: Object.fromEntries(ordinary.map(([id]) => [id, fixture.observationRef])),
    calibration: { band: rotated ? 9 : 15, pitch: rotated ? 2 : 3, steps: rotated ? 2 : 5, evidence: fixture.observationRef } };
}
function facts(route: PeriodicContactRoute, path: PeriodicContactMove[]): ContactDetourChoiceFacts {
  return { kind: 'periodic', selecting: false, contact: false, known: true, timed: true, milestone: 'goal',
    before: route.pose, expected: path[0]!.pose, plan: path, controls: route.observedControls, targets: [route.goal],
    remaining: path.length, model: route, detour: periodicDetourDependency(route, path, 0) };
}
for (const rotated of [false, true]) test(`a ${rotated ? 'rotated, translated and remapped' : 'different'} field retains its own detour and rejects a removed obstruction`, () => {
  const route = toy(rotated), directions = rotated ? permuted : ordinary;
  const path = planPeriodicContact(route, directions, 20);
  const original = facts(route, path);
  assert.ok(original.detour);
  const text = sentence(original);
  assert.match(text, /separator.*increases/);
  const obstacle = { ...route, field: route.field.map(value => value === 1 ? 2 : value) };
  const changed = facts(obstacle, planPeriodicContact(obstacle, directions, 20));
  assert.ok(changed.detour);
  assert.match(sentence(changed), /obstacle.*increases/);
  assert.notEqual(text, sentence(changed));
  const clear = { ...route, field: route.field.map(() => 0) }, direct = planPeriodicContact(clear, directions, 20);
  assert.notEqual(direct[0]!.direction[0], path[0]!.direction[0]);
  assert.equal(periodicDetourDependency(clear, direct, 0), undefined);
  assert.equal(periodicDetourDependency(clear, path, 0), undefined);
});

test('an unmeasured rhythm and an inconsistent retained suffix cannot manufacture a detour certificate', () => {
  const route = fixture.memory.periodic;
  assert.equal(periodicDetourDependency({ ...route, rhythms: [null, null] }, fixture.path, 3), undefined);
  const inconsistent = structuredClone(fixture.path);
  inconsistent[4].pose.actor++;
  assert.equal(periodicDetourDependency(route, inconsistent, 3), undefined);
});

test('the detour counterfactual distinguishes a refused command from a different final landing', async () => {
  const { proposal } = await prefix();
  const raw = proposal.steps![3]!.resolutionExplanation!.choice!;
  const facts = structuredClone(raw.facts) as unknown as ContactDetourChoiceFacts;
  const unchanged = JSON.stringify(facts);
  const offTarget = sentence(facts);
  assert.match(offTarget, /8 remaining commands would leave the controlled piece at pixel \(28, 31\) if SIC removes this move/);
  assert.doesNotMatch(offTarget, /predicts the obstruction/);
  assert.equal(JSON.stringify(facts), unchanged);
  // Only the wording branch is varied here; this is not a new native receipt.
  const refused = sentence({ ...facts, detour: { ...facts.detour!, refusedAfter: 2 } });
  assert.match(refused, /model predicts the obstruction after 2 commands if SIC removes this move/);
  assert.doesNotMatch(refused, /remaining commands would leave/);
  assert.match(refused, /from pixel \(28, 28\) to pixel \(28, 25\)/);
});
