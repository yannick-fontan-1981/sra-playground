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
  assert.match(why, /blue tile at pixel \(17, 55\).*next slot at pixel \(17, 47\)/);
  assert.match(why, /red tile at pixel \(5, 47\).*green tile at pixel \(11, 47\)/);
  assert.match(why, /model predicts at most 155 remaining answers if the positional feedback contradicts the complete trial after the submission/);
  assert.match(why, /7776 possible answers remain/);
  assert.doesNotMatch(why, /155 answers remain|tested trials/);
  assert.match(check, /blue tile appears in the next slot at pixel \(17, 47\)/);
  assert.match(check, /red tile.*green tile.*stay in place/);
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
      assert.match(renderSentence(raw.clause), /7776 possible answers remain.*at most 155 remaining answers if/i);
      assert.ok(!proposal.local.evidence.includes(witness.beforeRef), 'the old rolling list has already evicted the required before-frame');
      assert.ok(raw.evidence.includes(witness.beforeRef) && raw.evidence.includes(witness.afterRef));
      assert.match(renderSentence(raw.clause), /completed the earlier level/);
      assert.doesNotMatch(renderSentence(raw.clause), /produced.*feedback/);
      const state = structuredClone(family.state()), stripped = structuredClone(state);
      delete stripped.state.submissionProjection;
      delete stripped.state.submissionEvidence; delete stripped.retained.submissionEvidence;
      family.restore(stripped);
      const missing = await family.propose(before, entry.before.frame, [], entry.remaining); assert.ok(missing);
      assert.doesNotMatch(renderSentence(missing.steps[0]!.resolutionExplanation!.choice!.clause), /at most/);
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

test('a full row can test the only eligible non-click control without claiming an outcome or excluding Undo from the public API', async () => {
  const entry = row(4), family = await familyFrom(entry), { before } = await observations(entry);
  assert.ok(before.available_action_refs.includes('ACTION7'));
  const proposal = await family.propose(before, entry.before.frame, [], entry.remaining); assert.ok(proposal);
  assert.deepEqual(proposal.actions, entry.proposal.actions);
  const raw = proposal.steps[0]!.resolutionExplanation!.choice!;
  assert.deepEqual(raw.facts.submissionControls, ['ACTION6', 'ACTION5']);
  const why = renderSentence(raw.clause, entry.before.palette);
  assert.match(why, /eligible commands are Click and Space\. Click selects tiles, so Space can test the submission/);
  assert.doesNotMatch(why, /available commands|ranks first|produced|completed/);
  assert.match(renderSentence(raw.expected!), /whether the submission completes the level or the game returns a row of 3 positional marks for the next comparison/);
  for (const controls of [undefined, ['ACTION6'], ['ACTION6', 'ACTION1'], ['ACTION6', 'ACTION5', 'ACTION1']]) {
    const missing = feedbackChoiceRationale({ ...raw.facts, submissionControls: controls } as any, raw.evidence)!;
    assert.doesNotMatch(renderSentence(missing.clause), /eligible commands|ranks first/);
  }
  const ambiguous = { ...before, available_action_refs: [...before.available_action_refs, 'ACTION1'] };
  assert.equal(await family.propose(ambiguous, entry.before.frame, [], entry.remaining), null);
});

test('the opening estimate uses one rule and the first marks admit several rules, independently of the trial count', async () => {
  for (const [sequence, rules] of [[70, 1], [76, 4]] as const) {
    const entry = row(sequence), family = await familyFrom(entry), { before } = await observations(entry);
    const proposal = await family.propose(before, entry.before.frame, [], entry.remaining); assert.ok(proposal);
    assert.deepEqual(proposal.actions, entry.proposal.actions);
    const raw = proposal.steps[0]!.resolutionExplanation!.choice!;
    assert.equal(raw.facts.feedbackRuleCount, rules);
    const why = renderSentence(raw.clause, entry.before.palette);
    if (sequence === 70) {
      assert.match(why, /model uses 1 rule for the positional marks.*7776 possible answers.*at most 155.*among 52 compared trials/);
    } else {
      assert.match(why, /4 possible rules fit the observed marks.*model combines the possible answers from each rule, so 104 distinct answers remain/);
      const missing = feedbackChoiceRationale(raw.facts as any, raw.evidence.filter((ref: string) => ref !== before.observation_ref))!;
      assert.doesNotMatch(renderSentence(missing.clause), /rules fit|combines|distinct answers/);
      assert.match(renderSentence(missing.clause), /104 answers fit the observed feedback/);
      const oneRule = feedbackChoiceRationale({ ...raw.facts, feedbackRuleCount: 1 } as any, raw.evidence)!;
      assert.doesNotMatch(renderSentence(oneRule.clause), /combines|distinct answers/);
    }
    const noCount = { ...raw.facts }; delete noCount.feedbackRuleCount;
    assert.doesNotMatch(renderSentence(feedbackChoiceRationale(noCount as any, raw.evidence)!.clause), /rule/);
  }
});

test('a unique answer explains the next tile without comparing alternatives or predicting a rejection with zero answers', () => {
  const entry = row(72), { facts, evidence } = entry.rawChoice;
  const raw = feedbackChoiceRationale({ ...facts, candidates: 1, worstResidual: 0 }, evidence)!;
  assert.equal(raw.criterion, 'feedback.unique_answer');
  const why = renderSentence(raw.clause, entry.before.palette);
  assert.match(why, /blue tile.*next slot.*to match the remaining answer.*remaining answer begins with the red tile.*green tile/);
  assert.doesNotMatch(why, /minimizes|at most 0|compared trials/);
  if (!facts.slotPoints && !facts.palettePoint) assert.doesNotMatch(why, /pixel/);
  assert.match(renderSentence(raw.expected!, entry.before.palette), /blue tile.*red tile.*green tile.*stay in place/);
  const known = row(75), reuse = feedbackChoiceRationale(known.rawChoice.facts, known.rawChoice.evidence)!;
  assert.match(renderSentence(reuse.expected!), /a row of 5 positional marks for the next comparison/);
});

test('one previously entered tile belongs to the beginning of a trial and takes a singular verb', () => {
  const entry = row(72);
  const raw = feedbackChoiceRationale({ ...entry.rawChoice.facts, prefix: [8], value: 14,
    trial: [8, 14, 9], slots: 3, palettePoint: [10, 54], slotPoints: [[4, 46], [10, 46], [16, 46]] }, entry.rawChoice.evidence)!;
  const why = renderSentence(raw.clause, entry.before.palette);
  assert.match(why, /selected trial begins with the red tile at pixel \(5, 47\)/);
  assert.match(renderSentence(raw.expected!, entry.before.palette), /red tile at pixel \(5, 47\) stays in place/);
  assert.doesNotMatch(why, /prefix of the/);
});
