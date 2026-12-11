import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { feedbackChoiceRationale, type FeedbackChoiceFacts } from '../src/sic/choice-feedback-trial-rationale.ts';
import { createSicVerifyOrderedFeedback } from '../src/sic/feedback-trial.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

test('only a witnessed first rejection links the single-rule estimate to a larger union', () => {
  for (const [bound, feedbackRuleCount, candidates, worstResidual, values] of
    [[5,10,16,4,[8,14,9]], [23,12,62,9,[8,14,9,6]]] as const) {
    const openingForecast = { beforeRef:'submitted', afterRef:'marked', values, bound };
    const row = { before:'submitted', ref:'marked', values, marks:values.map((_, i) => i % 2) };
    const facts: FeedbackChoiceFacts = { command:'ACTION6', active:true, knownSubmission:false, value:14, prefix:[],
      slots:values.length, openingForecast, candidates, worstResidual, feedbackRuleCount, feedbackRows:[row] };
    const read = (override: Partial<FeedbackChoiceFacts> = {}, refs = ['marked','submitted']) =>
      feedbackChoiceRationale({...facts, ...override}, refs)!;
    const current = read();
    assert.ok(isReasoningClause(current.clause));
    assert.match(renderSentence(current.clause), new RegExp(
      `predicted at most ${bound} remaining answers with 1 rule.*${feedbackRuleCount} possible rules.*${candidates} distinct answers remain.*predicts at most ${worstResidual}`));
    for (const altered of [read({openingForecast:undefined}), read({}, ['marked']), read({}, ['submitted']),
      read({feedbackRows:[{...row, values: [...values].reverse()}]}), read({feedbackRows:[row,row]}),
      read({feedbackRows:[{...row, before:'other'}]}), read({feedbackRuleCount:1}), read({candidates:bound})]) {
      assert.doesNotMatch(renderSentence(altered.clause), /predicted at most/);
      assert.deepEqual(altered.expected, current.expected);
    }
  }
});

test('a recorded opening estimate expires after one command and cannot change the chosen tile', async () => {
  const corpus = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-series04-public-clarity.json.gz', import.meta.url))).toString());
  const find = (n: number) => corpus.evidence.find((item: any) => item.game === 'MIND' && item.sequence === n);
  const entry = find(75), follow = find(76);
  const measure = async (board: any, n: number) => measureNativeObservation({ frame_rows: board.frame,
    frame_hash: await publicFrameHash(board.frame), level: board.level, levels_completed: board.levelsCompleted,
    state: board.state, palette: board.palette, available_action_refs: board.availableActionIds.map((id:number) => 'ACTION' + id) },
    n, entry.decisionRef.split(':epoch:')[0]);
  const [before, after, next] = await Promise.all([measure(entry.before,75),measure(entry.after,76),measure(follow.after,77)]);
  for (const bound of [undefined,155,80]) {
    const family = createSicVerifyOrderedFeedback();
    const local = structuredClone(entry.proposal.local);
    // Use the real 155 estimate, a missing estimate, then a deliberately low
    // estimate to test the display independently of the finite solver.
    if (bound !== undefined) local.submissionProjection = {...local.plan, worstResidual:bound};
    family.restore({state:local, retained:null});
    await family.attachPrograms!({registerProgram:async () => ({run:async ({situation}:any) => ({
      result:situation.submissionControlObserved ? 'P02':'P05', receipt:{},
    })})} as any);
    const submit = await family.propose(before,entry.before.frame,[],entry.remaining);
    assert.ok(submit);
    await family.record(before,after,submit.actions[0]!,entry.before.frame,entry.after.frame,submit,0,[]);
    assert.equal(family.state().state?.openingForecast?.bound,bound);
    const reply = await family.propose(after,follow.before.frame,[],follow.remaining);
    assert.ok(reply);
    assert.deepEqual(reply.actions,follow.proposal.actions);
    const why = renderSentence(reply.steps[0]!.resolutionExplanation!.choice!.clause);
    assert.equal(why.includes('predicted at most 80 remaining answers with 1 rule'),bound === 80);
    assert.doesNotMatch(why,/predicted at most 155/);
    await family.record(after,next,reply.actions[0]!,follow.before.frame,follow.after.frame,reply,0,[]);
    assert.equal(family.state().state?.openingForecast,undefined);
  }
});
