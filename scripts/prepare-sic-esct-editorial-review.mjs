import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join, basename } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
const [rootArg, resultArg, baselineArg, outArg] = process.argv.slice(2);
const root=resolve(rootArg), resultPath=resolve(resultArg), destination=resolve(outArg);
mkdirSync(destination,{recursive:true});
const hash=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const same=(x,y,message)=>assert.equal(hash(x),hash(y),message);
const load=p=>import(pathToFileURL(join(root,p)));
const [{indexedArtifactLines},{artifactDigest},{observedRouteChoiceRationale,readObservedRouteReturn},
  {captureChoiceRationale,choiceReasonClause},{projectResolutionReasoning},{resolutionSentence,resultClauses},
  {choiceClauseShapeSha256},{selectDecisiveMoments}]=await Promise.all([
  load('scripts/sic-choice-rationale-campaign-extract.mjs'),load('scripts/sic-choice-rationale-artifact.mjs'),
  load('src/sic/choice-observed-route-rationale.ts'),load('src/sic/choice-rationale.ts'),
  load('src/sic/resolution-reasoning.ts'),load('src/sic/resolution-language-en.ts'),load('scripts/sic-choice-rationale-review.mjs'),
  load('scripts/sic-explainability-rating.mjs')]);
const results=readFileSync(resultPath,'utf8').trim().split('\n').map(JSON.parse).filter(x=>x.code==='ESCT');
assert.equal(results.length,1);const result=results[0];
assert.equal(result.code,'ESCT');assert.equal(result.sourceDirty,false);assert.equal(result.checkoutDirty,false);
assert.equal(result.sourceSha,execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim());
execFileSync('git',['diff','--exit-code',result.sourceSha,'--','src','scripts','package.json','package-lock.json'],{cwd:root});
assert.equal(result.startLevel,1);assert.equal(result.parallelWorkers,1);assert.equal(result.mode,'sic');
const baseline=JSON.parse(baselineArg.endsWith('.gz')?gunzipSync(readFileSync(baselineArg)):readFileSync(baselineArg,'utf8')),
  previous=baseline.games.find(g=>g.code==='ESCT');
const completed=result.levelStats.filter(x=>x.won);
for(const row of completed){const old=previous.levelStats.find(x=>x.level===row.level);
  assert.equal(row.actions,old.actions);assert.equal(row.prefixHash,old.prefixHash);}
const budgetDifferences=result.levelStats.filter(row=>{const old=previous.levelStats.find(x=>x.level===row.level);
  return row.budget.actions!==old.budget.actions||row.budget.activeTimeMs!==old.budget.activeTimeMs;})
  .map(row=>({level:row.level,actual:row.budget,expected:previous.levelStats.find(x=>x.level===row.level).budget}));
const complete=result.levels===6&&result.actions===118;
if(complete)assert.equal(result.trace,previous.fullTraceSha256);
const paths=['src/sic/observed-route-intervention.ts','src/sic/choice-observed-route-rationale.ts','src/sic/choice-rationale.ts',
  'src/sic/reasoning-english.ts','src/sic/resolution-reasoning.ts','src/sic/resolution-language-en.ts','src/sic/native-resolution.ts',
  'src/logos-engine/v6-native-runtime.ts','src/logos-engine/v6-native-types.ts'];
const sourceFingerprints=paths.map(path=>{const bytes=execFileSync('git',['show',`${result.sourceSha}:${path}`],{cwd:root});
  same(bytes,readFileSync(join(root,path)),path+' frozen interpreter');return {path,sha256:hash(bytes)};});
