/** Recompose the archived contact fields using a fresh native trace and the original signed reviews.
 * node verify-sk48.mjs <native-audit.jsonl> <campaign-13-directory>
 */
import assert from 'node:assert/strict';
import {readFileSync, createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const load=p=>import(pathToFileURL(resolve('src/sic/'+p+'.ts')));
const [{ordinaryPresentation:present},{priorTerminalForm},{resultClauses},{controlHoldingClause}]=await Promise.all(
  ['decision-reading','transfer-contact','resolution-language-en','control-language-en'].map(load));
const hash=x=>createHash('sha256').update(x).digest('hex');
const [native,c13]=process.argv.slice(2);
const file=readFileSync(c13+'/field-review-viewer/SK48.json.gz');
const old=JSON.parse(gunzipSync(file)).levels.flatMap(l=>l.timeline);
const fields=JSON.parse(readFileSync(c13+'/browser/viewer.json')).cases.filter(x=>x.game==='SK48');
const bytes=readFileSync('src/sic/exact-field-reviews.json'),reviews=JSON.parse(bytes).SK48;
const evidence=new Set(),ledger=[],negatives={},changed=[],all=[];
const record=(key,pass)=>{assert.ok(pass,key);negatives[key]=(negatives[key]??0)+1};
const reader=createInterface({input:createReadStream(native)});
for await(const line of reader){
  const row=JSON.parse(line);if(row.kind!=='action')continue;
  const n=row.sequence,s=row.summary,q=s.choice,prev=old[n-1].choice;
  assert.equal(n,all.length/3+1);assert.equal(row.code,'SK48');
  if(s.decisionBoard&&q)evidence.add(q.capturedAt.observationRef);
  if(s.reasoning?.evidenceRef)evidence.add(s.reasoning.evidenceRef);
  const differs=JSON.stringify(q)!==JSON.stringify(prev);
  if(differs){
    assert.deepEqual(q.facts,prev.facts);assert.deepEqual(q.evidence,prev.evidence);
    assert.deepEqual(q.capturedAt,prev.capturedAt);assert.equal(q.criterion,prev.criterion);
    assert.equal(JSON.stringify(priorTerminalForm(q)),JSON.stringify(prev));
    changed.push(n);
  }
  const options={
    reason:[s.rationale,[s.reasoning?.why]],expectation:[s.expected,[s.reasoning?.expected]],
    result:[s.result,s.controlHoldingClaim?[controlHoldingClause(s.controlHoldingClaim),...resultClauses(s)]:resultClauses(s)]
  };
  for(const [field,[legacy,clauses]] of Object.entries(options)){
    const inputs=clauses.map(clause=>({gameCode:row.code,field,choice:q,legacy,knownEvidence:evidence,
      palette:row.publicBefore.palette,clause,projectedPaths:s.projectedPaths,returnedRef:field==='result'?s.reasoning.evidenceRef:undefined}));
    const options=inputs.map(x=>present(x,s.reading));
    const active=options.findIndex(p=>p.status==='composed_qualified');
    const p=options[Math.max(0,active)];
    const before=fields.find(x=>x.action===n).fields[field];
    const text=(p.status==='prewritten'?'Prewritten explanation · ':'')+p.text;
    assert.equal(p.status,before.status,n+'/'+field);
    assert.equal(hash(text),before.textSha256,n+'/'+field+' text');
    all.push([n,field,p.status,hash(text)]);
    if(!differs||active<0)continue;
    assert.equal(p.variant,'exact-'+reviews[field][n-1]);
    ledger.push([n,field,p.variant,hash(text)]);
    const x=inputs[active],denied=y=>present({...x,...y},s.reading).status!=='composed_qualified';
    const witnesses=new Set(evidence);witnesses.delete(q.facts.terminal.witness.before);
    record('removeWitness',denied({knownEvidence:witnesses}));
    record('changeLegacy',denied({legacy:x.legacy+'!'}));
    record('changeGoal',denied({choice:{...q,goal:q.clause}}));
    record('changeClause',denied({clause:undefined}));
    const changedFacts=structuredClone(q);changedFacts.facts.terminal.distance++;
    record('anotherDistance',denied({choice:changedFacts}));
    record('unmatchedSource',denied({gameCode:'TEST'}));
    if(field==='result')record('removeReturn',denied({returnedRef:undefined}));
  }
}
assert.deepEqual(changed,[93,94,95,96,97]);
assert.equal(ledger.length,13);assert.ok(all.length>=124*3);
console.log(JSON.stringify({reviewSha256:hash(bytes),archiveSha256:hash(file),actions:all.length/3,verifiedFields:all.length,
  statusAndTextSha256:hash(JSON.stringify(all)),changed,retained:ledger.length,ledger,negatives},null,2));
