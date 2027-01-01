// Offline paired examiner. The games have been played twice in disjoint
// processes. Here we reconstruct the scores again without a chooser.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,sum,save} from './harness.mjs';
import {sha} from './continuing-draw.mjs';
import {apparatus,laws} from './access-arcade.mjs';
import {draw,families,tasks} from './access-arcade-draw.mjs';
import {arms,armNames} from './access-arcade-study.mjs';
import {exact} from './access-arcade-examiner.mjs';

const source='5e48b13869823ebae462c315f5e1469da8fe282d';
export const asset='docs/unified/evidence/U754b-trials.json.gz';
export const archive='docs/unified/evidence/U754b-verdict.json.gz';
const seal='068ff41a1f983db0af83f59592f863191ee3f4954170a0f2015d8d0c2e40dcc5';
const clean=x=>JSON.parse(JSON.stringify(x));
const stock={search:60000,walks:8,edges:300000,investigations:4,probes:12,tests:12288};
const memory='ac79d7fb9fa6aa0fa4d444921db709aa31567f72abdcc9053ad2d1e64496cba1';
const linkage='c89e35180ed238ad7c29b6dccf375d2394b6c2b4cfe06cc3384e948563ea1b55';
const roster='6bd5deffe9c0f5716a80c4fa8d6c8169cc123ad60271eb9d205720476bcc67e0';
const count=(t,f)=>t.filter(f).length;
const time=a=>{
  const z=a.toSorted((a,b)=>a-b),at=p=>z[Math.ceil(p*z.length)-1]??null;
  return {count:z.length,sum:sum(z),median:at(.5),p95:at(.95),max:at(1)};
};
const empty=()=>Object.fromEntries(Object.keys(stock).map(k=>[k,0]));
const plus=(target,val)=>{
  for(const k of Object.keys(stock))target[k]+=val[k];
  return target;
};

export function verified(entry,task,duplicate,physics={exact,apparatus}){
  const {first,events,steps,result,stopped,initial,hash,times}=entry;
  const {spec,index,family,law,view}=task;
  assert.deepEqual([entry.index,entry.family,entry.law,entry.view],[index,family,law,view]);
  assert.equal(initial,memory);
  assert.equal(sha({first,events,steps,result,stopped,initial}),hash);
  assert.equal(hash,duplicate.hash);
  assert.equal(steps.length+Number(stopped==='abstain'),events.length);
  assert.equal(events.length,times.length);
  assert.equal(events.length,duplicate.times.length);
  const independent=physics.exact(spec);
  assert.deepEqual(result,independent.check(steps));
  const w=physics.apparatus(spec),amounts=empty();
  assert.equal(first,sha(w.observation()));
  for(const [j,e]of events.entries()){
    assert.equal(e.view,sha(w.observation()));
    assert(Number.isSafeInteger(e.branches)&&e.branches<=32&&e.branches>=0);
    for(const k of Object.keys(stock))assert(Number.isSafeInteger(e.spent[k])&&e.spent[k]>=0);
    plus(amounts,e.spent);
    if(!e.command){assert(e.lack&&j===events.length-1);continue}
    assert.deepEqual(steps[j],e.command);
    const outcome=w.move(e.command);
    if(outcome.credit)assert.equal(j,events.length-1);
    if(e.seen){
      assert(!outcome.credit&&e.shift&&e.shift.intervention===e.seen.intervention);
      const s=e.seen.seen;
      const status=s.some((v,i)=>v!==null&&v!==e.shift.expected[i])?'contradicted':
        s.some(v=>v===null)?'unmeasured':'confirmed';
      assert.equal(e.seen.status,status);
    }
  }
  assert.deepEqual(w.report(),result);
  assert.equal(stopped,result.credit?'credit':result.left?'abstain':'budget');
  for(const k of Object.keys(stock))assert(amounts[k]<=stock[k],k);
  return {amounts,...independent.labels};
}

