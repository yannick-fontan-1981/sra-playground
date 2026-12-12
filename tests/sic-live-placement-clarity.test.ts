import test from 'node:test';
import assert from 'node:assert/strict';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { createSicVerifyBandTransfer } from '../src/sic/band-alignment.ts';
import { createSicVerifyReferencePlacement } from '../src/sic/population-placement.ts';
import { readFieldIsolationReturn } from '../src/sic/field-isolation-clarity.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = (n: number, epoch = 2) => 'native:epoch:' + epoch + ':revision:' + n + ':frame:aa';
const state = (n: number) => ({ level_epoch: 2, levels_completed: 1, state: 'NOT_FINISHED', observation_ref: ref(n) });
const before = state(5), after = state(6);
const steps = (facts: object) => [{ resolutionExplanation: { choice: { facts } } }];

test('A continuing band command earns an immediate measurement only with the predicted fill and two visible markers', async () => {
  const family = createSicVerifyBandTransfer();
  const model = { axis: 0, side: 1, probes: [[0],[1]], fill: 4, end: 0, targets: { 1: 3 },
    markers: [{ band: 1, color: 2, mobile: [1,2,1,2], reference: [3,2,3,2] }] };
  const intent = { before: [2,1], projected: [1,2], kind: 'transfer', area: 'band', axis: 0,
    centers: [[0,0],[0,1]], control: [3,0], connected: [0,1], targets: [{ band: 1, amount: 3 }], known: true, markerCount: 1, routeLength: 2 };
  const click = { action_ref: 'ACTION6', data: { x: 3, y: 0 } };
  const proposal = { actions: [click,click], steps: steps(intent), start: [2,1], expected: [1,2], model };
  const initial = [[4,4,0,0],[4,0,0,0],[0,2,0,2]], final = [[4,0,0,0],[4,4,0,0],[0,0,2,2]];
  const run = (rows = final, p = proposal) => family.after(p as never, 0, before as never, after as never, initial, rows);
  const r = await run();
  assert.equal(r.seal_prefix, false);
  assert.equal(r.resolutionObservation?.beforeRef, ref(5));
  assert.equal(r.resolutionObservation?.afterRef, ref(6));
  assert.equal((await run(initial)).resolutionObservation, undefined);
  assert.equal((await run([final[0]!, final[1]!, [0,0,2,0]])).resolutionObservation, undefined);
  assert.equal((await run(final, { ...proposal, actions: [click] })).resolutionObservation, undefined);
});

test('A placement marker is a selection receipt only, with no future movement or end-of-prefix facts', async () => {
  const family = createSicVerifyReferencePlacement();
  const first = [[8,8,0,0,0,0,9],[8,8,0,0,0,0,9]], selected = structuredClone(first);
  selected[0]![0] = 2;
  const scene = { q: 3, offset: [0,0], floor: [[0,0],[0,1]], target: [[0,1,8]], population: 1,
    bodies: [{ cell: [0,0], appearance: 8 }], empty: 0, background: 1, border: 9,
    reference_box: [6,0,6,1], reference_digest: symbolicDigest([[9],[9]]) };
  const command = { action_ref: 'ACTION6', data: { x: 0, y: 0 } }, choice = { command, cell: [0,0] };
  const intent = { phase: 'select', command: 6, cell: [0,0], expected: null, slot: [0,1], ordered: true,
    order: null, retainsSlot: false, support: false, inquiry: null, emptySlots: [[0,1]], candidates: [], selectedDistance: 1,
    constrained: false, active: false, controls: 2, available: 3, changedNeighbors: [], neighborEffectRef: null,
    unknownMasks: [], stepsToSlot: 1, nextCommand: 4 };
  const proposal = { actions: [command, { action_ref: 'ACTION4', data: {} }], steps: steps(intent),
    local: { scene }, choice, route: [choice] };
  const run = (rows = selected, outcome = after) => family.after(proposal as never, 0, before as never, outcome as never, first, rows);
  const result = await run();
  assert.equal(result.seal_prefix, false);
  assert.equal(result.resolutionObservation?.afterRef, ref(6));
  assert.deepEqual(result.resolutionObservation?.before, result.resolutionObservation?.after);
  assert.deepEqual(result.resolutionObservation?.selection, { cell: [0,0], samples: [{ x:0, y:0, before:8, after:2 }] });
  assert.equal((await run(first)).resolutionObservation, undefined);
  assert.equal((await run(selected, before)).resolutionObservation, undefined);
  assert.equal((await run(selected, { ...after, levels_completed: 2 })).resolutionObservation, undefined);
});

test('A release frame pair requires a filled compartment and a receiver gain', () => {
  const store = { role: 'compartment', unit: 'empty', box: [0,0,2,2], from: 0, to: 4, changed: true };
  const receiver = { ...store, role: 'receiver', box: [4,0,6,2], from: 9, to: 5 };
  const read = (contents: object[]) => readFieldIsolationReturn({ schema: 'sic.field-isolation-return.v1',
    beforeRef: ref(5), afterRef: ref(6), kind: 'test_release', control: [1,1], fields: [], contents,
    completion: { level: 2, animationFrame: 4, beforeAnimationFrame: 3 }, outcome: 'stored_supply_released_to_receivers' }, ref(5), ref(6));
  assert.ok(read([store, receiver]));
  assert.equal(read([{ ...store, from: 1 }, receiver]), undefined);
  assert.equal(read([store, { ...receiver, to: 9 }]), undefined);
  assert.equal(read([{ ...store, role: 'source' }, receiver]), undefined);
});

test('The previous directional witness is independent of the current indicator and must predate this choice', () => {
  const choice = (x: number, previous = ref(2, 1)) => preparedChoiceRationale({
    a: 'ACTION1', b: 'ACTION1', phase: 'witnessedPreview', rule: 'subject_reaches_visible_indicator', refs: [],
    witnessedPreview: { basis: 'observed_in_previous_level', from: [6,9], indicated: [x,9], command: 'ACTION1', peers: [],
      witness: { command: 'ACTION1', from: [6,9], indicated: [10,9], arrived: [10,9], before: ref(1, 1), after: previous } },
  } as never, 0, [ref(5)])!;
  for (const x of [2,14]) {
    const candidate = choice(x);
    const text = renderSentence(candidate.clause);
    assert.match(text, /Up.*pixel \(4, 5.5\).*pixel \(6, 5.5\)/);
    assert.ok(text.includes('pixel (' + (x / 2 + 1) + ', 5.5)'));
    assert.doesNotMatch(renderSentence(candidate.expected!), /stay in place/);
  }
  assert.equal(captureChoiceRationale(choice(2, ref(9)), { observationRef: ref(5), level: 2, stepIndex: 0, sequence: 4 }), undefined);
});