const files={};for(const suffix of['','.audit.jsonl','.audit-events.jsonl'])files[basename(resultPath)+suffix]=await artifactDigest(resultPath+suffix);
const locate=(member,r)=>({member,offset:r.offset,bytes:r.bytes,sha256:r.sha256});
const events=new Map(),eventMember=basename(resultPath)+'.audit-events.jsonl',detailMember=basename(resultPath)+'.audit.jsonl';
for await(const r of indexedArtifactLines(resultPath+'.audit-events.jsonl',files[eventMember])){
  const row=r.row;if(row.game!=='ESCT')continue;assert.equal(row.sourceSha,result.sourceSha);
  if(row.kind==='executed')events.set(row.sequence,{choice:row.decision?.resolutionEvidence?.choice,command:row.command,
    beforeHash:hash(row.before),afterHash:hash(row.after),known:row.knownEvidence,locations:{executed:locate(eventMember,r)}});
  if(row.kind==='acquired'){assert.ok(events.has(row.sequence));const e=events.get(row.sequence);e.receipt=row.receipt;e.locations.acquired=locate(eventMember,r);}
}
const examples=[],variants=new Map(),missingPhysicalReturns=[];let rebuiltCount=0,physicalCount=0;
for await(const r of indexedArtifactLines(resultPath+'.audit.jsonl',files[detailMember])){
  const row=r.row;if(row.game!=='ESCT'||row.kind!=='action')continue;
  const e=events.get(row.sequence),choice=row.decision?.resolutionEvidence?.choice;assert.ok(e?.locations.acquired);assert.ok(choice);
  same(choice,e.choice,'before execution choice');same(row.command,e.command,'issued command');same(row.receipt,e.receipt,'acquired receipt');
  assert.equal(hash(row.publicBefore),e.beforeHash);assert.equal(hash(row.publicAfter),e.afterHash);
  assert.ok(choice.evidence.every(ref=>e.known.includes(ref)),'earlier known source evidence');
  const route=choice.criterion.startsWith('route_intervention.');
  if(route){const rebuilt=captureChoiceRationale(observedRouteChoiceRationale(choice.facts,choice.evidence),choice.capturedAt,choice.continuation);
    same(rebuilt,choice,'exact source facts reproduce choice');same(row.summary.reasoning.expected,choice.expected,'expectation captured before command');rebuiltCount++;
    const actual=readObservedRouteReturn(row.receipt.nativeCheck?.observationFacts,choice.capturedAt.observationRef,row.receipt.nativeCheck?.observationRef);
    if(actual)physicalCount++;else missingPhysicalReturns.push(row.sequence);}
  const won=row.publicAfter.levelsCompleted>row.publicBefore.levelsCompleted;
  const projected=projectResolutionReasoning(row.receipt,row.decision,won,{before:row.publicBefore.frame,after:row.publicAfter.frame});
  same(projected?.finding,row.summary.reasoning?.finding,'exact return projection');
  const clauses={reason:choiceReasonClause(choice),expectation:row.summary.reasoning?.expected??null,
    result:resultClauses(row.summary).filter(Boolean)};
  const render=clause=>clause?resolutionSentence(clause,row.publicBefore.palette,choice)??null:null;
  const phrases={reason:render(clauses.reason),expectation:render(clauses.expectation),result:[...new Set(clauses.result.map(render).filter(Boolean))].join(' ')||null};
  assert.equal(phrases.reason,row.audit.why);
  const shapes=Object.fromEntries(Object.entries(clauses).map(([k,v])=>[k,v?choiceClauseShapeSha256(Array.isArray(v)?{kind:'sentences',clauses:v}:v):null]));
  const key=JSON.stringify([choice.criterion,shapes]);if(!variants.has(key))variants.set(key,{criterion:choice.criterion,shapes,sequences:[]});variants.get(key).sequences.push(row.sequence);
  examples.push({sequence:row.sequence,level:row.level,command:row.command,choice,receipt:row.receipt,phrases,shapes,
    expectedClause:clauses.expectation,resultClause:clauses.result.length===1?clauses.result[0]:{kind:'sentences',clauses:clauses.result},
    legacy:{reason:row.summary.rationale,expectation:row.summary.expected,result:row.summary.result},palette:row.publicBefore.palette,
    officialCompletion:won,qualified:false,publicBeforeSha256:e.beforeHash,publicAfterSha256:e.afterHash,
    locations:{detail:locate(detailMember,r),...e.locations},machineChecks:{capturedBeforeCommand:true,sourceFactsComposeText:route,
      observationProjectionMatchesReceipt:true,knownEvidenceBeforeCommand:true}});
}
assert.equal(examples.length,result.actions);
const decisive=selectDecisiveMoments(examples.map(e=>({game:'ESCT',kind:'action',level:e.level,sequence:e.sequence,
  criterion:e.choice.criterion,clauseShapeSha256:e.shapes.reason,choice:e.choice,knownCitedEvidence:e.choice.evidence,
  summary:{check:e.receipt.nativeCheck},fields:Object.fromEntries(Object.entries(e.phrases).map(([k,structured])=>[k,{structured,category:'prewritten'}]))})),
  result.levelStats.map(x=>({level:x.level,status:x.won?'won':'uncompleted'})));
