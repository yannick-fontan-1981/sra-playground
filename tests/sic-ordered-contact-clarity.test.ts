import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { crossedContactDisplay, orderedContactChoice, rootedContactDisplay, type OrderedContactDisplay } from '../src/sic/choice-ordered-contact-rationale.ts';
import type { ContactChoiceFacts } from '../src/sic/choice-delivery-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicVerifyContactOrder } from '../src/sic/ordered-contact.ts';
import { readCrossedPiercing } from '../src/sic/crossed-piercing.ts';
import { defaultRecoveryPack } from '../src/sic/active-recovery.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { NativeKnowledgeStore } from '../src/logos-engine/v6-knowledge-store.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import type { NativeBox } from '../src/logos-engine/v6-native-types.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-ordered-contact-f.json.gz', import.meta.url))).toString());
const publicFixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-crossed-selection-public.json.gz', import.meta.url))).toString());
const source = JSON.parse(readFileSync(new URL('../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/morphology_policy/strategy.drm', import.meta.url), 'utf8'));
const policy = source.declarations[0].configuration.observed_composition_services.rooted_line_question;
const sample = (sequence: number) => fixture.samples.find((row: { sequence: number }) => row.sequence === sequence);
function rooted(sequence: number) {
  const row = sample(sequence), f: ContactChoiceFacts = row.facts;
  const before = { root: f.rootBefore as NativeBox, tip: f.reachBefore, pieces: [] as [string, NativeBox][] };
  const after = f.rootAfter ? { root: f.rootAfter as NativeBox, tip: f.reachAfter!, pieces: [] as [string, NativeBox][] } : null;
  // F retained root and tip coordinates but not the individual piece boxes.
  // No positions are invented to fill that gap in this fixture projection.
  const display = rootedContactDisplay(before, after, null, f.remaining, f.probeOrder.filter(command => !f.measured.includes(command)));
  return rendered(f, display, row);
}
function rendered(f: ContactChoiceFacts, display: OrderedContactDisplay, row = sample(43)) {
  const choice = orderedContactChoice(f, display, row.knownCitedEvidence);
  const captured = captureChoiceRationale(choice, { observationRef: row.decisionRef, sequence: row.sequence - 1, level: row.level, stepIndex: 0 });
  assert.ok(captured); assert.ok(captured.expected);
  return { choice, why: renderSentence(captured.clause), check: renderSentence(captured.expected) };
}

test('F A1 identifies the observed base and endpoint without promising an unknown shift', () => {
  const { why, check } = rooted(1);
  assert.match(why, /Up lacks the measured effect of the horizontal support at pixel \(14, 39\)/);
  assert.match(why, /Up ranks first among 4 unmeasured commands/);
  assert.match(check, /endpoint.*pixel \(23, 39\)/);
  assert.match(check, /nearby pieces/);
  assert.doesNotMatch(check, /reach|should|6 pixels/);
});

test('F A5 distinguishes the live eleven commands from the seven later commands to contact and the omitted branch', () => {
  const { why, check } = rooted(5);
  assert.match(why, /Up should move.*pixel \(14, 39\) to pixel \(14, 33\)/);
  assert.match(why, /contact of 3 pieces after 7 later commands/);
  assert.match(why, /remaining route requires 11 commands/);
  assert.match(why, /selected route continues without the current command over 10 later commands/);
  assert.doesNotMatch(why, /10 remaining commands/);
  assert.match(check, /origin.*pixel \(14, 33\)/);
  assert.doesNotMatch(check, /7 later|10 later|11 commands/);
});

test('F A43 preserves the extension, three changed pieces and fourteen live commands during transfer revalidation', () => {
  const { why, check } = rooted(43);
  assert.match(why, /Right should extend the horizontal support at pixel \(8, 39\) to pixel \(47, 39\)/);
  assert.match(why, /remaining route requires 14 commands/);
  assert.match(why, /selected route continues without the current command over 13 later commands/);
  assert.match(why, /2 later commands/);
  assert.match(why, /new arrangement preserves the measured effect of the contact/);
  assert.match(check, /3 pieces move/);
  assert.doesNotMatch(check, /pieces stay in place/);
  assert.doesNotMatch(why, /13 remaining commands/);
});

