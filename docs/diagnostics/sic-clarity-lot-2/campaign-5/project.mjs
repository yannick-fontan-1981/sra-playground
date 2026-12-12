import {twelfthRegistry} from '../campaign-13/import-reviews.mjs';
import {eleventhRegistry} from '../campaign-12/import-reviews.mjs';
import {tenthRegistry} from '../campaign-11/import-reviews.mjs';
import {ninthRegistry} from '../campaign-10/import-reviews.mjs';
import {eighthRegistry} from '../campaign-9/import-reviews.mjs';
import {seventhRegistry} from '../campaign-8/import-reviews.mjs';
import {sixthRegistry} from '../campaign-7/import-reviews.mjs';
// Verify C5 against the rebuilt C4 receipt before supplying the real viewer.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { createGunzip, gzipSync } from 'node:zlib';
import { choiceReasonClause } from '../../../../src/sic/choice-rationale.ts';
import { resolutionSentence, resultClauses } from '../../../../src/sic/resolution-language-en.ts';
import { controlHoldingClause } from '../../../../src/sic/control-language-en.ts';
import { exactFieldPresentation } from '../../../../src/sic/resolution-explanation-migration.ts';
import { choiceClauseShapeSha256 } from '../../../../scripts/sic-choice-rationale-review.mjs';
import { selectDecisiveMoments } from '../../../../scripts/sic-explainability-rating.mjs';

