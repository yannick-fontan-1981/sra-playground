import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tracker } from '../docs/diagnostics/gsr-algebra/06/transfer.mjs';

const folder=new URL('../docs/diagnostics/gsr-algebra/06/',import.meta.url);
const read=(name:string)=>JSON.parse(readFileSync(new URL(name+'.json',folder),'utf8'));

test('the active counter reader preserves every ranking and eliminates repeated first effects',()=>{
  const reference=read('reference'), candidate=read('candidate');
  const result=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('benchmark.mjs',folder))],{encoding:'utf8'}));
  assert.equal(result.hash,reference.hash);
  assert.equal(result.decisions,reference.decisions);
  assert.equal(result.calls,candidate.calls);
  assert.ok(result.calls<reference.calls);
  // Only compare the recorded measurements. A busy CI host cannot gate a replay.
  const limits=read('protocol').benchmark;
  assert.ok(candidate.p95Ms<=reference.p95Ms*limits.maxP95Ratio);
  assert.ok(candidate.peakRssKiB<=reference.peakRssKiB*limits.maxPeakRssRatio);
});

function board(x:number,y:number,twin=false) {
  const frame=Array.from({length:8},()=>Array<number>(8).fill(1));
  frame[1]![3]=frame[2]![3]=frame[2]![4]=2;
  frame[y]![x]=3;
  if(twin)frame[6]![6]=3;
  return {frame,level:1,levelsCompleted:0,state:'NOT_FINISHED'};
}

test('induction can predict a new direction/terrain pair, suspend on twins and retract on a contrary move',()=>{
  for(const outcome of ['confirmed','contradicted','unreadable']){
    const reader=tracker();
    let index=0;
    function prepare(actionRef:string,x:number,y:number) {
      const id=String(++index);
      return reader.prepare({actionRef,id,observationRef:'test:epoch:1:revision:'+id},board(x,y));
    }
    prepare('ACTION4',1,1).end(board(2,1));
    prepare('ACTION4',2,1).end(board(3,1));
    prepare('ACTION2',3,1).end(board(3,2));
    const trial=prepare('ACTION2',3,2);
    assert.equal(trial.issued.novel,true);
    assert.equal(trial.issued.direct,undefined);
    assert.deepEqual(trial.issued.predicted,{x:3,y:3});
    const returned=board(3,outcome==='contradicted'?2:3,outcome==='unreadable');
    assert.equal(trial.end(returned).status,outcome);
    // The formerly unseen pair now has a direct witness for staying in place.
    if(outcome==='contradicted')assert.deepEqual(prepare('ACTION2',3,2).issued.predicted,{x:3,y:2});
    reader.reset();
    assert.equal(prepare('ACTION2',3,2).issued.predicted,undefined);
  }
});
