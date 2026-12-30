import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {read,save,evidence,digest,sum,game} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {runPath} from './branch-tests.mjs';
import {observation} from './reveal-mask.mjs';
import {MaskInquiry,facets} from '../../src/gsa/factors/mask-inquiry.mjs';
import {produce} from '../../src/gsa/factors/produce-context.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const send=c=>({action:c.d,...c.p&&{point:{x:c.p[0],y:c.p[1]}}});
const word=ops=>ops.map(opKey).join(' ');
const active=t=>!t.credit&&Number.isInteger(t.action)&&t.action>=1&&t.action<=6;

// Only the question and the earlier decision state enter this function.
export function proposals(events,requests,limits){
  const m=new MaskInquiry(limits),tasks=new Map(requests.map(t=>[t.i,t]));
  const result=[];
  let before,last;
  for(const [i,t]of events.entries()){
    if(result.length===requests.length)break;
    const s=scan(t.view),values=facets(s);
    const prior=last&&active(events[i-1])?{s:last,command:cmd(events[i-1])}:undefined;
    if(prior)m.observe(before,prior.command,values);
    else m.clear();
    const r=tasks.get(i);
    if(r){
      assert.equal(digest(t.view),r.key);
      const p=produce(s,prior,m.history,r.q,t.menu,limits.distance);
      assert(p.original);
      const plans={base:[r.q.b],control:[r.q.c],nearest:[p.nearest.c]};
      if(p.projected)plans.projected=p.projected.path;
      result.push({i,level:r.level,key:r.key,mode:r.mode,q:r.q,p,plans});
    }
    before=values;last=s;
  }
  assert.equal(result.length,requests.length);
  return result;
}

export function controls(path,a){
  const b=path.at(-1);
  return {test:path.concat(a),omit:path.slice(0,-1).concat(a),
    reverse:[a,...path],repeat:[...path,b],alone:[a]};
}
export function requested(row,q,old){
  const used=row.steps.slice(0,q.i).filter(r=>r.level===q.level).length;
  const budget=game.get(row.code).budgets[q.level-1]-used;
  const previous=new Map(Object.values(old.branches).map(t=>[t.id,t]));
  const plans={},toPay=new Map();
  for(const [key,path]of Object.entries(q.plans)){
    if(path.length+1>budget)continue;
    const comparison=controls(path,q.q.a);
    const need=key==='control'?['test','alone']:Object.keys(comparison);
    const cases={};
    for(const k of need){
      const ops=comparison[k],id=word(ops);
      const t=previous.get(id);
      if(t)assert.equal(t.restored,old.base);else toPay.set(id,ops);
      cases[k]=id;
    }
    plans[key]=cases;
  }
  return {plans,extra:[...toPay]};
}
async function trial(info,t){
  assert.equal(digest(info.state.frame),t.key);
  const branches=[];
  for(const [id,ops]of t.extra){
    assert(ops.every(c=>info.state.availableActionIds.includes(c.d)));
    const r=await info.branch(ops.map(send),(s,credit)=>
      credit||s.state!=='NOT_FINISHED'?null:observation(s.frame,t.q),
    (_,n,s)=>s.state!=='NOT_FINISHED'||n<ops.length&&!s.availableActionIds.includes(ops[n].d));
    assert.equal(r.restored,r.history[0].before);
    branches.push({id,...r});
  }
  return {branches};
}
export async function pay(row,requests,previous){
  const items=requests.map(q=>{
    const t=previous.cases.find(c=>c.i===q.i);
    assert(t);
    const {extra,plans:indices}=requested(row,q,t);
    return {...q,extra,indices};
  });
  const tasks=new Map(items.filter(q=>q.extra.length).map(t=>[t.i,t]));
  let result={cases:[],costs:{paid:0,repeated:0,undo:0,reset:0,rebuild:0,attempted:0}};
  if(tasks.size)result=await runPath(row,row.steps,info=>{
    const t=tasks.get(info.i);
    if(t)return trial(info,t);
  });
  assert.equal(result.cases.length,tasks.size);
  return {...result,items};
}

