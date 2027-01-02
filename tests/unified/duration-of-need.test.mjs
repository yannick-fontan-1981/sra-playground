import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {consult,profiles,assessDuty} from '../../src/gsa/knowledge/common/duration-of-need.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,output} from '../../scripts/unified/transmission/expiry-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/expiry.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const expense=()=>measure(initialEffort(),{direct:true});

const facts={'conditional-service':true,'release-permitted':true,'distinct-receivers':true,
  'polarity-known':true,'joint-projection':true,interchangeable:true,
  'bearer-needed-elsewhere':true,'isolatable-bearers':true,
  named:false,'identities-established':false,instantaneous:false,'earlier-use':true};
const reason=(x={},options={})=>consult({...facts,...x},expense(),options);
test('select by service, change recipient and proof of validity, reject the wrong instant',()=>{
  const a=reason();
  assert.deepEqual(a.selected,['population','present','withdraw','exposure','live']);
  const named={interchangeable:false,named:true,'identities-established':true};
  assert.deepEqual(reason(named).selected,['identity','present','withdraw','exposure','live']);
  assert(!reason({...named,'identities-established':null}).supported);
  assert.deepEqual(reason({'isolatable-bearers':false,instantaneous:true}).selected,
    ['population','present','immediate','live']);
  assert(!reason({'isolatable-bearers':false}).supported);
  assert(!reason({'release-permitted':false}).supported);
  assert(!reason({'polarity-known':null}).supported);
  assert(!reason({},{inheritedValidity:true}).supported);
  assert.deepEqual(reason({},{withholdValidity:true}).suppressed,a.selected);
  assert.deepEqual(reason({},{reverseValidity:true}).selected,a.selected);
  assert(!('producer' in a.request));
  const offers=a.queries.flatMap(t=>t.offers);
  assert.equal(offers.find(t=>t.source==='trace').state,'incompatible');
  const cost=expense(),{index}=indexServices(profiles(),cost);
  assert.deepEqual(seek(index,{ability:'withdraw',context:a.context},cost)
    .supported.map(t=>t.consumer),['exposure']);
  assert.equal(index.concerns('unknown substitution')[0].id,'withdraw');
  for(const r of profiles()){
    assert(Object.isFrozen(r)&&r.effect.unit&&r.contrast&&r.horizon);
    assert(r.inherits.guarantees.every(q=>r.protects.includes(q)));
    assert(r.threatens.every(q=>r.invalidates.includes(q)));
  }
});
test('complete Boolean service domain against direct, with overlapping producers',()=>{
  const keys=Object.keys(facts);
  let count=0;
  for(let i=0;i<2**keys.length;i++){
    const v=Object.fromEntries(keys.map((k,j)=>[k,!!(i&(1<<j))]));
    const r=reason(v);
    assert.deepEqual(r.selected,reason(v,{directValidity:true}).selected);
    count+=Number(r.supported);
  }
  assert.equal(count,50);
});
test('a release has value only for live obligations and is revocable',()=>{
  for(const ready of [true,false])for(const survives of [true,false]){
    assert.equal(assessDuty(0,false,ready,survives,{}),0);
    assert.equal(assessDuty(-1,false,ready,survives,{}),0);
    const price=(n,started=false)=>assessDuty(n,started,ready,survives,{});
    assert(price(2)>price(1)&&price(1)>price(1,true)&&price(1,true)>price(0));
  }
  const weight=(b,a,n=1,controls={})=>assessDuty(n,false,b,a,controls);
  assert(weight(true,false)>weight(true,true));
  assert(weight(false,true)>weight(true,true));
  assert.equal(weight(false,false,0,{}),0);
  assert(weight(false,false,0,{keepExpired:true})>weight(true,true,1,{}));
  assert(weight(false,false,1,{})>weight(true,true,1,{}));
});
test('two opposite temporal interpretations come from the older witness alone',()=>{
  const {result,lessons}=derive();
  assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,53);
  assert.equal(contrast.previous.lessons.length,52);
  assert.equal(contrast.only.lessons.length,1);
  assert.equal(contrast.reduced.lessons.length,5);
  assert.deepEqual(result.opposite,[[139,183],[143,183]]);
  const payload=JSON.stringify(lessons);
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(payload));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
});
