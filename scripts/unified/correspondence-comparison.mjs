// Offline examiner. The two correlated views are paired before evaluating
// robustness, contribution or loss. An isolated failure remains a failure.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {collect,arms,names,design,fingerprint,original} from './correspondence-challenge.mjs';
import {views} from './correspondence-world.mjs';
import {budget} from './correspondence-episode.mjs';
import {verifyRun} from './correspondence-judge.mjs';
import {strata,main,stress,laws} from './correspondence-reserve.mjs';
import {aggregate,divergence} from './correspondence-verdict.mjs';
import {comparisons} from './correspondence-revisit.mjs';
import {examine,count,interaction} from './deficit-revisit.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

export const versions={
  recover:{source:'63684de3bef78cc91e941d2ea52d81df4b811432',asset:'docs/unified/evidence/U823b-frozen.json.gz'},
  retest:{source:'89f6180645539ed03f000d734afb925bdbd35312',asset:'docs/unified/evidence/U824b-paged.json.gz'}
};
const interruption='docs/unified/evidence/U823a-interruption.json.gz';
const by=(keys,fn)=>Object.fromEntries(keys.map(k=>[k,fn(k)]));
const solved=(t,a)=>t.pair.every(row=>row[a].credit);
const active=t=>t.family!=='rival'&&main.includes(t.control);
const safe=t=>t.family==='rival'||t.control==='frozen';
const sum=(ts,f)=>ts.reduce((s,t)=>s+Number(f(t)),0);

export function checkRun(r,prior,k,head,cap,view,spec,best,policies=arms){
  assert.equal(r.initial,prior.initial);
  assert.equal(r.initial,head.initial);
  assert.equal(r.actions[0],prior.actions[0]);
  assert(r.actions.length<=budget);
  if(r.failed){
    assert.equal(r.stop,'exception');assert(!r.credit);
    assert.equal(r.failed.reason,'invalid-binding-rows');
    assert.equal(r.failed.at,r.actions.length+1);
  }else assert.notEqual(r.stop,'exception');
  if(r.credit)assert(best.cut||r.actions.length>=best.steps);
  if(policies[k]){
    assert(Number.isInteger(r.branches)&&r.branches<=32);
    for(const [name,n]of Object.entries(cap))assert(r.spent[name]>=0&&r.spent[name]<=n);
    assert.deepEqual(r.actions,r.detail.filter(t=>t.d).map(t=>t.d));
    if(policies[k].terms)examine(r,policies[k].terms);
  }
  verifyRun(spec,view,r);
}
export function verified(pack,mode){
  const {plan:p,entries,again}=pack,old=read(interruption);
  assert.equal(p.mode,mode);
  assert.equal(p.source,versions[mode].source);
  assert.equal(p.original,digest(old.plan));
  assert.equal(p.node,old.plan.node);
  assert.equal(p.seed,original.seed);
  assert.equal(p.menu,digest({arms,budget,views}));
  assert.equal(p.menu,old.plan.menu);
  assert.deepEqual(p.worlds,old.plan.worlds);
  assert.deepEqual(p.worlds,design(p.seed));
  if(mode==='recover'){
    assert.equal(p.detached,old.plan.detached);
    for(const t of old.completed){
      assert.equal(t.origin,p.original);
      assert.equal(t.fingerprint,fingerprint(t.outcomes));
      assert.equal(entries[t.index].fingerprint,t.fingerprint);
    }
  }
  assert.equal(entries.length,p.worlds.length);
  assert.deepEqual(again.map(t=>t.fingerprint),entries.map(t=>t.fingerprint));
  const groups=[],cap=initialEffort(),origin=digest(p);
  for(const [i,item]of entries.entries()){
    const {spec,family,index,overlap}=p.worlds[i];
    assert.equal(item.origin,origin);assert.equal(item.index,i);
    assert.equal(item.fingerprint,fingerprint(item.outcomes));
    assert.deepEqual(item.outcomes.map(q=>q.control),laws(family));
    for(const {control,cases,best}of item.outcomes){
      assert.deepEqual(cases.map(c=>c.view),views);
      for(const [j,c]of cases.entries()){
        assert.deepEqual(Object.keys(c.results).sort(),names.toSorted());
        const prior=item.outcomes[0].cases[j].results;
        for(const k of names)
          checkRun(c.results[k],prior[k],k,c.results.model,cap,c.view,{...spec,control},best);
      }
      groups.push({i,index,family,control,overlap,best,pair:cases.map(c=>c.results)});
    }
  }
  return groups;
}
export function counts(ts,a){
  const runs=ts.flatMap(t=>t.pair.map(x=>x[a]));
  return {pairs:ts.length,solved:sum(ts,t=>solved(t,a)),partial:sum(ts,t=>!solved(t,a)&&t.pair.some(x=>x[a].credit)),
    episodes:runs.length,exceptions:sum(runs,t=>!!t.failed),empty:sum(runs,t=>!t.actions.length&&!t.failed),
    steps:sum(runs,t=>t.actions.length),outcomes:by([...new Set(runs.map(r=>r.stop))].sort(),
      k=>sum(runs,t=>t.stop===k))};
}
export function relief(ts){
  return {cells:ts.length,finite:sum(ts,t=>Number.isInteger(t.best.steps)&&t.best.steps<=budget),
    tooLong:sum(ts,t=>t.best.steps>budget),cut:sum(ts,t=>!!t.best.cut),
    impossible:sum(ts,t=>!!t.best.unreachable)};
}
function paired(ts){
  const ids=[...new Set(ts.map(t=>t.i))];
  const groups=ids.map(i=>ts.filter(t=>t.i===i));
  for(const g of groups)assert.deepEqual(g.map(t=>t.control),main);
  const profiles=a=>groups.filter(rows=>rows.every(t=>solved(t,a))).map(rows=>rows[0].i);
  const robust=profiles('model');
  const all=comparisons(ts,arms,'model');
  for(const a of names){
    const other=profiles(a);
    assert.deepEqual(other,all[a].robust);
    all[a].more=robust.filter(i=>!other.includes(i));
    all[a].less=other.filter(i=>!robust.includes(i));
    all[a].failures=counts(ts,a).exceptions;
  }
  return {bases:ids.length,eligible:relief(ts),arms:all,interaction:interaction(ts),
    byFamily:by(strata,f=>by(names,a=>counts(ts.filter(t=>t.family===f),a)))};
}
export function score(ts){
  const mainOnly=ts.filter(active),unique=mainOnly.filter(t=>!t.overlap);
  const principal=paired(unique);
  const cost=by(names,a=>aggregate(ts.flatMap(t=>t.pair.map(r=>r[a]))));
  const failures=ts.flatMap(t=>t.pair.flatMap((row,j)=>names.filter(a=>row[a].failed)
    .map(a=>({i:t.i,control:t.control,j,arm:a,...row[a].failed}))));
  const extra=by([...stress,'frozen','rival'],c=>{
    const rows=ts.filter(t=>c==='rival'?t.family==='rival':t.control===c);
    return {bounds:relief(rows),results:by(names,a=>counts(rows,a))};
  });
  const motives=by(names.filter(a=>arms[a]?.terms),a=>
    count(mainOnly.flatMap(t=>t.pair.map(r=>examine(r[a],arms[a].terms)))));
  return {principal,raw:unique.length===mainOnly.length?'identical':paired(mainOnly),
    extra,failures,cost,motives,controls:ts.filter(safe).length,
    all:by(names,a=>counts(ts,a)),steps:sum(names,a=>cost[a].steps)};
}

