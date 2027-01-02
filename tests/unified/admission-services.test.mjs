import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {profiles,membership,crossing} from '../../src/gsa/knowledge/common/admission-services.mjs';
import {indirect,placements} from '../../src/gsa/knowledge/common/indirect-admission.mjs';
import {prefer} from '../../src/gsa/knowledge/common/latent-membership.mjs';
import {components} from '../../src/gsa/knowledge/common/walking-regions.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,output} from '../../scripts/unified/transmission/admission-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/admission.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';

const expense=()=>measure(initialEffort(),{direct:true});


test('independent readings can reverse the provisional source or leave it undecided',()=>{
  const a={links:3,shared:1},b={links:3,shared:2};
  const strong=prefer([a,b],expense());
  assert.equal(strong.selected,b);
  assert.equal(prefer([b,a],expense()).selected,b);
  assert.equal(prefer([a,b],expense(),{oppositeOrientation:true}).selected,a);
  for(const mode of ['noAffinityOfAccess','passive','inheritedJoins','withholdJoins'])
    assert.equal(prefer([a,b],expense(),{[mode]:true}).selected,null);
  assert.equal(prefer([a,{...a}],expense()).selected,null);
  assert.equal(prefer([a,{...b,links:2}],expense()).selected,a);
  assert.equal(prefer([a,b],{assess:()=>false}),undefined);
  assert.equal(strong.proof.queries.find(t=>t.offers.length===3)
    .offers.find(t=>t.source==='later').state,'incompatible');
  const facts=Object.fromEntries(Object.entries(strong.proof.context).map(([k,v])=>[k,v==='established']));
  for(const k of ['hollow-and-solid','same-role-count','common-outline','simultaneous-explanation']){
    const f={...facts,[k]:null};
    for(const o of [{},{directJoins:true}])assert.deepEqual(membership(f,expense(),o).selected,[]);
  }
});

const essential=['no-omitted-demand','separated-after-opening','corresponding-distances',
  'reachable-source','conditions-retained'];
const choices=['existing-position','potential-relocation','suitable-region',
  'dependent-crossing','fulfilled-control','unconditional-crossing'];

test('a request by function can find either preparation, each control and an abstention',()=>{
  const flags=Object.fromEntries(essential.map(k=>[k,true]));
  for(let i=0;i<2**choices.length;i++){
    const f={...flags,...Object.fromEntries(choices.map((k,j)=>[k,!!(i&(1<<j))]))};
    const carrier=i&1?'stationary':(i&6)===6?'reconfigure':null;
    const tie=i&8?'prior':i&16?'maintain':i&32?'independent':null;
    const plan=carrier&&tie?['partition','invert',carrier,'align',tie,'stage']:[];
    for(const o of [{},{directJoins:true},{reverseJoins:true}]){
      const r=crossing(f,expense(),o);
      assert.deepEqual(r.selected,plan);
      assert(!('producer' in r.request));
    }
  }
  const f=Object.fromEntries([...essential,...choices].map(k=>[k,true]));
  for(const k of essential)for(const v of [false,null]){
    for(const o of [{},{directJoins:true}])assert.deepEqual(crossing({...f,[k]:v},expense(),o).selected,[]);
  }
  const r=crossing(f,expense());
  assert.deepEqual(crossing(f,expense(),{inheritedJoins:true}).selected,[]);
  assert.deepEqual(crossing(f,expense(),{withholdJoins:true}).suppressed,r.selected);
  const cost=expense(),entries=profiles(),{index}=indexServices(entries,cost);
  assert.equal(index.size,16);
  for(const v of entries){
    assert(Object.isFrozen(v)&&v.effect.unit&&v.contrast&&v.horizon&&v.threatens.length);
    assert(v.inherits.guarantees.every(q=>v.protects.includes(q)));
    assert(v.threatens.every(q=>v.invalidates.includes(q)));
  }
  for(const [ability,part]of [['stationary','align'],['prior','stage'],['align','stage']])
    assert.deepEqual(seek(index,{ability,context:r.context},cost).supported.map(t=>t.consumer),[part]);
});

