import test from 'node:test';
import assert from 'node:assert/strict';
import {initialModel,forward,development,draw} from '../../scripts/unified/indicator-world.mjs';
import {limits,possible} from '../../scripts/unified/indicator-limits.mjs';

// Independent finite game tree with two separate full histories. No
// distance labels, access graph, dominance test or return shortcuts.
function viable(m,allowance,solo){
  const worlds=[0,1].map(cause=>({...m,cause}));
  const choices=Array.from({length:m.count+2},(_,i)=>i-2);
  const cache=new Map();
  const image=new Map();
  const view=t=>{
    const key=JSON.stringify(t);
    if(!image.has(key))image.set(key,JSON.stringify(draw(m,t)));
    return image.get(key);
  };
  const advance=([i,stack],a)=>{
    if(a===-2)return [i,stack.slice(0,1)];
    if(a===-1)return [i,stack.slice(0,-1)];
    const {state,credit}=forward(worlds[i],stack.at(-1),a);
    return credit?null:[i,stack.concat(state)];
  };
  function can(histories,n){
    if(!histories.length)return true;
    if(!n)return false;
    const id=n+'|'+JSON.stringify(histories);
    if(cache.has(id))return cache.get(id);
    for(const a of choices){
      if(a<0&&histories[0][1].length===1)continue;
      const children=histories.map(h=>advance(h,a)).filter(Boolean);
      if(a>=0&&children.length===histories.length&&
         children.every((t,j)=>t[1].at(-1)===histories[j][1].at(-1)))continue;
      const groups=Map.groupBy(children,t=>view(t[1].at(-1)));
      if([...groups.values()].every(t=>can(t,n-1))){
        cache.set(id,true);return true;
      }
    }
    cache.set(id,false);return false;
  }
  return can(worlds.flatMap((t,i)=>solo==null||solo===i?[[i,[initialModel(t)]]]:[]),allowance);
}

test('both information thresholds equal direct search of short public histories',()=>{
  const [grid,,panel]=development();
  const small=[
    {...panel,count:3,goal:2,banks:[[0],[1]]},
    {...panel,count:4,goal:2,banks:[[0,3],[1]]},
    {...grid,count:4,width:2,goal:3,banks:[[1],[2]]}
  ];
  for(const seed of small)for(const exclusive of [true,false]){
    const world={...seed,exclusive},limit=limits(world);
    for(const silent of [true,false]){
      const m={...world,silent};
      const n=silent?limit.late:limit.early;
      for(const t of [n-1,n]){
        assert.equal(Number(viable(m,t)),Number(t>=n));
        const best=viable(m,t)?2:Number([0,1].some(cause=>viable(m,t,cause)));
        assert.equal(possible(limit,t,silent),best);
      }
    }
  }
});

test('a shared preliminary measure need not cost a separate experiment',()=>{
  const [grid,rays,panel]=development();
  const f=x=>{const {solo,early,late}=limits(x);return [solo,early,late]};
  assert.deepEqual(f(grid),[[6,6],9,13]);
  assert.deepEqual(f(rays),[[4,7],9,12]);
  assert.deepEqual(f(panel),[[3,3],5,7]);
  assert.deepEqual(f({...rays,exclusive:false}),[[4,7],7,11]);
  assert.deepEqual(f({...panel,exclusive:false}),[[3,3],4,5]);
});

test('count impossible alternatives rather than recovering an unavailable role',()=>{
  const m={...development()[0],cuts:[[1,2],[3,2],[2,6]]};
  const result=limits(m);
  assert.equal(result.solo[0],Infinity);
  assert.equal(result.early,Infinity);
  assert.equal(possible(result,50,false),1);
});
