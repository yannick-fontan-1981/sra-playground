import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {memories,expectedChanges,testimony,paidObservation} from '../../src/gsa/factors/paired-menus.mjs';
import {top,recordOptions} from '../../scripts/unified/paid-observation.mjs';

const survey=(k='address',term='bounded')=>({context:['q'],choices:[{channel:k,key:0,roles:[term]}]});
const v=facts=>({facts,active:+!!facts.length,count:facts.length,pixels:facts.length/10,pigments:facts.length});
test('a donor must explain both actions even if their best correspondences are from different episodes',()=>{
  const a=survey(),b=survey('signal');
  const bank=memories([[{survey:a,effects:[v(['A'])]},{survey:b,effects:[v(['B'])]}],
    [{survey:b,effects:[v(['C'])]}],[{survey:a,effects:[v(['D'])]}]]);
  const r=bank({survey:a,index:0},b);
  assert.deepEqual(r,[{score:2,first:['A'],others:[v(['B'])]}]);
});
test('an unexpected property can establish the possibility of a different operation without changing its site',()=>{
  const rows=[{first:['open'],others:[v(['open']),v([])]},
    {first:[],others:[v([]),v([])]},{first:[],others:[v([]),v([])]}];
  const a=testimony(rows,['open','other'])[0];
  assert.equal(a.gates.before,false);assert(a.gates.permission);
  assert.equal(a.states.before.where,2);assert.equal(a.states.permission.where,2);
  assert.equal(testimony(rows,['open','other'],1)[0].gates.permission,false);
  assert(expectedChanges(rows,['open','other']).unknown);
});
test('the past measurement may be at a point omitted by the first proposal set',()=>{
  const x=scan(Array.from({length:8},()=>Array(8).fill(0)));
  const a=paidObservation(x,{d:6,p:[1,1]},x,[6],[6]);assert.equal(a.index,1);
  assert.deepEqual(a.measured,[]);
});
test('a tie is shared without looking at the demonstration or credit',()=>{
  const ranks=[{a:1,b:0},{a:1,b:1},{a:0,b:0}];
  const picks=top(ranks);assert.deepEqual(picks.a,[0,1]);assert.deepEqual(picks.b,[1]);
  const table={};recordOptions(table,picks,[v(['credit']),v([]),v([])],1);
  assert.equal(table.a.credit,.5);assert.equal(table.a.chosen,.5);
  assert.equal(table.b.chosen,1);
});
