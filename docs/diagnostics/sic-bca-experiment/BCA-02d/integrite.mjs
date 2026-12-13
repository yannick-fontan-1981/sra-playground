// Adversarial protocol checks. No proposal is ever sent to a game.
import assert from 'node:assert/strict';
import {packets} from '../BCA-02b/flux.mjs';
import {id} from '../BCA-02b/indices.mjs';
import {veille} from './veille.mjs';
import {horizons} from './prevision.mjs';

const counts={initial:0,dispatch:0,returned:0};
for(const variant of ['A','B']) {
  const url=new URL('../BCA-02/recus/'+variant+'-all.jsonl.gz',import.meta.url);
  let original,mutated,prediction,seal,limit=0;
  for await(const {rows,xy} of packets(url)) {
    if(!original) {
      original=veille(rows);
      mutated=veille(rows);
      rows[0].fill(99);
      assert.throws(()=>mutated.returned(rows),/Missing command/);
      counts.initial++;
    } else if(xy) {
      const pre=original.before();
      assert.deepEqual(mutated.before(),pre);
      const exposed=mutated.before();
      exposed.plan.facts.length=0;
      exposed.action.kind='override';
      exposed.candidates.length=0;
      assert.deepEqual(mutated.before(),pre);
      if(limit===5) assert.equal(horizons(pre),null);
      prediction={pre,send:original.sent(xy)};
      seal=id(prediction);
      const copy=mutated.sent(xy);
      assert.deepEqual(copy,prediction.send);
      xy.fill(99);
      copy.xy.fill(99);
      copy.forecast.prediction.xy.fill(99);
      assert.throws(()=>mutated.before(),/Missing return/);
      assert.throws(()=>mutated.sent(xy),/Missing return/);
      counts.dispatch++;
    } else {
      const out=original.returned(rows);
      const check=mutated.returned(rows);
      assert.deepEqual(check,out);
      check.outcome.facts.length=0;
      rows[0].fill(99);
      assert.throws(()=>mutated.returned(rows),/Missing command/);
      assert.deepEqual(mutated.before(),original.before());
      assert.equal(id(prediction),seal);
      limit++; counts.returned++;
    }
  }
  assert.equal(limit,55);
}
assert.deepEqual(counts,{initial:2,dispatch:110,returned:110});
console.log('OK · copies défensives, envois et retours uniques, 110 prévisions scellées');
