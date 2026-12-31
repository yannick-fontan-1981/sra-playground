import test from 'node:test';
import assert from 'node:assert/strict';
import {createFieldReader} from '../../src/gsa/knowledge/atlas/field-reader.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {authorized} from '../../scripts/unified/allowed-observations.mjs';
import {registry} from '../../scripts/unified/discovery-roster.mjs';

function display(){
  const colors=[12,4,6],frame=Array.from({length:49},()=>Array(58).fill(1));
  const point=(i,j)=>[6+4*i,4+5*j];
  function put(i,j,c){
    const [x,y]=point(i,j);
    for(let v=y-1;v<=y+1;v++)for(let u=x-1;u<=x+1;u++)frame[v][u]=c;
  }
  for(let j=0;j<9;j++)for(let i=0;i<12;i++)put(i,j,colors[(i+1)%3]);
  const id=[[4,3],[5,7],[10,4],[8,1]];
  for(const [i,j]of id)put(i,j,15);
  return {id,point,frame,restore(i,j){put(i,j,colors[(i+1)%3])}};
}
test('An external contact can confirm the local rewrite and disprove both wider scopes',()=>{
  const surface=display(),input={frame:surface.frame,menu:[6],remaining:5};
  const s=new PublicLearner(createFieldReader());
  const a=s.consider(input);
  assert(a);
  assert.equal(a.proof.project.intent,'restore-correspondences');
  assert.equal(a.proof.project.residual.length,4);
  const [i,j]=surface.id.find(p=>String(surface.point(...p))!==String(a.command.p));
  const projection=s.commit({d:6,p:surface.point(i,j)});
  assert.equal(projection.expected.length,4);
  surface.restore(i,j);
  const b=s.receive({...input,credit:false});
  assert.deepEqual(b.live,['contact']);
  const next=s.consider({...input,remaining:4});
  assert.equal(next.proof.project.residual.length,3);
  assert.equal(next.proof.project.source,'local-measurement');
});
test('A stable refusal closes a claim, while undo withdraws its local basis',()=>{
  const input={frame:display().frame,menu:[6],remaining:4};
  const s=new PublicLearner(createFieldReader());
  const a=s.consider(input);
  s.commit(a.command);
  assert.equal(s.receive({...input,credit:false}).status,'refused');
  assert.equal(s.consider(input),undefined);
  s.restore('undo');
  assert.deepEqual(s.consider(input).command,a.command);
});
test('The visible menu, budget and an induced value table are necessary',()=>{
  const input={frame:display().frame,menu:[6],remaining:5};
  const ask=(options={},change={})=>createFieldReader(options).consider({...input,...change});
  assert.deepEqual(ask().command,ask({direct:true}).command);
  assert.equal(ask({withdraw:['reasoning.induction.mode']}),undefined);
  assert.equal(ask({},{menu:[1,2,3,4]}),undefined);
  assert.equal(ask({},{remaining:2}),undefined);
});
test('The development capture refuses anything outside B',()=>{
  assert.equal(registry.filter(t=>t.population==='B').length,30);
  assert.throws(()=>authorized('out-of-scope'));
  assert.throws(()=>authorized(registry.find(t=>t.population==='A').code));
});

test('The common reader only spends the remaining account after failing to identify the scene',async()=>{
  const {createLearner}=await import('../../src/gsa/knowledge/atlas/learner.mjs');
  const s=display(),input={frame:s.frame,menu:[6],remaining:9};
  const make=opts=>createLearner({reportEffort:true,interpretFields:true,...opts});
  assert.equal(make({interpretFields:false}).consider(input),undefined);
  const small=make({limit:5});
  assert.equal(small.consider(input),undefined);
  assert(small.effort().branches<=5);
  const r=make({conserveEffort:true}),offer=r.consider(input);
  assert.deepEqual(offer.command,createFieldReader().consider(input).command);
  assert(offer.proof.field&&offer.proof.effort.investigations===3);
  const tests=r.effort().effort.tests;
  assert(tests<12288);
  r.commit({command:offer.command});
  r.receive({frame:input.frame,menu:input.menu,credit:false});
  assert(r.effort().branches<=32);
  r.boundary({host:'undo'});
  assert.equal(r.effort().effort.tests,tests);
  const retry=r.consider(input);
  assert.deepEqual(retry.command,offer.command);
  assert(r.effort().effort.tests<tests);
  r.boundary();
  assert.deepEqual(r.consider(input).command,offer.command);
  assert.equal(make({withdraw:['reasoning.induction.mode']}).consider(input),undefined);
});

