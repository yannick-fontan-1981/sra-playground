import test from 'node:test';
import assert from 'node:assert/strict';
import { replicate } from '../../scripts/unified/crosscheck.mjs';
import { assess } from '../../scripts/unified/reacquired.mjs';
import { digest } from '../../scripts/unified/harness.mjs';

function run(code,symbol,won){
  const steps=[{level:1,action:symbol}],hash=digest(steps);
  return {code,levels:1,policy:'same',view:'native',hash,physical:hash,audit:hash,
    steps,cost:[1],won,finished:!!won,seed:0,opening:'first'};
}
test('replication excludes timing and detects either a decision or physical command substitution',()=>{
  const a=run('A',1,1);
  assert.equal(replicate(a,{...a,ms:13}).actions,1);
  for(const field of ['physical','hash','audit','seed','cost','won','separation','policy'])
    assert.throws(()=>replicate(a,{...a,[field]:digest(field)}));
  assert.throws(()=>replicate({...a,physical:undefined},{...a,physical:undefined}));
});
test('equal aggregate scores can hide opposite dependencies under matched interventions',()=>{
  const matrix=[[0,0,0,1],[0,1,1,1]];
  const data=[1,2,3,4].map((k,i)=>({policy:String(k),fingerprint:'one',sources:['one'],
    rows:matrix.map((v,j)=>run(String(j),k,v[i]))}));
  const result=assess(data,['left','right']);
  assert.deepEqual(result.interaction,{wins:0,levels:0,gestures:0});
  assert.deepEqual(result.jointWins,['0']);
  assert.deepEqual(result.effects.map(e=>e.wins),[1,-1]);
  assert.deepEqual(result.differences.at(-1).newWins,['0','1']);
  data[2].fingerprint='two';
  assert.throws(()=>assess(data,['left','right']));
});
