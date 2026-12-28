import test from 'node:test';
import assert from 'node:assert/strict';
import {actionTable,origins,executeWord,cascade} from '../../src/gsa/factors/inverse-images.mjs';
import {inducedStep,assignments,learnBindings,consider,explanation} from '../../src/gsa/factors/induced-effects.mjs';
import {strands} from '../../src/gsa/factors/marked-graphs.mjs';
import {variants} from '../../src/gsa/factors/prescribed.mjs';

test('inverse images account for a merge, a loop, an extinct state and an impossible demand',()=>{
  const q=actionTable(5,['a','b'],(i,d)=>({end:d==='a'?[1,1,3,null,1][i]:[3,2,3,1,2][i]}));
  const t=origins(q,['a','b'],[2]);
  assert.deepEqual(t.frontiers,[[0,1,4],[1,4],[2]]);
  assert.equal(t.steps[0].mergers,1);
  assert.deepEqual(origins(q,['a','b'],[0]).viable,[]);
  assert.deepEqual(origins(q,[],[3,3]).viable,[3]);
  assert.equal(executeWord(q,['a','b'],3).path.length,1);
  assert.equal(origins(q,['c'],[1]),undefined);
  assert.throws(()=>actionTable(2,[4],()=>({end:3})));
});
test('feedback stops once per input, a blocked move consumes its input, terminal effects consume the suffix',()=>{
  const ports=[[,,,1,1],[,,,0,0]];
  assert.deepEqual(inducedStep(ports,['carry','carry'],0,4),{end:1,path:[1,0,1],stop:'feedback'});
  assert.equal(inducedStep(ports,['barrier','barrier'],0,4).stop,'blocked');
  assert.equal(inducedStep(ports,[],1,2).stop,'unavailable');
  assert.equal(inducedStep(ports,['neutral','sink'],0,3).end,null);
  assert.equal(cascade(0,3,i=>({to:i+1}),()=>2,4),undefined);
});

test('bindings preserve joint constraints rather than combining independent marginals',()=>{
  const domain=[['bulk',1],['blank',1]];
  const memory=[new Map([[2,'blank'],[3,'bulk']]),new Map([[2,'bulk'],[3,'blank']])];
  const q=assignments([3,2,2],domain,memory);
  assert.equal(q.length,2);
  assert.equal(learnBindings(memory,[new Map([[2,'bulk']])]).length,1);
});

test('a revealed step at an endpoint separates a path from a closed orbit',()=>{
  const points=[[0,0],[2,0],[4,0]],links=[{ends:[0,1],tone:2},{ends:[1,2],tone:2}];
  const ports=strands(points,links).ports,open=strands(points,links,false).ports;
  const m={ports,open,options:[2],word:[4],colors:[8,9,3],target:8,
    models:[true,false].map(value=>({fields:new Map([['cycle',value]]),weight:1}))};
  assert.equal(consider(m)[0].coverage,0.5);
  assert.equal(explanation(m,2,{credit:false,paths:[[2]]})[0].fields.get('cycle'),false);
  assert.equal(explanation(m,2,{credit:true,paths:[[0]]})[0].fields.get('cycle'),true);
  assert.deepEqual(variants({action:[1,3]},[6]),[{d:6,p:[1,3]}]);
  assert.deepEqual(variants(undefined,[6]),[]);
});
