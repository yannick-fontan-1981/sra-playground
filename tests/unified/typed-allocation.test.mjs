import test from 'node:test';
import assert from 'node:assert/strict';
import {opening,transfer,allocation,contexts,exposePossession} from '../../src/gsa/inventory-transactions.mjs';

function line(){
  const cells=['start','dock','barrier','end'];
  const nodes=new Set(cells),grid=new Map(cells.map((k,i)=>[k,[k,null,null,cells[i-1],cells[i+1]]]));
  return {grid,nodes,origin:cells[0],doors:[{k:'barrier',mask:'tri',ink:10}],
    targets:['end'],stations:[],meter:{shown:6},slots:[{}],hand:[],initial:['dock'],
    tools:[{mask:'tri',ink:8,reusable:false}],required:new Set()};
}
test('a walked-on tool must be explicitly acquired even if a lock matches its outline',()=>{
  const g=line(),s=opening(g),p=transfer(g,s,4,0);
  assert.deepEqual(p.s.hand,[]);
  assert.equal(transfer(g,p.s,4,0).kind,'locked');
  const steps=allocation(g,s,6,0).path;
  assert.deepEqual(steps.map(e=>e.d),[4,5,4,4]);
  assert.equal(steps[2].s.at,'barrier');
  assert.deepEqual(steps[2].s.hand,[]);
  assert.equal(allocation(g,s,6,0,{colors:true}).path,undefined);
});
test('a full slot refuses exchange, and deposit is last in first out',()=>{
  const g=line();
  g.hand=[1];g.initial.push(null);
  g.tools.push({mask:'circle'});
  let s=transfer(g,opening(g),4,0).s;
  assert.equal(transfer(g,s,5,0).kind,'full');
  g.slots.push({});
  s=transfer(g,s,5,0).s;
  assert.deepEqual(s.hand,[1,0]);
  assert.notEqual(contexts(s),contexts({...s,hand:[0,1]}));
  const e=transfer(g,s,5,0);
  assert.equal(e.id,0);assert.equal(e.s.where[0],s.at);
});
test('reusable service survives, depleted supply and open barriers survive a deposit',()=>{
  const g=line();
  g.initial=[null];g.hand=[0];g.tools[0].reusable=true;g.stations=['dock'];g.meter.shown=1;
  let s=transfer(g,opening(g),4,6).s;
  assert.equal(s.energy,6);
  s=transfer(g,s,4,6).s;
  assert.deepEqual(s.hand,[0]);assert.equal(s.open,1);
  s=transfer(g,s,5,6).s;
  s=transfer(g,s,3,6).s;
  assert.equal(s.energy,3);
  assert.equal(transfer(g,s,4,6).kind,'walk');
  assert.deepEqual(transfer(g,s,7,6).s,opening(g));
});
test('exhaustion and receiver refusal are different events even at a zero balance',()=>{
  const g=line(),s={...opening(g),at:'barrier',energy:1};
  assert.equal(transfer(g,s,4,0).won,true);
  g.required.add('end');
  const blocked=transfer(g,s,4,0);
  assert.equal(blocked.exhausted,false);assert.equal(blocked.s.energy,0);
  assert.equal(transfer(g,s,3,0).exhausted,true);
});
test('a hidden slot can be identified before a reset if the complete experiment fits',()=>{
  const g=line();
  g.hand=[0];g.initial=[null];g.tools[0].alternatives=['tri','star'];
  const m={g,state:opening(g)},plan=allocation(g,m.state,6,0);
  assert.equal(exposePossession(m,plan,5),undefined);
  const p=exposePossession(m,plan,6);
  assert.deepEqual(p.path.map(e=>e.d),[5,4,7]);
  assert.deepEqual(p.path.at(-1).s,opening(g));
  assert.equal(exposePossession({...m,probed:true},plan,6),undefined);
});
