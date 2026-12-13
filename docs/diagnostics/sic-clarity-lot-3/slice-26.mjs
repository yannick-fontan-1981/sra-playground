import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {variants} from '../../../scripts/build-sic-exact-field-reviews.mjs';
import {explanationPresentation,exactFieldDigest} from '../../../src/sic/resolution-explanation-migration.ts';
const [dir,i,n]=process.argv.slice(2),path=join(dir,'field-review-viewer.json');
const doc=JSON.parse(readFileSync(path));
const ids=doc.cases.map(x=>x.game+'-'+x.sequence);
assert.equal(new Set(ids).size,ids.length);
assert.equal(ids.length,Object.values(JSON.parse(readFileSync(join(dir,'measurements.json')))).reduce((t,g)=>t+g.targets,0));
assert.ok(Number(i)>=0&&Number(i)<Number(n)&&Number(n)<=ids.length);
const slice=(_,k)=>k%Number(n)===Number(i);
doc.cases=doc.cases.filter(slice);
// A temporarily recompiled certificate may be dormant in the published
// registry. A dormant field with no vote must still show the inherited text.
const local=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const {dormant}=local('series-25-signatures.json');
const base=local('series-26-baseline.json'), votes=local('series-26-review.json').decisions;
const keys={reason:'Why',expectation:'Check',result:'Observed'};
for (const [game,sequence,field] of dormant) {
  const sample=doc.cases.find(c=>c.game===game&&c.sequence===sequence);
  if(!sample)continue;
  const channel=keys[field];
  if(votes.some(v=>v.game===game&&v.action===sequence&&v.channel===channel))continue;
  assert.ok(!base[game].fields[channel].white.includes(sequence));
  const {palette,step,knownEvidence,expected}=sample;
  const options=variants(step,game,palette,new Set(knownEvidence),field);
  assert.equal(options.length,1);
  const active=explanationPresentation(options[0]);
  assert.equal(active.status,'prewritten');
  assert.equal(active.text,options[0].legacy);
  if(expected[field].status==='composed_qualified'){
    const original=JSON.parse(readFileSync(join(dir,'field-reviews.json')))[game][field][sequence-1];
    const signature=exactFieldDigest(options[0]);
    assert.ok(original && signature && signature!==original);
    assert.equal(expected[field].variant,'exact-'+signature);
    expected[field]=active;
  }else assert.deepEqual(expected[field],active);
}
writeFileSync(join(dir,'expected-slice.json'),JSON.stringify(ids.filter(slice)));
writeFileSync(path,JSON.stringify(doc));
