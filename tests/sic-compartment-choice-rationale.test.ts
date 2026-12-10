import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { composeCompartmentReturn, measureCompartmentLocalPatches, readCompartmentReturn } from '../src/sic/compartment-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicMarkedCompartmentFlow } from '../src/sic/marked-compartment-flow.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-compartment-choice-public.json.gz', import.meta.url))).toString());
const rows: any[] = fixture.observations;
const nativeKeys = ['actions', 'changedRegion', 'concurrentRegion', 'attempt', 'review', 'flow', 'source', 'startBatch', 'startProcess', 'delivery', 'wait', 'release'];
async function observation(view: any, ref: string, sameFrame = true) {
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(ref)!;
  const measured = await measureNativeObservation({ frame_rows: view.frame, frame_hash: await publicFrameHash(view.frame),
    level: view.level, levels_completed: view.levelsCompleted, state: view.state, palette: view.palette,
    available_action_refs: view.availableActionIds.map((id: number) => `ACTION${id}`) }, Number(parts[3]), parts[1]);
  if (sameFrame) assert.equal(measured.observation_ref, ref);
  return measured;
}
async function replay() {
  const family = createSicMarkedCompartmentFlow(), samples: any[] = [];
  for (const row of rows) {
    const before = await observation(row.before, row.ref), after = await observation(row.after, row.afterRef);
    const command = { action_ref: `ACTION${row.command.id}`, data: row.command.data };
    if (row.family === family.id) {
      const memory = structuredClone(family.state!());
      const proposal = await family.propose(before, row.before.frame, [], 1000);
      assert.ok(proposal, String(row.sequence));
      const native: Record<string, unknown> = Object.fromEntries(nativeKeys.filter(key => key in proposal).map(key => [key, (proposal as any)[key]]));
      const card = (proposal as any).sicSituationCard;
      native.card = Object.fromEntries(['strategy', 'chamber', 'outlet', 'concurrent'].filter(key => key in card).map(key => [key, card[key]]));
      assert.deepEqual(native, row.native, `Public source selection changed at ${row.sequence}`);
      const returned = await family.record(before, after, command, row.before.frame, row.after.frame, proposal, 0, row.frames);
      samples.push({ row, before, after, memory, proposal, returned });
    } else await family.observePublicOutcome!(before, after, command, row.before.frame, row.after.frame, row.frames);
  }
  return samples;
}

let replayed: ReturnType<typeof replay> | undefined;
const reconstructed = () => replayed ??= replay();

test('the chronological L1 public record reconstructs all 103 compartment decisions unchanged', async () => {
  const samples = await reconstructed();
  assert.equal(samples.length, 103);
  assert.equal(rows.length, 121);
  for (const { row, proposal, before } of samples) {
    const choice = proposal.steps?.[0]?.resolutionExplanation?.choice;
    assert.ok(choice, 'Source choice missing at ' + row.sequence);
    const captured = captureChoiceRationale(choice, { observationRef: before.observation_ref, sequence: row.sequence - 1, level: row.level, stepIndex: 0 });
    assert.ok(captured, 'Temporal or grammatical capture failed at ' + row.sequence);
    assert.ok(captured.evidence.every(ref => row.knownEvidence.includes(ref)), 'Every decision support existed before the command');
    assert.ok(renderSentence(captured.clause));
    assert.ok(captured.expected && renderSentence(captured.expected));
  }
});

async function changedProposal(sample: any, change: (memory: any, frame: number[][]) => void) {
  const memory = structuredClone(sample.memory), frame = structuredClone(sample.row.before.frame);
  change(memory, frame);
  const before = await observation({ ...sample.row.before, frame }, sample.row.ref, false);
  const family = createSicMarkedCompartmentFlow();
  family.restore!(memory);
  const proposal = await family.propose(before, frame, [], 1000);
  return { family, proposal, before, frame, memory };
}

const sourceChoice = (proposal: any) => proposal?.steps?.[0]?.resolutionExplanation?.choice;

