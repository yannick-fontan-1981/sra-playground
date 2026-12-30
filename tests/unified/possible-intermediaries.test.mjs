import test from 'node:test';
import assert from 'node:assert/strict';
import {paths,anchor,transmit,selectQuestion,wire} from '../../src/gsa/factors/possible-intermediaries.mjs';
import {intervene} from '../../scripts/unified/find-intermediaries.mjs';
const node=(f,from,to)=>wire({formula:'difference',method:'probe',from,to},f);
const stage=(f,from,to,law={},values=[[0],[1]])=>anchor(node(f,from,to),{rules:[law],values});
test('only chains with matching roles and disjoint provenance are offered',()=>{
  const pool=[node(1,'source','visible'),node(2,'visible','control'),node(3,'control','exit'),node(1,'control','other')];
  assert.deepEqual([...paths(pool,1)],[[0,1],[1,2],[1,3],[0,1,2]]);
  assert.throws(()=>[...paths(pool,4)]);
});
test('a visible difference can disappear before reaching the consumer',()=>{
  const start=stage(0,'a','b'),erase=stage(1,'b','c',{remove:[0,1]}),last=stage(2,'c','d');
  const r=transmit([start,erase,last]);
  assert.equal(r.reason,'same');assert.equal(r.first.at,1);
  assert(!selectQuestion([start,erase,last],r));
  const invalid=stage(3,'b','d',{},[[0],[]]);
  assert.equal(transmit([start,invalid]).reason,'outside');
  assert.equal(transmit([start,invalid],{unguarded:true}).reason,'distinct');
});
test('material transmission, budget and disabling an intermediary',()=>{
  const start=stage(0,'a','b'),extra=stage(1,'b','c'),last=stage(2,'c','d');
  const chain=[start,extra,last],q=selectQuestion(chain,transmit(chain));
  assert.equal(q.cost,3);
  assert.deepEqual(q.changed,[[1],[1],[1],[1]]);
  assert.equal(intervene(chain,q)[0].reason,'not typed');
  assert.throws(()=>transmit([start,last]));
  const forward=stage(1,'b','b'),end=stage(2,'b','d');
  assert.equal(intervene([start,forward,end],q)[0].reason,'distinct');
});
test('readability and a material difference must both hold for one pair',()=>{
  const a=stage(0,'a','b',{},[[0],[0],[1]]);
  const b=stage(1,'b','c',{},[[0]]);
  const x=transmit([a,b]);assert.equal(x.reason,'same');
  const q=selectQuestion([a,b],x);assert(!q);
});
