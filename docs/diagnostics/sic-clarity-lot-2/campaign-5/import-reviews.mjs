// For the coordinated projection. No solver, search rule or UI color changes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,address} from '../../../../scripts/sic-exact-field-catalogue.mjs';
import {withFourthCampaign,checkLotTwoProjection} from '../campaign-4/common-integration/import-reviews.mjs';
export {checkLotTwoProjection};

const file='docs/diagnostics/sic-clarity-lot-2/campaign-5/verdicts.json';
const digest='5cc188fd29b6ddd6634b7be2858044499fec679e67083789f5c85ad10d23859c';

export function withFifthCampaign(base,bytes=readFileSync(file)) {
  assert.equal(hash(bytes),digest,'C5 opinions or evidence changed');
  const joint=withFourthCampaign(base);
  const {records,sources,lotTwoSignatures}=joint;
  const archives=JSON.parse(readFileSync(new URL('../campaign-4/sources.json',import.meta.url))).archives;
  sources[file]=digest;
  for(const item of JSON.parse(bytes)){
    const {game,sequence,level,channel,sourceSha,artifact,signature,before,beforeHash,after,afterHash}=item;
    const k=address(game,sequence,channel);
    assert.ok(!records.has(k) && !lotTwoSignatures.has(k),k+' previously reviewed');
    assert.ok(archives.some(a=>a.games.includes(game) && a.source===sourceSha && a.artifact===artifact),k);
    assert.match(signature,/^[a-f0-9]{64}$/);
    assert.equal(hash(item.legacy),item.legacyHash,k);
    assert.equal(hash(item.composed),item.composedHash,k);
    assert.notEqual(item.legacyHash,item.composedHash);
    const ref=/^:epoch:(\d+):revision:(\d+):frame:([a-f0-9]{16})$/;
    const start=ref.exec(before);
    assert.ok(start && Number(start[1])===level && start[3]===beforeHash.slice(0,16),k);
    if(channel==='result'){
      const end=ref.exec(after);
      assert.ok(end && Number(end[1])===level && Number(end[2])===Number(start[2])+1 && end[3]===afterHash.slice(0,16),k);
    } else assert.ok(!after && !afterHash,k);
    records.set(k,[{...item,lot:2,file,reviewId:k}]);
    lotTwoSignatures.set(k,signature);
  }
  return joint;
}