test('removing visible material changes the actual chosen input and its reason', async () => {
  const sample = (await reconstructed()).find(sample => {
    const f = sourceChoice(sample.proposal).facts;
    return f.selected.available && !f.selected.outlet && !f.batch && f.ordered.length > 1;
  });
  assert.ok(sample);
  const original = sourceChoice(sample.proposal), selected = original.facts.selected;
  const changed = await changedProposal(sample, (_memory, frame) => {
    const [left, top, right, bottom] = selected.box;
    const pigments = new Set(selected.contents.map(([ink]: [number, number]) => ink));
    for (let y = top + 1; y < bottom; y++) for (let x = left + 1; x < right; x++) {
      if (pigments.has(frame[y]![x]!)) frame[y]![x] = original.facts.background;
    }
  });
  assert.ok(changed.proposal);
  assert.notDeepEqual(changed.proposal.actions, sample.proposal.actions);
  const choice = sourceChoice(changed.proposal);
  assert.ok(choice);
  assert.notDeepEqual(choice.facts.selected.box, selected.box);
  assert.notEqual(renderSentence(choice.clause), renderSentence(original.clause));
  assert.deepEqual(changed.family.state!().witness, sample.memory.witness, 'The changed readiness does not erase the independent outlet role');
});

test('a single pigment removes the mixture premise and changes the source explanation', async () => {
  const sample = (await reconstructed()).find(sample => sourceChoice(sample.proposal).criterion === 'compartment.aligned_mixture');
  assert.ok(sample);
  const original = sourceChoice(sample.proposal), selected = original.facts.selected;
  const changed = await changedProposal(sample, (_memory, frame) => {
    const [left, top, right, bottom] = selected.box, ink = selected.contents[0][0];
    const pigments = new Set(selected.contents.map(([value]: [number, number]) => value));
    for (let y = top + 1; y < bottom; y++) for (let x = left + 1; x < right; x++) if (pigments.has(frame[y]![x]!)) frame[y]![x] = ink;
  });
  assert.ok(changed.proposal);
  const choice = sourceChoice(changed.proposal);
  assert.ok(choice);
  assert.notEqual(choice.criterion, original.criterion);
  assert.equal(choice.facts.selected.alignedMixture, false);
  assert.notEqual(renderSentence(choice.clause), renderSentence(original.clause));
});

test('without repeated delivery support the geometric ordering changes, while absent diagnostic history cannot invent it', async () => {
  const samples = (await reconstructed()).filter(sample => {
    const f = sourceChoice(sample.proposal).facts;
    return f.tieBreak === 'downstream' && !f.batch;
  });
  assert.ok(samples.length);
  let compared = false;
  for (const sample of samples) {
    const changed = await changedProposal(sample, memory => { memory.witness.wins = 1; memory.deliveryHistory = [memory.witness.refs]; });
    if (!changed.proposal || JSON.stringify(changed.proposal.actions) === JSON.stringify(sample.proposal.actions)) continue;
    const choice = sourceChoice(changed.proposal);
    assert.ok(choice);
    assert.equal(choice.facts.direction, undefined);
    assert.notEqual(choice.facts.tieBreak, 'downstream');
    assert.notEqual(renderSentence(choice.clause), renderSentence(sourceChoice(sample.proposal).clause));
    compared = true;
    break;
  }
  assert.ok(compared, 'At least one native decision depends on the repeated-delivery direction');
  const sample = samples[0];
  const missingHistory = await changedProposal(sample, memory => { memory.deliveryHistory = []; });
  assert.ok(missingHistory.proposal);
  assert.deepEqual(missingHistory.proposal.actions, sample.proposal.actions);
  assert.equal(sourceChoice(missingHistory.proposal), undefined, 'No certificate substitutes a historical count for the missing acquisition receipts');
});

test('a source already used for the batch is excluded, while missing batch provenance stays a coverage gap', async () => {
  const sample = (await reconstructed()).find(sample => sourceChoice(sample.proposal).criterion === 'compartment.unused_source');
  assert.ok(sample);
  const original = sourceChoice(sample.proposal);
  const used = await changedProposal(sample, memory => { memory.flow.used.push(original.facts.selected.sourceIndex); });
  assert.ok(used.proposal);
  assert.notDeepEqual(used.proposal.actions, sample.proposal.actions);
  const changed = sourceChoice(used.proposal);
  assert.ok(changed);
  assert.notEqual(changed.facts.selected.sourceIndex, original.facts.selected.sourceIndex);
  assert.notEqual(renderSentence(changed.clause), renderSentence(original.clause));
  const unknown = await changedProposal(sample, memory => { memory.flowEvidence = []; });
  assert.ok(unknown.proposal);
  assert.deepEqual(unknown.proposal.actions, sample.proposal.actions);
  assert.equal(sourceChoice(unknown.proposal), undefined);
});

