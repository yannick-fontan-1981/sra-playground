import assert from 'node:assert/strict';
import {test} from 'node:test';
import { alternatives,modes,reviewReach,priceRealized } from '../../../src/gsa/knowledge/atlas/route-alternatives.mjs';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { account } from '../../../src/gsa/knowledge/atlas/consult.mjs';
import { directAccount } from '../../../src/gsa/knowledge/atlas/direct.mjs';
import { createLearner } from '../../../src/gsa/knowledge/atlas/learner.mjs';

// Examiner control. Minimize the first feasible alternative, then
// exclude one of its members and start another search.
function successive(keys,first,test,limit=8) {
  const tried=[],solutions=[first],distinct=[...new Set(keys)];
  if(!first.length||first.some(x=>!distinct.includes(x))||distinct.length>8)
    return {status:'outside',tried,solutions};
  const pending=first.map(x=>distinct.filter(y=>x!==y)),seen=new Set(),memo=new Map();
  const look=set=>{
    const key=JSON.stringify(set);
    if(memo.has(key))return memo.get(key);
    if(tried.length>=limit)return {status:'limited'};
    const result=test(set);
    tried.push({set,result});
    const measured=result==null?{status:'unmeasured'}:{result};
    memo.set(key,measured);
    return measured;
  };
  while(pending.length){
    const region=pending.shift();
    let set=region;
    if(!set.length)continue;
    const id=JSON.stringify(set);
    if(seen.has(id))continue;
    seen.add(id);
    const measured=look(set);
    if(measured.status)return {status:measured.status,tried,solutions};
    if(!measured.result)continue;
    // Monotone relaxation, with the empty set already refuted.
    for(const k of set){
      const sub=set.filter(x=>x!==k);
      if(!sub.length)continue;
      const smaller=look(sub);
      if(smaller.status)return {status:smaller.status,tried,solutions};
      if(smaller.result)set=sub;
    }
    if(!solutions.some(t=>t.length===set.length&&t.every(x=>set.includes(x))))solutions.push(set);
    for(const k of set)pending.push(region.filter(x=>x!==k));
  }
  return {status:'complete',tried,solutions};
}

function audit(alternatives,limit){
  let cases=0,witness=0,queries=0;
  const bit=(i)=>1<<i;
  const keys=[0,1,2,3],mask=s=>s.reduce((m,k)=>m|bit(k),0),members=i=>keys.filter(k=>i&bit(k));
  const out=[];let missing=0,invalid=0,all=0;
  for(let bits=1;bits<65536;bits++){
    const allowed=k=>(bits&bit(k))!==0;
    if(allowed(0)||!allowed(15)||keys.some(k=>
      Array.from({length:16},(_,i)=>i).some(i=>allowed(i)&&!allowed(i|bit(k)))))continue;
    const minima=Array.from({length:16},(_,i)=>i).filter(i=>allowed(i)&&
      members(i).every(k=>!allowed(i^bit(k))));
    cases++;
    for(const a of minima){
      const t=alternatives(keys,members(a),s=>allowed(mask(s)),limit);
      if(t.status!=='complete'||t.solutions.map(mask).sort((a,b)=>a-b).join()!==minima.join())out.push([bits,a]);
      queries+=t.tried.length;
      missing+=minima.filter(k=>!t.solutions.map(mask).includes(k)).length;
      all+=minima.length;
      invalid+=t.solutions.map(mask).filter(k=>!minima.includes(k)).length;
      witness++;
    }
  }
  return {cases,witness,queries,all,missing,invalid,incomplete:out.length};
}

