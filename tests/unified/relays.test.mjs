import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {relays} from '../../src/gsa/factors/relays.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {sample,returnTrial} from '../../scripts/unified/transfer-networks.mjs';

test('intermediate operators and permissions matter jointly on graphs outside the game corpus',()=>{
  const a=sample(),s=a.summary;
  assert.deepEqual(JSON.parse(JSON.stringify(a)),read(evidence+'U211n-networks.json.gz'));
  assert.equal(s.shapes,16);
  assert(s.multi>0&&s.passing>0&&s.both>0);
  assert.equal(s.unsafe[3],0);
  assert.equal(s.interaction,s.solvable[3]-s.solvable[1]-s.solvable[0]+s.solvable[2]);
  assert(a.rows.every(t=>t.results.length===t.receivers.length));
});
test('the same resource can admit delivery now, safe delivery later and a useful restart',()=>{
  const {shortest,safer,restart,continuation}=returnTrial();
  assert.equal(shortest.receiver,1);
  assert.equal(safer.receiver,3);
  assert.equal(safer.chain.length,2);
  assert.equal(restart[0].host,'reset');
  assert(restart[0].remaining+1<continuation.cost);
});
test('reaching the same place more safely can allow the last transfer',()=>{
  const edges=[[0,1,1,3],[0,1,2,1],[1,2,1,2]];
  const task={from:0,site:'depot',recipients:[1,2,2],
    operators:s=>edges.map(([a,b,cost,risk],command)=>({command,project:t=>t===a?{state:b,cost,risk}:undefined})),
    accept:s=>s===2,identify:String,remaining:3,riskLimit:3,
    advance:(s,i,j)=>({site:['crossing','crossing','finish'][j],by:s+1})};
  const t=relays(0,task);
  assert.equal(t.plans.length,1);
  assert.deepEqual(t.plans[0].path.map(t=>t.command),[1,2]);
  assert.equal(relays(0,{...task,remaining:2}).plans.length,0);
  assert.equal(relays(0,{...task,limit:1}).cut,true);
  assert.equal(relays(0,{...task,advance:()=>({site:1,by:1,ambiguous:true})}).plans.length,0);
});
test('withdraw just the extra exchange search and preserve the other factors',()=>{
  const a=configuration('factoredrelays'),b=configuration('factoredhandover');
  assert(a.relays);assert.deepEqual({...a,relays:false},b);
  assert.deepEqual(configuration('factoredrelayswithoutcustodians'),b);
});
