import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicMaterialAssembly } from '../src/sic/material-assembly.ts';
import { materialAssemblyRationale, type AssemblyNarrativeContext } from '../src/sic/choice-material-assembly.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { ObservedInputDomain, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { typedMaterialRequests } from '../src/logos-engine/v6-typed-material-observation.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

type R = Record<string, any>;
const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-material-discovery-public.json.gz', import.meta.url))).toString()) as R;
const copy = <T>(x: T): T => structuredClone(x);
const offer = (family: ReturnType<typeof createSicMaterialAssembly>, packet: R) => family.propose(packet.observation,
  packet.packet.frame_rows, new ObservedInputDomain(4096).candidates(packet.observation), 100);
function context(proposal: R, packet: R): AssemblyNarrativeContext {
  const { local, choice, scene } = proposal;
  const shapes = local.filled.map(([l, t, r, b]: number[]) => [r! - l!, b! - t!]);
  return { ref: packet.observation.observation_ref, rows: packet.packet.frame_rows, scene, choice,
    marked: local.marked, replacement: local.replacement, selected: local.selected,
    selectionWitness: local.selectionWitness, filled: local.filled, deliveries: local.deliveries ?? [],
    requests: typedMaterialRequests(packet.packet.frame_rows, packet.observation, shapes)
      .filter(r => !local.filled.some((box: unknown) => JSON.stringify(box) === JSON.stringify(r.bbox))) as AssemblyNarrativeContext['requests'] };
}
function render(choice: R, packet: R, sequence: number) {
  const captured = captureChoiceRationale(choice, { observationRef: packet.observation.observation_ref,
    sequence: sequence - 1, level: packet.observation.level_epoch, stepIndex: 0 });
  assert.ok(captured);
  assert.ok(captured.expected, 'Check is a separately captured clause');
  return { Why: resolutionSentence(captured.clause, fixture.renderPalette, captured)!,
    Check: resolutionSentence(captured.expected, fixture.renderPalette, captured)! };
}

const family = createSicMaterialAssembly(), steps: R[] = [];
for (let index = 0; index < fixture.packets.length - 1; index++) {
  const before = fixture.packets[index], after = fixture.packets[index + 1], state = copy(family.state());
  const proposal = await offer(family, before);
  assert.ok(proposal, `actual producer offers action ${index + 1}`);
  assert.deepEqual(proposal.actions, [after.command], `public component action ${index + 1} stays unchanged`);
  assert.deepEqual(family.state(), state, 'explanation does not learn a future material effect during planning');
  const choice = proposal.steps![0]!.resolutionExplanation!.choice!;
  const finding = family.record(before.observation, after.observation, proposal.actions[0]!,
    before.packet.frame_rows, after.packet.frame_rows, proposal, 0, after.packet.frame_packet);
  steps.push({ before, after, state, proposal: copy(proposal), choice: copy(choice), finding, afterState: copy(family.state()) });
}

test('actual public selection, combination, release and delivery keep their distinct experiments and Checks', () => {
  assert.equal(steps.length, 28);
  const first = render(steps[0]!.choice, steps[0]!.before, 1);
  assert.match(first.Why, /leftmost order ranks the piece at pixel \(7, 49\) first among 4 uppermost pieces/);
  assert.match(first.Why, /Click at pixel \(7, 49\) tests the selection/);
  assert.doesNotMatch(first.Why, /combined|produced|selected piece/);
  assert.match(first.Check, /whether a mark appears around.*internal marks.*stay in place/);
  assert.match(first.Check, /piece at pixel \(42, 49\) stays at pixel \(42, 49\)/);
  const paired = render(steps[1]!.choice, steps[1]!.before, 2);
  assert.match(paired.Why, /Action 1 showed a mark around the piece at pixel \(7, 49\)/);
  assert.match(paired.Why, /finds 1 matching piece at pixel \(42, 49\)/);
  assert.match(paired.Why, /Each border contains 3 white pixels and 21 purple pixels/);
  assert.match(paired.Check, /piece at pixel \(7, 49\) and the piece at pixel \(42, 49\) disappear/);
  assert.match(paired.Check, /whether a new piece contains the internal marks of both pieces/);
  const opened = render(steps[2]!.choice, steps[2]!.before, 3);
  assert.match(opened.Why, /Action 2 showed the new piece at pixel \(17, 35\).*2 earlier pieces disappeared/);
  assert.match(opened.Why, /contains the internal marks of both pieces.*4 open frames.*tests the release/);
  assert.match(opened.Check, /whether the smaller pieces contain the internal marks/);
  const delivery = render(steps[4]!.choice, steps[4]!.before, 5);
  assert.match(delivery.Why, /Action 4 showed a mark around the piece at pixel \(13, 22\)/);
  assert.match(delivery.Why, /tests the delivery of the piece at pixel \(13, 22\) to the matching frame at pixel \(25, 8\)/);
  assert.match(delivery.Check, /internal marks of the piece at pixel \(13, 22\) disappear/);
  assert.match(delivery.Check, /same marks appear in the matching frame at pixel \(25, 8\)/);
  assert.equal(steps[1]!.finding.reviewEvidence, '2 pieces disappeared. A new piece contained the marks from each of them.');
  for (const step of steps) assert.doesNotThrow(() => splitNativeState({ choice: step.choice }, 'material-clarity'));
});