export function review(q,t,paid){
  const sequences=new Map(),seen=new Map();
  for(const s of [...Object.values(t.branches),...(paid?.branches??[])]){
    assert.equal(s.history[0].before,t.base);
    assert.equal(s.restored,t.base);
    sequences.set(s.id,s.history);
    const prefix=[];
    for(const step of s.history){
      prefix.push(cmd(step.cmd));
      const id=word(prefix);
      if(seen.has(id))assert.deepEqual(seen.get(id),step);
      seen.set(id,step);
    }
  }
  const result={};
  for(const [name,cases]of Object.entries(q.indices)){
    const path=q.plans[name];
    const n=path.length;
    const branch=k=>sequences.get(cases[k]);
    const test=branch('test'),a=branch('alone')[0];
    const state=test[n-1]?.effect,out=test[n]?.effect;
    const ready=!!(state?.held&&!state.masked);
    const starting=!!(n===1||test[0].effect?.held&&test[0].effect.masked);
    const answer=!!(ready&&out&&starting&&a.effect?.held);
    const loss=answer&&!out.held;
    const omission=!!(loss&&branch('omit')?.[n-1]?.effect?.held);
    const order=!!(omission&&branch('reverse')?.[n]?.effect?.held);
    const strict=!!(order&&branch('repeat')?.[n]?.effect?.held);
    const win=!!test[n]?.credited;
    const created=!!(win&&!a.credited);
    result[name]={n,ready,starting,answer,loss,omission,order,strict,win,created,
      lost:!!(a.credited&&!test.some(h=>h.credited)),
      only:!!(created&&name!=='control'&&['omit','reverse','repeat'].every(k=>!branch(k).some(h=>h.credited)))};
  }
  return result;
}
export function summary(rows,earlier,list){
  const costs=Object.fromEntries(Object.keys(list[0].costs).map(k=>[k,sum(list,t=>t.costs[k])]));
  const paid=sum(list,g=>sum(g.cases,t=>sum(t.branches,v=>v.history.length)));
  const reference=sum(rows,t=>list.find(g=>g.code===t.code).cases.length?t.steps.length:0);
  assert.equal(costs.paid,costs.attempted+costs.repeated+paid+reference);
  const all=list.flatMap(g=>{
    const previous=earlier.find(u=>u.code===g.code);
    assert.equal(previous.proof,g.parent);
    return g.items.map(q=>({...q,code:g.code,
      methods:review(q,previous.cases.find(t=>t.i===q.i),g.cases.find(t=>t.i===q.i))}));
  });
  const groups={base:()=>true,nearest:()=>true,control:()=>true,
    changed:t=>!sameCommand(t.q.b,t.plans.nearest[0]),
    overruled:t=>t.p.original.support===0,identical:t=>t.p.original.top===1,
    close:t=>t.p.original.top>=.9,remote:t=>t.p.original.top<.9,
    projected:t=>t.methods.projected,detour:t=>t.methods.projected?.n===2};
  const study={};
  for(const [name,f]of Object.entries(groups)){
    const mode=name==='control'||name==='nearest'?name:name==='changed'?'nearest':
      ['projected','detour'].includes(name)?'projected':'base';
    const a=all.filter(f),count=f=>a.filter(t=>f(t.methods[mode],t.methods.base,t)).length;
    const totals=Object.fromEntries(Object.keys(all[0].methods.base).filter(k=>k!=='n')
      .map(k=>[k,count(t=>t[k])]));
    study[name]={trials:a.length,universes:new Set(a.map(t=>t.code)).size,...totals,
      original:count((m,b)=>b.ready),gains:count((m,b)=>m.ready&&!b.ready),
      losses:count((m,b)=>!m.ready&&b.ready),inPlace:count((m,b,t)=>sameCommand(t.plans[mode].at(-1),t.q.b))};
  }
  return {costs,paid,reference,eligible:all.filter(t=>t.p.projected).length,study};
}
export async function main(input,events,out,part,count){
  const {rows}=admitted(input),config=read(evidence+'U476a-protocol.json');
  const protocol=digest(config),list=[],earlier=[];
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz');
    const parent=read(join(out,'..','U475-native',code+'.json.gz'));
    assert.equal(parent.hash,row.hash);assert.equal(digest(parent.requests),parent.proof);
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(row.hash,data.hash);assert.equal(digest(data.examples),data.digest);
      const requests=proposals(data.examples,parent.requests,config.limits);
      const proof=digest(requests);
      const selected=requests.filter(t=>parent.cases.some(r=>r.i===t.i));
      const results=await pay(row,selected,parent);
      save(path,{protocol,code,hash:row.hash,parent:parent.proof,proof,requests,...results});
    }
    const r=read(path);
    assert.equal(r.protocol,protocol);assert.equal(r.code,code);assert.equal(r.hash,row.hash);
    assert.equal(digest(r.requests),r.proof);
    earlier.push(parent);list.push(r);console.log(j,r.cases.length,r.costs.paid);
  }
  if(part<0){
    const parent=read(evidence+'U475b-interventions.json');
    assert.equal(parent.proof,digest(earlier));
    const report={protocol,source:parent.proof,proof:digest(list),...summary(rows,earlier,list)};
    assert.equal(report.study.base.ready,parent.all.setup);
    assert.equal(report.study.base.loss,parent.all.loss);
    save(evidence+'U476b-producers.json.gz',{summary:report,list});
    save(evidence+'U476b-producers.json',report);
    console.log(JSON.stringify(report.costs));
    for(const [key,t]of Object.entries(report.study))console.log(key,t.trials,t.ready,t.answer,t.loss,t.strict,t.win,t.gains,t.losses);
  }
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  await main(input,events,out,Number(i),Number(n));
}
