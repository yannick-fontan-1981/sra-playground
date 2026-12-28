import test from 'node:test';
import assert from 'node:assert/strict';
import {relocate,routeHoldings} from '../../src/gsa/factors/relocation.mjs';
import {exchange} from '../../src/gsa/factors/residual-stock.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {displace} from '../../src/gsa/factors/permutation.mjs';

function* permutations(items){
  if(!items.length){yield [];return}
  for(const i of items)
    for(const suffix of permutations(items.filter(k=>k!==i)))yield [i,...suffix];
}

test('every permutation of two through six positions has the same simultaneous image',()=>{
  let n=0;
  for(let width=2;width<=6;width++){
    const values=indices(width);
    for(const p of permutations(values)){
      const legs=values.filter(i=>i!==p[i]).map(i=>[i,p[i]]);
      if(!legs.length)continue;
      const expected=displace(values,p);
      assert.deepEqual(routeHoldings(values,legs),expected);
      assert.deepEqual(routeHoldings(values,legs.toReversed()),expected);
      assert.deepEqual(routeHoldings(expected,legs.map(([a,b])=>[b,a])),values);
      n++;
    }
  }
  assert.equal(n,867);
});
test('an exchange requires both legs and a release chain needs a genuine free end',()=>{
  const r=['a','b','c',null],shift=[[0,1],[1,2],[2,3]];
  assert.deepEqual(routeHoldings(r,shift),[null,'a','b','c']);
  assert.equal(routeHoldings(r,shift.slice(0,-1)),undefined);
  assert.equal(routeHoldings(r,[[0,1]]),undefined);
  assert.deepEqual(exchange(r,0,1),['b','a','c',null]);
  assert.deepEqual(exchange(r,1,3),['a',null,'c','b']);
  assert.equal(exchange(r,3,0),undefined);
  assert.deepEqual(r,['a','b','c',null]);
});
test('the same departing token cannot be used on a second leg of a simultaneous instruction',()=>{
  const start=[[0],[],[]];
  for(const legs of [[],[[0,0]],[[0,1],[1,2]],[[0,1],[0,2]],[[1,2]],[[0,-1]],[[0,1.5]],[[9,1]]])
    assert.equal(relocate(start,legs),undefined);
  assert.deepEqual(start,[[0],[],[]]);
});
test('shared workshop tools can leave and arrive in one shift, respecting the new top',()=>{
  const tools=[['a','b'],['c'],['d']];
  const law=()=>({limit:2,top:(base,tool)=>base==='d'&&tool==='a'});
  // After releasing d, the new place accepts a. The old top does
  // not have to be compatible with the incoming tool.
  assert.deepEqual(relocate(tools,[[0,1],[0,2],[2,0]],law),[['d'],['c','b'],['a']]);
  assert.equal(relocate(tools,[[0,1],[0,2]],law),undefined);
  assert.deepEqual(tools,[['a','b'],['c'],['d']]);
});
test('a partially ordered depot distinguishes ingress order and destination rights',()=>{
  const depots=[[1],[1],[2],[]];
  const law=k=>({limit:3,allowed:item=>item!==1||k===3,top:(a,b)=>a===2&&b===1});
  assert.deepEqual(relocate(depots,[[0,3],[1,3],[2,3]],law),[[],[],[],[1,1,2]]);
  assert.equal(relocate(depots,[[0,3],[2,3],[1,3]],law),undefined);
  assert.equal(relocate(depots,[[0,2],[2,3]],law),undefined);
  assert.equal(relocate(depots,[[0,3],[1,3],[2,3]],()=>({limit:2})),undefined);
});
