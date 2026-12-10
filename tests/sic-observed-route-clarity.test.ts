import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { createSicObservedRouteIntervention } from '../src/sic/observed-route-intervention.ts';
import { observedPressureRecoveryGroup } from '../src/sic/public-input-exploration.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { observedRouteChoiceRationale, observedRouteReturnClause, readObservedRouteReturn,
  type RouteChoiceFacts, type RouteObservationFacts } from '../src/sic/choice-observed-route-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-observed-route-opening-public.json.gz', import.meta.url))).toString());
const palette = fixture.opening[1].observation.palette;
async function proposed() {
  const family = createSicObservedRouteIntervention();
  family.restore!(structuredClone(fixture.acquired));
  const observation = fixture.opening[1].observation;
  const proposal = await family.proposeInGroup!(observedPressureRecoveryGroup, observation,
    fixture.opening[1].before.frame, observation.available_action_refs.map((action_ref: string) => ({ action_ref, data: {} })), 16);
  assert.ok(proposal);
  return { family, observation, proposal };
}

test('a public opening prefix explains the plan once, then names what each cursor step checks', async () => {
  const { proposal, observation } = await proposed();
  assert.equal(proposal.actions.length, 6);
  for (const [index, step] of proposal.steps!.entries()) {
    const raw = (step as any).resolutionExplanation.choice;
    assert.ok(raw);
    const at = { observationRef: observation.observation_ref, sequence: 94, level: observation.level_epoch, stepIndex: index };
    assert.ok(captureChoiceRationale(raw, at), 'The native facts and clauses survive the presentation boundary');
    const facts = raw.facts as RouteChoiceFacts;
    assert.deepEqual(facts.before, proposal.scene);
    assert.equal(facts.selected.actor, proposal.route[index].actor);
    assert.equal(facts.source.actorBefore, index ? proposal.route[index - 1].actor : proposal.scene.actor);
    assert.equal(facts.source.prefixIndex, index);
    assert.equal(facts.source.totalPrefixSteps, 6);
    assert.equal(facts.colors.carrier, fixture.roles.carrier);
    const why = renderSentence(raw.clause, palette), expected = renderSentence(raw.expected, palette);
    assert.match(why, /wall.*row|wall.*column/);
    assert.match(expected, /green marked piece/);
    if (index) {
      assert.doesNotMatch(why, /cost|compares corridors/);
      assert.match(why, /remains closed/);
    }
    assert.ok(raw.evidence.includes(observation.observation_ref));
  }
});

test('a measured return preserves the prior choice and names the still closed wall, before the toggle', async () => {
  const { family, proposal, observation } = await proposed();
  const before = fixture.opening[1], after = fixture.opening[2].observation;
  const recorded = await family.record!(observation, after, proposal.actions[0], before.before.frame, before.after.frame, proposal, 0, before.after.frames);
  const facts = readObservedRouteReturn(recorded.resolutionObservation, observation.observation_ref, after.observation_ref);
  assert.ok(facts);
  assert.equal(facts.matched, true);
  assert.equal(facts.choice.selected.actor, facts.next!.actor);
  assert.equal(facts.next!.walls.includes(facts.choice.selected.target), true);
  const text = renderSentence(observedRouteReturnClause(facts), palette);
  assert.match(text, /magenta cursor reached/);
  assert.match(text, /green marked piece.*stayed in place/);
  assert.match(text, /wall.*remains closed/);
  assert.doesNotMatch(text, /prediction held|pixels changed|level .*complete/i);
  const choice = captureChoiceRationale((proposal.steps![0] as any).resolutionExplanation.choice, {
    observationRef: observation.observation_ref, sequence: 94, level: observation.level_epoch, stepIndex: 0,
  })!;
  const plan = { resolutionEvidence: { choice, observations: [], alternatives: [] } } as any;
  const receipt = { sessionId: 'sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9', sequence: 95, command: 1,
    fromLevel: observation.level_epoch, toLevel: observation.level_epoch, translation: null, stationary: null, changes: null,
    nativeCheck: { family: family.id, matched: true, reason: 'projected_route_effect_observed',
      observationRef: after.observation_ref, observationFacts: facts } } as any;
  const projected = projectResolutionReasoning(receipt, plan, false)!;
  assert.equal(projected.findingCoversObservation, true);
  assert.equal(renderSentence(projected.finding!, palette), text);
  const altered = { ...facts, next: { ...facts.next!, actor: facts.choice.before.actor }, matched: false };
  const revised = projectResolutionReasoning({ ...receipt, nativeCheck: { ...receipt.nativeCheck, matched: false, observationFacts: altered } }, plan, false)!;
  assert.deepEqual(revised.why, projected.why, 'The later return cannot rewrite what motivated the original command');
  assert.match(renderSentence(revised.finding!, palette), /did not reach the expected square/);
});

