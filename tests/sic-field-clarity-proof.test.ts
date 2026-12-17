import test from 'node:test';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { action, color, hasBoundWording, isReasoningClause, noun, renderSentence, site, termList } from '../src/sic/reasoning-english.ts';
import { captureChoiceRationale, choiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { fieldChoiceRationale, fieldExplanationContext } from '../src/sic/choice-field-rationale.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { explanationClauseShapeSha256 } from '../src/sic/resolution-explanation-migration.ts';
import { choiceClauseShapeSha256 } from '../scripts/sic-choice-rationale-review.mjs';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { extractFields, acceptsConstraint } from '../src/logos-engine/v6-field-constraints.ts';
import { binaryChanges, readBinaryField } from '../src/sic/binary-field-effects.ts';

const historical = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-next-source-acceptance.json', import.meta.url), 'utf8'));
const publicRows = new Map<number, any>(JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-ft09-public-returns.json.gz', import.meta.url))).toString()).examples
  .map((row: any) => [row.sequence, row]));
const folder = mkdtempSync(join(tmpdir(), 'sic-field-clarity-'));
let replay: any;
try {
  const destination = join(folder, 'replay.json');
  execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/sic-ft09-clarity-prefix-review.mjs', import.meta.url)), destination],
    { cwd: new URL('..', import.meta.url), stdio: 'pipe' });
  replay = JSON.parse(readFileSync(destination, 'utf8'));
} finally { rmSync(folder, { recursive: true, force: true }); }
const bySequence = new Map<number, any>(replay.examples.map((row: any) => [row.sequence, row]));

test('the actual native selector preserves all seventy-five commands and transports the measured alignment receipt', () => {
  assert.equal(replay.examples.length, 75); assert.equal(replay.commandAndDecisionFactsIdentical, true);
  assert.equal(replay.allReturnsAdmitOriginalPrefix, true);
  const initial = bySequence.get(1).choice.facts.alignment.proof;
  assert.equal(initial.sourceRef, historical.examples[0].choice.capturedAt.observationRef);
  assert.deepEqual({ ...initial, sourceRef: undefined }, { sourceRef: undefined, sourceLevel: 1, windowCount: 4,
    correct: 28, checks: 32, perfectPatterns: 3, baselineCorrect: 20, equivalentFits: 1 });
  for (const row of replay.examples) {
    assert.deepEqual(row.choice.facts.alignment.proof, initial);
    assert.ok(row.choice.evidence.includes(initial.sourceRef));
    assert.doesNotMatch(row.phrases.reason, /and The|28 of 32|lowest count of the clicks|before the reuse/);
  }
  for (let sequence = 46; sequence <= 61; sequence++) {
    const binary = bySequence.get(sequence).choice.facts.binary;
    assert.equal(binary.mismatchesBefore, 63 - sequence); assert.equal(binary.mismatchesAfter, 62 - sequence);
  }
});

