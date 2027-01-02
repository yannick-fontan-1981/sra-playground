import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {consult,profiles} from '../../src/gsa/knowledge/common/opportunity-services.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,output} from '../../scripts/unified/transmission/opportunity-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/opportunity.mjs';
import {read} from '../../scripts/unified/harness.mjs';

import {geometry,expenditure} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {opportunity,separates} from '../../src/gsa/knowledge/common/competing-uses.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';

const expense=()=>measure(initialEffort(),{direct:true});

const essential=['distinct-needs','probe-still-open','walking-cut','unfilled','material-at-risk',
  'local-consequence','not-already-promised','approach-available','coherent-motion'];
const commit=['receipt-still-due','residual-capacity','distinct-recipients'];
const free=['object-can-remain','investigator-still-needed'];
const facts=Object.fromEntries([...essential,...commit,...free].map(n=>[n,true]));
const reason=(change={},options={})=>consult({...facts,...change},expense(),options);
const supply=['required','supply','provide'];
const settle=[...supply,'independent','settle','opportunity'];
const release=[...supply,'release','opportunity'];

test('a request by effect finds a different partner if the maker is needed',()=>{
  assert.deepEqual(reason().selected,settle);
  const duty={'residual-capacity':false};
  const r=reason(duty);
  assert.deepEqual(r.selected,release);
  assert(!('producer' in r.request));
  assert.equal(r.queries.flatMap(q=>q.offers).find(v=>v.source==='momentary').state,'incompatible');
  assert.deepEqual(reason({...duty,'object-can-remain':null}).selected,[]);
  assert.deepEqual(reason(duty,{inheritedOpportunity:true}).selected,[]);
  const retained=reason(duty,{suppressOpportunity:true});
  assert(!retained.supported);
  assert.deepEqual(retained.suppressed,release);
  for(const v of profiles()){
    assert(Object.isFrozen(v)&&v.effect.unit&&v.contrast&&v.horizon&&v.threatens.length);
    assert(v.inherits.guarantees.every(q=>v.protects.includes(q)));
    assert(v.threatens.every(q=>v.invalidates.includes(q)));
  }
  const cost=expense(),{index}=indexServices(profiles(),cost);
  for(const [ability,consumer]of [['release','opportunity'],['supply','provide']])
    assert.deepEqual(seek(index,{ability,context:r.context},cost).supported.map(t=>t.consumer),[consumer]);
});

test('all five service distinctions, both orders and direct control',()=>{
  for(const k of essential){
    for(const v of [false,null])assert.deepEqual(reason({[k]:v}).selected,[]);
  }
  const both=commit.concat(free);
  for(let i=0;i<2**both.length;i++){
    const f=Object.fromEntries(both.map((k,j)=>[k,!!(i&(1<<j))]));
    const wanted=commit.every(k=>f[k])?settle:free.every(k=>f[k])?release:[];
    for(const o of [{},{directOpportunity:true},{reverseOpportunity:true}])
      assert.deepEqual(reason(f,o).selected,wanted);
  }
});

function fixture({plates=[8],menu=[1,2,3,4,6],walls=[10,11,12,13],water=[4],
  required=1,inventory=1,threats=[],position=3,goal=5,control={},op='all'}={}){
  const move={from:[1,0],to:[2,0],translation:true,permute:false,axial:true};
  const x={state:{agents:[0,7],turn:0,crates:[position],mirrors:[],threats,bridges:[]},
    laws:[[move],[{}]],places:Array(14),
    pool:{w:7,walls,water,conditions:[{gates:[],op,plates}],gates:[],reflectors:[],disproved:[]}};
  const g=geometry(x);
  const need={task:{law:{sample:8}},demand:{ends:[goal],required,inventory,otherMechanism:required>inventory},
    walk:expenditure(g,x.state)};
  const account=session();
  const result=account.call(cost=>{
    const ledger=meter(cost);
    const cut=separates(g,x.state,4,goal,ledger);
    const h=opportunity(g,x,need,{cost,menu},ledger,control);
    const prior=h?.(x.state,1);
    const converted=h?.({...x.state,agents:[3,7],bridges:[4],crates:[]},1);
    const completed=h?.({...x.state,agents:[goal,7],bridges:[4],crates:[]},1);
    return {cut,prior,converted,completed,stats:ledger.stats,decision:ledger.stats.opportunity};
  });
  assert.equal(account.cost().cuts,0);
  return result;
}
test('an aligned supply is hypothetical, both supply and receipt affect search only',()=>{
  const t=fixture();
  assert(t.cut&&t.decision?.applied);
  assert.deepEqual(t.decision.proof.selected,settle);
  assert(t.prior>t.converted&&t.converted>t.completed);
  assert.equal(t.completed,1);
  assert.equal(t.decision.evidence.needAt.rear,2);
  assert.equal(t.stats.provisions.expanded,t.stats.transitions);
  assert(t.stats.transitions&&t.stats.transitions===t.stats.expanded);
  const other=fixture({plates:[8,9]});
  assert.deepEqual(other.decision.proof.selected,release);
  assert.equal(other.converted,other.completed);
  assert.deepEqual(fixture({plates:[8,9],op:'any'}).decision.proof.selected,settle);
  assert.deepEqual(fixture({menu:[1,2,3,4]}).decision.proof.selected,release);
  const further=fixture({position:2});
  assert.equal(further.decision.evidence.needAt.length,2);
});
test('bypass, unsafe approach, commitment and incompatible supply suppress a diversion',()=>{
  const z=fixture({walls:[],water:[4,11]});
  assert.equal(z.cut,false);
  assert(!z.decision);
  assert(!fixture({threats:[2]}).decision);
  assert(!fixture({plates:[8,3]}).decision.applied);
  assert(!fixture({inventory:2}).stats.provisions);
  assert(!fixture({required:2}).stats.provisions);
  assert(fixture({required:2,control:{unpricedNeed:true}}).stats.provisions);
  for(const k of ['passive','unlinked','suppressOpportunity','inheritedOpportunity','noOpportunity']){
    const q=fixture({control:{[k]:true}});
    assert(!q.decision.applied&&q.prior===undefined);
  }
});
test('the same teacher provides evidence and adverse examples but no native directives',()=>{
  const {result,lessons}=derive();
  assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,56);
  assert.equal(contrast.previous.lessons.length,55);
  assert.equal(contrast.only.lessons.length,1);
  assert.equal(contrast.reduced.lessons.length,8);
  assert.equal(result.produced.length,10);
  assert.deepEqual(result.chains,[240]);
  const step=result.produced.find(t=>t.at===result.chains[0]);
  assert.equal(step.judgment,'refuted');
  assert(step.checked);
  assert.equal(step.visited[0].continued,24);
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(JSON.stringify(lessons)));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
  assert.equal(Object.keys(contrast).join(','),'previous,combined,only,alone,reduced,plain,flat,direct,reverse,parent,withheld,unused,release,exchangeable,soft,goal,nearest,unfiltered,nomembership,nomaterial,noduration,novisibility,nowindow,nocredit,withoutloan');
  for(const [name,s]of Object.entries({...contrast,...paired})){
    assert(/^[a-z]+$/.test(name));
    assert.doesNotThrow(()=>admission(s));
  }
});