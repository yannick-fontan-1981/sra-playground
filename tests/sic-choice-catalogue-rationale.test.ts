import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createSicCatalogueComparison } from '../src/sic/catalogue-comparison.ts';
import type { CatalogueSlot, SlottedCatalogue } from '../src/sic/catalogue-slots.ts';
import type { JointCatalogue, JointCatalogueAction } from '../src/sic/joint-catalogue-views.ts';
import { catalogueDisplayWitness, singleCatalogueRationale, jointCatalogueRationale, type SingleCatalogueSelection } from '../src/sic/choice-catalogue-rationale.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const palette = ['#000000', '#ffffff', '#ff0000', '#00ff00'];
const ref = (revision: number) => 'catalogue:epoch:1:revision:' + revision + ':frame:0123456789abcdef';
const slot = (left: number, mask: NativePoint[]): CatalogueSlot =>
  ({ bbox: [left, 24, left + 4, 29], point: [left + 2, 26], mask, extent: [2, 2] });
const slots = [slot(2, [[0, 0], [0, 1]]), slot(10, [[0, 0], [1, 1]]), slot(18, [[0, 0], [1, 0], [0, 1]])];
const scene: SlottedCatalogue = { field: [1, 6, 26, 21], palette: 2, background: 1, selectedCard: null, cards: slots,
  controls: [{ palette: 2, bbox: [6, 2, 8, 4], point: [7, 3] }, { palette: 3, bbox: [17, 2, 19, 4], point: [18, 3] }] };
const rows = Array.from({ length: 32 }, () => Array<number>(32).fill(1));
rows[9]![6] = rows[10]![6] = 2;
rows[9]![18] = rows[10]![18] = 3;
const selected: SingleCatalogueSelection = { strategy: 'seek_distinguishing_view', command: { action_ref: 'ACTION3', data: {} },
  target: null, candidates: [0, 1, 2], backgrounds: [], submitted: [], knownViews: [],
  directionOrder: ['ACTION3', 'ACTION4'], selectorOrder: [2, 3], retainedCandidates: null };
const explain = (choice: ChoiceRationale) => ({ why: renderSentence(choice.clause, palette),
  check: renderSentence(choice.expected!, palette) });
const single = (change: Partial<SingleCatalogueSelection> = {}) =>
  singleCatalogueRationale(scene, rows, { ...selected, ...change }, [ref(2)])!;

test('catalogue discovery distinguishes an unknown background from a reused view', () => {
  const first = single(), reused = single({ knownViews: ['ACTION3'], backgrounds: [1] });
  assert.match(explain(first).why, /color of the empty space is unconfirmed/);
  assert.match(explain(first).why, /test order ranks Left first among 2 untried directions/);
  assert.match(explain(first).why, /red shape at pixel \(7, 10\)/);
  assert.match(explain(reused).why, /Left changed the view in an earlier test/);
  assert.doesNotMatch(explain(reused).why, /exposed the empty space/, 'A retained changed view does not prove an earlier empty-space exposure');
  assert.match(explain(first).why, /empty pixels may exclude a card/);
  assert.doesNotMatch(explain(reused).why, /unconfirmed|untried/);
  assert.match(explain(first).check, /cards stay unchanged/);
  assert.equal(singleCatalogueRationale(scene, rows, { ...selected, directionOrder: ['ACTION4'] }, [ref(2)]), undefined);
});

test('unique-card submission preserves its location, positive fit and measured empty space', () => {
  const chosen = single({ strategy: 'test_unique_catalogue_match', command: { action_ref: 'ACTION6', data: { x: 20, y: 26 } },
    target: 2, candidates: [2], backgrounds: [1] });
  assert.match(explain(chosen).why, /rightmost red card at pixel \(21, 27\).*unique match/);
  assert.match(explain(chosen).why, /covers both visible red pixels/);
  assert.match(explain(chosen).why, /does not cover the empty pixels/);
  assert.match(explain(chosen).why, /No other card fits the retained views/);
  assert.match(explain(chosen).check, /game marks.*card.*or SIC completes the level/);
  assert.equal(singleCatalogueRationale(scene, rows, { ...selected, strategy: 'test_unique_catalogue_match',
    candidates: [2], backgrounds: [] }, [ref(2)]), undefined, 'An unconfirmed background cannot be narrated as a proved unique fit');
  const before = structuredClone(chosen);
  rows[9]![6] = 1;
  try { assert.deepEqual(chosen, before, 'The certificate must not retain mutable future frame references'); }
  finally { rows[9]![6] = 2; }
});