test('a future delivery receipt cannot support a current explanation or change the native command', async () => {
  const sample = (await reconstructed()).find(sample => sourceChoice(sample.proposal).facts.direction);
  const future = await changedProposal(sample, memory => {
    memory.deliveryHistory[0][0] = sample.row.ref.replace(/revision:\d+/, 'revision:' + (sample.before.revision + 1));
  });
  assert.ok(future.proposal);
  assert.deepEqual(future.proposal.actions, sample.proposal.actions);
  const choice = sourceChoice(future.proposal);
  assert.ok(choice);
  assert.equal(captureChoiceRationale(choice, { observationRef: future.before.observation_ref, sequence: sample.row.sequence - 1, level: sample.row.level, stepIndex: 0 }), undefined);
});

test('batch purpose survives delivery through the acquired start receipt, never through a later return', async () => {
  const samples = await reconstructed();
  const start = samples.find(sample => sample.row.sequence === 93)!;
  const continued = samples.find(sample => sample.row.sequence === 96)!;
  const choice = sourceChoice(continued.proposal);
  assert.equal(continued.memory.flow.pending, undefined, 'Delivery already cleared the transient pending process');
  assert.deepEqual(choice.facts.batchOrigin.box, start.proposal.review.box);
  assert.deepEqual(choice.facts.batchOrigin.contents, start.proposal.review.contents);
  assert.deepEqual(choice.facts.batchOrigin.refs, [start.before.observation_ref, start.after.observation_ref]);
  assert.match(renderSentence(choice.clause), /^The current batch is a test of the recorded mixture at pixel \(51, 24\)\./);
  const missing = await changedProposal(continued, memory => { delete memory.batchOrigin; });
  assert.deepEqual(missing.proposal.actions, continued.proposal.actions);
  assert.equal(sourceChoice(missing.proposal), undefined, 'A restored batch without its acquired purpose stays unexplained');
  const future = await changedProposal(continued, memory => {
    memory.batchOrigin.refs[1] = continued.row.ref.replace(/revision:\d+/, 'revision:' + (continued.before.revision + 1));
  });
  assert.deepEqual(future.proposal.actions, continued.proposal.actions);
  assert.equal(captureChoiceRationale(sourceChoice(future.proposal), { observationRef: future.before.observation_ref,
    sequence: continued.row.sequence - 1, level: continued.row.level, stepIndex: 0 }), undefined);
});

test('each simultaneous observation explains the actual spatial reason for watching that compartment', async () => {
  const concurrent = (await reconstructed()).filter(sample => sourceChoice(sample.proposal).facts.concurrent);
  assert.equal(concurrent.length, 13);
  for (const sample of concurrent) {
    const choice = sourceChoice(sample.proposal), facts = choice.facts;
    assert.ok(facts.concurrent.downstream > facts.selected.downstream);
    assert.match(renderSentence(choice.clause), /farther along the horizontal axis toward the outlet/);
    assert.match(renderSentence(choice.clause), /same turn may reveal a change/);
    assert.match(renderSentence(choice.expected), /farther along the horizontal axis toward the outlet/);
    assert.match(renderSentence(choice.expected), /changes during the same turn/);
  }
});

