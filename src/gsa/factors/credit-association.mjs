// A counted obligation may range over physical copies, types or episodes.
// A new link is useful only when it accounts for the observed increment.
import {distinguishCopies} from './variations/quantification.mjs';
import {firstCredits} from './variations/conditionality.mjs';
import {reusedExamples} from './variations/recursion.mjs';

export const creditCounts=()=>({tried:0,matched:0,ambiguous:0,previous:0,early:0,failed:0,recovered:0,counters:0,issued:0,forecasts:0,checked:0,exact:0,wrong:0,withheld:0,transferred:0,tested:0,agreed:0,disallowed:0,skipped:0,repeated:0,adjacent:0});
export function predictCredits(previous,subjects){
  if(!Array.isArray(subjects)||!subjects.length||subjects.some(t=>t.id==null||t.kind==null))return;
  const fresh=subjects.filter((a,i)=>subjects.findIndex(b=>b.id===a.id)===i&&!previous.has(a.id));
  const {copies,kinds}=distinguishCopies(fresh.map(t=>t.kind));
  const forecast=firstCredits(previous,subjects.map(t=>t.id));
  return {...forecast,copies,kinds,support:fresh.map(t=>t.id)};
}
export function testCredits(previous,subjects,before,after){
  const prediction=predictCredits(previous,subjects);
  if(!prediction||before!==previous.size||!Number.isSafeInteger(after)||after<before)return;
  const {added,copies,kinds,total}=prediction;
  const changed=after-before;
  return {prediction,correct:after===total,
    split:copies===added&&copies>kinds&&changed===copies,
    classOnly:copies>kinds&&changed===kinds,
    unit:changed===1};
}
export function newCreditRule(){
  return {examples:new Set(),checks:new Set(),rejected:false};
}
export function updateCredit(rule,evidence,predicted=false){
  if(rule.rejected||!evidence)return;
  const {prediction,split}=evidence;
  if(predicted&&!evidence.correct){
    rule.rejected=true;
    return 'rejected';
  }
  if(!split)return;
  const examples=prediction.support;
  if(reusedExamples([...rule.examples,...rule.checks],examples).length)return 'repeat';
  const distinct=rule.examples.size&&predicted;
  for(const v of examples)(distinct?rule.checks:rule.examples).add(v);
  return distinct?'tested':'example';
}
export function unseenCredit(rule,ids){
  return !!rule&&rule.examples.size>0&&!rule.rejected&&
    !reusedExamples([...rule.examples,...rule.checks],ids).length;
}
