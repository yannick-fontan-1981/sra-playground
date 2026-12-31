import test from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {preservePossibilities} from '../../src/gsa/knowledge/atlas/preserve-possibilities.mjs';
const atlas=compileAtlas();
const q=withdraw=>account(atlas,{limit:32,withdraw});
const a=(price,remaining)=>({price,remaining});
test('Only previously supported schedules become losses when a trial consumes their last margin',()=>{
  const viable=[a(0,5),a(0,6),a(0,4)];
  const actions=[[a(1,5),a(1,3),undefined],[a(1,4),a(1,6),a(2,2)]];
  const r=preservePossibilities(5,viable,actions,q([]));
  assert.deepEqual(r,{kept:[0,2],choices:[
    {lost:[0],open:[1],uncertain:[2]},
    {lost:[],open:[0,2],uncertain:[]}
  ]});
  for(let i=0;i<10;i++)assert.deepEqual(preservePossibilities(i,viable,actions,q([])),
    preservePossibilities(i,viable,actions));
  for(const term of ['funding','veto'])assert.equal(preservePossibilities(5,viable,actions,
    q(['mobilization.protection.'+term])),undefined);
});
