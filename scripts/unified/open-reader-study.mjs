// Gestures from the public B roster or a separate run from the first
// native screen. The latter never loads the history used by the former.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {read,save,sum,digest,check} from './harness.mjs';
import {registry,openCode,openFixed} from './discovery-roster.mjs';
import {series} from './allowed-observations.mjs';
import {play} from './continuous-play.mjs';
import {PublicLearner,agrees} from '../../src/gsa/factors/public-learner.mjs';

const cases=registry.filter(t=>t.population==='B');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
function revision(){
  assert.equal(git('status','--porcelain','--','src/gsa','scripts/unified'),'');
  return git('rev-parse','HEAD');
}
const us=t=>Math.round(1000*t);
const now=()=>performance.now();
const pure=a=>JSON.parse(JSON.stringify(a));
const count=(v,f)=>v.filter(f).length;
function stats(values){
  const sorted=values.toSorted((a,b)=>a-b);
  return [values.length,...[.5,.95,1].map(p=>sorted[Math.ceil(p*values.length)-1]??0)];
}

export function journal(factory,config){
  const clock=[],notes=[];
  let r;
  function start(){
    r={sensors:0,search:0,projection:0,revision:0,total:0};
    clock.push(r);
  }
  const time=op=>{
    const t=now();
    try{return op()}finally{r.total+=now()-t}
  };
  const reader=factory({...config,
    trace(value){notes.push(value)},
    charge(k,t){assert(Object.hasOwn(r,k));r[k]+=t}
  });
  const instrument={
    consider(input){start();return time(()=>reader.consider(input))},
    commit(input){return time(()=>reader.commit(input))},
    receive(input){return time(()=>reader.receive(input))},
    boundary(change){return reader.boundary(change)}
  };
  const duration=()=>clock.map(t=>Object.fromEntries(Object.entries(t).map(([k,n])=>[k,us(n)])));
  return {instrument,notes,duration};
}
function fixed(factory,config,code,inputs){
  const history=series(inputs,code),prior=openFixed(code),data=[];
  const {instrument,notes,duration}=journal(factory,config),channel=new PublicLearner(instrument);
  const t=process.cpuUsage();
  for(const [i,step]of history.entries()){
    const {input,command,credit}=step;
    if(step.host){channel.boundary({host:command.host});continue}
    const chosen=channel.consider(input);
    if(command.host){channel.restore(command.host);continue}
    const actual=channel.commit(command);
    const before=pure({op:i+1,frame:i?prior.steps[i-1].after:prior.opening,command,chosen,actual,
      ...!chosen&&{reason:notes.at(-1)?.lack}});
    const seal=digest(before);
    const after=channel.receive({...history[i+1]?.input,credit});
    assert.equal(digest(before),seal);
    data.push({before,seal,after,credit,frame:prior.steps[i].after});
  }
  const cpu=process.cpuUsage(t);
  return {hash:prior.hash,data,cpu:cpu.system+cpu.user,clock:duration()};
}
async function active(factory,config,code){
  const {instrument,notes,duration}=journal(factory,config);
  const row=await play(code,{factory:()=>instrument,view:'native',mode:'solo'});
  const stop=row.stopped==='abstention'?notes.at(-1):undefined;
  return {row,stop,clock:duration()};
}
function verifyStep(step){
  const {branches,calls,left}=step.cost;
  assert(branches>=0&&branches<=32);
  assert(sum(calls,t=>t.branches)<=branches);
  assert(Object.values(left).every(t=>t>=0));
}
function turns(o){
  if(o.data){
    const r=openFixed(o.code);
    assert.equal(o.hash,r.hash);
    let at=0;
    return o.data.map(({before,seal,after,credit,frame})=>{
      const {op,command,actual,chosen}=before;
      assert(op>at);at=op;
      const step=r.steps[op-1];
      assert.equal(seal,digest(before));
      assert.equal(before.frame,op===1?r.opening:r.steps[op-2].after);
      assert.equal(frame,step.after);
      assert.equal(command.d,step.action);
      if(step.point)assert.deepEqual(command.p,[step.point.x,step.point.y]);
      assert.equal(credit,step.level<(r.steps[op]?.level??r.won+1));
      verifyStep(actual);verifyStep(after);
      return {command,chosen,actual,after,credit};
    });
  }
  const r=check(o.row);
  assert.equal(r.code,o.code);
  assert.equal(r.mode,'solo');assert.equal(r.view,'native');
  assert.equal(r.proof.count,r.steps.length);assert.equal(r.proof.hash,r.hash);
  assert.equal(r.proof.won,r.won);assert.equal(r.decisions.length,r.steps.length);
  return r.decisions.map((d,i)=>{
    const {before,commitment,credit,replyA:after}=d;
    const {candidate:chosen,q:actual}=before;
    assert.equal(commitment,digest(before));
    assert(before.selected&&chosen);
    if(d.host){
      assert(!credit&&!after&&!actual);
      assert.equal(chosen.host,d.host);assert.equal(r.steps[i].action,d.host);
      verifyStep(chosen.proof);
      return {host:d.host,chosen,actual:{},after:{cost:chosen.proof.cost},credit:false};
    }
    const {command}=chosen;
    assert.deepEqual(command,actual.command);
    assert.equal(command.d,r.steps[i].action);
    if(command.p)assert.deepEqual(command.p,[r.steps[i].point.x,r.steps[i].point.y]);
    verifyStep(actual);verifyStep(after);
    if(credit)assert(!after.measured);
    return {command,chosen,actual,after,credit};
  });
}
export function metrics({rows,keys,name}){
  assert.equal(rows.length,keys.length*cases.length);
  const parts=Object.groupBy(rows,t=>t.k);
  const result={};
  for(const k of keys){
    const items=parts[k];
    assert.deepEqual(items.map(t=>t.code),cases.map(t=>t.code));
    const all=items.flatMap(o=>{
      assert((name==='passive')===!!o.data);
      return turns(o);
    });
    const b=items.map(t=>t.row).filter(Boolean);
    const times=items.flatMap(t=>t.clock);
    result[k]={
      ...b.length&&{finished:count(b,t=>t.finished),won:sum(b,t=>t.won),active:count(b,t=>t.steps.length>0)},
      gestures:all.length,proposed:count(all,e=>!!e.chosen),agree:count(all,e=>agrees(e.chosen?.command,e.command)),
      ...all.some(e=>e.host)&&{restorations:count(all,e=>!!e.host)},
      forecast:count(all,e=>!!e.actual.receipt),verified:count(all,e=>e.after.measured),
      matches:count(all,e=>e.after.displaced),credits:count(all,e=>e.credit),
      maxBranches:Math.max(0,...all.map(e=>e.after.cost.branches),...items.map(e=>e.stop?.cost?.branches??0)),
      branches:sum(all,e=>e.after.cost.branches),
      spent:Object.fromEntries(['search','edges','walks','tests','probes','investigations'].map(
        d=>[d,sum(all,e=>e.after.cost.spent[d]) + sum(items,e=>e.stop?.cost?.spent?.[d]??0)])),
      cost:{us:sum(items,t=>t.row?.cpuUs??t.cpu),total:stats(times.map(t=>t.total)),
        sensors:stats(times.map(t=>t.sensors)),search:stats(times.map(t=>t.search)),
        core:stats(times.map(t=>Math.max(0,t.total-t.sensors-t.search))),
        rssKiB:Math.max(...items.map(t=>t.rssKiB))}
    };
    if(k==='direct')for(const [i,t]of items.entries()){
      const original=parts.full[i];
      if(b.length)assert.equal(t.row.hash,original.row.hash);
      else assert.deepEqual(t.data.map(r=>r.before.chosen?.command),original.data.map(r=>r.before.chosen?.command));
      const behavior=e=>[e.chosen?.proof.path,e.actual.receipt,e.after.measured,e.after.displaced,e.after.scope];
      assert.deepEqual(turns(t).map(behavior),turns(original).map(behavior));
    }
  }
  return result;
}

