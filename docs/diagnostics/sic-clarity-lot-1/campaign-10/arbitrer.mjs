// Editorial gate. Recommendations are explicit, and never override a witness,
// signed text, potential concordance or retained experimental reproduction.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';
import {explanationPresentation,exactFieldDigest} from '../../../../src/sic/resolution-explanation-migration.ts';
import {resultClauses,resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
import {controlHoldingClause} from '../../../../src/sic/control-language-en.ts';
const base='docs/diagnostics/sic-clarity-lot-1/',d=base+'campaign-10/',p='public/sic-lot-1-review/campaign-2/';
const load=f=>JSON.parse(readFileSync(f)),hash=b=>createHash('sha256').update(b).digest('hex');
const unzip=f=>gunzipSync(readFileSync(p+f+'.json.gz'));
const canonical=s=>s?.trim().replace(/\s+/g,' '),fields=['reason','expectation','result'];
const reports=[1,2,3,4].flatMap(n=>load(d+'series-'+n+'.json').games);
assert.equal(reports.length,21);assert.equal(new Set(reports.map(g=>g.game)).size,21);
const witnesses=load(base+'campaign-9/temoins.json');
const experimental=[...load(base+'campaign-9/rapprochement.json').cases,
  ...load(base+'campaign-9/rapprochement-plus.json').comparisons.filter(x=>['newExact','previouslyStudied'].includes(x.status))];
const earlier=load(base+'campaign-9/refus.json').proposedButRetained;
const decisions={},admissions=[],refused=[],totals={preserved:11661,unchanged:11661,reworded:0,added:0,keptWhite:0,rejected:0,noProposal:0,previouslyRefusedNowAccepted:0};
for(const report of reports){
  const g=report.game,raw=unzip('viewer/'+g.toLowerCase()),v=JSON.parse(raw),patch=unzip('ninth/'+g);
  assert.equal(hash(patch),load('src/sic-lot-1-ninth-seals.json')[g]);
  const review=applyReading(v,JSON.parse(patch),hash(raw),'ninth'),knownEvidence=new Set(),protectedFields=new Map();
  for(const step of v.levels.flatMap(l=>l.timeline)){
    for(const [i,record] of [null,...step.recoveryEvents??[]].entries()){
      const choice=record?record.choice:step.choice;
      if(choice&&(record?record.board:step.decisionBoard))knownEvidence.add(choice.capturedAt.observationRef);
      for(const [j,field] of fields.entries()){
        const a=(i?review.actions[step.action-1].recoveries[i-1]:review.actions[step.action-1]).fields[field];
        const returnedRef=!i&&j===2?step.reasoning?.evidenceRef:undefined;
        if(returnedRef)knownEvidence.add(returnedRef);
        const legacy=record?(j?undefined:record.rationale??step.recovery):[step.rationale,step.expected,step.result][j];
        const clauses=record?[[choice?.clause,choice?.expected,record.resultClause][j]]:
          j===0?[step.reasoning?.why]:j===1?[step.reasoning?.expected]:
          [...(step.controlHoldingClaim?[controlHoldingClause(step.controlHoldingClaim)]:[]),...resultClauses(step)];
        const inputs=clauses.map(clause=>({gameCode:g,clause,field,choice,knownEvidence,returnedRef,palette:v.palette,legacy}));
        const signed=inputs.map(explanationPresentation).find(x=>x.status==='composed_qualified');
        if(signed){assert.equal(canonical(signed.text),canonical(a.candidate));protectedFields.set(a.id,'signature');}
        else if(inputs.some(x=>x.clause&&canonical(resolutionSentence(x.clause,v.palette,choice))===canonical(a.candidate)&&exactFieldDigest(x)))protectedFields.set(a.id,'potential');
        if(witnesses.some(w=>w.game===g&&w.anchors.includes(step.action)))protectedFields.set(a.id,'witness');
        if(experimental.some(e=>e.gameCode===g&&e.action===step.action&&e.field===field&&e.text===a.candidate))protectedFields.set(a.id,'experimental');
      }
    }
  }
  for(const e of earlier.filter(z=>z.game===g)){
    const f=review.actions[e.action-1].fields[e.field];
    assert.equal(protectedFields.get(f.id),e.category,'historical refusal changed status');
  }
  const recommended=new Map((report.decisions??[]).map(a=>[a.action+'/'+a.field,a.reason]));
  assert.equal(recommended.size,(report.decisions??[]).length);
  for(const pair of load(process.argv[2]+'/'+g+'-comparisons.json')){
    const a=review.actions[pair.n-1].fields[pair.field],key=pair.n+'/'+pair.field;
    assert.equal(pair.displayed,a.candidate);assert.equal(a.verdict,'approved');
    const protectedBy=protectedFields.get(a.id),why=recommended.get(key);
    if(!protectedBy&&why){
      (decisions[g]??={})[pair.field]??=[];decisions[g][pair.field].push([String(pair.n),why]);
      admissions.push({game:g,action:pair.n,field:pair.field,criterion:pair.criterion,before:hash(a.candidate),after:hash(pair.text)});
      totals.reworded++;totals.unchanged--;
      if(earlier.some(o=>o.game===g&&o.action===pair.n&&o.field===pair.field))totals.previouslyRefusedNowAccepted++;
    }else{
      const reason=protectedBy==='signature'?'Conserver la formulation signée du résumé ordinaire.':
        protectedBy==='potential'?'Conserver la concordance potentielle et son empreinte.':
        protectedBy==='witness'?'Conserver le champ témoin complet, y compris sa justification.':
        protectedBy==='experimental'?'Conserver la reproduction expérimentale antérieure exacte.':
        'Variante examinée sans recommandation de remplacement : apport insuffisant ou portée moins précise que C9.';
      refused.push({game:g,action:pair.n,field:pair.field,criterion:pair.criterion,reason,category:protectedBy??'editorial'});totals.keptWhite++;
    }
    recommended.delete(key);
  }
  assert(!recommended.size,g+' recommendation without a new proposal: '+[...recommended.keys()]);
}
const output={'decisions.json':decisions,'admissions.json':admissions,'refus.json':{totals,orangeByCriterion:{},proposedButRetained:refused}};
for(const [name,value] of Object.entries(output)){
  if(process.argv.includes('--check'))assert.deepEqual(load(d+name),value);else writeFileSync(d+name,JSON.stringify(value,null,2)+'\n');
}
console.log(JSON.stringify({admitted:admissions.length,refused:refused.length,categories:Object.fromEntries([...new Set(refused.map(r=>r.category))].map(k=>[k,refused.filter(r=>r.category===k).length]))}));
