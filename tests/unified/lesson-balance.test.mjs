import test from 'node:test';
import assert from 'node:assert/strict';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {inspectLessons,donors,effects} from '../../scripts/unified/lesson-balance.mjs';

const versions=['neutralmeansat','neutralallat','neutralrecentat','neutralearlyat',''];
const lessons=c=>Promise.all(versions.map(k=>trainingPacket('counted-factored'+k+'permutation',c)));

test('the recipient never supplies a donor, even by a known equivalent opening',async()=>{
  const {inventory,groups}=donors();
  assert.equal(Object.keys(inventory).length,21);
  assert.equal(groups.taught.length,50);
  assert.equal(groups.external.length,88);
  assert.deepEqual(new Set([...groups.taught,...groups.external]),new Set(groups.all));
  let neutral;
  for(const fold of inventory.roles.groups){
    const p=await lessons(fold.test[0]);
    assert.deepEqual(inspectLessons(p),{initial:27,later:18});
    neutral??=p[1];
    assert.deepEqual(neutral,p[1]);
  }
});

test('detect leakage of an example, rule, coefficient, score or unregistered channel',async()=>{
  const original=await lessons('LS20');
  for(const mutate of [
    p=>p[1][0].roles.translated.yes++,
    p=>p[0][0].methods.then=p[4][0].methods.then,
    p=>p[2][0].discrimination.push({term:'command',weight:1}),
    p=>p[3][0].rewrite.effect.belief=.8,
    p=>p[1][0].transport[0]++,
    p=>p[4][0].extra=true]){
    const copy=structuredClone(original);
    mutate(copy);
    assert.throws(()=>inspectLessons(copy));
  }
});

test('joint credit after a missed first crossing is not a second common win',()=>{
  function arm(n){
    const row={code:'anonymous',levels:2,finished:n===2,won:n,opening:'same',cpuUs:5,
      steps:[{level:1,after:n?'second':'lost'},...n?[{level:2,after:'end'}]:[]],intents:[{},{}]};
    return {manifest:{policy:'same',fingerprint:'abc'},rows:[row]};
  }
  const result=effects([0,0,0,0,2].map(arm),['anonymous']);
  assert.equal(result.interaction.commonWins,1);
  assert.equal(result.interaction.jointWins,2);
  assert.equal(result.combined.net,2);
  assert.equal(result.interaction.actions,1);
  const opposite=effects([2,2,2,2,0].map(arm),['anonymous']);
  assert.equal(opposite.interaction.jointLosses,2);
  assert.deepEqual(opposite.combined.broken,['anonymous']);
})
