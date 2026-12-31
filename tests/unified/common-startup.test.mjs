import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkLaunch} from '../../scripts/unified/continuing-verdict.mjs';

test('recycled PID with a distinct launch is valid, reusing the same launch receipt is not',()=>{
  const seen=new Set(),a={open:{pid:3,elapsed:0.81,cpu:0.5,startup:1.1}};
  checkLaunch(seen,a);
  checkLaunch(seen,{open:{...a.open,elapsed:0.77,startup:1.05}});
  assert.throws(()=>checkLaunch(seen,structuredClone(a)),/reused startup/);
  assert.throws(()=>checkLaunch(seen,{open:{...a.open,pid:0}}));
});
