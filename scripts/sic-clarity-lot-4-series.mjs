/** Lot-4-only runner. Raw journals stay outside the measured source tree. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { closeSync, mkdirSync, openSync, readFileSync, writeFileSync, existsSync, createReadStream, createWriteStream } from 'node:fs';
import { resolve, join } from 'node:path';
import { createInterface } from 'node:readline';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';
import { choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { frozenSourceFingerprint, verifyMeasuredSource } from './sic-frozen-source-identity.mjs';

const requestPath=process.argv[2],output=resolve(process.argv[3]??'');
assert.ok(requestPath&&process.argv[3],'request and output required');
const request=JSON.parse(readFileSync(requestPath,'utf8'));
const allowed=new Set('GRIL GARE PIPE AS66 CN04 CRAF FOGW GABA HANO HPDL LS19 MIND PORT S5I5 SC25 SERI SKBN SK48 LS20 TR87 SS02 TICT WA30 ZIPP'.split(' '));
assert.ok(Array.isArray(request.games)&&request.games.length>0&&request.games.length<=3);
assert.ok(request.games.every(code=>allowed.has(code))&&new Set(request.games).size===request.games.length);
assert.ok(Array.isArray(request.tests)&&request.tests.every(path=>/^tests\/[a-zA-Z0-9_.-]+\.test\.(ts|mjs)$/.test(path)));
if (request.games.includes('SK48')) assert.ok(request.games.includes('SKBN'),'SK48 is the transfer control for SKBN');
const sourceSha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=(path,value)=>writeFileSync(path,JSON.stringify(value,null,2)+'\n');
mkdirSync(output,{recursive:true});
const receipt={schema:'sic.clarity-lot-4.series.v1',sourceSha,baseSha:'966661d1a2537918c5bb9be20f980efafdabd2ef',
  runId:process.env.GITHUB_RUN_ID??null,series:request.series,games:request.games,request,
  baseline:{sourceSha:'4f9d2632957dfafcb9752a870435ca91d6ac4bc4',runId:48395000648},
  startedAt:new Date().toISOString(),validation:{},results:[],qualification:'No automatic editorial admission or rating.'};
json(join(output,'request.json'),request);
const save=()=>json(join(output,'receipt.json'),receipt);save();
function run(name,args,env={}) {
  const file=join(output,name+'.log'),fd=openSync(file,'w');let result;
  try{result=spawnSync(args[0],args.slice(1),{stdio:['ignore',fd,fd],env:{...process.env,...env}});}
  finally{closeSync(fd);}
  const status={exitCode:result.status,signal:result.signal??null,...(result.error?{error:String(result.error)}:{})};
  receipt.validation[name]=status;save();
  console.log('SIC_CHECK '+JSON.stringify({name,...status,logSha256:digest(readFileSync(file))}));
  if(result.status!==0)console.log('SIC_CHECK_DETAIL '+readFileSync(file,'utf8').slice(-18000));
  return result.status===0;
}
const typed=run('typecheck',[process.execPath,'node_modules/typescript/bin/tsc','--noEmit'],{NODE_OPTIONS:'--max-old-space-size=3072'});
const tested=request.tests.length?run('targeted-tests',[process.execPath,'--test',...request.tests]):true;
const frozen=frozenSourceFingerprint(sourceSha,process.cwd());receipt.source=frozen;save();
for(const game of request.games) {
  const baseline=JSON.parse(readFileSync('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+game+'.json','utf8'));
  console.log('SIC_BASELINE '+JSON.stringify({game,sourceSha:baseline.sourceSha,actions:baseline.actions,levels:baseline.levels,
    trace:baseline.trace,perLevel:baseline.levelStats.map(x=>({level:x.level,actions:x.actions,prefixHash:x.prefixHash,budget:x.budget}))}));
}
if(request.replay&&typed&&tested) {
  const references=resolve('docs/architecture/sic-replay-reference-levels-20261126.json');assert.ok(existsSync(references));
  const path=join(output,'candidate.jsonl');
  run('native-replay',[process.execPath,'scripts/check-sic-choice-rationale.mjs',request.games.join(','),'auto',path,'1','sic'],
    {SIC_REPLAY_REFERENCES:references,SIC_CHOICE_RATIONALE_INSTRUMENTATION_SHA:sourceSha});
  const native=existsSync(path)?readFileSync(path,'utf8').trim().split('\n').filter(Boolean).map(line=>JSON.parse(line)):[];
  for(const game of request.games) {
    const found=native.filter(row=>row.code===game);assert.equal(found.length,1,game+': one receipt');
    const row=found[0],baseline=JSON.parse(readFileSync('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+game+'.json','utf8'));
    verifyMeasuredSource(row,frozen);
    if(!Array.isArray(row.effects)){
      console.log('SIC_INCOMPLETE '+JSON.stringify({game,status:row.status,reason:row.reason,message:row.message,
        levels:row.levels,actions:row.actions,levelStats:row.levelStats}));
      throw Error('Partial receipt lacks public effects. See native-replay.log');
    }
    const result={game,sourceSha,sourceDirty:row.sourceDirty,startLevel:row.startLevel,workers:row.parallelWorkers,
      actions:row.actions,levels:row.levels,target:row.target,reason:row.reason,trace:row.trace,
      sameTrace:row.trace===baseline.trace,
      samePhysicalEffects:JSON.stringify(row.effects.map(e=>e.slice(0,9)))===JSON.stringify(baseline.effects.map(e=>e.slice(0,9))),
      proofCountsChanged:row.effects.filter((e,i)=>e[9]!==baseline.effects[i]?.[9]).length,sameEffects:JSON.stringify(row.effects)===JSON.stringify(baseline.effects),
      sameLevelPrefixes:JSON.stringify(row.levelStats?.map(x=>[x.level,x.prefixHash]))===JSON.stringify(baseline.levelStats.map(x=>[x.level,x.prefixHash])),
      sameBudgets:JSON.stringify(row.levelStats?.map(x=>x.budget))===JSON.stringify(baseline.levelStats.map(x=>x.budget)),
      nativeCounts:row.rationaleAudit,perLevel:row.levelStats?.map(x=>({level:x.level,won:x.won,actions:x.actions,activeMs:x.activeMs,prefixHash:x.prefixHash}))};
    receipt.results.push(result);save();console.log('SIC_RESULT '+JSON.stringify(result));
  }
  const counts={},proofRows=new Map();
  const stream=createInterface({input:createReadStream(path+'.audit.jsonl'),crlfDelay:Infinity});let offset=0;
  for await(const line of stream) {
    const bytes=Buffer.byteLength(line+'\n'),row=JSON.parse(line),location={file:'candidate.jsonl.audit.jsonl',offset,bytes,sha256:digest(line+'\n')};offset+=bytes;
    if(row.kind!=='action')continue;
    const game=row.game??row.code,summary=row.summary??{},choice=row.decision?.resolutionEvidence?.choice??row.decision?.choice??row.rawChoice??null;
    const palette=row.publicBefore?.palette??[];
    const render=clause=>{try{return resolutionSentence(clause,palette,choice)??null;}catch{return null;}};
    const clauses={reason:summary.reasoning?.why,expectation:summary.reasoning?.expected,result:resultClauses(summary)};
    const legacy={reason:summary.rationale??null,expectation:summary.expected??null,result:summary.result??null};
    const composed={reason:render(clauses.reason),expectation:render(clauses.expectation),
      result:[...new Set(clauses.result.map(render).filter(Boolean))].join(' ')||null};
    const proof={game,sourceSha,level:row.level,sequence:row.sequence,command:row.command,family:row.family,criterion:choice?.criterion??null,
      legacy,composed,choice,clauses,audit:row.audit,decisionRef:row.decisionRef,receipt:row.receipt,location,
      fieldHashes:Object.fromEntries(['reason','expectation','result'].map(field=>[field,{legacy:legacy[field]?digest(legacy[field]):null,composed:composed[field]?digest(composed[field]):null}])),
      beforeSha256:digest(JSON.stringify(row.publicBefore)),afterSha256:digest(JSON.stringify(row.publicAfter)),
      palette,publicBefore:row.publicBefore,publicAfter:row.publicAfter};
    if(!proofRows.has(game))proofRows.set(game,[]);proofRows.get(game).push(proof);
    if(request.focus?.[game]?.includes(row.sequence)) {
      const file=join(output,game+'-L'+row.level+'-A'+row.sequence+'.png');
      const frames=[row.publicBefore.frame,...(row.publicAfter.frames?.length?[row.publicAfter.frames[0]]:[]),row.publicAfter.frame];
      const data=execFileSync('python3',['scripts/sic-clarity-lot-4-images.py',file],
        {input:JSON.stringify({palette,frames}),encoding:'utf8'}).trim();
      console.log('SIC_IMAGE '+JSON.stringify({game,level:row.level,sequence:row.sequence,
        panels:frames.length===3?['before','first returned frame','settled return']:['before','settled return'],mimeType:'image/png',data}));
    }
    const c=counts[game]??={actions:0,reason:0,expectation:0,result:0};c.actions++;
    for(const field of ['reason','expectation','result'])c[field]+=Number(Boolean(composed[field]));
    if(request.focus?.[game]?.includes(row.sequence)) console.log('SIC_REVIEW_ROW '+JSON.stringify({game,level:row.level,sequence:row.sequence,command:row.command,family:row.family,
      criterion:choice?.criterion??null,legacy,composed,facts:choice?.facts??null,evidence:choice?.evidence??[],
      decisionRef:row.decisionRef,sourceSha,location,check:row.receipt?.nativeCheck??null}));
  }
  for(const [game,rows] of proofRows) {
    const moments=new Set(), variants=new Set();
    for(const level of new Set(rows.map(row=>row.level))) {
      const actions=rows.filter(row=>row.level===level);moments.add(actions[0].sequence);moments.add(actions.at(-1).sequence);
    }
    for(const row of rows) {
      const variant=(row.criterion??'missing')+':'+(row.choice?.clause?choiceClauseShapeSha256(row.choice.clause):'missing');
      if(!variants.has(variant)){moments.add(row.sequence);variants.add(variant);}
      if(row.receipt?.nativeCheck?.matched===false)moments.add(row.sequence);
    }
    const errors=rows.filter(r=>r.audit?.invalidChoice||r.audit?.futureEvidence||r.audit?.foreignEvidence||r.audit?.untraceableEvidence);
    counts[game].evidenceErrors=errors.map(r=>r.sequence);
    const usable=rows.filter(row=>moments.has(row.sequence)&&Object.values(row.composed).every(Boolean)&&row.choice?.facts
      &&row.choice?.evidence?.length&&!row.audit?.invalidChoice&&!row.audit?.futureEvidence&&!row.audit?.foreignEvidence&&!row.audit?.untraceableEvidence);
    counts[game].decisiveCoverage={moments:[...moments].sort((a,b)=>a-b),complete:usable.map(row=>row.sequence),
      score:Math.round(50*usable.length/moments.size)/10,
      qualification:'Mechanical content coverage only; no channel admission or human quality inferred.'};
    const file=join(output,game+'-review.json');json(file,{schema:'sic.clarity-lot-4.review-source.v1',sourceSha,game,sourceDirty:false,rows});
    await pipeline(createReadStream(file),createGzip(),createWriteStream(file+'.gz'));
  }
  receipt.compositionCounts=counts;console.log('SIC_COMPOSITION_COUNTS '+JSON.stringify(counts));
}
receipt.finishedAt=new Date().toISOString();
receipt.validationPassed=typed&&tested&&(!request.replay||receipt.validation['native-replay']?.exitCode===0&&Object.values(receipt.compositionCounts??{}).every(s=>!s.evidenceErrors.length))&&(!request.replay||(receipt.results.length===request.games.length&&receipt.results.every(x=>x.levels===x.target&&x.samePhysicalEffects&&x.sameTrace&&x.sameLevelPrefixes&&x.sameBudgets)));
save();console.log('SIC_SERIES '+JSON.stringify(receipt));
if(!receipt.validationPassed)process.exitCode=1;
