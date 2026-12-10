// Assemble a provisional browser fixture from the frozen archives only.
// Publication requires the independent final report, its exact selected
// artifacts and reproduction by build-sic-exact-field-reviews.mjs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
import {acquireCampaignArchives,selectCampaignArtifacts} from './sic-choice-rationale-campaign-download.mjs';
import {artifactJson,artifactLines,artifactDigest} from './sic-choice-rationale-artifact.mjs';
import {createProjection} from './build-sic-exact-field-reviews.mjs';
const {runId,sourceSha,attempt}=JSON.parse(readFileSync('docs/diagnostics/sic-clarity-integration/projection.json'));
const token=process.env.GITHUB_TOKEN, repo=process.env.GITHUB_REPOSITORY;
assert.ok(Number.isSafeInteger(runId));
const api='https://api.github.com/repos/'+repo+'/actions/runs/'+runId;
const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'};
for(let i=0;;i++){
  const response=await fetch(api+'/artifacts?per_page=100',{headers});
  assert.ok(response.ok,'Artifacts '+response.status);
  const items=selectCampaignArtifacts((await response.json()).artifacts,sourceSha,attempt);
  if(items.length===27)break;
  const run=await fetch(api,{headers});
  assert.ok(run.ok && (await run.json()).status!=='completed' && i<60,'incomplete campaign');
  await sleep(20000);
}
const archives=await acquireCampaignArchives({root:'parts',repo,sources:[{runId,sourceSha,attempt}],token});
const project=createProjection(sourceSha,'qualification');
const manifest=await artifactJson('parts/'+archives.find(x=>x.name.includes('-inventory-')).name+'.zip/manifest.json');
assert.equal(manifest.groups.length,26);
const codes=new Set();
for(const {label,games} of manifest.groups) {
  const root='parts/'+archives.find(x=>x.name.startsWith('choice-rationale-lot-'+label+'-')).name+'.zip/';
  const receipt=await artifactJson(root+'receipt.json');
  assert.equal(receipt.candidateSha,sourceSha);
  assert.equal(receipt.label,label);
  assert.deepEqual(receipt.games,games.map(g=>g.code??g));
  const member='candidate.jsonl.audit.jsonl';
  assert.deepEqual(await artifactDigest(root+member),receipt.sides.candidate.files[member]);
  for await(const row of artifactLines(root+member))if(row.kind==='action')project.ingest(row);
  for(const game of receipt.games){
    assert.ok(!codes.has(game)); codes.add(game); project.flush(game);
  }
}
assert.equal(codes.size,109);
const result=project.finish();
assert.equal(Object.keys(result.summaries).length,109);
assert.equal(result.totals.actions,19768);
