import test from 'node:test';
import assert from 'node:assert/strict';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {step,accomplished,stamp} from '../../../src/gsa/knowledge/atlas/pledges.mjs';
import {reconstruct} from '../../../src/gsa/knowledge/atlas/conditional-projects.mjs';
import {actualClaims,displacement} from '../../../src/gsa/knowledge/atlas/conditional-claims.mjs';
import {bindVisits,updateVisits} from '../../../src/gsa/knowledge/atlas/function-duration.mjs';

const atlas=compileAtlas(),menu=[1,2,3,4,6];
const base=()=>account(atlas);
const direct=()=>directAccount({limit:32});
const develop=(m,{q=base(),budget=initialEffort(),limit=64,options={},moves=menu}={})=>
  reconstruct(m,q,budget,options,moves,limit);

function passage({length=6,pad=3,swap=false,load=false,reverse=false,vertical=false,common=false}={}){
  const w=vertical?2:length,h=vertical?length:2;
  const cells=Array.from({length:w*h},(_,i)=>({p:[i%w,Math.floor(i/w)]}));
  const offsets=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
  const step=offsets.map(([a,b])=>cells.map(({p:[x,y]})=>
    x+a<0||x+a>=w||y+b<0||y+b>=h?-1:x+a+(y+b)*w));
  const place=(j,k=0)=>{
    const x=reverse?length-1-j:j;
    return vertical?k+w*x:x+w*k;
  };
  const pair=(a,b)=>swap?[b,a]:[a,b];
  const [i,j]=pair(0,1);
  const owners=Array(2*length).fill(j);
  for(let a=0;a<length;a++)owners[place(a)]=a===2?j:i;
  const destination=place(length-1-Number(load)),plate=common?place(2):place(pad,1);
  const ties=[{site:plate,receivers:[place(3)]}];
  const g={w,h,cells,step,owners,ties,
    destinations:pair(destination,place(2)),
    cargo:pair({sites:load?[place(length-1)]:[]},{sites:common?[]:[plate]})};
  const state={turn:i,agents:pair(place(0),place(0,1)),
    boxes:pair(load?[place(1)]:[],common?[]:[place(pad-1,1)])};
  const rules={supports:pair([{role:'agent',layer:j}],[{role:'agent',layer:i}])};
  return {g,state,rules,tried:new Map()};
}
function validate(m,plan){
  let s=m.state;
  assert(plan);
  for(const {d,state}of plan.program){
    s=step(m.g,s,d,m.rules);
    assert.deepEqual(s,state);
  }
  for(const i of s.agents.keys())assert(accomplished(m.g,s,{i,kind:'finish'},m.rules));
}
test('Project a support and a simultaneous contact under position and role changes',()=>{
  let checked=0;
  for(const length of [5,6,8,10])for(const pad of [3,length-1])for(const load of [false,true])
    for(const vertical of [false,true])for(const reverse of [false,true])for(const swap of [false,true]){
      const m=passage({length,pad,load,vertical,reverse,swap});
      const result=develop(m);
      assert.equal(result.record.status,'verified');
      assert.deepEqual(result,develop(m,{q:direct()}));
      validate(m,result.plan);
      assert(result.record.deficits.length>=2);
      assert(result.plan.construction.claims.some(t=>t.load)===load);
      assert(!develop(m,{options:{detach:['substitute']}}).plan);
      checked++;
    }
  assert.equal(checked,128);
});
test('No substitute is needed when the same occupied place supplies both functions',()=>{
  const m=passage({common:true});
  const result=develop(m,{options:{detach:['substitute']}});
  validate(m,result.plan);
  assert(result.plan.construction.allocations.every(t=>t.requirements[0].holder==='agent'));
  assert.equal(result.record.facts.length,1);
});
test('No plan is authorized by a conditional route alone or by insufficient resources',()=>{
  const m=passage();
  const old=structuredClone(m);
  for(const field of ['walks','tests','search','edges']){
    const budget={...initialEffort(),[field]:0};
    assert(!develop(m,{budget}).plan);
    assert(Object.values(budget).every(n=>n>=0));
  }
  assert(!develop(m,{limit:2}).plan);
  assert(!develop(m,{moves:[1,2,3,4]}).plan);
  assert(!develop(m,{moves:[2,3,4,6]}).plan);
  assert(!develop(m,{options:{detach:['realization']}}).plan);
  assert.deepEqual(m,old);
  const r=develop(m),op=r.plan.program[0].d;
  m.tried.set(stamp(m.state),new Set([op]));
  const changed=develop(m);
  assert.notEqual(changed.plan?.program[0].d,op);
});
test('An unidentified box, several simultaneous changes or a credit cannot confirm a passage',()=>{
  const m=passage({load:true}),r=develop(m);
  validate(m,r.plan);
  const plan={...r.plan,generation:1};
  plan.visits=bindVisits(m,{report:plan.construction},plan,1,0,initialEffort());
  assert(plan.visits.some(t=>t.load));
  assert.equal(displacement({boxes:[[0,1]]},{boxes:[[2,3]]},0),undefined);
  for(const [turn,p]of plan.program.entries()){
    const prior=m.state;m.state=p.state;
    const u=updateVisits(m,plan,turn,{actual:p.state,continued:true,latent:[[0,0]]},prior);
    for(const v of u.filter(t=>t.load))assert(!['released','used'].includes(v.status));
  }
  assert(!updateVisits(m,plan,plan.program.length,{status:'credit'},m.state)
    .some(v=>v.status==='released'));
});
test('A shared trigger under two possible holders does not name either as causally necessary',()=>{
  const m=passage({common:true});
  const p=m.g.ties[0].site;
  m.state.agents[1]=p;
  m.state.boxes[1]=[p];
  const state={...m.state,agents:[m.g.ties[0].receivers[0],p]};
  const claims=actualClaims(m,[{state}],initialEffort());
  assert.equal(claims.claims.length,0);
  assert.equal(claims.ambiguous[0].options.length,2);
});
test('The learner does not accept a supplier, program, search order or external request',()=>{
  const opt={functional:true,projectFunctions:true,silhouettes:true};
  for(const key of ['supplier','order','query','program','requirements'])
    assert.throws(()=>createLearner({...opt,[key]:true}));
  assert.throws(()=>createLearner({...opt,recoverFunctions:true}));
  assert.throws(()=>createLearner({...opt,givenRequirements:true}));
  assert.throws(()=>createLearner({...opt,functional:false}));
});
