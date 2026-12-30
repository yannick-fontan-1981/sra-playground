// A chronological audit. Exact agreements can be judged from the trace.
// A differing proposal has no outcome here. In particular, a prediction
// preceding an intermediate action is not a counterfactual defeat.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {admitted} from './observed-repertoire.mjs';
import {evidence,save,read,digest,sum} from './harness.mjs';
import {AnticipateEnding} from '../../src/gsa/factors/anticipate-ending.mjs';
import {ArgumentMemory} from '../../src/gsa/factors/argument-memory.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const ordinary=t=>Number.isInteger(t?.action)&&t.action>0&&t.action<=6;
const modes=['unconditional','unique','specific','both','resolved'];
export function prediction(t,k){
  if(!t)return;
  if(k==='resolved')return t.resolved?t.target:undefined;
  if(k==='unconditional'||(k==='both'?t.specific&&t.unique:t[k]))return t.first;
}
export function chronological(events,limits){
  const m=new AnticipateEnding(limits),memory=new ArgumentMemory(limits.recent);
  const records=[];
  let level=1;
  for(const [i,t]of events.entries()){
    const s=scan(t.view);
    if(t.menu.includes(6)){
      const r={i,level,warm:m.endings.length};
      if(m.endings.length){
        const menu=memory.offer(s,t.menu,[],{limit:limits.menu});
        r.free=m.predict(s,menu);
        // The second reading may use the initial action proposed now.
        // It still cannot see the current response or the next action.
        if(t.point)r.given=m.predict(s,menu,{given:cmd(t)});
      }
      records.push(r);
    }
    m.observe(s,cmd(t),t.changed,t.credit);memory.observe(s,cmd(t),t.changed,t.credit);
    level+=Number(t.credit);
  }
  return records;
}
export function audit(record,events){
  const {i}=record,now=events[i],next=events[i+1];
  const continued=ordinary(next)&&ordinary(now)&&!now.credit;
  const terminal=continued&&next.credit;
  const verdict={};
  for(const arm of ['free','given']){
    const methods={};
    for(const k of modes){
      const q=prediction(record[arm],k);
      if(!q)continue;
      const initial=sameCommand(q.b,cmd(now));
      const same=continued&&initial&&sameCommand(q.a,cmd(next));
      methods[k]={initial,same,win:same&&terminal};
    }
    verdict[arm]=methods;
  }
  return {...record,terminal,now:now.credit,point:!!now.point,continued,verdict};
}
export function report(list){
  const count=f=>list.filter(f).length;
  const r={cases:list.length,games:new Set(list.map(t=>t.code)).size,
    potential:count(t=>t.terminal),clicked:count(t=>t.terminal&&t.point),
    opportunities:count(t=>t.terminal&&t.point&&t.warm),warm:count(t=>t.warm)};
  for(const arm of ['free','given']){
    const methods={};
    for(const k of modes){
      const f=t=>t.verdict[arm][k];
      const issued=count(f),agreement=count(t=>f(t)?.same);
      const known=count(t=>f(t)?.win),ending=count(t=>f(t)&&t.terminal);
      methods[k]={issued,ending,early:issued-ending,immediate:count(t=>f(t)&&t.now),
        first:count(t=>f(t)?.initial),observed:agreement,known,
        contradicted:agreement-known,unobserved:issued-agreement,games:new Set(list.filter(t=>f(t)?.win).map(t=>t.code)).size};
    }
    r[arm]=methods;
  }
  return r;
}
export function summarize(list,rows){
  const all=list.flatMap(g=>g.history.map(t=>({...t,code:g.code})));
  const elapsed=sum(list,t=>t.cpu);
  return {subjects:list.length,operations:sum(rows,t=>t.steps.length),cpuUs:elapsed,
    all:report(all),atPoint:report(all.filter(t=>t.point)),first:report(all.filter(t=>t.level===1)),
    after:report(all.filter(t=>t.warm)),different:report(all.filter(t=>t.free?.first&&!t.verdict.free.unconditional.initial))};
}
export function experiment(input,events,out,part,count){
  const config=read(evidence+'U463a-protocol.json'),protocol=digest(config);
  const {rows}=admitted(input),list=[];
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz');
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(row.hash,data.hash);assert.equal(digest(data.examples),data.digest);
      const start=process.cpuUsage();
      const decisions=chronological(data.examples,config.limits);
      const proof=digest(decisions);
      const history=decisions.map(t=>audit(t,data.examples));
      assert.equal(proof,digest(decisions));
      const {user,system}=process.cpuUsage(start);
      save(path,{code,protocol,hash:row.hash,proof,history,cpu:user+system});
    }
    const g=read(path);
    assert.equal(g.protocol,protocol);assert.equal(g.code,code);assert.equal(g.hash,row.hash);
    assert.equal(digest(g.history.map(({terminal,now,point,continued,verdict,...t})=>t)),g.proof);
    list.push(g);console.log(j,g.history.length,g.cpu);
  }
  if(part<0){
    const summary={protocol,proof:digest(list.map(({cpu,...g})=>g)),...summarize(list,rows)};
    save(evidence+'U463b-timing.json.gz',{summary,list});
    save(evidence+'U463b-timing.json',summary);
    console.log(JSON.stringify(summary.all));
  }
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  experiment(input,events,out,Number(i),Number(n));
}
