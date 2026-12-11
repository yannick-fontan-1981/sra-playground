// Install only the independently retained, proof-bound exact checks.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('.',import.meta.url);
const read=p=>JSON.parse(readFileSync(p));
const review=read(new URL('series-22-panel-review.json',root));
const registry=read('src/sic/exact-field-reviews.json');
let n=0;
for(const r of review.decisions.filter(r=>r.approved)) {
  assert.ok(r.decisionRef && /^[0-9a-f]{64}$/.test(r.proof.beforeSha256));
  assert.ok(r.reason && r.signature && r.text && r.text!==r.legacy);
  const field={Why:'reason',Check:'expectation',Observed:'result'}[r.channel];
  assert.ok(field);
  const target=registry[r.game]??={};
  (target[field]??=[])[r.action-1]=r.signature;
  n++;
}
writeFileSync('src/sic/exact-field-reviews.json',JSON.stringify(registry)+'\n');
console.log('Panel exact fields retained',n);
