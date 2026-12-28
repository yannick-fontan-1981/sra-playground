import test from 'node:test';
import assert from 'node:assert/strict';
import {recheck} from '../../scripts/unified/recheck-isolation.mjs';

test('separating the historical switches preserves paths and forecasts in every paired run',()=>{
  const result=recheck();
  assert.equal(result.source,'4c97586dbdd3e76b72d9773b037a932e37b0163a');
  assert.equal(result.games,11);
  assert.equal(result.series.length,8);
  assert.equal(result.runs,78);
  assert.equal(result.regressions,0);
  for(const key of ['identical','same','physical','wins'])assert.equal(result[key],result.runs);
  assert(result.controls.every(([,switches])=>switches.length>0));
});