test('every temporary regression and its restoration are independently predicted from the pre-command public field', async () => {
  let checked = 0;
  for (const row of replay.examples) {
    const facts = row.choice.facts, tradeoffs = facts.binary?.tradeoffs;
    if (!tradeoffs?.length) continue;
    const before = publicRows.get(row.sequence).before, ref = row.choice.capturedAt.observationRef;
    const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:/.exec(ref)!;
    const observation = await measureNativeObservation({ frame_rows: before.frame, frame_hash: await publicFrameHash(before.frame),
      level: before.level, levels_completed: before.levelsCompleted, state: before.state, palette: before.palette,
      available_action_refs: before.availableActionIds.map((id: number) => 'ACTION' + id) }, Number(parts[3]), parts[1]);
    const options = [...extractFields(observation, before.frame), ...extractFields(observation, before.frame, [3, 3])]
      .filter(field => JSON.stringify(field.pitch) === JSON.stringify(facts.alignment.pitch))
      .map(field => readBinaryField(field, facts.alignment)).filter(Boolean);
    const binary = options.find(field => field!.controls.some(control => control.address === facts.address))!;
    assert.ok(binary);
    const afterClick = new Map<string, number>(facts.binary.changes.map((change: any) => [change.box.slice(0, 2).join(','), change.to]));
    for (const tradeoff of tradeoffs) {
      const address = tradeoff.box.slice(0, 2).join(','), constraint = binary.constraints.get(address)!;
      assert.ok(acceptsConstraint(constraint, tradeoff.from)); assert.equal(acceptsConstraint(constraint, tradeoff.to), false);
      const repair = tradeoff.restoration; assert.ok(repair);
      const control = binary.controls.find(control => control.address === repair.controlBox.slice(0, 2).join(','))!;
      assert.ok(control); assert.ok(facts.binary.selectedControls.includes(control.address));
      const changes = binaryChanges(binary, control, afterClick), restored = changes.find(change => change.box.slice(0, 2).join(',') === address)!;
      assert.ok(restored); assert.equal(restored.from, repair.from); assert.equal(restored.to, repair.to);
      assert.ok(acceptsConstraint(constraint, restored.to));
      assert.equal(repair.affectsOnlyRestoredCell, changes.length === 1);
      for (const preserved of repair.preserved) {
        const key = preserved.box.slice(0, 2).join(',');
        assert.equal(changes.some(change => change.box.slice(0, 2).join(',') === key), false);
        assert.equal(afterClick.get(key), preserved.to);
        assert.ok(acceptsConstraint(binary.constraints.get(key)!, preserved.to));
      }
      checked++;
    }
  }
  assert.ok(checked >= 12);
  for (const [sequence, restore] of [[63, [44, 30, 49, 35]], [66, [12, 22, 17, 27]]] as const) {
    const row = bySequence.get(sequence);
    assert.deepEqual(row.choice.facts.binary.tradeoffs[0].restoration.controlBox, restore);
    assert.match(row.phrases.reason, /restore this cell to yellow, while the selected cell would stay green/);
  }
  assert.equal((bySequence.get(42).phrases.reason.match(/would restore/g) ?? []).length, 1, 'equivalent temporary regressions form one readable explanation');
});

test('changing restoration facts changes the explanation and never rewrites a captured prediction from a later return', () => {
  for (const sequence of [42, 44, 63, 66]) {
    const row = bySequence.get(sequence), changed = structuredClone(row.choice.facts);
    delete changed.binary.tradeoffs[0].restoration;
    const different = fieldChoiceRationale({ ...changed, evidence: row.choice.evidence });
    assert.notDeepEqual(different.clause, fieldChoiceRationale({ ...row.choice.facts, evidence: row.choice.evidence }).clause);
    assert.match(renderSentence(different.clause, row.palette), /lacks a verified repair/);
    const returned = publicRows.get(sequence), damaged = structuredClone(returned.after.frame);
    const [x, y] = row.choice.facts.fieldBox; damaged[y][x] = (damaged[y][x] + 1) % 16;
    const plan: any = { resolutionEvidence: { choice: row.choice, observations: [], alternatives: [] } };
    const actual = projectResolutionReasoning(returned.receipt, plan, false, { before: returned.before.frame, after: returned.after.frame })!;
    const refuted = projectResolutionReasoning(returned.receipt, plan, false, { before: returned.before.frame, after: damaged })!;
    assert.deepEqual(actual.why, refuted.why); assert.deepEqual(actual.expected, refuted.expected);
    assert.match(renderSentence(refuted.finding, row.palette), /did not match the predicted footprint/);
  }
});

test('command-return references use the actual public action count rather than observation revisions', () => {
  const ref = (revision: number) => `session:epoch:2:revision:${revision}:frame:0123456789abcdef`;
  const raw = choiceRationale('fixture', action('confirm', { subject: noun('test', { modifier: 'earlier', evidenceActionRef: ref(100) }),
    object: noun('effect'), tense: 'past' }), { measured: true }, [ref(100)]);
  const captured = captureChoiceRationale(raw, { observationRef: ref(100), sequence: 17, level: 2, stepIndex: 0 })!;
  assert.equal(renderSentence(captured.clause), 'Action 17 confirmed the effect.');
  assert.deepEqual(captureChoiceRationale(captured, captured.capturedAt), captured);
  assert.equal(captureChoiceRationale({ ...raw, evidence: [ref(99)] }, captured.capturedAt), undefined);
  assert.equal(captureChoiceRationale(raw, { ...captured.capturedAt, observationRef: ref(99) }), undefined);
  assert.match(bySequence.get(64).phrases.reason, /Action 63 confirmed the effect/);
  const older = { ...raw, evidence: [ref(99)], clause: action('confirm', { subject: noun('test', { modifier: 'earlier', evidenceActionRef: ref(99) }), object: noun('effect') }) };
  assert.equal(renderSentence(captureChoiceRationale(older, captured.capturedAt)!.clause), 'The earlier test confirms the effect.');
  assert.equal(explanationClauseShapeSha256(raw.clause), explanationClauseShapeSha256({ ...raw.clause,
    subject: noun('test', { modifier: 'earlier', evidenceActionRef: ref(200) }) }));
  assert.equal(choiceClauseShapeSha256(raw.clause), explanationClauseShapeSha256(raw.clause));
});

