import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {induce,substitute} from './substitution.mjs';
const example=[{sequence:[],success:false,suffix:['miss']},
  {sequence:['a','b'],success:true,suffix:['same']},
  {sequence:['c','d'],success:true,suffix:['same']}];
test('need a failed omission and multiple restorations',()=>{
  assert.deepEqual(induce(example.slice(1)),[]);
  assert.deepEqual(induce([...example.slice(1),{...example[0],success:true}]),[]);
  assert.deepEqual(induce([...example.slice(0,2),example[1]]),[]);
  assert.deepEqual(induce([...example.slice(0,2),{...example[2],suffix:['different']}]),[]);
});
test('only offer alternatives supported by the available actions',()=>{
  const classes=induce(example);
  assert.deepEqual(substitute(classes,['a','b'],['a','b','c','d']),['c','d']);
  assert.equal(substitute(classes,['a','b'],['a','b','c']),undefined);
  assert.equal(substitute(classes,['b','a'],['a','b','c','d']),undefined);
});
test('learn from the four real trajectories, check every recorded prediction against its outcome',()=>{
  const read=file=>JSON.parse(gunzipSync(readFileSync(new URL(file,import.meta.url))));
  const {classes,result}=read('interactions.json.gz').substitution;
  const {contrast}=read('preuves.json.gz');
  assert.deepEqual(induce(contrast.trials.map(t=>({sequence:t.prefix,success:t.credits===6,suffix:t.suffix}))),classes);
  assert.equal(new Set(result.map(t=>t.code)).size,111);
  const observed=result.filter(t=>t.test);
  assert.equal(observed.length,17);
  for(const t of observed){
    assert.deepEqual(t.prediction,substitute(classes,t.pair,t.ctl.available));
    assert.equal(t.ctl.start,t.ctl.after);
    assert.equal(t.test.start,t.ctl.start);
    assert.equal(t.status==='verified',t.test.credit&&t.test.after===t.ctl.after&&t.test.suffix===t.ctl.suffix);
    assert.equal(t.deletion,t.zero.credit&&t.zero.suffix===t.ctl.suffix);
  }
  assert.equal(observed.filter(t=>t.status==='verified'&&t.code!=='SIGN').length,9);
});
