import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './joint-approach-verdict.mjs';
import {reportCost} from './reconstruct.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './service-order-projects.mjs';

export const source='e2edb92f56f0d25547c1ad4a449b30913fd3143d';
export const asset='docs/unified/evidence/U795b-native.json.gz';

// Only the examiner can align a local method change with earlier
// decisions and with the counterfactual under another policy.
const reading=e=>e.review?.reads.find(t=>t.relation==='mobility');
function confirm(events,r){
  assert(events.at(-1).review.credit);
  const first=events[0].proof,steps=first.project.steps,rows=events.slice(0,-1);
  assert.equal(steps.length,events.length);
  assert.equal(rows.length,r.measurements);
  for(const [i,e]of events.entries()){
    assert.deepEqual(e.proof.command,steps[i]);
    if(i)assert(e.proof.project.revalidated);
    if(i===rows.length)continue;
    assert.equal(reading(e).status,'confirmed');
    assert.equal(e.review.outcome,'confirmed');
  }
  const at=j=>reading(rows[j-1]);
  if(r.conversion){
    const [a,b,c]=r.conversion;
    assert(a>0&&a<b&&b<c&&c<=rows.length);
    const valid=at(a).supports.filter(t=>{
      const s=t.site;
      return at(a).actual.bridges.includes(s)&&at(b).actual.agents.includes(s)&&
        !at(c).actual.agents.includes(s)&&at(c).actual.bridges.includes(s);
    });
    assert(valid.length);
  }
  const services=first.attempts.find(a=>a.services?.length===steps.length)?.services;
  if(r.lost){
    const s=services.stages[0];
    assert(s.cut&&s.expanded===r.lost);
    assert(s.approach?.found||s.dependencies?.found||s.joint?.found);
  }
  if(r.passage){
    const [a,b]=r.passage;
    assert(a>0&&a<b&&b<=rows.length);
    if(services){
      const marks=services.obligations.flatMap(o=>o.plates);
      const held=(j,byMobile=false)=>marks.every(i=>at(j).actual.crates.includes(i)||
        byMobile&&at(j).actual.agents.includes(i));
      assert(held(a,true)&&held(b,true));
      if(r.occupancy==='including-actor'){
        const temporary=Array.from({length:r.measurements},(_,k)=>k+1)
          .filter(k=>held(k,true)&&!held(k));
        assert(temporary.length);
        return temporary;
      }
    }
  }
}
export function observations(result,options){
  const rows=[];
  let start=0,source;
  for(const [i,t]of result.events.entries()){
    const p=t.proof,study=t.study,r=study?.conclusion;
    const stages=p.attempts.flatMap(a=>a.services?.stages??[]).filter(s=>s.priority);
    let temporary;
    if(study){
      assert(options.learnOrder);
      if(study.prefer){
        assert(study.available&&study.same&&source);
        assert(source.at<=start);
      }
      if(study.use&&!options.forcedOrder)assert(study.prefer&&!options.observeOrder);
      if(r){
        assert(t.review.credit);
        if(r.completed)temporary=confirm(result.events.slice(start,i+1),r);
        if(r.learned){
          assert(r.completed&&r.passage&&r.conversion&&Math.abs(r.observedMotion)===1);
          assert(!options.forgetStudy&&!options.ignorePayment&&!options.ignorePassage);
          assert(r.lost>0||options.priorEvidence);
        }
      }
    }
    if(stages.length){
      assert(options.learnOrder);
      if(!options.plainOrder&&!options.forcedOrder)assert(source);
    }
    if(study||stages.length)rows.push({at:i+1,begin:start+1,study,temporary,
      ...(study?.prefer&&{from:source.at}),
      priority:stages.length,fallback:stages.filter(s=>s.recovered).length,
      action:p.command,spent:reportCost(t).spent});
    if(r?.learned)source={at:i+1};
    if(t.review?.credit)start=i+1;
  }
  return rows;
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'});
  const trials={},usage={};
  for(const {arm,result:r}of batch.items){
    const rows=observations(r,policies[arm].surface);
    if(rows.length)(trials[arm]??={})[r.code]=rows;
    const u=usage[arm]??={episodes:0,learned:0,called:0,priorities:0,fallback:0,suspended:0};
    u.episodes+=rows.filter(t=>t.study?.conclusion).length;
    u.learned+=rows.filter(t=>t.study?.conclusion?.learned).length;
    u.called+=rows.filter(t=>t.at===t.begin&&t.study?.prefer).length;
    u.priorities+=rows.reduce((a,t)=>a+t.priority,0);
    u.fallback+=rows.reduce((a,t)=>a+t.fallback,0);
    u.suspended+=rows.filter(t=>t.study?.conclusion?.suspended).length;
  }
  return JSON.parse(JSON.stringify({...report,trials,usage}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [arm,{all:q}]of Object.entries(report.data))
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,q.spent.edges,Object.keys(report.differences[arm]));
  console.log(report.total,JSON.stringify(report.usage));
}