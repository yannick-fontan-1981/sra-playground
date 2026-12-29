import test from 'node:test';
import assert from 'node:assert/strict';
import {calibration,sendMeasurement,interpret} from '../../src/gsa/factors/material-compositions.mjs';
import {campaign} from '../../scripts/unified/variation-compositions.mjs';
import {signature} from '../../scripts/unified/variation-screen.mjs';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';

test('A missing observation never impersonates an empty measured set',()=>{
  const c=calibration([1,7],[1]);
  assert.deepEqual(c,[{i:1,pair:[{at:7},{absent:true}]}]);
  assert.equal(interpret(c,sendMeasurement(c,[1])),1);
  assert.equal(interpret(c,sendMeasurement(c,[1]),true),0);
  for(const invalid of [null,[1,null],[1,5],[1,NaN],[1,undefined],[1,{}]]){
    assert.equal(interpret(c,sendMeasurement(c,invalid)),undefined);
  }
  assert.equal(calibration([1,2],[1,2]),undefined);
});
test('A redundant measurement permits occlusion and rejects contrary signals',()=>{
  const c=calibration([1,7,1],[2,7,3]);
  assert.equal(interpret(c,sendMeasurement(c,[1,8,3])),undefined);
  assert.equal(interpret(c,sendMeasurement(c,[2,0,3],{mask:[0]})),1);
  assert.equal(interpret(c,sendMeasurement(c,[1,7,1],{mask:[0,2]})),undefined);
  assert.equal(interpret(c,sendMeasurement(c,[2,7,3],{single:true})),1);
  assert.equal(interpret(c,[]),undefined);
  assert.equal(interpret(c,[{at:1},{at:1},{at:1}]),undefined);
});
const report=campaign();
test('The shortlist and actual executable compositions reproduce independently of native scores',()=>{
  const expected=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U296a-priorities.json.gz')));
  assert.equal(signature(report),signature(expected));
  assert.equal(report.screen.considered,360000);
  assert.equal(report.screen.readable,3929);
  const t=report.totals;
  assert.deepEqual(t.roles,{MM:25,MP:25,PM:25,PP:25});
  assert.deepEqual([t.formulas,t.methods,t.axes,t.types],[22,16,14,28]);
  assert.equal(t.ideas,157);
  assert.equal(t.subjects,84);
  assert.equal(t.trials,700);
  assert.equal(t.agrees,100);
  assert.equal(t.stable,100);
  assert.deepEqual(t.boundaries,{vanishes:97,reverses:3});
  assert.deepEqual(t.decisions,{keep:29,model:50,probe:20,unchanged:1});
});
for(const r of report.rows)test(r.id+' '+r.pair+' has a measured path and fixed controls',()=>{
  assert.equal(r.results.length,7);
  for(const t of r.results){
    assert.notDeepEqual(t.initial.reading,t.final.reading);
    assert.notDeepEqual(t.active[0].reading,t.active[1].reading);
    assert.deepEqual(t.fixed[0],t.fixed[1]);
    const diff=w=>w[1].value-w[0].value;
    assert.equal(diff(t.active)-diff(t.fixed),t.interaction);
    assert.equal(diff(t.other),t.boundary==='vanishes'?0:-t.interaction);
    if(r.role[1]==='P'){
      for(const v of t.active)assert.equal(v.action==='probe',v.verdict==='changed');
      assert.equal(t.active[0].action===t.active[1].action,t.decision==='unchanged');
    }else assert.equal(t.active.some(v=>v.action),false);
  }
});
