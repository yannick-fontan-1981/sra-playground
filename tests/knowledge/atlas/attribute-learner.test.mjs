import assert from 'node:assert/strict';
import test from 'node:test';
import {attributeLearner} from '../../../src/gsa/knowledge/atlas/attribute-learner.mjs';
import {trials,instantiate} from '../../../scripts/unified/disjoint-signs.mjs';
import {episode} from '../../../scripts/unified/sign-comparison.mjs';

const take=(pair,id=0)=>trials().find(t=>t.pair===pair&&t.id===id);

test('An identical opening cannot pass a hidden scope or finality to the public reader',()=>{
  for(const {pair}of trials().filter(t=>!t.id)){
    const prior=[0,1].map(id=>{
      const environment=instantiate(take(pair,id));
      const reader=attributeLearner(),x=environment.draw();
      assert.deepEqual(Object.keys(x),['frame','menu','remaining']);
      const v=reader.consider(x);
      return {x,v};
    });
    assert.deepEqual(prior[0],prior[1]);
  }
});
test('Effect attribution has to survive a prediction not used to select the law',()=>{
  const [whole,part]=[0,1].map(i=>episode(take('extent',i),0,'attribute'));
  assert.deepEqual([whole.length,part.length],[2,6]);
  assert(whole.gained&&part.gained);
  assert.deepEqual(whole.events[0].prior,part.events[0].prior);
  assert(whole.events[0].score.size>1);
  assert.deepEqual(whole.events[0].result.effects,['every']);
  assert(!part.events[0].result.effects.includes('every'));
  assert(whole.events[1].score.size===1&&whole.events[1].score.hit);
  assert(part.events.slice(2).some(t=>t.score.size===1&&t.score.hit));
});
test('Last-action incompatibility is different from a robust common choice',()=>{
  for(const id of [0,1]){
    const deferred=episode(take('deadline',id),0,'attribute');
    assert.equal(deferred.length,0);
    assert.equal(deferred.stopped,'irreversible-disagreement');
    const shared=episode(take('agreement',id),0,'attribute');
    assert.equal(shared.length,1);
    assert(shared.gained&&shared.events[0].prior.interpretation.proposal.coincident);
  }
});
test('No assistance is smuggled into the autonomous construction',()=>{
  let called=0;
  const make=options=>{
    assert.deepEqual(options,{});
    called++;
    return attributeLearner(options);
  };
  episode(take('remote'),0,'attribute',{make});
  assert.equal(called,1);
  const results=['attribute','links','segments','both'].map(k=>episode(take('joint'),0,k));
  assert.deepEqual(results.map(t=>t.gained),[false,false,false,true]);
});
