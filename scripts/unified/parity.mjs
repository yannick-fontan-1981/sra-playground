// Check the integrated implementation against the independently exercised
// experiment, including the selected forecasts. Public steps are already
// stored and replayed under U05/U06, so save only their references here.
import assert from 'node:assert/strict';
import { read, save, selected, matchSet, digest, totals, evidence } from './harness.mjs';
const [path] = process.argv.slice(2);
const output = evidence+'U08-parity.json';
const prior = read(evidence+'U05-runs.json.gz').rows.filter(r=>r.view==='combined'&&r.policy==='dense');
const projection = ({code,hash,methods,feedback,revisions,simulations,state,opening,won,cost})=>
  ({code,hash,methods,feedback,revisions,simulations,state,opening,won,cost});
if(path) {
  const {manifest,summary,rows}=read(path);
  matchSet(rows,selected.transformed);
  assert.equal(manifest.policy,'dense');
  assert.equal(manifest.view,'combined');
  for(const x of rows) {
    assert.deepEqual(projection(x),projection(prior.find(y=>y.code===x.code)));
    assert.equal(x.fingerprint,manifest.fingerprint);
  }
  save(output,{manifest,summary,runs:rows.map(x=>({
    code:x.code,decisionAndReturnMs:x.decisionAndReturnMs,cpuUs:x.cpuUs,peakKiB:x.peakKiB,
    parity:digest(projection(x)),audit:x.audit,receipt:x.receipt,
  }))});
}
const {summary,runs}=read(output);
matchSet(runs,selected.transformed);
for(const {code,parity} of runs)assert.equal(parity,digest(projection(prior.find(r=>r.code===code))));
const {cumulativeMs,...performance}=totals(prior);
for(const [k,v] of Object.entries(performance))assert.equal(summary[k],v);
console.log('Same public paths and predictive receipts',summary);
