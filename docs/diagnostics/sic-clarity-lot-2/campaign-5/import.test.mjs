import {twelfthRegistry} from '../campaign-13/import-reviews.mjs';
import {eleventhRegistry} from '../campaign-12/import-reviews.mjs';
import {tenthRegistry} from '../campaign-11/import-reviews.mjs';
import {ninthRegistry} from '../campaign-10/import-reviews.mjs';
import {eighthRegistry} from '../campaign-9/import-reviews.mjs';
import {seventhRegistry} from '../campaign-8/import-reviews.mjs';
import {sixthRegistry} from '../campaign-7/import-reviews.mjs';
import {fifthRegistry} from '../campaign-6/import-reviews.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readFieldReviews } from '../../../../scripts/sic-exact-field-catalogue.mjs';
import { withFifthCampaign } from './import-reviews.mjs';

test('All recorded C5 and prior signatures agree with the compiled registry',()=>{
  const initial=readFieldReviews(), merged=withFifthCampaign(initial);
  const exact=fifthRegistry(sixthRegistry(seventhRegistry(eighthRegistry(ninthRegistry(tenthRegistry(eleventhRegistry(twelfthRegistry(JSON.parse(readFileSync('src/sic/exact-field-reviews.json'))))))))));
  for(const [k,signature] of merged.lotTwoSignatures) {
    const [g,n,f]=k.split('/');
    assert.equal(exact[g][f][n-1],signature,k);
  }
  for(const [k,rows] of initial.records)
    if(!merged.lotTwoSignatures.has(k))assert.equal(merged.records.get(k),rows,k);
});
test('A substituted return or altered opinion cannot be imported',()=>{
  const data=JSON.parse(readFileSync(new URL('verdicts.json',import.meta.url)));
  data[0].after=data[1].after;
  assert.throws(()=>withFifthCampaign(readFieldReviews(),JSON.stringify(data)),/evidence changed/);
});
