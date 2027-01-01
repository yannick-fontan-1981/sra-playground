import test from 'node:test';
import assert from 'node:assert/strict';
import {receiveMotion} from '../../scripts/unified/motion-receiver.mjs';
import {frozenBatch} from '../../scripts/unified/open-batches.mjs';

class Relative{
  confirmed=new Map();
  setup(tones){if(tones)this.scene={tones}}
}
const message={population:[3,9],effects:[{sign:9,initial:1,final:0,area:null,chain:null,range:null}]};
function trial(style,tones,known){
  const r=new Relative();
  if(known)r.confirmed.set(9,known);
  const observation=receiveMotion({inferences:{probes:[r]}},{style,message});
  r.setup(tones);
  assert.equal(r.setup,Relative.prototype.setup);
  return {r,observation};
}
test('a receiving process must first read a matching population, and can decline a living transfer',()=>{
  const v=trial('retained',[9,3]);
  assert.equal(v.r.confirmed.get(9).permute,true);
  assert.equal(v.observation.checks,5);
  assert.equal(v.observation.branches,1);
  assert.deepEqual(trial('direct',[3,9]).r.confirmed,v.r.confirmed);
  const w=trial('vetoed',[3,9]);
  assert.deepEqual(w.observation.applicable,v.observation.applicable);
  assert.equal(w.r.confirmed.size,0);
  assert.equal(trial('simple',[3,9]).r.confirmed.get(9).translation,true);
  const absent=trial('retained',undefined);
  absent.r.setup([3,9]);
  assert.equal(absent.r.confirmed.size,0);
  assert.equal(trial('retained',[3,8]).r.confirmed.size,0);
  assert.equal(trial('retained',[3,9],{local:true}).r.confirmed.get(9).local,true);
});
test('a diagnostic restriction cannot add a game, apply twice or silently reorder the open registry',()=>{
  for(const codes of [[],['not-an-opening'],['SS02','SS02'],['SS04','SS02']])
    assert.throws(()=>frozenBatch('unused',['model'],codes),{code:'ERR_ASSERTION'});
});