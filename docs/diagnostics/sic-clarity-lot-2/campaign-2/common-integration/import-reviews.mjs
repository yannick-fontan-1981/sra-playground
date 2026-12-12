// Adapter for the next joint projection, after the five original imports.
// Produces catalogue entries only. build-sic-exact-field-reviews must still
// bind the native choice, the receipt and the exact text on the new source.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {address,hash} from '../../../../../scripts/sic-exact-field-catalogue.mjs';

const file='docs/diagnostics/sic-clarity-lot-2/campaign-2/validated.json';
const pinned='a9febdf94bc6bd8e59ef2c39dc018583a4ddccd1d21f1257b7419c0047feeea6';
const ref=/^:epoch:\d+:revision:\d+:frame:[0-9a-f]{16}$/;
export function withLotTwoReviews(catalogue,bytes=readFileSync(file)){
  assert.equal(hash(bytes),pinned,'review ledger changed');
  const {games,sources,archives}=JSON.parse(bytes);
  const records=new Map(catalogue.records), seen=new Set();
  for(const {code:game,fields} of games){
    const {source:sourceSha,artifact,run,targets}=sources[game];
    assert.ok(archives.some(a=>a.source===sourceSha && a.artifact===artifact && a.run===run && a.games.includes(game)));
    for(const f of fields){
      const {level,sequence,field:channel,legacy,composed,before,after,criterion}=f;
      const key=address(game,sequence,channel);
      assert.ok(!seen.has(key) && targets.includes(sequence) && level>=1,key);
      assert.ok(['reason','expectation','result'].includes(channel) && criterion,key);
      assert.match(before,ref);
      if(channel==='result'){assert.match(after,ref);assert.notEqual(before,after);}
      else assert.equal(after,undefined);
      assert.ok(legacy!==composed && composed.trim() && /^[a-f0-9]{64}$/.test(f.exactFieldDigest),key);
      const old=records.get(key)??[];
      assert.ok(old.every(x=>x.lot===2),key+' conflicts with a different lot');
      const item={lot:2,file,sourceSha,game,level,sequence,channel,criterion,before,after,
        composedHash:hash(composed),legacyHash:hash(legacy??''),reviewId:key};
      records.set(key,[item]);
      seen.add(key);
    }
  }
  return {...catalogue,records,sources:{...catalogue.sources,[file]:pinned}};
}
