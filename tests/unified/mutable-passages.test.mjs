import assert from 'node:assert/strict';
import test from 'node:test';
import {litMotifs} from '../../src/gsa/inscribed-network.mjs';
import {start,cross,open,pathToAccess} from '../../src/gsa/network-reach.mjs';

const net={name:'first',peer:[1,0],sides:[3,4],motifs:['a','a'],active:true};
function row(){
  const g={w:9,start:11,goal:10,facing:1,ends:[12,15],switches:[],initial:net,
    walk:new Set([10,11,16])};
  return {g,rewrites:new Map(),denied:new Set(),state:start(g)};
}
test('an immediate return through an acquired pair may be essential',()=>{
  const m=row(),route=pathToAccess(m,3);
  assert.deepEqual(route.chain.map(t=>[t.d,t.earned,t.won]),[[4,2,false],[3,0,false],[3,0,true]]);
  assert.equal(pathToAccess(m,2),undefined);
  assert.equal(pathToAccess({...m,options:{revisit:false}},3),undefined);
  const e=cross(m,m.state,3);
  assert.equal(e.why,'closed receiver');
  assert.equal(e.s,m.state);
  assert.equal(cross(m,m.state,4).won,false);
});
test('a valid pairing can still have a blocked outlet or no executable route',()=>{
  const m=row();
  m.g.walk.delete(16);
  assert.equal(cross(m,m.state,4).why,'obstructed outlet');
  assert.equal(cross(m,{...m.state,at:16},3).s.at,11);
  assert.equal(pathToAccess(m,20),undefined);
  m.state.net={...net,peer:[-1,-1]};
  assert.equal(cross(m,m.state,4).why,'unpaired');
});
test('switch landing is evaluated in the old version first and binds no imaginary partner',()=>{
  const m=row();
  m.g.switches.push(16);
  m.g.ends.push(17,18);
  m.state.net={...net,motifs:['a','a','b','b'],peer:[1,0,3,2]};
  const probe=pathToAccess(m,10);
  assert.equal(probe.experiment,true);
  assert.equal(probe.chain[0].s.net,undefined);
  const other={name:'second',peer:[2,3,0,1],motifs:['a','b','a','b'],active:false};
  m.rewrites.set('first',other);
  const e=cross(m,m.state,4);
  assert.deepEqual(e.links,[12,15]);
  assert.equal(e.s.net,other);
  assert.equal(litMotifs(e.s.net,e.s.seen),'a|b');
  assert.equal(litMotifs(m.state.net,e.s.seen),'a|a');
  assert.equal(open(m.g,{...e.s,seen:15}),false);
  assert.equal(open(m.g,{...e.s,net:m.state.net,seen:15}),true);
});
