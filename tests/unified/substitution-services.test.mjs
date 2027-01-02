import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {consult,profiles} from '../../src/gsa/knowledge/common/substitution-services.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,output} from '../../scripts/unified/transmission/bearer-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/bearers.mjs';
import {read} from '../../scripts/unified/harness.mjs';

import {align,accountedFor} from '../../src/gsa/knowledge/common/apparent-membership.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';

const expense=()=>measure(initialEffort(),{direct:true});

const root=['service-is-conditional','supports-separate','distinct-regions','all-members-due','different-receipts'];
const replacement=['material-available','possible-contact','rear-and-front','motion-plausible'];
const handoff=['alternative-already-present','different-roles','temporary-use','survives-removal','other-receipt-open'];
const all=[...root,...replacement,...handoff];
const facts=Object.fromEntries(all.map(n=>[n,true]));
const reason=(override={},flags={})=>consult({...facts,...override},expense(),flags);
const a=['deficit','push','replace','relief'],b=['deficit','survival','loan','relief'];
test('a hypothetical change in availability changes the intellectual partner',()=>{
  const r=reason();
  assert.deepEqual(r.selected,b);
  assert(!('producer' in r.request));
  assert.equal(r.queries.flatMap(t=>t.offers).find(t=>t.source==='visible').state,'incompatible');
  const lost={'survives-removal':false};
  assert.deepEqual(reason(lost).selected,a);
  assert.deepEqual(reason({'temporary-use':null}).selected,a);
  assert.deepEqual(reason({...lost,'motion-plausible':null}).selected,[]);
  assert.deepEqual(reason({'supports-separate':false}).selected,[]);
  assert.deepEqual(reason({}, {reverseResource:true}).selected,b);
  assert.deepEqual(reason(lost,{inheritedResource:true}).selected,[]);
  const withheld=reason(lost,{suppressResource:true});
  assert(!withheld.supported);
  assert.deepEqual(withheld.suppressed,a);
  const cost=expense(),{index}=indexServices(profiles(),cost);
  assert.deepEqual(seek(index,{ability:'survival',context:r.context},cost)
    .supported.map(t=>t.consumer),['loan']);
  assert.deepEqual(seek(index,{ability:'push',context:r.context},cost)
    .supported.map(t=>t.consumer),['replace']);
  for(const v of profiles()){
    assert(Object.isFrozen(v)&&v.effect.unit&&v.contrast&&v.horizon&&v.threatens.length);
    assert(v.inherits.guarantees.every(q=>v.protects.includes(q)));
    assert(v.threatens.every(q=>v.invalidates.includes(q)));
  }
});
test('bounded decision domain, each precondition removed alone, then all service overlaps',()=>{
  for(const k of all){
    const r=reason({[k]:false});
    assert.deepEqual(r.selected,root.includes(k)?[]:handoff.includes(k)?a:b);
  }
  const flexible=[...replacement,...handoff];
  for(let i=0;i<2**flexible.length;i++){
    const f=Object.fromEntries(flexible.map((k,j)=>[k,!!(i&(1<<j))]));
    const ordinary=reason(f);
    const direct=reason(f,{directResource:true});
    const expected=handoff.every(k=>f[k])?b:replacement.every(k=>f[k])?a:[];
    assert.deepEqual(ordinary.selected,expected);
    assert.deepEqual(direct.selected,expected);
  }
});
test('a coincident hue or an ungrounded appearance cannot explain an extra participant',()=>{
  const observed=[{from:7,to:4}];
  assert(accountedFor([4],[7,8],observed));
  assert(!accountedFor([4],[5,6],observed));
  assert(!accountedFor([4,5],[7,8],observed));
  assert(!accountedFor([4],[7,4],observed));
  assert(!accountedFor([4],[7,8],[]));
  assert(!accountedFor([],[7,8],observed));
});
test('the same carrier can be observed in a new order, but a distinct property forbids that inference',()=>{
  const faces=[0,1].map(i=>({i,incline:1,directions:[1,3]}));
  const g={reflectors:faces,cells:[{center:7},{center:7}]};
  const before={mirrors:[12,10]};
  const read=mirrors=>({state:{mirrors},faces});
  const a=read([10,11]);
  assert.deepEqual(align(g,before,a,expense()),{from:12,to:11,next:[1,0]});
  assert.deepEqual(a.state.mirrors,[11,10]);
  const b=read([10,12]);
  assert.deepEqual(align(g,before,b,expense()),{stationary:true,next:[1,0]});
  assert(!align(g,before,read([14,17]),expense()));
  assert(!align(g,before,read([10,12]),expense(),{movingOnly:true}));
  g.cells[1].center++;
  const distinct=read([10,11]);
  assert(!align(g,before,distinct,expense()));
  assert.deepEqual(distinct.state.mirrors,[10,11]);
});
test('teach the distinction only, retain the failures of the historical projections',()=>{
  const {result,lessons}=derive();
  assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,55);
  assert.equal(contrast.previous.lessons.length,53);
  assert.equal(contrast.only.lessons.length,2);
  assert.equal(contrast.reduced.lessons.length,7);
  assert.deepEqual(result.paired,[[193,204],[193,214]]);
  assert.equal(result.exchanges.length,6);
  assert(result.paired.flat().every(i=>result.contacts.find(t=>t.at===i).judgment==='refuted'));
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(JSON.stringify(lessons)));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
  assert.equal(Object.keys(contrast).join(','),'previous,combined,only,alone,reduced,plain,flat,direct,reverse,parent,withheld,unused,nomembership,nomaterial,uncorrected,appearance,unordered,moving,withoutloan,withoutobject,one,nocontact,together,uniform,unreserved,constant,temporary,uncounted,noduration,novisibility,nowindow,nocredit');
  for(const [name,s]of Object.entries({...contrast,...paired})){
    assert(/^[a-z]+$/.test(name));
    assert.doesNotThrow(()=>admission(s));
  }
});
