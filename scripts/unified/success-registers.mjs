import assert from 'node:assert/strict';
import {experimenter,testWord} from './register-lab.mjs';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {durationContrast} from '../../src/gsa/factors/ordered-interventions.mjs';
const tag='U214e';
if(import.meta.main&&process.argv[2]==='--replay'){
  await replayGroup(tag,'factoredregistertests','STCK',experimenter(async ctx=>{
    const {q,before}=ctx;
    if(!q.controls)return;
    const {reference,trials:competitors}=q.controls;
    const plans=[{...reference,kind:'base',word:before.word,edits:[]},...competitors],trials=[];
    for(const plan of plans){
      assert(!plan.truncated);
      trials.push(await testWord(ctx,plan));
    }
    return {trials};
  }));
}

const count=(a,k)=>a.reduce((n,t)=>n+t[k],0);
export function registerEvidence(){
  const {ref,views,paid}=pairedBranches(tag);
  const result=views.map(({view,active,finished,decisions})=>{
    const grouped=[],all=[];
    for(const d of decisions){
      const q=d.modeling.question.inference;
      if(q.phase!=='execute')continue;
      const runs=d.modelReceipt.inference.runs;
      assert.equal(!!runs,active);
      if(!active)continue;
      assert.equal(new Set(q.entries.map(p=>p.join())).size,q.entries.length);
      assert.equal(q.entries.length,count(runs,'occurrences'));
      all.push(...runs);grouped.push(...runs.filter(t=>t.occurrences>1));
    }
    return {view,active,finished,issued:count(all,'occurrences'),blocks:grouped.length,
      changes:count(grouped,'changes'),observed:grouped.flatMap(t=>t.hits).length,
      silent:grouped.filter(t=>!t.changes).length};
  });
  const variants=[];
  for(const {i,trials}of paid.cases){
    const {controls}=ref.decisions[i].modeling.question.inference;
    const [base,...others]=trials;
    assert.equal(others.length,controls.trials.length);
    assert.equal(base.history.length,controls.horizon);
    for(const [j,t]of base.history.entries()){
      assert.equal(t.after,ref.row.steps[i+j].after);assert.equal(t.film,ref.row.steps[i+j].film);
    }
    assert(base.history.at(-1).credited);
    for(const [k,{history}]of others.entries()){
      const plan=controls.trials[k],turns=history.slice(plan.edits.length).map(t=>t.effect);
      assert(history.slice(0,plan.edits.length).every(t=>t.effect.edit));
      assert(turns.length>=1&&turns.length<=controls.horizon);
      for(const [j,t]of turns.entries())if(t.match)assert(plan.path[j].includes(t.match));
      const times=durationContrast(base.history.map(t=>t.effect).slice(0,1),turns.slice(0,1));
      variants.push({i,kind:plan.kind,at:plan.at,to:plan.to,length:turns.length,
        unconfirmed:turns.filter(t=>!t.match).length,won:history.at(-1).credited,
        travel:plan.travel,contact:plan.contact,delay:times?.[0]});
    }
  }
  const omissions=variants.filter(t=>t.kind==='omit'),exchanges=variants.filter(t=>t.kind==='swap');
  const held=omissions.filter(t=>t.delay>0&&!t.travel&&!t.contact);
  return {views:result,costs:paid.costs,levels:paid.cases.length,turns:count(variants,'length'),
    unconfirmed:count(variants,'unconfirmed'),omissions:omissions.length,exchanges:exchanges.length,
    essential:omissions.filter(t=>!t.won).length,displaced:exchanges.filter(t=>!t.won).length,
    held:held.length,delays:[...new Set(held.map(t=>t.delay))]};
}