test('All incomparable minimal extensions of every nonconstant monotone four-place relation',()=>{
  const reference={cases:166,witness:453,all:1397,invalid:0};
  assert.deepEqual(audit(successive,16),{...reference,queries:3749,missing:0,incomplete:0});
  assert.deepEqual(audit(successive,8),{...reference,queries:3228,missing:190,incomplete:242});
  assert.deepEqual(audit(alternatives,8),{...reference,queries:2420,missing:0,incomplete:0});
});
test('An exercise can be unavailable or unaffordable, neither is an observed negative',()=>{
  for(const [response,bound,status]of [[undefined,8,'unmeasured'],[true,0,'limited']]){
    const v=alternatives(['signal','sample','time'],['signal'],()=>response,bound);
    assert.equal(v.status,status);
    assert.deepEqual(v.solutions,[['signal']]);
  }
  const v=alternatives(['signal','sample','time'],['signal'],set=>set.includes('time')&&set.includes('sample'));
  assert.equal(v.status,'complete');
  assert.deepEqual(v.solutions,[['signal'],['sample','time']]);
});

function crossing(reverse=3){
  // The upper route contains two access points. The lower one
  // requires an extra surface. One site can be moved out of the way.
  const w=5,h=3,count=w*h,keys=Array.from({length:count},(_,i)=>i);
  const cells=keys.map(i=>({p:[i%w,Math.floor(i/w)]}));
  const gates=[{i:1,open:false,reversed:false},{i:reverse,open:true,reversed:true}];
  const step=[null,...[[0,-1],[0,1],[-1,0],[1,0]].map(([u,v])=>keys.map(i=>{
    const x=i%w+u,y=Math.floor(i/w)+v;
    return x<0||x>=w||y<0||y>=h?-1:y*w+x;
  }))];
  const g={w,h,count,cells,step,gates,conditions:[{linked:gates}],barrier:keys.map(i=>gates.find(t=>t.i===i)),
    wall:keys.map(i=>[6,7,8].includes(i)),water:keys.map(i=>i===12),sites:[4],base:{bridges:[]}};
  const state={agents:[0],crates:[10],bridges:[]};
  return {g,state};
}
const atlas=compileAtlas();
const gap={kind:'conditional',start:0,finish:4};
const ask=(m,q=account(atlas),tests=100)=>reviewReach(m,gap,q,{tests},{},32);
test('A second sufficient means can survive when a route exists only under contradictory conditions',()=>{
  const m=crossing();
  const t=ask(m);
  assert.deepEqual(t,ask(m,directAccount({limit:32})));
  assert.equal(t.status,'alternative');
  assert.deepEqual(t.trials.solutions,[[2],[3]]);
  assert.deepEqual(t.poses.map(p=>p.supported),[false,false]);
  assert.equal(t.substitute,'support');
  assert.equal(ask(crossing(8)).status,'retain');
  assert.equal(ask(crossing(),account(atlas),20).status,'unmeasured');
  m.g.wall[12]=true;
  assert.equal(ask(m).status,'single');
  assert.equal(modes(Array(4).fill(m.g.conditions[0])),undefined);
  assert.equal(modes([{linked:[m.g.gates[0]]}]),undefined);
});
test('A missing matching operation cannot be bypassed by its local distance kernel',()=>{
  const m=crossing();
  const price=(q,settings={})=>priceRealized(m,{role:'agents'},q,{tests:100},settings,32);
  assert.equal(price(account(atlas)),undefined);
  m.state.bridges=[12];
  const v=price(account(atlas));
  assert.equal(v.proof.price,8);
  assert.equal(v.order()(m.state),12);
  assert.equal(price(directAccount({limit:32})).proof.price,8);
  assert.equal(price(account(atlas,{withdraw:['reasoning.constraints.matchingCosts']})),undefined);
  assert.equal(price(account(atlas),{freeAccess:true}).proof.price,4);
  assert.equal(price(account(atlas),{staleSupport:true}),undefined);
  assert.deepEqual(m.g.base.bridges,[]);
  assert.equal(m.g.water[12],true);
  assert.equal(m.g.wall[1],false);
  assert.throws(()=>createLearner({priceRealized:false,staleSupport:true}));
});
