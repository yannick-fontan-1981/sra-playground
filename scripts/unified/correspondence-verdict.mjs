// Offline only. Count correlated views together and report all switches
// in outcome. More work on a longer successful trace is not a speed gain.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {arms,names,design,collect,fingerprint} from './correspondence-campaign.mjs';
import {controls,conditions,families} from './correspondence-draw.mjs';
import {views} from './correspondence-world.mjs';
import {clocks} from './correspondence-silence.mjs';
import {budget} from './correspondence-episode.mjs';
import {verifyRun} from './correspondence-judge.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

export const source='03cef6376141524b07679a26af41851bcf7fb12a';
export const asset='docs/unified/evidence/U819b-transfer.json.gz';
const active=controls.filter(t=>t!=='frozen');
const sum=(a,fn)=>a.reduce((n,t)=>n+Number(fn(t)),0);
const sumOf=(a,k)=>sum(a,t=>t[k]);
const all=(a,fn)=>Object.fromEntries(a.map(t=>[t,fn(t)]));
const first=t=>t.actions[0]??null;
export function divergence(a,b){
  let n=0;
  while(n<a.actions.length&&a.actions[n]===b.actions[n])n++;
  if(a.actions.length===b.actions.length&&a.actions.length===n)return null;
  return {at:n+1,reference:b.actions[n]??null,local:a.actions[n]??null};
}
export function aggregate(runs){
  assert(runs.length);
  const times=runs.flatMap(t=>t.actor??t.elapsed).sort((a,b)=>a-b);
  const quantile=q=>times[Math.ceil(times.length*q)-1];
  const total={count:runs.length,won:sumOf(runs,'credit'),abstain:sum(runs,t=>!t.actions.length),
    steps:sum(runs,t=>t.actions.length),silent:sum(runs,t=>t.quiet.length),
    proposals:times.length,middle:quantile(.5),p95:quantile(.95),peak:times.at(-1),
    cpuMs:sumOf(runs,'cpu')/1000,setup:sumOf(runs,'setup')};
  if(!runs[0].spent)return total;
  const reads=runs.map(clocks);
  return {...total,maxBranches:Math.max(...runs.map(t=>t.branches)),
    ...all(Object.keys(runs[0].spent),k=>sum(runs,t=>t.spent[k])),
    ...all(Object.keys(reads[0]),k=>sumOf(reads,k))};
}
function cell(row,arm){
  const runs=row.cases.map(x=>x.results[arm]);
  const win=sumOf(runs,'credit');
  return {win:win===2,split:win===1,abstain:runs.every(r=>!r.actions.length),
    steps:sum(runs,r=>r.actions.length)};
}
function check(plan,entries){
  assert.equal(plan.source,source);
  assert.equal(plan.menu,digest({arms,budget,views}));
  assert.deepEqual(plan.worlds,design(plan.seed));
  assert.equal(entries.length,plan.worlds.length);
  const trials=[],cap=initialEffort();
  for(const [i,item]of entries.entries()){
    const {index,family,overlap,spec}=plan.worlds[i];
    assert.equal(item.index,i);assert.equal(item.origin,digest(plan));
    assert.equal(fingerprint(item.outcomes),item.fingerprint);
    assert.deepEqual(item.outcomes.map(t=>t.control),conditions(family));
    for(const {control,cases,best}of item.outcomes){
      assert.deepEqual(cases.map(v=>v.view),views);
      for(const [j,{results,view}]of cases.entries()){
        assert.deepEqual(Object.keys(results).sort(),names.toSorted());
        const earlier=item.outcomes[0].cases[j].results;
        for(const a of names){
          const r=results[a];
          assert.equal(r.initial,earlier[a].initial);
          assert.equal(r.initial,results.local.initial);
          assert.equal(first(r),first(earlier[a]));
          assert(r.actions.length<=budget);
          if(r.credit)assert(best.cut||r.actions.length>=best.steps);
          if(arms[a]){
            assert(r.branches<=32);
            for(const [k,n]of Object.entries(cap))assert(r.spent[k]>=0&&r.spent[k]<=n);
            assert.deepEqual(r.detail.filter(t=>t.d).map(t=>t.d),r.actions);
          }
          verifyRun({...spec,control},view,r);
        }
      }
      const compatible=Number.isInteger(best.steps)&&best.steps<=budget;
      const table=all(names,a=>cell({cases},a));
      trials.push({id:family+'-'+index,control,family,index,overlap,best,compatible,table,cases});
    }
  }
  return trials;
}
export function contrasts(items,arm){
  const match=items.filter(t=>t.table.local.win&&t.table[arm].win);
  const switches=[];
  for(const t of items){
    const base=t.table[arm],m=t.table.local;
    const diff=t.cases.map(({results:r})=>divergence(r.local,r[arm]));
    if(m.win!==base.win||diff.some(Boolean)){
      assert(diff.some(Boolean));
      switches.push({id:t.id,control:t.control,base:base.win,model:m.win,diff});
    }
  }
  return {count:items.length,switches,
    gains:sum(switches,t=>t.model&&!t.base),losses:sum(switches,t=>!t.model&&t.base),
    both:match.length,localSteps:sum(match,t=>t.table.local.steps),
    otherSteps:sum(match,t=>t.table[arm].steps)};
}
function group(items,robust){
  return all(names,a=>({
    general:sum(robust,t=>t.every(q=>q.table[a].win)),
    feasible:sum(robust,t=>t.every(q=>q.compatible&&q.table[a].win)),
    pairs:sum(items,t=>t.table[a].win),split:sum(items,t=>t.table[a].split),
    refused:sum(items,t=>t.table[a].abstain),steps:sum(items,t=>t.table[a].steps)
  }));
}
export function tabulate(trials){
  const positive=trials.filter(t=>active.includes(t.control)&&t.family!=='rival');
  const idle=trials.filter(t=>t.control==='frozen');
  const rival=trials.filter(t=>t.family==='rival');
  const brands=new Set(positive.map(t=>t.id));
  const bases=[...brands].map(id=>positive.filter(t=>t.id===id));
  for(const rows of bases)assert.deepEqual(rows.map(t=>t.control),active);
  const unique=positive.filter(t=>!t.overlap);
  const known=bases.filter(t=>t.every(q=>q.compatible));
  const robust=all(names,a=>bases.map(t=>t.every(q=>q.table[a].win)));
  const matches=all(names,a=>({
    gain:sum(robust.local.map((hit,i)=>hit&&!robust[a][i]),Number),
    loss:sum(robust.local.map((hit,i)=>!hit&&robust[a][i]),Number)
  }));
  const allRuns=a=>trials.flatMap(t=>t.cases.map(c=>c.results[a]));
  const costs=all(names,a=>aggregate(allRuns(a)));
  const heads=trials.map(({cases,...rest})=>rest);
  return {total:trials.length,bases:bases.length,distinct:bases.filter(t=>!t[0].overlap).length,
    probable:known.length,within:positive.filter(t=>t.compatible).length,cut:trials.filter(t=>t.best.cut).length,
    positive:group(positive,bases),unique:group(unique,bases.filter(t=>!t[0].overlap)),
    idle:group(idle,[]),rivals:group(rival,[]),matches,costs,heads,
    contrasts:all(names,a=>contrasts(positive,a)),
    byControl:all(active,c=>group(positive.filter(t=>t.control===c),[])),
    byFamily:all(families,k=>group(positive.filter(t=>t.family===k),bases.filter(t=>t[0].family===k)))};
}
export function report({plan,entries,repeat}){
  assert.deepEqual(entries.map(t=>t.fingerprint),repeat);
  return tabulate(check(plan,entries));
}
export function archive(a,b){
  const data=collect(a),second=collect(b);
  assert.deepEqual(data.plan,second.plan);
  const repeat=second.entries.map(t=>t.fingerprint);
  const pack={...data,repeat,second:second.entries.map(t=>({elapsed:t.elapsed,peakKiB:t.peakKiB}))};
  return {...pack,report:report(pack)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,first,again]=process.argv.slice(2);
  if(first){
    assert(again&&!existsSync(out));
    save(out,archive(first,again));
  }
  const data=read(out),r=report(data);
  assert.equal(digest(r),digest(data.report));
  console.log(r.bases,r.distinct,r.probable,r.within,r.cut);
  for(const a of names){
    const c=r.contrasts[a];
    console.log(a,r.positive[a].general,r.positive[a].pairs,c.gains,c.losses,c.localSteps,c.otherSteps,
      r.idle[a].steps,r.rivals[a].refused,r.costs[a].steps,r.costs[a].maxBranches??'external');
  }
  console.log('verified',digest(r));
}
