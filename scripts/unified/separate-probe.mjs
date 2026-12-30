// What can be decided about an operation different from the one tested?
import assert from 'node:assert/strict';
import {evidence,read,save,digest} from './harness.mjs';
import {alternatives,inquiries,permissions,allowed,imagine} from '../../src/gsa/factors/imagined-permissions.mjs';
import {partitions,assess} from '../../src/gsa/factors/continuation-conflicts.mjs';
import {readings,reviseAtTest} from '../../src/gsa/factors/unexpected-reading.mjs';

export function repeatAudit(records){
  const result={};
  for(const name of ['ordinary','pair','decision']){
    let reuse=0,correct=0,different=0,correctDifferent=0,positive=0,offered=0;
    for(const w of records)for(const a of w.cases)for(const t of a.items)if(t.probes){
      const {j,action}=t.probes[name],same=1<<(j+1);
      if(t.truth&same)offered++;
      if(action>1){
        positive++;
        if(action===same){reuse++;if(action&t.truth)correct++}
        else{different++;if(action&t.truth)correctDifferent++}
      }
    }
    result[name]={positive,offered,reuse,correct,different,correctDifferent};
  }
  return result;
}
const strategies=['ordinary','pair','decision'],methods=['prior','shared','backed','vote','permission','similar','combined'];
export function split(count,alternate){
  if(count<2)return [];
  const positions=Array.from({length:count},(_,i)=>i);
  const groups=alternate?[positions.filter(i=>i%2===0),positions.filter(i=>i%2!==0)]:positions.map(i=>[i]);
  return groups.map(probes=>({probes,moves:positions.filter(i=>!probes.includes(i))}));
}
export function form(formula,method,initial,known,{probes,moves},arity=2){
  assert(probes.length&&moves.length&&probes.every(x=>!moves.includes(x)));
  assert.deepEqual([...probes,...moves].sort((a,b)=>a-b),known[0].map((_,j)=>j));
  const matrix=known.map(row=>probes.map(j=>row[j])),tests=partitions(matrix);
  const {votes}=inquiries(method,matrix);
  const options=known.map(row=>permissions(formula,initial,moves.map(j=>row[j])));
  const needs=imagine(options,arity);
  const expected=probes.map(j=>known.map(row=>readings(formula,initial,row[j])));
  const tasks=needs.map(({intent,masks})=>{
    const q=assess(masks,tests,votes,{certificate:false});
    if(q.immediate)return {intent,immediate:q.immediate};
    const choices=Object.fromEntries(strategies.map(name=>[name,q.selected[name].j]));
    return {intent,masks,choices};
  });
  return {expected,tasks};
}
function empty(){return {n:0,yes:0,unknown:0,disagrees:0,counts:Object.fromEntries(methods.map(k=>[k,[0,0,0,0,0]]))}}
function add(a,r,truth){
  a.n++;a.unknown+=+r.unknown;a.disagrees+=+r.changedPermission;a.yes+=+(truth!==1);
  for(const k of methods){
    const x=r[k];
    a.counts[k][!x?4:x&truth?(x===1?1:0):x===1?3:2]++;
  }
}
export function visit(t,anchor,rows,held,sets,report){
  for(const {probes,moves}of sets){
    const known=rows.filter((_,i)=>i!==held);
    const plan=form(t.formula,t.method,anchor.initial,known,{probes,moves});
    // Measurement and score are separated. Avoid passing the continuation
    // cells to the observer even when their values are available offline.
    const truth=permissions(t.formula,anchor.initial,moves.map(j=>rows[held][j]));
    const observed=probes.map(j=>readings(t.formula,anchor.initial,rows[held][j]));
    for(const {intent,masks,choices,immediate}of plan.tasks){
      report.n++;
      const real=allowed(truth,intent);
      if(immediate){
        report.immediate++;
        if((immediate&-immediate)&real)report.same++;
        continue;
      }
      if(choices.pair!==choices.ordinary)report.switched++;
      const cache=new Map();
      for(const key in report.answers){
        const j=choices[key];
        if(!cache.has(j))cache.set(j,reviseAtTest(masks,plan.expected[j],observed[j],intent));
        const answer=cache.get(j);
        add(report.answers[key],answer,real);
        if(answer.unknown)add(report.novel[key],answer,real);
      }
    }
  }
}
const create=names=>Object.fromEntries(names.map(k=>[k,empty()]));
const blank=names=>({n:0,immediate:0,same:0,switched:0,answers:create(names),novel:create(names)});
function pool(rows){
  const keys=Object.keys(rows[0].answers),out=blank(keys);
  for(const d of rows){
    for(const k of ['n','immediate','same','switched'])out[k]+=d[k];
    for(const field of ['answers','novel'])for(const k of keys){
      const s=out[field][k],x=d[field][k];
      for(const key of ['n','yes','unknown','disagrees'])s[key]+=x[key];
      for(const name of methods)x.counts[name].forEach((v,j)=>s.counts[name][j]+=v);
    }
  }
  return out;
}
const right=([a,b])=>a+b;
function deltas(rows){
  const cmp=(field,k,a,j,b)=>{
    const changes=rows.map(t=>right(t[field][k].counts[a])-right(t[field][j].counts[b]));
    return {better:changes.filter(x=>x>0).length,worse:changes.filter(x=>x<0).length,
      net:changes.reduce((s,x)=>s+x,0)};
  };
  const results={};
  for(const k in rows[0].answers){
    results[k]={};
    for(const method of methods)results[k][method]={
      reading:cmp('answers',k,method,k,'backed'),
      novel:cmp('novel',k,method,k,'backed'),
      probe:cmp('answers',k,method,'ordinary',method)};
  }
  return results;
}
export function main(){
  const p=read(evidence+'U523a-protocol.json'),d=read(evidence+'U456b-interactions.json.gz');
  const r=read(evidence+'U522b-holdout.json.gz');
  assert.equal(digest(d.records),d.summary.proof);assert.equal(digest(r.records),r.summary.proof);
  const audit=repeatAudit(r.records);
  for(const name of strategies){
    const t=r.summary.all.all.scores[name];
    assert.equal(t.positive,audit[name].correct+audit[name].correctDifferent);
  }
  const records=d.records.map(t=>{
    const all=blank(['ordinary']),half=blank(strategies);
    for(const anchor of t.anchors){
      const {rows}=alternatives(t.formula,anchor,{complete:true});
      if(rows.length<3||rows[0].length<2)continue;
      const single=split(rows[0].length,false),both=split(rows[0].length,true);
      for(let i=0;i<rows.length;i++){
        visit(t,anchor,rows,i,single,all);visit(t,anchor,rows,i,both,half);
      }
    }
    return {id:t.id,all,half};
  });
  const summary={protocol:digest(p),parents:[d.summary.proof,r.summary.proof],proof:digest(records),audit,
    counts:['correct means','correct absence','wrong means','wrong absence','abstain']};
  for(const key of ['all','half']){
    const q=records.map(r=>r[key]);
    summary[key]={...pool(q),deltas:deltas(q)};
    for(const [name,x]of Object.entries(summary[key].answers)){
      console.log(key,name,x.n,x.yes,x.unknown,...methods.map(m=>right(x.counts[m])));
    }
  }
  if(process.argv.includes('--save')){
    save(evidence+'U523b-separated.json.gz',{records,summary});save(evidence+'U523b-separated.json',summary);
  }
  console.log(JSON.stringify(audit));
}
if(import.meta.main)main();
