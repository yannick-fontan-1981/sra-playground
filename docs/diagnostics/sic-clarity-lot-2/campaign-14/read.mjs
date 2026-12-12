import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {captureLoad,loadCandidate} from '../../../../src/sic/load-reading.ts';
const before=JSON.parse(fs.readFileSync('/tmp/results/before.json'));
const reviews=[];
for await(const line of createInterface({input:fs.createReadStream('/tmp/actions.gz').pipe(createGunzip())})){
 const row=JSON.parse(line), n=row.sequence;
 if(row.kind!=='action'||n<16||n>64||n===32)continue;
 const {summary:s,publicBefore:b,publicAfter:a,receipt:r}=row,c=s.choice;
 const old=before.rows[n-1], proof=captureLoad(c,r,b.frame,a.frame,a.frames);
 if(!proof){console.log('MISSING',n);continue;}
 const knownEvidence=new Set([...c.evidence,row.decisionRef,r.nativeCheck.observationRef]);
 for(const [i,span] of old.fields.entries()){
   const field=span.field;
   const input={gameCode:row.game,choice:c,knownEvidence,field,legacy:[s.rationale,s.expected,s.result][i],palette:b.palette,
     clause:[s.reasoning.why,s.reasoning.expected,s.reasoning.finding][i],returnedRef:r.nativeCheck.observationRef};
   const prior={status:span.status,text:span.text.replace(/^Prewritten explanation · /,''),variant:span.variant};
   if(span.orange)assert.equal(input.legacy,prior.text);
   const p=loadCandidate(input,proof,prior);
   if(!p){
     if(span.orange)console.log('SKIP',n,field,!!proof.after,c.evidence.includes(row.decisionRef));
     continue;
   }
   assert.deepEqual(c,row.decision.resolutionEvidence.choice);
   assert.equal(r.nativeCheck.observationRef,s.reasoning.evidenceRef);
   const invalidCommand={...r,command:r.command+1};
   assert.equal(captureLoad(c,invalidCommand,b.frame,a.frame,a.frames),undefined);
   const refuted=captureLoad(c,{...r,nativeCheck:{...r.nativeCheck,matched:false}},b.frame,a.frame,a.frames);
   const other={...proof,before:a.frame};
   const missing={...input,knownEvidence:new Set()};
   assert.equal(loadCandidate(missing,proof,prior),undefined);
   assert.equal(loadCandidate({...input,choice:{...c,invalid:true}},proof,prior),undefined);
   assert.equal(loadCandidate({...input,choice:{...c,facts:{...c.facts,pickupOrder:undefined}}},proof,prior),undefined);
   assert.equal(loadCandidate({...input,choice:{...c,facts:{...c.facts,actor:[0,0,0,0]}}},proof,prior),undefined);
   assert.equal(loadCandidate(input,other,prior),undefined);
   if(field==='result'){
     assert.equal(loadCandidate({...input,returnedRef:row.decisionRef},proof,prior),undefined);
     const ended=captureLoad(c,{...r,publicBoundary:{fromState:'NOT_FINISHED',state:'WIN',completed:1,total:2}},b.frame,a.frame,a.frames);
     assert.equal(loadCandidate(input,ended,prior),undefined);
     assert.equal(loadCandidate(input,refuted,prior),undefined);
     assert.equal(loadCandidate(input,{...proof,after:b.frame},prior),undefined);
     assert.equal(loadCandidate(input,{...proof,guard:'different'},prior),undefined);
     assert.equal(loadCandidate(input,{before:b.frame},prior),undefined);
     assert.equal(loadCandidate(input,captureLoad(c,r,b.frame,a.frame,[]),prior),undefined);
   }else{
     assert.deepEqual(loadCandidate({...input,returnedRef:undefined},refuted,prior),p);
     assert.deepEqual(loadCandidate(input,{before:b.frame},prior),p);
     assert.equal(loadCandidate({...input,clause:undefined},proof,prior),undefined);
   }
   assert.notEqual(loadCandidate({...input,legacy:input.legacy+'?'},proof,prior)?.digest,p.digest);
   assert.notEqual(loadCandidate({...input,gameCode:'witness'},proof,prior)?.digest,p.digest);
   const decision={sequence:n,level:old.level,field,previous:span.text,...p};
   reviews.push(decision);

 }
}
fs.writeFileSync('/tmp/results/reviews.json',JSON.stringify(reviews,null,2)+'\n');
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
assert.deepEqual(reviews,read('./verdicts.json'));
assert.deepEqual(reviews.map(v=>v.digest),read('../../../../src/sic/load-reviews.json'));
assert.equal(new Set(reviews.map(v=>v.digest)).size,reviews.length);
console.log('C14',reviews.length,'exact independent reviews, including mutation controls');