test('the current selected click, acquired marking witness and unique matching counts are necessary', () => {
  const step = steps[1]!, original = context(step.proposal, step.before), facts = step.choice.facts, refs = step.choice.evidence;
  assert.ok(materialAssemblyRationale(facts, refs, original));
  for (const change of [
    (c: AssemblyNarrativeContext) => { delete c.selectionWitness; },
    (c: AssemblyNarrativeContext) => { c.selectionWitness!.pieceId = 'another-piece'; },
    (c: AssemblyNarrativeContext) => { c.choice.piece = { ...c.choice.piece, point: [40, 48] }; },
    (c: AssemblyNarrativeContext) => { c.selectionWitness!.afterRef = c.selectionWitness!.beforeRef; },
  ]) {
    const altered = copy(original); change(altered);
    assert.equal(materialAssemblyRationale(facts, refs, altered), undefined);
  }
  assert.equal(materialAssemblyRationale(facts, refs.filter((ref: string) => ref !== original.selectionWitness!.beforeRef), original), undefined);
  const twoPartners = copy(original), carriers = twoPartners.scene!.carriers as R[];
  const partner = carriers.find(p => p.point[0] === 41)!;
  carriers.find(p => p.point[0] === 23)!.fringe = copy(partner.fringe);
  assert.equal(materialAssemblyRationale(facts, refs, twoPartners), undefined, 'a second compatible peer removes uniqueness');
  const wrongCount = copy(original);
  (wrongCount.marked!.fringe as number[][])[0]![2] = 14;
  assert.equal(materialAssemblyRationale(facts, refs, wrongCount), undefined);
});

test('border matching proves equal color counts, not identical spatial border arrangement', () => {
  const step = steps[1]!, ctx = context(step.proposal, step.before), p = copy(ctx);
  const partner = (p.scene!.carriers as R[]).find(c => c.point[0] === 41)!;
  partner.fringe = partner.fringe.map(([dx, dy, ink]: number[]) => [-dx!, -dy!, ink]);
  const result = materialAssemblyRationale(step.choice.facts, step.choice.evidence, p);
  assert.ok(result);
  assert.equal((result.facts.material as R).matchScope, 'color_counts_only_not_spatial_border_arrangement');
  assert.doesNotMatch(render(result, step.before, 2).Why, /same arrangement|same pattern|identical border/);
});

test('a changed core or another moved piece cannot acquire the selection witness', async () => {
  const first = steps[0]!;
  for (const coordinate of [[5, 47], [23, 48]]) {
    const f = createSicMaterialAssembly(), p = await offer(f, first.before); assert.ok(p);
    const after = copy(first.after), rows = after.packet.frame_rows;
    rows[coordinate[1]!]![coordinate[0]!] = rows[coordinate[1]!]![coordinate[0]!] === 8 ? 3 : 8;
    after.observation.frame_hash = publicFrameHash(rows);
    after.observation.observation_ref = after.observation.observation_ref.replace(/frame:.*$/, 'frame:' + after.observation.frame_hash);
    f.record(first.before.observation, after.observation, p.actions[0]!, first.before.packet.frame_rows,
      rows, p, 0, [rows]);
    const state = f.state() as R;
    assert.equal(state.state.marked, null);
    assert.equal(state.state.selectionWitness, undefined);
    assert.equal(await offer(f, after), null, 'a contradictory return cannot enable combination');
  }
});