test('only an executed explanation in this level shortens repeated outlet context', async () => {
  const samples = await reconstructed();
  const first = samples.find(sample => sample.row.sequence === 16)!;
  const next = samples.find(sample => sample.row.sequence === 17)!;
  const firstChoice = sourceChoice(first.proposal), nextChoice = sourceChoice(next.proposal);
  assert.equal(firstChoice.facts.outletContext, undefined);
  assert.match(renderSentence(firstChoice.clause), /became empty after the earlier click/);
  assert.equal(nextChoice.facts.outletContext.observation, first.before.observation_ref);
  assert.ok(nextChoice.evidence.includes(first.before.observation_ref));
  assert.doesNotMatch(renderSentence(nextChoice.clause), /became empty after the earlier click/);
  assert.match(renderSentence(nextChoice.clause), /confirmed outlet/);
  assert.equal(next.proposal.steps[0].resolutionExplanation.primaryEvidence, first.before.observation_ref);
  const noContext = await changedProposal(next, memory => { delete memory.outletExplanation; });
  assert.deepEqual(noContext.proposal.actions, next.proposal.actions);
  assert.match(renderSentence(sourceChoice(noContext.proposal).clause), /became empty after the earlier click/);
  const replaced = await changedProposal(next, memory => { memory.outletExplanation.outletEvidence = 'not-the-retained-outlet'; });
  assert.equal(sourceChoice(replaced.proposal).facts.outletContext, undefined);
  const future = await changedProposal(next, memory => {
    memory.outletExplanation.observation = next.row.ref.replace(/revision:\d+/, 'revision:' + (next.before.revision + 1));
  });
  assert.deepEqual(future.proposal.actions, next.proposal.actions);
  assert.equal(captureChoiceRationale(sourceChoice(future.proposal), { observationRef: future.before.observation_ref,
    sequence: next.row.sequence - 1, level: next.row.level, stepIndex: 0 }), undefined);
  const visited = new Set<number>();
  for (const sample of samples.filter(sample => {
    if (visited.has(sample.row.level)) return false;
    visited.add(sample.row.level); return true;
  })) {
    assert.equal(sourceChoice(sample.proposal).facts.outletContext, undefined, 'A new level retains its own full context at ' + sample.row.sequence);
  }
});

test('mixtures keep every measured color and neighboring checks name actual regions', async () => {
  const samples = await reconstructed();
  for (const sample of samples) {
    const choice = sourceChoice(sample.proposal), facts = choice.facts;
    const text = renderSentence(choice.clause, sample.row.before.palette);
    if (facts.selected.contents.length > 1 && facts.selected.available) {
      assert.doesNotMatch(text, /contains visible material/);
      assert.match(text, /mixture/);
    }
    if (!facts.concurrent && !facts.outletToCompare && !facts.selected.outlet) {
      const expected = renderSentence(choice.expected, sample.row.before.palette);
      assert.doesNotMatch(expected, /neighboring compartments respond/);
      assert.match(expected, /control at pixel/);
      for (const neighbor of facts.localNeighbors) assert.match(expected,
        new RegExp(`pixel \\(${neighbor.box[0] + 1}, ${neighbor.box[1] + 1}\\)`));
    }
  }
});

test('local patch measurement excludes other changes and keeps overlapping bounding boxes separate', () => {
  const before = Array.from({ length: 8 }, () => Array<number>(8).fill(0));
  const after = structuredClone(before);
  for (let y = 1; y <= 5; y++) for (let x = 1; x <= 5; x++) if (x === 1 || y === 1 || x === 5 || y === 5) after[y]![x] = 2;
  after[3]![3] = 4;
  after[7]![7] = 5;
  const patches = measureCompartmentLocalPatches(before, after, [0, 0, 6, 6]);
  assert.deepEqual(patches, [
    { box: [1, 1, 5, 5], pixels: 16, changes: [[0, 2, 16]] },
    { box: [3, 3, 3, 3], pixels: 1, changes: [[0, 4, 1]] },
  ]);
  const translated = measureCompartmentLocalPatches(before.map(row => [0, ...row]), after.map(row => [0, ...row]), [1, 0, 7, 6]);
  assert.deepEqual(translated.map(patch => patch.box), [[2, 1, 6, 5], [4, 3, 4, 3]]);
});

