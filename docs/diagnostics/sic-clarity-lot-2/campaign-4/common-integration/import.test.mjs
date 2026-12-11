import {twelfthRegistry} from '../../campaign-13/import-reviews.mjs';
import {eleventhRegistry} from '../../campaign-12/import-reviews.mjs';
import {tenthRegistry} from '../../campaign-11/import-reviews.mjs';
import {ninthRegistry} from '../../campaign-10/import-reviews.mjs';
import {eighthRegistry} from '../../campaign-9/import-reviews.mjs';
import {seventhRegistry} from '../../campaign-8/import-reviews.mjs';
import {sixthRegistry} from '../../campaign-7/import-reviews.mjs';
import {fifthRegistry} from '../../campaign-6/import-reviews.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFieldReviews} from '../../../../../scripts/sic-exact-field-catalogue.mjs';
import {withFourthCampaign,checkLotTwoProjection} from './import-reviews.mjs';

const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)));
const initial=readFieldReviews(), result=withFourthCampaign(initial);
const native=fifthRegistry(sixthRegistry(seventhRegistry(eighthRegistry(ninthRegistry(tenthRegistry(eleventhRegistry(twelfthRegistry(read('../../../../../src/sic/exact-field-reviews.json')))))))));
const catalogue=read('./catalogue.json');
test('Every C4 opinion and renewal follows earlier reviews without altering the other lots',()=>{
  for(const [key,token] of result.lotTwoSignatures){
    const [game,n,f]=key.split('/');
    assert.equal(native[game][f][Number(n)-1],token,key);
  }
  for(const [key,rows] of initial.records)
    if(!result.lotTwoSignatures.has(key))assert.equal(result.records.get(key),rows,key);
  for(const row of catalogue.certificates){
    const key=[row.game,row.sequence,row.channel].join('/');
    assert.equal(result.records.get(key)[0].composedHash,row.composedHash,key);
  }
});
test('A mismatching board, approval, or later projection cannot silently replace a review',()=>{
  for(const field of ['afterHash','before','composedHash']){
    const copy=structuredClone(catalogue);
    copy.certificates.find(row=>row.channel==='result')[field]='0'.repeat(64);
    assert.throws(()=>withFourthCampaign(initial,copy),/reviewed evidence changed/);
  }
  const [game,n,field]=result.lotTwoSignatures.keys().next().value.split('/');
  assert.throws(()=>checkLotTwoProjection(result,{proof:[{game,sequence:Number(n),field,signature:'0'.repeat(64)}],
    summaries:{[game]:{}}}),/native signature/);
});
