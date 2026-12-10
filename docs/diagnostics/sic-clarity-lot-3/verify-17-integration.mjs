/** Reproject the selected fields from the combined run and exercise the real panel. */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createProjection } from '../../../scripts/build-sic-exact-field-reviews.mjs';
import { readAuditJournal } from '../../../scripts/sic-choice-rationale-audit.mjs';

const out=resolve(process.argv[2]), projection=join(out,'projection');
mkdirSync(projection,{recursive:true});
const source=JSON.parse(readFileSync(join(out,'report.json')));
assert.equal(source.verified,true);
const targets={SS01:[37,41,56,376,434,438,439,440], SS05:[90,139,140]};
const data=createProjection(source.sourceSha,projection,targets);
const registry='src/sic/exact-field-reviews.json';
const installed=JSON.parse(readFileSync(registry));
const review=JSON.parse(readFileSync(new URL('series-17-review.json',import.meta.url)));
const checks=[];
for(const game of source.games) {
  const code=game.code;
  assert.ok(game.verified);
  for(const {event:row,error} of readAuditJournal(join(out,code,'native.jsonl.audit.jsonl'))) {
    assert.ok(!error);
    if(row.kind!=='action')continue;
    data.ingest(row);
    if((code==='CASC' && [67,68].includes(row.sequence)) || (code==='SC25' && [152,153].includes(row.sequence))) {
      const choice=row.summary.choice;
      assert.ok(!choice?.facts?.leg);
      checks.push([code,row.sequence,choice?.criterion,choice?.facts?.purpose,!!choice?.expected]);
    }
  }
  data.flush(code);
}
assert.equal(checks.length,4);
console.log('S17_WITNESSES '+JSON.stringify(checks));
const result=data.finish(), generated=JSON.parse(readFileSync(join(projection,'field-reviews.json')));
for(const code of Object.keys(targets))assert.deepEqual(generated[code],installed[code],code+' registry');
const projected=JSON.parse(readFileSync(join(projection,'field-review-viewer.json')));
for(const sample of projected.cases) {
  if(sample.game==='SS01' && sample.sequence===37) {
    for(const field of ['expectation','result'])assert.equal(sample.expected[field].status,'composed_qualified');
    continue;
  }
  const row=review.decisions.find(x=>x.game===sample.game&&x.action===sample.sequence);
  for(const [label,field] of Object.entries({Why:'reason',Check:'expectation',Observed:'result'})) {
    const accepted=row.approved.includes(label);
    assert.equal(sample.expected[field].status,accepted?'composed_qualified':'prewritten');
    if(accepted)assert.equal(sample.expected[field].text,row.text[label]);
  }
}
assert.equal(projected.cases.length,11);
assert.equal(result.proof.filter(x=>x.game==='SS01'||x.game==='SS05').length,
  2+review.decisions.reduce((n,x)=>n+x.approved.length,0));
console.log('S17_MATCHES '+JSON.stringify(result.summaries));
// The viewer also checks the digest of the entire installed catalogue.
// Do not replace the other games with a partial reprojection.
copyFileSync(join(projection,'field-reviews.json'),join(projection,'partial-field-reviews.json'));
copyFileSync(registry,join(projection,'field-reviews.json'));
