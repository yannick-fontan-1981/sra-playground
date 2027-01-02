import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {profiles,reliability} from '../../src/gsa/knowledge/common/reliability-services.mjs';
import {deficits,reserve,alternatives} from '../../src/gsa/knowledge/common/competing-suppliers.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,output} from '../../scripts/unified/transmission/reliability-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/reliability.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';

const expense=()=>measure(initialEffort(),{direct:true});



const sufficient={'control-choice':true,'alternate-source':true,'mixed-forecasts':true,
  'walking-deficit':true,'unanimous-witness':true,'common-contact':true,
  'separate-contact':false,unresolved:true};

test('actual request without a partner, substitutions and abstention',()=>{
  const common=reliability(sufficient,expense());
  const moved={...sufficient,'common-contact':false,'separate-contact':true};
  assert.deepEqual(common.selected,['absence','replacement','contrast','lifetime','reserve']);
  for(const f of [sufficient,moved]){
    const order=reliability(f,expense()).selected;
    assert.equal(order.includes('alternatives'),f===moved);
    for(const k of ['reverseReliability','directReliability'])
      assert.deepEqual(reliability(f,expense(),{[k]:true}).selected,order);
    for(const k of ['inheritedReliability','withholdReliability'])
      assert.equal(reliability(f,expense(),{[k]:true}).supported,false);
    for(const k of Object.keys(f).filter(k=>f[k]))
      assert(!reliability({...f,[k]:false},expense()).supported);
    assert(!reliability({...f,unresolved:null,'outcome-known':true},expense()).supported);
  }
  const cost=expense(),entries=profiles(),{index}=indexServices(entries,cost);
  assert.equal(index.size,7);
  for(const v of entries){
    assert(Object.isFrozen(v)&&v.effect.unit&&v.contrast&&v.horizon&&v.threatens.length);
    assert(v.inherits.guarantees.every(q=>v.protects.includes(q)));
    assert(v.threatens.every(q=>v.invalidates.includes(q)));
  }
  for(const [ability,part]of [['replacement','contrast'],['contrast','reserve'],['lifetime','reserve']])
    assert.deepEqual(seek(index,{ability,context:common.context},cost).supported.map(t=>t.consumer),[part]);
});


test('a weaker example must not displace a better option, independently of order',()=>{
  const a={i:0,origin:1,d:2,possible:2,total:4},b={...a,possible:1,origin:0};
  const c={...a,i:1,possible:1,total:1};
  const ledger={pay:()=>true};
  for(const values of [[b,c,a],[a,b,c]]){
    const v=alternatives(new Map([[2,values]]),ledger);
    assert.equal(v.length,1);assert.equal(v[0].option,a);assert(v[0].shared);
  }
  assert.deepEqual(alternatives(new Map([[2,[a,b]],[3,[c]]]),ledger),[]);
  assert.equal(alternatives(new Map([[2,[a,c]]]),{pay:()=>false}),undefined);
  const labels=[0,0,1,1];
  assert.deepEqual([...deficits(labels,[2,3],[0,3])],[1]);
  assert.deepEqual([...deficits(labels,[1,3],[2,0])],[]);
});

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

test('a possible access differs from a guaranteed step',()=>{
  const v=fixture();
  assert(v.defer);
  assert.deepEqual(v.score,[4,2]);
  assert.equal(v.proof.evidence.length,1);
  assert.equal(v.proof.evidence[0].option.possible,1);
  assert.equal(v.proof.evidence[0].substitute.total,1);
  assert.deepEqual(fixture({o:{deferOnly:true}}).score,[2,2]);
  assert.deepEqual(fixture({o:{priceReliability:true}}).score,[2,2]);
  assert(!fixture({o:{isolatedFirst:true}}).defer);
  assert(!fixture({o:{presentOnly:true}}).defer);
  assert(fixture({blocking:false,o:{presentOnly:true}}).defer);
  const reversed=fixture({actors:[7,0],claims:[[{permute:true}],[{},{permute:true}]]});
  assert.deepEqual(reversed.score,[2,3]);
});

test('do not reorganize without the capacity comparison',()=>{
  for(const opts of [{menu:[1,2,3,4]},{water:[]},{crates:[]},{walls:[4]},
    {claims:[[{},{permute:true}],[{}]]},{claims:[[{permute:true}],[{permute:true}]]},
    {o:{inheritedReliability:true}},{o:{withholdReliability:true}},{o:{unlinked:true}},
    {o:{passive:true}},{o:{noReliability:true}},{limit:2}]){
    const v=fixture(opts);
    assert(!v.defer);assert.equal(v.score,undefined);
    if(opts.limit)assert(v.cut);
  }
  assert(fixture({water:[],o:{allUncertain:true}}).defer);
  assert(fixture({crates:[],o:{deficitOnly:true}}).defer);
});

test('only one additional unnumbered hypothesis is transmitted',()=>{
  const {result,lessons}=derive();
  assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,59);
  assert.equal(contrast.previous.lessons.length,58);
  assert.equal(contrast.only.lessons.length,1);
  assert.equal(contrast.reduced.lessons.length,11);
  assert.equal(result.exchanges.length,7);
  assert.equal(result.exchanges.filter(t=>t.corroborated).length,7);
  assert.equal(result.exchanges.filter(t=>t.judgment==='confirmed').length,2);
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(JSON.stringify(lessons)));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
  assert.equal(Object.keys(contrast).join(','),'previous,combined,only,alone,reduced,plain,flat,direct,reverse,parent,withheld,unpaid,isolated,deferred,immediate,unit,inverted,price,broad,broaddeferred,broadisolated,gap,gapdeferred,gapisolated,ordinary,uncounted,nomaterial,novalue');
  for(const [name,s]of Object.entries({...contrast,...paired})){
    assert(/^[a-z]+$/.test(name));
    assert.doesNotThrow(()=>admission(s));
  }
});