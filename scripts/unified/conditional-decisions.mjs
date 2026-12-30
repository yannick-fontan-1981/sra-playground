import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {library,sources} from './assumption-comparison.mjs';
import {investigate} from './widening-inquiry.mjs';
import {changedTerms,effectsOf,commonEdits,proposedEdits} from '../../src/gsa/factors/argument-invention.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {convention} from '../../src/gsa/factors/relation-signatures.mjs';
import {conditionalEffect,questions,choose} from '../../src/gsa/factors/interaction-questions.mjs';

const assign=(a,model)=>a.term==='values'?{...model,values:a.model.values}:
  {...model,law:{...model.law,[a.term]:a.model.law[a.term]}};
const value=(formula,v)=>derive(formula,v.values,v.law);
const decide=(method,x,y,goal)=>investigate(method,[x,y],x,goal,0)===1;
const modes=['first','switched','strict','enabled'];
const measures=['different','changed','hit','newUse','dormant'];
const sum=(rows,f)=>rows.reduce((s,v)=>s+Number(f(v)),0);
const collect=(items,f)=>Object.fromEntries(items.map(x=>[x,f(x)]));
const display=n=>Math.round(1000*n)/1000;

export function imagine(c,first,memory,protocol){
  const {formula,method}=c,form=convention(formula).output;
  const edits=proposedEdits(formula,first,{priority:commonEdits(memory),limit:protocol.maxEdits});
  const initial=value(formula,first);
  const {meter,choices}=questions({form,initial,edits,
    assign:(a,b)=>({model:assign(a,b.model)}),step:t=>value(formula,t.model),
    goals:protocol.goals,decide:(a,b,g)=>decide(method,a,b,g)});
  const selected=collect(modes,k=>choices.indexOf(choose(choices,k)));
  return {meter,choices,selected,edits,initial,form};
}
export function examine(q,t,model,second){
  if(!t)return {empty:true};
  const {edits,initial,form}=model;
  const a=edits[t.i],formula=q.c.formula;
  if(changedTerms(q.first,second).includes(a.term))return {overwritten:true};
  const before=value(formula,a.model),base=value(formula,second),both=value(formula,assign(a,second));
  const change=conditionalEffect(form,initial,before,base,both);
  if(!change)return {invalid:true};
  const after=decide(q.c.method,base,both,t.goal);
  const changed=after!==t.use,hit=changed&&change.changed,newUse=hit&&!t.use&&after;
  return {different:change.changed,changed,hit,newUse,dormant:newUse&&change.silent&&change.active};
}
function row(q,rows,protocol){
  const memory=sources(rows,q).flatMap(t=>effectsOf(t.c.formula,t.first,t.second));
  const model=imagine(q.c,q.first,memory,protocol),seal=digest(model);
  const {selected,choices,edits,meter}=model;
  const scores=choices.map(t=>examine(q,t,model,q.second));
  const outcomes=collect(modes,k=>scores[selected[k]]??{empty:true});
  for(const k of modes)assert(!examine(q,choices[selected[k]],model,q.first).hit);
  const success=collect(measures,m=>sum(scores,o=>!!o[m]));
  assert.equal(digest(model),seal);
  return {id:q.id,operator:q.c.formula,method:q.c.method,fold:q.fold,seal,meter,choices:choices.length,
    selected,success,outcomes,...outcomes.enabled.newUse&&{witness:{
      action:edits[choices[selected.enabled].i],choice:choices[selected.enabled],hidden:q.second,
      outcomes:[q.expected,value(q.c.formula,edits[choices[selected.enabled].i].model),
        q.contrast,value(q.c.formula,assign(edits[choices[selected.enabled].i],q.second))]}}};
}
function summary(rows){
  const expected=collect(measures,k=>display(sum(rows,r=>r.success[k]/(r.choices||1))));
  const attainable=collect(measures,k=>sum(rows,r=>r.success[k]>0));
  const results=collect(modes,k=>{
    const count=m=>sum(rows,r=>!!r.outcomes[k][m]);
    const base=r=>r.outcomes.first.hit;
    return {...collect([...measures,'overwritten','invalid','empty'],count),
      gains:sum(rows,r=>!base(r)&&!!r.outcomes[k].hit),losses:sum(rows,r=>!!base(r)&&!r.outcomes[k].hit)};
  });
  const meter=collect(Object.keys(rows[0].meter),m=>sum(rows,r=>r.meter[m]));
  return {pairs:rows.length,withQuestions:sum(rows,r=>r.choices>0),meter,expected,attainable,results};
}
export function run(protocol){
  const rows=library();
  const details=rows.map(q=>row(q,rows,protocol));
  const group=key=>collect([...new Set(details.map(t=>t[key]))],x=>summary(details.filter(t=>t[key]===x)));
  return {protocol:digest(protocol),summary:summary(details),methods:group('method'),operators:group('operator'),details};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=run(read(evidence+'U432a-protocol.json'));
  if(process.argv.includes('--save'))save(evidence+'U432b-changes.json.gz',result);
  console.log(JSON.stringify(result.summary));
}
