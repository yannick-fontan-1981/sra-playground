// Obtain the outcomes that cannot be read from the original trace.
// Reuse the same restoration and sole-follower check as U462.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {read,save,evidence,digest,sum,game} from './harness.mjs';
import {prediction} from './ending-timing.mjs';
import {validate} from './attempt-analogy.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const arms=['free','given'];
const modes=['unconditional','unique','specific','both','resolved'];
const word=ops=>ops.map(opKey).join(' ');
export function proposals(t,available){
  const proposed={};
  if(available>=2)for(const arm of arms)for(const k of modes){
    const r=prediction(t[arm],k);
    if(r)proposed[arm+'/'+k]=[r.b,r.a];
  }
  return proposed;
}
export function schedule(g,row,limits){
  assert.equal(g.hash,row.hash);
  const count=new Map(),first=new Map(),last=new Map();
  for(const [i,x]of row.steps.entries()){
    if(!first.has(x.level))first.set(x.level,i);
    last.set(x.level,i);count.set(i,i-first.get(x.level));
  }
  return g.history.filter(t=>t.free||t.given).map(t=>{
    const {i}=t,level=row.steps[i].level;
    assert.equal(t.level,level);
    const available=limits[level-1]-count.get(i);
    return {i,level,available,proposed:proposals(t,available),remaining:last.get(level)-i+1};
  });
}
export function decision(q,t,u,lookup,arm,k){
  const agree=t.verdict[arm][k];
  if(!agree)return;
  if(q.available<2)return {budget:false};
  const ops=q.proposed[arm+'/'+k],id=word(ops),r=lookup.get(id);
  assert(r);
  const a=r.history[0],b=r.history[1];
  const step=u.steps[q.i],known=agree.same;
  const ordinary=Number.isInteger(step.action)&&step.action>=1&&step.action<=6;
  if(agree.initial)assert.equal(a.after,step.after);
  if(known){
    assert.equal(b.after,u.steps[q.i+1].after);
    assert.equal(!!r.win,!!agree.win);
  }
  const early=r.win&&r.history.length===1,second=r.win&&!early;
  const required=second&&!lookup.get(word(ops.slice(1))).win;
  const shorter=r.win&&q.remaining>r.history.length;
  return {budget:true,id,ordinary,known,initial:agree.initial,won:r.win,early,second,required,shorter,
    reduction:shorter?q.remaining-r.history.length:0,reference:q.remaining<=2,
    sameStart:a.after===step.after,novel:second&&!known,novelState:second&&a.after!==step.after,
    failed:!r.win&&q.remaining<=2,blocked:!r.win&&!b,
    receipt:r.win?r.history.at(-1).after:undefined};
}
export function label(g,h,row){
  const previous=new Map(h.history.map(t=>[t.i,t]));
  return g.requests.map(q=>{
    const t=previous.get(q.i),r=g.cases.find(u=>u.i===q.i);
    const lookup=new Map((r?.trials??[]).map(t=>[t.id,t]));
    const methods={};
    for(const arm of arms)for(const k of modes){
      const v=decision(q,t,row,lookup,arm,k);
      if(v)methods[arm+'/'+k]=v;
    }
    return {code:g.code,i:q.i,level:q.level,remaining:q.remaining,methods};
  });
}
export function score(rows,key){
  const present=rows.filter(t=>t.methods[key]);
  const a=present.map(t=>({...t.methods[key],code:t.code,i:t.i,level:t.level,remaining:t.remaining})).filter(t=>t.budget);
  const count=f=>a.filter(f).length;
  const unique=(r,f)=>new Set(r.map(f)).size;
  const won=a.filter(t=>t.won),short=won.filter(t=>t.shorter);
  const fields='ordinary known initial won early second required shorter reference sameStart novel novelState failed blocked'.split(' ');
  return {n:present.length,tried:a.length,...Object.fromEntries(fields.map(k=>[k,count(t=>t[k])])),
    games:unique(won,t=>t.code),levels:unique(won,t=>t.code+'/'+t.level),
    earlyGames:unique(short,t=>t.code),earlyLevels:unique(short,t=>t.code+'/'+t.level),
    earliest:sum(Object.values(Object.groupBy(short,t=>t.code+'/'+t.level)),q=>Math.max(...q.map(t=>t.reduction))),
    useful:count(t=>t.required&&t.shorter),ordinaryUseful:count(t=>t.required&&t.shorter&&t.ordinary),
    newPair:count(t=>t.required&&t.novel),intermediate:count(t=>t.reference&&t.second),
    missedImmediate:count(t=>t.failed&&t.reference&&t.ordinary&&t.initial&&t.remaining===1),recovered:count(t=>t.won&&!t.reference)};
}
export function summarize(records){
  const methods={};
  for(const arm of arms)for(const k of modes)methods[arm+'/'+k]=score(records,arm+'/'+k);
  const pair=records.flatMap(t=>{
    const used=new Map();
    for(const r of Object.values(t.methods))if(r.budget)used.set(r.id,r);
    return [...used.values()].map(r=>({...r,code:t.code,level:t.level,i:t.i}));
  });
  const won=pair.filter(t=>t.won),short=won.filter(t=>t.required&&t.shorter);
  return {asked:records.length,pairs:pair.length,won:won.length,short:short.length,
    earlyGames:new Set(short.map(t=>t.code)).size,earlyLevels:new Set(short.map(t=>t.code+'/'+t.level)).size,
    methods};
}
export async function experiment(input,out,part,count){
  const {rows}=admitted(input),protocol=digest(read(evidence+'U464a-protocol.json'));
  const archive=read(evidence+'U463b-timing.json.gz');
  assert.equal(digest(archive.list.map(({cpu,...g})=>g)),archive.summary.proof);
  const list=[],records=[];
  const order=rows.map((row,j)=>({j,row,g:archive.list.find(t=>t.code===row.code)}));
  order.sort((a,b)=>b.g.history.length-a.g.history.length);
  for(const {row,j,g}of order){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz');
    const requests=schedule(g,row,game.get(code).budgets),root=digest(requests);
    if(!existsSync(path)){
      assert(part>=0);
      const result=await validate(row,requests);
      save(path,{protocol,code,hash:row.hash,root,requests,...result});
    }
    const r=read(path);
    assert.equal(r.protocol,protocol);assert.equal(r.code,code);assert.equal(r.hash,row.hash);
    assert.equal(r.root,root);assert.equal(digest(r.requests),root);
    records.push(...label(r,g,row));list.push(r);
    console.log(j,r.cases.length,r.costs.paid);
  }
  if(part<0){
    const costs=Object.fromEntries(Object.keys(list[0].costs).map(k=>[k,sum(list,t=>t.costs[k])]));
    const paid=sum(list,t=>sum(t.cases,q=>sum(q.trials,h=>h.history.length)));
    const reference=sum(rows,t=>list.find(q=>q.code===t.code).cases.length?t.steps.length:0);
    assert.equal(costs.paid,costs.attempted+costs.repeated+paid+reference);
    const summary={protocol,source:archive.summary.proof,proof:digest(list),measures:digest(records),
      costs,paid,reference,...summarize(records)};
    for(const [name,q]of Object.entries(summary.methods)){
      const [arm,k]=name.split('/');
      assert.equal(q.n,archive.summary.all[arm][k].issued);
    }
    save(evidence+'U464b-replay.json.gz',{summary,list,records});
    save(evidence+'U464b-replay.json',summary);
    console.log(JSON.stringify(costs));
    for(const [key,t]of Object.entries(summary.methods))
      console.log(key,t.n,t.tried,t.second,t.required,t.shorter,t.useful,t.newPair,t.recovered,t.levels);
  }
}
if(import.meta.main){
  const [input,out,i,n]=process.argv.slice(2);
  await experiment(input,out,Number(i),Number(n));
}
