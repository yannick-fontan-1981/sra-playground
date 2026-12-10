import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicPivotCargo, learnPivotCargoId } from '../src/sic/pivot-cargo.ts';
import { linkedCargoOperation } from '../src/sic/cargo-operation-evidence.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-cargo-operation-evidence.json.gz', import.meta.url))).toString());
const measure = async (board: any, revision: number) => measureNativeObservation({ frame_rows: board.frame,
  frame_hash: await publicFrameHash(board.frame), level: board.level, levels_completed: board.levelsCompleted,
  state: board.state, palette: board.palette, available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id) }, revision, fixture.session);

async function acquireFirstLevel() {
  const family = createSicPivotCargo(), known: any[] = [], unknown: number[] = [];
  let cursor = 0;
  while (cursor < fixture.firstLevel.length) {
    const row = fixture.firstLevel[cursor], observation = await measure(row.before, row.sequence);
    const proposal = await family.propose(observation, row.before.frame, [], 60 - cursor);
    assert.ok(proposal);
    for (const [index, command] of proposal.actions.entries()) {
      const current = fixture.firstLevel[cursor];
      assert.deepEqual(command, current.command);
      const before = await measure(current.before, current.sequence), after = await measure(current.after, current.sequence + 1);
      const choice = proposal.steps[index]!.resolutionExplanation!.choice!;
      const receipt = choice.facts.forecast.operationReceipt;
      if (choice.facts.known) {
        assert.ok(receipt, 'Unlinked known operation before action ' + current.sequence);
        assert.equal(receipt.operation, choice.facts.intent);
        assert.ok(Number(/:revision:(\d+):/.exec(receipt.afterRef)![1]) <= current.sequence);
        assert.ok(choice.evidence.includes(receipt.beforeRef));
        assert.ok(choice.evidence.includes(receipt.afterRef));
        known.push({ sequence: current.sequence, receipt });
      } else { assert.equal(receipt, undefined); unknown.push(current.sequence); }
      assert.equal((await family.before(proposal, index, { frame_rows: current.before.frame } as any, before)).admitted, true);
      const verdict = await family.after(proposal, index, before, after, current.before.frame, current.after.frame);
      assert.equal(verdict.matched, true);
      await family.record(before, after, command, current.before.frame, current.after.frame, proposal, index, current.after.frames);
      assert.doesNotThrow(() => splitNativeState(family.state(), 'cargo-operation-memory'));
      cursor++;
      if (verdict.seal_prefix || cursor >= fixture.firstLevel.length) break;
    }
  }
  return { family, known, unknown };
}

test('each operation gets its actual public receipt only after acquisition, and retains that receipt through all later steps', async () => {
  const { family, known, unknown } = await acquireFirstLevel();
  assert.deepEqual(unknown, [1, 2, 9, 14]);
  assert.equal(known.length, 43);
  const evidence = family.state().witness.operationEvidence;
  for (const [operation, sequence] of [['attach', 1], ['move', 2], ['turn', 9], ['drop', 14]] as const) {
    const receipt = evidence[operation];
    assert.equal(receipt.operation, operation);
    assert.match(receipt.beforeRef, new RegExp(':revision:' + sequence + ':'));
    assert.match(receipt.afterRef, new RegExp(':revision:' + (sequence + 1) + ':'));
    assert.equal(receipt.confirmation, 'native_pose');
    assert.ok(known.filter(row => row.receipt.operation === operation).every(row => row.receipt.afterRef === receipt.afterRef));
  }
});

test('the next level reuses only the matching native signature and cites the original public measurement', async () => {
  const { family } = await acquireFirstLevel();
  const saved = structuredClone(family.state().witness.operationEvidence);
  const row = fixture.transfer, observation = await measure(row.before, row.sequence);
  const proposal = await family.propose(observation, row.before.frame, [], 60);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, row.actions);
  const choice = proposal.steps[0]!.resolutionExplanation!.choice!;
  assert.deepEqual(choice.facts.forecast.operationReceipt, saved.move);
  const signature = saved.move.signature;
  for (const key of ['pitch', 'actorColor', 'core'] as const) {
    assert.equal(linkedCargoOperation(saved, 'move', { ...signature, [key]: signature[key] + 1 }, observation.observation_ref), undefined);
  }
  assert.equal(linkedCargoOperation(saved, 'move', signature, observation.observation_ref.replace(fixture.session, 'foreign-session')), undefined);
  assert.equal(linkedCargoOperation(saved, 'move', signature, saved.move.beforeRef), undefined);
});