const [dir,out] = process.argv.slice(2);
const read = p => JSON.parse(readFileSync(p));
const local = p => new URL(p,import.meta.url);
const hash = s => createHash('sha256').update(s).digest('hex');
const canonical = ref => ref.slice(ref.indexOf(':epoch:'));
const c4 = read(local('../campaign-4/review-index.json'));
const readings = read(local('readings.json')), approvals = read(local('verdicts.json'));
const receipt = read(join(out,'field-review-viewer.json'));
import { fifthRegistry } from '../campaign-6/import-reviews.mjs';
const registry = fifthRegistry(sixthRegistry(seventhRegistry(eighthRegistry(ninthRegistry(tenthRegistry(eleventhRegistry(twelfthRegistry(read('src/sic/exact-field-reviews.json')))))))));
const prev = readFileSync(join(out,'field-reviews.json'));
assert.equal(hash(prev), c4.registrySha256);
const merged = JSON.parse(prev);
const key = (g,n,f) => [g,n,f].join('/');
const pending = new Map();
for (const a of approvals) {
  const {game:g,sequence:n,channel:f,signature} = a;
  assert.equal(merged[g][f][n-1],null);
  assert.equal(registry[g][f][n-1],signature);
  assert.match(signature,/^[a-f0-9]{64}$/);
  merged[g][f][n-1] = signature;
  pending.set(key(g,n,f),a);
}
assert.equal(pending.size,10);
assert.deepEqual(merged,registry,'C4 and all other lots must be retained');
const channels = ['reason','expectation','result'];
const report = [], corpus = {}, traces = {};
const saved = new Map(receipt.cases.map(r=>[key(r.game,r.sequence,''),r]));
for (const base of c4.rows) {
  const g = base.game, src = receipt.sources[g], review = readings[g];
  const native = read(join(dir,g,'native.jsonl'));
  assert.equal(native.sourceSha,src.source);
  assert.deepEqual(native.recoveries,{reset:0,undo:0},'Index recovery events separately before rating');
  assert.equal(native.levelStats.length,base.levels);
  assert.equal(new Set(review.actions).size, review.actions.length);
  assert.ok(review.axes.length===4 && review.axes.every(x=>x>=0 && x<=5));
  const rows=[], samples=[], known=new Set(), actions=new Map(), counts=[0,0,0];
  let triplets=0;
  const input = createReadStream(join(dir,g,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip());
  for await (const line of createInterface({input})) {
    const r=JSON.parse(line);
    if (r.kind!=='action') { assert.notEqual(r.kind,'recovery'); continue; }
    const n=r.sequence, s=r.summary, choice=s.choice, level=r.level, palette=r.publicBefore.palette;
    assert.equal(n, rows.length+1);
    assert.equal(r.sourceSha,src.source);
    assert.deepEqual(choice,r.decision.resolutionEvidence.choice);
    assert.deepEqual(JSON.parse(JSON.stringify(choiceReasonClause(choice))),s.reasoning.why,g+' A'+n+' native Why');
    const expected=saved.get(key(g,n,'')).expected;
    actions.set(n,level);
    if(s.decisionBoard)known.add(r.decisionRef);
    for(const e of s.evidence??[])if(e.observationRef && actions.get(e.beforeAction??e.action)===e.level)known.add(e.observationRef);
    const prior=new Set(known), returnedRef=s.reasoning.evidenceRef;
    if(returnedRef)known.add(returnedRef);
    const knownCitedEvidence=choice.evidence.filter(ref=>prior.has(ref));
    const fields={};
    for(const [i,field] of channels.entries()){
      const address=key(g,n,field), approval=pending.get(address);
      const legacy=[s.rationale,s.expected,s.result][i];
      const clauses=i===2 ? [...(s.controlHoldingClaim?[controlHoldingClause(s.controlHoldingClaim)]:[]),...resultClauses(s)]
        :[i===0?s.reasoning.why:s.reasoning.expected];
      const options=clauses.map(clause=>resolutionSentence(clause,palette,choice)).filter(Boolean);
      const shown=clauses.map(clause=>exactFieldPresentation({gameCode:g,field,clause,palette,choice,legacy,returnedRef,
        knownEvidence:i===2?known:prior},registry)).find(Boolean);
      if(approval){
        assert.equal(expected[field].status,'prewritten',address);
        assert.equal(expected[field].text,legacy.trim());
        assert.ok(shown && shown.text!==legacy && options.includes(shown.text),address);
        if(i===2)assert.equal(returnedRef,r.receipt.nativeCheck.observationRef);
        else if(i===0)assert.ok(!r.audit.missingWhy && !r.audit.restatedPlan);
        const proof={game:g,sequence:n,level,channel:field,criterion:choice.criterion,sourceSha:r.sourceSha,
          artifact:src.artifact,signature:registry[g][field][n-1],before:canonical(r.decisionRef),
          beforeHash:hash(JSON.stringify(r.publicBefore.frame)),
          ...(i===2?{after:canonical(returnedRef),afterHash:hash(JSON.stringify(r.publicAfter.frame))}:{}),
          cited:[...new Set(choice.evidence.map(canonical))],legacy,composed:shown.text,legacyHash:hash(legacy),composedHash:hash(shown.text)};
        assert.deepEqual(proof,approval,address);
        expected[field]=shown;
        pending.delete(address);
      }
      if(shown) { assert.deepEqual(shown,expected[field],address); counts[i]++; }
      else { assert.equal(expected[field].status,'prewritten',address); assert.equal(expected[field].text,legacy?.trim()); }
      fields[field]={structured:shown?.text??options[0]??null,category:expected[field].status};
      if(review.actions.includes(n))Object.assign(fields[field],{options,legacy,visible:expected[field].text});
    }
    if(channels.every(f=>fields[f].category==='composed_qualified'))triplets++;
    const row={game:g,kind:r.kind,level,sequence:n,criterion:choice.criterion,clauseShapeSha256:choiceClauseShapeSha256(choice.clause),
      fields,choice:{facts:!!choice.facts,clause:!!choice.clause},knownCitedEvidence,summary:{check:s.check}};
    rows.push(row);
    if(review.actions.includes(n))samples.push({...row,choice,decisionRef:r.decisionRef,returnedRef});
  }
  assert.equal(rows.length,base.actions);
  assert.deepEqual(samples.map(r=>r.sequence),review.actions);
  const moments=selectDecisiveMoments(rows,native.levelStats.map(l=>({level:l.level,status:l.won?'won':'stopped'})));
  const complete=moments.filter(m=>m.hasDynamicTriplet&&m.sourceChoiceRetained&&m.priorEvidenceLinked).length;
  const axes=[...review.axes, Math.round(50*complete/moments.length)/10];
  const score=Math.round(axes.reduce((a,b)=>a+b,0)*2+1e-8)/10;
  const white=counts.reduce((a,b)=>a+b,0);
  report.push({game:g,previous:base.scoreAfter,score,axes,complete,moments:moments.length,source:src.source,
    actions:review.actions,sampleSha256:hash(JSON.stringify(samples)),counts,white,orange:3*base.actions-white,triplets});
  corpus[g]=samples;
  traces[g]=moments;
}
assert.equal(pending.size,0);
assert.equal(report.length,22);
const save=(path,value)=>writeFileSync(join(out,path),JSON.stringify(value)+'\n');
writeFileSync(join(out,'reviews-c5.json.gz'),gzipSync(JSON.stringify({corpus,traces})));
save('quality-c5.json',report);
const sum=f=>report.reduce((a,b)=>a+b[f],0);
assert.equal(sum('white'),9859);
const summary={white:sum('white'),orange:sum('orange'),triplets:sum('triplets'),moments:sum('moments'),
  complete:sum('complete'),cases:sumSamples(),sha256:hash(JSON.stringify(report))};
function sumSamples(){return report.reduce((n,r)=>n+r.actions.length,0)}
console.log('C5',JSON.stringify(summary));
save('field-review-viewer.json',receipt);
save('field-reviews.json',merged);