function firstDifference(a,b){
  const n=Math.max(a.steps.length,b.steps.length);
  for(let j=0;j<n;j++)if(sha(a.steps[j]??null)!==sha(b.steps[j]??null)){
    assert.equal(a.events[j]?.view,b.events[j]?.view);
    return {at:j+1,left:a.steps[j]??null,right:b.steps[j]??null,
      prior:a.events[j]?.view,access:a.events[j]?.newAccess,viable:a.events[j]?.viable,
      hypotheses:a.events[j]?.considered,deferred:a.events[j]?.withheld};
  }
  assert.deepEqual(a.result,b.result);
  return null;
}
const quality=x=>Number(x[0].result.credit)+Number(x[1].result.credit);
function score(rows){
  assert(rows.length%2===0);
  const groups=rows.filter(t=>t.view===0).map((t,i)=>{
    const b=rows[2*i+1];
    assert(t.index===b.index&&t.law===b.law&&b.view===1);
    return quality([t,b]);
  });
  return {cases:groups.length,both:count(groups,v=>v===2),one:count(groups,v=>v===1),
    either:count(groups,v=>v>=1),views:rows.length,success:count(rows,t=>t.result.credit)};
}
export function totals(r,measures){
  const {rows,replay}=r;
  const costs=measures.reduce((a,b)=>plus(a,b.amounts),empty());
  const events=rows.flatMap(t=>t.events);
  const paired=(rows)=>({time:time(rows.flatMap(t=>t.times)),startup:time(rows.map(t=>t.load)),
    cpuMs:sum(Object.values(rows.at(-1).end.cpu))/1000,maxKiB:Math.max(...rows.map(t=>t.end.peak))});
  const groups=g=>Object.fromEntries([...Map.groupBy(rows,g)].map(([k,v])=>[k,score(v)]));
  const alternatives=rows.filter(t=>t.events.some(e=>e.viable==='one'));
  return {all:score(rows),perLaw:groups(t=>t.law),perFamily:groups(t=>t.family),perBase:groups(t=>t.index),
    steps:sum(rows,t=>t.steps.length),stops:count(rows,t=>t.stopped==='abstain'),
    noMove:count(rows,t=>!t.steps.length),spent:count(rows,t=>t.stopped==='budget'),
    misses:sum(rows,t=>t.result.misses),events:events.length,
    meaningful:count(events,t=>t.multi),availability:count(events,t=>t.barrier),
    chosenCause:alternatives.length,wonAfterCause:count(alternatives,t=>t.result.credit),
    altered:count(events,t=>t.shift?.intervention),verified:count(events,t=>t.seen?.intervention&&t.seen.status==='confirmed'),
    disproved:count(events,t=>t.seen?.status==='contradicted'),
    lostInterventions:count(events,t=>t.seen?.intervention&&t.seen.status==='contradicted'),
    limitations:count(events,t=>t.lack==='capacity'),testedParts:sum(events,t=>t.parts??0),
    recovered:count(events,t=>t.recovered),maxBranches:Math.max(...events.map(t=>t.branches)),cuts:sum(events,t=>t.cuts),
    costs,live:paired(rows),replay:paired(replay.rows),initialMs:[r.start.startup,replay.start.startup]};
}

export function diff(left,right){
  assert.equal(left.length,right.length);
  const views=[],pairs=[],changed=[];
  for(const [i,a]of left.entries()){
    const b=right[i];
    assert.equal(a.first,b.first);
    const first=firstDifference(a,b);
    if(first)changed.push({i,...first});
    if(a.result.credit!==b.result.credit){
      assert(first);
      views.push({i,gain:a.result.credit});
    }
    if(i%2===1){
      const gain=quality(left.slice(i-1,i+1))===2;
      if(gain!==(quality(right.slice(i-1,i+1))===2))
        pairs.push({index:a.index,law:a.law,gain});
    }
  }
  const balance=v=>({gains:count(v,t=>t.gain),losses:count(v,t=>!t.gain)});
  const base=[];
  for(let i=0;i<left.length;i+=8){
    const a=left.slice(i,i+8),b=right.slice(i,i+8);
    base.push(score(a).both-score(b).both);
  }
  return {views:balance(views),pairs:balance(pairs),bases:{gains:count(base,t=>t>0),
    losses:count(base,t=>t<0),byIndex:base},commands:changed.length,changed,toggles:views,flips:pairs};
}

