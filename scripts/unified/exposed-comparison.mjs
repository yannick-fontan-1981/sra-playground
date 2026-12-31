import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {developmentWorlds} from './exposed-worlds.mjs';
import {digest,save} from './harness.mjs';
import {detached} from './detached-model.mjs';

export const versions=Object.freeze({
  model:{},direct:{direct:true},first:{policy:'first'},information:{policy:'information'},
  early:{policy:'early'},uncued:{policy:'uncued'}
});
const visible=({frame,menu,remaining})=>({frame,menu,remaining});
const key=(p={})=>p.d===6?[p.d,...p.p]:[p.d];
const needs=p=>p.requests?.map(t=>t.end)??[];
function uniform(tape,history,value){
  const action=JSON.stringify(value);
  if(tape.has(history))assert.equal(action,tape.get(history),'outcome leak across identical public histories');
  else tape.set(history,action);
}
export function episode(create,make,tape=new Map()){
  const w=create(),actor=make(),events=[];
  const start=visible(w.show()),opening=digest(start);
  let remaining=start.remaining,current=start,h=opening,credit=false,reason;
  while(remaining>0&&!credit){
    const t=performance.now();
    const k=actor.consider(visible(current));
    const elapsed=performance.now()-t;
    const p=k?.proof??actor.trace().proof;
    uniform(tape,h,k?.command??null);
    const bill=p.cost;
    assert(bill.branches<=32);
    const event={input:h,command:k?.command,facts:p.inputs,needs:needs(p),
      projects:p.plans,admissible:p.decision.rows.length,
      forecast:digest(p.forecasts),reason:p.lack,elapsed,branches:bill.branches,cuts:bill.cuts,
      spent:bill.spent,forms:[...new Set(bill.calls.map(t=>t.term))]};
    events.push(event);
    if(!k){reason=p.lack??'abstention';break}
    const {command}=k;
    assert(current.menu.includes(command.d)||['undo','reset'].includes(command.host));
    actor.commit({command});
    const result=w.send(command);
    remaining--;
    credit=!!result.credit;
    const next=credit?{credit}:{credit,frame:result.frame,menu:result.menu};
    const review=actor.receive(next);
    const total=review.cost;
    assert(total.branches<=32);
    Object.assign(event,{answers:review.reads.map(t=>t.status),review:digest(review.reads),
      branches:total.branches,cuts:total.cuts,spent:total.spent,
      forms:[...new Set(total.calls.map(t=>t.term))]});
    if(!credit){
      assert.equal(result.remaining,remaining);
      current=visible(result);
    }
    h=digest([h,key(command),next]);
    event.return=h;
  }
  const actions=events.filter(t=>t.command);
  const acquired=events.some(t=>t.needs.length);
  return {opening,credit,reason:reason??(credit?'credit':'budget'),commands:actions.length,
    history:h,acquired,events};
}
export function reproduce(create,r){
  const w=create();
  let h=digest(visible(w.show()));
  assert.equal(h,r.opening);
  let credit=false;
  for(const e of r.events){
    assert.equal(h,e.input);
    if(!e.command)continue;
    assert(!credit);
    const z=w.send(e.command);credit=!!z.credit;
    const next=credit?{credit}:{credit,frame:z.frame,menu:z.menu};
    h=digest([h,key(e.command),next]);
    assert.equal(e.return,h);
  }
  assert.equal(h,r.history);assert.equal(credit,r.credit);
}
const reduce=(ts,k)=>ts.reduce((a,t)=>a+k(t),0);
export function report(rows){
  return Object.fromEntries(Object.entries(Object.groupBy(rows,x=>x.class)).map(([k,items])=>{
    const ev=items.flatMap(t=>t.events);
    const times=ev.map(t=>t.elapsed).sort((a,b)=>a-b);
    const groups=Object.values(Object.groupBy(items,t=>t.opening));
    return [k,{episodes:items.length,bases:new Set(items.map(x=>x.base)).size,
      imagesAndBudgets:groups.length,uniformWins:groups.filter(g=>g.every(t=>t.credit)).length,
      entered:items.filter(t=>t.commands).length,identified:items.filter(t=>t.acquired).length,
      won:items.filter(t=>t.credit).length,commands:reduce(items,t=>t.commands),
      reasons:Object.fromEntries(Object.entries(Object.groupBy(items,t=>t.reason)).map(([s,v])=>[s,v.length])),
      decisions:ev.length,choices:ev.filter(t=>t.admissible>1).length,branches:Math.max(...ev.map(t=>t.branches)),
      cuts:reduce(ev,t=>t.cuts),times:[.5,.95,1].map(q=>times[Math.ceil(times.length*q)-1])}];
  }));
}
export async function run(path,arms){
  const {createCommon,receipt}=await detached(),worlds=[...developmentWorlds()];
  for(const arm of arms){
    const config=versions[arm];
    assert(config);
    const out=path+'-'+arm+'.json.gz';assert(!existsSync(out));
    const tape=new Map(),rows=[],start=performance.now(),cpu=process.cpuUsage();
    for(const {create,...meta} of worlds){
      const r=episode(create,()=>createCommon(config),tape);
      reproduce(create,r);
      rows.push({...meta,...r});
    }
    const data={arm,config,receipt,rows,summary:report(rows),elapsed:performance.now()-start,
      cpu:process.cpuUsage(cpu),memory:process.resourceUsage().maxRSS};
    save(out,data);
    console.log(arm,JSON.stringify(data.summary));
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await run(process.argv[2],process.argv[3].split(','));
