import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {receiveAccess,observeUse,compare,styles} from '../../scripts/unified/access-receiver.mjs';
import {asset} from '../../scripts/unified/access-disclosures-verdict.mjs';
import {materialUse,passageUse} from '../../src/gsa/knowledge/common/access-checks.mjs';
import {access,conversion} from '../../src/gsa/knowledge/common/access-learning.mjs';

test('only a conditional placement enters a new agent and a second write is refused',()=>{
  const data=read(asset);
  const message=data.items.find(v=>v.result.audit.at(-1).relation).result.audit.at(-1).relation;
  for(const style of styles){
    const a={},book=receiveAccess(a,{style,message},digest);
    assert.deepEqual(Object.keys(a),style==='silent'?[]:['continuity']);
    assert.equal(book.usage.length,0);assert.equal(book.choices,0);
    if(!book.loaded)continue;
    const c=a.continuity;
    assert.equal(c.entry,undefined);assert.deepEqual(c.floor,[]);
    assert(!['command','plan','steps','coordinates','rank','level'].some(k=>k in c));
    assert.equal(!!c.restriction?.old,['joint','passage'].includes(style));
    assert.equal(!!c.restriction?.conversions.length,['joint','material'].includes(style));
    assert.throws(()=>receiveAccess(a,{style,message},digest));
    const note=observeUse(book,{dependent:{conditions:{episode:'unrelated'}}});
    assert.equal(note,undefined);assert.equal(book.usage.length,0);
  }
});
test('projection is compared at the same visible location, including a missing final image',()=>{
  const a=[[1,1],[1,1]],b=[[0,0],[0,0]];
  const t=[{p:[0,0],expected:'0.0/0.0'}];
  assert.deepEqual(compare(2,t,a,b),{matched:1,different:0,changed:1,absent:0});
  assert.equal(compare(2,t,a,a).different,1);
  assert.equal(compare(2,t,b,b).changed,0);
  assert.equal(compare(2,t,a,undefined).absent,1);
});
test('direct and incremental temporal proofs agree for persistent, interrupted and transient cases',()=>{
  const g={m:{stride:2,cells:Array.from({length:5},(_,i)=>({code:'0.0/0.0',p:[i,0],x:2*i,y:0}))},
    water:[false,false,true,false,false]};
  const state=(x,objects,bridge=false)=>({agents:[x],crates:objects,bridges:bridge?[2]:[]});
  const paths=[
    [state(0,[1]),state(1,[],true),state(2,[],true),state(3,[],true),state(4,[],true)],
    [state(0,[1]),state(1,[2]),state(3,[2]),state(4,[2]),state(3,[2])]];
  for(const path of paths)for(let mask=0;mask<32;mask++){
    const frames=path.map((_,i)=>Array.from({length:2},()=>Array(10).fill(Number(!!(mask&(1<<i))))));
    const history=path.slice(1).map((b,j)=>({a:path[j],b,before:frames[j],after:frames[j+1],supports:[2]}));
    assert.deepEqual(passageUse(g,history,[2],4),access(g,history,[2],4));
    assert.deepEqual(materialUse(g,history).live,conversion(g,history).live);
  }
});