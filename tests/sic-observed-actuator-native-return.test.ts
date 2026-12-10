import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import type { NativeCommand, NativeRecord, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { createSicObservedActuatorArrangement } from '../src/sic/observed-actuator-arrangement.ts';
import { composeObservedActuatorReturn, measureObservedActuatorReturn, readObservedActuatorReturn,
  type ObservedActuatorReturn } from '../src/sic/observed-actuator-explanation.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

type Public = { frame: NativeRows; frames: readonly NativeRows[]; level: number; state: string;
  levelsCompleted: number; availableActionIds: readonly number[]; palette: readonly string[] };
type Proposal = Parameters<ReturnType<typeof createSicObservedActuatorArrangement>['record']>[5];
type Retained = { action: number; level: number; command: { id: number; data?: Readonly<Record<string, number>> };
  evidence: { beforeRef: string; afterRef: string; sha256: string }; publicBefore: Public; publicAfter: Public;
  proposal: Proposal; baselineFacts: ObservedActuatorReturn; baselineState: NativeRecord; baselineReviewEvidence: string | null };
const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-observed-actuator-native-9b66471f.json.gz', import.meta.url))).toString()) as {
  sourceSha: string; sourceRun: number; records: Retained[]; publicBootstrap: Omit<Retained, 'proposal' | 'baselineFacts' | 'baselineState' | 'baselineReviewEvidence' | 'level'>[] };
const retained = (action: number) => fixture.records.find(row => row.action === action)!;
async function observe(pub: Public, ref: string) {
  const result = await measureNativeObservation({ frame_rows: pub.frame, frame_hash: ref.split(':frame:')[1]!,
    level: pub.level, state: pub.state, levels_completed: pub.levelsCompleted, palette: pub.palette,
    available_action_refs: pub.availableActionIds.map(n => `ACTION${n}`) }, Number(ref.split(':revision:')[1]!.split(':')[0]), ref.split(':epoch:')[0]);
  assert.equal(result.observation_ref, ref); return result;
}
async function argumentsFor(row: Retained) {
  const [before, after] = await Promise.all([observe(row.publicBefore, row.evidence.beforeRef), observe(row.publicAfter, row.evidence.afterRef)]);
  return { before, after, first: row.publicBefore.frame, second: row.publicAfter.frame, frames: row.publicAfter.frames,
    layout: row.proposal.layout, choice: row.proposal.choice };
}
function wording(f: ObservedActuatorReturn) {
  const clause = composeObservedActuatorReturn(f); assert.ok(isReasoningClause(clause)); return renderSentence(clause);
}

test('all 104 retained native records preserve acquisition state and recover exactly the 32 selections rejected by the panel guard', async () => {
  assert.equal(fixture.sourceSha, '9b66471fdae9020a0db9c597f8833c41bc6ca8e6'); assert.equal(fixture.records.length, 104);
  const counts = { select: 0, learn: 0, place: 0 }, recovered: number[] = [];
  for (const row of fixture.records) {
    const args = await argumentsFor(row), family = createSicObservedActuatorArrangement(), proposalBefore = JSON.stringify(row.proposal);
    const command: NativeCommand = { action_ref: `ACTION${row.command.id}`, data: row.command.data ?? {} };
    const record = await family.record(args.before, args.after, command, args.first, args.second, row.proposal, 0, args.frames);
    assert.deepEqual(family.state(), row.baselineState, `acquisition A${row.action}`);
    assert.equal(record.reviewEvidence ?? null, row.baselineReviewEvidence, `legacy A${row.action}`);
    assert.equal(JSON.stringify(row.proposal), proposalBefore, `proposal mutation A${row.action}`);
    const f = readObservedActuatorReturn(record.resolutionObservation, args.before.observation_ref, args.after.observation_ref)!;
    assert.ok(f, `typed return A${row.action}`); assert.ok(f.returned, `measured return A${row.action}`);
    assert.equal(f.returned.predictionMatched, true, `observed Check A${row.action}`);
    assert.equal(f.returned.preserved, f.returned.expectedOthers, `preserved pieces A${row.action}`);
    counts[f.choice.kind]++;
    if (row.baselineFacts.returned === null) {
      recovered.push(row.action); assert.equal(f.choice.kind, 'select');
      assert.deepEqual(f.returned.landing, f.choice.piece); assert.equal(f.returned.preserved, f.beforePieces.length);
    } else {
      const { markerBefore: _newEvidence, ...unchanged } = f;
      assert.deepEqual(unchanged, row.baselineFacts, `previously measured facts A${row.action}`);
    }
  }
  assert.deepEqual(counts, { select: 47, learn: 19, place: 38 });
  assert.deepEqual(recovered, [34,39,41,46,49,50,52,57,60,65,67,68,69,70,71,75,77,79,83,85,88,89,91,92,93,96,99,103,106,109,115,117]);
});