test('changing subject locates the new selector and checks selection without predicting translation', () => {
  const changed = single({ strategy: 'change_catalogue_subject', command: { action_ref: 'ACTION6', data: { x: 18, y: 3 } },
    target: 3, submitted: [2], selectorOrder: [3] });
  assert.match(explain(changed).why, /submission of the red card/);
  assert.match(explain(changed).why, /green control at pixel \(19, 4\)/);
  assert.match(explain(changed).why, /Click at pixel \(19, 4\) can open the green cards/);
  assert.match(explain(changed).check, /shows the green cards while the visible shapes stay in place/);
  assert.doesNotMatch(explain(changed).check, /shift|move/);
});

const local: JointCatalogue = { epoch: 1, lastRef: ref(2), step: null, tried: [], evidence: [ref(1)], submitted: [], stopped: false,
  subjects: [
    { palette: 2, origin: [6, 9], scale: 1, cards: slots, options: [{ card: 0, above: 0 }, { card: 1, above: 2 }] },
    { palette: 3, origin: [18, 9], scale: 1, cards: slots, options: [{ card: 0, above: 0 }, { card: 1, above: 0 }] },
  ] };
const preview = { gain: 1, shifts: 2, revealed: [3], direction: 'right' as const };
const context = { available: ['ACTION3', 'ACTION4', 'ACTION6'], remaining: 10 };
const joint = (state: JointCatalogue, display: SlottedCatalogue, choice: JointCatalogueAction) =>
  jointCatalogueRationale(state, display, choice, rows, context, [ref(2), ref(1)])!;

test('selecting a shape for information is distinct from executing its first shift', () => {
  const selecting = joint(local, { ...scene, palette: 3 }, { kind: 'select', palette: 2,
    action: { action_ref: 'ACTION6', data: { x: 7, y: 3 } }, box: scene.controls[0]!.bbox, preview });
  const moving = joint(local, scene, { kind: 'move', palette: 2, action: { action_ref: 'ACTION4', data: {} },
    box: [6, 9, 7, 10], preview });
  assert.equal(selecting.criterion, 'catalogue.joint.select_before_projected_shift');
  assert.match(explain(selecting).why, /rightward shift of the red shape.*requires the selection of the red control at pixel \(8, 4\)/);
  assert.match(explain(selecting).why, /should open the red cards/);
  assert.match(explain(selecting).why, /cost of 3 commands includes 1 selection and 2 shifts/);
  const longer = joint(local, { ...scene, palette: 3 }, { kind: 'select', palette: 2,
    action: { action_ref: 'ACTION6', data: { x: 7, y: 3 } }, box: scene.controls[0]!.bbox,
    preview: { ...preview, shifts: 3 } });
  assert.match(explain(longer).why, /may exclude 1 arrangement after 3 shifts/);
  assert.match(explain(longer).why, /cost of 4 commands includes 1 selection and 3 shifts/);
  assert.equal(explain(longer).check, explain(selecting).check);
  assert.doesNotMatch(explain(moving).why, /1 selection|should open/);
  assert.match(explain(selecting).check, /visible shapes stay in place/);
  assert.equal(moving.criterion, 'catalogue.joint.test_projected_shift');
  assert.match(explain(moving).why, /Right tests the next shift/);
  assert.match(explain(moving).why, /may exclude 1 arrangement after 2 shifts/);
  assert.match(explain(moving).why, /This command tests 1 shift/);
  assert.match(explain(moving).why, /size of the shift remains unconfirmed/);
  assert.match(explain(moving).check, /Measure the displacement/);
  for (const choice of [selecting, moving]) {
    assert.ok(isReasoningClause(choice.clause), 'The projected-view branch must use the closed shared grammar');
    assert.ok(isReasoningClause(choice.expected));
    assert.ok(captureChoiceRationale(choice, { observationRef: ref(2), sequence: 1, level: 1, stepIndex: 0 }));
  }
  assert.equal((selecting.facts.projection as any).commandCost, 3);
  assert.equal((moving.facts.projection as any).commandCost, 2);
  assert.equal((moving.facts.projection as any).strideBasis, 'shape_scale_hypothesis');
});

