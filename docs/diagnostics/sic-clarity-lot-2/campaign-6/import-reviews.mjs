import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,address} from '../../../../scripts/sic-exact-field-catalogue.mjs';
import {withFifthCampaign,checkLotTwoProjection} from '../campaign-5/import-reviews.mjs';
export {checkLotTwoProjection};
const file='docs/diagnostics/sic-clarity-lot-2/campaign-6/verdicts.json';
const digest='3cd62bdff26a756701c62feceea411a7cfcfc394d4da5654b5db29b1f1ac4511';
const original='00cdaec5702ab9c5b15c58e68eacbce8c137ec1dd35e785cfe977b3461be1a73';
function read(bytes){
  assert.equal(hash(bytes),digest,'C6 opinions or evidence changed');
  return JSON.parse(bytes);
}

// For historical checks only. Require both ends of every replacement, then
// compare the whole parent registry, including all other lots, byte for byte.
export function fifthRegistry(installed){
  const previous=structuredClone(installed);
  for(const item of read(readFileSync(file))){
    const {game,sequence,channel,signature}=item;
    const values=previous[game][channel];
    assert.equal(values[sequence-1],signature,address(game,sequence,channel));
    values[sequence-1]=item.previous;
  }
  assert.equal(hash(JSON.stringify(previous)+'\n'),original);
  return previous;
}

export function withSixthCampaign(base,bytes=readFileSync(file)){
  const changes=read(bytes);
  const joint=withFifthCampaign(base);
  const {records,sources,lotTwoSignatures}=joint;
  const seen=new Set();
  sources[file]=digest;
  for(const item of changes){
    const {game,sequence,channel,previous,signature,beforeHash,before,level}=item;
    const k=address(game,sequence,channel);
    assert.ok(!seen.has(k) && ['reason','expectation'].includes(channel),k);
    seen.add(k);
    assert.match(before,new RegExp('^:epoch:'+level+':revision:[0-9]+:frame:'+beforeHash.slice(0,16)+'$'));
    assert.ok(!records.has(k)||records.get(k).every(r=>r.lot===2),k+' foreign review');
    if(lotTwoSignatures.has(k))assert.equal(lotTwoSignatures.get(k),previous,k+' prior signature');
    assert.notEqual(item.composedHash,item.legacyHash);
    assert.notEqual(signature,previous);
    records.set(k,[{...item,lot:2,file,reviewId:k,projection:'plan'}]);
    lotTwoSignatures.set(k,signature);
  }
  return joint;
}
