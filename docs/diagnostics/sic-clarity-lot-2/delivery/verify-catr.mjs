import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {measuredObservation} from '../../../../src/sic/measured-observation.ts';
import {exactFieldDigest,planReading,exactFieldPresentation} from '../../../../src/sic/resolution-explanation-migration.ts';
import {resultClauses} from '../../../../src/sic/resolution-language-en.ts';
import assert from 'node:assert/strict';
const sha=x=>createHash('sha256').update(x).digest('hex');
const archive=JSON.parse(gunzipSync(readFileSync(process.argv[3]+'/field-review-viewer/CATR.json.gz')));
const old=archive.levels.flatMap(l=>l.timeline),registry=JSON.parse(readFileSync('src/sic/exact-field-reviews.json'));
const journal=readFileSync(process.argv[2],'utf8').trim().split('\n').map(JSON.parse).filter(x=>x.kind==='action');
const data={},ledger=[],session='sra-v6-'+crypto.randomUUID();
for(const row of journal){
 const n=row.sequence,prior=old[n-1],s=prior;
 if(n<109||n>111)continue;
 assert.deepEqual(row.decision.resolutionEvidence.choice,prior.choice);
 assert.equal(row.receipt.nativeCheck.observationRef,s.reasoning.evidenceRef);
 const q=s.choice;
 let values=[];
 for(const [field,clauses,legacy] of [['reason',[s.reasoning.why],s.rationale],['expectation',[s.reasoning.expected],s.expected],['result',resultClauses(s),s.result]]){
  const token=registry.CATR[field][n-1];if(!token)continue;
  const candidates=clauses.map(clause=>({gameCode:'CATR',field,choice:q,clause,legacy,palette:archive.palette,refs:[...q.evidence,s.reasoning.evidenceRef],returnedRef:s.reasoning.evidenceRef}));
  const def=x=>({...x,knownEvidence:new Set(x.refs)});
  const input=candidates.find(x=>exactFieldPresentation(def(x),registry));
  assert.ok(input,n+'/'+field+' missing base');
  const current=exactFieldPresentation(def(input),registry);
  const random=JSON.parse(JSON.stringify(input).replaceAll(row.sessionId,session));
  const after=exactFieldPresentation(def(random),registry);
  if(n===111){assert.equal(after?.text,current.text);continue;}
  assert.deepEqual(after,current);
  assert.equal(current.variant,'exact-'+token);
  if(field==='result') assert.deepEqual(JSON.parse(JSON.stringify(measuredObservation(row.receipt,row.decision,false,
    {before:row.publicBefore.frame,after:row.publicAfter.frame,frames:row.publicAfter.frames}))),prior.reasoning.observation);
  const invalid=(fn)=>{const copy=structuredClone(random);fn(copy);assert.equal(exactFieldPresentation(def(copy),registry),undefined)};
  invalid(x=>x.choice.facts.operand.key=q.facts.operand.key);
  invalid(x=>x.choice.facts.operand.key=x.choice.facts.operand.key.replace(':revision:62:',':revision:26:'));
  invalid(x=>x.choice.facts.operand.keptRefs.reverse());
  invalid(x=>x.choice.facts.operand.steps[0].input='ACTION6:0,1');
  invalid(x=>x.refs.splice(x.refs.indexOf(x.choice.facts.operand.keptRefs[0][0]),1));
  invalid(x=>x.legacy+='!');
  invalid(x=>x.choice.facts.operand.key='bad key');
  invalid(x=>x.choice.facts.operand.target[0]++);
  if(field==='result')invalid(x=>delete x.returnedRef);
  const reduced=structuredClone(registry);reduced.CATR[field][n-1]=null;
  assert.equal(exactFieldPresentation(def(random),reduced),undefined);

  const convert=x=>{
    const copy=structuredClone(x),o=copy.choice.facts.operand,k=JSON.parse(o.key);
    assert.deepEqual(k[4],o.keptRefs.map(p=>p[0]));
    const session=copy.choice.capturedAt.observationRef.split(':epoch:')[0];
    assert.ok(k[4].every(r=>r.startsWith(session+':epoch:')&&copy.choice.evidence.includes(r)));
    k[4]=k[4].map(ref=>ref.slice(session.length));o.key=JSON.stringify(k);
    return def(copy);
  };
  const digest=x=>field==='result'?exactFieldDigest(x):planReading(x)?.signature;
  assert.equal(digest(def(input)),token);
  const portable=digest(convert(input));assert.ok(portable);assert.equal(digest(convert(random)),portable);
  if(field!=='result')assert.equal(planReading(convert(random))?.text,current.text);
  data[token]=portable;
  ledger.push({n,field,token,portable,textSha256:sha(current.text),choiceSha256:sha(JSON.stringify(q)),differentSessionAccepted:true,negatives:field==='result'?10:9});
 }
}
assert.equal(ledger.length,5);
assert.deepEqual(JSON.parse(readFileSync('src/sic/operand-key-revalidations.json')),data);
writeFileSync(process.argv[4],JSON.stringify(ledger,null,2)+'\n');
console.log('matched',ledger.length);