test('A34 and A88 show the selected piece and every preserved position despite a real change of visible panels', async () => {
  for (const [a, location, pieces] of [[34, 'row 9, column 8', 6], [88, 'row 8, column 11', 9]] as const) {
    const row = retained(a), args = await argumentsFor(row), f = measureObservedActuatorReturn(args)!;
    assert.equal(row.baselineFacts.returned, null); assert.equal(args.layout.pads.length, 3);
    assert.equal(f.returned?.controlMarkers, 2); assert.equal(f.returned?.pieces.length, pieces);
    assert.ok(wording(f).includes(`selection moved to ${location}`));
    assert.ok(wording(f).includes(`All ${pieces} pieces kept the positions`));
    assert.match(wording(f), /panels of the control showed 2 marks/); assert.doesNotMatch(wording(f), /landing|unconfirmed|completion/);
  }
});

test('all 19 learning returns answer the marker question with observed before and after coordinates, including the native terminal A33', async () => {
  for (const row of fixture.records.filter(row => row.proposal.choice.kind === 'learn')) {
    const args = await argumentsFor(row), f = measureObservedActuatorReturn(args)!;
    const prior = args.layout.pads.find(p => p.ref === f.choice.pad)!.selected!.xy, actual = f.returned!.marker!;
    assert.deepEqual(f.markerBefore, prior); assert.notDeepEqual(prior, actual);
    const text = wording(f);
    assert.ok(text.includes(`mark of the control moved from the cell of the panel at row ${prior[1] + 1}, column ${prior[0] + 1}`));
    assert.ok(text.includes(`to the cell of the panel at row ${actual[1] + 1}, column ${actual[0] + 1}`));
    assert.match(text, /selected piece moved from/);
    if (row.action === 33) {
      assert.equal(f.frameIndex, 2); assert.match(text, /visible example at frame 3/); assert.match(text, /completion of level 3/);
    } else assert.doesNotMatch(text, /completion/);
  }
});

test('A17 marker facts come from the public images, not the requested marker or the retained proposal marker', async () => {
  const args = await argumentsFor(retained(17));
  const wrongRequest = { ...args, choice: { ...args.choice, marker: [0, 0] as const } };
  const f = measureObservedActuatorReturn(wrongRequest)!;
  assert.deepEqual(f.markerBefore, [1, 1]); assert.deepEqual(f.returned?.marker, [2, 1]); assert.equal(f.returned?.predictionMatched, false);
  assert.match(wording(f), /from the cell of the panel at row 2, column 2 to the cell of the panel at row 2, column 3/);
  assert.doesNotMatch(wording(f), /row 1, column 1/);
  const alteredLayout = structuredClone(args.layout), pad = alteredLayout.pads.find(p => p.ref === f.choice.pad)!;
  (pad as { selected: unknown }).selected = { ...pad.selected, xy: [0, 0] };
  assert.deepEqual(measureObservedActuatorReturn({ ...args, layout: alteredLayout })?.markerBefore, [1, 1]);
});

test('missing selection images and a real different-board return never become confirmed selection or preserved-piece claims', async () => {
  const args = await argumentsFor(retained(34));
  for (const second of [[], [[]], [[1]]] as NativeRows[]) {
    const f = measureObservedActuatorReturn({ ...args, second })!;
    assert.equal(f.returned, null); assert.match(wording(f), /selection remains unconfirmed/i);
    assert.doesNotMatch(wording(f), /landing|selection moved|pieces kept/);
  }
  const foreign = retained(16), after = await observe({ ...foreign.publicAfter, level: args.after.level_epoch,
    levelsCompleted: args.after.levels_completed, state: args.after.state }, args.after.observation_ref);
  const otherBoard = measureObservedActuatorReturn({ ...args, after, second: foreign.publicAfter.frame })!;
  assert.equal(otherBoard.returned, null); assert.match(wording(otherBoard), /selection remains unconfirmed/i);
  assert.equal(measureObservedActuatorReturn({ ...args, after: { ...args.after, level_epoch: args.after.level_epoch + 1 } }), undefined);
});