const completeMoments=decisive.filter(x=>x.hasDynamicTriplet&&x.sourceChoiceRetained&&x.priorEvidenceLinked).length;
const fieldCounts=Object.fromEntries(['reason','expectation','result'].map(k=>[k,{white:0,orange:examples.filter(x=>x.legacy[k]).length,
  absent:examples.filter(x=>!x.legacy[k]).length,composedPending:examples.filter(x=>x.phrases[k]).length}]));
const proof={schema:'sic.route-editorial-source-proof.v1',sourceSha:result.sourceSha,sourceDirty:false,sourceTreeFingerprint:result.sourceTreeFingerprint,
  reader:{path:basename(fileURLToPath(import.meta.url)),sha256:hash(readFileSync(fileURLToPath(import.meta.url)))},
  sourceFingerprints,files,baseline:{sourceSha:baseline.sourceSha,runId:baseline.runId,actions:previous.actions,levels:previous.officialLevelsCompleted,
    fullActionAndPublicReturnTraceEqual:complete,completedLevelPrefixesEqual:completed.length},
  replay:{actions:result.actions,levels:result.levels,trace:result.trace,reason:result.reason,levelStats:result.levelStats,
    budgetDifferences,budgetQualification:budgetDifferences.length?'invalid_development_only':'original_caps_match',
    concurrencyNote:result.sourceSha==='50fd9c0960e664acaca90a85f54312c1a4a8904d'
      ? 'This local development replay overlapped the parent SS08/SS09 local checks; one worker. Without SIC_REPLAY_REFERENCES, level 6 used the fallback cap, so this is composition evidence only and not original-budget validation.'
      : 'One worker is verified from the receipt. Other process concurrency must be documented by the replay caller.'},
  reconstructedRouteChoices:rebuiltCount,physicalReturns:physicalCount,missingPhysicalReturns,fieldCounts,
  decisiveCoverage:{numerator:completeMoments,denominator:decisive.length,score:Math.round(50*completeMoments/decisive.length)/10,moments:decisive},
  qualification:'All fields remain pending independent editorial review.',
  variants:[...variants.values()],examples};
writeFileSync(join(destination,'source-proof.json.gz'),gzipSync(JSON.stringify(proof)+'\n',{level:9,mtime:0}));
writeFileSync(join(destination,'reading.txt'),examples.map(x=>`L${x.level} A${x.sequence} ${x.choice.criterion}\nOLD WHY: ${x.legacy.reason}\nWHY: ${x.phrases.reason}\nOLD CHECK: ${x.legacy.expectation}\nCHECK: ${x.phrases.expectation}\nOLD OBSERVED: ${x.legacy.result}\nOBSERVED: ${x.phrases.result}`).join('\n\n')+'\n');
console.log(JSON.stringify({sourceSha:result.sourceSha,actions:result.actions,levels:result.levels,complete,rebuiltCount,physicalCount,variants:variants.size,
  missing:Object.fromEntries(['reason','expectation','result'].map(k=>[k,examples.filter(x=>!x.phrases[k]).length])),approved:0}));
