import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { resolve, join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { generateCorpus, transformScenario, structuralSignature, families } from './sic-p14-causal/generator.mjs';
import { oracleCertifyScenario, oracleFindPlan } from './sic-p14-causal/oracle.mjs';
import { compareScenario, runEpisode } from './sic-p14-causal/compare.mjs';
import { summarize, markdown } from './sic-p14-causal/reporting.mjs';
const options={count:84,negativeCount:14,seed:26112814};
for(let i=2;i<process.argv.length;i++){
 const k=process.argv[i],v=process.argv[++i];
 if(!v)throw Error('Missing argument '+k);
 if(k==='--count')options.count=Number(v);else if(k==='--negative-count')options.negativeCount=Number(v);
 else if(k==='--seed')options.seed=Number(v);else if(k==='--family')options.family=v;
 else if(k==='--out')options.out=resolve(v);else if(k==='--expect-sha')options.expectedSha=v;else throw Error('Unknown option '+k);
}
if(!options.out)throw Error('--out required');
if(options.family&&!families.includes(options.family))throw Error('Unknown family');
if(existsSync(options.out))throw Error('Output must be a new directory');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const sourceSha=git('rev-parse','HEAD');
if(options.expectedSha){assert.equal(sourceSha,options.expectedSha);git('diff-index','--quiet','HEAD','--');}
const sourcePaths=['src/sic/causal-temporal-evidence.ts','src/sic/causal-temporal-access.ts','src/sic/effect-composer.ts',
 'scripts/sic-p14-causal-campaign.mjs',...['generator','environment','oracle','compare','reporting'].map(x=>'scripts/sic-p14-causal/'+x+'.mjs')];
const sha256=b=>createHash('sha256').update(b).digest('hex');
const fingerprint=()=>sha256(JSON.stringify(sourcePaths.map(path=>[path,sha256(readFileSync(path))])));
const sourceFingerprint=fingerprint(), started=performance.now(),startedAt=new Date().toISOString();
mkdirSync(options.out,{recursive:true});
const corpus=generateCorpus(options), cases=[...corpus.positive,...corpus.negative].filter(r=>!options.family||r.spec.family===options.family);
const rows=[];
const normal=(task,run)=>run.trace.map(row=>{const a=task.actions.find(a=>a.id===row.decision.action);return{
 action:[a.kind,a.duration,a.control===undefined?-1:task.controls.indexOf(a.control),a.value??null],
 frames:row.frames.map(f=>({time:f.time,controls:task.controls.map(id=>f.controllers[id]),gate:f.channels[task.channels.gate],
 stage:f.channels[task.channels.stage],prepared:f.prepared,status:f.status,score:f.score}))};});
function separation(result){
 if(result.worlds.length<2)return null;
 const a=result.worlds[0].runs.universal,b=result.worlds[1].runs.universal;
 for(let i=0;i<Math.min(a.trace.length,b.trace.length);i++){
  assert.equal(a.trace[i].decision.action,b.trace[i].decision.action,'Same public prefix must choose the same command');
  if(JSON.stringify(a.trace[i].frames)!==JSON.stringify(b.trace[i].frames))return {observed:true,index:i,time:a.trace[i].after.time,action:a.trace[i].decision.action};
 }
 return {observed:false,note:'No distinguishing return obtained; only a common safe action can be asserted.'};
}
for(const entry of cases){
 const {spec,signature}=entry;
 const certificate=spec.negative?{accepted:false,worlds:spec.worlds.map((_,worldIndex)=>oracleFindPlan(spec,{worldIndex}))}:oracleCertifyScenario(spec);
 if(!spec.negative)assert.equal(certificate.accepted,true,'Positive case requires an executable public policy');
 const result=compareScenario(spec,{ablate:!spec.negative});
 const executedSeparation=separation(result);
 let invariance=null;
 if(!spec.negative){
  const transformed=transformScenario(spec,2);assert.equal(structuralSignature(transformed),signature);
  const checks=transformed.worlds.map((_,world)=>{
   const replay=runEpisode(transformed,world);const original=result.worlds[result.worlds.length-1-world].runs.universal;
   return{world,success:replay.success,traceHash:sha256(JSON.stringify(normal(transformed.public,replay))),
    identicalPublicTrace:JSON.stringify(normal(transformed.public,replay))===JSON.stringify(normal(spec.public,original))};
  });
  invariance={checks,identicalPublicTrace:checks.every(c=>c.identicalPublicTrace)};
 }
 rows.push({spec,signature,certificate,result,executedSeparation,invariance});
 console.log(JSON.stringify({id:spec.id,family:spec.family,negative:spec.negative,baseline:result.baselineSuccess,candidate:result.candidateSuccess,
  ablations:result.worlds.filter(w=>w.ablation?.valid).length}));
}
assert.equal(git('rev-parse','HEAD'),sourceSha,'Source commit changed during campaign');
assert.equal(fingerprint(),sourceFingerprint,'Measured sources changed during campaign');
const report={...summarize(rows),sourceSha,sourceFingerprint,seed:options.seed,familySeeds:corpus.familySeeds,
 quotas:corpus.quotas,diagnosticQuotas:corpus.diagnosticQuotas,rejections:corpus.rejections,selectedFamily:options.family??null,
 startedAt,finishedAt:new Date().toISOString(),elapsedWallMs:performance.now()-started,
 policyBudget:{actions:48,ticks:96,states:100000},baselineDefinition:'new component optimistic-v0; not the full native SIC at a4c62cc7'};
const rawCorpus=cases.map(r=>JSON.stringify(r)).join('\n')+'\n',rawResults=rows.map(r=>JSON.stringify(r)).join('\n')+'\n';
const archives={'corpus.jsonl.gz':gzipSync(rawCorpus,{level:9}),'results.jsonl.gz':gzipSync(rawResults,{level:9})};
for(const[name,bytes]of Object.entries(archives))writeFileSync(join(options.out,name),bytes);
writeFileSync(join(options.out,'report.json'),JSON.stringify(report,null,2)+'\n');
writeFileSync(join(options.out,'report.md'),markdown(report));
writeFileSync(join(options.out,'source.sha'),sourceSha+'\n');
writeFileSync(join(options.out,'manifest.json'),JSON.stringify({sourceSha,sourceFingerprint,seed:options.seed,selectedFamily:options.family??null,
 archives:Object.fromEntries(Object.entries(archives).map(([name,bytes])=>[name,{bytes:bytes.length,sha256:sha256(bytes)}])),
 command:process.argv,caseSignatures:cases.map(c=>c.signature)},null,2)+'\n');
const bad=report.variants.universal.evidenceViolations+report.variants.universal.replayMismatches+report.variants.universal.predictionRefutations
 +report.ablations.invalid+report.invariance.failed;
assert.equal(bad,0,'Protocol/forecast/ablation/invariance failures retained in evidence');
assert.equal(report.variants.universal.successfulSituations,report.count,'Positive candidate misses retained');
assert.equal(report.diagnostics.universal.verifiedCrossings,0,'Budget diagnostics cannot be relabelled successful');
console.log(JSON.stringify({out:options.out,summary:{count:report.count,certified:report.certified,worlds:report.worlds,baseline:report.variants['optimistic-v0'].verifiedCrossings,candidate:report.variants.universal.verifiedCrossings,ablation:report.ablations}}));