test('selection does not imply preserved pieces, while learning keeps the strict control-panel guard', async () => {
  const select = await argumentsFor(retained(34)), moved = retained(35), after = await observe(moved.publicAfter, moved.evidence.afterRef);
  const f = measureObservedActuatorReturn({ ...select, after, second: moved.publicAfter.frame })!;
  assert.ok(f.returned); assert.equal(f.returned.predictionMatched, false);
  assert.equal(f.returned.preserved, 5); assert.match(wording(f), /positions of the other pieces remain unconfirmed/);
  assert.doesNotMatch(wording(f), /All 6 pieces kept/);
  const learn = await argumentsFor(retained(38)), changedPanels = retained(39);
  const changed = measureObservedActuatorReturn({ ...learn, after: await observe(changedPanels.publicAfter, changedPanels.evidence.afterRef),
    second: changedPanels.publicAfter.frame })!;
  assert.equal(changed.returned, null); assert.match(wording(changed), /position of the mark of the control remains unconfirmed/);
});

test('all five native completion returns require an actual old-board witness independently of the counter', async () => {
  for (const [a, ordinal] of [[29,9],[33,3],[64,9],[87,18],[119,54]] as const) {
    const args = await argumentsFor(retained(a)), valid = measureObservedActuatorReturn(args)!;
    assert.equal(valid.frameIndex, ordinal - 1); assert.equal(valid.returned?.matchesReference, true);
    assert.ok(wording(valid).includes(`visible example at frame ${ordinal}`));
    for (const frames of [[], [[]], [[[1]]]] as NativeRows[][]) {
      const missing = measureObservedActuatorReturn({ ...args, frames })!;
      assert.equal(missing.returned, null); assert.equal(missing.frameIndex, null);
      assert.match(wording(missing), /match of the visible example remains unconfirmed/);
      assert.match(wording(missing), /game recorded the completion of level/);
      assert.doesNotMatch(wording(missing), /positions of the pieces match|piece reached|piece moved/);
    }
  }
  const end = await argumentsFor(retained(29));
  assert.equal(measureObservedActuatorReturn({ ...end, frames: [end.second] })?.returned, null);
});

test('the reader remains compatible with frozen v1 records and rejects malformed before-marker evidence', async () => {
  const row = retained(17), args = await argumentsFor(row), f = measureObservedActuatorReturn(args)!;
  const read = (value: unknown) => readObservedActuatorReturn(value, args.before.observation_ref, args.after.observation_ref);
  assert.ok(read(row.baselineFacts)); assert.equal(read({ ...f, markerBefore: [1] }), undefined);
  assert.equal(read({ ...f, markerBefore: [-1, 1] }), undefined);
  assert.equal(read({ ...f, beforeRef: 'foreign' }), undefined);
  const selection = await argumentsFor(retained(34)), selected = measureObservedActuatorReturn(selection)!;
  assert.equal(readObservedActuatorReturn({ ...selected, markerBefore: [1, 1] }, selection.before.observation_ref, selection.after.observation_ref), undefined);
});

