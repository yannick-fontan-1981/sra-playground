// Build a review packet only. Never import these tokens into production
// without the independent common review on the combined source tree.
import assert from 'node:assert/strict';
import { createReadStream,readFileSync,readdirSync,writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { resolutionSentence, resultClauses } from '../../../../src/sic/resolution-language-en.ts';
import { exactFieldDigest, explanationClauseShapeSha256 } from '../../../../src/sic/resolution-explanation-migration.ts';

const [root, reviews, output] = process.argv.slice(2);
const source = JSON.parse(readFileSync(new URL('./source.json',import.meta.url)));
const hash = text=>createHash('sha256').update(text).digest('hex');
const index = new Map(), linked = [], pending = [];
const lines = path=>createInterface({input:createReadStream(path),crlfDelay:Infinity});
for await (const line of lines(reviews)) {
  const r=JSON.parse(line);
  assert.ok(r.eligibleAfterReview && r.sourceSha===source.sha && r.run===source.run);
  const key=r.game+'/'+r.sequence+'/'+r.field;
  assert.ok(!index.has(key));
  index.set(key,r);
}
const total=index.size;
const unique=new Set();
// A failed job and a same-SHA retry can coexist in the run. Only the
// ten explicitly checked ZIPs from collect.py enter the qualification.
const manifest=JSON.parse(readFileSync(new URL('./artifacts.json',import.meta.url)));
const chosen=manifest.replays.map(a=>a.name).sort();
const disk=new Set(readdirSync(root));
assert.equal(new Set(chosen).size,10);
assert.equal(chosen.length,10);
for(const [batch,dir] of chosen.entries()){
  assert.ok(dir.startsWith('lot4-'+source.sha+'-'+batch+'-') && /^lot4-[0-9a-f]{40}-[0-9]-[1-9][0-9]*$/.test(dir));
  assert.ok(disk.has(dir));
  const path=join(root,dir),receipt=JSON.parse(readFileSync(join(path,'receipt.json')));
  assert.ok(receipt.validationPassed && receipt.sourceSha===source.sha && Number(receipt.runId)===source.run);
  if(receipt.games.length===1 && receipt.games[0]==='LS20')continue;
  const known = new Map(), evidence=new Set();
  for await(const line of lines(join(path,'candidate.jsonl.audit.jsonl'))){
    const row=JSON.parse(line);
    if(row.kind!=='action')continue;
    const game=row.code,n=row.sequence,step=row.summary,choice=step.choice;
    if(n===1){
      assert.ok(!unique.has(game));
      unique.add(game); known.clear(); evidence.clear();
    }
    assert.ok(!row.sourceDirty && row.sourceSha===source.sha && !row.projectionError);
    assert.equal(known.size+1,n);known.set(n,row.level);
    assert.equal(step.action,n);
    assert.equal(row.receipt.command,step.command);
    assert.equal(choice.capturedAt.sequence,n-1);
    assert.equal(row.decisionRef,choice.capturedAt.observationRef);
    assert.deepEqual(choice,row.decision.resolutionEvidence.choice);
    const check=row.receipt.nativeCheck, returned=check.observationRef;
    assert.equal(step.reasoning.evidenceRef,returned);
    for(const [ref,observation] of [[row.decisionRef,row.publicBefore],[returned,row.publicAfter]]) {
      assert.ok(ref.endsWith(':frame:'+hash(JSON.stringify(observation.frame)).slice(0,16)));
    }
    if(step.decisionBoard)evidence.add(row.decisionRef);
    for(const event of step.recoveryEvents??[])if(event.choice&&event.board)evidence.add(event.choice.capturedAt.observationRef);
    for(const e of [...step.evidence??[],...step.recoveryEvents?.flatMap(x=>x.evidence??[])??[]])
      if(e.observationRef && known.get(e.beforeAction??e.action)===e.level && e.observationRef!==returned)evidence.add(e.observationRef);
    assert.ok(!choice.evidence.includes(returned));
    for(const [field,legacy,clauses] of [['reason',step.rationale,[step.reasoning.why]],
      ['expectation',step.expected,[step.reasoning.expected]],['result',step.result,resultClauses(step)]]){
      if(field==='result')evidence.add(returned);
      const key=game+'/'+n+'/'+field,r=index.get(key);
      if(!r) continue;
      index.delete(key);
      assert.equal(hash(line+'\n'),r.rowSha256);
      assert.equal(legacy,r.legacy);
      assert.equal(choice.criterion,r.criterion);
      assert.equal(row.level,r.level);
      assert.equal(hash(legacy),r.legacyHash);
      assert.equal(hash(r.composed),r.composedHash);
      const palette=row.publicBefore.palette;
      const match=clauses.find(c=>resolutionSentence(c,palette,choice)===r.composed);
      const signature=match && !(field==='reason'&&(row.audit?.restatedPlan||row.audit?.missingWhy))
        ? exactFieldDigest({gameCode:game,field,choice,legacy,palette,clause:match,knownEvidence:evidence,returnedRef:returned}) : undefined;
      if(!signature) {
        pending.push({game,sequence:n,field,reason:match?'certificate':'no single matching clause'});continue;
      }
      linked.push({...r,signature,clauseShape:explanationClauseShapeSha256(field==='reason'?choice.clause:match),
        before:row.decisionRef,beforeHash:hash(JSON.stringify(row.publicBefore)),cited:choice.evidence,
        ...(field==='result'?{after:returned,afterHash:hash(JSON.stringify(row.publicAfter))}:{})});
    }
  }
}
assert.equal(unique.size,21);
assert.equal(index.size,0);
assert.equal(linked.length+pending.length,total);
const result={source,total,linked,pending};
writeFileSync(output,gzipSync(JSON.stringify(result),{level:9}));
console.log('QUALIFICATION '+JSON.stringify({total,linked:linked.length,pending:pending.length,
  byField:['reason','expectation','result'].map(k=>linked.filter(r=>r.field===k).length),
  historical:linked.filter(r=>r.historicalLoss).length,orange:linked.filter(r=>r.prewritten).length,
  sha256:hash(readFileSync(output))}));

// Preserve a compact certificate per proposal next to the matrices. Full
// records remain in the audit artifact. This step has read permission only.
for(const g of unique) {
  const packet=linked.filter(r=>r.game===g).map(({sequence,field,signature,clauseShape,before,beforeHash,cited,after,afterHash})=>
    ({sequence,field,signature,clauseShape,before,beforeHash,cited,after,afterHash}));
  const bytes=gzipSync(JSON.stringify(packet),{level:9});
  console.log('PROOF_DIGEST '+g+' '+hash(bytes));
  for(const part of bytes.toString('base64').match(/.{1,10000}/g)) console.log('PROOF_PART '+g+' '+part);
}
assert.deepEqual(pending,[]);
