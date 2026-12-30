// An external request to test interchangeability on an exposed trajectory.
// The source learner never reads the command following the current one.
// Only the examiner may branch, recover or resume the recorded suffix.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {admitted} from './observed-repertoire.mjs';
import {bench,signature} from './interventions.mjs';
import {digest,read,save} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {HistoryContrast,historyLimits,historyOf,predictContext}
  from '../../src/gsa/factors/history-contrast.mjs';
import {investigatePrefix,confirmPrefix} from '../../src/gsa/factors/history-question.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const control=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const entry=c=>({action:c.d,...c.p&&{point:{x:c.p[0],y:c.p[1]}}});

export function diagnose(row){
  const learner=new HistoryContrast(),events=[];
  let before=row.opening,current;
  const stats={commands:0,silent:0,compared:0,splits:0,limited:0,unexplained:0,
    forecast:0,correct:0,preparation:0,peakAttempts:0};
  for(const [i,t]of row.steps.entries()){
    if(current!==t.level){learner.clear();current=t.level}
    if(typeof t.action!=='number'){
      learner.restart();before=t.after;continue;
    }
    stats.commands++;
    const c=control(t);
    if(t.after===before)stats.silent++;
    const x=learner.forecast(before,c);
    if(x.prediction!=null){
      stats.forecast++;stats.correct+=+(x.prediction===(before!==t.after));
    }
    const samples=learner.entries.filter(r=>r.key===before&&r.action.id===opKey(c));
    if(samples.length)stats.compared++;
    const prior=learner.context(before);
    const model=learner.observe(before,c,t.after,i);
    stats.peakAttempts=Math.max(model.attempts??0,stats.peakAttempts);
    if(model.status==='limited')stats.limited++;
    if(model.status==='unexplained')stats.unexplained++;
    if(model.status==='split'){
      stats.splits++;
      const use=prior.length>0&&before!==t.after;
      if(use)stats.preparation++;
      // Keep just the evidence that was available at that instant.
      events.push({index:i,before,c,prior,model,use,samples:learner.entries.slice()});
    }
    before=t.after;
  }
  return {stats,events};
}

function options(s,c){
  const all=s.availableActionIds.filter(d=>d!==6).map(d=>({d}));
  if(s.availableActionIds.includes(6)){
    if(c.p)all.push(c);
    // One alternate public operand, independent of future actions.
    const a=scan(s.frame);
    const source=c.p?a.label(c.p):null;
    const other=a.objects.find(t=>t!==source&&(!source||t.kind===source.kind))??
      a.objects.find(t=>t!==source);
    if(other)all.push({d:6,p:other.p});
  }
  return all;
}

async function challenge(row,t,b){
  const {index:i,c,before,model}=t;
  if(!t.use)return {status:'no-positive-contrast'};
  const source=await b.prefix(i);
  const after=await b.advance(i);
  if(after.state!=='NOT_FINISHED'||after.levelsCompleted!==source.levelsCompleted)return {status:'boundary'};
  assert.equal(signature(source),before);
  const opts=options(source,c);
  const request={model,target:c,choices:opts,left:4,restore:1,reserve:1};
  const withoutNeed=investigatePrefix({...request,needed:false});
  const insufficient=investigatePrefix({...request,needed:true,left:3});
  const plan=investigatePrefix({...request,needed:true});
  const claim={withoutNeed,insufficient,plan};
  if(plan.status!=='probe')return {...claim,status:plan.status};
  const learner=new HistoryContrast();
  learner.entries=t.samples.slice();
  const attempts=[];
  // Ask once, then make predictions on the other public controls before
  // their responses. No new example from them enters this comparison.
  const pool=[plan.first,...opts.filter(o=>opKey(o)!==opKey(plan.first))];
  for(const [j,first]of pool.entries()){
    await b.prefix(i+1);
    const restored=await b.call({action:'reset'}),returned=signature(restored)===before;
    const prediction=predictContext(learner.model(before,c),historyOf([first]));
    const log={first,prediction:prediction??null,returned};
    attempts.push(log);
    if(!returned||!restored.availableActionIds.includes(first.d))continue;
    const initial=await b.call(entry(first));
    log.unchanged=signature(initial)===before;
    const then=confirmPrefix({...plan,first},{returned,unchanged:log.unchanged,
      available:initial.availableActionIds,left:2});
    if(!then)continue;
    const after=await b.call(entry(then));
    log.observed=signature(after)!==before;
    log.reproduced=signature(after)===row.steps[i].after;
    if(j===0){
      learner.restart();
      learner.observe(before,first,before,'probe-0');
      const revised=learner.observe(before,then,signature(after),'probe-1');
      log.revised=revised;
    }
  }
  return {...claim,status:'tested',attempts};
}

export async function run(folder){
  const source=read('docs/unified/evidence/U596e-admissions.json.gz');
  const {manifest,rows}=admitted(folder);
  assert.equal(source.manifest.source,manifest.source);
  const groups=[];
  for(const part of ['development','confirmation']){
    const data=[];
    for(const code of subset(part)){
      const r=rows.find(row=>row.code===code);
      assert.equal(r.hash,source.data.find(s=>s.code===code).hash);
      const {stats,events}=diagnose(r);
      const tests=[];
      if(events.length){
        const host=dispatcher(r.seed),b=bench(host,r);
        try{
          for(const e of events)tests.push(await challenge(r,e,b));
          stats.cost=b.costs;
        }finally{host.close()}
      }
      data.push({code,hash:r.hash,stats,events,tests});
    }
    const summary={};
    for(const row of data)for(const [k,n]of Object.entries(row.stats)){
      if(k==='cost')continue;
      if(k==='peakAttempts')summary[k]=Math.max(summary[k]??0,n);
      else summary[k]=(summary[k]??0)+n;
    }
    groups.push({part,data,summary});
  }
  return {source:manifest.source,bounds:historyLimits,groups,digest:digest(groups)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,target]=process.argv.slice(2);
  const q=await run(folder);
  if(target)save(target,q);
  for(const g of q.groups)console.log(g.part,JSON.stringify(g.summary),g.data.flatMap(r=>r.tests.map(t=>t.status)));
}