export function changes(before,after){
  assert.equal(before.length,after.length);
  return by(names,a=>{
    const diffs=[];
    for(const [j,t]of after.entries()){
      const old=before[j];
      assert.equal(old.control,t.control);assert.equal(old.i,t.i);
      assert.deepEqual(old.best,t.best);
      const match=t.pair.map((row,k)=>{
        const q=row[a],r=old.pair[k][a];
        assert.equal(q.initial,r.initial);
        return {first:divergence(q,r),prior:r.stop,after:q.stop,
          interrupted:r.failed?.at??null,old:r.credit,new:q.credit};
      });
      if(match.some(w=>w.first||w.prior!==w.after||w.old!==w.new))
        diffs.push({i:t.i,control:t.control,base:active(t),match,
          old:solved(old,a),new:solved(t,a)});
    }
    return {diffs,gains:sum(diffs,d=>d.new&&!d.old),losses:sum(diffs,d=>d.old&&!d.new),
      unaffectedChanges:sum(diffs,d=>d.match.some(t=>!t.interrupted&&(t.first||t.after!==t.prior)))};
  });
}
export function validate(batch,mode){
  const groups=verified(batch,mode),report=score(groups);
  if(mode==='retest'){
    const from=read(versions.recover.asset);
    report.change=changes(verified(from,'recover'),groups);
  }
  return report;
}
export function compile(one,two){
  const batch=collect(one),other=collect(two);
  assert.deepEqual(batch.plan,other.plan);
  return {...batch,again:other.entries.map(({fingerprint,elapsed,peakKiB})=>({fingerprint,elapsed,peakKiB}))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,one,two]=process.argv.slice(2);
  const {asset}=versions[mode];
  if(one){
    assert(two&&!existsSync(asset));
    const batch=compile(one,two);
    save(asset,{...batch,report:validate(batch,mode)});
  }
  const data=read(asset),r=validate(data,mode);
  assert.equal(digest(r),digest(data.report));
  console.log(mode,r.steps,r.failures.length,r.principal.bases);
  for(const [arm,t]of Object.entries(r.principal.arms))
    console.log(arm,t.robust.length,t.more.length,t.less.length,t.pairs,t.gains,t.losses,
      t.splits,t.failures,r.all[arm].exceptions);
  console.log('checked',digest(r));
}