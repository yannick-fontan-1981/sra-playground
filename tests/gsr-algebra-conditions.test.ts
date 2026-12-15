import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { minimal } from './fixtures/gsr-algebra/minimal.mjs';
import { episodes } from '../src/sic/algebra/episodes.ts';
import { induce, predict } from '../src/sic/algebra/conditions.ts';
import { adjudicate } from '../src/sic/inner-voice-refutations.ts';
import type { Fields, Scalar } from '../src/sic/algebra/terms.ts';

const { click, limits } = JSON.parse(readFileSync(new URL('./fixtures/gsr-algebra/protocol.json', import.meta.url),'utf8'));
const budget = {...limits, nodes:limits.assignmentNodes, pairs:28};
const domain = {scope:'session/1', role:'cell', command:'ACTION6'};
function trial(before:Fields, outcome:Scalar | undefined, i:number) {
  return {...domain, revision:i+1, source:'trial/'+(i+1), before, outcome};
}
const rows = (click.x as number[]).map((x,i) =>
  trial({color:click.initial,x,neighbor:click.neighbor[i]},click.result[i],i));
function learn(data:typeof rows, asOf=data.length, options=budget) {
  return induce(episodes(data), {...domain,asOf}, options);
}
function models(data:typeof rows, asOf=data.length, options=budget) {
  const r = learn(data,asOf,options);
  assert.equal(r.status,'complete');
  return r.models;
}
const keys = (rules:ReturnType<typeof models>) => rules.map(r => r.keys.join('/')).sort();

test('all 256 binary outcomes on three bits agree with the independent lot 00 oracle', () => {
  for (let mask=0; mask<256; mask++) {
    const table = Array.from({length:8},(_,i) => trial({a:i&1,b:(i>>1)&1,c:i>>2},(mask>>i)&1,i));
    const expected = minimal(table.map(t => ({features:t.before,result:t.outcome})));
    assert.deepEqual(keys(models(table)),expected.map((set:string[])=>set.join('/')).sort());
  }
});

test('only the visible prefix explains predictions and counterexamples', () => {
  assert.deepEqual(keys(models(rows,2)),['color','neighbor','x']);
  const rules = models(rows,3);
  assert.deepEqual(keys(rules),['neighbor']);
  assert.deepEqual(rules,models(rows.slice(0,3)));
  assert.deepEqual(rules,models([...rows,rows[0]!].reverse(),3));
  assert.deepEqual(predict(rules,rows[3]!.before).answers[0]?.sources,['trial/3']);
  assert.ok(rules[0]!.necessary[0]!.witnesses.some(w=>w.join() === 'trial/1,trial/3'));
  assert.equal(predict(rules,{neighbor:7}).outcome,4);
  assert.equal(predict(rules,{neighbor:8}).status,'unknown');
  assert.equal(predict(rules,{}).status,'unknown');
  assert.equal(predict(models(rows.slice(0,2)),rows[3]!.before).status,'unknown');
  const removed = rows.map(t=>({...t,before:{x:t.before.x!,color:1}}));
  assert.equal(predict(models(removed),{}).status,'no-model');
  assert.equal(learn([...rows.slice(0,2),{...rows[2]!,before:{color:1,x:2}}]).status,'incomplete');
});

test('two compatible explanations survive until the separating return, including either outcome', () => {
  const data = rows.map(t=>({...t,before:{...t.before,decoy:Number(t.before.neighbor)+click.decoyOffset}}));
  const rules = models(data);
  assert.deepEqual(keys(rules),['decoy','neighbor']);
  const before = {color:click.initial,...click.probe};
  const forecast = predict(rules,before);
  assert.ok(Object.isFrozen(forecast));
  assert.equal(forecast.status,'different');
  assert.equal(predict(rules,{neighbor:6,decoy:16}).status,'common');
  const at = {source:'pre',input:'ACTION6',subject:'cell'};
  const predictions = forecast.answers.map(a=>({model:a.keys.join(),values:[String(a.outcome)]}));
  for (const [value,winner] of [[3,'neighbor'],[4,'decoy']] as const) {
    const result = adjudicate({...at,predictions},{...at,after:'post',value:String(value)});
    assert.equal(result?.unique,winner);
    const revised = [...data,trial(before,value,8)];
    assert.deepEqual(keys(models(revised,9,{...budget,pairs:36})),[winner]);
    assert.deepEqual(models(revised,8),rules);
  }
});

test('an interaction needs both features and exhausted budgets never prove impossibility', () => {
  const data = [0,1,2,3].map(i=>trial({a:i&1,b:i>>1},(i&1)^(i>>1),i));
  assert.deepEqual(keys(models(data)),['a/b']);
  assert.deepEqual(keys(models(data,4,{...budget,maxFeatures:1})),[]);
  for (const short of [{pairs:5},{nodes:1},{maxColumns:1}])
    assert.equal(learn(data,4,{...budget,...short}).status,'incomplete');
});

test('unreadable returns supply no confirmation and unrelated observations cannot vote', () => {
  const data = [trial({x:0},false,0),trial({x:1},0,1),trial({x:1},undefined,2)];
  const rules = models(data);
  assert.equal(predict(rules,{x:0}).outcome,false);
  assert.equal(predict(rules,{x:1}).outcome,0);
  assert.deepEqual(predict(rules,{x:1}).answers[0]?.sources,['trial/2']);
  for (const change of [{role:'other'},{scope:'session/2'},{command:'ACTION5'}])
    assert.deepEqual(models([...data,{...trial({x:0},true,3),...change}]),rules);
});
