import test from 'node:test';
import assert from 'node:assert/strict';
import {Pursuit,grounds} from '../../src/gsa/factors/pursuit.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {investigate} from '../../scripts/unified/pursuit-results.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

const cmd=v=>Array.isArray(v)?{d:6,p:v}:{d:v};
const proposal=(route,relation='source',utility=1)=>({command:cmd(route[0]),route,relation,utility});
const testEffect={id:'claim',expect:1,projection:true};
const result={id:'claim',actual:1,matched:true};
const expected=[{proof:{expected:.75}}];
function show(s,path,ref,won=false,match=true){
  s.observe(proposal(path),ref,[testEffect],[{...result,matched:match}],won,expected);
}
function learned(o={}){
  const s=new Pursuit(o);
  show(s,[2,3],'a');
  show(s,[3],'b',true);
  s.reset();
  return s;
}
test('the first verified prefix alone cannot give its own method credit',()=>{
  const s=new Pursuit();
  show(s,[2,3],'a');
  const t=proposal([3]);
  s.assess([t]);
  assert(!t.progress);
  show(s,[1],'b',true);
  assert.equal(s.credit.size,0);
  show(s,[2,3],'c');
  s.reset();
  show(s,[3],'d',true);
  assert.equal(s.credit.size,0);
});
test('require a re-proposed exact suffix and a licensed first input even across changes of explanation',()=>{
  const s=learned();
  show(s,[4,1,3],'c');
  const next=proposal([1,3],'other'),rejected=[
    proposal([1,2]),proposal([1]),{...proposal([1,3]),command:cmd(2)},proposal([1,3],'weak',-1)];
  s.assess([...rejected,next]);
  assert(rejected.every(t=>!t.progress));
  assert.equal(next.progress.family,'source');
  assert.equal(next.progress.ref,'c');
  assert.equal(next.progress.learned.ref,'b');
  assert.equal(next.utility,1+Math.log(2)*.75);
  s.observe(next,'d',[testEffect],[result],false,expected);
  const last=proposal([3]);
  s.assess([last]);
  assert.equal(last.progress.kept,2);
  assert.equal(last.progress.first,'c');
  show(s,[3],'e');
  assert.deepEqual(s.credit.get('source'),{yes:1,no:1,ref:'e'});
  show(s,[4,1,3],'f');
  const again=proposal([1,3]);
  s.assess([again]);
  assert(!again.progress);
});
test('a contrary observation, absent evidence or a restoration interrupts the endorsement',()=>{
  for(const mode of ['wrong','missing','reset']){
    const s=learned();
    show(s,[2,4],'c',false,mode==='wrong'?false:mode==='missing'?null:true);
    if(mode==='reset')s.reset();
    const plan=proposal([4]);
    s.assess([plan]);
    assert(!plan.progress);
  }
  const indirect={position:true,id:'position'};
  const direct={projection:true,id:'other'};
  assert.deepEqual(grounds([indirect,testEffect],[{id:'position',matched:true}]),[]);
  assert.deepEqual(grounds([testEffect,direct],[result,{id:'other',matched:false}]),[]);
  assert.deepEqual(grounds([indirect],[{id:'position',matched:true}]),[{id:'position',belief:.5}]);
});
test('point forecasts work by value and a silent observation changes no score',()=>{
  const s=learned({observePursuit:true});
  show(s,[[1,2],[5,4]],'c');
  const plans=[proposal([[5,4]]),proposal([[4,5]])];
  s.assess(plans);
  assert(plans[0].progress);
  assert.equal(plans[0].utility,1);
  assert(!plans[1].progress);
});
test('a post-hoc audit independently checks dates, measured effects, plans and prior success',()=>{
  const s=new Pursuit(),decisions=[],steps=[];
  for(const [i,path]of [[2,3],[3],[1,[5,4]],[[5,4]]].entries()){
    const t=proposal(path),win=path.length===1;
    s.assess([t]);
    const source='t'+i;
    show(s,path,source,win);
    steps.push({level:i<2?1:2,...(i<3?{action:path[0]}:{action:6,point:{x:5,y:4}})});
    decisions.push({source,after:'t'+(i+1),outcome:win?'credit':'confirmed',modelReceipt:{observed:[result]},
      modeling:{question:{relation:t.relation,steps:path,progress:t.progress,hypotheses:[{...testEffect,appraisal:expected[0].proof}]}}});
  }
  const run=d=>investigate({steps,won:2},d,'counted-factoredpursuit');
  assert.equal(run(decisions).events[0].delivery,'credited');
  for(const corrupt of [d=>d[3].modeling.question.progress.ref='t3',d=>d[2].modelReceipt.observed[0].actual=0,
    d=>d[3].modeling.question.progress.learned.yes++,d=>d[2].modeling.question.steps[1][1]++]){
    const copy=structuredClone(decisions);
    corrupt(copy);
    assert.throws(()=>run(copy));
  }
});
test('the arbitration intervention keeps teacher packets identical',async()=>{
  const baseline='factoredoutcome',next='factoredpursuit';
  assert.equal(configuration(baseline).pursue,false);
  assert.equal(configuration(next).pursue,true);
  assert.equal(configuration(next+'withoutpursuit').pursue,false);
  for(const k of ['trackcredit','trackproof','trackestimate','trackweight'])
    assert(configuration(next+'without'+k).pursue);
  for(const prefix of ['factored','factoredneutralallat']){
    const a=prefix+'outcome',b=prefix+'pursuit';
    assert.equal(studentPolicy(b),next);
    assert.deepEqual(await trainingPacket(a,'SS01'),await trainingPacket(b,'SS01'));
  }
});
