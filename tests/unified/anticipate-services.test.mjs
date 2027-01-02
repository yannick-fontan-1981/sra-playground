import {test} from 'node:test';
import assert from 'node:assert/strict';
import {anticipate,interaction} from '../../src/gsa/knowledge/common/anticipate-services.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {openings} from '../../scripts/unified/relational/anticipation-openings.mjs';
import {versioned,digest} from '../../scripts/unified/relational/anticipation-log.mjs';
import {initial} from '../../scripts/unified/relational/anticipation-initial.mjs';

test('phase zero reader contains no transition, outcome generator or examiner annex',()=>{
  const {record}=versioned(initial);
  assert.equal(record.manifest.seal,'366b70d75fa49c26c001dfc56567d61046da2356f71b301092fe71889aaca997');
  assert(record.manifest.listing.every(([path])=>path==='scripts/unified/relational/anticipation-seat.mjs'||
    (path.startsWith('src/')&&!path.includes('service-projection'))));
  for(const [i,{prefix,forecast}] of record.answers.entries()){
    const input=openings()[i];
    assert.equal(prefix,digest(input));
    assert.equal(digest(anticipate(input,initialEffort())),digest(forecast));
    assert.equal(forecast.charge.spent.search,0);
    assert.equal(forecast.charge.spent.probes,0);
    assert.deepEqual(forecast.charge.calls.map(t=>t.term),['reasoning.optimize.lex']);
  }
});

test('one lifetime moves an advance claim from necessary protection to refusal',()=>{
  const [a,b,c]=openings().map(t=>anticipate(t,initialEffort()));
  assert.deepEqual(a.choose,[11,95]);
  assert.equal(a.tested.find(t=>t.strict).order,'forward');
  assert.equal(b.choose,null);
  assert.equal(b.open,'no-supported-order');
  assert.equal(c.open,'conditional');
  assert.equal(c.tested.find(t=>t.pair[0]===11).interaction.sign,'open');
  assert.equal(a.tested.find(t=>t.pair[0]===64).strict,false);
});

test('cost and public scope change a contract judgment, never manufacture a new reading',()=>{
  const [x]=openings();
  x.deadline--;
  assert.equal(anticipate(x,initialEffort()).choose,null);
  const ignored=anticipate(x,initialEffort(),{receiptOff:true});
  assert.deepEqual(ignored.choose,[11,95]);
  x.deadline++;
  x.catalog.reverse();
  assert.deepEqual(anticipate(x,initialEffort()).choose,[11,95]);
  x.catalog.find(t=>t.id===11).gives[0].scope++;
  assert.equal(anticipate(x,initialEffort()).choose,null);
  assert.equal(anticipate(x,{...initialEffort(),edges:0}).open,'budget');
  assert.equal(anticipate(x,initialEffort(),{limit:2}).open,'capacity');
});

test('a signed interaction can be positive when net outcome is lower',()=>{
  const intervals=[[2,2],[0,0],[0,0],[1,1]];
  assert.equal(interaction(intervals).min,3);
  assert.equal(interaction([[0,0],[0,1],[0,0],[1,1]]).sign,'open');
});
