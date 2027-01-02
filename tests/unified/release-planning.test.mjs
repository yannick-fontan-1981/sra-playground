import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {derive,output} from '../../scripts/unified/transmission/release-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/release.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {asset,examine,scene,project} from '../../scripts/unified/relational/provider-order.mjs';
import {profiles} from '../../src/gsa/knowledge/common/reserve-services.mjs';
import {partition} from '../../src/gsa/knowledge/common/release-planning.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {assemble} from '../../src/gsa/knowledge/common/obligation-profiles.mjs';
const inquiry={deferred:true};

test('newly instantiated local holdings, reversed roles, a surplus and constrained attention',()=>{
  const t=examine();
  assert.deepEqual(t,read(asset));
  assert.equal(t.counts.requests,1944);
  assert.equal(t.worlds.length,24);
  assert(t.worlds.every(c=>c.retained&&!c.withdrawal));
  assert(t.counts.branches[0]>t.counts.branches[1]);
  assert(t.counts.edges[0]<t.counts.edges[1]);
});
test('the task detects the change from an independent pair to one shared assignment',()=>{
  const {x,g,posts}=scene(),rules=x.laws.map(t=>t[0]);
  const both=partition(g,x.state,posts,rules,()=>true);
  assert.equal(both.length,2);
  const pair=partition(g,{...x.state,crates:[8,9]},posts,rules,()=>true);
  assert.equal(pair.length,1);
  assert.equal(pair[0].people.length,2);
  assert.deepEqual(pair[0].posts.slice().sort(),posts.slice().sort());
  assert.equal(partition(g,x.state,posts,rules,()=>false),undefined);
});
test('no fabrication of an effect, missing menu item, horizon or budget',()=>{
  for(const option of [{remaining:2},{bits:30},{menu:[1,2,3,4]}])
    assert(!project(scene(),{inquiry},option).route);
  for(const change of [x=>x.laws[0].push({}),x=>x.laws[0].splice(0),
    x=>x.marks[0].role='object',x=>x.state.covered=[8]])
    {const s=scene();change(s.x);assert(!project(s,{inquiry}).route)}
  assert(!project(scene({detach:true}),{inquiry}).route);
  for(const extra of [{inheritedTeams:true},{withholdTeams:true},{unlinked:true},{passive:true}])
    assert(!project(scene(),{...extra,inquiry}).route);
});
test('no method name in demand, reverse inquiry and changing provider at fixed objective',()=>{
  const s=scene(),t=project(s,{inquiry});
  const c=t.stats.cooperation.proof;
  assert.deepEqual(c.selected,['reserve','nearby','delegate']);
  assert(!Object.hasOwn(c.request,'producer'));
  session().call(cost=>{
    const {index}=indexServices(profiles(),cost);
    const e=seek(index,{ability:'reserve',context:c.context},cost);
    assert(e.supported.some(t=>t.consumer==='delegate'));
    const changed={...c.context,'already-connected':'contradicted',stranded:'established',influence:'established'};
    const r=assemble(index,c.request,changed,cost,generation(cost,'resolve'),inquiry);
    assert.deepEqual(r.selected,['reserve','reconnect','delegate']);
    const uncertain=assemble(index,c.request,{...changed,influence:'unknown'},cost,
      generation(cost,'withdraw'),inquiry);
    assert.deepEqual(uncertain.selected,['retain']);
    assert(uncertain.queries.some(q=>q.offers.some(o=>o.state==='conditional')));
  });
});
test('a low-cost circular provider is abandoned and the next candidate can still succeed',()=>{
  session().call(cost=>{
    const rows=profiles(),need=rows[0].effect;
    const first={...rows[0],id:'shortcut',assumptions:[],price:{order:0},requires:[need]};
    const {index}=indexServices([first,...rows],cost);
    const r=assemble(index,need,{'joint-alternative':'established'},cost,
      generation(cost,'partial'),inquiry);
    assert.deepEqual(r.selected,['retain']);
    assert.equal(r.queries[0].unopened,0);
    assert.equal(r.queries[0].offers[0].source,'shortcut');
  });
});
test('new lesson declares the principle without preassigned roles, routes, signs or ordering',()=>{
  const {lessons,result}=derive();
  assert.deepEqual(result,read(output));
  assert.equal(result.examples,80);assert.equal(result.source,'explicit');
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,64);assert.equal(contrast.previous.lessons.length,63);
  assert.equal(contrast.only.lessons.length,1);
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(JSON.stringify(lessons)));
  for(const [name,s]of Object.entries({...contrast,...paired})){
    assert(/^[a-z]+$/.test(name));assert.doesNotThrow(()=>admission(s));
  }
});
