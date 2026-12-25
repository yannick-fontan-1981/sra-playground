import {join} from 'node:path';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,read,digest,evidence,sum} from './harness.mjs';
import {mentors} from './distill-records.mjs';
import {readProbes,candidate,consequence} from './precedence-probes.mjs';
import {present} from './teach-permission.mjs';
import {balanced,induce,checkTree,predict} from '../../src/gsa/factors/induction.mjs';
import {Experience,compareFutures,contextTerms,schemes,profile,difference,preference,checkOrder} from '../../src/gsa/factors/orders.mjs';

export function extract(folder,m){
  const file=join(folder,'prospects',m.code+'.json.gz');
  if(existsSync(file)){
    const t=read(file);
    assert.equal(t.hash,m.hash);
    assert.equal(t.proof,digest([t.rows,t.history]));
    return t;
  }
  const sources=['precedence','repeat'].map(k=>readProbes(folder,m,k));
  const {events}=sources[0].source,plain=present(),altered=present(2),profiles=new Map();
  let tested=0;
  const examples=new Set(),rows=[];
  function project(x,w){
    if(profiles.has(x))return profiles.get(x);
    const r=profile(plain.parse(x,w));
    if(profiles.size%17===0){
      assert.deepEqual(profile(altered.parse(x,w)),r);
      tested++;
    }
    profiles.set(x,r);
    return r;
  }
  const history=[],initial=[];
  let stack=[];
  for(const [i,x]of events.entries()){
    const op=typeof x.d==='number'?(x.d===6?'point':x.d===5?'act':'move'):x.d;
    if(!i||events[i-1].credit)stack=[];
    initial.push(i===0||events[i-1].credit?i:initial.at(-1));
    if(x.credit){history.push({op,credit:true});continue}
    const a=events[i+1];
    if(op==='undo'||op==='reset'){
      const rollback=op==='undo'?stack.pop():initial[i];
      if(op==='reset')stack=[];
      history.push({op,exact:events[rollback]?.frame===a.frame});
      continue;
    }
    stack.push(i);
    const stop=consequence(m,sources[0].source,{index:i,frame:a.frame,after:x.ref})!=='continue';
    const next=project(a.frame,x.w);
    history.push({op,stop,delta:difference(next,project(x.frame,x.w))});
  }
  for(const [k,{rows:list,source}]of sources.entries()){
    for(const q of list){
      const i=q.index,x=events[i],a=events[i+1];
      if(x.credit||q.credit||q.same||a.frame===q.frame)continue;
      const id=i+'|'+q.frame;
      if(examples.has(id))continue;
      examples.add(id);
      const other=events[candidate(events,i,k?'repeat':'precedence')];
      const both=a.frame!==x.frame&&q.frame!==x.frame;
      const stopped=consequence(m,source,q)!=='continue';
      const kind=history[i].stop?'loss':stopped?'stop':both?'contrast':a.frame===x.frame?'omission':'idle';
      const answer=project(a.frame,x.w),control=project(q.frame,x.w),before=project(x.frame,x.w);
      const motion=z=>z.d===6?'point':z.d===5?'act':'move';
      rows.push({i,k,kind,op:motion(x),same:motion(other)===motion(x),
        pair:difference(answer,control),actual:difference(answer,before),alternative:difference(control,before)});
    }
  }
  const record={hash:m.hash,controls:sources.map(t=>t.proof),tested,frames:profiles.size,rows,history,proof:digest([rows,history])};
  save(file,record);
  return record;
}

