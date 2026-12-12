import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync,writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
// node verify-dnoi.mjs native.jsonl.audit.jsonl extracted-C13 [detailed-reading.json]
// Replay the two readers against the same 59 native commands and boards.
// This test never creates or changes a certificate.
const load=p=>import(pathToFileURL(resolve('src/sic/'+p+'.ts')));
const [{exactFieldDigest,exactFieldPresentation},{resolutionSentence},{repairResult},{fieldRepairReturn},
  {ordinaryPresentation},{fieldRepairStep},{fieldRepairChoice},{captureChoiceRationale}]=await Promise.all(
  ['resolution-explanation-migration','resolution-language-en','pattern-finding','field-repair-return',
    'decision-reading','choice-field-repair-step','choice-spatial-rationales','choice-rationale'].map(load));
const [native,c13,out] = process.argv.slice(2);
const sha=s=>createHash('sha256').update(s).digest('hex');
const corpus=readFileSync(c13+'/field-review-viewer/DNOI.json.gz');
assert.equal(sha(corpus),'c68be1cfb7561dbe03c60d3677dd649af6aa28caf04bd3994c10635a5f532d28');
const installed=JSON.parse(readFileSync('src/sic/field-repair-revalidations.json'));
const before=JSON.parse(gunzipSync(corpus)).levels.flatMap(l=>l.timeline);
const journal=readFileSync(native,'utf8').trim().split('\n').map(s=>JSON.parse(s)).filter(r=>r.kind==='action');
const registry=JSON.parse(readFileSync('src/sic/exact-field-reviews.json'));
const refs=new Set(), paired={}, records=[];
let negatives=0;
assert.equal(before.length,59);
assert.equal(journal.length,before.length);
for (const [i,r] of journal.entries()) {
 const a=before[i],b=r.summary, seq=i+1;
 assert.equal(seq,b.action);
 for(const k of ['command','decisionBoard','proof','evidence','check','execution','rationale','expected','result']) assert.deepEqual(a[k],b[k],seq+' '+k);
 const c=b.choice, {stepEffectKnown,sameColor,size,click,earlier,...remaining}=c.facts;
 assert.deepEqual(remaining,a.choice.facts);
 for(const key of ['capturedAt','continuation','criterion','evidence','expected']) assert.deepEqual(c[key],a.choice[key],seq+' '+key);
 assert.deepEqual(click,[r.command.data.x,r.command.data.y]);
 assert.deepEqual(size,remaining.modelInputs.fields[0].size);
 assert.equal(sameColor,remaining.priorRewrites.filter(z=>z.expected===remaining.expected).length);
 assert.equal(stepEffectKnown,remaining.priorRewrites.length>=2&&sameColor>0);
 assert.deepEqual(earlier,journal.slice(i-c.capturedAt.stepIndex,i).map(z=>{const {point,before,expected}=z.summary.choice.facts;return {point,before,expected};}));
 const root=journal[i-c.capturedAt.stepIndex];
 const {effectSupportScope,...facts}=remaining;
 const currentChoice=fieldRepairStep(facts,c.evidence,{ref:root.decisionRef,rows:root.publicBefore.frame,
   command:{action_ref:'ACTION6',data:r.command.data},size,palette:r.publicBefore.palette,earlier});
 assert.deepEqual(captureChoiceRationale(currentChoice,c.capturedAt,c.continuation),c,seq+' current producer');
 const originalChoice=fieldRepairChoice(facts,c.evidence);
 assert.deepEqual(captureChoiceRationale(originalChoice,c.capturedAt,c.continuation),a.choice,seq+' original producer');
 const boards={before:r.publicBefore.frame,after:r.publicAfter.frame,frames:r.publicAfter.frames};
 const won=r.publicAfter.levelsCompleted>r.publicBefore.levelsCompleted;
 assert.deepEqual(JSON.parse(JSON.stringify(repairResult(r.receipt,a.choice,won,boards))),a.reasoning.finding,seq+' original measured return');
 assert.deepEqual(JSON.parse(JSON.stringify(fieldRepairReturn(r.receipt,b.choice,won,boards))),b.reasoning.finding,seq+' current measured return');
 refs.add(c.capturedAt.observationRef); refs.add(b.reasoning.evidenceRef);
 for(const [field,clause,legacy] of [['reason','why','rationale'],['expectation','expected','expected'],['result','finding','result']]){
  const make=s=>({gameCode:r.game,field,choice:s.choice,clause:s.reasoning[clause],palette:r.publicBefore.palette,
      legacy:s[legacy],returnedRef:field==='result'?s.reasoning.evidenceRef:undefined,knownEvidence:refs});
  const old=make(a),fresh=make(b), oldHash=exactFieldDigest(old), currentHash=exactFieldDigest(fresh);
  assert.equal(oldHash,registry.DNOI[field][i],seq+' '+field+' historical');
  assert.ok(oldHash&&currentHash&&oldHash!==currentHash,seq+' '+field+' digest');
  assert.equal(paired[oldHash],undefined);
  const previous=resolutionSentence(old.clause,old.palette,old.choice),text=resolutionSentence(fresh.clause,fresh.palette,fresh.choice);
  if(field==='expectation') assert.equal(previous,text);
  assert.notEqual(text,fresh.legacy);
  paired[oldHash]=currentHash;
  records.push({sequence:seq,level:r.level,field,command:r.command,oldHash,currentHash,previous,text});
  {
   assert.equal(installed[oldHash],currentHash);
   const shown=ordinaryPresentation(fresh);
   assert.deepEqual(shown,{status:'composed_qualified',text,variant:'exact-'+currentHash});
   assert.equal(exactFieldPresentation(fresh,{}),undefined);
   assert.equal(exactFieldPresentation({...fresh,legacy:fresh.legacy+'!'},registry),undefined);
   assert.equal(exactFieldPresentation({...fresh,knownEvidence:new Set()},registry),undefined);
   assert.equal(exactFieldPresentation({...fresh,choice:{...c,facts:{...c.facts,click:[0,0]}}},registry),undefined);
   negatives+=4;
   if(field==='result'){
     assert.equal(exactFieldPresentation({...fresh,returnedRef:undefined},registry),undefined);
     negatives++;
   }
  }
 }
}
assert.deepEqual(paired,installed);
const modified=records.filter(r=>r.previous!==r.text);
assert.equal(modified.length,118);
assert.equal(negatives,767);
assert.equal(sha(JSON.stringify(records)),'5b7c5e818ada7b1ce83aafd666bc8574f616c60bb2f5a74205ec7fc2f5255502');
if(out)writeFileSync(out,JSON.stringify(records,null,2)+'\n');
console.log(JSON.stringify({archiveSha256:sha(corpus),actions:journal.length,pairs:records.length,negatives,
  changed:modified.length,identical:records.length-modified.length,reviewSha256:sha(JSON.stringify(records))},null,2));