export async function compare(factory,arms,args){
  const [root,name,mode,total,inputs]=args;
  assert(['active','passive'].includes(name));
  const keys=Object.keys(arms);
  const path=(code,k)=>join(root,name,code+'-'+k+'.json.gz');
  if(mode==='check'||mode==='collect'){
    let run;
    if(mode==='check'){
      run=read(root);assert.equal(run.name,name);
      assert.deepEqual(run.keys,keys);
      assert.deepEqual(run.config,arms);
      assert.deepEqual(metrics(run),run.summary);
    }else{
      const versions=new Set(),rows=[];
      for(const k of keys)for(const {code}of cases){
        const item=read(path(code,k));
        assert.equal(item.k,k);assert.equal(item.code,code);
        versions.add(item.source);rows.push(item);
      }
      assert.equal(versions.size,1);
      run={source:[...versions][0],keys,config:arms,name,rows};
      run.summary=metrics(run);
      assert(!existsSync(total));
      save(total,run);
    }
    for(const [k,v]of Object.entries(run.summary))
      console.log(k,v.finished,v.won,v.gestures,v.proposed,v.agree,v.verified,v.matches,v.maxBranches,v.cost.total.join('/'));
    return;
  }
  const n=Number(total),part=Number(mode),source=revision();
  assert(Number.isInteger(part)&&Number.isInteger(n)&&part>=0&&part<n);
  for(const [i,{code}]of cases.entries()){
    if(i%n!==part)continue;
    assert.equal(openCode(code).population,'B');
    const order=keys.slice(i%keys.length).concat(keys.slice(0,i%keys.length));
    for(const k of order){
      if(existsSync(path(code,k))){
        const r=read(path(code,k));
        assert(r.source===source&&r.code===code&&r.k===k);
        continue;
      }
      const start=now();
      const entry=name==='passive'?fixed(factory,arms[k],code,inputs):await active(factory,arms[k],code);
      assert(now()-start<600000);
      save(path(code,k),{k,code,source,...entry,rssKiB:process.resourceUsage().maxRSS});
    }
    console.log(code,name);
  }
  assert.equal(source,revision());
}
