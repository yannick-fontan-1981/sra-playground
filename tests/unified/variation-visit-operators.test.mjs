import test from 'node:test';
import assert from 'node:assert/strict';
import {contract,fluents,quota,transition,projectedVisit} from '../../src/gsa/factors/completion.mjs';
import {bindings} from '../../src/gsa/factors/links.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function fixture(mode,offset,typed=true){
  const p=fluents(),laws=new Map();
  const [a,b,c]=[1,2,3].map(id=>({id,label:'matching',core:{},p:[id,0],source:[id,0]}));
  if(offset)b.core.vector=[1,0];
  const {bits:[x,y]}=quota(p,laws,[a.id,b.id],5,{mode});
  const h={reading:{related:[a,b]},area:{get:()=>c}};
  bindings(new Map(),new Map(),h,laws,typed?p:undefined);
  const act=flags=>transition({at:0,flags},{to:a.id},laws).state;
  return {x,y,act};
}
test('Transport the operation once for contact, outside landing or the very same receiver',()=>{
  for(const mode of ['event','toggle'])for(const shift of [false,true]){
    const {x,y,act}=fixture(mode,shift);
    for(const initial of [0n,x,y,x|y]){
      let flags=initial;
      for(let n=1;n<=5;n++){
        const r=act(flags);
        flags=r.flags;
        assert.equal(r.at,shift?3:2);
        assert.equal(flags,mode==='event'?x|y:initial^(n%2?x|y:0n));
      }
    }
  }
});
test('Do not borrow a switch or a resource that happens to be attached to the visited object',()=>{
  const p=fluents(),laws=new Map();
  const {bits:[bit]}=quota(p,laws,[4],10,{mode:'toggle'});
  contract(laws,4).effects.push({set:8n},{flip:4n});
  assert.deepEqual(projectedVisit(laws,4,9,bit),{flip:bit});
  assert.deepEqual(projectedVisit(laws,4,4,bit),{});
  assert.equal(projectedVisit(laws,4,9,4n),undefined);
  assert.equal(projectedVisit(laws,4,9,8n),undefined);
  assert.deepEqual(projectedVisit(laws,4,9,0n),{});
});
test('A receiver displaced from its landing separates the old and typed operators',()=>{
  const old=fixture('toggle',true,false),fresh=fixture('toggle',true);
  assert.equal(old.act(0n).flags,old.x);
  assert.equal(fresh.act(0n).flags,fresh.x|fresh.y);
  assert(configuration('factoredoperatorvisits').operatorVisits);
  assert(!configuration('factoredoperatorvisitswithoutoperatorvisits').operatorVisits);
});