test('a measured stride checks immediate displacement without presenting the hidden origin as a visible anchor', () => {
  const moving = joint({ ...local, step: 3 }, scene, { kind: 'move', palette: 2, action: { action_ref: 'ACTION4', data: {} },
    box: [6, 9, 7, 10], preview });
  assert.match(explain(moving).check, /red shape at pixel \(7, 10\) moves 3 pixels toward the rightmost edge/);
  assert.doesNotMatch(explain(moving).check, /from pixel|moves 6 pixels/);
  assert.deepEqual((moving.facts.projection as any).next, [9, 9]);
  assert.deepEqual((moving.facts.projection as any).projected, [12, 9]);
  const hiddenOrigin = { ...local, step: 2, subjects: local.subjects.map(subject =>
    subject.palette === 2 ? { ...subject, origin: [4, 8] as NativePoint } : subject) };
  const hidden = joint(hiddenOrigin, scene, { kind: 'move', palette: 2, action: { action_ref: 'ACTION4', data: {} },
    box: [4, 8, 5, 9], preview });
  assert.match(explain(hidden).check, /shape at pixel \(7, 10\) moves 2 pixels/);
  assert.doesNotMatch(explain(hidden).check, /pixel \(5, 9\)/);
  assert.deepEqual((hidden.facts.projection as any).from, [4, 8], 'The hidden model origin remains in facts, not the visible locator');
});

test('the immediate check keeps the remaining shifts explicit even when Why is hidden', () => {
  for (const shifts of [2, 3]) {
    const value = joint({ ...local, step: 3 }, scene, { kind: 'move', palette: 2,
      action: { action_ref: 'ACTION4', data: {} }, box: [6, 9, 7, 10], preview: { ...preview, shifts } });
    const check = explain(value).check;
    assert.match(check, /moves 3 pixels toward the rightmost edge/);
    assert.ok(check.includes('The projected view requires ' + shifts + ' shifts.'));
    assert.match(check, /This command tests 1 shift/);
    assert.deepEqual((value.facts.projection as any).next, [9, 9]);
    assert.deepEqual((value.facts.projection as any).projected, [6 + 3 * shifts, 9]);
  }
  const final = joint({ ...local, step: 3 }, scene, { kind: 'move', palette: 2,
    action: { action_ref: 'ACTION4', data: {} }, box: [6, 9, 7, 10], preview: { ...preview, shifts: 1 } });
  assert.doesNotMatch(explain(final).check, /projected view requires|This command tests/);
});

test('opening unseen cards, opening identified cards and submitting are separate cases', () => {
  const select: JointCatalogueAction = { kind: 'select', palette: 2, action: { action_ref: 'ACTION6', data: { x: 7, y: 3 } },
    box: scene.controls[0]!.bbox };
  const unseen = joint({ ...local, subjects: local.subjects.slice(1) }, { ...scene, palette: 3 }, select);
  const unique = { ...local, subjects: local.subjects.map(subject => ({ ...subject, options: [{ card: 2, above: 0 }] })) };
  const beforeSubmit = joint(unique, { ...scene, palette: 3 }, select);
  const submit = joint(unique, scene, { kind: 'submit', palette: 2, action: { action_ref: 'ACTION6', data: { x: 20, y: 26 } },
    box: slots[2]!.bbox, card: 2 });
  assert.equal(unseen.criterion, 'catalogue.joint.read_unseen_cards');
  assert.match(explain(unseen).why, /SIC did not compare the red cards/);
  assert.match(explain(unseen).why, /to compare the possible arrangements of the visible shapes/);
  assert.equal(beforeSubmit.criterion, 'catalogue.joint.select_before_submission');
  assert.match(explain(beforeSubmit).why, /1 compatible card/);
  assert.equal(submit.criterion, 'catalogue.joint.submit_unique_card');
  assert.match(explain(submit).check, /game marks.*or SIC completes the level/);
  for (const choice of [unseen, beforeSubmit, submit]) {
    assert.ok(isReasoningClause(choice.clause));
    assert.ok(isReasoningClause(choice.expected));
    assert.ok(captureChoiceRationale(choice, { observationRef: ref(2), sequence: 1, level: 1, stepIndex: 0 }));
  }
});

