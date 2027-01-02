import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readOffers,readOutcome} from '../../src/gsa/knowledge/common/nested-offers.mjs';
import {bundleMasks,coordinate,reportMask,dynamics} from '../../src/gsa/knowledge/common/conditional-coverage.mjs';
import {perceive,construct,reflect,reanchor,anticipate} from '../../src/gsa/knowledge/common/conditional-supply.mjs';
import {supply} from '../../scripts/unified/transmission/supply.mjs';
import {validateLessons} from '../../src/gsa/knowledge/common/extended-lessons.mjs';

function room(extra={}){
  const cost=measure({...initialEffort(),...extra},{direct:true});
  return {cost,g:generation(cost,'test'),remaining:20};
}
function scene({filled=[],gone=[],spent=0,turn=false,tone=0}={}){
  const f=Array.from({length:58},()=>Array(60).fill(0));
  function rect(x,y,a,b,color){
    for(let i=x;i<x+a;i++)for(let j=y;j<y+b;j++)f[j][i]=color;
  }
  function ring(x,y,a,color,inner){
    rect(x,y,a,a,color);rect(x+1,y+1,a-2,a-2,inner);
  }
  for(const [i,t] of [11,12].entries())ring(20+13*i,6,5,t,filled.includes(i)?t:0);
  for(let i=0;i<2;i++)ring(40+i*7,44,4,3,i<spent?0:7);
  // None of the three interventions has the same distribution.
  for(const [i,signs] of [[11,12],[12,12],[11,11]].entries()){
    if(gone.includes(i))continue;
    const x=6+i*16;
    rect(x,24,11,6,8);
    for(const [k,sign] of signs.entries()){
      rect(x+1+5*k,25,4,4,1);
      rect(x+2+5*k,26,2,2,sign);
    }
  }
  const image=turn?f[0].map((_,j)=>f.map(row=>row[j]).reverse()):f;
  return scan(image.map(row=>row.map(k=>(k+tone)%16)));
}
const spec={law:{effect:'conform',test:'compare',missing:[0,1]},ref:'report',id:1};
function tryCase(config,extra={}){
  const ctx=room(extra),x=perceive(scene(config),[6],ctx.g,{});
  assert(x);
  const why={};
  const proposal=construct(x,spec,ctx,()=>true,ctx.g,{},why);
  return {ctx,x,why,proposal};
}
test('establish the same obligations in another orientation and palette',()=>{
  for(const config of [{},{turn:true},{turn:true,tone:8},{tone:5}]){
    const {x,why,proposal,ctx}=tryCase(config);
    assert.equal(x.vacancies.length,2);
    assert.equal(x.offers.length,3);
    assert.equal(x.left,2);
    assert(proposal);
    assert.equal(why.planned.depth,2);
    assert.equal(why.planned.tree.follow.length,2);
    assert(anticipate(x,null,proposal.steps[0],ctx.cost).test);
    assert(!anticipate(x,null,{d:6,p:[0,0]},ctx.cost));
  }
});
test('narrow the active interpretation after the choice and preserve ambiguity of repetition',()=>{
  const {x,proposal,ctx}=tryCase({});
  assert.equal(x.laws.length,4);
  assert.deepEqual(proposal.steps[0].p,x.offers[0].at);
  const observed=scene({filled:[0],gone:[0],spent:1});
  const report=reflect(x,null,observed,null,ctx.cost,{});
  assert.equal(report.status,'confirmed');
  assert.equal(x.laws.length,2);
  assert(x.laws.every(id=>x.effects[id].field===0));
  assert.equal(x.left,1);
  assert(reanchor(x,observed,[6],ctx.cost).continuing);
  const final=construct(x,spec,ctx,()=>true,ctx.g,{},{});
  assert(final.terminal);
  assert.deepEqual(final.steps[0].p,x.offers[1].at);
});
test('unexplained consumption or lost anchor invalidates the purported law',()=>{
  const {x,ctx}=tryCase({});
  const report=reflect(x,null,scene({filled:[0],spent:1}),null,ctx.cost,{});
  assert.equal(report.stop,'unknown-consumption');
  assert(!construct(x,spec,ctx,()=>true,ctx.g,{},{}));
  assert(!reanchor(x,scene({turn:true}),[6],ctx.cost).continuing);
  assert(!readOffers(scene(),[1,2],room().g));
  assert(!readOutcome(scene(),x,room({edges:0}).g));
});
test('activation and repetition are independent hypotheses',()=>{
  const {g}=room();
  const e=bundleMasks([1,2],[[[1,1],[2]],[[1],[2,2]]],g);
  const h=dynamics(e,g);
  assert.equal(h.length,6);
  assert.deepEqual(h.map((_,i)=>reportMask(1,i,0,h)),[1,0,1,3,3,3]);
  assert(!bundleMasks([1,2],[[[3]]],g));
  assert(!bundleMasks([1,1],[[[1]]],g));
  assert(!bundleMasks([1,2],[[[1]],[[1],[2]]],g));
});
test('charge preparation and refuse to start without a search',()=>{
  const {proposal}=tryCase({},{walks:0});
  assert(!proposal);
  const {why}=tryCase({},{search:0});
  assert.equal(why.stop,'coverage-limit');
  assert.equal(supply.length,28);
  const altered=structuredClone(supply);
  altered[0].target='first';
  assert.throws(()=>validateLessons(altered));
});

// Independent, deliberately small exhaustive examiner. Enumerate
// histories of commands and readings with no pruning of the laws.
function brute(models,remaining,limit,sequence=false){
  if(!models.length)return true;
  if(!limit)return false;
  return remaining.some((action,i)=>{
    const branches=new Map();
    for(const {change,masks,facts}of models){
      const established=[1,2].map((bit,j)=>{
        const enter=(masks[action]&bit)!==0;
        return change==='invert'?facts[j]!==enter:facts[j]||enter;
      });
      if(established.every(Boolean))continue;
      const label=sequence?'':JSON.stringify(established);
      if(!branches.has(label))branches.set(label,[]);
      branches.get(label).push({change,masks,facts:established});
    }
    const actions=remaining.toSpliced(i,1);
    return [...branches.values()].every(rows=>brute(rows,actions,limit-1,sequence));
  });
}
test('all 4096 pairs of two-property effects on three consumables, contingent and fixed',()=>{
  let advantage=0,neutral=0;
  for(let k=0;k<4096;k++){
    const effects=[0,1].map(i=>({
      change:i?'invert':'accumulate',facts:[false,false],
      masks:[0,1,2].map(j=>(k>>(6*i+j*2))&3)
    }));
    const active=[0,1,2];
    const board={effects,active,target:3,laws:[0,1],left:2,state:0};
    const solve=(openLoop)=>{
      const {cost,g}=room();
      const p=coordinate(board,g,cost,{openLoop});
      assert.equal(!!p.tree,brute(effects,active,2,openLoop),'case '+k);
      if(p.tree)assert.equal(p.depth,brute(effects,active,1,openLoop)?1:2);
      return !!p.tree;
    };
    const branch=solve(false),fixed=solve(true);
    if(branch&&!fixed)advantage++;
    if(branch&&fixed)neutral++;
    assert(!fixed||branch);
  }
  assert(advantage>0);
  assert(neutral>advantage);
  console.log('contingent-only',advantage,'either',neutral);
});