function transferredOutlet(variant: boolean) {
  const ink = (value: number) => variant ? (value * 5 + 3) % 16 : value;
  const control = variant ? [26, 10, 31, 21] : [31, 12, 38, 26];
  const outlet = variant ? [38, 9, 42, 24] : [45, 10, 48, 27];
  const input = [4, 9, 9, 20], other = [52, 39, 57, 53];
  const anchors = [input, [4, 30, 9, 43], [15, 9, 20, 22], [15, 32, 20, 45], control, outlet, other];
  const offset = variant ? [1, 3] : [4, 8];
  function frame(options: { drained?: boolean; shift?: number; altered?: boolean; ambiguous?: boolean; input?: boolean } = {}) {
    const board = Array.from({ length: 64 }, () => Array<number>(64).fill(ink(5))), shift = options.shift ?? 0;
    for (const box of anchors) {
      const [left, top, right, bottom] = box as [number, number, number, number];
      const filled = box === outlet || options.ambiguous && box === other || options.input && box === input;
      for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
        if (x === left || x === right || y === top || y === bottom) board[y]![x + shift] = ink(filled ? 0 : 3);
        else if (filled && y >= bottom - 3 && !options.drained) board[y]![x + shift] = ink(14);
      }
    }
    if (options.altered) board[control[1]! + 1]![control[0]! + shift + 1] = ink(10);
    return board;
  }
  const command = (shift = 0) => ({ action_ref: 'ACTION6', data: { x: control[0]! + shift + offset[0]!, y: control[1]! + offset[1]! } });
  const observe = async (frame: number[][], revision: number, level: number) => measureNativeObservation({ frame_rows: frame,
    frame_hash: await publicFrameHash(frame), level, levels_completed: level - 1, state: 'NOT_FINISHED', available_action_refs: ['ACTION5', 'ACTION6'] }, revision, 'compartment-source-transfer-' + variant);
  return { frame, command, observe, outlet, control };
}

for (const variant of [false, true]) test('public outlet acquisition transfers the source reason with distinct geometry, colors and click ' + variant, async () => {
  const t = transferredOutlet(variant), family = createSicMarkedCompartmentFlow(), first = t.frame(), next = t.frame({ shift: 1 });
  const before = await t.observe(first, 1, 1), after = await t.observe(next, 2, 2);
  await family.observePublicOutcome!(before, after, t.command(), first, next, [t.frame({ drained: true }), next]);
  const proposal = await family.propose(after, next, [], 1000);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, [t.command(1)]);
  const choice = sourceChoice(proposal);
  assert.equal(choice.criterion, 'compartment.confirmed_outlet');
  assert.ok(captureChoiceRationale(choice, { observationRef: after.observation_ref, sequence: 1, level: 2, stepIndex: 0 }));
  assert.deepEqual(choice.facts.point, [t.command(1).data.x, t.command(1).data.y]);
  assert.deepEqual(choice.facts.outlet, t.outlet);
  assert.deepEqual(choice.facts.deliveryHistory, [[before.observation_ref, after.observation_ref]]);
  const retainedWitness = structuredClone(family.state!().witness);
  const contradicted = t.frame({ shift: 1, altered: true, input: true });
  const current = await t.observe(contradicted, 3, 2);
  const fallback = await family.propose(current, contradicted, [], 1000);
  assert.ok(fallback);
  const changed = sourceChoice(fallback);
  assert.equal(changed.criterion, 'compartment.available_input');
  assert.equal(changed.facts.examined[0].admitted, false);
  assert.equal(changed.facts.selected.outlet, false);
  assert.notEqual(renderSentence(changed.clause), renderSentence(choice.clause));
  assert.deepEqual(family.state!().witness, retainedWitness, 'A contradicted actuator does not erase the independently acquired outlet role');
  const ambiguous = createSicMarkedCompartmentFlow(), ambiguousFirst = t.frame({ ambiguous: true });
  await ambiguous.observePublicOutcome!(await t.observe(ambiguousFirst, 1, 1), after, t.command(), ambiguousFirst, next,
    [t.frame({ drained: true, ambiguous: true }), next]);
  assert.equal(ambiguous.state!().witness, null);
  assert.equal(await ambiguous.propose(after, next, [], 1000), null, 'Ambiguous emptied compartments do not establish a unique outlet role');
});


