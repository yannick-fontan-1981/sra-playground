import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFieldReviews} from '../../../../scripts/sic-exact-field-catalogue.mjs';
import {withThirteenthCampaign,twelfthRegistry} from './import-reviews.mjs';

const exact=JSON.parse(readFileSync('src/sic/exact-field-reviews.json'));
const changes=JSON.parse(readFileSync(new URL('verdicts.json',import.meta.url)));
test('C13 preserves the catalogue and adds only the 55 selected pairs',()=>{
  const prior=twelfthRegistry(exact);
  const initial=readFieldReviews(),joint=withThirteenthCampaign(initial);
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
  const r=changes[0];
  copy[r.game][r.channel][r.sequence-1]=r.previous;
  assert.throws(()=>twelfthRegistry(copy));
  const other=changes.find(x=>x.sourceSha!==r.sourceSha && x.channel===r.channel);
  copy[r.game][r.channel][r.sequence-1]=other.signature;
  assert.throws(()=>twelfthRegistry(copy));
  const edit=structuredClone(changes);
  edit.push({unreviewed:true});
  assert.throws(()=>withThirteenthCampaign({},JSON.stringify(edit)),/evidence changed/);
});

test('A C13 rollback refuses a registry containing an unrelated integration',()=>{
  const merged=structuredClone(exact);
  merged.SPOR.result[0]='f'.repeat(64);
  assert.throws(()=>twelfthRegistry(merged));
});