test('a replacement missing a source mark cannot justify opening the combined material', () => {
  const step = steps[2]!, ctx = context(step.proposal, step.before), damaged = copy(ctx);
  const old = damaged.replacement!.removed[0]!, embedded = damaged.replacement!.selected.embedded_substructures!
    .find(e => e.source_id === old.id)!;
  const [ink, dx, dy] = old.marks[0]!;
  const rows = damaged.rows as number[][];
  for (const [x, y] of embedded.possible_anchors) rows[Math.trunc(y + dy!)]![Math.trunc(x + dx!)] = ink === 8 ? 3 : 8;
  assert.equal(materialAssemblyRationale(step.choice.facts, step.choice.evidence, damaged), undefined);
  const missingEvidence = copy(ctx); missingEvidence.replacement!.evidence = [];
  assert.equal(materialAssemblyRationale(step.choice.facts, step.choice.evidence, missingEvidence), undefined);
});

test('a learned delivery needs the actual retained recipe, current marks, destination and selected body', () => {
  const step = steps[18]!, ctx = context(step.proposal, step.before);
  assert.equal(step.proposal.strategy, 'deliver_produced_piece');
  assert.equal(step.choice.facts.recalled, true);
  const complete = materialAssemblyRationale(step.choice.facts, step.choice.evidence, ctx); assert.ok(complete);
  const text = render(complete, step.before, 19);
  assert.match(text.Why, /internal marks.*match the recorded pattern.*earlier delivery.*type of the frame/);
  assert.match(text.Why, /current orientation matches the earlier delivery/);
  for (const change of [
    (c: AssemblyNarrativeContext) => { c.choice.recalled!.core = 'foreign-pattern'; },
    (c: AssemblyNarrativeContext) => { c.choice.recalled!.destination = { ...c.choice.recalled!.destination, palette: 99 }; },
    (c: AssemblyNarrativeContext) => { c.selected = null; },
    (c: AssemblyNarrativeContext) => { c.selectionWitness!.pieceId = 'other-child'; },
    (c: AssemblyNarrativeContext) => { c.choice.request!.point = [1, 1]; },
  ]) {
    const altered = copy(ctx); change(altered);
    assert.equal(materialAssemblyRationale(step.choice.facts, step.choice.evidence, altered), undefined);
  }
  assert.equal(materialAssemblyRationale(step.choice.facts,
    step.choice.evidence.filter((r: string) => r !== ctx.choice.recalled!.evidence.at(-1)), ctx), undefined);
});

test('a combination with no physical replacement leaves the pre-command Why and Check intact', async () => {
  const step = steps[1]!, f = createSicMaterialAssembly();
  f.restore(copy(step.state));
  const proposal = await offer(f, step.before); assert.ok(proposal);
  const choice = proposal.steps![0]!.resolutionExplanation!.choice!;
  const frozen = render(choice, step.before, 2), after = copy(step.after);
  after.packet.frame_rows = copy(step.before.packet.frame_rows);
  after.observation.frame_hash = publicFrameHash(after.packet.frame_rows);
  after.observation.observation_ref = after.observation.observation_ref.replace(/frame:.*$/, 'frame:' + after.observation.frame_hash);
  const returned = f.record(step.before.observation, after.observation, proposal.actions[0]!,
    step.before.packet.frame_rows, after.packet.frame_rows, proposal, 0, [after.packet.frame_rows]);
  assert.equal(returned.reviewEvidence, undefined);
  assert.equal((f.state() as R).state.replacement, null);
  assert.deepEqual(render(choice, step.before, 2), frozen);
  assert.equal(await offer(f, after), null, 'no retained marks means no opening experiment is acquired');
  assert.equal((steps[0]!.choice.facts.material as R).effect, 'unmeasured_selection');
  assert.equal((steps[1]!.choice.facts.material as R).effect, 'unmeasured_combination');
  assert.equal((steps[2]!.choice.facts.material as R).effect, 'unmeasured_release');
});