test('each chronological compartment return retains material, uncertainty and old-board completion separately', async () => {
  const samples = await reconstructed();
  const texts = new Map<number, string>();
  for (const { row, returned } of samples) {
    const measured = readCompartmentReturn(returned?.resolutionObservation, row.ref, row.afterRef);
    assert.ok(measured, 'Actual return facts are bound to before/after at ' + row.sequence);
    const text = renderSentence(composeCompartmentReturn(measured), row.before.palette);
    texts.set(row.sequence, text);
    assert.doesNotMatch(text, /supported the prediction|contradicted the prediction|an other/);
    assert.equal(readCompartmentReturn(returned.resolutionObservation, row.afterRef, row.ref), undefined, 'A stale pair cannot be reused');
    if (measured.localPatches?.length) {
      const tampered = structuredClone(measured);
      (tampered.localPatches![0] as any).pixels++;
      assert.equal(readCompartmentReturn(tampered, row.ref, row.afterRef), undefined, 'Counts must equal the retained transitions');
      assert.equal(readCompartmentReturn({ ...measured, measurementWindow: [0, 0, 0, 0] }, row.ref, row.afterRef), undefined,
        'A patch outside the compared window cannot support the return');
    }
  }
  assert.match(texts.get(23)!, /stayed empty.*white mark stayed visible.*black patch of the selected compartment.*changed to white over 4 pixels/);
  for (const sequence of [23, 70, 83, 85, 96, 97, 103, 116]) {
    assert.match(texts.get(sequence)!, /patch/);
    assert.doesNotMatch(texts.get(sequence)!, /nearby region changed/);
  }
  for (const sequence of [31, 48]) assert.match(texts.get(sequence)!, /2 gray pixels do not match 30 green pixels, so this return did not confirm/);
  assert.match(texts.get(96)!, /kept 32 orange pixels.*white mark stayed visible/);
  assert.match(texts.get(84)!, /kept 32 orange pixels.*outlet.*stayed empty/);
  for (const sequence of [98, 106, 111, 119]) {
    assert.match(texts.get(sequence)!, /did not identify.*batch.*unconfirmed.*must identify this compartment/);
    assert.doesNotMatch(texts.get(sequence)!, /selected compartment.*became empty/);
  }
  for (const sequence of [28, 45, 62, 91, 121]) assert.match(texts.get(sequence)!, /outlet.*became empty.*30 green pixels.*Frame 12.*completed level/);
  for (const sequence of [32, 46, 49, 75, 95, 108]) {
    assert.match(texts.get(sequence)!, /outlet.*became empty.*level did not advance/);
    assert.doesNotMatch(texts.get(sequence)!, /different compartment/, 'An outlet trial tests emptying and progress, not delivery to a second compartment');
  }
  for (const sequence of [98, 106, 111, 119]) assert.doesNotMatch(texts.get(sequence)!, /different compartment/, 'The batch uncertainty is already stated with its missing comparison');
});

for (const variant of [false, true]) test('the measured emptying result follows recolored and repositioned outlet geometry ' + variant, async () => {
  const t = transferredOutlet(variant), family = createSicMarkedCompartmentFlow(), first = t.frame(), next = t.frame({ shift: 1 });
  const before = await t.observe(first, 1, 1), after = await t.observe(next, 2, 2);
  await family.observePublicOutcome!(before, after, t.command(), first, next, [t.frame({ drained: true }), next]);
  const proposal = await family.propose(after, next, [], 1000);
  assert.ok(proposal);
  const following = t.frame({ shift: 2 }), completed = await t.observe(following, 3, 3);
  const returned = await family.record(after, completed, t.command(1), next, following, proposal, 0,
    [t.frame({ shift: 1, drained: true }), following]);
  const measured = readCompartmentReturn(returned?.resolutionObservation, after.observation_ref, completed.observation_ref);
  assert.ok(measured);
  assert.equal(measured.completion?.level, 2);
  assert.equal(measured.selected.after?.filled, 0);
  assert.deepEqual(measured.selected.before.box, [t.outlet[0]! + 1, t.outlet[1]!, t.outlet[2]! + 1, t.outlet[3]!]);
  assert.equal(measured.selected.before.contents[0]?.[0], variant ? (14 * 5 + 3) % 16 : 14);
  assert.equal(readCompartmentReturn({ ...measured, selected: { ...measured.selected, after: null } }, after.observation_ref, completed.observation_ref), undefined);
  assert.equal(readCompartmentReturn({ ...measured, selected: { ...measured.selected, before: { ...measured.selected.before, filled: 999 } } }, after.observation_ref, completed.observation_ref), undefined);
});
