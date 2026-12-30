// Real cost of undoing one response on supplied pairs of candidate actions.
// Laboratory restorations and actual recovery are deliberately separate.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {bench,signature} from './interventions.mjs';
import {digest,evidence,save,read,game,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {dispatcher} from '../hid/native.mjs';

export function requests(ref){
  return new Map(ref.answers.map(t=>[t.i,t.prior.filter(w=>w.choices.mean).map(w=>{
    const initial=w.first===t.sign;
    return {i:t.i,initial,mass:w.mass,starting:initial||!t.required,projected:!initial||!t.required};
  })]).filter(([,q])=>q.length));
}
export function capacity(i,first,available,n){
  return available-(i-first)>=n+2;
}
export async function check(b,row,s,task,q,first,limit){
  const {i,level,original,trials}=task,other=trials[0];
  const intended=q.initial?original:other,opposite=q.initial?other:original;
  assert.equal(i,q.i);assert.equal(other.at,1);assert.equal(other.won,q.initial?q.projected:q.starting);
  assert.equal(signature(s),task.base);assert.equal(task.base,b.expected(i));
  assert.equal(intended.sequence.length,opposite.sequence.length);
  const outcome={...q,extra:0,credit:q.starting,comparable:true};
  const skip=reason=>({state:s,outcome:{...outcome,reason}});
  if(!capacity(i,first,limit,opposite.sequence.length))return skip('budget');
  const receipt=(v,t)=>{
    const cmd=row.steps[t.sequence[0]],expected=t===other?t.history[0]:cmd;
    if(t===original&&expected.film===undefined){
      // The original archive elides some single-step films. Check these
      // against the reference replay below before admitting this record.
      outcome.referenceFilm=digest(v.frames);
      return signature(v)===expected.after;
    }
    assert(expected.film);
    return signature(v)===expected.after&&digest(v.frames)===expected.film;
  };
  const can=k=>s.state==='NOT_FINISHED'&&s.availableActionIds.includes(row.steps[k].action);
  const step=intended.sequence[0];
  assert(can(step));
  s=await b.call(row.steps[step]);outcome.firstRead=true;
  assert(receipt(s,intended));assert(s.levelsCompleted<level);
  const action=s.canUndo?'undo':first===i?'reset':null;
  if(!action){
    // No reversal has been issued. The agent still has the original
    // response, the lab alone must rebuild its independent reference.
    b.costs.rebuild++;s=await b.prefix(i);
    return skip('unavailable');
  }
  outcome.action=action;outcome.extra=2;
  b.costs.attempted++;s=await b.call({action});
  if(signature(s)!==task.base){
    b.costs.rebuild++;s=await b.prefix(i);
    return skipWithheld(outcome,s,'mismatch');
  }
  b.costs[action]++;
  const trace=[];
  let aligned=true;
  for(const [j,k]of opposite.sequence.entries()){
    if(!can(k)){aligned=false;break}
    s=await b.call(row.steps[k]);
    if(j===0)aligned=receipt(s,opposite);
    trace.push({after:signature(s),film:digest(s.frames),credit:s.levelsCompleted>=level});
    if(!aligned||trace.at(-1).credit)break;
  }
  const credit=!!trace.at(-1)?.credit;
  outcome.trace=trace;outcome.observedCredit=credit;outcome.aligned=aligned;
  outcome.flip=credit!==q.projected;
  // Returning after playing the whole alternative is an experimental
  // expense, not a second opportunity granted to the agent.
  if(trace.length){
    let depth=trace.length;
    while(!credit&&depth>1&&s.canUndo){
      b.costs.attempted++;s=await b.call({action:'undo'});
      if(signature(s)!==trace[depth-2].after)break;
      b.costs.undo++;depth--;
    }
    const r=await b.restore(i,s,credit||depth!==1,i===first);s=r.state;
  }
  assert.equal(signature(s),task.base);
  if(!aligned)return skipWithheld(outcome,s,'drift');
  return {state:s,outcome:{...outcome,credit,reason:credit===q.projected?'verified':'altered'}};
}
function skipWithheld(outcome,state,reason){
  return {state,outcome:{...outcome,credit:false,comparable:false,reason}};
}
export async function run(row,parent,review,make=dispatcher){
  const selected=requests(review),h=make(row.seed),b=bench(h,row);
  const records=[];
  try{
    let state=await b.prefix(0),first=0;
    for(const [i,step]of row.steps.entries()){
      if(i&&step.level!==row.steps[i-1].level)first=i;
      const task=parent.cases.find(t=>t.i===i);
      const limit=game.get(row.code).budgets[step.level-1];
      assert.equal(signature(state),b.expected(i));
      const before=records.length;
      for(const q of selected.get(i)??[]){
        const r=await check(b,row,state,task,q,first,limit);
        records.push(r.outcome);state=r.state;
        assert.equal(signature(state),b.expected(i));
      }
      state=await b.advance(i);
      for(const t of records.slice(before))if(t.referenceFilm)assert.equal(t.referenceFilm,digest(state.frames));
    }
    assert.equal(state.state,'WIN');assert.equal(records.length,[...selected.values()].flat().length);
    assert.equal(b.costs.paid,b.costs.attempted+b.costs.repeated+row.steps.length+
      sum(records,t=>(t.firstRead?1:0)+(t.trace?.length??0)));
    return {code:row.code,source:row.hash,costs:b.costs,records};
  }finally{h.close()}
}
export function count(entries){
  const n=f=>sum(entries.filter(f),t=>t.mass);
  const successful=t=>t.comparable&&t.credit;
  const gains=n(t=>!t.starting&&successful(t)),harms=n(t=>t.starting&&!successful(t));
  const confirmedLoss=n(t=>t.starting&&t.comparable&&!t.credit);
  return {tests:entries.length,mass:n(()=>true),swaps:n(t=>t.extra>0),gains,harms,confirmedLoss,net:gains-harms,
    unresolved:n(t=>!t.comparable),extra:sum(entries,t=>t.extra*t.mass),mismatch:n(t=>t.flip)};
}
export function summarize(rows,ref){
  const all=rows.flatMap(t=>t.records);
  const want=ref.summary.prior.metrics.mean;
  const result=count(all);
  assert.equal(result.mass,want.switches);
  assert.equal(sum(all,t=>t.mass*(Number(t.projected)-Number(t.starting))),want.net);
  const costs=Object.fromEntries(Object.keys(rows[0].costs).map(k=>[k,sum(rows,w=>w.costs[k])]));
  const group=field=>Object.fromEntries([...Map.groupBy(all,field)].map(([k,g])=>[k,count(g)]));
  const diffs=rows.map(t=>count(t.records).net);
  return {worlds:rows.length,requested:rows.filter(t=>t.records.length).length,
    better:diffs.filter(n=>n>0).length,worse:diffs.filter(n=>n<0).length,
    costs,prior:ref.summary.prior.initial,projected:want.total,conservative:ref.summary.prior.initial+result.net,
    result,reasons:group(t=>t.reason),modes:group(t=>t.action??'none')};
}
export async function main(input,out,part,count){
  const p=read(evidence+'U501a-protocol.json'),ref=read(evidence+'U500b-review.json.gz');
  const parent=read(evidence+'U493c-adjacent.json.gz');
  assert.equal(digest(parent.all),parent.summary.proof);assert.equal(digest(ref.records),ref.summary.proof);
  const {rows}=admitted(input),items=[];
  assert(Number.isSafeInteger(part)&&Number.isSafeInteger(count)&&part>=-1&&part<count&&count>=1);
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const path=join(out,row.code+'.json.gz'),review=ref.records.find(t=>t.code===row.code);
    const q=parent.all.find(t=>t.code===row.code);assert.equal(row.hash,q.source);
    const inputs=digest([p,q,review]);
    if(!existsSync(path)){
      assert(part>=0);
      save(path,{inputs,...await run(row,q,review)});
    }
    const result=read(path);assert.equal(result.inputs,inputs);assert.equal(result.source,row.hash);
    items.push(result);console.log(i,result.records.length,result.costs.paid);
  }
  if(part<0){
    const summary={protocol:digest(p),parent:ref.summary.proof,proof:digest(items),...summarize(items,ref)};
    save(evidence+'U501c-undo.json.gz',{summary,items});save(evidence+'U501c-undo.json',summary);
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,out,i,n]=process.argv.slice(2);
  await main(input,out,Number(i),Number(n));
}