function fixture({actors=[0,10],mirror=24,hinge=25,op='all',reversed=false,keys=[0],
  water=[19,25,27,33],walls=[2],o={},menu=[1,2,3,4,5,6],limit=300000}={}){
  const x={places:Array(49),state:{agents:actors,turn:0,mirrors:[mirror],crates:[],threats:[],bridges:[]},
    pool:{w:7,walls,water,conditions:[{gates:[hinge],op,plates:keys}],
      gates:[{i:hinge,reversed,open:true}],reflectors:[{directions:[1,4]}],disproved:[]}};
  const g=geometry(x),need={sites:[0,26]};
  const account=session();
  return account.call(cost=>{
    cost.budget.edges=limit;
    const ledger=meter(cost),check=indirect(o),ctx={cost,menu};
    const deferred=check(g,x,need,ctx,ledger,'simultaneous');
    const first=cost.budget.edges;
    const fn=check(g,x,need,ctx,ledger);
    const same=deferred&&deferred.indirect===ledger.stats.admission;
    const leaving=fn?.({...x.state,agents:[7,10]},1);
    const staying=fn?.(x.state,1);
    const done=fn?.({...x.state,agents:[0,26]},1);
    return {first,same,staying,leaving,done,stats:ledger.stats,t:ledger.stats.admission,
      spent:limit-cost.budget.edges,g,x,need};
  });
}
test('an existing service can justify keeping an occupied site while another actor crosses',()=>{
  const {same,staying,leaving,done,t}=fixture();
  assert(same);
  assert(t.proof.selected.includes('stationary'));
  assert(t.proof.selected.includes('maintain'));
  assert.deepEqual(t.routes[0].preserve,[0]);
  assert.equal(t.routes[0].from,10);
  assert.equal(t.routes[0].to,26);
  assert(staying<leaving&&done===0&&t.evaluations===3);
  assert(fixture({actors:[7,10]}).t.proof.selected.includes('prior'));
  assert(!fixture({o:{discardFulfilled:true}}).t.evaluations);
  assert.equal(fixture({o:{inheritedJoins:true}}).t.applied,false);
});
test('the same recipient can require a different position, or no indirect reasoning',()=>{
  const {t}=fixture({mirror:23});
  assert(t.proof.selected.includes('reconfigure'));
  assert.equal(t.routes[0].at,24);
  assert(!fixture({mirror:23,o:{fixedInstrument:true}}).t.applied);
  for(const change of [{menu:[1,2,3,4]},{water:[]},{reversed:true},{keys:[11]},
    {keys:[0,9],op:'any'},{hinge:4},{o:{withholdJoins:true}}])
    assert(!fixture(change).t?.applied);
  const broad=fixture({hinge:4,o:{anySeparation:true}});
  assert(broad.t.applied&&!broad.t.justified);
  const paid=fixture({hinge:4,o:{anySeparation:true,priceAdmission:true}});
  assert.equal(paid.t.evaluations,3);
  assert.equal(paid.done,1);
  const {g,x,need}=fixture();
  assert.equal(components(g,x.state,()=>false),undefined);
  for(const limit of [0,1,20,150]){
    const q=fixture({limit});
    assert(q.stats.cut&&!q.t?.applied&&q.spent<=limit);
  }
  const j=placements(g,x.state,need.sites,{pay:()=>true});
  assert.equal(j.jobs[0].best.from,10);
  assert.equal(j.jobs[0].count,1);
});

test('only two provisional, declarative hypotheses leave the instructor',()=>{
  const {result,lessons}=derive();
  assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,58);
  assert.equal(contrast.previous.lessons.length,56);
  assert.equal(contrast.only.lessons.length,2);
  assert.equal(contrast.reduced.lessons.length,10);
  assert.equal(result.appearances.length,14);
  assert.deepEqual(result.chains.map(t=>[t.start,t.end]),[[272,299]]);
  assert.equal(result.appearances.find(t=>t.at===299).judgment,'refuted');
  assert.equal(result.appearances.find(t=>t.at===309).tag,'unconfirmed');
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(JSON.stringify(lessons)));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
  assert.equal(Object.keys(contrast).join(','),'previous,combined,only,alone,reduced,plain,flat,direct,reverse,parent,withheld,unpaid,uncounted,ordinary,orientation,inverse,unordered,unchanged,landing,proximity,unit,first,broad,broadparent,price,discharged,palettes,constant,together,nomembership,nomaterial,novalue');
  for(const [name,s]of Object.entries({...contrast,...paired})){
    assert(/^[a-z]+$/.test(name));
    assert.doesNotThrow(()=>admission(s));
  }
});