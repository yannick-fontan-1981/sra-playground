// Rebuild a reviewed viewer from sealed native artifacts. No legacy archive is replaced.
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { compareGame,hash } from './sic-lot1-delta.mjs';
import { decisiveCoverage } from './sic-lot1-coverage.mjs';

const root='docs/diagnostics/sic-clarity-lot-1/', base=root+'campaign-2/', target='public/sic-lot-1-review/campaign-2';
const load=p=>JSON.parse(readFileSync(p));
const write=(path,x)=>{mkdirSync(dirname(path),{recursive:true});writeFileSync(path,JSON.stringify(x,null,2)+'\n')};
const dir=process.argv[2], task=load(base+'install.json');
const batch=load(base+task.file);
const request={schema:'sic.clarity-lot-1-viewer-request.v1',requestId:task.id,campaign:2,
  checkComparisonOrder:true,checkReadingOrder:true,actions:{},nativeSources:{}};
const indexPath=join(target,'viewer/manifest.json');
const previous=existsSync(indexPath)?load(indexPath).games:[];
const manifest=new Map(previous.map(x=>[x.game,x]));
const results=[], archives=new Map();
const ranges=s=>s.split(',').flatMap(span=>{
  assert.match(span,/^[1-9]\d*(?:-[1-9]\d*)?$/);
  const [lo,hi=lo]=span.split('-').map(Number);
  assert.ok(hi>=lo && hi<=10000);
  return Array.from({length:hi-lo+1},(_,i)=>lo+i);
});
for(const [game,spec] of Object.entries(batch.games)){
  assert.match(game,/^[A-Z0-9]{4}$/);
  const series=batch.artifacts.find(a=>a.games.includes(game));
  const native=join(dir,series.name,'native');
  const {fresh,rows,review,initial}=compareGame(game,native);
  assert.equal(fresh.sourceSha,spec.sha);
  const signature=rows.map(({id,stamp,sameText,proofSame,measured})=>({id,stamp,sameText,proofSame,measured}));
  assert.equal(hash(signature),spec.seal,'Changed evidence invalidates the review for '+game);
  const choices=new Map();
  for(const [field,items] of Object.entries(spec.choices)) for(const [seq,explanation] of items)
    for(const n of ranges(seq)){
      const key='action:'+n+'/'+field;
      assert.ok(!choices.has(key) && explanation.trim().length>0);
      choices.set(key,explanation);
    }
  for(const recovery of fresh.recoveryExamples??[]){
    const k=recovery.machineChecks;
    assert.ok(k.capturedBeforeRecovery && k.evidenceAvailableBeforeRecovery && k.actualTargetBoardVerified && k.resultFactsRecomposed);
    assert.deepEqual(recovery.publicBefore.frame,fresh.examples[recovery.sequence-1].publicAfter.frame);
    assert.deepEqual(recovery.publicAfter.frame,fresh.examples[recovery.sequence].publicBefore.frame);
    assert.deepEqual(recovery.publicAfter.frame,recovery.targetBoard);
  }
  const approved=new Map();
  for(const {id,previous,row,sameText,proofSame,measured} of rows){
    const unchanged=sameText&&proofSame;
    const explicit=choices.get(id)??spec.recoveries?.[id];
    if(explicit)choices.delete(id);
    if(row.operation)assert.ok(explicit && sameText,'Require a separate recovery review');
    const pass=!!explicit || (unchanged && previous.verdict==='approved');
    const retained=unchanged && !explicit;
    if(pass){
      assert.ok(row.composedText && row.composedText!==row.legacyText && row.evidence.length && row.decisiveFacts.length);
      if(measured){
        const e=fresh.examples[row.sequence-1];
        assert.equal(e.physicalEvidence.decisionRef,e.choice.capturedAt.observationRef);
        assert.equal(e.physicalEvidence.returnRef,e.receipt.nativeCheck.observationRef);
        assert.ok(row.evidence.includes(e.physicalEvidence.returnRef));
      }
      approved.set(id,row.channel);
    }
    row.verdict=pass?'approved':'rejected';
    for(const key of ['grammaticalEnglish','understandableWithoutProofPanel','improvesExplanation','faithfulToDecision'])
      row[key]=explicit?true:retained?previous[key]:key==='improvesExplanation'?false:null;
    row.reviewNotes=explicit || (retained && previous.reviewNotes) || spec.refusals?.[id] ||
      spec.rejected?.[row.channel] || 'This wording does not establish a clearer account of the measured effect or the next decision. Keep the original.';
    const guide=previous.coordinateGuide??spec.guide;
    if(guide)row.coordinateGuide=guide;
    row.priorComparison={sourceSha:initial.sourceSha,verdict:previous.verdict,sameText,proofSame,retained};
  }
  assert.equal(choices.size,0,'Every editorial decision must resolve independently');
  const out=join(root,'native-'+spec.sha.slice(0,8));
  const archive=archives.get(out)??{sourceSha:spec.sha,files:[],run:batch.run};
  archives.set(out,archive);
  for(const file of [game+'-source-proof.json.gz',game+'-receipt.json',game+'-route-comparison.json',
    'viewer/'+game.toLowerCase()+'.json.gz',game+'-delta.json',game+'-comparisons.pending.json']){
    const to=join(out,file);
    mkdirSync(dirname(to),{recursive:true});
    copyFileSync(join(native,file),to);
    archive.files.push({path:file,sha256:hash(readFileSync(to))});
  }
  const catalogue=join(base,'reviews',game+'.json');
  write(catalogue,review);
  const installed=JSON.parse(execFileSync(process.execPath,['scripts/install-sic-clarity-lot-1-viewer.mjs',out,catalogue,target],{encoding:'utf8'}));
  const channels=['reason','expectation','result'];
  const counts=channels.map(c=>installed.counts[c].approved);
  assert.equal(counts.reduce((a,b)=>a+b,0),approved.size);
  assert.equal(approved.size,spec.expectedWhite,game+' individual count');
  const triplets=rows.filter(x=>x.row.channel==='reason' && channels.every(c=>approved.has(x.id.split('/')[0]+'/'+c))).length;
  const coverage=decisiveCoverage(fresh);
  const grade=Math.round(2*(spec.axes.reduce((a,b)=>a+b,0)+coverage.score))/10;
  const result={game,sourceSha:spec.sha,levels:initial.levels,commands:initial.commands,recoveries:initial.operations-initial.commands,
    fields:initial.fields,before:channels.map(c=>initial[c]),after:counts,white:approved.size,orange:initial.fields-approved.size,
    triplets,coverage,axes:spec.axes,previousGrade:initial.grade,grade,provisional:true,seal:spec.seal,reviewSha256:installed.reviewSha256,
    proofSha256:installed.proofSha256,highlights:spec.highlights,limits:spec.limits,next:spec.next};
  console.log('REVIEW '+JSON.stringify(result));
  results.push(result);manifest.set(game,installed);
  request.actions[game]=spec.actions;request.nativeSources[game]=spec.sha;
}
for(const [out,index] of archives)write(join(out,'artifact-index.json'),index);
write(indexPath,{schema:'sic.clarity-lot-1-viewer-manifest.v1',games:[...manifest.values()]});
write(join(base,task.id+'-results.json'),results);
write(join(base,task.id+'-browser.json'),request);
