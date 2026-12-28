import test from 'node:test';
import assert from 'node:assert/strict';
import {editPath,comparison,bindDirections,backwardOffers} from '../../src/gsa/factors/path-options.mjs';
import {precedents} from '../../src/gsa/factors/continuations.mjs';
const graph=edges=>edges.map(row=>row.map(to=>({to})));
test('Revision by address and access by an edge can name the same past position',()=>{
  const m={start:0,edges:graph([[1],[0,2],[1,3],[2,4],[]]),step:7,
    sites:[[0,0],[0,7],[7,7],[7,0],[14,0]],goal:4,required:[0,1,2,3,4]};
  const path=[0,1,2,3],menu=[1,2,3,4,6];
  const pairs=comparison(m,path,menu);
  assert.deepEqual(pairs.map(t=>[t.to,t.same,t.removed]),[[2,true,1],[0,false,3],[4,true,0]]);
  assert.equal(editPath(m,path,0,false).status,'inaccessible');
  assert.equal(editPath(m,path,0,true).status,'truncate');
  assert.equal(editPath(m,[3],4,true).status,'premature');
  assert.equal(editPath(m,[3],3,true).status,'unchanged');
  const run=[1,2,3,4].map(to=>({to}));
  assert.deepEqual(bindDirections(m,run,[1,2,3,4]).map(t=>t.command.d),[2,4,1,4]);
  assert(!bindDirections(m,run,[1,2]));
});
test('Equal local options can cost different numbers of commands',()=>{
  const edges=graph([[1,2,3],[4],[3],[3],[]]),goal=4;
  const m={edges,goal};
  assert.deepEqual(precedents(edges,goal).distance,[2,1,Infinity,Infinity,0]);
  const page=backwardOffers(m,0,[1,2]);
  assert.deepEqual(page.options.map(t=>t.cost),[2,null,null]);
  assert.deepEqual(page.contrasts,[[1,2],[1,3]]);
  assert.deepEqual(page.options[0].affordable,[false,true]);
  edges[3]=[{to:4}];
  assert.deepEqual(precedents(edges,goal).ways,[2,1,1,1,1]);
  assert.deepEqual(backwardOffers(m,0,[2]).options.map(t=>t.optimal),[true,false,true]);
});