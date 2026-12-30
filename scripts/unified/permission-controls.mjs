// Randomisation controls for revision when an exact answer is missing.
import assert from 'node:assert/strict';
import {evidence,read,save,digest} from './harness.mjs';
import {split,form} from './separate-probe.mjs';
import {alternatives,permissions,allowed} from '../../src/gsa/factors/imagined-permissions.mjs';
import {popular} from '../../src/gsa/factors/continuation-conflicts.mjs';
import {readings,reviseAtTest,evaluateReadings} from '../../src/gsa/factors/unexpected-reading.mjs';

export function alternativeReadings(masks,expected,observed,intent,intents){
  const q=evaluateReadings(expected,observed,intent);
  assert(q.every(t=>!t.fits));
  const choose=keep=>{
    const a=q.filter(t=>keep[t.i]),s=a.length?a:q;
    const m=Math.min(...s.map(t=>t.distance));
    return popular(s.filter(t=>t.distance===m).map(t=>masks[t.i]));
  };
  const agree=generated=>expected.map(t=>allowed(t.facts,generated)===allowed(observed.facts,generated));
  const keep=q.map(t=>t.agrees);
  const shifted=keep.slice(1).map((_,i)=>choose(keep.map((_,j)=>keep[(j+i+1)%keep.length])));
  const other=[],matched=[];
  for(const otherIntent of intents){
    if(otherIntent===intent)continue;
    const y=choose(agree(otherIntent));other.push(y);
    if(otherIntent.mode===intent.mode)matched.push(y);
  }
  const correct=choose(keep);
  return {correct:[correct],prior:[popular(masks)],nearest:[choose(keep.map(()=>true))],
    reverse:[choose(keep.map(x=>!x))],shifted,other,matched};
}
const names=['correct','prior','nearest','reverse','shifted','other','matched'];
const zero=()=>({n:0,comparisons:0,means:0,absence:0,pairedMeans:0,pairedAbsence:0});
function blank(){return {known:0,carried:0,methods:Object.fromEntries(names.map(k=>[k,zero()]))}}
function observation(report,score,truth){
  const p=score.correct[0];
  for(const k of names){
    const v=report.methods[k],actions=score[k];
    if(!actions.length)continue;
    v.n++;v.comparisons+=actions.length;
    if(p&truth)v[p===1?'pairedAbsence':'pairedMeans']++;
    for(const x of actions)if(x&truth)v[x===1?'absence':'means']+=1/actions.length;
  }
}
function collect(t,anchor,rows,held,sets,report){
  for(const s of sets){
    const known=rows.filter((_,i)=>i!==held);
    const {tasks,expected}=form(t.formula,t.method,anchor.initial,known,s);
    const intents=tasks.map(x=>x.intent);
    const truth=permissions(t.formula,anchor.initial,s.moves.map(j=>rows[held][j]));
    const readingsAt=s.probes.map(j=>readings(t.formula,anchor.initial,rows[held][j]));
    for(const {intent,masks,choices,immediate}of tasks){
      if(immediate)continue;
      const j=choices.decision,real=allowed(truth,intent),seen=readingsAt[j];
      const r=reviseAtTest(masks,expected[j],seen,intent);
      if(!r.unknown){
        report.known++;report.carried+=+!!(r.backed&real);continue;
      }
      const a=alternativeReadings(masks,expected[j],seen,intent,intents);
      assert.equal(a.correct[0],r.combined);assert.equal(a.nearest[0],r.similar);
      observation(report,a,real);
    }
  }
}
const difference=t=>t.pairedMeans+t.pairedAbsence-t.means-t.absence;
function pool(rows,prior){
  const result=blank();
  for(const row of rows){
    for(const k of ['known','carried'])result[k]+=row[k];
    for(const k of names)for(const field in row.methods[k])
      result.methods[k][field]+=row.methods[k][field];
  }
  for(const k of names){
    const v=result.methods[k],a=rows.map(row=>difference(row.methods[k]));
    v.delta=difference(v);
    v.better=a.filter(n=>n>1e-7).length;v.worse=a.filter(n=>n< -1e-7).length;
    v.leaveStrongest=v.delta-Math.max(0,...a);
  }
  const a=result.methods.correct,b=result.methods.prior;
  assert.deepEqual([a.means,a.absence],prior.counts.combined.slice(0,2));
  assert.deepEqual([b.means,b.absence],prior.counts.prior.slice(0,2));
  assert.equal(a.n,prior.n);
  result.revised=result.carried+a.means+a.absence;
  return result;
}
export function main(){
  const d=read(evidence+'U456b-interactions.json.gz'),p=read(evidence+'U524a-protocol.json');
  const prior=read(evidence+'U523b-separated.json.gz');
  assert.equal(digest(d.records),d.summary.proof);
  assert.equal(digest(prior.records),prior.summary.proof);
  const records=d.records.map(t=>{
    const all=blank(),half=blank();
    for(const a of t.anchors){
      const {rows}=alternatives(t.formula,a,{complete:true});
      if(rows.length<3||rows[0].length<2)continue;
      const single=split(rows[0].length,false),both=split(rows[0].length,true);
      for(let i=0;i<rows.length;i++){
        collect(t,a,rows,i,single,all);collect(t,a,rows,i,both,half);
      }
    }
    return {id:t.id,all,half};
  });
  const summary={protocol:digest(p),parent:prior.summary.proof,proof:digest(records)};
  for(const [key,name]of [['all','ordinary'],['half','decision']]){
    const a=prior.summary[key],x=pool(records.map(r=>r[key]),a.novel[name]);
    assert.equal(x.revised,a.answers[name].counts.backed.slice(0,2).reduce((a,b)=>a+b)+x.methods.prior.delta);
    summary[key]=x;console.log(key,x.known,x.carried,x.revised);
    for(const [k,v]of Object.entries(x.methods))console.log(k,v.n,v.means,v.absence,v.delta,v.better,v.worse);
  }
  if(process.argv.includes('--save')){
    save(evidence+'U524b-interests.json.gz',{records,summary});save(evidence+'U524b-interests.json',summary);
  }
}
if(import.meta.main)main();