import {ModelAdvisor} from '../../src/gsa/factors/model-advisor.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const trial=(command,more)=>({command,relation:'response',...more});
const context={busy:false,exhausted:false};
const actual=([x,y])=>({action:{action_ref:'ACTION6',data:{x,y}},modeling:{question:{}}});

function twoOffers(variant='',other={},busy=false){
  const surface=display();
  const input={o:{available_action_refs:['ACTION6'],levels_completed:0},rows:surface.frame,left:7};
  const reader=new ModelAdvisor(configuration('factoredmodelfield'+variant));
  reader.before(input);
  const first=reader.suggestion.command;
  const [i,j]=surface.id.find(p=>String(surface.point(...p))!==String(first.p));
  const p=surface.point(i,j);
  assert.equal(reader.arbitrate(trial({d:6,p}),x=>x,context),undefined);
  assert(reader.record.field.compatible);
  assert.equal(reader.record.field.reason,variant==='alone'?'occupied':'shared-objective');
  const d=actual(p);
  reader.commit(d);
  const receipt=d.modeling.question.modelReview;
  const before=structuredClone(receipt);
  assert.equal(receipt.actualField.forecast.expected.length,4);
  surface.restore(i,j);
  const post=reader.receive(input);
  assert.deepEqual(receipt,before);
  assert.deepEqual(post.field.live,['contact']);
  assert(!post.issued);
  reader.before({...input,left:6});
  const next=reader.arbitrate(trial({d:6,p:[1,1]},other),x=>x,{...context,busy});
  const field=reader.record.field;
  return {next,first,post,field,reader};
}

test('A third party supplies an experiment without handing over its own intention',()=>{
  const full=twoOffers(),withdrawn=twoOffers('private');
  assert.deepEqual(full.next.p,full.first.p);
  assert.equal(full.field.reason,'measured-progress');
  assert.equal(full.next.proof.model.complete,false);
  assert(!full.post.withdrawn&&withdrawn.post.withdrawn);
  assert.deepEqual(full.post.field,withdrawn.post.field);
  assert.equal(withdrawn.next,undefined);
  assert.equal(withdrawn.field.reason,'wait-for-evidence');
  assert.equal(withdrawn.field.cost,full.field.cost);
  assert.deepEqual(twoOffers('direct').next,full.next);
  assert.equal(twoOffers('watch').next,undefined);
  assert.equal(twoOffers('alone').next,undefined);
});

test('Measured progress cannot interrupt a commitment, a study or a protected sequence',()=>{
  for(const plan of [{continued:true},{study:{}},{sequence:{verified:true}},{route:[{},{}]}])
    assert.equal(twoOffers('',plan).next,undefined);
  assert.equal(twoOffers('',{},true).next,undefined);
  const v=twoOffers();
  v.reader.commit(actual(v.next.p));
  const credit=v.reader.receive({o:{levels_completed:1,available_action_refs:['ACTION6']}});
  assert(credit.issued&&credit.credit);
  assert(!credit.field.measured);
  assert.equal(v.reader.stats.displaced,1);
  assert.equal(v.reader.stats.complete,0);
});

test('The observer can calculate an eligible replacement while preserving the host',()=>{
  const v=twoOffers('watch');
  assert.equal(v.field.reason,'measured-progress');
  assert.equal(v.reader.stats.withheld,1);
  assert(!configuration('factoredmodelprovision').fieldMode);
  assert(configuration('factoredmodelfield').regular);
  assert(!configuration('factoredmodelfieldwithoutregularity').regular);
});
