import assert from 'node:assert/strict';
import {digest,read,evidence,save,sum} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {plan} from './compare-focus.mjs';
import {generator} from './swap-contexts.mjs';
import {indices,encoded,sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {orbit} from '../../src/gsa/factors/input-orbit.mjs';
import {interventions,sharedContexts} from '../../src/gsa/factors/shared-conditions.mjs';
import {squares} from '../../src/gsa/factors/joint-conditions.mjs';
import {enquiry} from '../../src/gsa/factors/burst-inquiry.mjs';

const styles={base:['ordinary','ordered'],aim:['priority','ordered'],wrong:['other','ordered'],
  blind:['ordinary','uniform'],diverse:['ordinary','fixed'],both:['priority','fixed'],
  misplaced:['other','fixed'],responsive:['priority','adaptive']};
const rounded=x=>Math.round(1e6*x)/1e6;
// Assemble the examiner's response table. Return a read closure to each
// trial. The candidate side only receives priority indices and paid answers.
function prepare(f,a,b,nodes,generate,budget){
  const choices=sharedContexts(a,b,generate),pairs=[...squares(choices,generate)];
  const {ids,priority,other}=plan(a,b,nodes,pairs,choices);
  const width=nodes.length,size=width*pairs.length;
  const signals=new Int32Array(size),codes=new Map();
  const catalogue=({inputs,pairs})=>{
    const cells=[];
    for(const i of inputs)for(const j of pairs){
      cells.push(j*width+i);
      if(cells.length===budget)return cells;
    }
    return cells;
  };
  const schedules={ordinary:catalogue({inputs:indices(width),pairs:indices(pairs.length)}),
    priority:catalogue(priority),other:catalogue(other)};
  let count=0;
  for(const [i,t]of nodes.entries()){
    if(!pairs.length)break;
    const x=t.values,before=derive(f,x,a);
    assert(before&&same(before,derive(f,x,b)));
    const first=choices.map(c=>{
      const u=derive(f,x,c.left),v=derive(f,x,c.right);
      if(!u||!v)return;
      assert(same(u,v));return u;
    });
    for(const [j,c]of pairs.entries()){
      const u=first[ids[j][0]],v=first[ids[j][1]];
      if(!u||!v)continue;
      const y=derive(f,x,c.both.left),z=derive(f,x,c.both.right);
      if(!y||!z)continue;
      const k=j*width+i;
      if(!same(y,z)){signals[k]=-1;count++;continue}
      const key=encoded([before,u,v,y]);
      if(!codes.has(key))codes.set(key,codes.size+2);
      signals[k]=same(u,before)&&same(v,before)&&same(y,before)?1:codes.get(key);
    }
  }
  return {count,size,schedules,width,ids,signals};
}
function experiment(p,bank,name,seed){
  const [from,style]=styles[name],priority=bank.schedules[from];
  const budget=p.budgets.at(-1),bills=new Map(),paid=[];
  let cost=0;
  function read(at){
    const i=at%bank.width,j=Math.floor(at/bank.width);
    let s=bills.get(i);
    if(!s){s=new Set();bills.set(i,s);cost+=2}
    for(const k of bank.ids[j])if(!s.has(k)){s.add(k);cost+=2}
    cost+=2;paid.push(cost);
    const answer=bank.signals[at];
    return {distinct:answer===-1,active:answer>1,signature:answer>1?answer:undefined};
  }
  const r=enquiry({size:bank.size,priority,random:generator(seed),read,budget,style});
  assert.equal(r.count,paid.length);
  return {rank:r.first??null,resumed:r.resumed,cost:p.budgets.map(k=>paid[Math.min(k,paid.length)-1]??0)};
}
function one(p,bank,q,index){
  assert.equal(bank.count,q.count);assert.equal(bank.size,q.capacity);
  const trials={};
  for(const [name,[,style]]of Object.entries(styles)){
    const n=!q.capacity||style==='ordered'?1:p.seeds;
    trials[name]=indices(n).map(seed=>experiment(p,bank,name,(p.start+Math.imul(index+1,104729)+Math.imul(seed+1,65537))>>>0));
  }
  for(const [k,label]of [['base','inputs'],['aim','guidedInput']]){
    assert.equal(trials[k][0].rank,q.tested[label].first?.rank??null);
    assert.deepEqual(trials[k][0].cost,q.tested[label].costs);
  }
  return {j:q.j,rule:q.rule,can:!!q.count,neededInput:q.neededInput,trials};
}
function summary(rows,p){
  const stats=values=>({mean:rounded(sum(values)/values.length),min:Math.min(...values),max:Math.max(...values)});
  return {cases:rows.length,can:rows.filter(t=>t.can).length,trials:p.budgets.map((budget,j)=>{
    const reports={};
    const totals={};
    for(const k of Object.keys(styles)){
      const trials=indices(p.seeds).map(seed=>{
        let hit=0,needed=0,gain=0,loss=0,calls=0;
        for(const t of rows){
          const list=t.trials[k],r=list[seed%list.length];
          const ok=r.rank!=null&&r.rank<=budget;
          const b=t.trials.aim[0].rank,prior=b!=null&&b<=budget;
          hit+=Number(ok);needed+=Number(ok&&t.neededInput);
          gain+=Number(ok&&!prior);loss+=Number(!ok&&prior);calls+=r.cost[j];
        }
        return {hit,gain,loss,calls,needed};
      });
      totals[k]=trials.map(t=>t.hit);
      reports[k]=Object.fromEntries(Object.keys(trials[0]).map(key=>[key,stats(trials.map(t=>t[key]))]));
    }
    const {base,aim,both,diverse}=totals;
    const interaction=stats(indices(p.seeds).map(i=>both[i]-aim[i]-diverse[i]+base[i]));
    return {budget,interaction,reports};
  })};
}
export function main(){
  const p=read(evidence+'U489a-protocol.json'),book=subjects();
  const old=read(evidence+'U488b-focus.json.gz'),data=read(evidence+'U456b-interactions.json.gz');
  assert.equal(digest(old.records),old.summary.proof);
  assert.equal(data.summary.source,digest(book.map(t=>[t.id,t.contract,t.samples])));
  assert.equal(digest(data.records),data.summary.proof);
  let index=0;
  const records=old.records.map(({id,formula,queries},i)=>{
    assert.equal(id,book[i].id);
    const output=[];
    for(const [j,t]of data.records[i].anchors.entries()){
      const list=queries.filter(q=>q.j===j);
      if(!list.length)continue;
      const {nodes,stop}=orbit(formula,book[i].samples,j,t.values,p.limits);
      assert.equal(stop,'closed');
      for(const q of list){
        const gen=interventions(formula,book[i].samples,j);
        const bank=prepare(formula,t.rules[0],t.rules[q.rule],nodes,gen,p.budgets.at(-1));
        output.push(one(p,bank,q,index++));
      }
    }
    return {id,formula,output};
  });
  const entries=records.flatMap(t=>t.output);
  const formulas=[...new Set(records.filter(t=>t.output.some(q=>q.can)).map(t=>t.formula))];
  const result={protocol:digest(p),parent:old.summary.proof,proof:digest(records),
    all:summary(entries,p),initial:summary(records.filter(t=>Number(t.id.slice(1))<=207).flatMap(t=>t.output),p),
    functions:Object.fromEntries(formulas.map(f=>[f,summary(records.filter(t=>t.formula===f).flatMap(t=>t.output),p)]))};
  assert.equal(result.all.cases,old.summary.all.cases);
  if(process.argv.includes('--save')){
    save(evidence+'U489b-diversity.json',result);
    save(evidence+'U489b-diversity.json.gz',{result,records});
  }
  for(const t of result.all.trials)console.log(t.budget,t.interaction,
    Object.fromEntries(Object.entries(t.reports).map(([k,v])=>[k,[v.hit.mean,v.calls.mean]])));
}
if(import.meta.main)main();
