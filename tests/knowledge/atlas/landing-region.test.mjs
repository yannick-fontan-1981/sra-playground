import assert from 'node:assert/strict';
import {test} from 'node:test';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {compileAtlas,restrictAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {passage,additionalHolders,landingSet,inverseExits} from '../../../src/gsa/knowledge/atlas/landing-region.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
const book=compileAtlas();

// Two nonlocal effects. The intermediate arrivals are freely relabelled
// with every dihedral symmetry and a translation in the larger board.
function scene(f=(x,y)=>[x,y]){
  const w=13,h=13,count=w*h;
  const at=(x,y)=>{const [a,b]=f(x,y);return a+b*w};
  const axis=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
  const step=axis.map(([u,v])=>Array.from({length:count},(_,i)=>{
    const x=i%w+u,y=Math.floor(i/w)+v;
    return x<0||x>=w||y<0||y>=h?-1:x+y*w;
  }));
  const dirs=(a,b)=>axis.findIndex((_,d)=>step[d][a]===b);
  const sources=[at(3,1),at(7,1)],ends=[at(1,3),at(9,3)];
  const sites=[at(3,4),at(8,4)];
  const barrier=[],service=at(4,2);
  const dry=new Set([...sources,service,...ends]);
  for(let i=1;i<=9;i++)dry.add(at(i,4));
  const state={agents:sources,mirrors:[at(1,1),at(9,1)],crates:[service],bridges:[],threats:[]};
  const condition={op:'all',plates:[service,...sources]};
  for(const x of [1,9])barrier[at(x,2)]={i:at(x,2),condition};
  const reflectors=[1,9].map((x,i)=>({directions:[
    dirs(at(x,1),at(x+(i?-1:1),1)),dirs(at(x,1),at(x,2))
  ]}));
  const g={w,h,count,sites,barrier,step,wall:[],reflectors,
    water:Array.from({length:count},(_,i)=>Number(!dry.has(i)))};
  const goal={role:'agents',sites,missing:sites};
  const m={g,state};
  const call=(o={},q=account(book),b={tests:12288},options=[1,5,6])=>
    passage(m,goal,options,q,b,32,o);
  return {m,sources,ends,at,service,sites,call};
}
test('The inferred intermediate region respects rotations, reflections and translations',()=>{
  for(const x of [1,-1])for(const y of [1,-1])for(const swap of [true,false]){
    const t=scene((a,b)=>{
      const p=x===1?a+1:11-a,q=y===1?b+2:10-b;
      return swap?[q,p]:[p,q];
    });
    const r=t.call(),d=t.call({},directAccount({limit:32}));
    assert.deepEqual(d.proof,r.proof);
    assert.deepEqual(r.proof.starts,t.sources);
    assert.deepEqual(r.proof.entries,t.ends);
    assert.deepEqual(r.proof.holds,[t.service]);
    assert.equal(t.call({pointsOnly:true}),undefined);
    const rank=r.order(),s=t.m.state;
    assert(rank({...s,agents:t.ends})<rank(s));
    assert(rank(s)<rank({...s,crates:[]}));
    assert.deepEqual(t.call({noHolders:true}).proof.holds,[]);
  }
});
test('An offer is not a valid transition. A blocked interval, a split region or missing resources retract it',()=>{
  const {m,at,sites,call}=scene();
  assert.equal(call({},account(book),{tests:1}),undefined);
  assert.equal(call({},account(book),{tests:12288},[1,2,3,4]),undefined);
  for(const id of ['world.network.component','reasoning.constraints.hall']){
    assert.equal(call({},account(book,{withdraw:[id]})),undefined);
    assert.equal(call({},account(restrictAtlas([id]))),undefined);
  }
  const budget={tests:12288};
  assert.equal(landingSet(m.g,m.state,sites,account(book),budget,5),undefined);
  assert.equal(inverseExits(m.g,m.state,new Set(),{tests:1}),undefined);
  m.g.wall[at(1,2)]=1;
  assert.equal(call(),undefined);
  m.g.wall[at(1,2)]=0;
  m.g.water[at(5,4)]=1;
  assert.equal(call(),undefined);
  m.state.bridges.push(at(5,4));
  assert(call());
});
test('A surplus of interchangeable departures need not block a smaller population',()=>{
  const {m,call,at}=scene();
  m.g.water[at(4,1)]=0;
  const {proof}=call();
  assert.equal(proof.starts.length,3);
  assert.equal(proof.capacity,3);
  assert.equal(m.state.agents.length,2);
});
test('Only shared positive obligations create an additional carrier',()=>{
  const left={source:2,gates:[{condition:{op:'all',plates:[1,2,4]}}]};
  const right={source:3,gates:[{condition:{op:'all',plates:[1,2,3,5]}}]};
  assert.deepEqual(additionalHolders([left,right]),[1]);
  for(const item of [{reversed:true},{condition:{op:'any',plates:[1]}},{condition:{op:'all',pair:true,plates:[1]}}])
    assert.deepEqual(additionalHolders([left,{...right,gates:[{...right.gates[0],...item}]}]),[]);
});
test('Extra direct effort and a revised ordering are separate controls',()=>{
  assert.throws(()=>createLearner({extendArrival:true,afterExhaustion:true,longProjection:true}));
  assert.throws(()=>createLearner({pointsOnly:true}));
  assert.throws(()=>createLearner({repriceAccess:true,deferDefect:true,serveDefect:true}));
});
