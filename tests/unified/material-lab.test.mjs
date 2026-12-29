import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration,Reasoner} from '../../src/gsa/factors/agent.mjs';
import {situation} from '../../scripts/unified/translation-lab.mjs';
import {support,navigate} from '../../scripts/unified/material-lab.mjs';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';

test('support learning is a reversible intervention with an independent meter',()=>{
  const o=configuration('factoredsurfaceinquiry');
  assert.ok(o.contactExperiments&&o.deferredQuestions&&o.surfaceInquiry);
  assert.ok(!configuration('factoredsurfaceinquirywithoutsurfaceinquiry').surfaceInquiry);
  const q=new Reasoner([],{inferences:true,contactExperiments:true,deferredQuestions:true,surfaceInquiry:true});
  q.boundary();
  assert.equal(q.stats.surfaces,q.inferences.contactExperiments.surfaces);
  q.boundary();
  assert.equal(q.stats.surfaces.observations,0);
});
test('after witnessing a move the route inferred from a mixed ground is checked independently',()=>{
  for(const tr of [0,1,5,7])for(const size of [1,2]){
    const task={shape:1,style:1,size,tr,layout:1,signal:'distinct'};
    const world=situation(task),p=new ContactExperiments({surface:true,order:'late'});
    const before=support(world.initial,task,'bands'),after=support(world.scene,task,'bands');
    p.observe(before,after,{d:world.start},false);
    const t=p.propose(after,[1,2,3,4],30);
    assert.equal(p.surfaces.proposals,1);
    const intended=p.pending.all.routes.find(r=>r.site.name===t.subject);
    assert.equal(world.judge(intended.commands),'goal');
    assert.equal(intended.cost,world.shortest(30).length);
    const next=world.advance(t.command.d);
    p.observe(after,support(next.image,task,'bands'),t.command,false,true);
    assert.equal(p.surfaces.arrived,1);
    // A fresh literal rule can still displace this correct continuation.
    assert.equal(navigate(task,'bands',false).win,0);
    assert.equal(navigate(task,'bands',true).win,0);
  }
});
test('a known route on a homogeneous support retains precedence',()=>{
  const task={shape:1,layout:0};
  const a=navigate(task,'plain',false),b=navigate(task,'plain',true);
  assert.deepEqual(a,b);
});
test('an unobserved contact produces no apparent confirmation',()=>{
  const p=new ContactExperiments({surface:true,order:'late'});
  const task={shape:1,style:0,size:1,tr:0,layout:0,signal:'distinct'};
  const w=situation(task),n=support(w.scene,task,'bands');
  p.observe(support(w.initial,task,'bands'),n,{d:w.start},false);
  const x=p.propose(n,[1,2,3,4],30);
  assert.ok(x);
  p.observe(n,undefined,x.command,false,true);
  assert.equal(p.surfaces.proposals,1);assert.equal(p.surfaces.selected,1);
  assert.equal(p.surfaces.arrived+p.surfaces.stayed+p.surfaces.other,0);
  assert.equal(p.surface.samples.length,0);
});
