import assert from 'node:assert/strict';
import test from 'node:test';
import {checkStep,inspectOpportunity} from '../../scripts/unified/activation-verdict.mjs';

function packet(){
  const gates=[3],plates=[4,5],missing=[4];
  const requests=[{id:'a',end:'response-to-conjunction/3',test:'observe-combined-effect',
    information:{requires:plates,affected:gates},missing}];
  const project={constraint:'test-activation',steps:[1],legs:[{}],scope:['a'],
    info:[{test:'combined-effect',sites:gates,in:1}],exercise:[{gates,plates,missing}],
    ending:{agents:[4],covered:[5]}};
  const reads=[{relation:'mobility',actual:{crates:[4],covered:[5]},revision:'exposed-condition'}];
  return [{requests,project},{reads,outcome:'contradicted'},{investigations:1,probes:1}];
}

test('contact, model mismatch and missing reading are different claims',()=>{
  const data=packet(),m=data[1].reads[0];
  assert.deepEqual(checkStep(...data),{present:true,outcome:'contradicted',
    revision:'exposed-condition',credit:undefined});
  m.actual.crates=[3];
  assert.equal(checkStep(...data).present,false);
  delete m.actual;
  assert.equal(checkStep(...data).present,null);
});
test('the obligation, forecast step, holders and charge must agree',()=>{
  for(const edit of [
    p=>{p.requests[0].information.requires=[4]},
    p=>{p.project.ending.agents=[]},
    p=>{p.project.info[0].in=2},
    p=>{p.project.scope=[]},
    (p,r,s)=>{s.investigations=0},
    (p,r,s)=>{s.probes=0}
  ]){
    const data=packet();
    edit(...data);
    assert.throws(()=>checkStep(...data),assert.AssertionError);
  }
});
test('an increase in cost supports an experiment, not an equal-cost bypass',()=>{
  const t={use:true,gates:[2],positions:[{before:1,after:2,required:true}]};
  const activation={sites:[2],plates:[3],length:3,allowed:true,complete:false,
    expanded:1,transitions:3};
  const a={expanded:2,transitions:5,influence:[t],activation};
  const run=(n=4,extra={})=>inspectOpportunity(a,{activateCuts:true,marginal:true,...extra},n);
  run();
  assert.throws(()=>run(3));
  assert.throws(()=>run(4,{noMilestone:true}));
  t.positions[0].after=1;
  assert.throws(()=>run());
  t.positions[0].required=false;
  assert.throws(()=>run());
  run(4,{uncut:true});
});