test('new grammar keeps historical clauses verbatim and closes its new structured terms against malformed data', () => {
  for (const row of historical.examples) {
    assert.equal(renderSentence(choiceReasonClause(row.choice), row.palette), row.phrases.reason);
    assert.equal(renderSentence(row.expectedClause, row.palette), row.phrases.expectation);
    assert.equal(renderSentence(row.resultClause, row.palette), row.phrases.result);
  }
  const palette = ['#ffffff', '#000000', '#ff0000'];
  const listed = action('be', { subject: termList(noun('cell', { location: site(2, 1) }), noun('cell', { location: site(3, 1) }),
    noun('cell', { location: site(4, 1) })), object: color(2), tense: 'past' });
  assert.equal(renderSentence(listed, palette), 'The cell at row 1, column 2, the cell at row 1, column 3, and the cell at row 1, column 4 were red.');
  assert.ok(isReasoningClause(listed)); assert.ok(hasBoundWording(listed, palette));
  assert.equal(isReasoningClause({ ...listed, subject: { kind: 'list', items: [] } }), false);
  assert.equal(isReasoningClause({ ...listed, object: { kind: 'color', ink: Infinity } }), false);
  assert.equal(isReasoningClause(action('be', { subject: { ...noun('cell'), relativeTo: { anchor: noun('pattern'), dx: NaN, dy: 1, unit: 'cell' } } as any })), false);
  assert.equal(isReasoningClause({ ...listed, content: 'unbound prose' }), false);
});


test('a continuing repair cites its acquired first explanation and retains the new target, color and protected neighbor', () => {
  const first = bySequence.get(63), next = bySequence.get(64);
  const facts = { ...next.choice.facts, evidence: next.choice.evidence };
  const context = fieldExplanationContext(facts)!;
  assert.ok(context);
  assert.equal(context.sourceRef, first.choice.capturedAt.observationRef);
  assert.equal(context.returnRef, publicRows.get(63).receipt.nativeCheck.observationRef);
  assert.deepEqual(context.sourceClause, first.choice.clause);
  assert.match(next.phrases.reason, /^SIC continues the repair plan from action 63\./);
  assert.match(next.phrases.reason, /white square directly below the green center.*pixel \(24, 34\).*yellow cell at pixel \(24, 42\).*to match green/);
  assert.match(next.phrases.reason, /neighbor directly above the selected cell is a pattern.*should stay unchanged/);
  assert.match(next.phrases.reason, /Action 63 confirmed the effect.*reduce the mismatches from 12 cells to 11 cells/);
  assert.doesNotMatch(next.phrases.reason, /center of each small pattern|earlier plan|plan with 13 clicks|satisfy 22 requirements/);
  assert.ok(next.phrases.reason.split(/\s+/).length < first.phrases.reason.split(/\s+/).length);
  assert.deepEqual(next.expectedClause, fieldChoiceRationale({ ...facts, explanationContext: undefined }).expected,
    'narrative context cannot change the pre-command prediction');
  for (const sequence of [1, 5, 12, 26, 42, 43, 63]) {
    const row = bySequence.get(sequence);
    assert.equal(fieldExplanationContext({ ...row.choice.facts, evidence: row.choice.evidence }), undefined,
      `${sequence}: a new level or an unmeasured control type reintroduces the context`);
    assert.match(row.phrases.reason, /center of each small pattern/);
  }
  for (const sequence of [42, 43]) assert.match(bySequence.get(sequence).phrases.reason, /fewest clicks among 2 compared combinations/,
    'the first explanation retains the actual distinguishing plan criterion before later steps omit it');
  assert.match(bySequence.get(2).phrases.reason, /^SIC uses the alignment from action 1\./,
    'the second measurement can reuse the alignment while explicitly repeating the unknown effect test');
  assert.match(bySequence.get(2).phrases.reason, /tests a second cell.*Reuse of this effect requires the same change at 2 distinct cells/);
});

