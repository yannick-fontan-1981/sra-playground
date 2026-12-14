import { exactFieldDigest, exactFieldPresentation, exactFieldSentence as resolutionSentence } from '../../../../src/sic/resolution-explanation-migration.ts';
import { ordinaryPresentation } from '../../../../src/sic/decision-reading.ts';
import { resultClauses } from '../../../../src/sic/resolution-language-en.ts';
const { previous,reference } = await import(new URL('./reference.mjs','file://'+process.argv[2]));
import registry from '../../../../src/sic/exact-field-reviews.json' with { type:'json' };
import { readFileSync,writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import currentRegistry from '../../../../src/sic/exact-field-lot4-reviews.json' with { type:'json' };
const path=process.argv[2], rows=name=>readFileSync(path+name,'utf8').trim().split('\n').map(line=>JSON.parse(line));
const audits=rows('.audit.jsonl').filter(r=>r.kind==='action');
const fields=['reason','expectation','result'];
for (const native of rows('')) {
  const game=native.code, f=reference(game), prior=previous(game);
  for(const k of ['startLevel','mode','sourceDirty','parallelWorkers','actions','trace','levels','target','effects']) assert.deepEqual(native[k],f[k],game+' '+k);
  const levels=r=>r.levelStats.map(x=>[x.level,x.won,x.actions,x.prefixHash,x.budget]);
  assert.deepEqual(levels(native),levels(f));
  const report=[], knownEvidence=new Set();
  const group=audits.filter(r=>(r.game??r.code)===game);
  assert.equal(group.length,f.actions);
  for(const r of group) {
    const step=r.summary, choice=step.choice, n=r.sequence, old=prior.rows[n-1], palette=r.publicBefore.palette??[];
    assert.equal(n,report.length+1);
    assert.equal(r.level,old[0]);
    const ref=step.reasoning?.evidenceRef;
    if(step.decisionBoard && choice) knownEvidence.add(choice.capturedAt.observationRef);
    if(ref) knownEvidence.add(ref);
    const labels=[step.rationale,step.expected,step.result], clauses=[[step.reasoning?.why],[step.reasoning?.expected],resultClauses(step)];
    const result=fields.map((field,k)=>{
      assert.equal(labels[k]??null,old[3][k][0]??null);
      const candidates=clauses[k].map(clause=>{
        const input={field,choice,clause,gameCode:game,knownEvidence,palette,legacy:labels[k],returnedRef:k===2?ref:undefined};
        const text=resolutionSentence(clause,palette,choice), digest=exactFieldDigest(input);
        const signed=registry[game]?.[field]?.[choice?.capturedAt.sequence];
        const current=ordinaryPresentation(input);
        if (current.status==='composed_qualified') {
          assert.ok(digest && text && text!==input.legacy);
          assert.equal(choice.capturedAt.sequence,n-1);
          assert.equal(currentRegistry[game][field][n-1],digest);
          assert.equal(current.text,text);
          assert.ok(r.audit && !r.audit.invalidChoice && !r.audit.untraceableEvidence && !r.audit.foreignEvidence && !r.audit.futureEvidence);
          const rejected=delta=>assert.equal(exactFieldPresentation({...input,...delta},currentRegistry),undefined);
          rejected({legacy:input.legacy+'!'});
          rejected({knownEvidence:new Set()});
          rejected({choice:{...choice,facts:{...choice.facts,unexpected:1}}});
          if(k===2) {
            assert.equal(ref,r.receipt.nativeCheck.observationRef);
            rejected({returnedRef:undefined});
          }
        }
        return {text,digest,signed,visible:current.status,shown:current.text,same:old[3][k][1]===text};
      });
      return {field,cert:prior.certified.has(n+'/'+field),legacy:labels[k],candidates};
    });
    report.push({n,level:r.level,criterion:choice?.criterion,command:r.command,ref,decisionRef:r.decisionRef,audit:r.audit,result});
    console.log('READ '+JSON.stringify([game,n,r.command,choice?.criterion,result.map(x=>[+x.cert,x.legacy,x.candidates.map(c=>[+c.same,c.digest??null,c.text,+!!c.signed,c.visible])])]));
  }
  console.log('PROOF '+JSON.stringify([game,group[0].audit,Object.keys(group[0].publicBefore),Object.keys(group[0].receipt),levels(native).map(x=>x.slice(0,3))]));
  writeFileSync(path+'.'+game+'.json',JSON.stringify(report));
}
