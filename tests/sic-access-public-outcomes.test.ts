import assert from 'node:assert/strict';
import test from 'node:test';
import { planConditionalAccess } from '../src/sic/access-policy.ts';
import { createNativeBridge } from '../experiments/sic-blind-composition/native.mjs';

type Belief = { stage: number; explanations: number[] };
const start: Belief = { stage: 0, explanations: [1, 2] };
const finish: Belief = { stage: 3, explanations: [] };
const publicProblem = {
  initial: start,
  key: ({stage, explanations}: Belief) => String(stage) + '/' + explanations.join(','),
  goal: ({stage}: Belief) => stage === 3,
  budget: {commands: 3, states: 16},
  *choices(state: Belief) {
    if (state.stage === 0) {
      yield { action: 'act', outcomes: state.explanations.map(explanation => ({
        observation: 'same visible return', state: {stage: 1, explanations: [explanation]},
      })) };
    } else if (state.stage === 1 && state.explanations.length > 1) {
      yield { action: 'test a different condition', outcomes: state.explanations.map(explanation => ({
        observation: 'observed ' + explanation, state: {stage: 2, explanations: [explanation]},
      })) };
    } else if (state.explanations.length === 1) {
      yield { action: 'use law ' + state.explanations[0], outcomes: [{observation: 'won', state: finish}] };
    }
  },
};

test('a shared observation retains incompatible latent outcomes instead of authorizing the last one', () => {
  const result = planConditionalAccess(publicProblem);
  assert.equal(result.status, 'no-policy');
  assert.equal(result.policy, null);
});

test('a public experiment separates preserved rivals before either is used', () => {
  const result = planConditionalAccess({
    ...publicProblem,
    mergeIndistinguishable: states => ({
      stage: states[0]!.stage,
      explanations: [...new Set(states.flatMap(state => state.explanations))].sort(),
    }),
  });
  assert.equal(result.worstCommands, 3);
  const followup = result.policy?.branches['same visible return'];
  assert.equal(followup?.action, 'test a different condition');
  assert.equal(followup?.branches['observed 1']?.action, 'use law 1');
  assert.equal(followup?.branches['observed 2']?.action, 'use law 2');
  assert.equal(planConditionalAccess({
    ...publicProblem,
    budget: {commands: 2, states: 16},
    mergeIndistinguishable: states => ({
      stage: states[0]!.stage, explanations: states.flatMap(state => state.explanations),
    }),
  }).policy, null);
});

test('both physical worlds use the public disambiguation ticket before a role is consumed', async () => {
  const solution = planConditionalAccess({
    ...publicProblem,
    mergeIndistinguishable: states => ({
      stage: states[0]!.stage,
      explanations: [...new Set(states.flatMap(state => state.explanations))].sort(),
    }),
  });
  assert.ok(solution.policy);
  const nodes = Object.fromEntries(['start','same visible return','observed 1','observed 2','won','wrong'].map(view => [view,{view}]));
  for (const hidden of [1,2]) {
    // Only the executor can read this value. The ticket producer consumes
    // the same public policy and the view recorded by the native service.
    let current: typeof solution.policy | null = solution.policy;
    let view = 'start';
    const played: string[] = [];
    const runtime = createNativeBridge({
      actions: ['act','test a different condition','use law 1','use law 2'],
      budget: {commands:3,states:16}, worlds: [{start:'start',nodes}],
    },{
      decide: () => current ? {action:current.action} : {stop:'completed'},
      expects: ({ view: observation }: {view:string}) => Object.hasOwn(nodes, observation),
      record({view: observation}: {view:string}) {
        current = current?.branches[observation] ?? null;
        return {received:true};
      },
      checkpoint: () => null,
      restore() { throw new Error('The physical witness does not restore authored state'); },
    });
    let ticket = await runtime.start();
    while (ticket?.action) {
      assert.equal(ticket.nativeTicket,true);
      const action:string = ticket.action;
      played.push(action);
      if (view==='start' && action==='act') view='same visible return';
      else if (view==='same visible return' && action==='test a different condition') view='observed '+hidden;
      else if (view==='observed '+hidden && action==='use law '+hidden) view='won';
      else view='wrong';
      const next = await runtime.advance({view,outcome:view==='won'?'win':null});
      assert.equal(next.nativeSealed,true);
      assert.notEqual(view,'wrong');
      ticket = next.decision;
    }
    assert.equal(view,'won');
    assert.deepEqual(played,['act','test a different condition','use law '+hidden]);
  }
});
