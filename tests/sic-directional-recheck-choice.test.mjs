import test from 'node:test';
import assert from 'node:assert/strict';
import { createSicRecheckDirectionalControls } from '../src/sic/recheck-directional-controls.ts';

async function fixture(refs) {
  const family = createSicRecheckDirectionalControls();
  await family.attachPrograms({registerProgram: async () => ({
    run: ({situation}) => ({result:situation.routeSupported ? 'P07' : 'P05', receipt:{workflow:'test'}})
  })});
  const observation = (n) => ({ observation_ref:'session:epoch:1:revision:'+n+':frame:test',
    level_epoch:1, available_action_refs:refs, frame_hash:'test', state:'NOT_FINISHED' });
  const rows = [[1,0],[1,2]];
  const choose = (n,limit=10) => family.propose(observation(n), rows, refs.map(action_ref=>({action_ref,data:{}})),limit);
  return {choose, record:proposal => family.record(observation(1),observation(2),proposal.actions[0],rows,rows,proposal)};
}
for (const pair of [['ACTION1','ACTION2'],['ACTION4','ACTION3']]) {
  test('capture the actual tie then the remaining direction before its return for '+pair, async () => {
    const {choose,record} = await fixture(pair);
    const first = await choose(1);
    const prior = first.steps[0].resolutionExplanation.choice;
    assert.equal(prior.criterion,'input.encounter_order.input_order');
    assert.equal(prior.facts.comparison.alternative,pair[1]);
    assert.equal(prior.facts.comparison.probe,first.actions[0].action_ref);
    assert.equal(prior.facts.comparison.witnessedReturns,0);
    assert.ok(prior.expected);
    const snapshot = structuredClone(prior);
    await record(first);
    const next = await choose(2);
    const only = next.steps[0].resolutionExplanation.choice;
    assert.equal(only.criterion,'input.only');
    assert.equal(only.facts.comparison.probe,pair[1]);
    assert.equal(only.facts.comparison.otherInputs,0);
    assert.deepEqual(prior,snapshot);
  });
}
test('no certificate without a real comparison or an available operation',async()=>{
  assert.equal(await (await fixture(['ACTION2'])).choose(1),null);
  assert.equal(await (await fixture(['ACTION1','ACTION2'])).choose(1,0),null);
});