function crossedGeometry(remaining = 1): OrderedContactDisplay {
  // Synthetic geometry for the numeric F A348 counterexample. Native geometry
  // is exercised independently below on the e246 public return fixture.
  return { before: [
    { axis: 0, root: [7, 34], tip: [37, 34], reference: [7, 58], referenceColors: [] },
    { axis: 1, root: [31, 4], tip: [31, 40], reference: [37, 58], referenceColors: [] },
  ], after: [
    { axis: 0, root: [7, 28], tip: [37, 28], reference: [7, 58], referenceColors: [] },
    { axis: 1, root: [31, 4], tip: [31, 40], reference: [37, 58], referenceColors: [] },
  ], activeBefore: 0, activeAfter: 0, landings: [{ point: [13, 28], ink: null }, { point: [19, 28], ink: null }],
  possibleActive: [], eligibleProbeCommands: [], selectionPoint: null, remaining };
}

test('F A348 counterexample keeps each support order separate and never calls the final command zero remaining commands', () => {
  const row = sample(348), { why, check } = rendered(row.facts, crossedGeometry(), row);
  assert.match(why, /remaining route requires 1 command/);
  assert.match(why, /remaining route begins with Up/);
  assert.match(why, /without the current command over 0 later commands/);
  assert.doesNotMatch(why, /0 remaining commands|from 3 pieces to 4 pieces/);
  assert.match(why, /Both pieces should match.*horizontal support/);
  assert.match(why, /Both pieces should match.*vertical support/);
  assert.match(check, /endpoint.*pixel \(38, 29\)/);
  assert.match(check, /piece occupies pixel \(14, 29\)/);
  assert.match(check, /from pixel \(8, 29\) toward pixel \(38, 29\)/);
});

test('a gain on one support cannot conceal a lost match on the other', () => {
  const row = sample(348), f: ContactChoiceFacts = { ...row.facts, crossed: { ...row.facts.crossed,
    progressBefore: [{ matched: 2, total: 2 }, { matched: 1, total: 2 }],
    progressAfter: [{ matched: 1, total: 2 }, { matched: 2, total: 2 }] } };
  const { why, choice } = rendered(f, crossedGeometry(3), row);
  assert.match(why, /removes 1 current match temporarily/);
  assert.match(why, /selected route can restore/);
  assert.match(choice.criterion, /reconstruction/);
  assert.match(why, /1 of 2 pieces should match.*horizontal support/);
  assert.match(why, /Both pieces should match.*vertical support/);
});

test('a complete omission remains a complete compared continuation and never proves necessity', () => {
  const row = sample(43), f: ContactChoiceFacts = { ...row.facts, omission: { result: 'complete', remaining: 13 } };
  const display = rootedContactDisplay({ root: f.rootBefore as NativeBox, tip: f.reachBefore, pieces: [] },
    { root: f.rootAfter as NativeBox, tip: f.reachAfter!, pieces: [] }, null, 14, []);
  const { why } = rendered(f, display, row);
  assert.match(why, /model predicts a match.*if the selected route continues without the current command/);
  assert.doesNotMatch(why, /mismatch|must|necessary|required step/);
});

test('the native guide count keeps its role in releasing pieces', () => {
  const row = sample(43), f: ContactChoiceFacts = { ...row.facts, guides: 2 };
  const display = rootedContactDisplay({ root: f.rootBefore as NativeBox, tip: f.reachBefore, pieces: [] },
    { root: f.rootAfter as NativeBox, tip: f.reachAfter!, pieces: [] }, null, 14, []);
  assert.match(rendered(f, display, row).why, /2 fixed guides allow the release of the pieces/);
});

