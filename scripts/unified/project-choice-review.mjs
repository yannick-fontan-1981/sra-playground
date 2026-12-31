// Offline examiner. Only predeclared, public developmental cohorts.
// Count substitutions and their duration at episode level. An improvement
// after a sequence of decisions cannot be attributed to each of them.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest,sum} from './harness.mjs';
import {cohort} from './coupling-comparison.mjs';
import {trials} from './model-comparison.mjs';

const command=t=>({d:t.command,...t.point&&{p:[t.point.x,t.point.y]}});
const equal=(a,b)=>digest(a)===digest(b);

function stages(r){
  assert.equal(r.answered.length,r.gestures);
  for(const [i,o] of r.answered.entries())assert.equal(o.at,i+1);
  return Object.groupBy(r.answered,t=>t.level);
}

export function projectActivity(run,reference){
  const comparisons=[],episodes=[];
  const records=r=>{
    assert.deepEqual(r.records.map(t=>t.code).sort(),cohort);
    assert.equal(r.levels,80);
  };
  records(run);
  records(reference);
  for(const r of run.records){
    const code=r.code;
    const base=reference.records.find(w=>w.code===code);
    assert.equal(base.input,r.input);
    const levels=stages(r),initial=stages(base);
    for(const [key,path]of Object.entries(levels)){
      const level=Number(key),before=initial[key];
      const different=path.findIndex((e,i)=>!before[i]||!equal(command(e),command(before[i])));
      const choices=[];
      for(const [index,item]of path.entries()){
        const q=item.prior,c=q?.comparison;
        if(!c)continue;
        const {at,answer}=item;
        const event={code,level,at,index:index+1,...c,chosen:!!q.chosen,
          initial:q.incumbent,offer:q.proposed,action:command(item),result:answer?.status,
          forecast:!!answer?.explained,retained:!!answer?.continued};
        if(q.chosen){
          assert(c.prefer);
          assert.deepEqual(event.offer,event.action);
          assert.deepEqual(c.claims.toSorted(),c.other.toSorted());
          assert(c.duration<c.price);
          choices.push(at);
        }
        comparisons.push(event);
      }
      const credit=level<=r.won;
      if(choices.length||different!==-1||path.length!==before.length||credit!==(level<=base.won)){
        episodes.push({code,level,credit,choices,
          first:different===-1?undefined:different+1,
          before:before.length,after:path.length,
          ...(credit&&level<=base.won&&{saved:before.length-path.length})});
      }
    }
  }
  const grants=comparisons.filter(t=>t.chosen);
  const savings=sum(episodes,t=>t.saved??0);
  if(run.won===reference.won&&run.won===run.levels)assert.equal(savings,reference.gestures-run.gestures);
  return {tag:run.tag,checked:sum(comparisons,t=>t.cost),
    counts:Object.fromEntries(Object.entries(Object.groupBy(comparisons,t=>t.status)).map(([k,t])=>[k,t.length])),
    offers:comparisons.filter(t=>t.prefer).length,issued:grants.length,changes:episodes.length,
    forecast:grants.filter(t=>t.forecast).length,retained:grants.filter(t=>t.retained).length,
    savings,comparisons,episodes};
}

export function reviewPanel(report,group='alternatives'){
  assert.equal(report.name,group);
  assert.deepEqual(report.runs.map(t=>[t.tag,t.policy]),
    Object.entries(trials[group]).map(([k,v])=>[k,'counted-factored'+v]));
  const reference=report.runs[0];
  return report.runs.filter(t=>t.records.every(r=>r.answered?.length===r.gestures))
    .map(t=>projectActivity(t,reference));
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const x=read('docs/unified/evidence/U676k-model.json.gz');
  for(const {episodes,comparisons,...facts}of reviewPanel(x)){
    console.log(JSON.stringify(facts));
    for(const e of episodes)console.log(JSON.stringify(e));
  }
}
