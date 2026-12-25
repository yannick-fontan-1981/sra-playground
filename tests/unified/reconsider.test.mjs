import test from 'node:test';
import assert from 'node:assert/strict';
import {alternatives,reconsider} from '../../src/gsa/factors/search.mjs';
import {arrange} from '../../src/gsa/factors/allocation.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readings} from '../../src/gsa/factors/variables.mjs';
import {Accord} from '../../src/gsa/factors/accord.mjs';

function scene(turn,hide=false){
 const rows=Array.from({length:15},()=>Array(19).fill(0));
 for(const x of (hide?[2]:[2,12])){
  const mask=x===2&&!turn?['111','100','100']:['111','001','001'];
  for(const [i,r]of mask.entries())for(let j=0;j<3;j++)if(+r[j])rows[5+i][x+j]=3;
 }
 return scan(rows)
}
const s=scene(false),n=scene(true),f=readings(s);
function acquire({intent=true,visible=true,enabled=true,recalled=false}={}){
  const model=new Accord({noAmount:true,noDrift:true,noAperture:true,attainment:enabled});
  const [display,target]=f;
  const aim={display,target,alike:false,...recalled&&{recalled:{refs:['initial']}}};
  const id=[display.p,target.p].join('/');
  const plan=intent?{calculation:{id,want:target.identity}}:{};
  model.offers={list:[aim],groups:[]};
  const proof=model.observe({}, {s,c:{d:5},plan},visible?n:scene(true,true),{},false,'seen');
  const pair=model.held.get(id);
  return {model,proof,pair,id};
}

test('an established goal can be met without identifying the cause of the change',()=>{
  const {model,proof,pair}=acquire();
  assert(pair.alike);
  assert.equal(proof.attained.match,pair.display.identity);
  assert.equal(model.satisfaction(pair),proof.attained);
  assert(!model.satisfaction({...pair,display:f[0]}));
  assert.equal(model.laws.memory.size,0);
  model.offers={list:[pair],groups:[]};
  const outcome=model.observe({}, {s:n,c:{p:pair.target.p,d:6},plan:{}},null,null,true,'finish');
  assert(!outcome?.granted);
  assert.equal(model.certified.size,0);
  model.restore();
  assert(!model.satisfaction(pair));
});

test('no admission without an intention or a grounded visible or remembered target',()=>{
  for(const options of [{intent:false},{enabled:false},{visible:false}]){
    const {proof,model}=acquire(options);
    assert(!proof?.attained);
    assert.equal(model.reached.size,0);
  }
  const {proof,model,pair}=acquire({visible:false,recalled:true});
  assert(proof.attained.conditional);
  assert.deepEqual(proof.attained.references,['initial']);
  assert(model.satisfaction(pair));
  model.boundary();
  assert(!model.satisfaction(pair));
});

const goal={holds:x=>x===2,worth:()=>1,charge:(cost,risk)=>cost+risk};
const ops=[
  {command:'pay',project:x=>({state:2,risk:3})},
  {command:'walk',project:x=>({state:x+1})}
];
const search=()=>alternatives(0,ops,[goal],{remaining:2,limit:1,identify:x=>x});
test('re-simulate a displaced incumbent even when the new search is cut',()=>{
  const result=search();
  assert(result.cut);
  assert.equal(result.paths[0].path.length,1);
  const check=reconsider(result,0,ops,goal,['walk','walk'],{remaining:2});
  assert(check.selected);
  assert(check.value>check.previous);
  assert.deepEqual(result.paths[0].path.map(t=>t.edge.state),[1,2]);
  assert.equal(check.attempted,2);
  assert(!reconsider(result,0,ops,goal,['walk','walk'],{remaining:2}).selected);
});