test('restoring a legacy known flag neither fabricates nor backfills operation provenance', async () => {
  const { family } = await acquireFirstLevel();
  const legacy = structuredClone(family.state());
  delete legacy.state.operationEvidence; delete legacy.witness.operationEvidence;
  const restored = createSicPivotCargo(); restored.restore(legacy);
  const row = fixture.transfer, observation = await measure(row.before, row.sequence);
  const proposal = await restored.propose(observation, row.before.frame, [], 60);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, row.actions);
  assert.equal(proposal.steps[0]!.resolutionExplanation!.choice!.facts.known, true);
  assert.equal(proposal.steps[0]!.resolutionExplanation!.choice!.facts.forecast.operationReceipt, undefined);
  assert.equal(restored.state().witness.operationEvidence, undefined);
});

test('a contradicted first return cannot establish a typed operation receipt', async () => {
  const row = fixture.firstLevel[0], family = createSicPivotCargo(), before = await measure(row.before, 1);
  const proposal = await family.propose(before, row.before.frame, [], 60);
  assert.ok(proposal);
  const after = await measure(row.before, 2);
  const result = await family.after(proposal, 0, before, after, row.before.frame, row.before.frame);
  assert.equal(result.matched, false);
  await family.record(before, after, proposal.actions[0]!, row.before.frame, row.before.frame, proposal, 0, []);
  assert.equal(family.state().state.operationEvidence, undefined);
});

test('the real grouping refutation keeps its earlier acquired attachment receipt and still splits the loads', async () => {
  const acquired = await acquireFirstLevel();
  const evidence = structuredClone(acquired.family.state().witness.operationEvidence);
  // This checkpoint carries independently acquired public receipts. Restore
  // itself never manufactures them from the checkpoint's known flags.
  const row = fixture.refinement, memory = structuredClone(row.memory);
  memory.state.operationEvidence = evidence;
  const family = createSicPivotCargo(); family.restore(memory);
  const beforePrefix = await measure(row.prefixBefore, row.prefixRevision);
  const proposal = await family.propose(beforePrefix, row.prefixBefore.frame, [], row.actions.length);
  assert.ok(proposal); assert.deepEqual(proposal.actions, row.actions);
  const retained = JSON.stringify(proposal.steps[row.index]!.resolutionExplanation!.choice!);
  let last: any;
  for (const [index, entry] of row.returns.entries()) {
    const before = await measure(entry.before, entry.sequence), after = await measure(entry.after, entry.sequence + 1);
    assert.equal((await family.after(proposal, index, before, after, entry.before.frame, entry.after.frame)).matched, true);
    last = await family.record(before, after, entry.command, entry.before.frame, entry.after.frame, proposal, index, entry.after.frames);
  }
  assert.equal(last.resolutionFinding.verdict, 'refuted');
  assert.match(last.resolutionFinding.observed, /Only \d+ of the 4 touching tiles/);
  assert.deepEqual(family.state().state.operationEvidence.attach, evidence.attach);
  assert.equal(JSON.stringify(proposal.steps[row.index]!.resolutionExplanation!.choice!), retained);
});

test('a new partial attachment records the measured subset, while preserving the refuted whole-group prediction', async () => {
  const row = fixture.refinement, family = createSicPivotCargo();
  family.restore(structuredClone(row.memory));
  const proposal = await family.propose(await measure(row.prefixBefore, row.prefixRevision), row.prefixBefore.frame, [], row.actions.length);
  assert.ok(proposal);
  assert.equal(proposal.steps[row.index]!.resolutionExplanation!.choice!.facts.forecast.operationReceipt, undefined);
  let last: any;
  for (const [index, entry] of row.returns.entries()) last = await family.record(await measure(entry.before, entry.sequence),
    await measure(entry.after, entry.sequence + 1), entry.command, entry.before.frame, entry.after.frame, proposal, index, entry.after.frames);
  const receipt = family.state().state.operationEvidence.attach;
  assert.equal(receipt.confirmation, 'attachment_subset');
  assert.equal(receipt.refinement.wholeGroupPrediction, 'refuted');
  assert.ok(receipt.refinement.attached.length > 0 && receipt.refinement.resting.length > 0);
  assert.match(receipt.beforeRef, /:revision:356:/);
  assert.match(receipt.afterRef, /:revision:357:/);
  assert.equal(last.resolutionFinding.verdict, 'refuted');
});