test('visible anchors, selector identity and card masks are retained from the source display', () => {
  const display = catalogueDisplayWitness(scene, rows, [1]);
  assert.deepEqual(display.visible.find(subject => subject.palette === 2)?.pixels, [[6, 9], [6, 10]]);
  assert.deepEqual(display.controls, scene.controls);
  assert.deepEqual(display.cards, scene.cards);
  const changed = structuredClone(scene);
  changed.palette = 3;
  changed.cards[2]!.point = [23, 27];
  const value = singleCatalogueRationale(changed, rows, { ...selected, strategy: 'test_unique_catalogue_match', candidates: [2], backgrounds: [1],
    target: 3, command: { action_ref: 'ACTION6', data: { x: 23, y: 27 } } }, [ref(2)])!;
  assert.match(explain(value).why, /rightmost green card at pixel \(24, 28\)/);
  assert.equal((value.facts.display as any).palette, 3);
  assert.deepEqual((value.facts.selected as any).candidates, [2]);
  assert.equal(captureChoiceRationale({ ...value, evidence: [ref(3)] },
    { observationRef: ref(2), sequence: 1, level: 1, stepIndex: 0 }), undefined);
});

test('the retained public catalogue sequence binds each new rationale to its unchanged native command', async () => {
  const captured = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-catalogue-role-public.json.gz', import.meta.url))).toString());
  const family = createSicCatalogueComparison();
  const observation = async (board: any, revision: number) => measureNativeObservation({ frame_rows: board.frame,
    frame_hash: await publicFrameHash(board.frame), level: board.level, levels_completed: board.levelsCompleted,
    state: board.state, available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id),
  }, revision, 'catalogue-rationale-native');
  for (const [index, step] of captured.steps.slice(0, 5).entries()) {
    const before = await observation(step.before, index + 1), after = await observation(step.after, index + 2);
    const proposal = await family.propose(before, step.before.frame, [], 30);
    assert.ok(proposal);
    const issued = proposal.actions[0]!;
    assert.equal(issued.action_ref, 'ACTION' + step.command.id);
    if (step.command.data) {
      assert.ok(Math.abs(issued.data.x! - step.command.data.x) <= 1);
      assert.equal(issued.data.y, step.command.data.y);
    }
    const source = (proposal.steps?.[0]?.resolutionExplanation as any).choice as ChoiceRationale;
    assert.ok(source);
    assert.ok(isReasoningClause(source.clause));
    assert.ok(isReasoningClause(source.expected));
    const retained = JSON.stringify(source);
    const result = await family.record(before, after, issued, step.before.frame, step.after.frame, proposal, 0, [step.after.frame]);
    assert.equal(result.resolutionObservation?.schema, 'sic.catalogue-return.v1');
    assert.equal(result.resolutionObservation?.beforeRef, before.observation_ref);
    assert.equal(result.resolutionObservation?.afterRef, after.observation_ref);
    assert.equal(JSON.stringify(source), retained);
    if (after.levels_completed > before.levels_completed) {
      assert.equal(result.resolutionObservation?.physicalAcceptance, 'not_inferred_from_progress');
      assert.equal(result.resolutionObservation?.afterCandidates, null);
    }
  }
});
