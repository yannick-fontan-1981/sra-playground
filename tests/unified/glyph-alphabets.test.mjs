import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {catalog,lens} from '../../scripts/unified/glyph-alphabets.mjs';
import {archive,run,totals} from '../../scripts/unified/glyph-variations.mjs';

const a=archive(),items=catalog(a.forms);
test('bijections must be distinct and reversible on both skin and arguments',()=>{
  assert.equal(items.length,72);
  assert.equal(new Set(items.map(k=>digest(k.pairs))).size,items.length);
  const s=a.visible.get(a.start);
  const view=lens(items[0]).render(s,0,0);
  assert.deepEqual(s.frame,view.frame);
  for(const i of [27,52]){
    const z=lens(items[i]).render(s,0,0);
    assert.notEqual(digest(z.frame),digest(s.frame));
    assert.deepEqual(z.availableActionIds,s.availableActionIds);
    assert.equal(lens(items[i]).render(s,0,1),s);
  }
  const bad=structuredClone(items[2]);
  bad.pairs[0][1]=bad.pairs[1][1];
  assert.throws(()=>lens(bad));
});
test('a new alphabet cannot supply information about the direction of a transfer',()=>{
  const ref=read(evidence+'U185a-variations.json.gz');
  assert.equal(digest(items),digest(ref.alphabets));
  assert.equal(digest(a.rows),ref.archive);
  assert.deepEqual(totals(ref.scores),ref.summary);
  for(const i of [0,26,61]){
    const r=run(a,items[i]);
    assert.deepEqual(JSON.parse(JSON.stringify(r)),ref.scores[i]);
    assert.equal(r.entries[2].hypotheses[0].verified,true);
    assert.equal(r.entries[5].survivors,3);
    assert.deepEqual(r.entries[5].effects,[[null,null]]);
    if(r.won)assert.deepEqual(r.entries[6].effects,items[i].flip?[[6,-6]]:[[-6,6]]);
  }
});

test('the same measured total keeps alternatives live after a useful but fallible visual generalisation',()=>{
  const a2=read(evidence+'U186a-variations.json.gz');
  const b=read(evidence+'U185a-variations.json.gz');
  assert.deepEqual(a2.alphabets,b.alphabets);
  assert.equal(a2.archive,b.archive);
  for(const i of [12,58,61]){
    const r=run(a,items[i],{separate:true});
    assert.deepEqual(JSON.parse(JSON.stringify(r)),a2.scores[i]);
    const probe=r.entries[6];
    assert.equal(probe.sample,3);
    assert.equal(probe.survivors,1);
    assert.equal(probe.rivals.length,1);
    assert.equal(probe.rivals[0].verified,i===58);
    assert.deepEqual(probe.effects,items[i].flip?[[6,-6]]:[[-6,6]]);
    assert.equal(r.won,true);
    assert.equal(r.forecasts,r.correct);
    if(i===12){
      assert.deepEqual(probe.conditional,b.scores[i].entries[6].prediction);
      assert.notDeepEqual(probe.conditional,probe.actual);
    }
  }
});
