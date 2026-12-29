import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {groupForecasts} from '../../src/gsa/factors/variations/recursion.mjs';
import {alternativesAfterScaling} from '../../src/gsa/factors/variations/analogy.mjs';
import {measurements,indexExperiments,library,transfer,certificate} from '../../src/gsa/factors/variations/analogy.mjs';
import {Reasoner} from '../../src/gsa/factors/agent.mjs';
import {MaterialAnalogies,comparisonCounts,physical,situations} from '../../src/gsa/factors/variations/situations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
const present=(n,positions,menu=[1,2,3,4])=>{const rows=Array.from({length:18},()=>Array(18).fill(0));
  for(const [i,x] of positions.entries())rows[2+i*3][x]=i+1;
  return {rows,o:{observation_ref:'r'+n,frame_hash:positions.join('/'),state:'NOT_FINISHED',
    levels_completed:0,available_action_refs:menu.map(d=>'ACTION'+d)},left:40-n}};
const shift=(xs,k)=>xs.map((x,i)=>i<k?x===3?8:3:x);
const player=options=>{const g=new Reasoner({},{materialAnalogies:true,...options});g.boundary();return g};
const act=(d,utility=1)=>({command:{d},relation:'response',utility});
const publicRun=({motions=[0,0,1,2],keys=[2,2,3,3]}={})=>{
  const q=new MaterialAnalogies();
  let positions=[3,3,3,3,3],s=scan(present(0,positions).rows);
  for(const [i,k] of motions.entries()){
    const command={d:keys[i]};
    positions=shift(positions,k);
    const next=scan(present(i+1,positions).rows);
    q.observe(transition(s,command,next,'r'+i),command);
    s=next;
  }
  return {q,s,positions};
};


test('the fourth value is never inspected, even during a retrospective control',()=>{
  const table=library(3);
  const values=[2,4,6,null];
  const out=transfer(table,values,3);
  assert(out.some(t=>t.value===8));
  Object.defineProperty(values,3,{get(){throw Error('peek')}});
  assert.deepEqual(transfer(table,values,3).map(certificate),out.map(certificate));
  assert.deepEqual(transfer(table,[1,null,3,4],3),[]);
  assert.deepEqual(transfer(table,[2,2,2,4],3),[]);
  assert.throws(()=>transfer(table,[1,2,3],7));
  assert.deepEqual(transfer(indexExperiments([]),values,3),[]);
});
test('one physical hypothesis per prediction, independent of the author count, orientation and scale guarded',()=>{
  const a={id:'u',size:3,channels:[{field:'reading',series:[2,4,6,10]}]};
  const b={...a,id:'v'},c={...a,id:'z',channels:[{field:'reading',series:[2,4,6,4]}]};
  const table=indexExperiments([a,b,c]);
  const t=transfer(table,[3,6,9],3);
  assert.deepEqual(t.map(z=>z.value),[6,15]);
  assert.equal(certificate(t[1]).equivalentProjections,2);
  assert.deepEqual(transfer(table,[9,6,3],3),[]);
  assert.deepEqual(transfer(table,[3,6,9],3,{maximum:10}).map(t=>t.value),[6]);
  assert.deepEqual(transfer(table,[2,4,5],3),[]);
  assert.deepEqual(transfer(indexExperiments([a]),[3,6,9],3).map(t=>t.value),[15]);
  assert.throws(()=>indexExperiments([{channels:[{series:[0,1,2]}]}]));
});
test('Q14.065 retains distinct subsequent forecasts when an earlier one agrees',()=>{
  const predictions=[[11,12],[11,10],[11,10]];
  assert.equal(groupForecasts(predictions).length,2);
  assert.equal(groupForecasts(predictions,true,1).length,1);
  assert.equal(groupForecasts(predictions,false).length,3);
  const alternatives=transfer(library(3),[0,1,2],3);
  assert(alternatives.some(t=>alternativesAfterScaling(t)>1));
});
test('a public agent chooses from three witnessed transitions, the withheld fourth decides between predictions',()=>{
  const g=player();
  const menus=[[2],[2],[3],[3],[3,4],[1]];
  let xs=[3,3,3,3,3];
  for(const [i,k] of [0,0,1,2,3].entries()){
    const decision=g.decide(present(i,xs,menus[i]));
    const q=decision.modeling.question.likeness;
    if(i<4)assert(!q);
    else{
      assert.equal(q.name,'changeAfterMotion');
      assert.deepEqual(q.values,[0,1,2,null]);
      assert.deepEqual(q.sources,['r1','r2','r3',null]);
      assert.equal(q.command,'4');
      assert(q.projections.length>1&&q.projections.some(t=>t.value===3));
    }
    xs=shift(xs,k);
    g.feedback(present(i+1,xs,menus[i+1]));
  }
  const verdict=g.modelReceipt().likeness;
  assert(verdict.measured&&verdict.additiveMatched);
  assert.equal(verdict.value,3);
  assert.equal(verdict.answers.filter(Boolean).length,1);
  const counts=g.report().factored.likeness;
  assert.equal(counts.measured,1);
  assert.equal(counts.correct+counts.alternative+counts.outside,1);
  assert.equal(counts.better+counts.worse+counts.tied,1);
});
test('a costly probe loses, a cheap informative one can change the action, absence of a library removes the preference',()=>{
  const {q,s}=publicRun();
  const call=(a=act(3),b=act(4,.99),n=4,seen=false)=>q.propose(s,a,[a,b],n,()=>seen);
  const request=call();
  assert(request.proof.switched);
  assert.equal(request.choice.command.d,4);
  assert(!call(act(3),act(4,.6)));
  assert(!call(act(3),undefined,1));
  assert(!call(act(3),undefined,4,true));
  assert(!call({...act(3),route:[3]}));
  q.index=()=>indexExperiments([]);
  assert(!call());
  q.index=library;
  q.interrupt();
  assert(!call());
});
test('the episode boundary clears exposures and conflicting controls cannot supply a missing cell',()=>{
  const {q,s}=publicRun();
  const test={name:'changeAfterMotion',cell:0};
  q.record(test,1,'another');
  assert(!q.imagine({...test,cell:3},100));
  q.record(test,1,'another');
  assert.equal(q.records.get(test.name)[0].conflict,true);
  q.record(test,1,'again');
  assert.equal(q.records.get(test.name)[0].conflict,false);
  const g=player();
  g.world.likeness.record(test,0,'origin');
  g.boundary();
  assert.equal(g.world.likeness.records.size,0);
  assert(!q.observe(undefined,{d:4},undefined,true));
});
test('unread actions earn no confirmation and a new episode can reuse a witnessed result, never its answer key',()=>{
  const a=publicRun(),b=publicRun(),c=publicRun(),cmd={d:4};
  const call=({q,s})=>q.propose(s,act(4),undefined,10,()=>false).proof;
  const proof=call(a);
  const event=transition(a.s,cmd,scan(present(5,shift(a.positions,3)).rows),'next');
  a.q.observe(event,cmd,proof);
  b.q.lessons=a.q.lessons;
  const current=call(b);
  assert(current.projections[0].evidence);
  assert.equal(current.projections[0].value,3);
  assert.deepEqual(b.q.observe(undefined,cmd,current,true),{measured:false});
  assert.equal(b.q.counts.correct,0);
  assert.equal(b.q.counts.credit,1);
  assert.deepEqual(c.q.observe(event,{d:2},call(c)),{measured:false});
  assert.equal(c.q.lessons.size,0);
  assert.deepEqual(configuration('factoredlikenesswithoutlikeness'),configuration('factoredpulses'));
});
