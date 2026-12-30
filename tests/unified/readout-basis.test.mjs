import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readout} from '../../src/gsa/factors/readout-basis.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';

function compare(formula,laws,inputs){
  for(const a of laws)for(const b of laws){
    let conflict=false,domain=false;
    for(const values of inputs){
      const x=derive(formula,values,a),y=derive(formula,values,b);
      if(!!x!==!!y)domain=true;
      else if(JSON.stringify(x)!==JSON.stringify(y))conflict=true;
    }
    const r=readout(formula,[a,b]);
    assert.equal(r.status,conflict?'different':domain?'domain':'equal');
  }
}
test('single-axis measurements suffice for periodic components',()=>{
  const rules=[1,2,3,4].flatMap(p=>[false,true].map(bounce=>({period:[p,3],step:[1,-2],bounce})));
  compare('phase',rules,Array.from({length:48},(_,j)=>[j-12,0]).concat([[1,1],[1,2]]));
  assert.equal(readout('phase',[{period:[129],step:[1]},{period:[131],step:[1]}]).status,'unknown');
});
test('path constraints give boxes, including empty and one-sided cases',()=>{
  const rules=[{changes:[]},{changes:[[0,0]]},{changes:[[1,1]],lower:[1,1]},
    {changes:[[0,0],[1,1]],lower:[0,0]},{changes:[[2,1]],lower:[2,1],upper:[4,3]},
    {changes:[[-2,-2],[1,1]],lower:[0,0]},{changes:[[1,1]],lower:[2,0],upper:[1,1]},
    {changes:[[1,1]],lower:[1,0],upper:[1,1]},{changes:[[-1,0]],upper:[-1,0]}];
  const vs=[-4,-3,-2,-1,0,1,2,3,4];
  compare('balance',rules,[[],[0],...vs.flatMap(x=>vs.map(y=>[x,y]))]);
});
test('repeated demands and null costs, trailing or missing slots',()=>{
  const supplies=[{prices:[[1,2],[2,1]]},{prices:[[1,3],[2,1]]},{prices:[[null,1],[2,1]]},{prices:[[1,2]]}];
  compare('cover',supplies,[[],[0],[1],[0,0],[1,0],[1,1],[0,1],[0,0,0],[-1]]);
  const permutations=[[],[[1,1]],[[0,1]],[[0,1],[1,0]],[[2,2]]].map(swaps=>({swaps}));
  compare('exchange',permutations,[[],[0],[1,0],[0,1,2],[3,1,0,2]]);
  assert.equal(readout('exchange',[{swaps:[]},{swaps:[[1,1]]}]).status,'domain');
});