test('the old suffix cannot bypass a prohibition, a new cost, a contradiction or a tie',()=>{
  for(const [operators,options] of [
    [ops,{remaining:1}],[ops,{remaining:2,avoid:()=>true}],[[],{remaining:2}],
    [[...ops,ops[1]],{remaining:2}],[[{command:'walk',project:x=>({state:x+1,cost:2})}],{remaining:2}],
    [[{command:'walk',project:x=>x===1?undefined:{state:x+1}}],{remaining:3}],
    [[{command:'walk',project:x=>({state:x+1,risk:1})}],{remaining:3}]
  ]){
    const a=search(),old=a.paths[0];
    assert(!reconsider(a,0,operators,goal,['walk','walk'],options).selected);
    assert.equal(a.paths[0],old);
  }
});

test('a command suffix is interpreted again under the currently inferred phases',()=>{
  const command={d:2},operators=[{command,p:[1,0,2],when:0},{command,p:[0,2,1],when:1}];
  const suffix=[{command},{command}];
  const res=arrange([[0]],operators,[[2]],2,undefined,1,2,suffix);
  assert(res.check.selected);
  assert.deepEqual(res.path.map(t=>t.edge.state),[[[1]],[[2]]]);
  assert(!arrange([[0]],operators,[[2]],2,undefined,1,1,suffix));
  assert(!arrange([[0]],operators,[[2]],2,()=>true,1,2,suffix));
});

test('the three revisions keep the learned functions unchanged and can be disabled separately',async()=>{
  const p='factoredrevision';
  assert(configuration(p).attainment);
  assert(!configuration(p+'withoutattainment').attainment);
  assert(!configuration(p+'withoutdeferral').flexible);
  assert(!configuration(p+'withoutresimulation').resimulate);
  assert(!configuration(p).strictBoundary);
  assert(configuration(p+'withoutlateness').strictBoundary);
  assert.equal(studentPolicy('factoredneutralallatrevision'),p);
  for(const code of ['LS19','SB26','RE86']){
    assert.deepEqual(await trainingPacket(p,code),await trainingPacket('factoredcontext',code));
    assert.deepEqual(await trainingPacket('factoredneutralallatrevision',code),
      await trainingPacket('factoredneutralallatcontext',code));
  }
});

import {checkContinuation,validateFact} from '../../scripts/unified/continuation-results.mjs';
test('no display claim can cite a future, absent or unrelated witness',()=>{
  const {proof,id}=acquire({visible:false,recalled:true}),fact=proof.attained;
  const claim={match:fact.match,id,conditional:true,ref:'seen',references:['initial']};
  const before={frame:s.rows},after={frame:scene(true,true).rows};
  const event={after:'seen',modelReceipt:{accord:{attained:claim}}};
  const intent={id,display:f[0].p,target:f[1].p,want:fact.match,recalled:{refs:['initial'],places:[[12,5,3]]}};
  const frames=new Map([['initial',s.rows]]);
  validateFact(claim,intent,event,before,after,frames);
  assert.throws(()=>validateFact(claim,intent,event,before,before,frames));
  assert.throws(()=>validateFact({...claim,law:'false'},intent,event,before,after,frames));
  assert.throws(()=>validateFact(claim,intent,event,before,after,new Map()));
  assert.throws(()=>validateFact(claim,intent,event,before,after,new Map([['initial',after.frame]])));
  assert.throws(()=>validateFact({...claim,ref:'later'},intent,event,before,after,frames));
});
test('a renewed plan cites the confirmed first step and contains the exact proposed suffix',()=>{
  const old={calculation:{id:1,want:'x'},steps:[2,1,3]};
  const r={id:1,want:'x',check:{ref:'seen',attempted:2,value:1,previous:.5,selected:true},
    reused:true,kind:'arrival'};
  checkContinuation(r,{steps:[1,3]},old,'seen');
  assert.throws(()=>checkContinuation(r,{steps:[3,1]},old,'seen'));
  assert.throws(()=>checkContinuation(r,{steps:[1,3]},old,'other'));
  assert.throws(()=>checkContinuation({...r,check:{...r.check,previous:1}},{steps:[1,3]},old,'seen'));
});
