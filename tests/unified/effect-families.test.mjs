import assert from 'node:assert/strict';
import test from 'node:test';
import {deliberate,consistent,consultation} from '../../src/gsa/factors/effect-families.mjs';
import {effects,questions} from '../../scripts/unified/effect-families.mjs';

const families=[
  {survey:[0,1,0],task:[true,false]},
  {survey:[0,1,1],task:[true,false]},
  {survey:[0,0,1],task:[false,true]},
  {survey:[0,0,0],task:[false,true]}
];
const prompt={probes:[0,2,1].map(input=>({input,cost:1,restore:1})),
  targets:[[0,1]],remaining:3,reserve:1,achieves:v=>v};
test('separate the next decisions rather than names or irrelevant equally large splits',()=>{
  const choices=[];
  const run=deliberate(families,prompt,k=>{choices.push(k);return 0});
  assert.equal(run.paid,2);
  assert.deepEqual(choices,[1]);assert.deepEqual(run.choices,[[1]]);
  assert.equal(run.classes,1);
  const repeat=deliberate([...families,...families.slice(0,2)],prompt,()=>0);
  assert.deepEqual(run,repeat);
});
test('reserve for the next choice and reject unavailable probes',()=>{
  const fail=()=>assert.fail('cannot afford an inquiry');
  assert.equal(deliberate(families,{...prompt,remaining:2},fail).paid,0);
  const probes=[{input:1,available:false}];
  assert.equal(deliberate(families,{...prompt,probes},fail,{strategy:'first'}).paid,0);
  assert.throws(()=>consultation(families,{...prompt,probes:[{input:1,cost:0}]}));
});
test('a novel outcome can reject every known parent, a missing one cannot',()=>{
  assert.equal(consistent(families,[{input:0,observed:4}]).length,0);
  assert.equal(consistent(families,[{input:0}]).length,4);
  assert.equal(deliberate(families,prompt,()=>2).classes,0);
  assert.equal(deliberate(families,{...prompt,remaining:10},()=>undefined).queries,1);
  assert.deepEqual(deliberate(families,prompt,()=>undefined).choices,[[0,1]]);
});
test('the examiner hides which alternatives affect a local relation until after all predictions',()=>{
  const row={samples:[{values:[1,0],law:{matrix:[[1,0]]}}],contract:{formula:'projection'}};
  const s=effects(row,0);
  assert.equal(s.response.right,'same');
  assert.equal(s.response.left,'different');
  assert.equal(s.response.clear,undefined);
  assert(s.menu.includes('clear'));
  assert.equal(questions(s.menu).length,s.menu.length*(s.menu.length-1)/2);
});

import {resolve,council} from '../../src/gsa/factors/effect-council.mjs';
test('the earlier joint recommendation keeps its unrefuted part',()=>{
  assert.deepEqual(resolve([['child',[0,1]],['close',[2]],['prior',[1,2]]]),
    {source:'prior',choices:[1]});
  assert.deepEqual(resolve([['child',[0]],['close',[1]]]),{source:'child',choices:[0]});
  assert.deepEqual(resolve([['child',[]],['close',[]]]),{source:'tie',choices:[]});
});
test('a second adviser cannot force extra trials or contradict a decisive observation',()=>{
  let trials=0;
  const verdict=council(families,[families[0]],prompt,()=>{trials++;return 0});
  assert.equal(trials,1);
  assert.deepEqual(verdict.choices,[[1]]);
  assert.deepEqual(verdict.authority,['child']);
  const close=council(families,[families[0]],{...prompt,remaining:1},()=>assert.fail('no budget'));
  assert.deepEqual(close.choices,[[0]]);
  assert.deepEqual(close.authority,['close']);
});