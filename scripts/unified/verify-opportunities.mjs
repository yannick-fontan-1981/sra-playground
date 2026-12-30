// Validate actual alternatives on admitted public prefixes. Selection
// was frozen separately, before either action and before this replay.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {digest,read,save,evidence,sum,game} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {runPath} from './branch-tests.mjs';
import {methods} from './own-preparations.mjs';

const command=t=>({action:t.d,...t.p&&{point:{x:t.p[0],y:t.p[1]}}});
const same=(a,b)=>a.action===b.action&&a.point?.x===b.point?.x&&a.point?.y===b.point?.y;
export function requests(q){
  const n=q.actions.length,byIndex=new Map();
  for(const field of methods){
    const ids=q.options?.[field]??[];
    if(ids.length!==1)continue;
    const id=ids[0];
    assert(Number.isInteger(id)&&id>=0&&id<n*n);
    if(!byIndex.has(id))byIndex.set(id,{id,methods:[],
      commands:[q.actions[Math.floor(id/n)],q.actions[id%n]].map(command)});
    byIndex.get(id).methods.push(field);
  }
  return [...byIndex.values()];
}

export async function attempt({i,step,state,branch,row},q,ask){
  assert.equal(i,q.i);
  assert.equal(row.steps[i+1].level,step.level);
  assert.equal(row.steps[i+2]?.level!==step.level,!!q.terminal);
  const used=row.steps.slice(0,i).filter(t=>t.level===step.level).length;
  assert(used+2<=game.get(row.code).budgets[step.level-1]);
  const tested=new Map();
  const execute=async commands=>{
    const key=JSON.stringify(commands);
    if(tested.has(key))return tested.get(key);
    if(!state.availableActionIds.includes(commands[0].action))return null;
    const {history,restored}=await branch(commands,s=>s.state,
      (_,j,s)=>s.state!=='NOT_FINISHED'||(j<commands.length&&!s.availableActionIds.includes(commands[j].action)));
    assert.equal(restored,history[0].before);
    if(history.length>1)assert.equal(history[1].before,history[0].after);
    tested.set(key,history);return history;
  };
  const results=[];
  for(const {methods:arms,commands,id}of ask){
    const chosen=commands.every((t,k)=>same(t,row.steps[i+k]));
    for(const field of arms)assert.equal(chosen,q.selected[field].agreed);
    const h=await execute(commands);
    const win=!!h?.at(-1)?.credited;
    if(chosen){
      assert.equal(h?.length,2);
      assert.equal(win,!!q.terminal);
      for(const [k,t]of h.entries()){
        assert.equal(t.after,row.steps[i+k].after);
        if(row.steps[i+k].film)assert.equal(t.film,row.steps[i+k].film);
      }
    }
    const early=win&&h.length===1,blocked=!win&&h?.length!==2;
    const control=win&&!early?await execute([commands[1]]):null;
    if(control&&same(...commands))assert.equal(control[0].after,h[0].after);
    results.push({id,arms,chosen,win,early,blocked,alone:control?.[0].credited??null,history:h,control});
  }
  return {i,terminal:!!q.terminal,present:q.present,translates:q.translations>0,
    paid:sum([...tested.values()],t=>t.length),results};
}
export async function evaluate(row,prior){
  const schedule=new Map();
  for(const q of prior.cases){
    const ask=requests(q);
    if(ask.length)schedule.set(q.i,{q,ask});
  }
  if(!schedule.size)return {cases:[],costs:{}};
  const {cases,costs}=await runPath(row,row.steps,t=>{
    const job=schedule.get(t.i);
    return job&&attempt(t,job.q,job.ask);
  });
  assert.equal(cases.length,schedule.size);
  return {cases,costs};
}
export function summarize(list){
  const all=list.flatMap(t=>t.cases.flatMap(q=>q.results.map(r=>({
    ...r,code:t.code,i:q.i,terminal:q.terminal,present:q.present,translates:q.translates}))));
  function counts(rows){
    const n=f=>rows.filter(f).length;
    return {tested:rows.length,games:new Set(rows.map(t=>t.code)).size,
      earned:n(t=>t.win),early:n(t=>t.early),unavailable:n(t=>t.blocked),
      enabled:n(t=>t.win&&t.alone===false),already:n(t=>t.win&&t.alone===true),
      uncertain:n(t=>t.win&&!t.early&&t.alone==null),
      agreed:n(t=>t.chosen),otherWins:n(t=>t.win&&!t.chosen),
      otherEnabled:n(t=>t.win&&!t.chosen&&t.alone===false),
      gained:n(t=>!t.terminal&&t.win),lost:n(t=>t.terminal&&!t.win)};
  }
  const groups={};
  for(const arm of ['distinct',...methods]){
    const rows=arm==='distinct'?all:all.filter(t=>t.arms.includes(arm));
    const where=fn=>counts(rows.filter(fn));
    groups[arm]={all:counts(rows),terminal:where(t=>t.terminal),earlier:where(t=>!t.terminal),
      geometric:where(t=>t.terminal&&t.translates),analog:where(t=>t.terminal&&!t.translates),
      missing:where(t=>!t.present)};
  }
  const costs=Object.fromEntries(['paid','repeated','undo','reset','rebuild','attempted']
    .map(k=>[k,sum(list,t=>t.costs[k]??0)]));
  return {groups,costs,paid:sum(list,t=>sum(t.cases,q=>q.paid)),replayed:list.filter(t=>t.cases.length).length,
    positions:sum(list,t=>t.cases.length),opportunities:new Set(all.filter(t=>t.win&&!t.terminal).map(t=>t.code+'@'+t.i)).size};
}
export async function run(input,out,index=0,count=1){
  const parent=read(evidence+'U450e-proposals.json.gz'),protocol=digest(read(evidence+'U450d-protocol.json'));
  assert.equal(digest(parent.list),parent.summary.proof);
  assert.equal(protocol,parent.summary.protocol);
  const {rows}=admitted(input);
  const list=[];
  for(const [j,row]of rows.entries()){
    if(index>=0&&j%count!==index)continue;
    const {code}=row,path=join(out,code+'.json.gz');
    const prior=parent.list.find(t=>t.code===code),root=digest(prior);
    assert.equal(prior.hash,row.hash);
    if(!existsSync(path)){
      assert(index>=0);
      const answer=await evaluate(row,prior);
      save(path,{code,protocol,root,hash:row.hash,...answer});
      console.log(j,answer.cases.length,answer.costs.paid??0);
    }
    const record=read(path);
    assert.equal(record.root,root);assert.equal(record.protocol,protocol);assert.equal(record.hash,row.hash);
    list.push(record);
  }
  if(index<0){
    const summary={protocol,proof:digest(list),...summarize(list)};
    for(const arm of methods)
      assert.equal(summary.groups[arm].all.tested,parent.summary.groups.all.rates[arm].unique);
    assert.equal(summary.costs.paid,summary.costs.repeated+summary.paid+summary.costs.attempted+
      sum(rows,row=>list.find(t=>t.code===row.code).cases.length?row.steps.length:0));
    save(evidence+'U450f-native.json.gz',{list,summary});
    save(evidence+'U450f-native.json',summary);
    console.log(summary.costs,summary.paid,summary.positions,summary.opportunities);
    for(const [k,v]of Object.entries(summary.groups))console.log(k,JSON.stringify(v.all));
  }
}
if(import.meta.main){
  const [input,out,index,count]=process.argv.slice(2);
  await run(input,out,Number(index),Number(count));
}
