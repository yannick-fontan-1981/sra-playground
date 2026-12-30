// The two gestures are generated from the public prefix. The supplied
// instant is a laboratory concession and is never an autonomous result.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {read,save,evidence,digest,sum,game} from './harness.mjs';
import {windows} from './regress-continuation.mjs';
import {runPath} from './branch-tests.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {PairedPurpose} from '../../src/gsa/factors/paired-purpose.mjs';
import {ArgumentMemory} from '../../src/gsa/factors/argument-memory.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const send=c=>({action:c.d,...c.p&&{point:{x:c.p[0],y:c.p[1]}}});
const word=items=>items.map(opKey).join(' ');
const empty=()=>({paid:0,repeated:0,attempted:0,undo:0,reset:0,rebuild:0});
export const arms=['literal','repeat','firstAll','all','firstGoal','goal','jointAll','jointGoal'];

export function options(m,history,tail,s,available,limits){
  if(!available.includes(6))return {};
  const menu=history.offer(s,available,[],{limit:limits.menu});
  const first=menu.find(c=>c.p);
  if(!first)return {};
  const proposed={};
  if(tail?.[0]?.p&&tail.every(t=>available.includes(t.d)))proposed.literal=tail;
  proposed.repeat=[first,first];
  const table=m.prepare(s,menu);
  const put=(key,t)=>{
    if(t.predicted.length)proposed[key]=[t.c,t.predicted[0]];
  };
  for(const purpose of [false,true]){
    const single=m.rank(table,{purpose});
    const joint=m.rank(table,{purpose,following:true});
    put(purpose?'firstGoal':'firstAll',joint.choices[0]);
    put(purpose?'goal':'all',joint.choices[single.best]);
    put(purpose?'jointGoal':'jointAll',joint.choices[joint.best]);
  }
  for(const a of Object.values(proposed))assert(a.length===2&&a.every(t=>available.includes(t.d)));
  return proposed;
}
export function freeze(rows,slots,limits){
  const m=new PairedPurpose(limits),history=new ArgumentMemory(limits.recent);
  let tail,last;
  const trials=[];
  for(const [i,t]of rows.entries()){
    const s=scan(t.view);
    if(slots.has(i)){
      const proposed=options(m,history,tail,s,t.menu,limits);
      trials.push({i,publicPoint:t.menu.includes(6),proposed});
    }
    if(slots.size===trials.length)break;
    const c=cmd(t);
    m.observe(s,c,t.changed,t.credit);
    history.observe(s,c,t.changed,t.credit);
    if(t.credit)tail=last?[last,c]:undefined;
    last=!t.credit&&c.d>0&&c.d<=6?c:undefined;
  }
  assert.equal(trials.length,slots.size);
  return trials;
}
const describe=s=>({state:s.state,image:digest(s.frame)});
export async function intervene(info,q){
  const trials=new Map();
  async function attempt(ops){
    const id=word(ops);
    if(trials.has(id))return trials.get(id);
    assert(ops.every(c=>info.state.availableActionIds.includes(c.d)));
    const h=await info.branch(ops.map(send),describe,(_,n,s)=>
      s.state!=='NOT_FINISHED'||n<ops.length&&!s.availableActionIds.includes(ops[n].d));
    assert.equal(info.row.steps[info.i].level,info.step.level);
    assert.equal(h.restored,h.history[0].before);
    const t={id,ops,...h,win:h.history.at(-1).credited};
    trials.set(id,t);
    return t;
  }
  for(const a of Object.values(q.proposed))await attempt(a);
  const pairs=[...trials.values()];
  for(const t of pairs)if(t.win&&t.history.length===2)await attempt(t.ops.slice(1));
  return {trials:[...trials.values()]};
}
export async function validate(row,requests){
  const tasks=new Map(requests.filter(t=>Object.keys(t.proposed).length).map(t=>[t.i,t]));
  if(!tasks.size)return {cases:[],costs:empty()};
  const {cases,costs}=await runPath(row,row.steps,async info=>{
    const q=tasks.get(info.i);
    if(!q)return;
    const used=row.steps.slice(0,info.i).filter(t=>t.level===info.step.level).length;
    assert(used+2<=game.get(row.code).budgets[info.step.level-1]);
    return intervene(info,q);
  });
  assert.equal(cases.length,tasks.size);
  return {cases,costs};
}
export function results(row,g){
  return g.requests.map(q=>{
    const t=g.cases.find(t=>t.i===q.i);
    const lookup=new Map((t?.trials??[]).map(h=>[h.id,h]));
    const source=row.steps.slice(q.i,q.i+2);
    const reference=word(source.map(cmd)),chosen={};
    const seen=new Set();
    for(const [name,ops]of Object.entries(q.proposed)){
      const id=word(ops),r=lookup.get(id);
      assert(r);
      const same=id===reference,match=r.history[0].after===source[0].after;
      const early=r.win&&r.history.length===1;
      const second=r.win&&!early;
      if(same)assert(match&&second&&r.history[1].after===source[1].after);
      const required=second&&!lookup.get(word(ops.slice(1))).win;
      chosen[name]={win:r.win,early,second,required,same,match,
        distinct:!same&&second,other:!match&&second,initial:!seen.has(id)};
      seen.add(id);
    }
    return {code:g.code,i:q.i,point:!!source[0].point,level:source[0].level,
      publicPoint:q.publicPoint,chosen,slots:seen.size,
      winning:[...seen].filter(id=>lookup.get(id).win).length,
      any:Object.values(chosen).some(v=>v.win),critical:Object.values(chosen).some(v=>v.required)};
  });
}
export function report(list){
  const count=f=>list.filter(f).length;
  const methods={};
  for(const k of arms){
    const f=t=>t.chosen[k],control=t=>t.chosen.repeat?.win;
    const by=Object.fromEntries(['win','early','second','required','same','distinct','other'].map(z=>[z,count(t=>f(t)?.[z])]));
    methods[k]={asked:count(f),...by,gained:count(t=>f(t)?.win&&!control(t)),lost:count(t=>!f(t)?.win&&control(t)),
      games:new Set(list.filter(t=>f(t)?.win).map(t=>t.code)).size};
  }
  const interaction=t=>{
    const win=k=>Number(!!t.chosen[k]?.win);
    return win('goal')-win('all')-win('firstGoal')+win('firstAll');
  };
  return {cases:list.length,games:new Set(list.map(t=>t.code)).size,slots:sum(list,t=>t.slots),
    winning:sum(list,t=>t.winning),any:count(t=>t.any),critical:count(t=>t.critical),
    interaction:sum(list,interaction),positive:count(t=>interaction(t)>0),negative:count(t=>interaction(t)<0),
    required:count(t=>t.chosen.goal?.win&&!t.chosen.all?.win&&!t.chosen.firstGoal?.win&&!t.chosen.firstAll?.win),
    methods};
}
export function summarize(rows,list){
  const a=list.flatMap(t=>results(rows.find(g=>t.code===g.code),t));
  const costs=Object.fromEntries(Object.keys(empty()).map(k=>[k,sum(list,t=>t.costs[k])]));
  const paid=sum(list,t=>sum(t.cases,q=>sum(q.trials,h=>h.history.length)));
  const reference=sum(rows,t=>list.find(q=>q.code===t.code).cases.length?t.steps.length:0);
  assert.equal(costs.paid,costs.repeated+costs.attempted+paid+reference);
  return {games:list.length,levels:sum(rows,t=>t.levels),paid,reference,costs,
    all:report(a),eligible:report(a.filter(t=>t.publicPoint)),point:report(a.filter(t=>t.point)),
    proposed:report(a.filter(t=>t.slots>0)),warm:report(a.filter(t=>t.chosen.goal)),
    initial:report(a.filter(t=>t.publicPoint&&t.level===1))};
}
export async function experiment(input,events,out,part,count){
  const config=read(evidence+'U462a-protocol.json'),protocol=digest(config);
  const {rows}=admitted(input),list=[];
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz');
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(row.hash,data.hash);assert.equal(digest(data.examples),data.digest);
      const slots=new Set(windows(row,1).filter(t=>t.start<t.last).map(t=>t.start));
      const requests=freeze(data.examples,slots,config.limits);
      const proof=digest(requests),result=await validate(row,requests);
      save(path,{code,protocol,hash:row.hash,proof,requests,...result});
    }
    const g=read(path);
    assert.equal(g.protocol,protocol);assert.equal(g.code,code);assert.equal(g.hash,row.hash);
    assert.equal(digest(g.requests),g.proof);
    list.push(g);console.log(j,g.cases.length,g.costs.paid);
  }
  if(part<0){
    const summary={protocol,proof:digest(list),...summarize(rows,list)};
    save(evidence+'U462b-pairs.json.gz',{summary,list});
    save(evidence+'U462b-pairs.json',summary);
    console.log(JSON.stringify(summary.eligible));
    console.log(JSON.stringify(summary.costs));
  }
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  await experiment(input,events,out,Number(i),Number(n));
}
