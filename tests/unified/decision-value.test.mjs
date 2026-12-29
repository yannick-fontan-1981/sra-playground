import test from 'node:test';
import assert from 'node:assert/strict';
import {valueOfTests} from '../../src/gsa/factors/decision-value.mjs';
import {conditionFamily} from '../../src/gsa/factors/condition-branches.mjs';
import {rehearse} from '../../src/gsa/factors/condition-rehearsal.mjs';
import {excursions} from '../../scripts/unified/condition-returns.mjs';

const probes=[{field:'colour',cost:1},{field:'order',cost:2,restore:1}];
const worlds=[0,1,2,3].map(n=>({colour:n%2,order:n>>1}));
const settings={hypotheses:worlds,targets:[['enter','wait']],probes,
  observe:(h,q)=>h[q.field],achieves:(h,a)=>(a==='enter')===!!h.order};
test('an equally balanced test can be worthless if only the other observation changes the right action',()=>{
  const x=valueOfTests(settings);
  assert.equal(x.best.probe.field,'order');assert.equal(x.best.cost,3);assert.equal(x.best.gain,2);
  assert.equal(x.base.score,2);
  assert(!valueOfTests({...settings,remaining:3,reserve:1}).best);
  assert(!valueOfTests({...settings,targets:[['enter']]}).best);
  assert.deepEqual(x,valueOfTests({...settings,hypotheses:[...worlds,...Array(50).fill(worlds[0])]}));
});
test('an unknown reading never contributes a guaranteed gain',()=>{
  const v=valueOfTests({...settings,hypotheses:[worlds[0],worlds[2]],
    observe:(h,q)=>h.order?h[q.field]:undefined});
  assert(!v.best);
  const hidden=valueOfTests({...settings,hypotheses:worlds,probes:[probes[1]],
    observe:h=>h.colour===0?null:h.order});
  assert(!hidden.best);
  assert.throws(()=>valueOfTests({...settings,probes:[{cost:-1}]}));
});
test('the return always costs a gesture and can supply its own delay observation',()=>{
  const k=3,scope=conditionFamily(k,{op:'some',responses:['state']});
  const start={any:0},prefix=[start,start];
  const there=excursions(k,false),back=excursions(k,true);
  for(const [i,q]of there.entries()){
    assert.equal(back[i].cost+back[i].restore,q.cost*2);
    assert.equal(q.input.length*2,back[i].input.length);
    assert.equal(back[i].input.at(-1).any,0);
  }
  const contexts=[{prefix,choices:there}];
  const r=rehearse(scope,[],prefix,back,contexts,{remaining:0});
  assert(r.classes>0);assert(!r.best);
  assert(!rehearse({...scope,truncated:true},[],prefix,back,contexts));
});
