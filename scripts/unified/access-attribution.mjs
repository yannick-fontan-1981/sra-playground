// Examiner for the two interventions. The public reader never imports
// traces, native identities or the ordering of the comparison.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest} from './harness.mjs';

const get=k=>read('docs/unified/evidence/'+k+'-access.json.gz');
function account(arm){
  const {key,won,steps,rows,cpuUs,transitions,local}=arm;
  const metric=name=>({
    totalMs:sum(rows,r=>r.profile.metrics[name].total),
    worstP95Ms:Math.max(...rows.map(r=>r.profile.metrics[name].p95)),
    peakMs:Math.max(...rows.map(r=>r.profile.metrics[name].peak))
  });
  const consultation={
    totalMs:sum(rows,r=>r.measured.ms),
    worstP95Ms:Math.max(...rows.map(r=>r.measured.p95)),
    peakMs:Math.max(...rows.map(r=>r.measured.peak))
  };
  const losses=[],gains=[];
  return {key,won,steps,cpuUs,transitions,local,maxBranches:Math.max(...rows.map(r=>r.maxBranches)),
    shifts:sum(rows,r=>r.shifts),trials:sum(rows,r=>r.counts.probes),
    disputes:sum(rows,r=>r.counts.disputes),passages:sum(rows,r=>r.readings.observed??0),
    expanded:sum(rows,r=>r.profile.spent.search),edges:sum(rows,r=>r.profile.spent.edges),
    sensors:metric('sensors'),search:metric('search'),consultation,
    learner:metric('total'),losses,gains};
}

function evaluate(data,refs){
  const [main,passive]=data.arms;
  const rows=data.arms.map(a=>{
    const stats=account(a);
    const changed=[];
    for(const [i,r]of a.rows.entries()){
      const ref=passive.rows[i],t=main.rows[i];
      assert.equal(r.opening,t.opening);
      assert.equal(r.code,t.code);
      assert.equal(r.decisions.length,r.replay);
      assert(r.maxBranches<=32);
      if(r.won<ref.won)stats.losses.push(r.code);
      if(r.won>ref.won)stats.gains.push(r.code);
      if(r.hash!==t.hash)changed.push({code:r.code,levels:r.won-t.won,gestures:r.replay-t.replay});
    }
    return {...stats,changed};
  });
  const acts=[];
  for(const [j,r]of main.rows.entries()){
    const rival=passive.rows[j];
    const same=r.hash===rival.hash;
    const first=r.decisions.findIndex((d,i)=>d.selected&&d.first&&
      (d.step!==rival.decisions[i]?.step||digest(d.point??null)!==digest(rival.decisions[i]?.point??null)));
    if(same){assert(first<0);continue}
    assert(first>=0);
    const i=first+1,s=r.evidence.find(t=>t.i===i),p=rival.evidence.find(t=>t.i===i);
    assert(s.reconsidered&&p.reconsidered&&s.selected&&!p.selected);
    assert.equal(s.prior,p.prior);
    assert.deepEqual(s.items,p.items);assert.deepEqual(s.rows,p.rows);
    for(const [k,y]of s.rows.entries()){
      const w=y.future?.timing?.witness;
      if(!w)continue;
      const item=s.items[k],m=s.follow[k],n=p.follow[k];
      const atEntry=m.steps[item.entry-s.ordinal];
      assert.deepEqual(atEntry.observed,item.via);
      assert.equal(atEntry.progress,'via');
      if(w.kind==='next')assert.equal(atEntry.op,w.command.d);
      const last=m.steps.at(-1);
      assert.equal(last.status,'crossed');
      assert.deepEqual(last.observed,item.beyond);
      assert(m.steps.every(d=>d.observed&&digest(d.seen)===digest(d.observed)));
      assert(n.steps.every(d=>d.observed&&digest(d.seen)===digest(d.observed)));
      acts.push({code:r.code,i,prior:s.prior,ordinary:s.first,chosen:s.second,obligation:item,
        active:m.steps,passive:n.steps,saved:rival.replay-r.replay,credits:r.won-rival.won});
    }
  }
  const labelled=Object.fromEntries(refs.map((k,i)=>[k,rows[i]]));
  return {labelled,acts};
}

export function attribution(){
  const reference=get('C2a');
  const stress=evaluate(get('C6a'),['advice','noChoice','noFacts','noTime','noReview','direct']);
  const standard=evaluate(get('C6b'),['advice','noChoice','noFacts','noTime','noReview','direct']);
  const initial={};
  for(const mode of ['reference','solo','observe','vacant']){
    const r=reference.rows.filter(t=>t.mode===mode);
    initial[mode]={won:sum(r,t=>t.won),steps:sum(r,t=>t.replay),cpuUs:sum(r,t=>t.cpuUs)};
    if(mode==='vacant')for(const arm of get('C6b').arms)
      assert.deepEqual(arm.rows.map(t=>t.hash),r.map(t=>t.hash));
  }
  return {version:1,initial,standard,stress};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const a=attribution();
  if(process.argv[2])save(process.argv[2],a);
  for(const {labelled,acts}of [a.standard,a.stress]){
    for(const [k,r]of Object.entries(labelled))console.log(k,r.won,r.steps,r.shifts,r.trials,r.changed.length);
    console.log(acts.length);
  }
}
