// Compare condition signals under changes of measurement and scope.
// No alarm can see the level length. Scoring a rank across the whole
// trajectory is a separate retrospective diagnostic.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {admitted} from './observed-repertoire.mjs';
import {evidence,save,read,digest,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ViewConditions,CallWhenReady,perspectives,alarms} from '../../src/gsa/factors/world-readiness.mjs';

const normal=t=>Number.isInteger(t.action)&&t.action>0&&t.action<=6;
const round=n=>Math.round(n*1e6)/1e6;
export function chronological(events,limits){
  const memory=new ViewConditions(limits),list=[];
  const readers=new Map(memory.delays.map(h=>[h,new CallWhenReady(limits)]));
  for(const [i,t]of events.entries()){
    const values=memory.before(scan(t.view)),signals={};
    for(const [h,reader]of readers){
      const r=reader.before(values[h]);
      signals[h]=Object.fromEntries(perspectives.map(k=>[k,
        alarms.reduce((m,name,j)=>m|(+r[k][name]<<j),0)]));
    }
    list.push({i,values,signals});
    memory.after(normal(t),t.credit);
    for(const [h,reader]of readers)reader.after(normal(t),t.credit,h);
  }
  return list;
}
export const active=(t,h,k,key)=>!!(t.signals[h][k]&(1<<alarms.indexOf(key)));
export function levels(list,rows){
  return list.flatMap(g=>{
    const row=rows.find(t=>t.code===g.code);
    return Object.values(Object.groupBy(g.records,t=>row.steps[t.i].level))
      .map((steps,j)=>({code:g.code,level:j+1,steps}));
  });
}
export function ranks(data,h,k){
  const a=data.steps;
  const scores=a.map(t=>t.values[h][k]),peak=Math.max(...scores);
  const best=scores.filter(v=>peak-v<1e-9).length;
  const index=scores.length-h;
  assert(index>=0);
  return {credit:peak-scores[index]<1e-9?1/best:0,max:peak,pick:index};
}
export function compare(data,h,k,key,cap){
  const a=data.steps,target=a.length-h;
  const fired=a.flatMap((t,j)=>active(t,h,k,key)?[j]:[]);
  const pos=fired.indexOf(target);
  return {alarms:fired.length,active:Number(fired.length>0),trials:Math.min(cap,fired.length),
    hit:Number(pos>=0),first:Number(pos===0),early:Number(fired[0]<target),
    near:Number(pos>=0&&pos<cap),late:Number(fired[0]>target)};
}
export function report(data,h,cap){
  const methods={};
  for(const k of perspectives){
    const ranksBy=data.map(g=>ranks(g,h,k));
    const online={};
    for(const key of alarms){
      const a=data.map(g=>compare(g,h,k,key,cap));
      online[key]=Object.fromEntries(Object.keys(a[0]).map(x=>[x,sum(a,t=>t[x])]));
    }
    methods[k]={credit:round(sum(ranksBy,t=>t.credit)),unique:ranksBy.filter(t=>t.credit===1).length,
      silent:ranksBy.filter(t=>!t.max).length,online};
  }
  return {levels:data.length,actions:sum(data,t=>t.steps.length),methods};
}
export function main(input,events,out,part,count){
  const {rows}=admitted(input),config=read(evidence+'U466a-protocol.json'),protocol=digest(config);
  const prior=read(evidence+'U465b-moments.json.gz'),list=[];
  assert.equal(digest(prior.list.map(({cpu,...g})=>g)),prior.summary.proof);
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz');
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(row.hash,data.hash);assert.equal(digest(data.examples),data.digest);
      const start=process.cpuUsage(),records=chronological(data.examples,config.limits);
      const {user,system}=process.cpuUsage(start);
      save(path,{protocol,code,hash:row.hash,proof:digest(records),records,cpu:user+system});
    }
    const g=read(path);
    assert.equal(g.protocol,protocol);assert.equal(g.code,code);assert.equal(g.hash,row.hash);
    assert.equal(g.proof,digest(g.records));
    const previous=prior.list.find(q=>q.code===code).records;
    for(const t of g.records)assert.equal(t.values[2].local,previous[t.i].values.local);
    list.push(g);console.log(j,g.records.length,g.cpu);
  }
  if(part<0){
    const groups=levels(list,rows);
    const at=h=>report(groups,h,config.limits.actions);
    const summary={protocol,source:prior.summary.proof,proof:digest(list.map(({cpu,...g})=>g)),
      cpuUs:sum(list,t=>t.cpu),one:at(1),two:at(2)};
    assert.equal(summary.two.methods.local.credit,prior.summary.all.methods.local.credit);
    assert.equal(summary.two.methods.local.online.fixed.first,prior.summary.all.methods.local.correct);
    save(evidence+'U466b-readiness.json.gz',{summary,list});
    save(evidence+'U466b-readiness.json',summary);
    console.log('view rank unique',...alarms);
    for(const t of [summary.one,summary.two])for(const [k,r]of Object.entries(t.methods))
      console.log(k,r.credit.toFixed(1),r.unique,...Object.values(r.online).map(q=>q.first+'/'+q.near+'/'+q.active));
  }
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  main(input,events,out,Number(i),Number(n));
}
