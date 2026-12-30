// Admit only historical development games. The context-free and
// learned menus without the supplied continuation are kept separate.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {scan,sameCommand,key} from '../../src/gsa/factors/scene.mjs';
import {candidates} from '../../src/gsa/factors/possible-addresses.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {ArgumentMemory} from '../../src/gsa/factors/argument-memory.mjs';
import {admitted} from './observed-repertoire.mjs';
import {evidence,read,save,digest,sum} from './harness.mjs';
import {attempt} from './substitute-preparations.mjs';
import {runPath} from './branch-tests.mjs';
export const arms=['original','geometry','query','learned','joint'];
const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const empty=()=>({paid:0,repeated:0,attempted:0,undo:0,reset:0,rebuild:0});
export function propose(s,menu,memory,word,limit){
  const support=menu.includes(6)?candidates(s):new Map();
  const ask=(learned,query)=>memory.offer(s,menu,query?word:[],{learned,limit,support});
  const menus={geometry:ask(false,false),query:ask(false,true),learned:ask(true,false),joint:ask(true,true)};
  return {menus,support};
}
export function prepare(record,rows,config){
  const tasks=new Map(record.cases.map(q=>[q.i,q]));
  const memory=new ArgumentMemory(config.recent),questions=[];
  let s;
  for(const [i,t]of rows.entries()){
    const q=tasks.get(i);
    if(q||t.point||memory.prior?.record.c.p)s=scan(t.view);
    if(q){
      const {menus,support}=propose(s,t.menu,memory,q.continuation,config.menu);
      const source=cmd(t),original=q.items.filter(r=>r.offered).map(r=>r.c);
      menus.original=original;
      const point=source.p;
      const anchored=point&&s.objects.some(x=>key(x.point)===key(point));
      const extended=point&&support.has(key(point));
      const seen=point&&memory.records.some(t=>sameCommand(t.c,source));
      const repeated=point&&q.continuation.some(t=>sameCommand(t,source));
      const all=new Map();
      for(const menu of Object.values(menus)){
        assert(menu.length<=config.menu);assert.equal(new Set(menu.map(opKey)).size,menu.length);
        for(const c of menu)all.set(opKey(c),c);
      }
      const extra=[...all.values()].filter(c=>!q.items.some(r=>sameCommand(r.c,c)));
      questions.push({i,level:q.level,menus,extra,
        source:point?anchored?'representative':extended?'extended':s.label(point).bounded?'inside':'blank':'direct',
        seen:!!seen,repeated:!!repeated});
    }
    if(questions.length===tasks.size)break;
    memory.observe(s,cmd(t),t.changed,t.credit);
  }
  assert.equal(questions.length,tasks.size);
  return questions;
}
export async function validate(row,record,questions){
  const requests=new Map(questions.filter(t=>t.extra.length).map(t=>[t.i,t]));
  if(!requests.size)return {cases:[],costs:empty()};
  const {cases,costs}=await runPath(row,row.steps,async info=>{
    const q=requests.get(info.i);
    if(!q)return;
    const source=record.cases.find(t=>t.i===info.i);
    const result=await attempt(info,{options:q.extra,index:-1,task:source});
    const current=result.items.at(-1),prior=source.items.find(t=>t.teacher);
    assert(current.teacher);
    assert.deepEqual(current.history,prior.history);
    return result;
  });
  assert.equal(cases.length,requests.size);
  return {cases,costs};
}
export function combine(source,record){
  return record.questions.map(q=>{
    const original=source.cases.find(t=>t.i===q.i);
    const extra=record.cases.find(t=>t.i===q.i),tested=extra?.items.filter(t=>!t.teacher)??[];
    assert.equal(tested.length,q.extra.length);
    assert.deepEqual(tested.map(t=>t.c),q.extra);
    const choices=new Map([...original.items,...tested].map(t=>[opKey(t.c),t]));
    assert.equal(choices.size,original.items.length+tested.length);
    const menus={};
    for(const k of arms){
      const selected=q.menus[k].map(c=>choices.get(opKey(c)));
      assert(selected.every(Boolean));
      menus[k]={n:selected.length,offered:selected.some(t=>t.teacher),win:selected.some(t=>t.win),
        alternate:selected.some(t=>!t.teacher&&t.win),distinct:selected.some(t=>t.win&&!t.early&&!t.teacher),
        first:selected[0]?.win??false,winning:selected.filter(t=>t.win).length};
    }
    return {source:q.source,seen:q.seen,repeated:q.repeated,i:q.i,menus,
      union:[...choices.values()].some(t=>t.win&&(!t.teacher||arms.some(k=>menus[k].offered))),
      extra:tested.length,successful:tested.filter(t=>t.win).length};
  });
}
export function summarize(source,list){
  const all=list.flatMap(g=>combine(source.find(t=>t.code===g.code),g).map(t=>({...t,code:g.code})));
  const costs=Object.fromEntries(Object.keys(empty()).map(k=>[k,sum(list,t=>t.costs[k])]));
  const paid=sum(list,t=>sum(t.cases,q=>sum(q.items,r=>r.history.length)));
  const report=tasks=>{
    const tally=fn=>tasks.filter(fn).length;
    const results={};
    for(const arm of arms){
      const v=t=>t.menus[arm];
      const better=t=>v(t).win&&!t.menus.original.win,worse=t=>!v(t).win&&t.menus.original.win;
      results[arm]={offers:sum(tasks,t=>v(t).n),included:tally(t=>v(t).offered),
        reachable:tally(t=>v(t).win),alternate:tally(t=>v(t).alternate),first:tally(t=>v(t).first),
        successful:sum(tasks,t=>v(t).winning),gained:tally(better),lost:tally(worse),
        regainedOther:tally(t=>better(t)&&!v(t).offered),newUniverses:new Set(tasks.filter(better).map(t=>t.code)).size};
    }
    const interaction=t=>+t.menus.joint.win-Number(t.menus.learned.win)-Number(t.menus.query.win)+Number(t.menus.geometry.win);
    return {tasks:tasks.length,games:new Set(tasks.map(t=>t.code)).size,results,
      union:tally(t=>t.union),extra:sum(tasks,t=>t.extra),successful:sum(tasks,t=>t.successful),
      interaction:sum(tasks,interaction),positive:tally(t=>interaction(t)>0),negative:tally(t=>interaction(t)<0),
      jointOnly:tally(t=>t.menus.joint.win&&!t.menus.learned.win&&!t.menus.query.win&&!t.menus.geometry.win)};
  };
  const groups={all:report(all),point:report(all.filter(q=>q.source!=='direct')),
    missing:report(all.filter(t=>!t.menus.original.offered)),
    beyond:report(all.filter(t=>!t.menus.original.win))};
  return {groups,costs,paid,origins:Object.fromEntries(Object.entries(Object.groupBy(all,t=>t.source)).map(([k,r])=>[k,r.length]))};
}
export async function experiment(input,events,folder,out,part,count){
  const config=read(evidence+'U454a-protocol.json'),protocol=digest(config);
  const {rows}=admitted(input),list=[];
  const archive=part<0?read(evidence+'U452b-substitutions.json.gz'):undefined;
  if(archive)assert.equal(digest(archive.list),archive.summary.proof);
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz'),file=join(folder,code+'.json.gz');
    if(part>=0&&!existsSync(file))continue;
    const parent=archive?archive.list.find(t=>t.code===code):read(file);
    const root=digest(parent);
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(data.hash,row.hash);assert.equal(data.digest,digest(data.examples));
      const questions=prepare(parent,data.examples,config);
      const result=await validate(row,parent,questions);
      save(path,{protocol,code,root,questions,...result});
    }
    const record=read(path);
    assert.equal(record.protocol,protocol);assert.equal(record.code,code);assert.equal(record.root,root);
    list.push(record);console.log(j,record.cases.length,record.costs.paid);
  }
  if(part<0){
    const summary={protocol,proof:digest(list),source:archive.summary.proof,...summarize(archive.list,list)};
    assert.equal(summary.groups.all.results.original.reachable,archive.summary.all.attainable);
    const reference=sum(rows,t=>list.find(q=>q.code===t.code).cases.length?t.steps.length:0);
    assert.equal(summary.costs.paid,summary.costs.repeated+summary.costs.attempted+summary.paid+reference);
    save(evidence+'U454b-arguments.json.gz',{summary,list});
    save(evidence+'U454b-arguments.json',summary);
    console.log(JSON.stringify({origins:summary.origins,costs:summary.costs,paid:summary.paid,point:summary.groups.point}));
  }
}
if(import.meta.main){
  const [input,events,folder,out,i,n]=process.argv.slice(2);
  await experiment(input,events,folder,out,Number(i),Number(n));
}
