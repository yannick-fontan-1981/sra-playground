import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicVerifyOrderedFeedback } from '../src/sic/feedback-trial.ts';
import { feedbackChoiceRationale } from '../src/sic/choice-feedback-trial-rationale.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const corpus = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-series04-public-clarity.json.gz', import.meta.url))).toString());
const row = (sequence: number) => corpus.evidence.find((entry: any) => entry.game === 'MIND' && entry.sequence === sequence);
const measure = async (board: any, revision: number, session: string) => measureNativeObservation({ frame_rows: board.frame,
  frame_hash: await publicFrameHash(board.frame), level: board.level, levels_completed: board.levelsCompleted, state: board.state,
  palette: board.palette, available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id) }, revision, session);
const observations = async (entry: any) => {
  const session = entry.decisionRef.split(':epoch:')[0];
  return { before: await measure(entry.before, entry.sequence, session), after: await measure(entry.after, entry.sequence + 1, session) };
};
async function familyFrom(entry: any) {
  const family = createSicVerifyOrderedFeedback(); family.restore({ state: structuredClone(entry.proposal.local), retained: null });
  // The existing native transfer test executes the actual compiled decision
  // card. This fixture isolates the unchanged planner/guard and new narration.
  await family.attachPrograms!({ registerProgram: async () => ({ run: async ({ situation }: any) => ({
    result: situation.feedbackSupportsOneChoice || situation.submissionControlObserved ? 'P02' : 'P05', receipt: {},
  }) }) } as any);
  return family;
}

test('the actual third entry locates its color and preserves its two predecessors while the rejection bound remains conditional', async () => {
  const entry = row(72), family = await familyFrom(entry), { before, after } = await observations(entry);
  const proposal = await family.propose(before, entry.before.frame, [], entry.remaining); assert.ok(proposal);
  assert.deepEqual(proposal.actions, entry.proposal.actions);
  const raw = proposal.steps[0]!.resolutionExplanation!.choice!, why = renderSentence(raw.clause, entry.before.palette);
  const check = renderSentence(raw.expected!, entry.before.palette);
  assert.deepEqual(raw.facts.slotPoints[2], [16, 46]);
  assert.match(why, /blue tile at pixel \(16, 54\).*next slot at pixel \(16, 46\)/);
  assert.match(why, /red tile at pixel \(4, 46\).*green tile at pixel \(10, 46\)/);
  assert.match(why, /model predicts at most 155 remaining answers if the positional feedback contradicts the complete trial after the submission/);
  assert.match(why, /7776 possible answers remain/);
  assert.doesNotMatch(why, /155 answers remain|tested trials/);
  assert.match(check, /blue tile appears in the next slot at pixel \(16, 46\)/);
  assert.match(check, /red tile.*green tile.*stays unchanged/);
  assert.equal((await family.after(proposal, 0, before, after, entry.before.frame, entry.after.frame)).matched, true);
  const changed = structuredClone(entry.after.frame);
  for (let y = 44; y <= 48; y++) for (let x = 2; x <= 6; x++) changed[y][x] = 9;
  assert.equal((await family.after(proposal, 0, before, after, entry.before.frame, changed)).matched, false,
    'the blue third tile cannot confirm an entry whose first tile changed');
});

test('52 evaluated candidates are described as comparisons; a missing submission witness cannot assert a past return', () => {
  const entry = row(70), raw = feedbackChoiceRationale(entry.rawChoice.facts, entry.rawChoice.evidence)!;
  const words = renderSentence(raw.clause, entry.before.palette);
  assert.match(words, /among 52 compared trials/); assert.doesNotMatch(words, /52 tested trials/);
  assert.doesNotMatch(words, /fit the observed feedback/);
  const submission = row(75), absent = feedbackChoiceRationale(submission.rawChoice.facts, submission.rawChoice.evidence)!;
  assert.equal(absent.criterion, 'feedback.reuse_submission');
  assert.doesNotMatch(renderSentence(absent.clause), /produced|completed/);
});

