// Replay projection audit. All fields have separate signatures. No approval is inferred here.
import {createReadStream, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import { controlHoldingClause } from '../src/sic/control-language-en.ts';
import { resultClauses, resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { guardedRouteReading, exactFieldDigest, exactFieldPresentation } from '../src/sic/resolution-explanation-migration.ts';
import { ordinaryPresentation } from '../src/sic/decision-reading.ts';

function evidenceOf(step,known,actions) {
  if(step.decisionBoard && step.choice)known.add(step.choice.capturedAt.observationRef);
  if(step.reasoning?.evidenceRef)known.add(step.reasoning.evidenceRef);
  for(const r of step.recoveryEvents??[])if(r.choice&&r.board)known.add(r.choice.capturedAt.observationRef);
  for(const s of [...step.evidence??[],...step.recoveryEvents?.flatMap(r=>r.evidence??[])??[]]) {
    const n=s.beforeAction??s.action;
    if(s.observationRef && actions.get(n)===s.level)known.add(s.observationRef);
  }
}

function variants(step,gameCode,palette,knownEvidence,field) {
  const clauses=field==='result'
    ? (step.controlHoldingClaim ? [controlHoldingClause(step.controlHoldingClaim), ...resultClauses(step)] : resultClauses(step))
    : [field==='reason'?step.reasoning?.why:step.reasoning?.expected];
  const legacy=field==='reason'?step.rationale:field==='expectation'?step.expected:step.result;
  return clauses.map(clause=>({gameCode,field,clause,choice:step.choice,legacy,palette,knownEvidence,
    projectedPaths:field==='expectation'?step.projectedPaths:undefined,
    returnedRef:field==='result'?step.reasoning?.evidenceRef:undefined}));
}
const game=process.env.GAMES, folder=process.argv[2], verify=folder!=='frozen';
const codes=game==='SS09'?[86,94,102,110,111]:game==='LS20'?[108,154]:[];
const focus=game==='SS09'?'reason':'result';
const prior=new Map(JSON.parse(readFileSync('frozen/fields.json')).filter(r=>r.game===game).map(r=>[r.n,r]));
const registry=JSON.parse(readFileSync('src/sic/exact-field-reviews.json'));
const known=new Set(),actions=new Map(),found=[],newFields=[];
let white=0,orange=0;
for await(const line of createInterface({input:createReadStream(folder+'/run.jsonl.audit.jsonl'),crlfDelay:Infinity})){
  const row=JSON.parse(line);
  if(row.code!==game || row.kind!=='action')continue;
  const {sequence:n,summary:s,level}=row;
  const before=prior.get(n);
  actions.set(n,level);
  evidenceOf(s,known,actions);
  for (const f of before.fields){
    const options=variants(s,game,row.publicBefore.palette,known,f.field);
    const shown=options.map(x=>ordinaryPresentation(x,s.choice&&s.reading));
    const display=shown.find(x=>x.status==='composed_qualified')??shown[0];
    const tag=game+'-'+n+'-'+f.field;
    assert.equal(options[0].legacy,f.legacy,tag);
    if (f.display.status==='composed_qualified'){
      assert.equal(display.status,f.display.status,tag);
      assert.equal(display.text,f.display.text,tag);
      white++;
      continue;
    }
    assert.equal(f.display.status,'prewritten',tag);
    orange++;
    const anchor=codes.includes(n)&&f.field===focus;
    const c=options[0];
    const proposed=(codes.length&&f.field===focus)?guardedRouteReading(c):null;
    if (anchor && !proposed) console.log('MISS',tag,JSON.stringify([s.choice?.facts.premise,c.clause,s.choice?.expected]).slice(0,1350));
    if (proposed){
      assert.ok(!row.sourceDirty&&!row.projectionError&&!row.audit?.futureEvidence&&!row.audit?.invalidChoice&&!row.audit?.foreignEvidence&&!row.audit?.untraceableEvidence,tag);
      assert.deepEqual(c.choice,row.decision.resolutionEvidence.choice,tag);
      assert.equal(c.choice.capturedAt.observationRef,row.decisionRef);
      assert.equal(c.choice.capturedAt.sequence,n-1);
      assert.equal(c.choice.capturedAt.level,level);
      assert.ok(!guardedRouteReading({...c,knownEvidence:new Set()}));
      assert.notEqual(guardedRouteReading({...c,legacy:c.legacy+' '})?.signature,proposed.signature);
      if(f.field==='result'){
        assert.equal(c.returnedRef,row.receipt.nativeCheck.observationRef);
        assert.equal(row.receipt.nativeCheck.reason,'transport_landing_observed');
        assert.equal(row.receipt.nativeCheck.matched,true);
        assert.ok(!guardedRouteReading({...c,returnedRef:row.decisionRef}));
      }else assert.deepEqual(guardedRouteReading({...c,returnedRef:'unused'}),proposed);
      if(anchor)found.push(n);
      console.log('READ',JSON.stringify([game,n,level,proposed.signature,proposed.text]));
      if(verify && registry[game][f.field][n-1]===proposed.signature){
        assert.equal(display.text,proposed.text,tag);
        assert.equal(display.status,'composed_qualified',tag);
        assert.ok(!exactFieldPresentation({...c,knownEvidence:new Set()},registry));
        newFields.push(n);
        continue;
      }
    }
    assert.equal(display.status,'prewritten',tag);
    assert.equal(display.text,f.display.text,tag);
  }
}
assert.equal(actions.size,prior.size);
assert.deepEqual(found,codes);
if(verify)assert.ok(codes.every(n=>newFields.includes(n)));
console.log('CHECKED',game,white,orange,JSON.stringify(newFields));
