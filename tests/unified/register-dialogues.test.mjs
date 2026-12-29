import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dialogue,terminal,batch} from '../../scripts/unified/register-dialogues.mjs';
const data=JSON.parse(readFileSync('docs/unified/evidence/U339a-dialogues.json'));

test('edits use public coordinates even for two indistinguishable delete targets',()=>{
  for(const mixed of [false,true]){
    const device=terminal(3,1,mixed);
    assert.equal(dialogue(device,[0,0],'unit').verified,4);
    const wrong={...device,image:word=>{
      const {hits,scene}=device.image(word);
      if(word.length===2)for(const k of hits.keys())hits.set(k,0);
      return {scene,hits};
    }};
    assert.equal(dialogue(wrong,[0,0],'unit').reason,'wrongAddress');
  }
});
test('a new occurrence must leave previously measured runs interpretable',()=>{
  for(const mixed of [false,true]){
    const device=terminal(3,1,mixed);
    const trial=dialogue(device,[0,0,1],'unit');
    assert.equal(trial.verified,2);
    assert.equal(trial.reason,'writeRefuted');
    assert(dialogue(device,[0,1,0,0],'unit').complete);
  }
});
test('all incomplete unit trials in this sample are among the delayed introductions',()=>{
  const {groups:g,challenge:q}=data;
  assert.equal(q.total,1664);
  const n=g.fixed.unit.attempts+g.mixed.unit.attempts;
  assert.equal(n,4032);
  for(const group of Object.values(g))for(const row of Object.values(group)){
    const {complete,wrongAddress,wrongButton,writeRefuted,eraseRefuted,abstained}=row;
    assert.equal(complete+wrongAddress+wrongButton+writeRefuted+eraseRefuted+abstained,row.attempts);
  }
  assert.equal(q.total-q.unit,n-g.fixed.unit.complete-g.mixed.unit.complete);
  assert.equal(n-g.fixed.unit.complete-g.mixed.unit.complete,1278);
  assert.equal(batch(2).groups.fixed.unit.complete,96);
});
