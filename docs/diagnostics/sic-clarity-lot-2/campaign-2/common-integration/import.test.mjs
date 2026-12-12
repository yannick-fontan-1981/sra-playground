import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {address,hash,readFieldReviews} from '../../../../../scripts/sic-exact-field-catalogue.mjs';
import {withLotTwoReviews} from './import-reviews.mjs';
const base=readFieldReviews();
const doc=JSON.parse(readFileSync(new URL('../validated.json',import.meta.url)));
const get=(catalogue,g,n,k)=>catalogue.records.get(address(g,n,k));
test('signed review imports remain separate from the v382 catalogue and from pending fields',()=>{
  const next=withLotTwoReviews(base);
  for(const g of doc.games)for(const r of g.fields){
    const rows=get(next,g.code,r.sequence,r.field);
    assert.equal(rows.length,1);
    assert.equal(rows[0].composedHash,hash(r.composed));
    assert.equal(rows[0].legacyHash,hash(r.legacy??''));
    assert.equal(rows[0].before,r.before);
    assert.equal(rows[0].after,r.after);
  }
  assert.equal(get(base,'R11L',42,'reason'),undefined);
  assert.equal(get(next,'R11L',42,'reason')[0].composedHash,
    hash(doc.games.find(x=>x.code==='R11L').fields.find(x=>x.sequence===42 && x.field==='reason').composed));
  assert.equal(get(next,'R11L',42,'result'),get(base,'R11L',42,'result'));
  for(const [g,n,k] of [['R11L',52,'result'],['RE86',419,'result'],['SS07',416,'expectation'],['CATR',54,'result'],['KLOT',1,'reason']])
    assert.equal(get(next,g,n,k),get(base,g,n,k));
  assert.equal(get(next,'SNAR',106,'result')[0].sourceSha,doc.sources.SNAR.source);
});
test('a changed proof or an overlapping lot cannot silently replace a decision',()=>{
  const swapped=structuredClone(doc);
  swapped.games[0].fields[0].before=swapped.games[0].fields.at(-1).before;
  assert.throws(()=>withLotTwoReviews(base,JSON.stringify(swapped)+'\n'),/ledger changed/);
  const records=new Map(base.records);
  records.set(address('SNAR',158,'result'),[{lot:5}]);
  assert.throws(()=>withLotTwoReviews({...base,records}),/conflicts/);
});
