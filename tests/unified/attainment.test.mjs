import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {consult,profiles} from '../../src/gsa/knowledge/common/attainment-services.mjs';
import {opportunity,assessSites} from '../../src/gsa/knowledge/common/obligation-value.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,asset} from '../../scripts/unified/transmission/attainment-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/attainment.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const expense=()=>measure(initialEffort(),{direct:true});
const facts={'distinct-places':true,'observed-change':true,'same-support':true,
  'indexed-actors':true,'joint-end':true,'open-restoration':true,
  'joint-translation':true,interchangeable:true};
const reason=(x={},options={})=>consult({...facts,...x},expense(),options);

test('a request for effort selects alternative contributors without identifying them',()=>{
  const a=reason();
  assert.deepEqual(a.selected,['membership','registered','variation','shared','reversible']);
  assert(!Object.hasOwn(a.request,'producer'));
  const b=reason({'joint-translation':false,'third-party-release':true,
    interchangeable:false,specific:true,'observed-assignment':true});
  assert.deepEqual(b.selected,['assignment','registered','variation','loss','reversible']);
  const contact=a.queries.flatMap(x=>x.offers).find(t=>t.source==='contact');
  assert.equal(contact.state,'incompatible');
  for(const k of Object.keys(facts))for(const val of [false,null])
    assert.equal(reason({[k]:val}).supported,false);
  assert(!reason({},{inheritedAttainment:true}).supported);
  assert.deepEqual(reason({},{withholdAttainment:true}).suppressed,a.selected);
  assert.deepEqual(reason({},{reverseAttainment:true}).selected,a.selected);
});
test('forward links and threats are available even before first use',()=>{
  const cost=expense(),{index}=indexServices(profiles(),cost);
  const context=reason().context;
  assert.deepEqual(seek(index,{ability:'shared',context},cost).supported.map(t=>t.consumer),['reversible']);
  assert.equal(seek(index,{ability:'shared'},cost).supported.length,0);
  assert.deepEqual(index.concerns('temporary aim').map(t=>t.id),['reversible']);
  for(const p of profiles()){
    assert(Object.isFrozen(p)&&p.effect.unit&&p.contrast&&p.horizon);
    assert(p.inherits.guarantees.every(t=>p.protects.includes(t)));
    assert(p.threatens.every(t=>p.invalidates.includes(t)));
  }
});
test('equipped local calculation matches retrieval on the finite Boolean domain',()=>{
  const keys=Object.keys(facts).concat('third-party-release','observed-assignment');
  let valid=0;
  for(let m=0;m<2**keys.length;m++){
    const f=Object.fromEntries(keys.map((k,i)=>[k,!!(m&(1<<i))]));
    f.specific=!f.interchangeable;
    if(f.interchangeable&&f['observed-assignment'])continue;
    const a=reason(f),b=reason(f,{directAttainment:true});
    assert.deepEqual(a.selected,b.selected);
    valid+=Number(a.supported);
  }
  assert.equal(valid,6);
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
test('protect a partial result softly while allowing restoration and role exchange',()=>{
  const s=sequence();
  s.see([0,6]);s.see([1,7]);s.see([2,7]);
  const {price,trace}=s.order();
  assert(trace.applied);
  assert.equal(price({agents:[4,7]},8),4);
  assert.equal(price({agents:[5,7]},3),3);
  assert.equal(assessSites({agents:[9,4]},[4,9]),2);
  assert.equal(assessSites({agents:[9,4]},[4,9],[0,1]),0);
  assert.equal(assessSites({agents:[9,4]},[4,9],[1,0]),2);
  s.reset();s.see([1,7]);
  assert(!s.order().price);
});
test('a third-party loss can substitute for joint motion, replacement cancels this evidence',()=>{
  const x=sequence();
  x.see([0,9]);x.see([0,10]);
  assert(x.order().trace.discovery.selected.includes('loss'));
  const y=sequence();
  y.see([0,9]);y.see([9,10]);
  assert(!y.order().price);
  x.see([1,11],7);
  assert(!x.order().price);
});
test('single effects or provisional subgoals do not receive the same protection',()=>{
  const x=sequence();
  x.see([0,6]);x.see([1,6]);
  assert(!x.order().price);
  x.see([2,7]);
  assert(!x.order({task:{law:{activate:true}}}).price);
  assert(!x.order({task:{law:{sample:0}}}).price);
  assert(!x.order({holders:[1,1]}).price);
});
test('only a declarative clause joins the prior instruction',()=>{
  const {lessons,result}=derive(read(asset).sources);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,50);
  assert.deepEqual(lessons.filter(t=>t.proposition.kind!=='attainment'),contrast.previous.lessons);
  assert.equal(result.cases.filter(t=>t.checked).length,411);
  assert.equal(result.cases.filter(t=>t.moved>1&&t.differences===1).length,2);
  assert(!/SS18|SS08|SS10|position":\d|trajectory/.test(JSON.stringify(contrast.only.lessons)));
});
