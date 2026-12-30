// Diagnostic control. Compare already frozen decisions after separating
// pairs on which one of the gestures has no visible public effect.
import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
export function screen(t,first,other){
  const seen=t.correct?first:other;
  return {...t,seen,switches:{...t.switches,silent:!seen}};
}
export function tally(data){
  const count=f=>sum(data.filter(f),t=>t.mass);
  const n=count(()=>true),ordered=count(t=>t.required),prior=count(t=>t.required&&t.correct);
  const scored={};
  for(const k of ['start','silent','binary','exact','supervised','full']){
    const chosen=t=>t.switches[k];
    const gains=count(t=>chosen(t)&&t.required&&!t.correct),harms=count(t=>chosen(t)&&t.required&&t.correct);
    scored[k]={swaps:count(chosen),gains,harms,net:gains-harms,points:prior+gains-harms};
  }
  return {n,ordered,prior,scored};
}
function summarize(records){
  const samples=records.flatMap(t=>t.items);
  const groups={all:()=>true,silent:t=>!t.seen,visible:t=>t.seen,
    active:t=>t.both,change:t=>t.both&&t.changes>0,strict:t=>t.four,
    anySilent:t=>!t.both};
  const results={};
  for(const [key,filter]of Object.entries(groups)){
    const stats=tally(samples.filter(filter));
    const byWorld=records.map(t=>tally(t.items.filter(filter)).scored);
    for(const [k,v]of Object.entries(stats.scored)){
      const points=byWorld.map(w=>w[k].net);
      v.better=points.filter(x=>x>0).length;v.worse=points.filter(x=>x<0).length;
      v.withoutBest=sum(points)-Math.max(...points);
    }
    results[key]=stats;
  }
  return results;
}
export function main(input){
  const p=read(evidence+'U513a-protocol.json'),s=read(evidence+'U512b-counts.json.gz');
  const trials=read(evidence+'U493c-adjacent.json.gz'),control=read(evidence+'U451b-prerequisites.json.gz');
  const {rows}=admitted(input);
  const orders=read(evidence+'U500b-review.json.gz');
  assert.equal(s.summary.parent,digest(orders.records));
  assert.equal(s.summary.proof,digest(s.records));
  assert.equal(trials.summary.proof,digest(trials.all));
  assert.equal(digest(control.all),trials.summary.parent);
  const all=[],branches=[],readings=[];
  const records=s.records.map(w=>{
    const row=rows.find(t=>t.code===w.code);
    const source=control.all.find(t=>t.code===w.code),other=trials.all.find(t=>t.code===w.code);
    assert.equal(row.hash,source.source);assert.equal(source.source,other.source);
    for(const [i,t]of row.steps.entries()){
      if(!Number.isInteger(t.action))continue;
      all.push({silent:!t.changed,animated:t.images>1,
        terminal:!row.steps[i+1]||row.steps[i+1].level!==t.level});
    }
    const omitted=new Map();
    for(const x of source.chunks.flatMap(t=>t.branches)){
      assert.equal(x.visible,row.steps[x.i].changed);branches.push(x);omitted.set(x.i,x);
    }
    const ref=orders.records.find(t=>t.code===w.code);
    const items=w.results.map(t=>{
      const q=ref.answers.find(x=>x.i===t.i);
      assert.equal(q.sign===t.first,t.correct);
      const u=other.cases.find(r=>r.i===t.i),v=u.trials[0],j=u.original.sequence[1];
      const step=row.steps[t.i],b=omitted.get(t.i);
      assert(!b.omitted&&v.inserted&&!v.creditedBefore&&!v.blocked);
      assert.equal(v.history[0].at,j);
      assert.equal(b.history[0].changed,v.history[0].visible);
      assert.equal(b.history[0].after,v.history[0].after);
      const a=!!step.changed,c=v.history[0].visible;
      const end=!row.steps[j+1]||row.steps[j+1].level!==step.level;
      const four=a&&c&&t.i+1===j&&!end&&row.steps[j].changed&&
        v.history.length>=2&&!v.history[1].credit&&v.history[1].visible;
      readings.push({a,c,four,mass:t.mass});
      return {...screen(t,a,c),both:a&&c,four};
    });
    return {code:w.code,items};
  });
  const selection={reference:all.length,silent:all.filter(t=>t.silent).length,
    terminalSilent:all.filter(t=>t.silent&&t.terminal).length,
    silentWithStoredAnimation:all.filter(t=>t.silent&&t.animated).length,
    omissions:branches.length,silentOmissions:branches.filter(t=>!t.visible).length,
    retained:branches.filter(t=>!t.omitted).length,retainedSilent:branches.filter(t=>!t.omitted&&!t.visible).length,
    firstSilent:sum(readings.filter(t=>!t.a),t=>t.mass),secondSilent:sum(readings.filter(t=>!t.c),t=>t.mass)};
  const groups=summarize(records);
  assert.equal(groups.all.scored.full.net,s.summary.all.table.full.net);
  const summary={protocol:digest(p),parents:[s.summary.proof,trials.summary.proof],proof:digest(records),selection,groups};
  if(process.argv.includes('--save')){
    save(evidence+'U513b-activity.json.gz',{summary,records});save(evidence+'U513b-activity.json',summary);
  }
  console.log(JSON.stringify([selection,...Object.entries(groups).map(([k,v])=>
    [k,v.n,v.ordered,v.prior,...Object.values(v.scored).map(q=>q.net)])]));
}
if(import.meta.main)main(process.argv[2]);
