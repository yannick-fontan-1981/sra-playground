import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {evidence} from '../../src/gsa/factors/interventions.mjs';
import {RelationalPurpose,obligationCounts,WitnessWindow,witnessCounts,proposalWindow}
  from '../../src/gsa/factors/relational-purpose.mjs';

const command=i=>({d:6,p:[i,0]});
function reading(){
  const values=[0,0,0],positions=values.map((_,i)=>[i,0]);
  return {values,positions,points:positions,allowed:values.map(()=>[1]),read:n=>n?.values,
    history:evidence(),visited:new Set(),source:'observed',relation:'effect',
    signals:values.map((_,i)=>({origin:i,variable:i,linked:[],sign:'same'}))};
}
function make(carry=true){
  const w=new WitnessWindow(witnessCounts(),carry);
  w.examined=true;w.issue=reading();return w;
}
const current={values:[0,0,0]},successor={values:[1,0,0]};
test('A prediction is frozen for the command actually selected; hearing alone gives no authority',()=>{
  for(const carry of [true,false]){
    const w=make(carry);
    w.project(current,command(0));
    assert.deepEqual(w.pending.forecast,successor.values);
    w.observe(command(0),successor,false);
    assert.equal(w.stats.exact,1);assert.equal(w.stats.altered,1);
    const g=w.take(successor);
    assert.equal(!!g,carry);
    assert.equal(w.stats.available,1);assert.equal(w.stats.accepted,+carry);
    if(g){assert.equal(g.history.samples.length,1);assert.deepEqual(g.values,successor.values)}
    assert.equal(w.take(successor),undefined);
  }
});
test('A disagreement revises the observed effect, not the old forecast',()=>{
  const w=make();
  w.project(current,command(0));
  const initial=w.pending.forecast;
  const unexpected={values:[0,1,0]};
  w.observe(command(0),unexpected,false);
  assert.equal(w.stats.wrong,1);assert.equal(w.stats.exact,0);
  assert.deepEqual(initial,successor.values);
  const offer=w.take(unexpected);
  assert(offer.conflict);
  assert.deepEqual(offer.history.samples[0].changed,[1]);
});
test('A different command, no response, stale values and credit cannot become observed transitions',()=>{
  for(const [i,n,credit]of [[1,successor,false],[0,undefined,false],[0,successor,true],[0,{},false]]){
    const w=make();w.project(current,command(0));w.observe(command(i),n,credit);
    assert.equal(w.stats.received,0);
    assert.equal(w.take(successor),undefined);
  }
  const w=make();w.project(current,command(0));w.observe(command(0),successor,false);
  assert.equal(w.take(current),undefined);
  assert.equal(w.stats.lost,1);
});
test('A bounded prefix cannot cross a boundary or issue a decision for the owner',()=>{
  const w=make();w.issue.history.samples=Array(64).fill({});
  w.project(current,command(0));assert.equal(w.stats.exhausted,1);
  const m=witnessCounts(),p=new RelationalPurpose(obligationCounts(),{active:true,witness:m,carry:true});
  p.window=make();p.window.stats=m;
  assert.equal(p.consider(current,[6],{command:command(0)},()=>false,c=>c,true,false,3),undefined);
  p.window.project(current,command(0));p.observe(current,command(0),successor,false);
  assert.equal(m.received,1);assert.equal(p.stats.acted,0);
  p.interrupt();
  assert.equal(p.window.take(successor),undefined);
});
test('Only a measured intervention on the same substrate can precede a new decision',()=>{
  const m=witnessCounts(),p=new RelationalPurpose(obligationCounts(),{active:true,witness:m,carry:true,revise:true});
  p.window=make();p.window.stats=m;
  p.window.project(current,command(0));p.observe(current,command(0),successor,false);
  const t=p.consider(successor,[6],null,()=>false,c=>c,false,true,3);
  assert.equal(t.proof.cohort.priorObservations,1);
  assert.equal(m.transferred,1);
  assert.equal(m.fromOther,0);
  const values=[1,0,0];values[t.p[0]]=1;
  p.observe(successor,t,{values},false);
  assert.equal(m.fromOther,1);assert.equal(m.used,1);
});
test('Nomination can be removed after a measured prefix only in an explicit diagnostic',()=>{
  const ordinary={initialProposal:true};
  assert.equal(proposalWindow(ordinary,0),ordinary);
  const b={withholdProposal:'prior'};
  assert.equal(proposalWindow(b,0),b);
  for(const longerWindow of [true,false]){
    const x={...b,initialProposal:true,longerWindow};
    const stop=longerWindow?2:1;
    for(let i=0;i<stop;i++)assert.equal(proposalWindow(x,i).withholdProposal,undefined);
    assert.equal(proposalWindow(x,stop),x);
  }
  const a=configuration('factoredrenewedsigns');
  assert.deepEqual(configuration('factoredobserverroleswithoutlearnprotected'),a);
  assert.deepEqual(configuration('factoredreceivedroleswithoutretainprotected'),configuration('factoredobserverroles'));
});

test('A protected observer never displaces the historical witness counter',async()=>{
  const {aggregateOnly}=await import('../../scripts/unified/graduate-test.mjs');
  const keys='predictions joint claims overlaps predicted readings compatible confirmed contradict uncertain partial covered created continued revealed unfinished'.split(' ');
  const old=Object.fromEntries(keys.map(k=>[k,1]));
  const rows=[{learning:{guardedLearning:{...witnessCounts(),received:3},witnesses:old}},{learning:{witnesses:old}}];
  const t=aggregateOnly(rows,2);
  assert.equal(t.guardedLearning.received,3);
  assert.equal(t.witnesses.predictions,2);
  assert.equal(t.witnesses.received,undefined);
  assert.equal(t.guardedLearning.predictions,undefined);
});
