// Independent pass in chronological order. The linked ordinary panel may know the whole
// timeline. This check adds the returned observation only after Why and Check.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';
import {explanationPresentation,exactFieldDigest} from '../../../../src/sic/resolution-explanation-migration.ts';
import {resultClauses,resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
import {controlHoldingClause} from '../../../../src/sic/control-language-en.ts';
const d='docs/diagnostics/sic-clarity-lot-1/campaign-7/',p='public/sic-lot-1-review/campaign-2/';
const load=path=>JSON.parse(readFileSync(path)),hash=x=>createHash('sha256').update(x).digest('hex');
const unzip=path=>gunzipSync(readFileSync(p+path+'.json.gz'));
const canonical=text=>text?.trim().replace(/\s+/g,' ');
const samples=[],total={signed:0,reset:0,potential:0,other:0};
for(const {game:g} of load(d+'counts.json')){
  const raw=unzip('viewer/'+g.toLowerCase()),v=JSON.parse(raw),knownEvidence=new Set();
  const [old,review]=['sixth','seventh'].map(rev=>{
    const b=unzip(rev+'/'+g);
    assert.equal(hash(b),load('src/sic-lot-1-'+rev+'-seals.json')[g]);
    return applyReading(v,JSON.parse(b),hash(raw),rev);
  });
  const pairs=load(process.argv[2]+'/'+g+'-comparisons.json');
  const protectedRows=load(d+'temoins.json').find(r=>r.game===g)?.anchors??[];
  const groups={signed:[],reset:[],potential:[],other:[]};
  for(const step of v.levels.flatMap(l=>l.timeline)){
    const idx=step.action-1;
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
        const p=!i&&pairs.find(x=>x.n===step.action&&x.field===field);
        if(p){
          const reason=protectedRows.includes(p.n)?'protected':group!=='other'?group:p.text===p.legacy?'legacy':'review';
          console.log('PROPOSAL '+JSON.stringify([g,p.n,field,reason,p.text,p.prior,p.criterion]));
        }
        groups[group].push([b.id,evidence]);total[group]++;
      }
    }
  }
  samples.push({game:g,groups:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{count:v.length,sha256:hash(JSON.stringify(v))}]))});
}
