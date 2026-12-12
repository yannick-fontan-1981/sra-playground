import {captureReading, readingCandidate} from '../src/sic/decision-reading.ts';
const certificates=new Set(),variants=[],summary=[];
// Independent pass in chronological order. The linked ordinary panel may know the whole
// timeline. This check adds the returned observation only after Why and Check.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {applyReading} from '../src/sic-lot-1-projection.ts';
import {explanationPresentation,exactFieldDigest} from '../src/sic/resolution-explanation-migration.ts';
import {resultClauses,resolutionSentence} from '../src/sic/resolution-language-en.ts';
import {controlHoldingClause} from '../src/sic/control-language-en.ts';
const d='docs/diagnostics/sic-clarity-lot-1/campaign-10/',p='public/sic-lot-1-review/campaign-2/';
const load=path=>JSON.parse(readFileSync(path)),hash=x=>createHash('sha256').update(x).digest('hex');
const unzip=path=>gunzipSync(readFileSync(p+path+'.json.gz'));
const canonical=text=>text?.trim().replace(/\s+/g,' ');
const references = [...load(d+'../dc-variants.json'),...(process.env.CIRCUITS?load(process.env.CIRCUITS):[])];
const pairs = load(d+'../ordinary-pairs.json');
const extras = new Map(pairs.map(row=>[[row.game,row.action,row.field].join('/'),row]));
assert.equal(extras.size,45);
const decisions = new Map(references.map(row=>[[row.game,row.action,row.field].join('/'),row]));
const samples=[],total={signed:0,reset:0,potential:0,other:0};
for(const {game:g} of load(d+'counts.json')){
  const raw=unzip('viewer/'+g.toLowerCase()),v=JSON.parse(raw),knownEvidence=new Set();
  const [old,review]=['ninth','tenth'].map(rev=>{
    const b=unzip(rev+'/'+g);
    assert.equal(hash(b),load('src/sic-lot-1-'+rev+'-seals.json')[g]);
    return applyReading(v,JSON.parse(b),hash(raw),rev);
  });
  const patch=JSON.parse(unzip('tenth/'+g));
  const file=readFileSync(p+v.artifacts.proof);
  assert.equal(hash(file),patch.proofSha256);
  const proof=JSON.parse(gunzipSync(file));
  assert.equal(proof.sourceSha,v.sourceSha);
  assert.ok(v.routeVerified && !proof.sourceDirty && proof.replay.startLevel===1 && proof.replay.workers===1);
  const counts={game:g,prior:[0,0,0],exact:[0,0,0],reading:[0,0,0],variant:[0,0,0],orange:[0,0,0]};
  const groups={signed:[],reset:[],potential:[],other:[]};
  for(const step of v.levels.flatMap(l=>l.timeline)){
    const idx=step.action-1,x=proof.examples[idx],row=v.actions[idx];
    assert.equal(x.sequence,step.action);
    assert.deepEqual(x.command,row.command);
    assert.deepEqual(x.publicBefore.frame,row.before);
    assert.deepEqual(x.publicAfter.frame,row.after);
    const reading=x.machineChecks.capturedBeforeCommand && x.machineChecks.evidenceAvailableBeforeCommand
      && JSON.stringify(x.choice)===JSON.stringify(step.choice)
      ? captureReading(x.choice,x.receipt,x.publicBefore.frame,x.publicAfter.frame,x.publicAfter.frames) : undefined;
    for(const [i,record] of [null,...step.recoveryEvents??[]].entries()){
      const action=t=>i?t.actions[idx].recoveries[i-1]:t.actions[idx];
      const choice=record?record.choice:step.choice;
      if(choice&&(record?record.board:step.decisionBoard))knownEvidence.add(choice.capturedAt.observationRef);
      for(const [j,field] of ['reason','expectation','result'].entries()){
        const a=action(old).fields[field],b=action(review).fields[field];
        assert.equal(a.id,b.id);assert.equal(a.verdict,'approved');assert.equal(b.verdict,'approved');
        const returnedRef=!i&&j===2?step.reasoning?.evidenceRef:undefined;
        if(returnedRef)knownEvidence.add(returnedRef);
        const legacy=record?(j?undefined:record.rationale??step.recovery):[step.rationale,step.expected,step.result][j];
        const clauses=record?[[choice?.clause,choice?.expected,record.resultClause][j]]:
          j===0?[step.reasoning?.why]:j===1?[step.reasoning?.expected]:
          [...(step.controlHoldingClaim?[controlHoldingClause(step.controlHoldingClaim)]:[]),...resultClauses(step)];
        const inputs=clauses.map(clause=>({gameCode:g,clause,field,choice,knownEvidence,returnedRef,palette:v.palette,legacy}));
        const shown=inputs.map(explanationPresentation).find(x=>x.status==='composed_qualified');
        const same=text=>inputs.filter(x=>x.clause&&canonical(resolutionSentence(x.clause,v.palette,choice))===canonical(text))
          .map(exactFieldDigest).filter(Boolean);
        let group='other',evidence;
        if(shown){
          group=i?'reset':'signed';
          assert.equal(canonical(shown.text),canonical(a.candidate));assert.equal(a.candidate,b.candidate);
          evidence=shown.variant;
        }else{
          const prior=same(a.candidate),now=same(b.candidate);assert.deepEqual(prior,now);
          if(now.length){group='potential';evidence=now;}
        }
        if(shown) counts.prior[j]++;
        else if(group==='potential'){
          assert.ok(x.machineChecks.capturedBeforeCommand && x.machineChecks.evidenceAvailableBeforeCommand);
          for(const certificate of evidence) certificates.add(certificate);
          counts.exact[j]++;
        }else{
          const fresh=!i && readingCandidate(inputs[0],reading);
          const alternative=decisions.get([g,step.action,field].join('/'));
          const key=[g,step.action,field].join('/'), pair=extras.get(key);
          if(pair){
            assert.ok(!i && x.machineChecks.capturedBeforeCommand && x.machineChecks.evidenceAvailableBeforeCommand);
            assert.ok(pair.justification && pair.review===b.candidate && pair.field!=='result');
            if(pair.source==='exact'){
              const match=inputs.find(q=>exactFieldDigest(q)===pair.digest);
              assert.ok(match && resolutionSentence(match.clause,v.palette,choice)===pair.text);
            }else{
              assert.equal(pair.source,'reading');
              assert.equal(fresh?.digest,pair.digest);
              assert.equal(fresh.text,pair.text);
              assert.equal(choice.criterion,pair.criterion);
            }
            extras.delete(key);
            certificates.add(pair.digest); counts.variant[j]++;
          }else if(fresh && canonical(fresh.text)===canonical(b.candidate)){
            certificates.add(fresh.digest); counts.reading[j]++;
          }else if(fresh && alternative && alternative.text===fresh.text && alternative.review===b.candidate && alternative.justification){
            if(process.argv.includes('--write')) console.log('VARIANT',JSON.stringify([g,step.action,field,fresh.text,b.candidate,fresh.digest]));
            certificates.add(fresh.digest); counts.variant[j]++;
          }else if(fresh && g==='DC22' && [195,196].includes(step.action) && reading.comparison){
            // Six hand-checked variants. The production code has no action lookup.
            console.log('GRIP',b.id,fresh.text);
            certificates.add(fresh.digest); counts.variant[j]++;
          }else{
            if(fresh) variants.push({game:g,action:step.action,field,criterion:choice.criterion,
              text:fresh.text,review:b.candidate,digest:fresh.digest});
            counts.orange[j]++;
          }
        }
        groups[group].push([b.id,evidence]);total[group]++;
      }
    }
  }
  summary.push(counts);
  console.log('REPORT',JSON.stringify(counts));
  samples.push({game:g,groups:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{count:v.length,sha256:hash(JSON.stringify(v))}]))});
}
console.log(JSON.stringify(total));
assert.deepEqual(total,{signed:1143,reset:3,potential:2774,other:7741});
assert.equal(extras.size,0);
assert.equal(certificates.size,5473);
const result={total,samples};
assert.deepEqual(result,load(d.replace('campaign-10','campaign-9')+'concordances.json'));
assert.deepEqual(result,load(d+'concordances.json'));
assert.ok(summary.find(x=>x.game==='DC22').variant.every(n=>n>=2));
const path='src/sic/decision-reading-reviews.json', sorted=[...certificates].sort();
if(process.env.COMPARISONS)writeFileSync(process.env.COMPARISONS,JSON.stringify(variants));
if(process.argv.includes('--write')) {
  writeFileSync(path,JSON.stringify(sorted,null,1)+'\n');
  for(let i=0;i<sorted.length;i+=50)console.log('SEALS',sorted.slice(i,i+50).join(''));
} else assert.deepEqual(sorted,load(path));
console.log('BOUND',sorted.length,hash(readFileSync(path)));
