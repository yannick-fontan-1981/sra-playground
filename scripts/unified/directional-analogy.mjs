// The same exercise as U462, opening the first operand to the full
// public action vocabulary. Reuse an earlier branch only by equality
// of prefix and the two physical gestures.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {freeze,validate,results} from './attempt-analogy.mjs';
import {evidence,read,digest,save,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {ArgumentMemory} from '../../src/gsa/factors/argument-memory.mjs';
import {PairedPurpose} from '../../src/gsa/factors/paired-purpose.mjs';
import {binding} from '../../src/gsa/factors/operation-binding.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const word=ops=>ops.map(opKey).join(' ');
const models={control:{literal:true},turn:{},contact:{contact:true},simulation:{contact:true,project:true}};
export const variants=Object.keys(models).flatMap(k=>[k,k+'Goal']);
export function forecast(data,slots,limits){
  const learners=Object.entries(models).map(([k,v])=>[k,new PairedPurpose({...limits,binding:binding(v)})]);
  const history=new ArgumentMemory(limits.recent),requests=[];
  for(const [i,t]of data.entries()){
    const s=scan(t.view);
    if(slots.has(i)){
      const menu=history.offer(s,t.menu,[],{limit:limits.menu});
      const proposed={},coverage={};
      for(const [key,m]of learners){
        const table=m.prepare(s,menu);
        coverage[key]={destinations:table.destinations.length,options:table.proposals.length,
          translated:table.proposals.filter(q=>q.options.some(o=>o.relation.translated)).length};
        for(const purpose of [false,true]){
          const r=m.rank(table,{following:true,purpose});
          const first=r.choices[r.best],next=first?.predicted[0];
          if(!next)continue;
          assert(t.menu.includes(first.c.d)&&t.menu.includes(next.d));
          proposed[key+(purpose?'Goal':'')]=[first.c,next];
        }
      }
      requests.push({i,publicPoint:t.menu.includes(6),proposed,coverage});
    }
    if(requests.length===slots.size)break;
    const c=cmd(t);
    for(const [,m]of learners)m.observe(s,c,t.changed,t.credit);
    history.observe(s,c,t.changed,t.credit);
  }
  assert.equal(requests.length,slots.size);
  return requests;
}
export function trials(row,i,sources){
  const expected=i?row.steps[i-1].after:row.opening,byId=new Map();
  for(const g of sources){
    const r=g.cases.find(t=>t.i===i);
    if(!r)continue;
    assert.equal(r.base,expected);
    for(const t of r.trials){
      assert.equal(t.history[0].before,expected);
      assert.equal(t.restored,expected);
      assert.equal(t.id,word(t.ops));
      const old=byId.get(t.id);
      if(old)assert.deepEqual(t.history,old.history);
      byId.set(t.id,t);
    }
  }
  return {i,base:expected,trials:[...byId.values()]};
}
export function additional(row,parent,requests){
  return requests.map(q=>{
    const yes=new Set(trials(row,q.i,[parent]).trials.map(r=>r.id));
    const proposed=Object.fromEntries(Object.entries(q.proposed).filter(([,v])=>!yes.has(word(v))));
    return {i:q.i,proposed};
  });
}
export function merged(row,parent,g){
  const requests=g.requests.map((q,j)=>{
    const prior=parent.requests[j];assert.equal(q.i,prior.i);
    return {...q,proposed:{...prior.proposed,...q.proposed}};
  });
  const cases=requests.map(t=>trials(row,t.i,[parent,g]));
  const r=results(row,{code:row.code,requests,cases});
  for(const [i,t]of r.entries()){
    t.translated=requests[i].coverage.simulation.translated;
    t.plans=requests[i].proposed;
  }
  return r;
}
export function measure(rows){
  const count=f=>rows.filter(f).length;
  const methods={};
  const choose=(t,k)=>!!t.chosen[k]?.win;
  const baseline=t=>choose(t,'jointAll');
  const benefit=(k,j)=>({gained:count(t=>choose(t,k)&&!choose(t,j)),lost:count(t=>!choose(t,k)&&choose(t,j)),
    changed:count(t=>t.plans[k]&&t.plans[j]&&word(t.plans[k])!==word(t.plans[j]))});
  for(const k of ['jointAll',...variants]){
    const f=t=>t.chosen[k],v=t=>t.plans[k];
    const tally=Object.fromEntries(['win','early','second','required','same','distinct','other'].map(x=>[x,count(t=>f(t)?.[x])]));
    const peer=k.startsWith('simulation')?'contact':k.startsWith('contact')?'turn':'control';
    methods[k]={issued:count(f),...tally,firstPoint:count(t=>v(t)?.[0]?.p),
      gain:count(t=>f(t)?.win&&!baseline(t)),loss:count(t=>!f(t)?.win&&baseline(t)),
      againstLiteral:benefit(k,k.endsWith('Goal')?'controlGoal':'control'),
      peer:benefit(k,peer+(k.endsWith('Goal')?'Goal':'')),
      games:new Set(rows.filter(t=>f(t)?.win).map(t=>t.code)).size};
  }
  const multiple=t=>variants.some(k=>choose(t,k));
  return {questions:rows.length,games:new Set(rows.map(t=>t.code)).size,projectable:count(t=>t.translated),
    any:count(multiple),additional:count(t=>multiple(t)&&!baseline(t)),
    crossed:count(t=>multiple(t)&&!['control','controlGoal'].some(k=>choose(t,k))),methods};
}
export function aggregate(rows,archive,list){
  const all=list.flatMap(g=>merged(rows.find(t=>t.code===g.code),archive.list.find(t=>t.code===g.code),g));
  const costs=Object.fromEntries(Object.keys(list[0].costs).map(k=>[k,sum(list,t=>t.costs[k])]));
  const paid=sum(list,t=>sum(t.cases,q=>sum(q.trials,h=>h.history.length)));
  const reference=sum(rows,t=>list.find(q=>q.code===t.code).cases.length?t.steps.length:0);
  assert.equal(costs.paid,costs.attempted+costs.repeated+paid+reference);
  return {costs,paid,reference,all:measure(all),initial:measure(all.filter(t=>t.level===1)),
    point:measure(all.filter(t=>t.point)),other:measure(all.filter(t=>!t.point)),
    projectable:measure(all.filter(t=>t.translated))};
}
export async function experiment(input,events,out,part,count){
  const {rows}=admitted(input),config=read(evidence+'U469a-protocol.json'),protocol=digest(config);
  const archive=read(evidence+'U462b-pairs.json.gz');
  assert.equal(digest(archive.list),archive.summary.proof);
  const list=[];
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz'),parent=archive.list.find(t=>t.code===code);
    assert.equal(row.hash,parent.hash);
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(row.hash,data.hash);assert.equal(digest(data.examples),data.digest);
      const slots=new Set(parent.requests.map(t=>t.i));
      const old=freeze(data.examples,slots,config.limits);
      assert.equal(digest(old),parent.proof);
      const requests=forecast(data.examples,slots,config.limits);
      const proof=digest(requests);
      const result=await validate(row,additional(row,parent,requests));
      save(path,{protocol,code,hash:row.hash,proof,requests,...result});
    }
    const r=read(path);
    assert.equal(r.protocol,protocol);assert.equal(r.code,code);assert.equal(r.hash,row.hash);
    assert.equal(digest(r.requests),r.proof);
    list.push(r);console.log(j,r.cases.length,r.costs.paid);
  }
  if(part<0){
    const summary={protocol,source:archive.summary.proof,proof:digest(list),...aggregate(rows,archive,list)};
    assert.equal(summary.all.methods.jointAll.win,archive.summary.all.methods.jointAll.win);
    save(evidence+'U469b-directions.json.gz',{summary,list});
    save(evidence+'U469b-directions.json',summary);
    console.log(summary.all.questions,summary.all.projectable,summary.all.any,JSON.stringify(summary.costs));
    for(const [k,t]of Object.entries(summary.all.methods))
      console.log(k,t.issued,t.win,t.required,t.distinct,t.other,t.firstPoint,JSON.stringify(t.peer));
  }
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  await experiment(input,events,out,Number(i),Number(n));
}