test('foreign, absent and malformed physical returns cannot support a composed result', async () => {
  const { family, proposal, observation } = await proposed();
  const step = fixture.opening[1], after = fixture.opening[2].observation;
  const recorded = await family.record!(observation, after, proposal.actions[0], step.before.frame, step.after.frame, proposal, 0, step.after.frames);
  const facts = recorded.resolutionObservation as RouteObservationFacts;
  assert.equal(readObservedRouteReturn(facts, 'foreign', after.observation_ref), undefined);
  assert.equal(readObservedRouteReturn(facts, observation.observation_ref, 'future'), undefined);
  for (const changed of [undefined, { ...facts, matched: {} }, { ...facts, visibleArrival: 'yes' },
    { ...facts, next: { ...facts.next, actor: -1 } }, { ...facts, completedLevel: 0 }]) {
    assert.equal(readObservedRouteReturn(changed, observation.observation_ref, after.observation_ref), undefined);
  }
});

test('a score change alone does not become a witnessed physical arrival', async () => {
  const { family, proposal, observation } = await proposed();
  const before = fixture.opening[1].before.frame;
  const scored = { ...observation, levels_completed: observation.levels_completed + 1,
    observation_ref: observation.observation_ref.replace(':revision:95:', ':revision:96:') };
  const result = await family.record!(observation, scored, proposal.actions[0], before, before, proposal, 0, [before]);
  const facts = readObservedRouteReturn(result.resolutionObservation, observation.observation_ref, scored.observation_ref)!;
  assert.ok(facts);
  assert.equal(facts.visibleArrival, false);
  const text = renderSentence(observedRouteReturnClause(facts), palette);
  assert.match(text, /did not verify the arrival/);
  assert.match(text, /Level 6 is complete/);
  assert.doesNotMatch(text, /appeared in the matching/);
});

test('distance ties and possible meetings stay conditional in the independent reason channel', async () => {
  const { proposal } = await proposed();
  const facts = structuredClone((proposal.steps![0] as any).resolutionExplanation.choice.facts) as RouteChoiceFacts;
  const diverted = { ...facts, selected: { ...facts.selected, kind: 'divert' },
    source: { ...facts.source, targetDistance: 2, firstWallDistance: 2 } };
  const why = renderSentence(observedRouteChoiceRationale(diverted, ['test'])!.clause, palette);
  assert.equal(why.match(/requires 2 moves/g)?.length, 2);
  assert.doesNotMatch(why, /cursor can reach.*before the wall/);
  assert.match(why, /cursor approaches.*check whether Space may close/);
  assert.doesNotMatch(why, /Up may close/);
  const remapped = { ...diverted, source: { ...diverted.source, interventionAction: 'ACTION7' } };
  assert.match(renderSentence(observedRouteChoiceRationale(remapped, ['test'])!.clause, palette), /Action 7 may close/);
  const meeting = { ...facts, selected: { ...facts.selected, kind: 'meet' }, source: { ...facts.source, meetingTurn: 3 } };
  const predicted = renderSentence(observedRouteChoiceRationale(meeting, ['test'])!.clause, palette);
  assert.match(predicted, /rival may reach/);
  assert.doesNotMatch(predicted, /will meet|predicts that .*meet/);
});