test('a winning drop acquires its new receipt from the actual completion return, without inventing earlier calibration', async () => {
  const family = createSicPivotCargo(); family.restore(structuredClone(fixture.lastDropMemory));
  const row = fixture.firstLevel.at(-1), before = await measure(row.before, row.sequence), after = await measure(row.after, row.sequence + 1);
  const proposal = await family.propose(before, row.before.frame, [], 1);
  assert.ok(proposal); assert.deepEqual(proposal.actions[0], row.command);
  assert.equal(proposal.steps[0]!.resolutionExplanation!.choice!.facts.forecast.operationReceipt, undefined);
  await family.record(before, after, row.command, row.before.frame, row.after.frame, proposal, 0, row.after.frames);
  const receipt = family.state().witness.operationEvidence.drop;
  assert.match(receipt.beforeRef, /:revision:47:/);
  assert.match(receipt.afterRef, /:revision:48:/);
  assert.equal(receipt.completion.beforeScore, 0); assert.equal(receipt.completion.afterScore, 1);
  assert.ok(['completion_animation', 'official_progress'].includes(receipt.confirmation));
  if (receipt.confirmation === 'completion_animation') assert.ok(Number.isSafeInteger(receipt.completion.frameIndex));
});

test('motion borrowed from another producer is linked only to its immediately supplied public transition', async () => {
  // A synthetic left-step return on the retained start layout isolates the
  // borrowed-scene API. It is not represented as an executed C action.
  const layout = fixture.lastDropMemory.state.layout, board = fixture.firstLevel[0].before;
  const result = structuredClone(board), [x, y] = layout.initial.actor, { origin, pitch } = layout;
  const from = [origin[0] + x * pitch, origin[1] + y * pitch], to = [from[0] - pitch, from[1]];
  assert.ok(layout.floor.includes([x - 1, y].join(',')));
  for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++) {
    result.frame[to[1] + dy][to[0] + dx] = board.frame[from[1] + dy][from[0] + dx];
    result.frame[from[1] + dy][from[0] + dx] = board.frame[to[1] + dy][to[0] + dx];
  }
  const row = { before: board, after: result, command: { action_ref: 'ACTION3' }, sequence: 1 };
  const before = await measure(row.before, row.sequence), after = await measure(row.after, row.sequence + 1);
  async function learned(stale: boolean) {
    const family = createSicPivotCargo(learnPivotCargoId);
    // This test isolates the receipt acquisition; native strategy programs
    // themselves are unchanged and exercised by the chronological SIC replay.
    await family.attachPrograms!({ registerProgram: async () => ({ run: async () => ({ result: 'P07',
      receipt: { workflow: 'fixture-motion', src_hash: 'fixture-motion', instructions: 1 } }) }) } as any);
    return family.propose(after, row.after.frame, [], 60, { readPriorDirectionalScene: (project: any) => ({
      beforeRef: before.observation_ref, afterRef: stale ? before.observation_ref : after.observation_ref,
      levelEpoch: after.level_epoch, command: row.command.action_ref, family: 'fixture-other-native-producer',
      scene: project(row.before.frame, before),
    }) } as any);
  }
  const proposal = await learned(false);
  assert.ok(proposal);
  const receipt = proposal.steps[0]!.resolutionExplanation!.choice!.facts.forecast.operationReceipt;
  assert.equal(receipt.operation, 'move'); assert.equal(receipt.confirmation, 'prior_directional_scene');
  assert.equal(receipt.beforeRef, before.observation_ref); assert.equal(receipt.afterRef, after.observation_ref);
  assert.equal(receipt.sourceFamily, 'fixture-other-native-producer');
  assert.equal(await learned(true), null);
});
