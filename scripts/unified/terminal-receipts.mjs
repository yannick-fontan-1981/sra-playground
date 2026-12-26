// Distinguish a public level transition from a claim submitted *before*
// that step. A Boolean prediction flag or an observed credit by itself
// supplies no evidence that this decision predicted the transition.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {verifyArm} from './transfer-score.mjs';

export function adjudicate(decision,advanced){
  const question=decision.modeling?.question;
  const terms=question?.hypotheses??[];
  const signals=[];
  for(const [j,t]of terms.entries()){
    const completion=t.relation==='allObligations';
    if(!t.credit&&!completion)continue;
    assert.equal(typeof t.expect,'boolean');
    const returnValue=decision.modelReceipt.observed[j];
    assert.equal(t.id,returnValue.id);
    assert.equal(returnValue.actual,advanced);
    assert.equal(returnValue.matched,t.expect===advanced);
    signals.push({claim:t.id,relation:t.relation,expect:t.expect,
      type:completion?'completion':'transition'});
  }
  const positive=signals.filter(t=>t.expect);
  return {method:question?.relation??decision.strategy,signals,advanced,
    forecast:positive.some(t=>t.type==='transition')?'transition':positive.length?'completion':null,
    disagreement:positive.length>0&&signals.length>positive.length};
}
function creditAt(row,i){
  return row.won>=row.steps[i].level&&row.steps[i+1]?.level!==row.steps[i].level;
}
export function grade(row,raw){
  const {receipt,sha256}=raw;
  assert.equal(digest(receipt),sha256);assert.equal(sha256,row.receipt);
  const {decisions}=receipt.unified;
  assert.equal(digest(decisions),row.audit);
  assert.equal(decisions.length,row.steps.length);
  const events=[];
  for(const [i,t]of decisions.entries()){
    const advanced=creditAt(row,i);
    assert.equal(advanced,row.reached.includes(i+1));
    assert.equal(advanced,['credit','unexpected-credit'].includes(t.outcome));
    const e=adjudicate(t,advanced);
    if(advanced||e.signals.length)events.push({step:i+1,level:row.steps[i].level,...e});
  }
  const won=events.filter(t=>t.advanced).length;
  assert.equal(won,row.won);
  return {code:row.code,won,finished:row.finished,hash:row.hash,audit:row.audit,events};
}
export function tally(rows){
  const events=rows.flatMap(t=>t.events),yes=events.filter(t=>t.forecast);
  const confirmed=yes.filter(t=>t.advanced),won=sum(rows,t=>t.won);
  const complete=rows.filter(r=>r.finished);
  return {games:rows.length,won,announced:yes.length,confirmed:confirmed.length,
    explicit:confirmed.filter(t=>t.forecast==='transition').length,
    completion:confirmed.filter(t=>t.forecast==='completion').length,
    missing:won-confirmed.length,falseAlarms:yes.length-confirmed.length,
    disagreed:events.filter(t=>t.disagreement).length,
    finished:complete.map(t=>t.code),
    allAnnounced:complete.filter(r=>r.events.every(e=>!e.advanced||e.forecast)).map(t=>t.code)};
}
export function totals(rows){
  const given=new Set(read(evidence+'U60-mentors.json.gz').map(t=>t.code));
  const outside=rows.filter(t=>!given.has(t.code));
  return {all:tally(rows),outside:tally(outside),wins:tally(outside.filter(t=>t.finished))};
}
export function gradePanel(result,folder){
  return result.arms.map(a=>{
    verifyArm(a);
    const {manifest,proof}=a;
    const dir=join(folder+'-'+manifest.policy.replace(/^counted-/, '')+'-native','native',manifest.policy);
    const rows=a.rows.map(row=>grade(row,read(join(dir,row.code+'.json.gz'))));
    return {manifest,proof,rows,summary:totals(rows),hash:digest(rows)};
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,input,folder]=process.argv.slice(2);
  const a=input?gradePanel(read(input),folder):read(out);
  for(const r of a){
    assert.equal(digest(r.rows),r.hash);
    assert.deepEqual(totals(r.rows),r.summary);
    console.log(r.manifest.policy,r.summary.outside,r.summary.wins);
  }
  if(input)save(out,a);
}
