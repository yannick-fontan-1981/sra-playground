import assert from 'node:assert/strict';
import test from 'node:test';
import {exchange,allocations,commanded,arrange} from '../../src/gsa/exchange-waves.mjs';
import {allotment,outcomes,scopedQuestions} from '../../src/gsa/exchange-observations.mjs';
import {exposedDemands,RankedExchange} from '../../src/gsa/ranked-exchange.mjs';
import {act} from '../../src/gsa/law-program.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';

function network(slots,arcs){
  const n=slots.length;
  const carriers=slots.map((_,i)=>({first:i,size:1,lo:5,hi:20,y:i*10+4}));
  const chart={carriers,s:5,n,links:arcs.map(([from,to])=>({from,to,x:5})),
    goals:[{k:n-1,want:1}],choices:new Map()};
  const s={x:slots.map((_,i)=>i===0?15:5),slots};
  return {s,initial:s,chart,point:p=>p,history:[]};
}
const move={i:0,q:5};
test('a vacancy and a travelling load advance by at most one stage per wave',()=>{
  const m=network([1,2,0,3,0],[[0,1],[1,2],[3,4]]);
  const z=exchange(m.chart,m.s,move);
  assert.deepEqual(z.waves.map(w=>w.map(t=>t.id)),[[1,2],[0]]);
  assert.deepEqual(z.state.slots,[0,1,2,0,3]);
  assert.deepEqual(m.s.slots,[1,2,0,3,0]);
  assert.deepEqual(exchange(m.chart,m.s,null).waves,[]);
  const q=network([1,0,0,0],[[0,1],[1,2],[2,3]]);
  assert.deepEqual(exchange(q.chart,q.s,move).waves.map(b=>b.length),[1,1,1]);
  assert.equal(arrange(q.chart,q.s,1).steps.length,1);
  q.chart.links.push({from:3,to:0,x:5});
  assert.equal(exchange(q.chart,q.s,move),undefined);
  assert.deepEqual(outcomes(q,act(6,0,4)),[]);
});
test('selection follows the visible end, including the background corner of the cell',()=>{
  const m=network([1,0],[[0,1]]);
  assert.equal(commanded(m.chart,m.s,m.point,2,6).q,5);
  assert.equal(commanded(m.chart,m.s,m.point,25,4).q,20);
  assert.equal(commanded(m.chart,m.s,m.point,10,4),undefined);
  assert.equal(commanded(m.chart,m.s,m.point,15,4),undefined);
  assert.equal(commanded(m.chart,m.s,m.point,20,4),undefined);
});
test('distinct instances must be reserved even when the same symbol occurs twice',()=>{
  const targets=[{k:4,want:1},{k:5,want:1},{k:6,want:-1}];
  const a=allotment(targets,[1,1,2,2,0,0,3]);
  assert.deepEqual(a[2],{k:6,want:2,possible:[2]});
  assert.deepEqual(allotment(targets,[1,1,2,4,0,0,3])[2].possible,[2,4]);
  assert.deepEqual(allotment(targets,[1,2,2,2,0,0,3])[2].possible,[]);
  assert.equal(targets[2].want,-1);
});
test('an intermediate empty rank can contradict a tentative role even if refilled',()=>{
  const m={goals:[{k:1,want:2},{k:2,want:-1}]};
  const seen={shown:new Map([[1,0],[2,3]]),last:{marks:[1,2,-1],forms:['a','b','c']}};
  assert.deepEqual(exposedDemands(m,seen).goals,[{k:2,want:3}]);
  assert.equal(m.goals[1].want,-1);
});
test('an unobserved contest admits maximal matches of different sizes',()=>{
  const links=[{a:1,b:3},{a:1,b:4},{a:2,b:3}];
  assert.deepEqual(allocations(links).map(t=>t.length),[1,2]);
  assert.equal(allocations(links,1),undefined);
});
test('a conflict cannot be resolved from ordering alone and a peer observation also predicts the same contest from its original position',()=>{
  const m=network([1,2,0],[[0,2],[1,2]]),cmd=act(6,0,4);
  const options=outcomes(m,cmd);
  assert.equal(options.length,2);
  assert.equal(exchange(m.chart,m.s,move),undefined);
  const check=scopedQuestions(m,options).find(t=>t.relation==='exclusive-transfers');
  assert(check.compare([options[1].trace,false],check.expect));
  assert(!check.compare([options[1].trace,true],check.expect));
  const lab=new RankedExchange(new Knowledge());
  m.candidates=options;
  const choice=options[1];
  lab.revise(m,{},cmd,{},false,false,{trace:choice.trace,last:{state:choice.state,marks:[0,0,-1]},shown:new Map()},[]);
  assert.deepEqual(exchange(m.chart,m.initial,move).state,choice.state);
});
