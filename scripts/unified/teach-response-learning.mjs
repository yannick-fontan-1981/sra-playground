// Success-only, matched, public interventions. A fork is never shown
// to the online learner. The held-out folds are fixed before training.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {save,read,digest,evidence,matchSet} from './harness.mjs';
import {teacherEvidence,outside,successes} from './success-contrasts.mjs';
import {allCases} from './graduate-extensions.mjs';
import {loadRegister} from './graduate-register.mjs';
import {decode,inspect} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {balanced,induce} from '../../src/gsa/factors/induction.mjs';
import {features,vocabulary,interior,quality,nextContext,invent,assess,checkLesson}
  from '../../src/gsa/factors/response-learning.mjs';
const study=evidence+'U350a-learning.json.gz';
const journal=evidence+'U350a-observations.json.gz';
const bank=read(evidence+'U28-bank.json.gz');
export function prepare({source,trace,audit}){
  inspect(source,trace);
  assert(successes.includes(source.code));
  assert.equal(audit.rows.length,trace.events.length);
  const episodes=[],seen=new Set();
  let previous,episode;
  for(const [i,t]of trace.events.entries()){
    if(typeof t.d==='string'){previous=undefined;episode=undefined;seen.clear();continue}
    const {before,after,forks}=audit.rows[i];
    assert.equal(after.won-before.won,Number(t.credit));
    const rows=decode(t.frame,t.w),s=scan(rows);
    if(!episode){episode=[];episodes.push(episode)}
    seen.add(interior(rows));
    const main=features(s,{d:t.d,...t.xy&&{p:t.xy}},previous);
    const next=trace.events[i+1];
    const measure=(r,signal)=>quality(seen,signal,r.won>before.won,r.state==='GAME_OVER');
    const outcome=measure(after,next&&decode(next.frame,next.w));
    assert(Number.isInteger(outcome));
    function compact({mask,values},value){return {mask,values,value}}
    const actions=[compact(main,outcome)];
    for(const {command:{action:d,point},frame,result}of forks){
      const f=features(s,{d,...point&&{p:[point.x,point.y]}},previous);
      actions.push(compact(f,measure(result,decode(frame,t.w))));
    }
    episode.push(actions);
    previous=nextContext(main,outcome>0,previous);
    if(t.credit){previous=undefined;episode=undefined;seen.clear()}
  }
  return {code:source.code,hash:source.hash,proof:audit.proof,episodes};
}
export function fit(rows){
  const baskets=rows.map(t=>{
    const cases=[];
    for(const episode of t.episodes)for(const actions of episode){
      const hi=Math.max(...actions.map(a=>a.value)),lo=Math.min(...actions.map(a=>a.value));
      if(hi===lo)continue;
      const select=value=>[...new Set(actions.filter(a=>a.value===value).map(a=>a.mask))];
      const yes=select(hi),no=select(lo);
      cases.push({yes:yes.filter(k=>!no.includes(k)),no:no.filter(k=>!yes.includes(k))});
    }
    return balanced(cases.filter(r=>r.yes.length&&r.no.length));
  });
  return checkLesson(induce(baskets,{depth:5,sources:3,vocabulary}));
}
export function score(rows,models){
  const results=['reference','prior','online','both'].map(mode=>({mode,decisions:0,distinct:0,
    first:0,regret:0,earned:0,lost:0,creditChoices:0,credit:0,harm:0,disagreements:0}));
  let decisions=0,examples=0,groups=0,trials=0,inventions=0;
  for(const t of rows)for(const episode of t.episodes){
    const records=[];
    for(const actions of episode){
      decisions++;examples+=actions.length;
      const hi=Math.max(...actions.map(a=>a.value)),lo=Math.min(...actions.map(a=>a.value));
      if(hi!==lo){
        groups++;
        const {tried,best}=invent(records);
        trials+=tried;inventions+=Number(!!best);
        for(const [j,r]of results.entries()){
          const options=actions.map((f,i)=>({i,measure:f.value,
            score:assess(j&1?models:undefined,j&2?best:undefined,f).value}));
          r.decisions++;r.distinct+=Number(new Set(options.map(t=>t.score)).size>1);
          // Expected outcome over every tie. A recorded winner has no
          // special priority in this comparison.
          const maximum=Math.max(...options.map(t=>t.score));
          const ties=options.filter(t=>t.score===maximum),w=1/ties.length;
          r.disagreements+=Number(!ties.some(t=>t.i===0));
          r.creditChoices+=Number(hi===2);
          for(const {measure:q}of ties){
            r.first+=w*Number(q===hi);r.regret+=w*(hi-q);r.credit+=w*Number(q===2);
            r.earned+=w*Number(q>actions[0].value);r.lost+=w*Number(q<actions[0].value);
            r.harm+=w*Number(q<0);
          }
        }
      }
      records.push({values:actions[0].values,positive:actions[0].value>0});
      if(records.length>32)records.shift();
    }
  }
  return {decisions,examples,groups,trials,inventions,results};
}
export function train(data){
  matchSet(data,successes);
  const folds=bank.cohorts.map(({test,train})=>{
    const donors=data.filter(t=>train.includes(t.code)),held=data.filter(t=>test.includes(t.code));
    assert(!donors.some(t=>test.includes(t.code)));
    const models=fit(donors),report=score(held,models);
    return {test,donors:donors.map(t=>t.code),models,hash:digest(models),report};
  });
  const value=f=>folds.reduce((sum,t)=>sum+f(t.report),0);
  const summary={};
  for(const k of ['decisions','examples','groups','trials','inventions'])summary[k]=value(t=>t[k]);
  summary.results=folds[0].report.results.map((r,i)=>Object.fromEntries(
    Object.keys(r).map(k=>[k,k==='mode'?r.mode:Number(value(t=>t.results[i][k]).toFixed(4))])));
  return {inputs:digest(data),folds,summary};
}
export function extract(){
  const group=loadRegister().filter(t=>outside.includes(t.code));
  matchSet(group,outside);
  const cases=teacherEvidence().concat(allCases(group));
  const rows=cases.map(prepare);matchSet(rows,successes);
  return rows;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const saveNew=process.argv[2]==='--save';
  const data=saveNew?extract():read(journal);
  const r=train(data);
  if(saveNew){
    assert(!existsSync(journal)&&!existsSync(study));
    save(journal,data);save(study,r);
  }else assert.deepEqual(r,read(study));
  console.log(JSON.stringify(r.summary));
}
