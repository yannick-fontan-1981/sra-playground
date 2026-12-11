import {twelfthRegistry} from '../campaign-13/import-reviews.mjs';
import {eleventhRegistry} from '../campaign-12/import-reviews.mjs';
import {tenthRegistry} from '../campaign-11/import-reviews.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFieldReviews} from '../../../../scripts/sic-exact-field-catalogue.mjs';
import {withTenthCampaign,ninthRegistry} from './import-reviews.mjs';

const exact=tenthRegistry(eleventhRegistry(twelfthRegistry(JSON.parse(readFileSync('src/sic/exact-field-reviews.json')))));
const changes=JSON.parse(readFileSync(new URL('verdicts.json',import.meta.url)));
test('All historical certificates and the reviewed replacements are accounted for',()=>{
  const prior=ninthRegistry(exact);
  const initial=readFieldReviews(),joint=withTenthCampaign(initial);
  for(const [id,token] of joint.lotTwoSignatures){
    const [g,n,f]=id.split('/');
    assert.equal(exact[g][f][n-1],token,id);
  }
  for(const [id,rows] of initial.records)if(!joint.lotTwoSignatures.has(id))assert.equal(joint.records.get(id),rows,id);
  for(const r of changes){
    const {game:g,sequence:n,channel:f}=r;
    assert.equal(prior[g][f].length,r.priorLength);
    assert.equal(prior[g][f][n-1]??null,r.previous);
    assert.equal(exact[g][f][n-1],r.signature);
  }
});
test('A missing, exchanged or silently edited review cannot be imported',()=>{
  const copy=structuredClone(exact);
  if(changes.length){
    const r=changes[0];
    copy[r.game][r.channel][r.sequence-1]=r.previous;
    assert.throws(()=>ninthRegistry(copy));
  }
  const edit=structuredClone(changes);
  edit.push({unreviewed:true});
  assert.throws(()=>withTenthCampaign({},JSON.stringify(edit)),/evidence changed/);
});
