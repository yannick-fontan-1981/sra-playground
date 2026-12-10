import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { crossedContactDisplay, orderedContactChoice, rootedContactDisplay, type OrderedContactDisplay } from '../src/sic/choice-ordered-contact-rationale.ts';
import type { ContactChoiceFacts } from '../src/sic/choice-delivery-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicVerifyContactOrder, projectedCrossedContact } from '../src/sic/ordered-contact.ts';
import { crossedContactFocus, receivingOrders, rootedContactFocus, type CoupledContact, type WithdrawalLimit } from '../src/sic/ordered-contact-evidence.ts';
import { measureRootedLine } from '../src/logos-engine/v6-rooted-line-observation.ts';
import { measureStockedPiercing } from '../src/sic/stocked-piercing.ts';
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
  assert.match(why, /SIC has no measurement of the effect of Up on the horizontal support at pixel \(14, 39\)/);
  assert.doesNotMatch(why, /Up lacks|Up has no effect/);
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

// Minimal projection of the a738 native audit. A12 and A261 retain the
// command, compared poses, public frames and observation refs of that leg.
const audit = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-ordered-contact-a738.json.gz', import.meta.url))).toString()).samples;

async function acquire(family: ReturnType<typeof createSicVerifyContactOrder>, sequence: number) {
  const row = audit[sequence];
  const observation = async (frame_rows: number[][], ref: string, revision: number) => ({
    ...await measureNativeObservation({ frame_rows, frame_hash: ref.split(':').at(-1)!, level: row.level,
      levels_completed: row.level - 1, state: 'NOT_FINISHED', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION6'] },
    revision), level_epoch: row.level, observation_ref: ref,
  });
  const before = await observation(row.before, row.decisionRef, sequence), after = await observation(row.after, row.afterRef, sequence + 1);
  return family.record(before, after, row.proposal.actions[0], row.before, row.after, row.proposal, 0, [row.after]);
}

test('the A12 refutation witnesses a full-cell chain, distinct from the three projected arrivals', async () => {
  const family = createSicVerifyContactOrder(policy, defaultRecoveryPack);
  for (const n of [1, 2, 3, 4]) await acquire(family, n);
  const receipt = await acquire(family, 12);
  const coupled = family.state().coupled as CoupledContact;
  assert.deepEqual(coupled, { command: 'ACTION2', shift: 6, moved: 3, refs: [audit[12].decisionRef, audit[12].afterRef] });
  assert.doesNotThrow(() => retainNativeJson(family.state()));
  assert.ok(receipt.resolutionAnimation?.bounds);
  const row = audit[12], immediate = rendered(row.facts, row.facts.display, row);
  assert.match(immediate.why, /3 pieces should move after Down/);
  assert.match(immediate.why, /contact of 1 piece after 1 later command/);
  for (const n of [13, 20, 43]) {
    const step = audit[n], { why } = rendered(step.facts, { ...step.facts.display, coupled }, step);
    assert.match(why, /Down moved 3 pieces together/);
    if (n === 13) assert.match(why, /during action 12/);
    if (n === 43) assert.match(why, /3 pieces should move after Right/);
    const noWitness = rendered({ ...step.facts, transferred: [] }, { ...step.facts.display, coupled }, step);
    assert.doesNotMatch(noWitness.why, /moved 3 pieces together/);
  }
});

test('A11 tracks the current support instead of the base at the beginning of A5', () => {
  for (const n of [5, 11]) {
    const row = audit[n], observed = measureRootedLine(row.before)!;
    assert.ok(observed);
    const focus = rootedContactFocus(row.before, row.previous, row.projection, observed.reference_root, []);
    assert.ok(focus.length <= 4);
    assert.deepEqual(focus[0]!.box, n === 5 ? [11, 30, 22, 41] : [11, 18, 46, 23]);
    assert.ok(focus.some(({ box }) => box[1] <= observed.reference_root[1] && box[3] >= observed.reference_root[3]));
    assert.doesNotThrow(() => retainNativeJson(focus));
  }
});

test('A98 and A124 use receiving-guide assignments, never a mobile-support prefix', () => {
  for (const n of [98, 124]) {
    const row = audit[n], receivers = receivingOrders(row.receiverLayout, row.projection);
    assert.deepEqual(receivers.map(item => item.complete), n === 98 ? [false, false] : [true, true]);
    const { why, check, choice } = rendered(row.facts, { ...row.facts.display, receivers }, row);
    assert.match(why, /receiving guide/);
    assert.match(why, /from pixel \(38, 7\) toward pixel \(38, 24\)/);
    assert.match(why, /from pixel \(26, 7\) toward pixel \(26, 24\)/);
    assert.doesNotMatch(why + check, /prefix|0 of 4|fixed guide/);
    if (n === 124) assert.match(check, /pixel \(38, 21\)/);
    assert.doesNotThrow(() => retainNativeJson(choice));
  }
  const swapped = structuredClone(audit[124].projection);
  [swapped.pieces[0][1], swapped.pieces[1][1]] = [swapped.pieces[1][1], swapped.pieces[0][1]];
  assert.deepEqual(receivingOrders(audit[124].receiverLayout, swapped).map(item => item.complete), [false, true]);
});

test('the A125 stock has six copies but only three target positions and a visible reference', () => {
  const row = audit[125], scene = measureStockedPiercing(row.before), reference = measureRootedLine(row.before, true);
  assert.ok(scene && reference);
  const display = rootedContactDisplay(row.previous, row.projection, reference.reference_root, row.facts.remaining, []);
  const stock = [...new Set<string>(reference.order)].map((ink, type) => ({ ink: Number(ink),
    available: scene.placement.stock.filter(item => item.type === type).length,
    required: scene.layout.order.filter(item => item === type).length }));
  assert.deepEqual(stock.map(item => [item.available, item.required]), [[3, 2], [3, 1]]);
  const { why } = rendered(row.facts, { ...display, stock }, row);
  assert.match(why, /pieces of the same material can fill/i);
  assert.match(why, /reference order requires 2 of 3 pieces/);
  assert.match(why, /reference order at pixel/);
});

test('A159 uses the chosen future leg, not the current horizontal endpoint, for the next vertical contact', () => {
  const row = audit[159], later = projectedCrossedContact(row.layout, row.next, 0);
  assert.ok(later);
  assert.equal(later.after, 6);
  assert.equal(later.support.axis, 1);
  const { why, check } = rendered(row.facts, { ...row.facts.display, later }, row);
  assert.match(why, /after 6 later commands/);
  assert.match(why, /Down should extend the vertical support.*from pixel \(38, 23\) to pixel \(38, 29\) at the next contact/);
  assert.match(why, /piece should occupy pixel \(38, 35\) at the next contact/);
  assert.doesNotMatch(check, /38, 35|next contact/);
});

// Only the pre-command route, decision evidence and display facts are retained.
const plans = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-ordered-contact-paths-a738.json.gz', import.meta.url))).toString());

test('the future contact uses the last leg of the selected path even after a reversal or a selection', () => {
  for (const [n, expected] of [
    [172, 'Up should shorten the vertical support at pixel (38, 5) from pixel (38, 47) to pixel (38, 41)'],
    [213, 'Up should shorten the vertical support at pixel (38, 5) from pixel (38, 47) to pixel (38, 41)'],
    [249, 'Up should shorten the vertical support at pixel (38, 5) from pixel (38, 47) to pixel (38, 41)'],
    [261, 'Left should shorten the horizontal support at pixel (8, 23) from pixel (50, 23) to pixel (44, 23)'],
    [290, 'Up should shorten the vertical support at pixel (20, 5) from pixel (20, 47) to pixel (20, 41)'],
    [327, 'Up should shorten the vertical support at pixel (38, 5) from pixel (38, 47) to pixel (38, 41)'],
    [343, 'Left should shorten the horizontal support at pixel (8, 29) from pixel (50, 29) to pixel (44, 29)'],
    [310, 'Left should shift the vertical support from pixel (38, 5) to pixel (32, 5)'],
    [182, 'Right should shift the vertical support from pixel (38, 5) to pixel (44, 5)'],
  ] as const) {
    const row = plans.crossed.find((item: { sequence: number }) => item.sequence === n);
    const later = projectedCrossedContact(row.layout, row.path, 0);
    assert.ok(later?.motion);
    const { why, check } = rendered(row.facts, { ...row.facts.display, later }, row);
    assert.ok(why.includes(expected + ' at the next contact.'), 'A' + n + ': ' + why);
    assert.doesNotMatch(check, /next contact|later commands/);
    // There is no contact in the selected prefix if the last leg is removed.
    assert.equal(projectedCrossedContact(row.layout, row.path.slice(0, -1), 0), null);
  }
});

test('an omitted or unmatched contact leg cannot supply an operation for this prediction', () => {
  const row = plans.crossed.find((item: { sequence: number }) => item.sequence === 172);
  const later = projectedCrossedContact(row.layout, row.path, 0);
  assert.ok(later);
  for (const candidate of [projectedCrossedContact(row.layout, row.path, 0, false), { ...later, after: later.after + 1 }]) {
    assert.ok(candidate);
    const { why } = rendered(row.facts, { ...row.facts.display, later: candidate }, row);
    assert.doesNotMatch(why, /Up should shorten/);
  }
});

test('receivers retain the stationary check exactly when all assigned piece boxes stay fixed', () => {
  const stationary: number[] = [];
  for (const row of plans.receivers) {
    const receivers = receivingOrders(row.receiverLayout, row.after);
    const { check } = rendered(row.facts, { ...row.facts.display, receivers }, row);
    const unchanged = JSON.stringify([...row.before.pieces].sort()) === JSON.stringify([...row.after.pieces].sort());
    assert.equal(check.includes('the pieces stay in place'), unchanged, 'A' + row.sequence);
    assert.equal((check.match(/occupies pixel/g) ?? []).length, 4);
    if (unchanged) stationary.push(row.sequence);
  }
  assert.equal(plans.receivers.length, 27);
  assert.deepEqual(stationary, [102, 103, 104, 106, 107, 108, 109, 113, 114, 115, 116, 117, 120]);
});

test('A261 acquires a withdrawal limit rather than a refusal; A262 carries only that measured return', async () => {
  const family = createSicVerifyContactOrder(policy, defaultRecoveryPack);
  const receipt = await acquire(family, 261);
  const crossed = family.state().crossed as { layout: { innerStockOnly?: true }; refusals: unknown[]; withdrawal: WithdrawalLimit };
  assert.equal(crossed.layout.innerStockOnly, true);
  assert.equal(crossed.refusals.length, 0);
  assert.deepEqual(crossed.withdrawal.refs, [audit[261].decisionRef, audit[262].decisionRef]);
  assert.doesNotThrow(() => retainNativeJson(family.state()));
  assert.ok(receipt.resolutionAnimation);
  const row = audit[262], { why } = rendered(row.facts, { ...row.facts.display, withdrawal: crossed.withdrawal }, row);
  assert.match(why, /Action 261 shortened the vertical support from pixel \(44, 23\) to pixel \(44, 17\)/);
  assert.match(why, /pieces stayed in place/);
  assert.match(why, /new route keeps the pieces within the tracks/);
  assert.match(why, /control of the horizontal support/);
  assert.doesNotMatch(why, /refusal|changed connections/);
});

test('A348 keeps the three landings, both current origins and the two distinct end orders in one bounded comparison', () => {
  const row = audit[348], focus = crossedContactFocus(row.before, row.layout, row.previous, row.projection);
  assert.equal(focus.length, 4);
  assert.ok(focus.every(({ box: [l, t, r, b] }) => l >= 0 && t >= 0 && r < row.before[0].length && b < row.before.length));
  const { why } = rendered(row.facts, row.facts.display, row);
  assert.match(why, /3 pieces should move after Up/);
  assert.match(why, /pixel \(14, 29\).*pixel \(20, 29\).*pixel \(38, 29\)/);
  assert.match(why, /from pixel \(8, 29\) along the horizontal support toward pixel \(38, 29\)/);
  assert.match(why, /from pixel \(38, 5\) along the vertical support toward pixel \(38, 29\)/);
});

