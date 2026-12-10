import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicWindowCoverage } from '../src/sic/window-coverage.ts';
import { windowCoverageChoice, type WindowCoverageFacts } from '../src/sic/choice-window-coverage-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const corpus = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-series04-public-clarity.json.gz', import.meta.url))).toString());
const row = (sequence: number) => corpus.evidence.find((entry: any) => entry.game === 'HPDL' && entry.sequence === sequence);
const measure = async (board: any, revision: number, session: string) => measureNativeObservation({ frame_rows: board.frame,
  frame_hash: await publicFrameHash(board.frame), level: board.level, levels_completed: board.levelsCompleted, state: board.state,
  palette: board.palette, available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id) }, revision, session);

async function propose(entry: any) {
  const family = createSicWindowCoverage(); family.restore({ state: structuredClone(entry.proposal.local) });
  const session = entry.decisionRef.split(':epoch:')[0];
  const before = await measure(entry.before, entry.sequence, session), after = await measure(entry.after, entry.sequence + 1, session);
  const proposal = await family.propose(before, entry.before.frame, [], entry.remaining);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, entry.proposal.actions);
  assert.deepEqual(proposal.edit, entry.proposal.edit);
  assert.equal(proposal.expected, entry.proposal.expected);
  const raw = proposal.steps[0]!.resolutionExplanation!.choice!;
  return { family, proposal, raw, before, after, why: renderSentence(raw.clause, entry.before.palette),
    check: renderSentence(raw.expected!, entry.before.palette) };
}

test('the two public clicks on receiver six retain different immediate colors and the exact remaining cycle', async () => {
  const first = await propose(row(32)), last = await propose(row(33));
  assert.equal(first.raw.facts.edit.receiver, 5);
  assert.deepEqual(first.raw.facts.edit.point, [59, 29]);
  assert.equal(first.raw.facts.edit.current, 9);
  assert.equal(first.raw.facts.edit.expected, 8);
  assert.equal(first.raw.facts.edit.desired, 14);
  assert.equal(first.raw.facts.edit.remainingAfter, 1);
  assert.equal(last.raw.facts.edit.remainingAfter, 0);
  assert.match(first.why, /selected receiver at pixel \(55, 31\) to produce light green/);
  assert.match(first.why, /planned recoloring at pixel \(60, 30\) from blue to red/);
  assert.match(first.why, /1 remaining change after Click/);
  assert.match(first.check, /planned recoloring at pixel \(60, 30\) changes from blue to red/);
  assert.match(last.check, /planned recoloring at pixel \(60, 30\) changes from red to light green/);
  assert.match(last.why, /next change should reach the planned setting/);
  assert.match(first.why, /route of 3 commands includes 1 launch/);
  assert.match(first.check, /sequence.*other settings stay unchanged/);
  for (const [entry, result] of [[row(32), first], [row(33), last]] as const) {
    const verdict = await result.family.after(result.proposal, 0, result.before, result.after, entry.before.frame, entry.after.frame);
    assert.equal(verdict.matched, true);
    const wrongReceiver = { ...result.proposal, edit: { ...result.proposal.edit!, box: 0 } };
    assert.equal((await result.family.after(wrongReceiver, 0, result.before, result.after, entry.before.frame, entry.after.frame)).matched, false);
  }
});

test('changing a retained color or location changes only the corresponding words, not the planned final setting', async () => {
  const entry = row(32), source = await propose(entry);
  const changed = windowCoverageChoice({ ...source.raw.facts, edit: { ...source.raw.facts.edit, expected: 15, point: [15, 13] } } as any, source.raw.evidence);
  const check = renderSentence(changed.expected!, entry.before.palette);
  assert.match(check, /pixel \(16, 14\).*blue to purple/);
  assert.equal(changed.facts.edit.desired, source.raw.facts.edit.desired);
  assert.notEqual(check, source.check);
  const launch = windowCoverageChoice({ ...source.raw.facts, command: 'ACTION5', edit: null, cost: 1, eligibleCosts: [1] } as any, source.raw.evidence);
  assert.match(renderSentence(launch.expected!, entry.before.palette), /receivers process all 13 pieces.*level advances/);
  assert.doesNotMatch(renderSentence(launch.expected!, entry.before.palette), /changed|processed|completed/);
});

test('the field determines output versus filter, while the final target does not determine this click', async () => {
  const entry = row(32), { raw, why, check } = await propose(entry);
  const facts = raw.facts as unknown as WindowCoverageFacts;
  const asFilter = windowCoverageChoice({ ...facts, edit: { ...facts.edit!, field: 'filter' } }, raw.evidence);
  const filterWhy = renderSentence(asFilter.clause, entry.before.palette);
  assert.match(filterWhy, /light green filter.*filter at pixel \(60, 30\) from blue to red/);
  assert.doesNotMatch(filterWhy, /produce|planned recoloring/);
  assert.match(renderSentence(asFilter.expected!, entry.before.palette), /filter at pixel \(60, 30\) changes from blue to red/);
  const earlierGoal = windowCoverageChoice({ ...facts, edit: { ...facts.edit!, desired: 8, remainingAfter: 0 } }, raw.evidence);
  assert.match(renderSentence(earlierGoal.clause, entry.before.palette), /to produce red.*should reach the planned setting/);
  assert.equal(renderSentence(earlierGoal.expected!, entry.before.palette), check);
  assert.doesNotMatch(why, /minimizes/);
  for (const costs of [[3, 4], [2, 3], []]) {
    const alternative = windowCoverageChoice({ ...facts, eligibleCosts: costs }, raw.evidence);
    assert.equal(renderSentence(alternative.clause, entry.before.palette).includes('minimizes the cost among 2 compatible arrangements'),
      costs[0] === facts.cost);
  }
});

test('a launch tests the configured prediction and keeps processing separate from official progress', async () => {
  for (const [sequence, prediction] of [[3, '2 captures for all 4 pieces'], [54, '6 captures and 2 recolorings for all 18 pieces']] as const) {
    const entry = row(sequence), { raw, why, check } = await propose(entry);
    assert.equal(raw.facts.edit, null);
    assert.equal(raw.facts.command, 'ACTION5');
    assert.equal(why, 'The current settings match the modeled arrangement. The model predicts ' + prediction
      + '. The launch with Space tests the prediction.');
    assert.match(check, /receivers process all .* pieces.*level advances/);
    assert.doesNotMatch(why + check, /changed|processed|completed|0 changes|minimizes/);
    const copied = JSON.parse(JSON.stringify(raw));
    assert.deepEqual(copied, raw);
    const captured = captureChoiceRationale(copied, { observationRef: entry.decisionRef, sequence: sequence - 1,
      level: entry.before.level, stepIndex: 0 });
    assert.deepEqual(captured?.facts, raw.facts);
    assert.deepEqual(captured?.evidence, raw.evidence);
  }
});