export const factor=(summary,names,results)=>{
  const [w,x,y,z]=names.map(n=>summary[n].all);
  const key=k=>z[k]-x[k]-y[k]+w[k];
  const pairs=Array.from({length:w.cases},(_,i)=>i);
  const exclusive=pairs.filter(i=>names.every((n,j)=>(results[n].slice(i*2,i*2+2)==='11')===(j===3)));
  return {names,views:key('success'),pairs:key('both'),exclusive,bases:new Set(exclusive.map(i=>i>>2)).size};
};
export const agreement=rows=>{
  for(let i=0;i<rows.length;i+=8)for(const v of [0,1]){
    const same=laws.map((_,l)=>rows[i+2*l+v]);
    assert.equal(new Set(same.map(t=>t.first)).size,1);
    assert.equal(new Set(same.map(t=>t.events[0].prior)).size,1);
    assert.equal(new Set(same.map(t=>sha(t.steps[0]??null))).size,1);
  }
};
export function evaluate(raw){
  assert.equal(sha(raw),seal);
  assert.equal(raw.source,source);
  assert.equal(sha(raw.arms),roster);assert.equal(sha(arms),roster);
  assert.deepEqual(draw(source),raw.bases);
  const series=tasks(raw.bases),summary={},versus={},results={};
  assert.equal(series.length,320);
  assert.deepEqual(Object.keys(raw.runs).sort(),armNames.toSorted());
  const labels=series.map(t=>exact(t.spec).labels);
  for(const [j,label] of labels.entries())if(j%2===1)
    assert.deepEqual(label,labels[j-1]);
  const cases=series.filter(t=>!t.view).map(({index,family,law},j)=>({index,family,law,...labels[2*j]}));
  const capacity=range=>({n:range.length,within:count(range,t=>t.within),
    late:count(range,t=>t.reachable&&!t.within),blocked:count(range,t=>!t.reachable)});
  const by=keys=>Object.fromEntries(keys.map(k=>[k,capacity(cases.filter(t=>t.law===k||t.family===k))]));
  for(const name of armNames){
    const r=raw.runs[name];
    assert.equal(r.rows.length,series.length);
    assert.equal(r.replay.rows.length,series.length);
    for(const start of [r.start,r.replay.start])assert.equal(sha(start.receipt),linkage);
    const measures=r.rows.map((row,j)=>verified(row,series[j],r.replay.rows[j]));
    agreement(r.rows);
    summary[name]=totals(r,measures);
    summary[name].within=score(r.rows.filter((_,j)=>labels[j].within));
    results[name]=r.rows.map(t=>Number(t.result.credit)).join('');
    versus[name]=diff(raw.runs.model.rows,r.rows);
  }
  const same=raw.runs.model.rows.every((row,i)=>row.hash===raw.runs.direct.rows[i].hash);
  assert(same);
  const contrasts={priorVersusFirst:diff(raw.runs.prior.rows,raw.runs.first.rows),
    priorVersusProactive:diff(raw.runs.prior.rows,raw.runs.proactive.rows)};
  return clean({source,seal,linkage,roster,memory,node:raw.node,elapsed:raw.elapsed,
    cases,bounds:{all:capacity(cases),...by(laws),...by(families)},summary,versus,contrasts,results,
    directProofEquality:same,factors:[factor(summary,['reactive','model','proactive','prior'],results),
      factor(summary,['plain','full','unscreened','model'],results)],
    plays:series.length*2*armNames.length,actions:2*sum(Object.values(summary),t=>t.steps)});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=evaluate(read(asset)),out=process.argv[2];
  if(out){assert.equal(out,archive);save(out,result)}
  assert.equal(sha(read(archive)),sha(result));
  console.log(result.bounds.all,result.plays,result.actions,result.factors);
  for(const [n,t] of Object.entries(result.summary))
    console.log(n,t.all.both,t.all.success,t.steps,t.maxBranches,t.cuts,result.versus[n].pairs);
  console.log('verified',sha(result));
}
