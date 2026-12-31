import {test} from 'node:test';
import assert from 'node:assert/strict';
import {schedule,duration,lanes} from '../../scripts/unified/history-reserve.mjs';
import {rate} from '../../scripts/unified/history-confirm.mjs';
import {unit} from '../../scripts/unified/history-population.mjs';
import {openings} from '../../scripts/unified/history-world.mjs';

test('all comparison arms use the same rules, starting observations and budgets',()=>{
  for(let d=6;d<=9;d++){
    const a=schedule(d);
    assert.equal(a.length,31);
    assert.equal(new Set(a.map(t=>t.law)).size,31);
    assert.equal(a.filter(t=>t.kind==='unseen').length,13);
    assert.equal(a.filter(t=>t.kind==='exposed').length,2);
    assert.equal(a.filter(t=>t.kind==='shift').length,2);
    for(const lane of lanes)for(const {law}of a){
      const lengths=law.split('/').map(t=>t.length);
      const minimum=Array.from({length:d},(_,i)=>lengths[i%lengths.length]).reduce((a,b)=>a+b,0);
      assert(minimum<=duration(d,lane));
    }
  }
});

test('the examiner checks perspective on the previous opening before a new draw',()=>{
  const w=unit(openings()[0],'exposed','dev',[]);
  const t=schedule(w.d).filter(x=>x.kind==='known');
  const a=rate(w,t[2],'room','full',true);
  const b=rate(w,t[1],'room','full',true);
  assert.deepEqual(a.log[0].before,b.log[0].before);
  assert(a.hit&&a.claims>0&&a.claims===a.right);
  assert.equal(b.periods.length,0);
});
