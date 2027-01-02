import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {reference,gaugesAt} from '../../src/gsa/knowledge/common/gauged-fields.mjs';
import {profiles,request,support} from '../../src/gsa/knowledge/common/duration-services.mjs';
import {continuations,passage} from '../../src/gsa/knowledge/common/viable-prefixes.mjs';
import {assemble} from '../../src/gsa/knowledge/common/obligation-profiles.mjs';
import * as use from '../../src/gsa/knowledge/common/sustained-operation.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,asset} from '../../scripts/unified/transmission/duration-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/durations.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

// Constructed rectangular domain. No game screen or trajectory.
function make({vertical=false,missing=false,lost=false,short=false}={}){
  const r=Array.from({length:36},(_,i)=>Array(42).fill(i<30?6:4));
  function box(i,j,c){
    for(let y=0;y<3;y++)for(let x=0;x<3;x++)r[j*3+y][i*3+x]=c;
  }
  box(1,2,1);box(10,7,1);
  box(5,4,2);r[13][16]=9;
  box(8,6,0);
  for(const p of [1,5,9]){
    if(lost&&p===9)continue;
    r[31][p]=r[32][p]=r[31][p+1]=10;
  }
  for(const p of [1,4,7,10])r[34][p]=short&&p===1?8:3;
  r[31][32]=9;
  if(!missing)r[32][32]=2;
  r[31][36]=r[32][36]=0;
  return scan(vertical?r[0].map((_,j)=>r.map(a=>a[j])):r);
}

const ask={id:'q',ref:'f',law:{test:'availability',missing:[0],effect:'conform'}};
const menu=[1,2,3,4];
function start(flags={},s=make()){
  const {cost,g}=room();
  const x=use.perceive(s,menu,g),proof={};
  const offer=use.construct(x,ask,{cost,remaining:9},()=>true,g,flags,proof);
  return {x,g,cost,proof,offer,s};
}

test('two gauges and miniature preserve the correspondence in both orientations',()=>{
  for(const vertical of [false,true]){
    const {g}=room();
    const ref=reference(make({vertical}),g);
    const a=gaugesAt(make({vertical}),ref,g);
    const b=gaugesAt(make({vertical,short:true,lost:true}),ref,g);
    assert.deepEqual([a.tone,a.left,a.stock,a.peers.length,b.left,b.stock],[9,4,3,1,3,2]);
    assert.equal(reference(make({vertical,missing:true}),g),undefined);
  }
  assert.equal(use.perceive(make(),[6],room().g),undefined);
});

test('provisional reservation, observed footprint, return and changed range have separate premises',()=>{
  const {x,offer,proof}=start();
  assert(offer);
  const choices=proof.link.selected;
  assert(choices.includes('provisional')&&choices.includes('minimal')&&choices.includes('avoid'));
  assert(proof.link.queries.flatMap(q=>q.offers).some(v=>v.source==='before'&&v.exception==='phase'));
  const facts=Object.fromEntries(Object.entries(proof.link.context).map(([k,v])=>[k,v==='established']));
  const {cost,g}=room();
  const applied=support({...facts,'uncertain-release':false,persistent:true,
    'displacement-measured':true,'one-possible':false},cost,g);
  assert.deepEqual(applied.selected,['counter','avoid','observe','consume','maintain']);
  const now=start({quiet:true,instantOnly:true,returnFree:true});
  assert.deepEqual(now.proof.link.selected,['instant','prior','minimal','release','maintain']);
  assert.equal(x.view.left,4);
  for(const flag of ['inheritedDuration','withholdDuration'])assert(!start({[flag]:true}).offer);
  assert.deepEqual(start({reverseDuration:true}).offer.steps,offer.steps);
  assert.deepEqual(start({directDuration:true}).offer.steps,offer.steps);
});

test('a new provider is discoverable by its service and can locate its consumer',()=>{
  const {proof}=start(),{cost,g}=room();
  const rows=profiles().filter(t=>t.id!=='avoid');
  const substitute={...profiles().find(t=>t.id==='avoid'),id:'new-source',assumptions:['distances']};
  const index=indexServices([...rows,substitute],cost).index;
  const context={...proof.link.context,distances:'established'};
  assert.deepEqual(assemble(index,request,context,cost,g).selected,
    ['counter','new-source','minimal','provisional','maintain']);
  assert(seek(index,{ability:substitute.id,context},cost).supported.some(t=>t.consumer==='maintain'));
  assert(!assemble(index,request,{...context,distances:'unknown'},cost,g).supported);
});
test('the evaluation of an additional available step cannot punish continuing',()=>{
  const {x}=start(),{ref,view}=x;
  const law={duration:1,caution:true,range:1,free:false};
  function consider(duration){
    const {cost,g}=room();
    const outcome=continuations(ref,view,{...law,duration},menu,{remaining:5,cost},g);
    assert.equal(cost.budget.walks,7);
    assert(!outcome.stats.cut);
    return outcome.candidates;
  }
  const a=consider(1),b=consider(4);
  for(const step of b)assert(step.value>=a.find(t=>t.d===step.d).value);
  const l=passage(ref,view,law,view.body,1);
  assert(!passage(ref,view,law,view.body,1,new Set([l.p])));
  const {cost,g}=room({walks:0});
  assert.equal(continuations(ref,view,law,menu,{remaining:5,cost},g),undefined);
});

test('restoration must be observed before charging a refusal to the former situation',()=>{
  const {x,s}=start();
  x.view={...x.view,left:2};
  const why={};
  const {cost,g}=room();
  const plan=use.construct(x,ask,{cost,remaining:10},()=>true,g,{},why);
  const response=use.reflect(x,s,make(),null,cost,{});
  assert(response.restart);
  assert.equal(x.exclusions.size,1);
  x.view.left=2;
  const next=room(),after={};
  const alternative=use.construct(x,ask,{cost:next.cost,remaining:10},()=>true,next.g,{},after);
  assert.notEqual(alternative.steps[0].d,plan.steps[0].d);
  x.view.left=1;
  assert(!use.reflect(x,s,make({lost:true}),null,next.cost,{}).restart);
  assert.equal(x.failed,'unexplained-boundary');
});

test('source returns teach an interval and a risk relation, with no teacher commands',()=>{
  const {result,lessons}=derive(read(asset).sources);
  assert.equal(result.cases.length,49);
  assert.equal(result.cases.filter(t=>t.host).length,2);
  assert.equal(result.cases.filter(t=>t.checked).length,39);
  assert.equal(result.withdrawal.lost,0);
  assert.equal(result.withdrawal.won,6);
  assert.equal(lessons.length,45);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(contrast.previous,contrast.neither);
  assert(!/FITE|projection\x22:\[|\x22route\x22:|\x22mode\x22:|\x22span\x22:/.test(JSON.stringify(lessons)));
});