test('the native public bootstrap and 104 propose/record cycles keep every choice and acquisition, with explicit JSON tie evidence through split/hydrate', async () => {
  const family = createSicObservedActuatorArrangement();
  for (const row of fixture.publicBootstrap) {
    const before = await observe(row.publicBefore, row.evidence.beforeRef), after = await observe(row.publicAfter, row.evidence.afterRef);
    await family.observePublicOutcome!(before, after, { action_ref: `ACTION${row.command.id}`, data: row.command.data ?? {} },
      row.publicBefore.frame, row.publicAfter.frame, row.publicAfter.frames);
  }
  const tied: number[] = [];
  for (const row of fixture.records) {
    const args = await argumentsFor(row), proposed = await family.propose(args.before, args.first, [], 500);
    assert.ok(proposed, `native proposal A${row.action}`);
    const { arrangementComparison, ...sameChoice } = proposed.choice.kind === 'learn'
      ? { ...proposed.choice, arrangementComparison: undefined } : proposed.choice;
    assert.deepEqual(sameChoice, row.proposal.choice, `same native choice A${row.action}`);
    assert.deepEqual(proposed.memory, row.proposal.memory, `same acquired input A${row.action}`);
    assert.deepEqual(proposed.actions, [{ action_ref: `ACTION${row.command.id}`, data: row.command.data }]);
    const saved = splitNativeState({ proposal: proposed, family: family.state() }, `tria:${row.action}`);
    const hydrated = hydrateNativeState(saved.root, id => saved.fragments.find(fragment => fragment.id === id)) as unknown as {
      proposal: Proposal; family: NativeRecord };
    assert.deepEqual(hydrated.proposal, proposed); family.restore(hydrated.family);
    if (arrangementComparison) {
      tied.push(row.action);
      assert.equal(arrangementComparison.cost, proposed.choice.kind === 'learn' ? undefined : proposed.choice.arrangementClicks);
      assert.ok(arrangementComparison.firstDifference >= 0);
      assert.deepEqual(arrangementComparison.preferred.from, arrangementComparison.alternative.from);
      const a = arrangementComparison.preferred.to, b = arrangementComparison.alternative.to;
      assert.ok(a[1] - b[1] || a[0] - b[0]); assert.ok((a[1] - b[1] || a[0] - b[0]) < 0);
      const explanation = proposed.steps![0]!.resolutionExplanation!.choice!;
      assert.deepEqual(explanation.facts.arrangementComparison, arrangementComparison);
      const text = renderSentence(explanation.clause, row.publicBefore.palette);
      assert.match(text, /new comparison uses the current positions of the pieces/i);
      assert.match(text, /Each tied arrangement requires/);
      assert.match(text, /first piece with a different destination is the/);
      assert.doesNotMatch(text, /position of each piece before the destination/);
      if (row.action === 25) {
        const malformed = structuredClone(proposed) as unknown as { choice: { arrangementComparison: Record<string, unknown> } };
        malformed.choice.arrangementComparison.selectedFrom = undefined;
        assert.throws(() => splitNativeState({ proposal: malformed }, 'tria:undefined-comparison'), /explicit JSON/);
      }
      if (row.action === 111) {
        assert.deepEqual(arrangementComparison.preferred.from, [2, 7]);
        assert.deepEqual(arrangementComparison.selectedFrom, [8, 13]);
        assert.deepEqual(arrangementComparison.selectedPreferredDestination, [10, 5]);
        assert.deepEqual(arrangementComparison.selectedAlternativeDestination, retained(110).proposal.choice.goal);
        assert.match(text, /first piece with a different destination is the purple piece at row 8, column 3/);
        assert.match(text, /Its selected destination at row 6, column 9 precedes its competing destination at row 6, column 11/);
        assert.match(text, /competing route of the selected piece would reach the destination at row 6, column 9/);
      }
    } else if (proposed.choice.kind !== 'learn') {
      assert.equal(Object.hasOwn(proposed.choice, 'arrangementComparison'), false);
      assert.equal(Object.hasOwn(proposed.steps![0]!.resolutionExplanation!.choice!.facts, 'arrangementComparison'), false);
    }
    const beforeState = structuredClone(family.state());
    const record = await family.record(args.before, args.after, proposed.actions[0]!, args.first, args.second, hydrated.proposal, 0, args.frames);
    assert.deepEqual(family.state().state, args.after.levels_completed > args.before.levels_completed ? beforeState.state : row.baselineState.state,
      `same acquired output A${row.action}`);
    if (args.after.levels_completed > args.before.levels_completed) assert.deepEqual(family.state().witness, row.baselineState.witness);
    assert.equal(record.reviewEvidence ?? null, row.baselineReviewEvidence);
    const afterSaved = splitNativeState({ record, family: family.state() }, `tria:after:${row.action}`);
    const afterHydrated = hydrateNativeState(afterSaved.root, id => afterSaved.fragments.find(fragment => fragment.id === id)) as unknown as {
      record: unknown; family: NativeRecord };
    assert.deepEqual(afterHydrated.record, record); family.restore(afterHydrated.family);
  }
  assert.deepEqual(tied, [25,26,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111]);
});
