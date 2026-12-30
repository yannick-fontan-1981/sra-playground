import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {evidence,save,read,digest,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {EarlierCondition} from '../../src/gsa/factors/earlier-condition.mjs';

const round=x=>Math.round(x*1e6)/1e6;
const ordinary=t=>Number.isInteger(t.action)&&t.action>0&&t.action<=6;
export function chronological(data,limits){
  const m=new EarlierCondition(limits),lengths=[],records=[];
  let level=1,elapsed=0,future=[];
  for(const [i,t]of data.entries()){
    const {values,near,at,witnesses}=m.before(scan(t.view));
    // Kept outside the predictor: a negative control using duration alone.
    const clock=lengths.filter(n=>n===elapsed+2).length/Math.max(1,lengths.length);
    const r={i,level,values:{...values,clock},witnesses,forecasts:near.length,checked:0,confirmed:0};
    records.push(r);
    const hits=new Set(at);
    for(const v of future)if(v.due===i){
      const earlier=records[v.origin];
      earlier.checked++;
      if(hits.has(v.k))earlier.confirmed++;
    }
    future=future.filter(v=>v.due>i);
    for(const v of near)future.push({k:v.k,due:i+v.steps,origin:i});
    m.after(ordinary(t),t.credit);
    elapsed++;
    if(t.credit||!ordinary(t))future=[];
    if(t.credit){lengths.push(elapsed);level++;elapsed=0}
  }
  return records;
}
export function measure(g,rows){
  const groups=Object.values(Object.groupBy(g.records,t=>t.level));
  return groups.map(list=>{
    const row=rows.steps[list.at(-2)?.i];
    const timed=!!row&&ordinary(row);
    const q=list.map(t=>({...t,due:timed&&t===list.at(-2)}));
    return {code:g.code,level:list[0].level,point:timed&&!!row.point,timed,
      warm:!!list[0].witnesses,positions:q};
  });
}
export function judge(a,key,threshold){
  const score=x=>x.values[key],top=Math.max(...a.map(score));
  const best=a.filter(x=>top-score(x)<1e-9);
  const first=a.find(x=>score(x)>=threshold);
  const goal=a.find(t=>t.due);
  const above=a.filter(t=>score(t)>=threshold);
  const earlier=first&&goal&&first.i<goal.i;
  return {credit:Number(best.includes(goal))/best.length,
    unique:Number(best.length===1&&best[0]===goal),hit:Number(top>0&&best.includes(goal)),
    alarms:above.length,active:Number(!!first),possible:Number(above.includes(goal)),
    correct:Number(!!first&&first===goal),early:Number(!!earlier),silent:Number(top===0)};
}
export function summary(rows,threshold){
  if(!rows.length)return {levels:0};
  const all=rows.flatMap(t=>t.positions);
  const count=k=>sum(all,t=>t[k]);
  const methods={};
  for(const k of Object.keys(all[0].values)){
    const results=rows.map(t=>judge(t.positions,k,threshold));
    methods[k]=Object.fromEntries(Object.keys(results[0]).map(n=>[n,round(sum(results,t=>t[n]))]));
  }
  return {levels:rows.length,games:new Set(rows.map(t=>t.code)).size,frames:all.length,
    forecasts:count('forecasts'),checked:count('checked'),confirmed:count('confirmed'),methods};
}
export function report(list,rows,threshold){
  const a=list.flatMap(g=>measure(g,rows.find(t=>t.code===g.code))).filter(t=>t.timed);
  const group=r=>summary(r,threshold);
  return {all:group(a),first:group(a.filter(t=>t.level===1)),warm:group(a.filter(t=>t.warm)),
    point:group(a.filter(t=>t.point)),other:group(a.filter(t=>!t.point))};
}
export function experiment(input,events,out,part,count){
  const {rows}=admitted(input),config=read(evidence+'U465a-protocol.json'),protocol=digest(config);
  const list=[];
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
    list.push(g);console.log(j,g.records.length,g.cpu);
  }
  if(part<0){
    const stats={protocol,proof:digest(list.map(({cpu,...g})=>g)),cpuUs:sum(list,t=>t.cpu),
      ...report(list,rows,config.limits.threshold)};
    save(evidence+'U465b-moments.json.gz',{summary:stats,list});
    save(evidence+'U465b-moments.json',stats);
    console.log(Object.keys(stats.all.methods).join(' '));
    for(const [k,t]of Object.entries(stats))if(t.methods)
      console.log(k,t.levels,t.checked,t.confirmed,...Object.values(t.methods).map(v=>v.credit.toFixed(1)+'/'+v.correct));
  }
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  experiment(input,events,out,Number(i),Number(n));
}
