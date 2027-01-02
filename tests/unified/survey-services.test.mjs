import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {profiles,decide} from '../../src/gsa/knowledge/common/survey-services.mjs';
import {reserve} from '../../src/gsa/knowledge/common/competing-suppliers.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,output} from '../../scripts/unified/transmission/survey-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/survey.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';

import {asset,verify} from '../../scripts/unified/relational/survey-contracts.mjs';
import {prefer} from '../../src/gsa/knowledge/common/latent-membership.mjs';
import {overlayProfiles} from '../../src/gsa/knowledge/common/admission-services.mjs';
const expense=()=>measure(initialEffort(),{direct:true});




function fixture({actors=[0,7],menu=[1,2,3,4,6],blocking=true,water=[3,10,17],o={},limit=300000,
  claims,crates=[5],sites=[0,6],walls=[]}={}){
  const long={permute:true},short={permute:true,range:1};
  const x={places:Array(21),state:{agents:actors,turn:0,mirrors:[],crates,threats:[],bridges:[]},
    laws:claims??[[{},short,long],[long]],
    pool:{w:7,walls,water,conditions:[],gates:blocking?[{i:4,open:false}]:[],reflectors:[],disproved:[]}};
  const g=geometry(x),need={sites},before=JSON.stringify(x);
  return session().call(cost=>{
    cost.budget.edges=limit;
    const use=reserve(o),ledger=meter(cost),ctx={cost,menu};
    const defer=!!use(g,x,need,ctx,ledger,'simultaneous');
    const after=cost.budget.edges;
    const fn=use(g,x,need,ctx,ledger);
    assert.equal(cost.budget.edges,after);
    const score=fn&&actors.map((_,turn)=>fn({...x.state,turn},2));
    assert.equal(JSON.stringify(x),before);
    assert.equal(g.barrier[4]?.open,blocking?false:undefined);
    assert.equal(use(g,x,need,ctx,ledger,'continuation'),undefined);
    return {defer,score,proof:ledger.stats.reliability,cut:ledger.stats.cut};
  });
}


const facts={'decision-only':true,'same-projection':true,'bounded-domain':true,
  'projection-available':true,'result-available':true};

test('three ways to answer a narrower question, preserving the wider request',()=>{
  const cost=expense(),entries=profiles(),{index}=indexServices(entries,cost);
  assert.equal(index.size,7);
  for(const [condition,producer]of [['no-possible-contact','no-receiver'],
    ['no-complete-provider','no-assured-source'],['no-distinct-rival','no-competitor']]){
    const f={...facts,[condition]:true},p=decide(f,expense());
    assert.deepEqual(p.selected,['sufficiency',producer,'short-proof']);
    const r=seek(index,{ability:producer,context:p.context},cost);
    assert.deepEqual(r.supported.map(t=>t.consumer),['short-proof']);
    for(const k of ['same-projection','bounded-domain','decision-only',condition]){
      const q=decide({...f,[k]:null},expense());
      assert.deepEqual(q.selected,['survey']);
    }
    assert(!decide({...f,[condition]:null,'projection-available':false},expense()).supported);
    for(const k of ['directBounds','reverseBounds'])
      assert.deepEqual(decide(f,expense(),{[k]:true}).selected,p.selected);
    assert.deepEqual(decide(f,expense(),{inheritedBounds:true}).selected,['survey']);
    assert(!decide(f,expense(),{withholdBounds:true}).supported);
  }
});

test('never borrow a late verdict, a nonexistent passage or unavailable evidence',()=>{
  const p=fixture({o:{reduceSurvey:true}});
  assert(p.defer);
  assert.deepEqual(p.proof.procedure.proof.selected,['survey']);
  assert.equal(p.proof.projections>0,true);
  const settings={o:{reduceSurvey:true},crates:[]};
  const a=fixture(settings);
  assert.equal(a.proof.projections,0);
  assert(a.proof.procedure.applied);
  for(const flag of ['needWitnesses','passive','unlinked','presentOnly','withholdBounds','auditBounds']){
    const b=fixture({...settings,o:{...settings.o,[flag]:true}});
    assert(!b.proof.procedure.applied);
    assert(b.proof.projections>0);
  }
});

test('every cheap absence certificate agrees with enumerating the full transitions',()=>{
  const r=verify();
  assert.deepEqual(r,read(asset));
  assert.equal(r.totals.count,5280);
  assert.equal(r.totals.avoided,753340);
  assert.equal(r.totals.positive,432);
  assert.equal(r.differences.length,216);
  assert.equal(r.totals.more,783);
});

test('another provider is needed for a condition obscuring the rim',()=>{
  const list=[{links:3,shared:3}],covered=[4],o={overlayRole:true};
  assert.equal(prefer(list,expense(),{},covered).selected,null);
  const p=prefer(list,expense(),o,covered);
  assert.deepEqual(p.proof.selected,['beneath','consequence','support','compare']);
  assert.equal(p.selected,list[0]);
  assert.deepEqual(prefer(list,expense(),o).proof.selected,['whole','consequence','support','compare']);
  const entries=overlayProfiles(),cost=expense(),{index}=indexServices(entries,cost);
  assert.deepEqual(seek(index,{ability:'beneath',context:p.proof.context},cost)
    .supported.map(t=>t.consumer),['compare']);
  for(const key of ['reverseJoins','directJoins'])
    assert.deepEqual(prefer(list,expense(),{...o,[key]:true},covered).proof.selected,p.proof.selected);
  for(const key of ['passive','unlinked','withholdJoins','inheritedJoins'])
    assert.equal(prefer(list,expense(),{...o,[key]:true},covered).selected,null);
});

test('claims remain supplied and independent of the experimental material',()=>{
  const {result,lessons}=derive();
  assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,61);
  assert.equal(contrast.previous.lessons.length,59);
  assert.equal(contrast.only.lessons.length,2);
  assert.equal(contrast.reduced.lessons.length,13);
  assert.equal(result.counts.length,14);
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(JSON.stringify(lessons)));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
  assert.equal(Object.keys(contrast).join(','),'previous,combined,only,alone,reduced,plain,flat,direct,reverse,parent,withheld,unpaid,certified,retained,projected,evidence,inherited,inactive,noorigin,noadvice,noaccess,immediate');
  for(const [name,s]of Object.entries({...contrast,...paired})){
    assert(/^[a-z]+$/.test(name));
    assert.doesNotThrow(()=>admission(s));
  }
});