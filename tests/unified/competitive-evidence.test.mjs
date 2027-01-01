import assert from 'node:assert/strict';
import test from 'node:test';
import {competition,cheaper} from '../../src/gsa/knowledge/common/competitive-evidence.mjs';
import {episode} from '../../scripts/unified/correspondence-episode.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {design,original,arms} from '../../scripts/unified/unit-study.mjs';

test('merely proposed, refuted or weak explanations cannot discard a stronger one',()=>{
  const c=competition();
  const open=()=>true,closed=()=>false;
  assert(c.worth([1],open));
  assert(c.worth([2],closed));
  c.accept([2],false);
  assert(!c.worth([2],closed));
  assert(c.worth([9],open));
  c.accept([9],true);
  assert(c.worth([8],open));
  assert(!c.worth([9],()=>assert.fail()));
  assert(!c.worth([10],open));
});
test('the first best justified offer survives every pruning of a stream of four offers',()=>{
  // 0 = refuted, 1 = one-way, 2 = two-way. The bound can be weak
  // (true) but cannot rule out an actually two-way reading.
  const candidates=[[0,1],[0,2],[1,0]].flatMap(price=>[
    {price,valid:0,possible:false},{price,valid:0,possible:true},
    {price,valid:1,possible:false},{price,valid:1,possible:true},
    {price,valid:2,possible:true}
  ]);
  const choose=(offers,first,preferEvidence,bounded)=>{
    let best;
    const c=competition({first,preferEvidence});
    for(const entry of offers){
      const {price,valid,possible}=entry;
      if(bounded&&!c.worth(price,()=>possible))continue;
      if(!valid)continue;
      c.accept(price,valid===2);
      if(!best||preferEvidence&&valid!==best.valid&&valid>best.valid||
        (!preferEvidence||valid===best.valid)&&!first&&cheaper(price,best.price))best=entry;
    }
    return best;
  };
  for(let n=0;n<candidates.length**4;n++){
    const offers=Array.from({length:4},(_,i)=>({...candidates[Math.floor(n/candidates.length**i)%candidates.length]}));
    for(const first of [false,true])for(const prefer of [false,true])
      assert.equal(choose(offers,first,prefer,true),choose(offers,first,prefer,false));
  }
});
test('a cheaper retained question funds continuation without changing the shared prefix',async()=>{
  const {createCommon}=await detached('term-inquiry');
  const problem={...design(original.seed)[27].spec,control:'inverse'};
  for(const view of ['horizontal','vertical']){
    const play=opts=>episode(problem,view,createCommon,{...arms.model,terms:{...arms.model.terms,...opts}});
    const prior=play({}),limited=play({boundQuestions:true});
    const current=play({boundQuestions:true,checkReverse:true});
    assert(current.credit);
    assert(current.detail.some(t=>t.hypothesis?.oneWay));
    for(const priorRun of [prior,limited]){
      assert.equal(priorRun.credit,false);
      assert.equal(priorRun.stop,'capacity');
      assert.deepEqual(current.actions.slice(0,priorRun.actions.length),priorRun.actions);
      for(const [i]of priorRun.actions.entries())
        assert.deepEqual(priorRun.detail[i].hypothesis?.question,current.detail[i].hypothesis?.question);
    }
  }
});