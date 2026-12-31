import test from 'node:test';
import assert from 'node:assert/strict';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {accessRequirements,partitions,obligations} from '../../../src/gsa/knowledge/atlas/supply-access.mjs';
import {pricedCover} from '../../../src/gsa/knowledge/atlas/motion-supply.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
const book=compileAtlas();
const budget=()=>({tests:1024});
function strip(){
  const xs=Array.from({length:12},(_,i)=>i);
  const g={count:12,w:12,h:1,step:[xs,xs.map(()=>-1),xs.map(()=>-1),xs.map(x=>x-1),xs.map(x=>x===11?-1:x+1)],
    sites:[9,10],wall:xs.map(()=>0),water:xs.map(()=>0),conditions:[]};
  const c={plates:[3,4],op:'all'};
  c.linked=[{i:7,reversed:false,condition:c}];
  g.conditions.push(c);
  return {g,state:{agents:[1,2],turn:0,crates:[5,6],bridges:[],threats:[],mirrors:[]}};
}
test('A necessary cut counts destination capacity, including actors already across',()=>{
  const m=strip(),s=m.state;
  const [t]=accessRequirements(m,budget());
  assert.deepEqual(t.plates,[3,4]);
  assert.equal(t.count,2);
  assert.equal(t.boundary.dependence({...s,agents:[8,7]}),1);
  assert.equal(t.boundary.dependence({...s,agents:[8,9]}),0);
  m.g.sites=[5,11];
  assert.equal(accessRequirements(m,budget())[0].count,1);
  m.g.sites=[5,6];
  assert.deepEqual(accessRequirements(m,budget()),[]);
  assert.equal(partitions(m.g,s,new Set(),{tests:1}),undefined);
});
test('A single input, inverse requirement, unavailable route or missing proof cannot require all contacts',()=>{
  const m=strip(),c=m.g.conditions[0];
  c.op='some';
  assert.deepEqual(accessRequirements(m,budget()),[]);
  c.op='all';
  c.linked[0].reversed=true;
  assert.deepEqual(accessRequirements(m,budget()),[]);
  c.linked[0].reversed=false;
  m.g.wall[8]=1;
  assert.deepEqual(accessRequirements(m,budget()),[]);
  m.g.wall[8]=0;
  for(const tests of [0,2,6,14,24])assert.deepEqual(accessRequirements(m,{tests}),[]);
  assert.deepEqual(m.state.crates,[5,6]);
});
test('An obligation is released after everyone can pass, or reinstated on return',()=>{
  const m=strip(),s=m.state;
  const ts=accessRequirements(m,budget());
  const trace={evidence:{sites:[3,4]},fields:[new Map(),new Map()]};
  const a=obligations(m,ts,trace),fixed=obligations(m,ts,trace,{permanent:true});
  assert.deepEqual(a.pending(s),[3,4]);
  assert.deepEqual(a.pending({...s,crates:[3,5],agents:[4,9]}),[4]);
  assert.deepEqual(a.pending({...s,crates:[3,4]}),[]);
  assert.deepEqual(a.pending({...s,agents:[8,9]}),[]);
  assert.deepEqual(fixed.pending({...s,agents:[8,9]}),[3,4]);
  assert.deepEqual(a.pending({...s,agents:[5,9]}),[3,4]);
  assert.ok(Number.isFinite(a.approach(s)));
});

const matrix=rows=>({fields:rows.map(r=>({options:r.flatMap((x,i)=>x==null?[]:[[10+i,x]])})),
  chosen:rows.map((_,i)=>10+i)});
function optimum(rows,used=[],i=0){
  if(i===rows.length)return 0;
  let low=Infinity;
  for(const [k,x]of rows[i].entries())if(x!=null&&!used.includes(k))
    low=Math.min(low,x+optimum(rows,used.concat(k),i+1));
  return low;
}
test('Find a cost operation by its signature and recover an injective minimum, compared to enumeration',()=>{
  for(let i=0;i<64;i++){
    const rows=[[9,i%4,3,1],[i%5,8,i%2?null:3,1],[1,(i>>2)%3,5,i%3?null:0]];
    const cover=matrix(rows);
    const q=account(book);
    const result=pricedCover(cover,q);
    assert.equal(result.price,optimum(rows));
    assert.equal(new Set(result.chosen).size,3);
    assert.deepEqual(pricedCover(cover,directAccount({limit:32})),result);
    assert.equal(q.cost.branches,1);
    assert.deepEqual(q.records.at(-1).used,['reasoning.constraints.matchingCosts']);
  }
});
test('Discovery cannot bypass removal, mismatched types or the integral domain',()=>{
  const q=account(book,{withdraw:['reasoning.constraints.matchingCosts']});
  const c=matrix([[2,1],[1,2]]);
  assert.equal(q.lookup('minimumCost:r',['costs:vector']),undefined);
  assert.equal(pricedCover(c,q).chosen,undefined);
  assert.equal(pricedCover(c,{}).status,'unretrieved');
  assert.equal(pricedCover(matrix([[2,1.5]]),q),undefined);
  assert.equal(pricedCover(matrix([Array(11).fill(1)]),q),undefined);
  assert.deepEqual(c.chosen,[10,11]);
  assert.throws(()=>createLearner({finishSupply:true}),/Missing intermediate/);
  assert.throws(()=>createLearner({reviseSupply:true}),/Missing projected/);
  assert.throws(()=>createLearner({plainSupply:true}),/Missing preimage/);
});

test('Relax only an unresolved obstacle while asking which other conditions must be investigated',()=>{
  const m=strip(),b=budget(),sensory=m.g.water;
  const direct=accessRequirements(m,b,{spanInquiry:true})[0];
  assert.equal(direct.abstract,undefined);
  m.g.water[8]=1;
  assert.deepEqual(accessRequirements(m,b),[]);
  const [provisional]=accessRequirements(m,b,{spanInquiry:true});
  assert.equal(provisional.abstract,true);
  assert.deepEqual(provisional.sites,[7]);
  assert.equal(provisional.count,2);
  assert.equal(m.g.water,sensory);
  assert.equal(m.g.water[8],1);
  assert.equal(partitions(m.g,m.state,new Set(),b).dependence(m.state),2);
  m.g.wall[6]=1;
  assert.deepEqual(accessRequirements(m,b,{spanInquiry:true}),[]);
});
