import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {file} from '../../scripts/unified/rescue-verdict.mjs';
import {comparable,profiles} from '../../scripts/unified/handover-probe.mjs';

const records=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
const joined=read(file).items.map(({result:r})=>[r,records.find(x=>x.code===r.code)]);

test('the diagnostic is restricted to a cold loss at the very same public opening',()=>{
  const rows=joined.filter(([f,h])=>comparable(f,h));
  assert.equal(rows.length,1);
  const [f,h]=rows[0],slot=comparable(f,h);
  assert.equal(slot.agreed,15);
  assert.equal(slot.lastCredit,7);
  assert.equal(slot.n,19);
  assert.equal(slot.m,19);
  assert(!comparable({...f,hand:{...f.hand,used:1}},h));
  assert(!comparable({...f,won:h.won},h));
  const other=structuredClone(h);other.steps[slot.m-1].after='different';
  assert(!comparable(f,other));
});
test('an observed disagreement is an absolute barrier to any cross-fed return',()=>{
  const [f,h]=joined.find(([f,h])=>comparable(f,h));
  const other=structuredClone(h);
  other.steps[0].point={x:0,y:0};
  const slot=comparable(f,other);
  assert.equal(slot.agreed,0);assert.equal(slot.lastCredit,0);
  for(const p of Object.values(profiles))if(p.path!=='original')
    assert(['lastCredit','agreed',undefined].includes(p.feed));
});
