import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {consult,profiles} from '../../src/gsa/knowledge/common/access-services.mjs';
import {opportunity} from '../../src/gsa/knowledge/common/obligation-value.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,output} from '../../scripts/unified/transmission/window-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/windows.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const expense=()=>measure(initialEffort(),{direct:true});
import {retention} from '../../src/gsa/knowledge/common/occluded-properties.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {obligations,preimages,potential} from '../../src/gsa/knowledge/common/deferred-access.mjs';
import {images} from '../../src/gsa/factors/processes.mjs';

const facts={'final-coverage':true,'distinct-receptors':true,'cut-deficit':true,'allowed-to-release':true,
  'participant-present':true,'transmission-available':true,'paired-directions':true,
  'source-location':true,'equal-distance-model':true,'appropriate-handler':true,'mobile-support':true};
const reason=(x={},options={})=>consult({...facts,...x},expense(),options);
test('find a producer by effect, change it with access and abstain under contradiction',()=>{
  const a=reason(),b=reason({'walk-connected':true});
  assert(!('producer' in a.request));
  assert.deepEqual(a.selected,['deficit','conjugate','approach','indirect','temporary']);
  assert.deepEqual(b.selected,['deficit','walk','temporary']);
  const offers=a.queries.flatMap(t=>t.offers);
  assert.equal(offers.find(t=>t.source==='transient').state,'incompatible');
  assert(!reason({'allowed-to-release':false}).supported);
  assert(!reason({'source-location':null}).supported);
  assert(!reason({},{inheritedWindows:true}).supported);
  assert.deepEqual(reason({},{withholdWindows:true}).suppressed,a.selected);
  assert.deepEqual(reason({},{reverseWindows:true}).selected,a.selected);
  const cost=expense(),{index}=indexServices(profiles(),cost);
  assert.deepEqual(seek(index,{ability:'conjugate',context:a.context},cost)
    .supported.map(t=>t.consumer),['indirect']);
  assert.equal(index.concerns('unequal legs')[0].id,'conjugate');
  for(const r of profiles()){
    assert(Object.isFrozen(r)&&r.effect.unit&&r.contrast&&r.horizon);
    assert(r.inherits.guarantees.every(q=>r.protects.includes(q)));
    assert(r.threatens.every(q=>r.invalidates.includes(q)));
  }
});
test('independent direct calculation at equal hypotheses on the complete Boolean domain',()=>{
  const keys=[...Object.keys(facts),'walk-connected'];
  let acted=0,indirect=0;
  for(let i=0;i<2**keys.length;i++){
    const v=Object.fromEntries(keys.map((k,j)=>[k,!!(i&(1<<j))]));
    const r=reason(v);
    assert.deepEqual(r.selected,reason(v,{directWindows:true}).selected);
    acted+=Number(r.supported);
    indirect+=Number(r.selected.includes('indirect'));
  }
  assert.equal(acted,130);
  assert.equal(indirect,2);
});
const empty={turn:0,agents:[0],mirrors:[],crates:[],threats:[],bridges:[]};
const sample=()=>({
  places:Array.from({length:5},(_,x)=>[x,0]),
  pool:{w:5,walls:[],water:[],gates:[{i:1,reversed:false},{i:2,reversed:true}],
    conditions:[{gates:[1,2],plates:[4],op:'all'}],reflectors:[]},
  laws:[[{translation:true}]],state:empty
});
test('adjacent opposite thresholds require ordered admissions, a bypass removes the need',()=>{
  const x=sample(),cost=expense(),need={sites:[3]},ledger=meter(cost);
  const g=geometry(x),slots=obligations(g,need.sites,empty,ledger);
  assert.deepEqual(slots.map(t=>t.chains),[[],[0]]);
  const run=potential(g,x,need,{cost,menu:[1,2,3,4]},ledger);
  assert.equal(typeof run,'function');
  assert(Number.isFinite(run(empty,8)));
  const q=ledger.stats.windows.opportunities[0];
  assert.deepEqual(q.discovery.selected,['deficit','walk','temporary']);
  assert.equal(q.active.length,0);
  for(const detail of [{hold:true},{holders:[0]},{task:{law:{activate:true}}}])
    assert.equal(potential(g,x,{...need,...detail},{cost,menu:[]},meter(cost)),undefined);
  x.places.push(...x.places.map(([p])=>[p,1]));
  assert.equal(obligations(geometry(x),need.sites,empty,meter(cost)).length,0);
  cost.budget.edges=0;
  assert.equal(potential(g,x,need,{cost,menu:[]},meter(cost)),undefined);
});
test('an inverse pair reaches the requested cell unless a nearer body intercepts it',()=>{
  const x=sample();
  x.places=Array.from({length:25},(_,p)=>[p%5,Math.floor(p/5)]);
  x.pool={...x.pool,gates:[],conditions:[],reflectors:[{directions:[2,4]}]};
  const g=geometry(x),s={...empty,mirrors:[6],crates:[8]};
  const result=preimages(g,s,16,meter(expense()));
  assert.equal(result.winners.length,2);
  assert(result.available>2);
  const b=result.winners[0];
  assert.deepEqual(b,{j:0,v:6,p:8,price:0});
  assert(images(g,s).some(q=>q.from===8&&q.to===16));
  assert(!images(g,{...s,crates:[7,8]}).some(q=>q.from===8&&q.to===16));
  const cost=expense();cost.budget.edges=0;
  assert.equal(preimages(g,s,16,meter(cost)),undefined);
});
function repeated(memo,{position=0,gate=true,shift=0,condition=4,cost=expense()}={}){
  const report=sample();
  report.places[2][0]+=shift;
  report.pool.gates[1].reversed=gate;
  report.pool.conditions[0].plates=[condition];
  report.state={...empty,agents:[position]};
  const x={report};
  const events=memo.receive(x,cost);
  assert.equal(report.pool.gates[1].reversed,gate);
  return {events,result:x.report.pool.gates[1].reversed};
}
test('use the former role only under an occluder then retire it on a public contradiction',()=>{
  const m=retention(),hidden={position:2,gate:false};
  assert.equal(repeated(m,hidden).result,false);
  repeated(m);
  assert.equal(repeated(m,hidden).result,true);
  assert.equal(repeated(m,hidden).result,true);
  const back=repeated(m,{gate:false});
  assert.equal(back.events[0].agrees,false);
  assert.equal(repeated(m,hidden).result,false);
  for(const test of [{shift:1},{condition:3}]){
    repeated(m);
    assert.equal(repeated(m,{...hidden,...test}).result,false);
  }
  repeated(m);m.reset();
  assert.equal(repeated(m,hidden).result,false);
  repeated(m);
  m.receive(undefined,expense());
  assert.equal(repeated(m,hidden).result,false);
  const c=expense();c.budget.edges=0;
  repeated(m);repeated(m,{cost:c});
  assert.equal(repeated(m,hidden).result,false);
  for(const key of ['noMemoryOfRoles','passive','unlinked']){
    const off=retention({[key]:true});
    repeated(off);
    assert.equal(repeated(off,hidden).events[0].use,false);
  }
});
function sequence(settings={},sites=[4,9]){
  const c=opportunity(settings),cost=expense();
  let x;
  function see(agents,w=6){
    x={pool:{w},places:Array(w*w),marks:sites.map(site=>({site})),state:{turn:0,agents}};
    c.receive(x,cost);
  }
  function order(need={}){
    const ledger=meter(cost);
    const price=c.assess({w:6,h:6},x,{sites,...need},{cost},ledger);
    return {price,trace:ledger.stats.progress};
  }
  return {see,order,reset:c.reset};
}
test('two successive occupants of one site are a clue only while adjacent',()=>{
  for(const [flags,near,far]of [[{},true,false],[{persistFile:true},true,true],[{contactFree:true},false,false]]){
    const t=sequence({intervals:true,...flags});
    t.see([6,7]);t.see([7,8]);
    assert.equal(!!t.order().price,near);
    t.see([7,14]);
    assert.equal(!!t.order().price,far);
  }
  const u=sequence({intervals:true});
  u.see([6,18]);u.see([7,19]);u.see([7,20]);
  assert(u.order().price);
});
test('the teacher evidence is checked independently, no passage or route is supplied',()=>{
  const {result,lessons}=derive();
  assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,52);
  assert.equal(contrast.previous.lessons.length,50);
  assert.equal(contrast.only.lessons.length,2);
  assert.equal(contrast.quartet.lessons.length,4);
  assert.deepEqual(result.changes.map(q=>q.enter),[true,false,true]);
  assert.deepEqual(result.misses.map(q=>q.at),[69]);
  const payload=JSON.stringify(lessons);
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(payload));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
});
