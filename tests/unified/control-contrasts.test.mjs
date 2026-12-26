import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {opportunity,separation} from '../../src/gsa/factors/opportunity.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('only a useful distinction justifies consuming a common option',()=>{
  const worlds=[{x:1,path:[1,2]},{x:2,path:[2,1]}];
  const trial=(w,c)=>({key:c===1?0:w.x,cost:c===3?4:2,answer:!(c===4&&w.x===2)});
  assert.equal(separation([1,1,2,2]),.5);
  assert.equal(opportunity([4,3,1,2],worlds,trial).choice,2);
  assert.equal(opportunity([3,1],worlds,trial).choice,1);
  assert.equal(opportunity([4,3],worlds,trial).choice,3);
});
test('withdraw the common experiment and the counter budget independently',()=>{
  const a=configuration('factoredrelative');
  for(const cut of ['probevalue','counterlimit','probevaluecounterlimit']){
    const b=configuration('factoredrelativewithout'+cut);
    assert.deepEqual(b,{...a,noProbeValue:cut.includes('probevalue'),noCounterLimit:cut.includes('counterlimit')});
  }
});
test('calibrate single use, order, overflow and restoration on distinct public interventions',()=>{
  const {results,proof}=read(evidence+'U148g-controls.json.gz');
  assert.equal(proof,digest(results));
  let resets=0,pairs=0,third=0;
  for(const game of results)for(const v of game.levels){
    assert(v.pairs.every(t=>t.same));
    assert(v.rows.filter(t=>t.repeat).every(t=>t.repeat.same));
    assert.equal(v.orderPairs.length,v.first.active.length*(v.first.active.length-1)/2);
    assert(v.orderPairs.every(t=>t.same));
    resets+=v.restorations;pairs+=v.orderPairs.length;
    const compatible=v.challenge?.fits??v.all;
    assert(compatible.length);
    for(const k of compatible){
      assert(k.endsWith('/cycle/count'));
      assert.equal(v.scores[k],v.scorable);
      assert(v.wins.every(t=>t.fit.includes(k)));
    }
    if(v.challenge){
      assert.equal(v.challenge.path.length,3);
      assert(v.all.some(k=>!compatible.includes(k)));
      third++;
    }
  }
  assert.equal(pairs,336);assert.equal(resets,104);assert.equal(third,2);
});