test('two unknown supports are located from an acquired public layout, without selecting one in the explanation', () => {
  const row = sample(307), frame = publicFixture.selection[0].before;
  const read = readCrossedPiercing(frame, 6)!;
  assert.ok(read);
  const display = crossedContactDisplay(read.layout, read.pose, null, null, null, null, null, [0, 1], ['ACTION1', 'ACTION2']);
  const { why, check } = rendered(row.facts, display, row);
  assert.match(why, /Up has 2 feasible landings/);
  assert.match(check, /horizontal support/);
  assert.match(check, /vertical support/);
  assert.match(check, /Identify the moving support/);
  assert.doesNotMatch(check, /should|is active/);
  assert.deepEqual(display.before.map(support => support.referenceColors), read.layout.shafts.map(shaft => shaft.targets.map(type => read.layout.materials[type])));
});

test('public crossed returns keep projected landmark geometry, material positions and scope explicit', () => {
  let checked = 0;
  let layout = readCrossedPiercing(publicFixture.selection[0].before, 6)!.layout;
  for (const returned of publicFixture.selection) {
    const before = readCrossedPiercing(returned.before, 6, layout);
    if (!before) continue;
    const after = readCrossedPiercing(returned.after, 6, before.layout);
    if (!after) continue;
    layout = after.layout;
    const d = crossedContactDisplay(before.layout, before.pose, after.pose, 0, 0, null, 1, [], []);
    const middle = Math.floor((before.layout.stride - 1) / 2);
    for (const [index, value] of d.after!.entries()) {
      const { axis } = before.layout.shafts[index]!, head = after.pose.heads[index]!;
      const [x, y] = before.layout.origin;
      assert.deepEqual(value.tip, axis === 0 ? [x + head.reach * 6 + middle, y + head.line * 6 + middle]
        : [x + head.line * 6 + middle, y + head.reach * 6 + middle]);
    }
    for (const landing of d.landings) assert.ok(after.pose.cubes.some(cube => {
      const x = before.layout.origin[0] + cube.at % before.layout.width * 6 + middle;
      const y = before.layout.origin[1] + Math.floor(cube.at / before.layout.width) * 6 + middle;
      return x === landing.point[0] && y === landing.point[1] && before.layout.materials[cube.type] === landing.ink;
    }));
    checked++;
  }
  assert.equal(checked, 45);
});

test('native acquisition uses the specific composer and leaves the alternate family on its common producer', async () => {
  const rows = publicFixture.training[0].before;
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: 'a1b2', level: 1, levels_completed: 0,
    state: 'NOT_FINISHED', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5', 'ACTION6'] }, 1);
  const inputs = observation.available_action_refs.map(action_ref => ({ action_ref, data: {} }));
  for (const familyName of ['sic_verify_contact_order', 'alternate_contact_family']) {
    const family = createSicVerifyContactOrder(policy, defaultRecoveryPack, familyName);
    await family.attachPrograms!(new NativeKnowledgeStore('contact-clarity', observation.observation_ref));
    const proposal = await family.propose(observation, rows, inputs, 30);
    assert.ok(proposal);
    assert.equal(proposal.actions[0]?.action_ref, 'ACTION1');
    const choice = (proposal.steps as { resolutionExplanation: { choice: { criterion: string; expected?: unknown } } }[])[0]!.resolutionExplanation.choice;
    assert.equal(choice.criterion, familyName === 'sic_verify_contact_order' ? 'ordered_contact.measure_support_displacement' : 'contact.measure_support_displacement');
    assert.equal(!!choice.expected, familyName === 'sic_verify_contact_order');
    assert.doesNotThrow(() => retainNativeJson(family.state()));
  }
});

test('only current-scope evidence can capture the prepared rationale', () => {
  const row = sample(1), f = row.facts as ContactChoiceFacts;
  const display = rootedContactDisplay({ root: f.rootBefore as NativeBox, tip: f.reachBefore, pieces: [] }, null, null, null, f.probeOrder);
  const choice = orderedContactChoice(f, display, row.knownCitedEvidence);
  assert.deepEqual(choice.evidence, row.knownCitedEvidence);
  const wrong = { ...choice, evidence: choice.evidence.map(ref => 'foreign' + ref) };
  assert.equal(captureChoiceRationale(wrong, { observationRef: row.decisionRef, sequence: 0, level: row.level, stepIndex: 0 }), undefined);
});
