import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { learnExceptions, selectProcedure } from '../../../../src/sic/algebra/exceptions.ts';
export const protocol=JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));

export function train(examples) {
  const model=learnExceptions(examples,protocol.limits);
  assert.equal(model.status,'complete');
  const check=scores('development');
  for(const c of examples)check.review(c,selectProcedure(model,c),c.outcome);
  assert.equal(check.stats.lost.length+check.stats.addedErrors.length,0);
  return {model,development:check.stats};
}

const tally=()=>({right:0,wrong:0,abstain:0});
export function scores(code) {
  const stats={code,questions:0,missing:0,primary:tally(),selected:tally(),calls:{},
    corrected:[],suppressed:[],extra:[],lost:[],addedErrors:[]};
  return {stats,review(c,decision,outcome) {
    stats.questions++;
    if(outcome===undefined){stats.missing++;return;}
    const label=v=>v===undefined?'abstain':v===outcome?'right':'wrong';
    const a=label(c.primary),b=label(decision.value);
    stats.primary[a]++;
    stats.selected[b]++;
    const key=decision.kind+(decision.procedures?'/'+decision.procedures.join('+'):'');
    stats.calls[key]=(stats.calls[key]??0)+1;
    if(a===b)return;
    if(a==='wrong')stats[b==='right'?'corrected':'suppressed'].push(c.source);
    if(a==='abstain' && b==='right')stats.extra.push(c.source);
    if(a==='right')stats.lost.push(c.source);
    if(b==='wrong')stats.addedErrors.push(c.source);
  }};
}
