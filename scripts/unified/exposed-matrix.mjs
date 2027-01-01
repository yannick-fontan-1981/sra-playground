// General examiner for already open synthetic material. Enforce an
// exact retained policy against a previous archive before scoring changes.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {read,save,digest} from './harness.mjs';
import {budget,replay} from './correspondence-episode.mjs';
import {views} from './correspondence-world.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {checkRun,counts,relief} from './correspondence-comparison.mjs';
import {aggregate,divergence} from './correspondence-verdict.mjs';
import {comparisons,decisions} from './correspondence-revisit.mjs';

const by=(ks,fn)=>Object.fromEntries(ks.map(k=>[k,fn(k)]));
export function inspect({plan,entries},options){
  const {campaign}=options;
  const {arms,conditions,design,fingerprint,original,names}=campaign;
  const {source,reference,retained={previous:'model'}}=options;
  const old=read(reference);
  assert.equal(plan.source,source);assert.equal(plan.mode,'revisit');
  assert.equal(plan.seed,original.seed);assert.equal(original.source,old.plan.source);
  assert.equal(plan.original,digest(old.plan));assert.equal(plan.node,old.plan.node);
  assert.equal(plan.menu,digest({arms,budget,views}));
  assert.deepEqual(plan.worlds,design(plan.seed));
  assert.deepEqual(plan.worlds.slice(0,old.plan.worlds.length),old.plan.worlds);
  assert.equal(entries.length,plan.worlds.length);
  const origin=digest(plan),cap=initialEffort(),groups=[];
  let witnesses=0;
  for(const [i,item]of entries.entries()){
    const {spec,family,index}=plan.worlds[i],earlier=old.entries[i];
    assert.equal(item.index,i);assert.equal(item.origin,origin);
    assert.equal(item.fingerprint,fingerprint(item.outcomes));
    assert.deepEqual(item.outcomes.map(t=>t.control),conditions(family));
    if(i<old.plan.worlds.length)assert(earlier);
    for(const [m,{control,best,cases}]of item.outcomes.entries()){
      const previous=earlier?.outcomes[m];
      if(earlier){
        assert.equal(previous.control,control);
        assert.deepEqual(previous.best,best);
      }
      assert.deepEqual(cases.map(t=>t.view),views);
      for(const [j,{results,view}]of cases.entries()){
        const opening=item.outcomes[0].cases[j].results;
        assert.deepEqual(Object.keys(results).sort(),names.toSorted());
        for(const a of names){
          const trial=results[a],world={...spec,control};
          assert(!trial.failed);
          checkRun(trial,opening[a],a,results.model,cap,view,world,best,arms);
          replay(world,view,trial);
        }
        if(previous)for(const [here,there]of Object.entries(retained)){
          const prior=previous.cases[j];
          assert.equal(prior.view,view);
          assert.equal(decisions(results[here]),decisions(prior.results[there]),
            'reproduction '+[i,control,j,here]);
          witnesses++;
        }
      }
      groups.push({i,index,family,control,best,pair:cases.map(t=>t.results)});
    }
  }
  return {groups,witnesses};
}
export function overview(ts,{arms,names}){
  const runs=a=>ts.flatMap(t=>t.pair.map(r=>r[a]));
  const score=comparisons(ts,arms,'model');
  for(const a of names){
    const base=runs('model'),alternative=runs(a),same=base.map((r,i)=>[r,alternative[i]]);
    score[a].extra={
      sameActions:same.filter(([x,y])=>!divergence(x,y)).length,
      sameTrace:same.filter(([x,y])=>x.trace===y.trace).length,
      sameEvidence:same.filter(([x,y])=>digest(x.detail)===digest(y.detail)).length,
      sameFirst:same.filter(([x,y])=>x.actions[0]===y.actions[0]).length
    };
  }
  const tab=rows=>by(names,a=>counts(rows,a));
  return {bounds:relief(ts),score,byFamily:by([...new Set(ts.map(t=>t.family))],
    f=>tab(ts.filter(t=>t.family===f)))};
}

export function validate(data,options){
  const {campaign,analyse}=options;
  const {groups,witnesses}=inspect(data,options);
  const {names}=campaign;
  const costs=by(names,a=>aggregate(groups.flatMap(t=>t.pair.map(r=>r[a]))));
  const total=k=>Object.values(costs).reduce((n,c)=>n+c[k],0);
  const report={witnesses,episodes:total('count'),steps:total('steps'),costs,...analyse(groups,campaign)};
  if(data.report)assert.deepEqual(data.report,report);
  return report;
}
export function issue(options,dir,filename){
  const {asset,campaign}=options;
  const trial=dir?campaign.collect(dir):read(asset);
  const report=validate(trial,options);
  if(dir){
    assert.equal(filename,asset);
    assert(!existsSync(asset));save(asset,{...trial,report});
    assert.deepEqual(validate(read(asset),options),report);
  }else assert.deepEqual(report,trial.report);
  const {witnesses,steps,episodes}=report;
  console.log({witnesses,steps,episodes,digest:digest(report)});
}