test('missing earlier words, unavailable returns and changed field plans restore the full explanation', () => {
  const row = bySequence.get(64), original = { ...structuredClone(row.choice.facts), evidence: [...row.choice.evidence] };
  const alterations = [
    (facts: any) => { delete facts.explanationContext; },
    (facts: any) => { delete facts.explanationContext.sourceClause; },
    (facts: any) => { facts.evidence = facts.evidence.filter((ref: string) => ref !== facts.explanationContext.sourceRef); },
    (facts: any) => { facts.explanationContext.returnRef = facts.explanationContext.returnRef.replace(':revision:64:', ':revision:999:'); },
    (facts: any) => { facts.explanationContext.sourceRef = facts.explanationContext.sourceRef.replace(':epoch:6:', ':epoch:5:'); },
    (facts: any) => { facts.fieldBox[0] += 1; },
    (facts: any) => { facts.alignment.orientation = (facts.alignment.orientation + 1) % 8; },
    (facts: any) => { facts.binary.selectedControls.push('999,999'); },
    (facts: any) => { facts.binary.constraintCount += 1; },
  ];
  for (const alter of alterations) {
    const facts = structuredClone(original); alter(facts);
    assert.equal(fieldExplanationContext(facts), undefined);
    const choice = fieldChoiceRationale(facts), text = renderSentence(choice.clause, row.palette);
    assert.match(text, /center of each small pattern/);
    assert.match(text, /earlier repair plan/);
    assert.doesNotMatch(text, /continues the repair plan from/);
    assert.deepEqual(choice.expected, fieldChoiceRationale(original).expected);
  }
});

test('marked positions distinguish real cells, protected patterns, blank space and the field boundary from public pixels', () => {
  const expected = new Map([[63, 'cell'], [64, 'pattern'], [65, 'empty'], [73, 'empty'], [74, 'empty'], [75, 'outside_field']]);
  for (const [sequence, kind] of expected) {
    const row = bySequence.get(sequence)!, facts = row.choice.facts;
    const occupant = facts.binary.neighbors[0];
    assert.equal(occupant.kind, kind);
    assert.deepEqual(occupant.offset, [0, -1]);
    const before = publicRows.get(sequence).before.frame;
    if (kind === 'empty') {
      const [x0, y0, x1, y1] = occupant.box;
      const inks = new Set(before.slice(y0, y1 + 1).flatMap((line: number[]) => line.slice(x0, x1 + 1)));
      assert.equal(inks.size, 1, `${sequence}: the retained public position is actually blank`);
      assert.match(row.phrases.reason, /position directly above the selected cell is empty/);
      assert.doesNotMatch(row.phrases.reason, /toward the cell directly above/);
    } else if (kind === 'pattern') {
      assert.ok(facts.correspondences.some((vote: any) => vote.sourceBox[0] === occupant.box[0] && vote.sourceBox[1] === occupant.box[1]));
      assert.match(row.phrases.reason, /is a pattern, so this pattern should stay unchanged/);
    } else if (kind === 'outside_field') {
      assert.ok((occupant.box[1] + occupant.box[3]) / 2 < facts.fieldBox[1]);
      assert.match(row.phrases.reason, /position directly above the selected cell is outside the field/);
    }
  }
});

test('changing a retained occupant withdraws the corresponding visual claim without changing the predicted footprint', () => {
  const row = bySequence.get(65), facts = { ...structuredClone(row.choice.facts), evidence: row.choice.evidence };
  const before = fieldChoiceRationale(facts);
  facts.binary.neighbors[0].kind = 'unclassified';
  const after = fieldChoiceRationale(facts);
  assert.doesNotMatch(renderSentence(after.clause, row.palette), /is empty/);
  assert.match(renderSentence(after.clause, row.palette), /did not identify a cell/);
  assert.deepEqual(after.expected, before.expected, 'descriptive occupant evidence cannot rewrite the measured effect or the choice');
});

test('binary repairs preserve each distinct color requirement and lead the first experiment with its purpose', () => {
  for (const sequence of [48, 60]) {
    const row = bySequence.get(sequence);
    assert.match(row.phrases.reason, /differ from green/);
    assert.match(row.phrases.reason, /selected green cell to match purple/);
    assert.doesNotMatch(row.phrases.reason, /additional requirements/);
  }
  assert.match(bySequence.get(67).phrases.reason, /white squares of the patterns.*require the yellow cell directly above the selected cell to match green/);
  assert.match(bySequence.get(63).phrases.reason, /^SIC tests the yellow cell at pixel \(48, 42\) before the planned repair to verify the predicted change of 2 cells\./);
  assert.match(bySequence.get(63).phrases.reason, /effect of this click is unknown/);
});
