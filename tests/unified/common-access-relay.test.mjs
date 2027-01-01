import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,verdict,summarize} from '../../scripts/unified/access-relay-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';
test('a cold relay needs both observations and reproduces the entire reference course',()=>{
  const data=read(asset),result=verdict(data),v=result.summary;
  assert.deepEqual(result,data.report);
  assert.equal(result.interaction,5);
  for(const a of ['joint','direct']){
    assert(v[a].repeat&&v[a].unchangedFromH);
    assert.deepEqual([v[a].from,v[a].to,v[a].steps],[2,6,444]);
    assert.equal(v[a].firstQuestion,95);assert.equal(v[a].firstGesture,96);
    assert.deepEqual(v[a].signals.first,{at:95,marks:2,gates:1,substrates:20});
    assert.deepEqual(v[a].signals.material,{matched:16,different:0,changed:16,absent:0,first:105});
    assert.deepEqual(v[a].signals.passage,{matched:304,different:0,changed:4,absent:4,first:175});
  }
  for(const a of ['material','passage','silent','marks']){
    assert.equal(v[a].won,3);assert.equal(v[a].steps,190);
    assert.equal(v[a].firstGesture,null);assert(v[a].repeat);
  }
  const t=data.items.find(i=>i.arm==='joint').result;
  t.history.stats.received.usage[0].material.changed=1;
  assert.throws(()=>summarize(t,'joint',t.retention.claims.relation));
});