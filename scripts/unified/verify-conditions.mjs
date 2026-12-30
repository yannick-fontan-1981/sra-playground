// Every unique, testable recommendation produced in the development
// record is included. Codes and verified hashes stay in the examiner.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {digest,read,save,evidence,sum,game} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {runPath} from './branch-tests.mjs';
import {decision,record} from './decision-conditions.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';
import {fitEnds} from '../../src/gsa/factors/required-observations.mjs';
const command=t=>({action:t.d,...t.p&&{point:{x:t.p[0],y:t.p[1]}}});
const input=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const filters={sure:1,enabled:2};
export function select(rows,events){
  const memory=new CreditedRelations(),requests=[];
  const asked=new Map(events.filter(t=>t.suggest||t.proposal).map(t=>[t.i,t]));
  if(!asked.size)return [];
  let prior,s=scan(rows[0].view),fit=fitEnds([]);
  for(const [i,t]of rows.entries()){
    const q=asked.get(i);
    const selection=q&&decision(s,t.menu,memory,fit,prior);
    const c=input(t);
    if(q){
      const {episodes,credit,click,i:index,...old}=q;
      assert.equal(episodes,memory.episodes.length);
      assert.equal(t.credit,credit);assert.equal(!!c.p,click);
      assert.deepEqual(record(selection,c),old);
      for(const [field,flag]of Object.entries(filters)){
        const choices=selection.candidates.filter((_,j)=>selection.scores[j].flags&flag);
        if(choices.length!==1)continue;
        const a=choices[0];
        if(flag===2)assert(prior);
        requests.push({field,i,a,selected:sameCommand(a,c),witness:prior?i-1:null});
      }
    }
    if(i===Math.max(...asked.keys()))break;
    const n=scan(rows[i+1].view);
    if(!Number.isInteger(c.d)||c.d<1||c.d>6){memory.restart();prior=undefined}
    else{
      prior=t.credit?undefined:{action:c,read:memory.read(s)};
      memory.advance(s,c,n,t.credit);
      if(t.credit)fit=fitEnds(memory.episodes);
    }
    s=n;
  }
  return requests;
}
export async function evaluate(row,rows,requests){
  const schedule=new Map();
  function include(i,a){
    if(i==null)return;
    if(!schedule.has(i))schedule.set(i,new Map());
    schedule.get(i).set(opKey(a),a);
  }
  for(const v of requests){include(v.i,v.a);include(v.witness,v.a)}
  let controls=0,paid=0;
  const outcomes=new Map(),index=(i,a)=>i+'@'+opKey(a);
  if(!requests.length)return {controls,paid,results:[],costs:{}};
  const {costs}=await runPath(row,row.steps,async({i,step,state,branch})=>{
    const ask=schedule.get(i);
    if(!ask)return;
    const t=rows[i];
    assert.deepEqual(t.view,state.frame);
    const used=row.steps.slice(0,i).filter(e=>e.level===step.level).length;
    assert(used<game.get(row.code).budgets[step.level-1]);
    for(const a of ask.values()){
      if(!state.availableActionIds.includes(a.d))continue;
      controls++;
      let outcome=Number(t.credit),receipt=step.after;
      if(!sameCommand(input(t),a)){
        const result=await branch([command(a)],(_,credit)=>Number(credit));
        assert.equal(result.history.length,1);
        const f=result.history[0];
        assert.equal(f.before,result.restored);
        paid++;outcome=f.effect;receipt=f.after;
      }
      outcomes.set(index(i,a),{outcome,receipt});
    }
  });
  const results=requests.map(({field,i,a,selected,witness})=>{
    const then=outcomes.get(index(i,a)),before=witness==null?undefined:outcomes.get(index(witness,a));
    assert(then);
    return {field,i,selected,cmd:command(a),reference:Number(rows[i].credit),...then,
      prior:before?.outcome??null,control:before?.receipt??null};
  });
  return {controls,paid,costs,results};
}
export function summarize(list){
  const groups={};
  for(const field of Object.keys(filters)){
    const data=list.flatMap(t=>t.results.filter(v=>v.field===field));
    const counts=rows=>{
      const seen=rows.filter(t=>t.prior!=null);
      const f=(a,b)=>seen.filter(t=>t.prior===a&&t.outcome===b).length;
      return {tested:rows.length,credit:sum(rows,t=>t.outcome),original:sum(rows,t=>t.reference),
        gained:sum(rows,t=>+(t.outcome>t.reference)),lost:sum(rows,t=>+(t.outcome<t.reference)),
        prepared:f(0,1),already:f(1,1),hindered:f(1,0),neither:f(0,0),unknown:rows.length-seen.length};
    };
    groups[field]={all:counts(data),same:counts(data.filter(t=>t.selected)),other:counts(data.filter(t=>!t.selected))};
  }
  return {groups,costs:Object.fromEntries(['paid','repeated','undo','reset','rebuild','attempted'].map(k=>[k,sum(list,t=>t.costs[k]??0)])),
    paid:sum(list,t=>t.paid),controls:sum(list,t=>t.controls),replayed:list.filter(t=>t.results.length).length};
}
export async function run(input,cache,out,index=0,count=1){
  const prior=read(evidence+'U449d-prospects.json.gz'),protocol=digest(read(evidence+'U449e-protocol.json'));
  assert.equal(digest(prior.records),prior.summary.proof);
  const {rows}=admitted(input);
  const list=[];
  for(const [j,row]of rows.entries()){
    const {code}=row,path=join(out,code+'.json.gz');
    if(index>=0&&j%count!==index)continue;
    const original=prior.records.find(t=>t.code===code),root=digest(original);
    if(!existsSync(path)){
      assert(index>=0,'missing result for one of the admitted games');
      const batch=read(join(cache,code+'.json.gz'));
      assert.equal(original.input,digest(batch.examples));assert.equal(batch.hash,row.hash);
      const requests=select(batch.examples,original.events);
      const answer=await evaluate(row,batch.examples,requests);
      save(path,{code,protocol,root,hash:row.hash,...answer});
      console.log(j,requests.length,answer.controls,answer.paid);
    }
    const record=read(path);
    assert.equal(record.root,root);assert.equal(record.protocol,protocol);assert.equal(record.hash,row.hash);
    list.push(record);
  }
  if(index<0){
    const summary={protocol,proof:digest(list),...summarize(list)};
    for(const [k,n]of [['sure','suggest'],['enabled','proposal']])
      assert.equal(summary.groups[k].all.tested,sum(prior.records,t=>t.events.filter(v=>v[n]).length));
    assert.equal(summary.costs.paid,summary.costs.repeated+summary.paid+summary.costs.attempted+
      sum(rows,row=>list.find(t=>t.code===row.code).results.length?row.steps.length:0));
    save(evidence+'U449f-native.json.gz',{list,summary});
    save(evidence+'U449f-native.json',summary);
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,cache,out,index,count]=process.argv.slice(2);
  await run(input,cache,out,Number(index),Number(count));
}
