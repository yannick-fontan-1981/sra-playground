import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import reviews from '../../../../src/sic/exact-field-lot4-reviews.json' with { type: 'json' };
import ordinary from '../../../../src/sic/exact-field-lot4-ordinary.json' with { type: 'json' };
const json=file=>JSON.parse(readFileSync(file,'utf8'));
for(const [game,expected] of Object.entries(reviews)) {
  const browser=json('/tmp/p12/'+game+'-ordinary.json');
  const native=json('/tmp/p12/native.jsonl.'+game+'.json');
  assert.ok(browser.verified && browser.absent===0 && browser.lost===0 && browser.otherPrewritten===0);
  assert.equal(browser.rows.length,native.length);
  const checked=[0,0,0];
  for(const [i,row] of browser.rows.entries()) {
    for(const [k,span] of row.fields.entries()) {
      const field=span.field, data=native[i].result[k];
      const stamp=expected[field][i], at=game+' A'+(i+1)+' '+field;
      assert.equal(data.field,field);
      if (!stamp) {
        assert.equal(span.text,'Prewritten explanation · '+data.legacy,at);
        assert.ok(span.orange,at);
        continue;
      }
      const signed=data.candidates.find(c=>c.digest===stamp);
      assert.ok(signed,at);
      assert.equal(signed.visible,'composed_qualified',at);
      assert.ok(span.composed && span.text!==data.legacy,at);
      assert.equal(span.text,signed.text,at);
      assert.equal(span.variant,'exact-'+(ordinary[stamp]??stamp),at);
      checked[k]++;
    }
  }
  console.log('CHECKED '+JSON.stringify({game,checked,counts:browser.counts,proofs:browser.proofs.length,links:browser.links.length,actions:browser.actionCounts,chromium:browser.chromium}));
}
