import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gunzipSync,gzipSync } from 'node:zlib';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { summarize,markdown } from './sic-p14-causal/reporting.mjs';
const options={};for(let i=2;i<process.argv.length;i+=2)options[process.argv[i].replace(/^--/,'')]=process.argv[i+1];
if(!options.parts||!options.out||!options['expect-sha'])throw Error('--parts --out --expect-sha required');
const reports=[],rows=[],manifests=[];
for(const directory of readdirSync(options.parts).sort()){
 const base=join(options.parts,directory);const report=JSON.parse(readFileSync(join(base,'report.json')));
 assert.equal(report.sourceSha,options['expect-sha']);reports.push(report);
 const manifest=JSON.parse(readFileSync(join(base,'manifest.json')));manifests.push(manifest);
 const bytes=readFileSync(join(base,'results.jsonl.gz'));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.archives['results.jsonl.gz'].sha256);
 rows.push(...gunzipSync(bytes).toString().trim().split('\n').map(JSON.parse));
}
assert.equal(new Set(rows.map(r=>r.signature)).size,rows.length,'Structural duplicates across shards');
assert.equal(new Set(reports.map(r=>r.sourceFingerprint)).size,1);
assert.equal(new Set(reports.map(r=>r.seed)).size,1);
assert.equal(new Set(reports.map(r=>r.selectedFamily)).size,7);
const first=reports[0],report={...summarize(rows),sourceSha:first.sourceSha,sourceFingerprint:first.sourceFingerprint,
 seed:first.seed,familySeeds:first.familySeeds,quotas:first.quotas,diagnosticQuotas:first.diagnosticQuotas,rejections:first.rejections,
 timing:{partWallMs:reports.map(r=>({family:r.selectedFamily,ms:r.elapsedWallMs,startedAt:r.startedAt,finishedAt:r.finishedAt})),
 cumulativePartWallMs:reports.reduce((sum,r)=>sum+r.elapsedWallMs,0)},
 baselineDefinition:first.baselineDefinition,policyBudget:first.policyBudget};
assert.equal(report.count,84);assert.equal(report.negativeCount,14);assert.equal(report.certified,84);
assert.equal(report.variants.universal.successfulSituations,84);
assert.equal(report.variants.universal.evidenceViolations+report.variants.universal.replayMismatches+report.variants.universal.predictionRefutations,0);
assert.equal(report.ablations.invalid+report.invariance.failed,0);assert.ok(report.ablations.families.length>=2);
const out=resolve(options.out);mkdirSync(out,{recursive:false});
const contents={
 'corpus.jsonl.gz':gzipSync(rows.map(({spec,signature})=>JSON.stringify({spec,signature})).join('\n')+'\n',{level:9}),
 'results.jsonl.gz':gzipSync(rows.map(row=>JSON.stringify(row)).join('\n')+'\n',{level:9})};
for(const[name,bytes]of Object.entries(contents))writeFileSync(join(out,name),bytes);
writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');writeFileSync(join(out,'report.md'),markdown(report));
writeFileSync(join(out,'source.sha'),report.sourceSha+'\n');
writeFileSync(join(out,'manifest.json'),JSON.stringify({sourceSha:report.sourceSha,sourceFingerprint:report.sourceFingerprint,
 seed:report.seed,parts:manifests.map(m=>({selectedFamily:m.selectedFamily,archives:m.archives})),
 archives:Object.fromEntries(Object.entries(contents).map(([name,bytes])=>[name,{bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}]))},null,2)+'\n');
console.log(JSON.stringify({out,certified:report.certified,variants:report.variants,ablations:report.ablations}));
