import {test} from 'node:test';
import assert from 'node:assert/strict';
import {enquiry} from '../../src/gsa/knowledge/common/conditional-recovery.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {examples,scene} from '../../scripts/unified/relational/recovery-cases.mjs';
import {audit} from '../../scripts/unified/relational/recovery-audit.mjs';
import {study,verify} from '../../scripts/unified/relational/recovery-study.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

function exercise(x,policy={},limit=initialEffort()){
  const a=enquiry(x.frame,limit,policy),trail=[];
  for(let i=0;i<=x.frame.tools.length;i++){
    const issued=JSON.parse(JSON.stringify(a.issue()));
    const row={issued,seal:digest(issued)};
    trail.push(row);
    if(issued.decision?.use==null)break;
    row.review=JSON.parse(JSON.stringify(a.receive(x.responses[issued.decision.use])));
    if(['unfunded','unknown-channel','terminal'].includes(row.review.status))break;
  }
  const data=audit(x,trail,limit,policy);
  return {...data,trail,roles:data.ids.map(id=>x.roles[id])};
}

test('alternative remains valid from the residual state, not solely at the root',()=>{
  const x=examples()[0],v=exercise(x);
  assert.equal(v.ref.minimum,5);
  assert.equal(v.result.promisesKept,1);
  assert.deepEqual(v.roles,['prepare','guarded','complete']);
  assert.deepEqual(v.trail.map(r=>r.issued.reuse),[false,true,true,true]);
  assert.equal(v.events[0].expected.use,v.ids[2]);
  assert(v.events[0].continued);
  for(const options of [{immediate:true},{quick:true},{withhold:true},{ignoreLoss:true}]){
    const q=exercise(x,options);
    assert.equal(q.result.solved,false);
    assert.equal(q.roles[0],'brief');
    if(options.withhold)assert.deepEqual(q.trail[0].issued.afterSearch,v.trail[0].issued.afterSearch);
  }
});

test('each rival computation is paid, but future exclusive branches reserve a componentwise maximum',()=>{
  const x=examples()[0],v=exercise(x);
  const q=v.trail[0].issued;
  const price=q.before.edges-q.afterSearch.edges+q.plan.price.edges;
  assert(price>q.plan.price.edges);
  assert(exercise(x,{}, {...initialEffort(),edges:price}).result.solved);
  const t=exercise(x,{}, {...initialEffort(),edges:price-1});
  assert.equal(t.trail[0].issued.stopped,'cost-of-enquiry');
  assert.equal(t.ids.length,0);
  const none=exercise(x,{}, {...initialEffort(),search:0});
  assert.equal(none.trail[0].issued.stopped,'computation');
  assert.equal(none.result.bad,0);
});

test('a refusal, silence and an unmodelled reading do not create a new fact',()=>{
  for(const kind of ['refusal','silent','surprise','partial','delayed']){
    const x=scene('open-'+kind,{kind,remaining:6});
    const q=exercise(x);
    assert.equal(q.result.promisesKept,1);
    const r=q.trail[1].review;
    assert.equal(r.got.next.live.length,kind==='partial'?2:3);
    assert.equal(r.got.outside,kind==='surprise');
    assert.equal(r.before.time-r.after.time,kind==='delayed'?1:0);
  }
  const e=exercise(examples()[15]);
  assert.equal(e.result.terminal,1);assert.equal(e.result.solved,false);
  assert.equal(e.trail.length,1);
});

test('the existence of a preparation is not a reason to prefer it',()=>{
  const available=examples();
  const a=exercise(available[8]),b=exercise(available[20]);
  assert.equal(a.ids.length,0);
  assert.equal(b.ids.length,1);assert.equal(b.result.solved,true);
  assert.equal(b.trail[1].issued.state.live.length,2);
  const strict=exercise(available[13],{strict:true}),risk=exercise(available[13]);
  assert.equal(strict.result.declined,1);
  assert(!risk.result.certified&&risk.result.solved);
  assert(!exercise(available[14]).result.solved);
});

test('the fee for receiving an observation reverses the order of preferred methods',()=>{
  const first=exercise(examples()[17]),late=exercise(examples()[17],{skipReception:true});
  assert.equal(first.roles[0],'prepare');
  assert.equal(exercise(examples()[18]).roles[0],'brief');
  assert.equal(late.roles[0],'brief');
  assert(!late.result.solved&&late.result.bad);
  assert(exercise(examples()[12],{ignoreLoss:true}).result.bad>0);
});

test('planned restoration, replanning and unanticipated recovery are distinguished',()=>{
  const x=examples()[11];
  const a=exercise(x),b=exercise(x,{quick:true}),c=exercise(x,{rebuild:true});
  assert.deepEqual(a.roles,['brief','retrieve','complete']);
  assert.equal(a.result.restored,1);
  assert.deepEqual([a,b,c].map(t=>[t.result.continued,t.result.improvised,t.result.rebuilt]),
    [[1,0,0],[0,1,0],[0,0,1]]);
  assert([a,b,c].every(t=>t.result.solved));
  assert(c.result.edges>a.result.edges);
});

test('the emitted hedge is sealed even when the future receipt is different',()=>{
  const pair=[false,true].map(flag=>scene('fork',{name:'uncertain',variant:true,switch:flag}));
  assert.deepEqual(pair[0].frame,pair[1].frame);
  const [a,b]=pair.map(x=>exercise(x));
  assert.deepEqual(a.trail[0].issued,b.trail[0].issued);
  assert.notEqual(a.ids[1],b.ids[1]);
  assert.equal(a.result.continued+b.result.continued,2);
  const x=pair[0],session=enquiry(x.frame,initialEffort());
  const q=session.issue();
  assert.throws(()=>session.issue());
  q.plan.branches.length=0;q.state.live.length=0;
  assert.equal(session.receive(x.responses[q.decision.use]).status,'as-planned');
  assert.deepEqual(session.issue().decision,a.trail[1].issued.decision);
  const cold=enquiry(x.frame,initialEffort());
  cold.issue();
  const r=cold.receive(-1);
  assert.equal(r.status,'unknown-channel');
  assert(r.before.edges>r.after.edges);
  assert.throws(()=>cold.issue());
});

test('isolated process receives contracts only and never the withheld answer or case constructors',async()=>{
  const run=await study();
  verify(run);
  const x=run.trials.examples;
  assert.equal(x.details.free.summary.n,23);
  assert.equal(x.details.free.summary.solved,20);
  assert.equal(x.details.free.summary.bad,0);
  assert.equal(x.contrast.joint,9);
  assert.equal(x.contrast.interaction.solved,9);
  assert(!run.manifest.listing.some(([p])=>/recovery-cases|audit|docs\/|controles/.test(p)));
});
