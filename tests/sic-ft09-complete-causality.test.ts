import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { acceptsConstraint, extractFields, fieldConstraints, type ConstraintTable, type MeasuredField } from '../src/logos-engine/v6-field-constraints.ts';
import { actionFootprint, binaryChanges, readBinaryField, solveBinaryField, type BinaryField } from '../src/sic/binary-field-effects.ts';
import { fieldChoiceRationale, type FieldChoiceFacts } from '../src/sic/choice-field-rationale.ts';
import { choiceReasonClause, type CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import type { NativeResolution } from '../src/sic/native-resolution.ts';

const packet = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-next-source-acceptance.json', import.meta.url), 'utf8'));
// Historical source facts above remain archived. Current result composition is
// compared with its own independently captured F wording, not an older AST.
const nativeF = JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-f-editorial-source-proof.json.gz', import.meta.url))).toString());
const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-ft09-public-returns.json.gz', import.meta.url))).toString());
const examples = new Map<number, any>(packet.examples.map((row: any) => [row.sequence, row]));
const publicRows = new Map<number, any>(fixture.examples.map((row: any) => [row.sequence, row]));
const returnsByRef = new Map<string, any>(fixture.examples.map((row: any) => [row.receipt.nativeCheck.observationRef, row]));
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const plain = (value: unknown) => JSON.parse(JSON.stringify(value));
const sourceFields = new Map<number, Promise<{ fields: MeasuredField[]; binary: BinaryField | null; constraints: ConstraintTable }>>();
async function fieldsFor(sequence: number) {
  let retained = sourceFields.get(sequence);
  if (!retained) {
    retained = (async () => {
      const row = publicRows.get(sequence), example = examples.get(sequence), facts = example.choice.facts;
      const before = row.before, frame = before.frame;
      const observation = await measureNativeObservation({ frame_rows: frame, frame_hash: await publicFrameHash(frame), level: before.level,
        levels_completed: before.levelsCompleted, state: before.state, palette: before.palette,
        available_action_refs: before.availableActionIds.map((id: number) => `ACTION${id}`) }, sequence, 'complete-field-review');
      const fields = [...extractFields(observation, frame), ...extractFields(observation, frame, [3, 3])]
        .filter(field => equal(field.size, facts.alignment.cellSize) && equal(field.pitch, facts.alignment.pitch));
      const matches = fields.flatMap(field => {
        const binary = facts.binary ? readBinaryField(field, facts.alignment) : null;
        const constraints = binary?.constraints ?? fieldConstraints(field, facts.alignment);
        return constraints?.has(facts.address) && (!facts.binary || binary) ? [{ binary, constraints }] : [];
      });
      assert.ok(matches.length, `${sequence}: source field can be reconstructed from public pixels`);
      return { fields, ...matches[0]! };
    })();
    sourceFields.set(sequence, retained);
  }
  return retained;
}
const mismatchCount = (constraints: ConstraintTable, values?: Map<string, number>) => [...constraints]
  .filter(([address, constraint]) => !acceptsConstraint(constraint, values?.get(address) ?? constraint.actual)).length;
const planFor = (choice: CapturedChoiceRationale) => ({ family: 'sic_reconcile_observed_fields',
  resolutionEvidence: { choice, observations: [], alternatives: [] } }) as unknown as NativeResolution;

test('all retained FT09 correspondence facts and learned successors resolve to their actual public observations', async () => {
  assert.equal(fixture.sourceSha, packet.sourceSha); assert.equal(fixture.sourceDirty, false);
  assert.deepEqual(fixture.sourceJournal, { member: 'candidate.jsonl.audit.jsonl', ...packet.files['candidate.jsonl.audit.jsonl'] });
  assert.equal(publicRows.size, 75);
  for (const [sequence, example] of examples) {
    const row = publicRows.get(sequence), facts = example.choice.facts as FieldChoiceFacts & { address: string };
    assert.deepEqual(row.location, { member: example.locations.detail.member, offset: example.locations.detail.offset,
      bytes: example.locations.detail.bytes, sha256: example.locations.detail.sha256 });
    const { constraints, binary } = await fieldsFor(sequence);
    const observedVotes = binary ? actionFootprint(binary, binary.controls.find(control => control.address === facts.address)!)
      .flatMap(control => constraints.get(control.address)?.correspondences ?? []) : constraints.get(facts.address)!.correspondences;
    assert.deepEqual(plain(observedVotes), plain(facts.correspondences), `${sequence}: glyphs, references, relation and current cell facts`);
    assert.equal(constraints.get(facts.address)!.actual, facts.actual);
    for (const sample of facts.samples) {
      assert.ok(sample.ref && example.choice.evidence.includes(sample.ref), `${sequence}: successor cites its actual retained return`);
      const observed = returnsByRef.get(sample.ref!);
      assert.ok(observed && observed.sequence < sequence);
      const selected = examples.get(observed.sequence).choice.facts;
      assert.equal(sample.address, selected.address); assert.equal(sample.from, selected.actual);
      const [x, y] = sample.address.split(',').map(Number);
      assert.equal(observed.after.frame[y!][x!], sample.to);
    }
    if (!binary) {
      const constraint = constraints.get(facts.address)!;
      assert.equal(acceptsConstraint(constraint, facts.actual), false);
      assert.deepEqual(facts.allowed, [...constraint.eq].filter(color => acceptsConstraint(constraint, color)));
      assert.equal(facts.excludesActual, constraint.ne.has(facts.actual));
      if (facts.expected !== null) {
        assert.ok(facts.samples.length >= 2 && new Set(facts.samples.map(sample => sample.address)).size === facts.samples.length);
        assert.ok(facts.samples.every(sample => sample.from === facts.actual && sample.to === facts.expected));
        assert.equal(acceptsConstraint(constraint, facts.expected), !facts.intermediate);
      }
    } else {
      assert.equal(facts.binary!.constraintCount, constraints.size);
      assert.equal(facts.binary!.mismatchesBefore, mismatchCount(constraints), `${sequence}: actual pre-command mismatch count`);
      const changes = binaryChanges(binary, binary.controls.find(control => control.address === facts.address)!);
      assert.deepEqual(plain(changes), plain(facts.binary!.changes));
      const projected = new Map<string, number>(changes.map(change => [change.box.slice(0, 2).join(','), change.to]));
      assert.equal(facts.binary!.mismatchesAfter, mismatchCount(constraints, projected), `${sequence}: expected post-command mismatch count`);
      if (facts.expected !== null) {
        const ref = facts.binary!.effectEvidence;
        assert.ok(ref && example.choice.evidence.includes(ref));
        const observed = returnsByRef.get(ref!);
        assert.ok(observed && observed.sequence < sequence);
        assert.equal(examples.get(observed.sequence).choice.facts.binary.effect, facts.binary!.effect);
      }
    }
  }
});

test('every grouped comparison and omitted-control explanation refers to the actual committed planning state', async () => {
  for (const [sequence, example] of examples) {
    const facts = example.choice.facts as FieldChoiceFacts & { address: string };
    if (!facts.binary) continue;
    const origin = sequence - example.choice.capturedAt.stepIndex;
    const binary = (await fieldsFor(origin)).binary!;
    let compared: unknown;
    const selected = solveBinaryField(binary, value => { compared = value; });
    assert.ok(selected);
    assert.deepEqual(plain(compared), plain(facts.binary.comparison), `${sequence}: compared combinations at the start of the committed prefix`);
    assert.deepEqual(selected.map(control => control.address), facts.binary.selectedControls);
    const all = new Map<string, number>();
    for (const control of selected) for (const change of binaryChanges(binary, control, all)) all.set(change.box.slice(0, 2).join(','), change.to);
    assert.equal(mismatchCount(binary.constraints, all), 0);
    const omitted = new Map(all), control = binary.controls.find(control => control.address === facts.address)!;
    for (const change of binaryChanges(binary, control, all)) omitted.set(change.box.slice(0, 2).join(','), change.to);
    assert.equal(mismatchCount(binary.constraints, omitted), facts.binary.omittedControlMismatches);
    assert.ok(facts.binary.omittedControlMismatches > 0);
  }
});

test('every FT09 observed clause is reconstructed from the acquired public return independently of Why and Check', () => {
  assert.equal(nativeF.sourceSha, '4f9d2632957dfafcb9752a870435ca91d6ac4bc4');
  assert.equal(nativeF.sourceDirty, false);
  for (const example of nativeF.examples) {
    const sequence = example.sequence;
    assert.equal(example.machineChecks.commandAndReturnMatchBaseline, true);
    const row = publicRows.get(sequence), won = row.after.levelsCompleted > row.before.levelsCompleted;
    assert.equal(createHash('sha256').update(JSON.stringify(row.before)).digest('hex'), example.publicBeforeSha256);
    assert.equal(createHash('sha256').update(JSON.stringify(row.after)).digest('hex'), example.publicAfterSha256);
    const actual = projectResolutionReasoning(example.receipt, planFor(example.choice), won,
      { before: row.before.frame, after: row.after.frame, frames: row.after.frames })!;
    assert.deepEqual(plain(actual.why), plain(choiceReasonClause(example.choice)), `${sequence}: original pre-command reason`);
    assert.deepEqual(plain(actual.expected), plain(example.expectedClause), `${sequence}: original prediction`);
    assert.deepEqual(plain(actual.finding), plain(example.resultClause), `${sequence}: actual observed return`);
    let changed;
    if (won) {
      const incomplete = { ...example.receipt, toLevel: example.receipt.fromLevel, nativeCheck: { ...example.receipt.nativeCheck,
        matched: false, reason: 'counterexample_no_completion' } };
      changed = projectResolutionReasoning(incomplete, planFor(example.choice), false,
        { before: row.before.frame, after: row.before.frame })!;
    } else {
      const damaged = structuredClone(row.after.frame), [x, y] = example.choice.facts.fieldBox;
      damaged[y][x] = (damaged[y][x] + 1) % 16;
      changed = projectResolutionReasoning(example.receipt, planFor(example.choice), false,
        { before: row.before.frame, after: damaged })!;
      assert.match(resolutionSentence(changed.finding, row.before.palette, example.choice)!, /did not match the predicted footprint/);
    }
    assert.deepEqual(changed.why, actual.why); assert.deepEqual(changed.expected, actual.expected);
    assert.notDeepEqual(changed.finding, actual.finding, `${sequence}: altered return changes only the result channel`);
  }
});

test('each FT09 source branch changes its reason and expectation when its determining knowledge changes', () => {
  for (const [sequence, example] of examples) {
    const original = example.choice, facts: any = structuredClone(original.facts);
    const altered = structuredClone(facts);
    if (facts.binary) {
      altered.expected = facts.expected === null ? facts.binary.changes.find((change: any) => equal(change.box, facts.box))!.to : null;
      if (altered.expected === null) delete altered.binary.effectEvidence;
    } else if (facts.expected === null) {
      const desired = facts.allowed[0] ?? (facts.actual + 1) % 16;
      altered.expected = desired; altered.intermediate = false;
      altered.samples = [{ address: 'counterfactual-first', from: facts.actual, to: desired },
        { address: 'counterfactual-second', from: facts.actual, to: desired }];
    } else {
      altered.expected = null; altered.intermediate = false; altered.samples = facts.samples.slice(0, 1);
    }
    const alternative = fieldChoiceRationale({ ...altered, evidence: original.evidence });
    assert.notEqual(alternative.criterion, original.criterion, `${sequence}: knowledge changes the decision criterion`);
    assert.notDeepEqual(alternative.clause, original.clause, `${sequence}: determining fact changes Why`);
    assert.notDeepEqual(alternative.expected, original.expected, `${sequence}: exploration differs from a predicted known effect`);
    const before = resolutionSentence(original.expected, example.palette, original)!;
    const after = resolutionSentence(alternative.expected, example.palette)!;
    assert.match(facts.expected === null ? before : after, /Check whether/);
    assert.match(facts.expected === null ? after : before, /Check that/);
  }
});
