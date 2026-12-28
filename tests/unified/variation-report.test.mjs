import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {packet,render} from '../../scripts/unified/variation-report.mjs';

test('the offline report retains both sides, each distinct proposal and its separate controls',()=>{
  const data=packet(),html=render(data);
  const embedded=html.split('<script id="dataset" type="application/json">')[1].split('</script>')[0];
  assert.deepEqual(JSON.parse(embedded),data);
  assert.equal(data.bindings.length,214);
  assert.equal(data.stats.all.pairings,428**2);
  for(const [k,list] of Object.entries(data.variants))if(list.length){
    assert.equal(list.length,100);
    assert.equal(new Set(list.map(t=>t.id)).size,list.length);
    assert(list.every(t=>t.axis===+k&&t.model&&t.principle&&data.structures[t.bits].record.length===4));
  }
  new Script(html.split('<script>')[1].split('</script>')[0]);
  assert(!html.includes('/*records*/'));
  assert(!html.includes('/*selected*/'));
  const {blocks,summary}=data.selection;
  assert.equal(blocks.reduce((n,t)=>n+t.codes.length,0),360000);
  assert.equal(summary.stats.retained,360000);
  assert.equal(blocks.at(-1).start+blocks.at(-1).codes.length,360000);
  assert(html.includes('Transmission figée'));
  assert(html.includes('Contre-exemple à rechercher'));
  assert(!html.includes('<script src='));
});
test('text from a card cannot close the data element in the report',()=>{
  const report=render({unsafe:'</script><script>malicious()</script>'});
  assert(!report.includes('<script>malicious()'));
});