const names=[...Object.keys(schemes),'combined'];
const sumBy=(xs,kind)=>xs.reduce((a,b)=>a+b[kind],0);
const stats=()=>({n:0,wins:0,ties:0,errors:0,correct:0});
const quant=x=>Number(x.toFixed(6));
const series=rs=>({n:rs.length,...Object.fromEntries(names.map(k=>[k,stats()]))});
export function evaluate(rows,models){
  const output=series(rows);
  for(const r of rows){
    const pred=preference(models,r.pair);
    for(const k of names){
      const t=output[k],v=pred[k];
      t.n++;
      if(v>1e-10)t.wins++;
      else if(v< -1e-10)t.errors++;
      else t.ties++;
      t.correct=t.wins+t.ties*.5;
    }
  }
  return output;
}
export function train(records,filter=x=>x.kind==='contrast',settings={}){
  const samples={};
  for(const [code,x] of Object.entries(records)){
    const rows=x.rows.filter(filter);
    samples[code]=Object.fromEntries(Object.keys(schemes).map(k=>[k,
      balanced(rows.map(t=>({yes:[t.pair[k][0]],no:[t.pair[k][1]]})))]));
  }
  return read(evidence+'U83-analogy.json.gz').folds.map(({test,donors})=>{
    assert(donors.every(t=>!test.includes(t)));
    const models={};
    for(const [k,vocabulary]of Object.entries(schemes)){
      const baskets=donors.map(c=>samples[c][k]).filter(list=>list.length);
      models[k]=induce(baskets,{vocabulary,...settings});
    }
    checkOrder(models);
    return {donors,test,models,hash:digest(models)};
  });
}
const criteria={
  all:x=>true,identical:x=>x.same,earlier:x=>x.k===0,later:x=>x.k===1,
  point:x=>x.op==='point'&&x.same,move:x=>x.op==='move'&&x.same,act:x=>x.op==='act'&&x.same
};
export function overview(records,folds,subset=x=>x.kind==='contrast'){
  const results={};
  for(const f of folds){
    for(const c of f.test)if(records[c]){
      assert(!results[c]&&!f.donors.includes(c));
      const rows=records[c].rows.filter(subset);
      results[c]=Object.fromEntries(Object.entries(criteria).map(([k,check])=>[k,evaluate(rows.filter(check),f.models)]));
    }
  }
  assert.equal(Object.keys(results).length,mentors.length);
  const totals={};
  for(const k of Object.keys(criteria)){
    const rows=Object.values(results).map(o=>o[k]).filter(t=>t.n);
    const t=totals[k]={n:sumBy(rows,'n'),worlds:rows.length};
    for(const name of names){
      const list=rows.map(t=>t[name]);
      const a=Object.fromEntries(Object.keys(stats()).map(field=>[field,sumBy(list,field)]));
      const macro=t.worlds?quant(sum(list,x=>x.correct/x.n)/t.worlds):null;
      t[name]={...a,micro:a.n?quant(a.correct/a.n):null,macro,
        better:list.filter(x=>x.wins>x.errors).length,worse:list.filter(x=>x.wins<x.errors).length};
    }
  }
  return {totals,results};
}
export function remember(r,scope='both'){
  const e=new Experience();
  const byStep=new Map(),queries=[];
  for(const t of r.rows)if(t.kind==='contrast'){
    if(!byStep.has(t.i))byStep.set(t.i,[]);
    byStep.get(t.i).push(t);
  }
  let before=true;
  const blank=new Experience();
  for(const [i,d]of r.history.entries()){
    for(const t of byStep.get(i)??[]){
      assert.deepEqual(t.actual,d.delta);
      const state=scope==='both'?e:{...blank,...scope==='success'?{success:e.success}:scope==='recent'?{recent:e.recent}:{}};
      const x=compareFutures(state,t.actual,t.alternative);
      queries.push({...t,...x,opening:before});
    }
    if(d.credit)before=false;
    e.receive(d);
  }
  return queries;
}
function rank(tree,sample){
  const [yes,no]=sample.order;
  return predict(tree,yes,undefined,contextTerms)-predict(tree,no,undefined,contextTerms);
}
export function contextual(data,folds,filter=t=>true){
  return folds.map(({test,donors})=>{
    const baskets=donors.map(c=>balanced(data[c].filter(filter).map(x=>({yes:[x.order[0]],no:[x.order[1]]}))));
    const model=induce(baskets.filter(t=>t.length),{vocabulary:contextTerms});
    checkTree(model,contextTerms);
    return {donors,test,model,hash:digest(model)};
  });
}
export function describe(folds,data,filter=t=>true){
  const table={};
  for(const {model,test}of folds)for(const code of test)if(data[code]){
    const sample=data[code].filter(filter);
    const row=table[code]={n:sample.length};
    for(const [k,f] of Object.entries({historical:t=>t.historical,live:t=>t.live,context:t=>rank(model,t)})){
      const results=sample.map(f);
      const wins=results.filter(t=>t>1e-10).length,errors=results.filter(t=>t< -1e-10).length;
      row[k]={wins,errors,correct:(wins-errors+sample.length)/2};
    }
  }
  const rows=Object.values(table).filter(t=>t.n),worlds=rows.length,n=sumBy(rows,'n');
  const totals={worlds,n};
  for(const k of ['historical','live','context']){
    const wins=sum(rows,t=>t[k].wins),errors=sum(rows,t=>t[k].errors);
    totals[k]={wins,errors,ties:n-wins-errors,better:rows.filter(t=>t[k].wins>t[k].errors).length,worse:rows.filter(t=>t[k].wins<t[k].errors).length,
      micro:n?quant((n+wins-errors)/(2*n)):null,macro:worlds?quant(sum(rows,t=>t[k].correct/t.n)/worlds):null};
  }
  return {totals,table};
}
const location=evidence+'U103-preferences.json.gz';
const scale=t=>Object.values(t).reduce((a,p)=>a+p.reduce((n,m)=>{
  while(m){n++;m&=m-1}
  return n;
},0),0);
const subgroups={
  all:t=>true,same:t=>t.same,point:t=>t.same&&t.op==='point',move:t=>t.same&&t.op==='move',
  first:t=>t.opening,next:t=>!t.opening,early:t=>!t.k,repeat:t=>t.k===1,
  equal:t=>scale(t.actual)===scale(t.alternative),
  similar:t=>Math.abs(scale(t.actual)-scale(t.alternative))<=2
};
function chronological(records,scope){
  const data=Object.fromEntries(Object.entries(records).map(([code,r])=>[code,remember(r,scope)]));
  const refs=read(evidence+'U83-analogy.json.gz').folds;
  const models=contextual(data,refs);
  const result=describe(models,data);
  const summary=Object.fromEntries(Object.entries(subgroups).map(([name,filter])=>
    [name,describe(models,data,filter).totals]));
  const transfers=[0,1].map(k=>{
    const fold=contextual(data,refs,t=>t.k===k);
    return {trainedOn:k,proof:digest(fold),...describe(fold,data,t=>t.k!==k).totals};
  });
  return {models,summary,transfers,perWorld:result.table};
}
export function compile(records){
  const folds=train(records);
  const base=overview(records,folds);
  const experiments={};
  for(const scope of ['empty','success','recent','both'])experiments[scope]=chronological(records,scope);
  const table=Object.values(records);
  const history=table.flatMap(t=>t.history);
  const exposure={tested:table.length,images:sumBy(table,'frames'),rotated:sumBy(table,'tested'),
    gestures:history.length,advanced:history.filter(t=>t.credit).length,undo:history.filter(t=>t.op==='undo').length,
    reset:history.filter(t=>t.op==='reset').length,exact:history.filter(t=>t.exact===true).length};
  return {records,hash:digest(records),exposure,folds,base,experiments};
}
export function validate(study){
  const {records,hash}=study;
  assert.equal(hash,digest(records));
  assert.equal(Object.keys(records).length,mentors.length);
  for(const m of mentors){
    const r=records[m.code];
    assert.equal(m.hash,r.hash);
    assert.equal(r.proof,digest([r.rows,r.history]));
    assert.equal(r.history.length,m.steps.length);
    assert.equal(r.history.filter(t=>t.credit).length,m.levels);
    for(const t of r.rows){
      assert([0,1].includes(t.k));
      assert.deepEqual(t.actual,r.history[t.i].delta);
      for(const d of [t.pair,t.actual,t.alternative]){
        for(const [k,names]of Object.entries(schemes)){
          const [x,y]=d[k];
          assert([x,y].every(n=>Number.isInteger(n)&&n>=0&&n<2**names.length));
          assert.equal(x&y,0);
        }
      }
    }
  }
  assert.deepEqual(compile(records),study);
  return study;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,file=location]=process.argv.slice(2),show=dir==='--show';
  const study=validate(show?read(file):compile(Object.fromEntries(mentors.map(m=>[m.code,extract(dir,m)]))));
  if(!show)save(file,study);
  console.log(study.exposure,study.base.totals.all.combined);
  for(const [k,x] of Object.entries(study.experiments))console.log(k,x.summary.all.context,x.summary.equal.context);
}
