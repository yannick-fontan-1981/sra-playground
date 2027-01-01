import assert from 'node:assert/strict';
import test from 'node:test';
import {createCommon} from '../../src/gsa/knowledge/common/model.mjs';
import {admit} from '../../src/gsa/knowledge/common/response-sites.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const box=(a,b=3)=>Array.from({length:10},(_,y)=>Array.from({length:12},(_,x)=>
  x>=a&&x<a+2&&y>=b&&y<b+2?2:0));
const menu=[1,2,3,4,7],first={frame:box(4),menu,remaining:15};
const learner=(opportunity={},options={})=>createCommon({opportunity,...options});
function motion(frame,options={},more={}){
  const k=learner(options,more),q=k.consider(first);
  assert.deepEqual(q.command,{d:1});
  assert.equal(q.proof.requests[0].test,'find-response');
  assert.equal(q.proof.forecasts[0].change,'shift');
  assert.equal(q.proof.forecasts[0].risk,'unknown-recovery');
  k.commit(q);
  const r=k.receive({credit:false,frame,menu});
  assert.equal(r.cost.spent.investigations,1);
  assert.equal(r.cost.spent.probes,1);
  const follow=k.consider({frame,menu,remaining:14});
  return {q,reading:r.reads[0],follow,k};
}
test('different readings change the next test, without declaring a complete goal',()=>{
  const a=motion(box(4,2)),b=motion(box(4));
  assert.equal(a.reading.status,'confirmed');
  assert.deepEqual(a.reading.actual.motion.delta,[0,-1]);
  assert.equal(b.reading.status,'contradicted');
  assert.equal(b.reading.actual.outcome,'stationary');
  assert.equal(a.follow.command.d,3);
  assert.equal(b.follow.command.d,2);
  for(const opts of [{direct:true},{reverseOptions:true,invert:true,repeat:true}]){
    assert.deepEqual(motion(box(4,2),{},opts).follow.command,a.follow.command);
  }
  assert.equal(motion(box(4,2),{blind:true}).follow.command.d,2);
  const remote=box(4);
  remote[9][0]=3;
  assert.equal(motion(remote).reading.actual.outcome,'elsewhere');
  assert.equal(motion(remote).reading.status,'contradicted');
});
test('control after preparation pays even when the gesture is withheld',()=>{
  const a=learner(),b=learner({noRight:true});
  const p=a.consider(first).proof;
  assert.equal(b.consider(first),undefined);
  const r=b.trace().proof;
  for(const key of ['project','decision','forecasts','cost','attempts'])
    assert.deepEqual(p[key],r[key]);
  assert.equal(r.lack,'choice-right-withheld');
  const u=motion(box(4,2)),v=motion(box(4,2),{stopAfterObservation:true});
  assert.equal(v.follow,undefined);
  assert.deepEqual(u.follow.proof.cost,v.k.trace().proof.cost);
  assert.deepEqual(u.follow.proof.forecasts,v.k.trace().proof.forecasts);
  assert.equal(u.k.commit(u.follow).aligned,true);
  const t=u.k.receive({credit:true});
  assert.equal(t.reads[0].status,'unmeasured');
});
test('two contacts distinguish a changed selection from two persistent rewrites',()=>{
  const start=box(3);
  start[4][7]=start[4][8]=start[3][7]=start[3][8]=2;
  for(const restore of [false,true]){
    const menu=[6],k=learner();
    const step=(frame,remaining)=>k.consider({frame,menu,remaining});
    const a=step(start,8);assert.deepEqual(a.command.p,[3,3]);k.commit(a);
    const one=structuredClone(start);one[3][3]=5;
    assert.equal(k.receive({credit:false,frame:one,menu}).reads[0].status,'confirmed');
    const b=step(one,7);assert.deepEqual(b.command.p,[7,3]);k.commit(b);
    const two=structuredClone(restore?start:one);two[3][7]=5;
    const t=k.receive({credit:false,frame:two,menu}).reads[0];
    assert.equal(t.actual.continuation,restore?'selection-compatible':'persistent-transformation-compatible');
    assert.equal(step(two,6),undefined);
  }
});
test('the report contains no direction, nomination, answers, or unbounded list and charges its construction',()=>{
  const s=scan(Array.from({length:24},(_,y)=>Array.from({length:24},(_,x)=>x%2&&y%2?1:0)));
  const state=()=>({scene:s,available:new Map(),missing:{}});
  const a=state(),cost=measure(initialEffort());
  admit(a,first,cost,{});
  const x=a.available.get('response'),view=x.report;
  assert.equal(view.sites.length,8);
  assert(x.generated.cuts.includes('tied-sites'));
  assert.equal(cost.report().spent.edges,x.generated.inspected+x.generated.comparisons+x.generated.constraints);
  assert.equal(view.partial,true);
  packet([view]);
  assert.throws(()=>packet([{...view,chosen:1}]));
  assert.throws(()=>packet([{...view,sites:[{...view.sites[0],command:{d:1}}]}]));
  const b=state(),little=measure({...initialEffort(),edges:3});
  admit(b,first,little,{});
  assert.equal(b.available.size,0);
  assert(little.report().cuts);
  assert.equal(learner().consider({...first,remaining:1}),undefined);
  assert.equal(learner().consider({...first,menu:[7]}),undefined);
  assert.equal(createCommon().consider(first),undefined);
});
