import { pushAccessFinding } from '../src/sic/push-access-clarity.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { explainPushAccessStep, type PushAccessPlan } from '../src/sic/observed-push-access.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function support(vertical: boolean, size: number): PushAccessPlan {
  const cell = (n: number) => vertical ? '3,' + (12 - n * 2) : (n * 3) + ',6';
  const bodies = Array.from({ length:size }, (_,i) => cell(i + 1));
  const landing = cell(size + 1), goal = cell(size + 2);
  return {
    start: { actor:cell(0), bodies, supports:[] }, goal, template:'t',
    steps:[{ command:{action_ref:vertical ? 'ACTION1' : 'ACTION4', data:{}}, pushed:true,
      after:{actor:cell(1), bodies:bodies.slice(1), supports:[landing]} }],
    field:{ water:[landing], ground:[], marks:[], gates:[], goal },
    selection:{ commands:9, firstPush:0, basis:'regular' }, plannedSupport:landing,
    supportProof:{ ref:'conversion', crossingRef:'entry' },
    evidence:['another', 'conversion', 'entry']
  };
}

test('The past landing explains the forecast but does not certify the present push or a full crossing', () => {
  for (const [vertical, size] of [[false,2],[true,3],[true,1]] as const) {
    const plan = support(vertical, size);
    const choice = explainPushAccessStep(plan,0).choice;
    assert.ok(isReasoningClause(choice.clause));
    assert.deepEqual(choice.facts.supportProof, plan.supportProof);
    const why = renderSentence(choice.clause);
    assert.match(why, /An earlier push formed a foothold and the controlled piece moved onto a matching foothold/);
    assert.match(why, /can form a foothold at pixel .* on the water/);
    assert.doesNotMatch(why, /crossed|will form/);
    assert.match(renderSentence(choice.expected!), /reaches pixel .*forms a foothold at pixel/);
    for (const edit of [
      { evidence:['another','entry'] }, { evidence:['conversion','another'] },
      { supportProof:undefined }, { supportProof:{ref:'entry',crossingRef:'entry'} },
      { field:{...plan.field,water:[plan.goal]} },
    ]) {
      const other = explainPushAccessStep({...plan,...edit},0).choice;
      assert.equal(other.facts.supportProof, undefined);
      assert.doesNotMatch(renderSentence(other.clause), /formed|moved onto/);
      assert.deepEqual(other.expected, choice.expected);
    }
  }
});

test('Entering the support under a block differs from extending the route onto water', () => {
  for (const vertical of [false, true]) {
    const plan = support(vertical, 1);
    const first = plan.start.bodies[0]!;
    plan.start.supports.push(first);
    plan.steps[0]!.after.supports.push(first);
    plan.field.water.push(first);
    const read = () => explainPushAccessStep(plan, 0).choice;
    const choice = read();
    assert.ok(isReasoningClause(choice.clause));
    assert.match(renderSentence(choice.clause), /can push the block at pixel .* to clear the foothold for the controlled piece.*can form the next foothold at pixel/);
    assert.match(renderSentence(choice.expected!), /reaches pixel .*forms a foothold at pixel/);
    plan.field.water.pop();
    assert.doesNotMatch(renderSentence(read().clause), /next foothold/);
    plan.field.water.push(first);
    plan.start.supports.pop();
    plan.steps[0]!.after.supports.pop();
    assert.doesNotMatch(renderSentence(read().clause), /next foothold/);
    plan.start.supports.push(first);
    plan.steps[0]!.after.supports.push(first);
    assert.doesNotMatch(renderSentence(explainPushAccessStep({ ...plan, supportProof: undefined }, 0).choice.clause), /next foothold/);
  }
});

test('The block can reach a known support one push before it creates a new one', () => {
  for (const vertical of [false, true]) {
    const plan = support(vertical, 2);
    const [first, landing] = plan.start.bodies as [string,string];
    const start = { ...plan.start, bodies:[first], supports:[landing] };
    const step = plan.steps[0]!;
    plan.start = start;
    plan.field.water.push(landing);
    plan.steps = [
      { command:step.command, pushed:true, after:{ actor:first, bodies:[landing], supports:[landing] } },
      { command:step.command, pushed:true, after:{ actor:landing, bodies:[], supports:[landing,...step.after.supports] } }
    ];
    const read = () => explainPushAccessStep(plan, 0).choice;
    const choice = read();
    assert.ok(isReasoningClause(choice.clause));
    assert.match(renderSentence(choice.clause), /can push the block .* onto the foothold at pixel .*The next push can form a foothold at pixel/);
    const family = 'sic_public_input_exploration';
    const observationFacts = { family, schema:'sic.push-access.return.v1', beforeRef:'a', afterRef:'b',
      before:plan.start, after:plan.steps[0]!.after, marks:[], gates:[], delta:vertical ? [0,-2]:[3,0] };
    const receipt = { command:vertical ? 1:4, fromLevel:1, toLevel:1, nativeCheck:{ family, matched:true,
      observationRef:'b', reason:'push_access_step_confirmed', observationFacts } };
    const finding = pushAccessFinding(receipt as never,
      { ...choice, capturedAt:{stepIndex:0,observationRef:'a'} } as never);
    assert.ok(finding && isReasoningClause(finding));
    assert.match(renderSentence(finding), /block moved from pixel .* onto the foothold/);
    assert.doesNotMatch(renderSentence(finding), /formed|next push/);
    plan.steps.pop();
    assert.doesNotMatch(renderSentence(read().clause), /next push/);
  }
});
