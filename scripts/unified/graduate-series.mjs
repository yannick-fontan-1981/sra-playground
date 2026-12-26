// Distinguish the choice of a value from the choice of a question.
// Each trial starts at the identical public prefix. No off-policy
// answer or successful index enters the autonomous evaluation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scan,midpoint} from '../../src/gsa/factors/scene.mjs';
import {reading} from '../../src/gsa/factors/ribbons.mjs';
import {value,conclusion} from '../../src/gsa/factors/phrases.mjs';
import {ink} from '../../src/gsa/factors/notation.mjs';
import {decode} from './distill-records.mjs';
import {sources} from './graduate-bench.mjs';
import {reviewCase,archive} from './graduate-archive.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';

const click=([x,y])=>({action:6,point:{x,y}});
const view=t=>scan(decode(t.frame,t.w));
const uid=p=>p.join('.');
const choose=(xs,options,flags={})=>conclusion(xs,options,flags)?.index??null;
function predict(g){
  const {gap,xs,options,answer}=g;
  const position=gap<xs.length;
  const tests={};
  for(const flag of ['noFactor','noCardinality','noTurns','noRing'])
    tests[flag]=choose(xs,options,{[flag]:true});
  const compact=position?xs.filter(Boolean):xs;
  const shortened=position?xs.slice(0,gap):xs;
  const keys=options.map(value);
  const facts=answer.answers.map(({field,rule,meta,allowed,checks,strength})=>({
    field,rule,partial:!!meta.partial,allowed,checks,strength,...meta.table&&{table:meta.table,support:meta.support}
  }));
  const whole=choose(xs,options,{noFactor:true,noCardinality:true,noTurns:true,noRing:true});
  return {gap,remaining:g.remaining,box:g.target.box,position,priority:g.priority,
    order:xs.map(t=>t?value(t):null),keys,index:answer.index,facts,tests,whole,
    compact:choose(compact,options),prefix:choose(shortened,options)};
}
async function alternatives(b,i,g,before){
  const trials=[];
  for(const [j,option] of g.options.entries()){
    const p=midpoint(option.t.bbox);
    const s=await b.call(click(p));
    const credited=s.levelsCompleted>before.levelsCompleted;
    const filled=!credited&&ink(s.frame,g.target.box,g.base);
    const copied=!!filled&&value(filled)===value(option);
    trials.push({j,p,copied,credited,hash:signature(s),same:signature(s)===b.expected(i+1),
      restoration:(await b.restore(i,s,credited,false)).restoration});
  }
  return trials;
}
export async function diagnose(){
  const r=sources.find(t=>t.code==='SERI');
  const c=read(archive).cases.find(t=>t.code===r.code);
  reviewCase(r,c.trace,c.audit);
  const {events}=c.trace,rows=[];
  const h=dispatcher(r.seed),b=bench(h,r);
  try{
    let before=await b.prefix(0);
    for(const [i,t] of events.entries()){
      const g=reading(view(t));
      assert(g);
      const model=predict(g);
      const queries=await alternatives(b,i,g,before);
      before=await b.advance(i);
      const applied=queries.find(q=>uid(q.p)===uid(t.xy));
      const change=applied||t.credit?null:reading(view(events[i+1]));
      rows.push({i,level:r.steps[i].level,model,queries,applied:applied?.j??null,
        redirected:change?{box:change.target.box,remaining:change.remaining}:null});
    }
    return {code:r.code,source:r.hash,rows,costs:b.costs,proof:digest(rows)};
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const a=await diagnose();
  save(process.argv[2]??evidence+'U149b-series.json.gz',a);
  console.log(a.rows.length,a.costs);
}
