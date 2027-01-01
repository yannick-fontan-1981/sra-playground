import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {transmit,decideTransfer} from '../../src/gsa/knowledge/common/transfer-search.mjs';

const field=(w,h)=>{
  const points=[],next=[];
  for(let i=0;i<w*h;i++){
    const x=i%w,y=Math.floor(i/w);
    points.push([x,y]);
    next.push([-1,y?i-w:-1,y+1<h?i+w:-1,x?i-1:-1,x+1<w?i+1:-1]);
  }
  return {next,points,initial:[3,4],live:[4,5],aims:[1],tests:0,established:[]};
};
const decide=(x,options={},left=30,menu=[1,2,3,4,7],budget=initialEffort())=>{
  const cost=measure(budget,{direct:true}),ledger={expanded:0};
  const p=decideTransfer(x,menu,left,cost,options,ledger);
  return {ledger,p,spent:cost.report().spent};
};
test('Movement of one participant is conditional on contact, unlike a rigid group',()=>{
  const x=field(3,3);
  assert.deepEqual(transmit(x,[3,4],1),[0,4]);
  assert.deepEqual(transmit(x,[3,4],1,true),[0,1]);
  assert.deepEqual(transmit(x,[3,4],4),[4,5]);
  assert.equal(transmit(x,[4,5],4),undefined);
  assert.equal(decide(x,{rigidMotion:true}).p.commands.includes(7),false);
});
test('Undo needs an exhausted successor, an affordable alternative and a public right',()=>{
  const x=field(3,3),a=decide(x);
  assert(a.ledger.present.exhausted);
  assert.equal(a.p.observation,'recover-state');
  assert.equal(a.p.commands[0],7);
  assert.equal(a.spent.walks,2);
  assert.equal(decide(x,{noReturn:true}).p,undefined);
  assert.equal(decide(x,{},a.p.commands.length-1).p,undefined);
  assert.equal(decide(x,{},30,[1,2,3,4]).p,undefined);
  assert.equal(decide({...x,tests:1}).p,undefined);
  assert.equal(decide(x,{},30,[],initialEffort()).p,undefined);
  assert.equal(decide(x,{},30,undefined,{...initialEffort(),search:1}).p,undefined);
});
test('When the new state suffices, preserve it even though a previous position is available',()=>{
  const x={...field(3,3),aims:[2]};
  const a=decide(x);
  assert(a.p);
  assert(!a.p.commands.includes(7));
  assert.equal(a.spent.walks,1);
});
test('A pending itinerary still checks the legal menu and both endpoints before reuse',()=>{
  const x={...field(3,3),live:[3,4]};
  const a=decide(x);
  const y={...x,live:a.p.pair,pending:a.p.next};
  assert.equal(decide(y).spent.walks,0);
  assert.equal(decide(y,{noCache:true}).spent.walks,1);
  y.pending={...y.pending,to:0};
  assert.equal(decide(y).spent.walks,1);
});
