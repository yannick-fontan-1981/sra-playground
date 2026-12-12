import {twelfthRegistry} from '../campaign-13/import-reviews.mjs';
import {eleventhRegistry} from '../campaign-12/import-reviews.mjs';
import {tenthRegistry} from '../campaign-11/import-reviews.mjs';
import {ninthRegistry} from '../campaign-10/import-reviews.mjs';
import {eighthRegistry} from '../campaign-9/import-reviews.mjs';
import {seventhRegistry} from '../campaign-8/import-reviews.mjs';
import {sixthRegistry} from '../campaign-7/import-reviews.mjs';
// Run after the byte-for-byte C5 reconstruction. Read the action stream once,
// before touching the evidence for the next command. No search or simulation.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,createReadStream,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createInterface} from 'node:readline';
import {createGunzip,gzipSync} from 'node:zlib';
import {choiceClauseShapeSha256} from '../../../../scripts/sic-choice-rationale-review.mjs';
import {qualityAxes,buildGameQualityCorpus,compileQualityRatings} from '../../../../scripts/sic-explainability-rating.mjs';
import {planReading,exactFieldPresentation} from '../../../../src/sic/resolution-explanation-migration.ts';
import {resolutionSentence,resultClauses} from '../../../../src/sic/resolution-language-en.ts';
import {controlHoldingClause} from '../../../../src/sic/control-language-en.ts';

const [dir,out] = process.argv.slice(2);
const draft=process.argv.includes('--draft');
const hash = x => createHash('sha256').update(x).digest('hex');
const sha = x => hash(JSON.stringify(x));
const local = p => new URL(p,import.meta.url);
const read = p => JSON.parse(readFileSync(p));
const save = (p,x) => writeFileSync(join(out,p),JSON.stringify(x)+'\n');
const old=read(local('../campaign-5/quality-c5.json'));
const receipt=read(join(out,'field-review-viewer.json'));
const initial=readFileSync(join(out,'field-reviews.json'));
assert.equal(hash(initial),'00cdaec5702ab9c5b15c58e68eacbce8c137ec1dd35e785cfe977b3461be1a73');
const baseline=JSON.parse(initial), registry=JSON.parse(initial);
const byId=new Map(receipt.cases.map(c=>[c.game+'/'+c.sequence,c.expected]));
const reviewed=read(local('readings.json'));
const opinion=read(local('axes.json'));
const fields=['reason','expectation','result'];
const approvals=[], comparisons=[], games=[], ratings={}, report=[], traces={};
const ref=s=>s.slice(s.indexOf(':epoch:'));
const histories={previous:0,retained:0,foreign:0,added:0,reworded:0,identicalRenewals:0};
for(const [code,group] of Object.entries(registry))if(!old.some(x=>x.game===code))
  histories.foreign+=Object.values(group).flat().filter(Boolean).length;
assert.equal(histories.foreign,11336);

