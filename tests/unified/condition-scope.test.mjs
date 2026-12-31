import test from 'node:test';
import assert from 'node:assert/strict';
import {scopeCondition,conditional} from '../../src/gsa/knowledge/atlas/condition-scope.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';
import {restore} from '../../scripts/unified/pulse-campaign.mjs';
import {archive,attempt,replay} from '../../scripts/unified/pulse-attempt.mjs';

const atlas=compileAtlas(),x=n=>({own:n,nearest:2,compact:1,elongated:0,elsewhere:3});
const law={feature:'own',limit:1,sign:1};
test('A refused opportunity refutes sufficiency only where it was measurable',()=>{
  const a=[{at:1,inputs:x(1),outcomes:{1:'idle',8:'pass',13:'unmeasured'}}];
  const options={split:true,remember:true};
  const fit=(history,q)=>scopeCondition(history,[1,8,13],law,q,options);
  const q=account(atlas);
  const first=fit(a,q);
  assert.deepEqual(first,fit(a));
  assert.deepEqual(first.versions.map(v=>[v.needs,v.enough]),[[true,false],[true,true],[true,true]]);
  assert.equal(conditional(law,x(1),first.versions[0]),false);
  assert.equal(conditional(law,x(2),first.versions[0]),undefined);
  assert.equal(conditional(law,x(0),first.versions[0]),false);
  assert.equal(conditional(law,x(1),first.versions[2]),true);
  a.push({at:2,inputs:x(0),outcomes:{1:'pass',8:'pass',13:'unmeasured'}});
  const b=fit(a,q);
  assert.deepEqual(b,fit(a));
  assert.deepEqual(b.versions.map(v=>[v.needs,v.enough]),[[false,false],[false,true],[true,true]]);
  assert.equal(conditional(law,x(0),b.versions[0]),true);
  assert.equal(fit(a,account(atlas,{withdraw:['reasoning.deduction.contrapose']})).status,'unavailable');
  assert.deepEqual(first.versions[0].exceptions,[1]);
});

test('The two implication directions have all four independent truth combinations',()=>{
  const signs=['pass','idle','unmeasured'];
  for(const x0 of signs)for(const x1 of signs){
    const t=[{at:1,inputs:x(0),outcomes:{7:x0}},{at:2,inputs:x(1),outcomes:{7:x1}}];
    const fit=scopeCondition(t,[7],law,account(atlas),{split:true});
    assert.deepEqual(fit,scopeCondition(t,[7],law,null,{split:true}));
    if(!fit){assert(x0===x1&&x0==='unmeasured');continue}
    assert.equal(fit.versions[0].needs,x0!=='pass');
    assert.equal(fit.versions[0].enough,x1!=='idle');
  }
});

function scene(family,label,image){
  const dir='docs/unified/evidence',plan=restore(dir,'draw');
  const p=plan.pairs.find(r=>r.family===family&&r.label===label);
  const world={...p.worlds[1],compact:false},style=p.artwork[image];
  const memory=restore(dir,'sources').rotations.find(t=>t.target===family&&!t.compact&&t.kind==='pooled').memory;
  const bank=archive();
  return name=>{
    const a=attempt({world,style,name,memory,bank});
    replay(world,style,a,bank);
    return {...a,events:a.steps.map(t=>({pre:bank.read(t.pre),post:t.post&&bank.read(t.post)}))};
  };
}
test('The countermodel predicts an alternative before the measured surprise',()=>{
  const run=scene('flow','held-4',0),old=run('transfer'),r=run('contextual');
  assert.equal(old.stop,'recurrent-objection');
  assert.equal(r.trajectory,run('contextualDirect').trajectory);
  assert(!run('localException').won&&r.won);
  const {pre,post}=r.events[2];
  const p=pre.prior.proof.projection;
  assert.deepEqual(pre.command,{d:6,p:[13,39]});
  assert.equal(p.relaxation.tests.length,2);
  for(const t of p.relaxation.tests){
    assert.notDeepEqual(t.expected,post.review.reading);
    assert.deepEqual(t.alternative,post.review.reading);
  }
  assert.equal(post.review.predicted.length,0);
  assert(r.times.every(t=>t.branches<=32));
});
test('A second prerequisite can leave a transferred necessity intact',()=>{
  const run=scene('record','held-9',1);
  assert(!run('transfer').won&&!run('paired').won);
  const r=run('partial');
  assert(r.won);
  const scopes=r.events[1].post.review.byLaw.versions;
  assert(scopes.length>0&&scopes.every(t=>t.needs&&!t.enough));
  assert.deepEqual(r.events[2].pre.command.p,[31,38]);
});

test('Discovering a reversed condition needs both the contrast and use of the result',()=>{
  const run=scene('record','held-15',0);
  const scores=['context','opposite','rebind','rival'].map(k=>run(k).won);
  assert.deepEqual(scores,[false,false,false,true]);
  const r=run('rival'),s=r.events[1];
  assert.equal(r.trajectory,run('rivalDirect').trajectory);
  const projection=s.pre.prior.proof.projection;
  assert.equal(projection.contrast.prior,3);
  assert.equal(projection.act,4);
  const chosen=projection.choices.find(t=>t.act===projection.act);
  assert.equal(chosen.loss.length,0);
  assert.equal(chosen.viable,projection.possible.length);
  assert(!chosen.unknown.length);
  assert.equal(r.events[2].post.review.replaced,true);
  assert.deepEqual(r.events[3].pre.prior.proof.relation,{feature:'elongated',sign:-1,limit:0});
  assert.equal(r.commands,6);
});

import {witnessedProgress} from '../../src/gsa/knowledge/atlas/opposed-condition.mjs';

test('A financed witness has to refer to the same goal, law and action',()=>{
  const scenario={points:[{}],reading:{values:[1]}};
  const goals=[{sample:[0]},{sample:[2]}];
  const contrast=[{model:13,pass:[0]},{model:6,pass:[2]}];
  const routes=[{steps:[1,0]},{}];
  const cases=[{model:6,goal:0,routes},{model:13,goal:1,routes},{model:13,goal:0,routes}];
  const solve=(possible,i)=>witnessedProgress(scenario,goals,contrast,{cases,possible},i);
  assert.deepEqual(solve([0,1],0),[]);
  assert.deepEqual(solve([0,1,2],1),[]);
  assert.deepEqual(solve([0,1,2],0),[{case:2,model:13,goal:0,before:1,after:0,length:2}]);
});

test('A disagreement between witnesses redirects the action, a true conjunction survives',()=>{
  const x=scene('flow','held-2',0),y=scene('record','held-15',0);
  assert(!x('rival').won);
  const a=x('common'),b=y('common');
  assert(a.won&&b.won);
  assert.equal(a.trajectory,x('context').trajectory);
  assert.equal(b.trajectory,y('rival').trajectory);
  assert.equal(b.trajectory,y('commonDirect').trajectory);
  const candidates=b.events[1].pre.prior.proof.projection.contrast.alternatives;
  assert.deepEqual(candidates[0].joint.map(t=>t.model),[1,2,3]);
});
