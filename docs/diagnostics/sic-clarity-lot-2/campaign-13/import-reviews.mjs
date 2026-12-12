import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,address} from '../../../../scripts/sic-exact-field-catalogue.mjs';
import {withTwelfthCampaign,checkLotTwoProjection} from '../campaign-12/import-reviews.mjs';
export {checkLotTwoProjection};

const file='docs/diagnostics/sic-clarity-lot-2/campaign-13/verdicts.json';
const digest='ca919395e67c3cbb05c153ba7add441872d9e7d4728f4dd619e0aa95050b32f3';
const parent='294c0209a43a144d2a269f42d2ad9a4e0ca9007c508727e927683f11dcf45803';
function read(bytes){
  assert.equal(hash(bytes),digest,'C13 opinions or evidence changed');
  const changes=JSON.parse(bytes);
  // The prior display fixes the scope independently of the new editorial decisions.
  const {doubleOrange}=JSON.parse(readFileSync(new URL('../campaign-12/checks/proofs.json',import.meta.url))).display;
  const target=new Set();
  const selection=doubleOrange.filter(r=>r.decisive || (r.game==='COLM' && r.sequence===56) || (r.game==='BP35' && r.sequence===311));
  assert.equal(selection.filter(r=>r.decisive).length,53);
  for(const {game,sequence,fields} of selection){
    assert.equal(fields.length,2);
    for(const field of fields)target.add(address(game,sequence,field));
  }
  assert.equal(target.size,110);
  for(const {game,sequence,channel} of changes){
    const key=address(game,sequence,channel);
    assert.ok(target.delete(key),key+' duplicate or outside the C12 orange pairs');
  }
  assert.equal(target.size,0,'missing C13 field');
  return changes;
}

import { exactParentRegistries } from '../../../../scripts/sic-exact-parent-registry.mjs';
export function frozenThirteenth(installed) {
  if (hash(JSON.stringify(installed)+'\n') === 'b8b658e4589453e9ff9391fde246149d60c93fdbcecb387cef4ed9819963ab40') return installed;
  return exactParentRegistries(installed).lot2;
}
// Project only the authenticated lot 2 parent before rolling back a campaign.
export function twelfthRegistry(installed){
  const previous=structuredClone(frozenThirteenth(installed));
  const changes=read(readFileSync(file));
  for(const {game,sequence,channel,signature,previous:old} of changes){
    const tokens=previous[game][channel];
    assert.equal(tokens[sequence-1],signature,address(game,sequence,channel));
    tokens[sequence-1]=old;
  }
  // A first signature beyond a sparse array's old tail creates null slots.
  // Remove those slots only after checking every changed token.
  for(const {game,channel,priorLength} of changes){
    const values=previous[game][channel];
    assert.ok(values.length>=priorLength && values.slice(priorLength).every(v=>v===null));
    values.length=priorLength;
  }
  assert.equal(hash(JSON.stringify(previous)+'\n'),parent);
  return previous;
}

export function withThirteenthCampaign(base,bytes=readFileSync(file)){
  const changes=read(bytes);
  const joint=withTwelfthCampaign(base);
  const {records,sources,lotTwoSignatures}=joint;
  const archives=JSON.parse(readFileSync(new URL('../campaign-4/sources.json',import.meta.url))).archives;
  sources[file]=digest;
  for(const item of changes){
    const {game,sequence,channel,previous,signature,beforeHash,before,level,after,afterHash,sourceSha,artifact}=item;
    const k=address(game,sequence,channel);
    assert.equal(previous,null,k+' C13 only adds missing fields');
    assert.ok(!lotTwoSignatures.has(k),k+' prior admission');
    assert.ok(archives.some(a=>a.games.includes(game)&&a.source===sourceSha&&a.artifact===artifact),k);
    const pattern=/^:epoch:(\d+):revision:(\d+):frame:([0-9a-f]{16})$/;
    const start=pattern.exec(before);
    assert.match(beforeHash,/^[a-f0-9]{64}$/,k);
    assert.ok(start && Number(start[1])===level && Number(start[2])===sequence && start[3]===beforeHash.slice(0,16),k);
    if(channel==='result'){
      const end=pattern.exec(after);
      assert.match(afterHash,/^[a-f0-9]{64}$/,k);
      assert.ok(end && end[1]===start[1] && Number(end[2])===Number(start[2])+1 && end[3]===afterHash.slice(0,16),k);
      assert.match(item.animationHash,/^[a-f0-9]{64}$/);
    }else assert.ok(!after && !afterHash && !item.animationHash);
    assert.ok(!records.has(k)||records.get(k).every(r=>r.lot===2),k+' foreign review');
    assert.match(signature,/^[a-f0-9]{64}$/);
    assert.notEqual(item.composedHash,item.legacyHash);
    assert.notEqual(signature,previous);
    records.set(k,[{...item,lot:2,file,reviewId:k,...(channel!=='result'?{projection:'plan'}:{})}]);
    lotTwoSignatures.set(k,signature);
  }
  return joint;
}