for(const base of old){
  const g=base.game, src=receipt.sources[g], selection=reviewed[g]??{};
  const native=read(join(dir,g,'native.jsonl'));
  const rows=[], samples=[], known=new Set(), seen=new Map(), counts=[0,0,0];
  const stream=createReadStream(join(dir,g,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip());
  for await(const line of createInterface({input:stream})){
    const r=JSON.parse(line);
    if(r.kind!=='action'){ assert.notEqual(r.kind,'recovery'); continue; }
    const {sequence:n,level,summary:s,decisionRef}=r, {choice,projectedPaths}=s;
    const expected=byId.get(g+'/'+n), palette=r.publicBefore.palette;
    assert.equal(n,rows.length+1);
    assert.equal(src.source,r.sourceSha);
    assert.equal(choice.capturedAt.observationRef,decisionRef);
    assert.deepEqual(choice,r.decision.resolutionEvidence.choice);
    const wanted=selection[n];
    const before=sha(r.publicBefore.frame);
    assert.ok(decisionRef.endsWith(':frame:'+before.slice(0,16)));
    seen.set(n,level);
    if(s.decisionBoard)known.add(decisionRef);
    for(const e of s.evidence??[])if(e.observationRef&&seen.get(e.beforeAction??e.action)===e.level)known.add(e.observationRef);
    const prior=new Set(known), returnedRef=s.reasoning.evidenceRef;
    const knownCitedEvidence=choice.evidence.filter(x=>prior.has(x));
    if(returnedRef)known.add(returnedRef);
    const row={game:g,level,sequence:n,kind:'action',criterion:choice.criterion,
      clauseShapeSha256:choiceClauseShapeSha256(choice.clause),fields:{},choice:{facts:!!choice.facts,clause:!!choice.clause},
      knownCitedEvidence,summary:{check:s.check},decisionRef};
    for(const [i,field] of fields.entries()){
      const id=[g,n,field].join('/'), legacy=[s.rationale,s.expected,s.result][i];
      const clauses=i===2?[...(s.controlHoldingClaim?[controlHoldingClause(s.controlHoldingClaim)]:[]),...resultClauses(s)]
        :[i===0?s.reasoning.why:s.reasoning.expected];
      const inputs=clauses.map(clause=>({gameCode:g,field,choice,clause,projectedPaths,palette,legacy,returnedRef,
        knownEvidence:i===2?known:prior}));
      const previous=expected[field], white=previous.status==='composed_qualified';
      const token=baseline[g][field][n-1];
      const candidates=clauses.map(c=>resolutionSentence(c,palette,choice)).filter(Boolean);
      const oldText=white?previous.text:candidates[0]??null;
      if(white){ histories.previous++; assert.ok(token); }
      if(wanted?.includes(field)){
        assert.notEqual(field,'result');
        assert.ok(!r.sourceDirty&&!r.projectionError&&!r.audit.invalidChoice&&!r.audit.futureEvidence&&!r.audit.untraceableEvidence&&!r.audit.foreignEvidence);
        if(!i)assert.ok(!r.audit.missingWhy&&!r.audit.restatedPlan);
        const alt=planReading(inputs[0]);
        assert.ok(alt,id);
        const routeBound=i===1 && !planReading({...inputs[0],projectedPaths:undefined});
        if(routeBound)assert.deepEqual(projectedPaths,r.decision.resolutionEvidence.projectedPaths);
        assert.ok(!planReading({...inputs[0],knownEvidence:new Set()}));
        assert.deepEqual(alt,planReading({...inputs[0],returnedRef:undefined}));
        if(white){
          assert.deepEqual(exactFieldPresentation(inputs[0],baseline),previous,id);
          assert.notEqual(alt.text,previous.text,id);
          histories.reworded++;
        }else{ assert.equal(token,null,id); histories.added++; }
        assert.notEqual(alt.text,legacy?.trim());
        registry[g][field][n-1]=alt.signature;
        const proof={game:g,sequence:n,level,channel:field,criterion:choice.criterion,sourceSha:src.source,
          artifact:src.artifact,previous:token,signature:alt.signature,before:ref(decisionRef),beforeHash:before,
          cited:[...new Set(choice.evidence.map(ref))],legacyHash:hash(legacy??''),composedHash:hash(alt.text),
          ...(routeBound?{pathHash:sha(projectedPaths)}:{})};
        approvals.push(proof);
        expected[field]={status:'composed_qualified',text:alt.text,variant:'exact-'+alt.signature};
      }
      const shown=inputs.map(x=>exactFieldPresentation(x,registry)).find(Boolean);
      if(shown){assert.deepEqual(shown,expected[field],id);counts[i]++;if(white)histories.retained++;}
      else {assert.equal(expected[field].status,'prewritten',id);assert.equal(expected[field].text,legacy?.trim(),id);}
      row.fields[field]={structured:shown?.text??oldText,category:expected[field].status};
      if(wanted)Object.assign(row.fields[field],{legacy,previousCandidates:candidates,previousDisplay:previous,
        display:expected[field],decision:wanted.includes(field)?white?'reword':'admit':white?'preserve':'keep legacy'});
    }
    rows.push(row);
    if(wanted){
      const sample={...row,choice,projectedPaths,returnedRef};
      comparisons.push(sample);
      samples.push({id:g+':L'+level+':action:'+n,variant:row.criterion+':'+row.clauseShapeSha256,
        level,sequence:n,kind:row.kind,texts:Object.fromEntries(fields.map(f=>[f,row.fields[f].structured]))});
    }
  }
  assert.deepEqual(samples.map(s=>s.sequence),Object.keys(selection).map(Number));
  const levels=native.levelStats.map(l=>({level:l.level,status:l.won?'won':'stopped'}));
  const corpus=buildGameQualityCorpus({code:g,target:levels.length,candidate:{levels,officialLevelsCompleted:levels.filter(l=>l.status==='won').length}},
    rows,{actions:rows.length,recoveries:0});
  const {dynamicDecisiveCoverage:coverage,historicalMigration:hist}=corpus;
  assert.equal(coverage.denominator,base.moments);
  traces[g]=corpus.decisiveMoments;
  const white=counts.reduce((x,y)=>x+y,0);
  const entry={game:g,previous:base.score,counts,white,orange:rows.length*3-white,triplets:hist.allThreeQualified,
    moments:coverage.denominator,complete:coverage.numerator,source:src.source};
  if(samples.length){
    const sampleSha256=sha(comparisons.filter(x=>x.game===g));
    games.push({...corpus,samples,sampleSha256});
    const {axes,comments}=opinion[g];
    ratings[g]={sampleSha256,reviewedSamples:samples.map(x=>x.id),reviewExtent:'partial',
      dimensions:Object.fromEntries(qualityAxes.slice(0,4).map((a,i)=>[a,{score:axes[i],reason:comments[i]}])),
      limitations:'Relecture ciblée. Les avis antérieurs restent la référence hors des fenêtres signalées.'};
    Object.assign(entry,{campaign:6,actions:samples.map(x=>x.sequence),sampleSha256,axes:[...axes,coverage.score]});
  }else{
    assert.deepEqual(counts,base.counts);
    assert.equal(coverage.numerator,base.complete);
    Object.assign(entry,{campaign:5,actions:base.actions,sampleSha256:base.sampleSha256,axes:base.axes,score:base.score});
  }
  report.push(entry);
}
const sourceSha=readFileSync(join(out,'source.sha'),'utf8').trim();
const quality=compileQualityRatings({games,sourceSha},{schema:'sic.explainability-quality-review.v1',games:ratings,sourceSha});
for(const r of report)if(r.campaign===6)r.score=quality.perGame[r.game].score;
const sum=k=>report.reduce((a,b)=>a+b[k],0);
assert.equal(histories.previous,9859);
assert.equal(histories.retained,histories.previous);
assert.equal(sum('white'),histories.retained+histories.added);
assert.equal(sum('moments'),1120);
const account={...histories,white:sum('white'),orange:sum('orange'),triplets:sum('triplets'),complete:sum('complete'),
  moments:sum('moments'),reviewed:comparisons.length,counts:fields.map((f,i)=>report.reduce((a,r)=>a+r.counts[i],0)),
  mean:sum('score')/report.length,clarity:report.reduce((s,r)=>s+r.axes[0],0)/report.length,registry:hash(JSON.stringify(registry)+'\n')};
for(const [name,x] of Object.entries({'verdicts.json':approvals,'quality-c6.json':report,'account-c6.json':account})){
  save(name,x);
  if(!draft)assert.equal(sha(x),sha(read(local(name))),name);
}
if(!draft)assert.equal(account.registry,hash(JSON.stringify(sixthRegistry(seventhRegistry(eighthRegistry(ninthRegistry(tenthRegistry(eleventhRegistry(twelfthRegistry(read('src/sic/exact-field-reviews.json')))))))))+'\n'));
save('ratings-c6.json',quality);
save('field-review-viewer.json',receipt);
save('field-reviews.json',registry);
writeFileSync(join(out,'reviews-c6.json.gz'),gzipSync(JSON.stringify({sourceSha,comparisons,traces})));
console.log('C6',JSON.stringify(account));
