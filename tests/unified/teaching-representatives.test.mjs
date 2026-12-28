import test from 'node:test';
import assert from 'node:assert/strict';
import {file,nominate} from '../../scripts/unified/test-representatives.mjs';
import {read,matchSet} from '../../scripts/unified/harness.mjs';
import {successes} from '../../scripts/unified/success-contrasts.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

test('never introduce the demonstrated address into the natural point vocabulary',()=>{
  const full=Array.from({length:10},()=>Array(12).fill(0));
  assert.deepEqual(nominate(scan(full),[2,4]),{method:'absent'});
  for(let i=1;i<=4;i++)for(let j=1;j<=4;j++)full[i][j]=1;
  const s=scan(full);
  assert.deepEqual(nominate(s,[4,4]),{method:'component',p:[2,2]});
  assert.deepEqual(nominate(s,[7,9]),{method:'nearest',p:[2,2]});
});
test('new substitutions include a before observation and a verified return',()=>{
  const raw=read(file);
  matchSet(raw,successes);
  assert.equal(raw.reduce((n,t)=>n+t.costs.paid,0),2950);
  const rows=raw.flatMap(t=>t.cases);
  assert.equal(rows.length,51);
  for(const t of rows){
    assert.equal(t.base,t.proof.restored);
    assert.equal(t.base,t.proof.history[0].before);
    assert.equal(t.proof.history[0].cmd.action,6);
  }
});
