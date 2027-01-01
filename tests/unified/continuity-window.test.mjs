import test from 'node:test';
import assert from 'node:assert/strict';
import {trial,redraw,evaluate} from '../../scripts/unified/window-challenges.mjs';
import {convoy,bearer} from '../../scripts/unified/premise-challenges.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {reopen,rejectPassage} from '../../src/gsa/knowledge/common/continuity-window.mjs';
import {slide} from '../../scripts/unified/premise-challenges.mjs';

test('A shared primary trajectory does not endorse a stationary partner',()=>{
  const ok=convoy(true,{validity:true}),no=convoy(false,{validity:true});
  assert(ok.held&&!no.held);
  assert.deepEqual(no.trail.at(-1).forecast,ok.trail.at(-1).forecast);
  assert.equal(no.trail.at(-1).revision.primary,'confirmed');
  assert.equal(no.primary,'contradicted');
  assert(convoy(false,{validity:true,shortReview:true}).held);
  const passive=convoy(false,{validity:true,cutReview:true});
  assert(passive.held);
  assert.deepEqual(passive.trail.at(-1).revision.assembly.answer,no.trail.at(-1).revision.assembly.answer);
});

test('Registered masks require real arrival and departure',()=>{
  const complete=redraw('joined');
  assert.equal(complete.status,'confirmed');
  const entry=complete.report.fragments[0];
  assert.deepEqual(entry,{i:0,size:12,complete:12,entered:12,left:12,retained:true});
  assert.equal(redraw('joined',{strictBoundary:true}).status,'unmeasured');
  const partial=redraw('partial'),resident=redraw('in-place');
  assert.equal(partial.status,'unmeasured');
  assert.equal(resident.status,'unmeasured');
  assert.equal(resident.report.fragments[0].entered,0);
  assert.equal(resident.report.fragments[0].complete,12);
});

test('A local second measurement has a cost, a loss and no automatic third trial',()=>{
  const good=trial('local',true),bad=trial('local',false);
  assert(good.attempted&&bad.attempted&&good.success&&!bad.success);
  assert(!bad.repeat);
  assert.deepEqual(good.trace.slice(0,-1),bad.trace.slice(0,-1));
  assert.deepEqual(good.trace.at(-1).forecast,bad.trace.at(-1).forecast);
  assert.equal(bad.trace.at(-1).cost.probes,1);
  assert.equal(bad.trace.at(-1).cost.investigations,1);
  for(const control of [{shortReview:true},{keepRefusal:true},{cutReview:true}])
    assert(!trial('local',true,control).attempted);
  assert(trial('local',false,{insistent:true}).repeat);
});
test('Global or stationary evidence alone cannot license a new edge',()=>{
  for(const kind of ['wide','remote','none'])for(const effect of [true,false])
    assert(!trial(kind,effect).attempted);
  assert(trial('wide',true,{noMargin:true}).success);
  assert(trial('remote',true,{worldwide:true}).success);
  assert(trial('none',true,{insistent:true}).success);
});
test('Unusable menu, missing probe and exhausted enquiry block re-examination',()=>{
  const before=slide(12),after=slide(12,12,6);
  for(const [menu,delta]of [[[4],{probes:0}],[[4],{investigations:0}],[[1],{}],[[4],{edges:2}]]){
    const h={focus:{at:[13,8]},blocked:[],pitch:4,box:[12,8,15,11]};
    const cost=measure({...initialEffort(),...delta},{direct:true}),g=generation(cost,'review');
    rejectPassage(h,before,4,g,{});
    assert(!reopen(h,after,menu,1,g,cost,{},{})?.size);
    assert(Object.values(cost.report().left).every(n=>n>=0));
  }
});
test('Third-party changes do not justify an unrelated contact',()=>{
  const a=bearer(true,false,{validity:true}),b=bearer(false,false,{validity:true});
  assert(a.changed&&b.lost);
  assert.deepEqual(a.trail.slice(0,-1),b.trail.slice(0,-1));
  assert(!bearer(true,true,{validity:true}).nominated);
});
test('Independent evaluation of the same premises agrees on the fixtures',()=>{
  const data=evaluate();
  const result=t=>[t.edges.map(p=>[p.attempted,p.success,p.repeat]),
    t.frames.map(p=>p.status),t.motions.map(p=>p.held),
    t.substitutions.map(p=>[p.nominated,p.changed])];
  for(const k of ['direct','flat','reverse'])assert.deepEqual(result(data[k]),result(data.model));
});
