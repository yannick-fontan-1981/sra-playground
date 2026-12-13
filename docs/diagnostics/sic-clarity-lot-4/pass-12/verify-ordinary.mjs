import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { exactFieldDigest,exactFieldPresentation } from '../../../../src/sic/resolution-explanation-migration.ts';
import { resultClauses } from '../../../../src/sic/resolution-language-en.ts';
import current from '../../../../src/sic/exact-field-lot4-reviews.json' with { type:'json' };
import pairs from '../../../../src/sic/exact-field-lot4-ordinary.json' with { type:'json' };

// Only a test fixture. Recreate the single observed budget difference without
// ever altering a replay, a captured ticket or a production decision.
const lines=readFileSync(process.argv[2]+'.audit.jsonl','utf8').trim().split('\n');
const checked=new Set(),knownEvidence=new Set();
for (const line of lines){
  const r=JSON.parse(line);
  if(r.kind!=='action'||r.game!=='GRIL') continue;
  const s=r.summary, choice=s.choice, ref=s.reasoning?.evidenceRef;
  if(s.decisionBoard && choice) knownEvidence.add(choice.capturedAt.observationRef);
  if(ref) knownEvidence.add(ref);
  for (const [field,clause,legacy] of [['reason',s.reasoning?.why,s.rationale],
    ['expectation',s.reasoning?.expected,s.expected],['result',resultClauses(s)[0],s.result]]) {
    const strict=current.GRIL[field][r.sequence-1], target=pairs[strict];
    if(!target)continue;
    const input={field,clause,legacy,gameCode:r.game,choice,palette:r.publicBefore.palette,knownEvidence,
      returnedRef:field==='result'?ref:undefined};
    assert.equal(exactFieldDigest(input),strict);
    const clone=structuredClone(choice);
    clone.facts.context.remaining+=561;
    assert.equal(exactFieldDigest({...input,choice:clone}),target,field+' A'+r.sequence);
    assert.equal(exactFieldPresentation({...input,choice:clone},current).text,exactFieldPresentation(input,current).text);
    assert.equal(exactFieldPresentation({...input,choice:clone,knownEvidence:new Set()},current),undefined);
    clone.facts.context.remaining++;
    assert.equal(exactFieldPresentation({...input,choice:clone},current),undefined);
    checked.add(strict);
  }
}
assert.equal(checked.size,92);
assert.deepEqual([...checked].sort(),Object.keys(pairs).sort());
console.log('Independently matched ordinary and strict fields:',checked.size);
