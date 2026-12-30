import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {certify,courses,project} from '../../src/gsa/factors/contrast-routes.mjs';

function example(){
  const rows=Array.from({length:8},()=>Array(12).fill(0));
  for(const dy of [0,1])for(const dx of [0,1])rows[2+dy][1+dx]=1;
  for(let j=2;j<6;j++)for(let i=4;i<=7;i++)rows[j][i]=i>5?3:2;
  const source=scan(rows),actor=source.label([1,2]),material=source.label([4,2]),peer=source.label([6,2]);
  return {source,actor,material,pair:[material,peer],cuts:[{field:'shares',op:'eq',value:2},
    {field:'remaining',op:'ge',value:3}]};
}
test('a possible contrast may have no allowed path',()=>{
  const c=example(),p=[5,2];
  assert.equal(project(c,[20,20]),undefined);
  assert.equal(project(c,[4,2]),undefined);
  assert.equal(project(c,[3,2]),undefined);
  const q=courses(c,[[1,[0,1]]],p);
  assert(q.space.n>0);assert(q.lattice.n>0);
  assert.equal(q.bounded.splits,1);assert.equal(q.experiments[0].length,1);
  const frozen=courses(c,[],p);
  assert.equal(frozen.bounded.splits,0);assert.equal(frozen.experiments.length,0);
});
test('a covered part requires visible witnesses and unchanged background elsewhere',()=>{
  const c=example(),from=project(c,[5,2]),to=project(c,[5,4]);
  const observed=structuredClone(c.source.rows);
  for(const [x,y]of to.cells)if(observed[y][x]===3)observed[y][x]=1;
  const verdict=certify(c,to,from,observed);
  assert.equal(verdict.ok,true);assert.equal(verdict.response,false);assert.equal(verdict.still,false);
  assert(!certify(c,to,from,c.source.rows).ok);
  observed[4][5]=1;assert.equal(certify(c,to,from,observed).reason,'inconsistent');
  observed[4][5]=4;assert.equal(certify(c,to,from,observed).reason,'unpredicted');
  observed[4][5]=2;observed[2][4]=3;
  assert.equal(certify(c,to,from,observed).reason,'elsewhere');
});
