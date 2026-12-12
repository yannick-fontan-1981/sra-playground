// Optional input to the joint projection. No solver or viewer imports this file.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,address} from '../../../../../scripts/sic-exact-field-catalogue.mjs';
import {withLotTwoCampaigns,checkLotTwoProjection} from '../../campaign-3/common-integration/import-reviews.mjs';
export {checkLotTwoProjection};

const root='docs/diagnostics/sic-clarity-lot-2/campaign-4/';
const ref=/^:epoch:(\d+):revision:(\d+):frame:([0-9a-f]{16})$/;
const digest=/^[a-f0-9]{64}$/;
export function withFourthCampaign(base,override){
  const joint=withLotTwoCampaigns(base);
  const {records,sources,lotTwoSignatures:signatures}=joint;
  const get=name=>{
    const path=root+name, bytes=readFileSync(path);
    sources[path]=hash(bytes);
    return JSON.parse(bytes);
  };
  const signed=get('admissions.json'), archives=get('sources.json').archives;
  const catalogue=override??get('common-integration/catalogue.json');
  assert.equal(hash(JSON.stringify(catalogue)),signed.catalogueSha256,'C4 reviewed evidence changed');
  assert.deepEqual(catalogue.renewals,signed.renewals);
  const replacements=new Map();
  for(const [g,n,f,old,current] of catalogue.renewals){
    const key=address(g,n,f);
    assert.ok(!replacements.has(key) && old!==current && digest.test(old) && digest.test(current),key);
    if(signatures.has(key))assert.equal(signatures.get(key),old,key+' stale certificate');
    assert.ok(records.get(key)?.every(r=>r.lot===2),key+' foreign or missing review');
    replacements.set(key,current);
    signatures.set(key,current);
  }
  const approved=new Map(signed.accepted.map(([g,n,f,s])=>[address(g,n,f),s]));
  assert.equal(approved.size,signed.accepted.length);
  for(const row of catalogue.certificates){
    const {game,sequence,channel,level,sourceSha}=row;
    const key=address(game,sequence,channel), signature=approved.get(key);
    assert.ok(signature && digest.test(signature) && digest.test(row.composedHash) && digest.test(row.legacyHash),key);
    assert.notEqual(row.legacyHash,row.composedHash,key);
    assert.ok(archives.some(a=>a.source===sourceSha && a.games.includes(game)),key+' source');
    assert.ok((records.get(key)??[]).every(r=>r.lot===2),key+' shared scope');
    if(signatures.has(key))assert.equal(replacements.get(key),signature,key+' unreviewed replacement');
    const start=ref.exec(row.before);
    assert.ok(start && +start[1]===level && start[3]===row.beforeHash.slice(0,16),key+' prior');
    if(channel==='result'){
      const end=ref.exec(row.after);
      assert.ok(end && +end[2]===+start[2]+1 && [level,level+1].includes(+end[1])
        && end[3]===row.afterHash.slice(0,16),key+' return');
    }
    records.set(key,[{...row,lot:2,file:root+'common-integration/catalogue.json',reviewId:key}]);
    signatures.set(key,signature);
    approved.delete(key);
  }
  assert.equal(approved.size,0);
  return joint;
}
