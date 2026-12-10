/** Read only retained lot-2 artifacts. Never replays or recomposes native wording. */
import assert from 'node:assert/strict';
import { createReadStream, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGunzip } from 'node:zlib';
import { join } from 'node:path';
import { choiceClauseShape, choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { selectDecisiveMoments } from './sic-explainability-rating.mjs';
const [key, input, output] = process.argv.slice(2);
const request = JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-2/evidence-export-request.json','utf8'));
const spec = request.sources.find(s => s.key === key);
assert.ok(spec, 'Explicit source');
mkdirSync(output,{recursive:true});
const report = JSON.parse(readFileSync(join(input,'report.json'),'utf8'));
assert.equal(report.sourceSha,spec.sourceSha);
assert.equal(readFileSync(join(input,'source.sha'),'utf8').trim(),spec.sourceSha);
const reviewed = JSON.parse(readFileSync(join(input,'review-rows.json'),'utf8'));
const hash = v => createHash('sha256').update(typeof v==='string'||Buffer.isBuffer(v)?v:JSON.stringify(v)).digest('hex');
const choiceOf = r => r.decision?.resolutionEvidence?.choice ?? r.decision?.choice ?? r.choice ?? r.summary?.choice ?? null;
async function* indexed(path) {
  const stream = createReadStream(path).pipe(createGunzip());
  let tail=Buffer.alloc(0),offset=0;
  for await (const chunk of stream) {
    const buffer=tail.length?Buffer.concat([tail,chunk]):chunk;
    let start=0;
    for(let end=buffer.indexOf(10,start);end>=0;end=buffer.indexOf(10,start)){
      const line=buffer.subarray(start,end+1);
      if(line.toString('utf8').trim()) yield {row:JSON.parse(line.toString('utf8')),offset,bytes:line.length,sha256:hash(line)};
      offset+=line.length;start=end+1;
    }
    tail=buffer.subarray(start);
  }
  assert.equal(tail.length,0,'Complete newline-delimited journal');
}
const results=[];
for(const [game, selection] of Object.entries(spec.games)){
  const gameRows=reviewed.filter(r=>r.game===game);
  assert.ok(gameRows.length);
  assert.ok(gameRows.every(r=>r.sourceSha===spec.sourceSha));
  const eventPath=join(input,game,'native.jsonl.audit-events.jsonl.gz');
  const actionPath=join(input,game,'native.jsonl.audit.jsonl.gz');
  assert.ok(existsSync(eventPath)&&existsSync(actionPath));
  const chronology=new Map();
  for await(const record of indexed(eventPath)){
    const r=record.row;
    if(r.kind==='executed'){
      const choice=choiceOf(r)??r.rawChoice;
      const cited=[...new Set([...(choice?.evidence??[]),choice?.continuation?.observationRef].filter(Boolean))];
      const known=new Set(r.knownEvidence??[]);
      chronology.set(r.sequence,{executed:{offset:record.offset,bytes:record.bytes,sha256:record.sha256},
        choiceSha256:choice?hash(choice):null,knownCitedEvidence:cited.filter(ref=>known.has(ref))});
    }else if(r.kind==='acquired'&&chronology.has(r.sequence)){
      chronology.get(r.sequence).acquired={offset:record.offset,bytes:record.bytes,sha256:record.sha256};
    }
  }
  const metadata=[], adapter=[],variants=new Map();
  for await(const record of indexed(actionPath)){
    const r=record.row;if(r.kind!=='action')continue;
    const text=gameRows.find(x=>x.sequence===r.sequence);assert.ok(text);
    const choice=choiceOf(r)??r.rawChoice??null, raw=chronology.get(r.sequence);assert.ok(raw);
    assert.equal(choice?hash(choice):null,raw.choiceSha256,'Same pre-command choice');
    assert.equal(hash(r.publicBefore?.frame??null),text.proof.beforeSha256);
    assert.equal(hash(r.publicAfter?.frame??null),text.proof.afterSha256);
    const shape=choice?.clause?choiceClauseShapeSha256(choice.clause):null;
    const step=r.summary??{};
    const nativeCheck={...step.check,
      ...(r.receipt?.resolutionFinding?.verdict?{experimentVerdict:r.receipt.resolutionFinding.verdict}:{})};
    const a={game,sourceSha:spec.sourceSha,kind:'action',sequence:r.sequence,level:r.level,
      criterion:choice?.criterion??null,clauseShapeSha256:shape,choice,knownCitedEvidence:raw.knownCitedEvidence,
      summary:{check:nativeCheck},
      fields:Object.fromEntries([['reason','why'],['expectation','check'],['result','observed']].map(([field,source])=>[field,{
        structured:Array.isArray(text.composed[source])?text.composed[source].filter(Boolean).join(' '):text.composed[source],
        category:text.inherited[source]?'prewritten':'absent'}]))};
    adapter.push(a);
    const meta={game,sourceSha:spec.sourceSha,sequence:r.sequence,level:r.level,
      criterion:a.criterion,clauseShapeSha256:shape,
      fieldShapeSha256:{why:choiceClauseShapeSha256(step.reasoning?.why),check:choiceClauseShapeSha256(step.reasoning?.expected)},
      locations:{artifact:spec.artifactName,artifactDigest:spec.artifactDigest,
        detail:{member:game+'/native.jsonl.audit.jsonl',offset:record.offset,bytes:record.bytes,sha256:record.sha256},
        executed:{member:game+'/native.jsonl.audit-events.jsonl',...raw.executed},
        acquired:raw.acquired?{member:game+'/native.jsonl.audit-events.jsonl',...raw.acquired}:null},
      knownCitedEvidence:raw.knownCitedEvidence,
      choiceSha256:choice?hash(choice):null,factsSha256:choice?.facts?hash(choice.facts):null,
      proof:text.proof,retainedProofSha256:hash(step.proof??null),proofFrameSha256:{before:hash(step.proof?.before??null),after:hash(step.proof?.after??null)},nativeCheck,receiptNativeCheck:r.receipt?.nativeCheck??null,
      resolutionFinding:r.receipt?.resolutionFinding??null,
      publicReturnAnimationFrames:r.publicAfter?.frames?.length??0};
    metadata.push(meta);
    console.log('SIC_LOT2_META '+JSON.stringify(meta));
    const vk=(a.criterion??'<missing>')+':'+(shape??'<missing>');
    if(!variants.has(vk))variants.set(vk,{criterion:a.criterion,clauseShapeSha256:shape,actions:[],maskedChoiceClause:choiceClauseShape(choice?.clause)});
    variants.get(vk).actions.push(r.sequence);
  }
  assert.equal(metadata.length,gameRows.length);
  const receipt=JSON.parse(readFileSync(join(input,game,'native.jsonl'),'utf8').trim());
  assert.equal(receipt.sourceSha,spec.sourceSha);assert.equal(receipt.actions,metadata.length);
  const moments=selectDecisiveMoments(adapter,receipt.levelStats.map(l=>({level:l.level,status:l.won?'won':'incomplete'})));
  const complete=moments.filter(m=>m.hasDynamicTriplet&&m.sourceChoiceRetained&&m.priorEvidenceLinked).length;
  const summary={game,sourceSha:spec.sourceSha,nativeRunId:spec.runId,actions:metadata.length,levels:receipt.levels,
    variants:variants.size,decisiveCoverage:{numerator:complete,denominator:moments.length,
      score:moments.length?Math.round(50*complete/moments.length)/10:0,scope:'Mechanical candidate presence only; not semantic admission.'},moments};
  const out={...summary,extractorSha:process.env.GITHUB_SHA,rows:metadata,variants:[...variants.values()]};
  writeFileSync(join(output,game+'-metadata.json'),JSON.stringify(out,null,2)+'\n');
  results.push(summary);console.log('SIC_LOT2_MOMENTS '+JSON.stringify(summary));
}
writeFileSync(join(output,'metadata-summary.json'),JSON.stringify({source:spec,extractorSha:process.env.GITHUB_SHA,results},null,2)+'\n');