test('actual retained and renewed trials keep the comparison boundary without inventing an evaluation count', async () => {
  for (const sequence of [71, 76]) {
    const entry = row(sequence), family = await familyFrom(entry), { before } = await observations(entry);
    const proposal = await family.propose(before, entry.before.frame, [], entry.remaining); assert.ok(proposal, `A${sequence}`);
    assert.deepEqual(proposal.actions, entry.proposal.actions, `A${sequence} commands`);
    const raw = proposal.steps[0]!.resolutionExplanation!.choice!;
    assert.equal(raw.facts.evaluatedTrials, undefined, `A${sequence} has no retained comparison count`);
    const words = renderSentence(raw.clause, entry.before.palette);
    assert.match(words, /minimizes the worst-case count of the answers among the compared trials/);
    assert.doesNotMatch(words, /among 52|tested trials/);
    const withoutBound = { ...raw.facts }; delete withoutBound.worstResidual;
    assert.doesNotMatch(renderSentence(feedbackChoiceRationale(withoutBound as any, raw.evidence)!.clause), /minimizes|at most/,
      'the comparison claim still requires the actual planner bound');
  }
});

test('the real accepted L5 trial remains the submission proof after L6 entries evict its before-frame from recent evidence', async () => {
  const accepted = row(69), family = await familyFrom(accepted), observed = await observations(accepted);
  const unrelated = await familyFrom(accepted), alteredBefore = structuredClone(accepted.before.frame);
  for (let y = 44; y <= 48; y++) for (let x = 2; x <= 6; x++) alteredBefore[y][x] = 9;
  await unrelated.record(observed.before, observed.after, accepted.proposal.actions[0], alteredBefore, accepted.after.frame,
    accepted.proposal, 0, []);
  assert.equal(unrelated.state().retained.submissionEvidence, undefined,
    'official progress alone cannot certify a submitted sequence absent from the before-frame');
  await family.record(observed.before, observed.after, accepted.proposal.actions[0], accepted.before.frame, accepted.after.frame,
    accepted.proposal, 0, []);
  const witness = structuredClone(family.state().retained.submissionEvidence);
  assert.equal(witness.outcome, 'accepted');
  assert.equal(witness.beforeRef, observed.before.observation_ref);
  assert.equal(witness.afterRef, observed.after.observation_ref);
  assert.deepEqual(witness.values, accepted.proposal.choice.prefix);
  for (let sequence = 70; sequence <= 81; sequence++) {
    const entry = row(sequence), { before, after } = await observations(entry);
    const proposal = await family.propose(before, entry.before.frame, [], entry.remaining); assert.ok(proposal, `A${sequence}`);
    assert.deepEqual(proposal.actions, entry.proposal.actions, `A${sequence} commands`);
    const raw = proposal.steps[0]!.resolutionExplanation!.choice!;
    if (sequence === 75) {
      assert.deepEqual(raw.facts.submissionEvidence, witness);
      assert.ok(!proposal.local.evidence.includes(witness.beforeRef), 'the old rolling list has already evicted the required before-frame');
      assert.ok(raw.evidence.includes(witness.beforeRef) && raw.evidence.includes(witness.afterRef));
      assert.match(renderSentence(raw.clause), /completed the earlier level/);
      assert.doesNotMatch(renderSentence(raw.clause), /produced.*feedback/);
      const state = structuredClone(family.state()), stripped = structuredClone(state);
      delete stripped.state.submissionEvidence; delete stripped.retained.submissionEvidence;
      family.restore(stripped);
      const missing = await family.propose(before, entry.before.frame, [], entry.remaining); assert.ok(missing);
      assert.deepEqual(missing.actions, proposal.actions, 'proof-only state cannot choose a different command');
      assert.doesNotMatch(renderSentence(missing.steps[0]!.resolutionExplanation!.choice!.clause), /produced|completed/);
      family.restore(state);
    }
    if (sequence === 81) {
      assert.equal(raw.facts.submissionEvidence.outcome, 'feedback');
      assert.equal(raw.facts.submissionEvidence.beforeRef, row(75).decisionRef);
      assert.match(renderSentence(raw.clause), /produced the positional feedback/);
    }
    await family.record(before, after, proposal.actions[0]!, entry.before.frame, entry.after.frame, proposal, 0, []);
  }
});
