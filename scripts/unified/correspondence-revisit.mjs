// Reuse only the already exposed synthetic structures. The former
// observations are for comparison by the examiner after each episode.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {digest,read,save} from './harness.mjs';
import {conditions} from './correspondence-draw.mjs';
import {views} from './correspondence-world.mjs';
import {episode,replay,budget} from './correspondence-episode.mjs';
import {verifyRun} from './correspondence-judge.mjs';
import {asset,report,aggregate,divergence} from './correspondence-verdict.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {detached} from './detached-model.mjs';

const table=(keys,fn)=>Object.fromEntries(keys.map(k=>[k,fn(k)]));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
function revision(){
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
  assert.equal(git('rev-parse','--abbrev-ref','HEAD'),'HEAD');
  return git('rev-parse','HEAD');
}
export function original(){
  const data=read(asset);
  assert.equal(digest(report(data)),digest(data.report));
  return data;
}
export async function perform(data,policies){
  const source=revision(),names=Object.keys(policies);
  const {createCommon,receipt}=await detached('term-inquiry');
  const rows=[];
  for(const [i,{family,spec}]of data.plan.worlds.entries()){
    for(const [j,control]of conditions(family).entries()){
      const situation={...spec,control};
      for(const [k,view]of views.entries()){
        const results={};
        for(let h=0;h<names.length;h++){
          const arm=names[(i+j+k+h)%names.length];
          const run=episode(situation,view,createCommon,policies[arm]);
          replay(situation,view,run);
          verifyRun(situation,view,run);
          results[arm]=run;
        }
        rows.push({i,control,view,results});
      }
    }
    if((i+1)%4===0)console.log('base',i+1,'episodes',rows.length*names.length);
  }
  assert.equal(revision(),source);
  return {source,node:process.version,detached:digest(receipt),previous:digest(data.plan),
    options:digest(policies),rows,peakKiB:process.resourceUsage().maxRSS};
}
export function decisions(r){
  return digest([r.initial,r.credit,r.actions,r.quiet,r.stop,r.detail,r.spent,r.branches,r.trace]);
}
export function checked(data,collection,policies,mirrors={}){
  assert.equal(collection.previous,digest(data.plan));
  assert.equal(collection.options,digest(policies));
  const keys=Object.keys(policies),cap=initialEffort(),groups=[];
  let index=0;
  for(const [i,{family,spec}]of data.plan.worlds.entries()){
    const t=data.entries[i],first=new Map();
    for(const [j,control]of conditions(family).entries()){
      const old=t.outcomes[j],pair=[];
      assert.equal(old.control,control);
      for(const [k,view]of views.entries()){
        const row=collection.rows[index++],previous=old.cases[k];
        assert.equal(row.i,i);assert.equal(row.control,control);
        assert.equal(row.view,view);assert.equal(previous.view,view);
        assert.deepEqual(Object.keys(row.results).sort(),keys.toSorted());
        for(const a of keys){
          const r=row.results[a],entry=a+'-'+view;
          if(!first.has(entry))first.set(entry,r.actions[0]);
          assert.equal(r.actions[0],first.get(entry));
          assert.equal(r.initial,previous.results.local.initial);
          assert.equal(r.actions.length,r.detail.filter(z=>z.d).length);
          assert.deepEqual(r.actions,r.detail.filter(z=>z.d).map(z=>z.d));
          assert(r.branches<=32&&r.actions.length<=budget);
          if(r.credit)assert(!old.best.cut&&r.actions.length>=old.best.steps);
          for(const [key,n]of Object.entries(cap))assert(r.spent[key]>=0&&r.spent[key]<=n);
          verifyRun({...spec,control},view,r);
          if(mirrors[a])assert.equal(decisions(r),decisions(previous.results[mirrors[a]]));
        }
        pair.push(row.results);
      }
      groups.push({i,family,control,pair});
    }
  }
  assert.equal(index,collection.rows.length);
  return groups;
}
export function comparisons(groups,policies,primary){
  const positive=groups.filter(t=>t.family!=='rival'&&t.control!=='frozen');
  const negative=groups.filter(t=>t.family==='rival'||t.control==='frozen');
  const bases=[...new Set(positive.map(t=>t.i))];
  const keys=Object.keys(policies);
  const byLaw=[...new Set(positive.map(t=>t.control))];
  const win=(t,a)=>t.pair.every(row=>row[a].credit);
  const full=a=>bases.filter(i=>positive.filter(t=>t.i===i).every(t=>win(t,a)));
  const n=(ts,a)=>ts.filter(t=>win(t,a)).length;
  return table(keys,a=>{
    const same=positive.filter(t=>win(t,a)&&win(t,primary));
    const switches=[];
    for(const t of positive){
      const first=t.pair.map(row=>divergence(row[primary],row[a]));
      if(first.some(Boolean))switches.push({i:t.i,family:t.family,control:t.control,first,
        current:win(t,primary),other:win(t,a)});
      else assert.equal(win(t,primary),win(t,a));
    }
    const runs=(g,p)=>g.flatMap(t=>t.pair.map(r=>r[p]));
    return {pairs:n(positive,a),robust:full(a),splits:positive.filter(t=>
      !win(t,a)&&t.pair.some(r=>r[a].credit)).length,
      byLaw:table(byLaw,c=>n(positive.filter(t=>t.control===c),a)),
      negative:n(negative,a),rivalSteps:runs(groups.filter(t=>t.family==='rival'),a).reduce((s,t)=>s+t.actions.length,0),
      gains:switches.filter(t=>t.current&&!t.other).length,losses:switches.filter(t=>!t.current&&t.other).length,
      matched:same.length,matchedSteps:runs(same,a).reduce((s,t)=>s+t.actions.length,0),
      primarySteps:runs(same,primary).reduce((s,t)=>s+t.actions.length,0),
      all:aggregate(runs(groups,a)),switches};
  });
}
export async function execute({policies,judge,asset,source},args){
  const [mode='check',file=asset]=args,data=original();
  if(mode==='run'){
    assert(!existsSync(file));
    const batch=await perform(data,policies);
    save(file,{...batch,summary:judge(data,batch)});
  }else assert.equal(mode,'check');
  const pack=read(file);
  if(source)assert.equal(pack.source,source);
  const summary=judge(data,pack);
  assert.equal(digest(summary),digest(pack.summary));
  for(const [name,t]of Object.entries(summary.arms))console.log(name,t.robust.length,t.pairs,t.splits,
    t.gains,t.losses,t.all.steps,t.all.silent,t.negative,t.rivalSteps);
  console.log('verified',pack.source,digest(summary));
}