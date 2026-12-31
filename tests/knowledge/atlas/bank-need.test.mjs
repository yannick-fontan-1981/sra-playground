import test from 'node:test';
import assert from 'node:assert/strict';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {bankNeed,periphery} from '../../../src/gsa/knowledge/atlas/bank-need.mjs';
import {landscape} from '../../../src/gsa/knowledge/atlas/supports.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
const book=compileAtlas();
const meter=()=>({tests:4096});
function strip(width=2){
  const n=width+7;
  const rank=Array.from({length:n},(_,i)=>i);
  const state={agents:[0,1],crates:rank.slice(2,4),mirrors:[],threats:[],bridges:[],turn:0};
  const g={count:n,w:n,h:1,sites:[n-2,n-1],wall:rank.map(()=>false),
    water:rank.map(i=>i>=4&&i<4+width),barrier:[],
    step:[rank,rank.map(()=>-1),rank.map(()=>-1),rank.map(i=>i-1),rank.map(i=>i+1===n?-1:i+1)]};
  return {g,state};
}
test('A first supply consumes stock. A second one must conserve the prior delivery',()=>{
  const m=strip(),q=account(book);
  const a=bankNeed(m,q,meter());
  assert.deepEqual(a.need.sites,[4]);
  assert.equal(a.need.required,2);
  assert.equal(a.need.profile,'saturated');
  const next={...m.state,bridges:[4],crates:[2]};
  assert.deepEqual(a.pending(next),[]);
  assert.deepEqual(a.pending({...next,bridges:[5]}),[2]);
  assert.deepEqual(a.pending({...next,crates:m.state.crates}),[2]);
  const b=bankNeed({...m,state:next},q,meter());
  assert.deepEqual(b.need.sites,[5]);
  assert.deepEqual(b.pending({...next,bridges:[5],crates:[]}),[1]);
  assert.deepEqual(b.pending({...next,bridges:[4,5],crates:[]}),[]);
  assert.equal(m.state.bridges.length,0);
  assert.equal(bankNeed(strip(1),q,meter()).need.profile,'slack');
  assert.equal(bankNeed(strip(3),q,meter()),undefined);
});
test('The reverse labels handle asymmetric movement and debit truncation conservatively',()=>{
  const m=strip(),map=landscape(m);
  map.links=map.links.filter(([a,b])=>a<b);
  const goal=map.classes.at(-1);
  assert.equal(periphery(map,goal,meter())[map.classes[0]],2);
  assert.equal(periphery(map,map.classes[0],meter())[goal],Infinity);
  assert.equal(periphery(map,goal,{tests:map.links.length}),undefined);
  assert.equal(bankNeed(m,account(book),{tests:1}),undefined);
  assert.equal(bankNeed(m,account(book),{tests:1},{localBank:true}),undefined);
  assert.throws(()=>createLearner({priceBank:true}),/bank objective/);
});
test('Compare the structural route with direct computation, including distinct episodes',()=>{
  for(const width of [1,2,3,4]){
    const m=strip(width);
    const a=bankNeed(m,account(book),meter());
    assert.deepEqual(a?.need,bankNeed(m,directAccount({limit:32}),meter())?.need);
    assert.deepEqual(a?.need,bankNeed(m,null,meter(),{localBank:true})?.need);
    m.state.agents[1]=m.g.sites[0];
    assert.equal(bankNeed(m,account(book),meter()),undefined);
  }
});
