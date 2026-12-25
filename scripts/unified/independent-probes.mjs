// Offline refutation. The paired stimulus is selected from the present
// options and the past. Neither the next action nor its result is read.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {dispatcher} from '../hid/native.mjs';
import {save,read,digest} from './harness.mjs';
import {bench,signature,pixels} from './interventions.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {scan,locus,move,key} from '../../src/gsa/factors/scene.mjs';
import {measure} from '../../src/gsa/factors/comparisons.mjs';

const file=(folder,m)=>join(folder,'independent',m.code+'.json.gz');
function count(x){
  let n=0;
  while(x){x&=x-1;n++}
  return n;
}
export function choices(x,previous){
  if(move(x.d)){
    return x.menu.filter(d=>move(d)&&d!==x.d&&d!==previous?.d)
      .map(d=>({action:d,distance:0}));
  }
  if(x.d!==6||!x.menu.includes(6))return [];
  const s=scan(decode(x.frame,x.w)),a=locus(s,x.xy);
  if(!a)return [];
  const last=previous?.xy&&locus(s,previous.xy);
  const {parts}=measure(s);
  const [p,q]=parts[s.objects.indexOf(a)];
  const candidates=[];
  for(const [j,t]of s.objects.entries()){
    if(t===a||t===last||key(t.point)===key(x.xy)||s.label(t.point)!==t)continue;
    const [u,v]=parts[j];
    candidates.push({action:6,point:{x:t.point[0],y:t.point[1]},distance:count(p^u)+count(q^v)});
  }
  return candidates;
}
function sampler(){
  let seed=1729;
  return (x,previous)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const list=choices(x,previous);
    if(!list.length)return;
    const best=Math.min(...list.map(t=>t.distance));
    const options=list.filter(t=>t.distance===best);
    const {distance,...action}=options[Math.floor(options.length*seed/4294967296)];
    return {action,distance,count:options.length,repeated:x.d===previous?.d&&String(x.xy)===String(previous?.xy)};
  };
}
function requests(source){
  const next=sampler(),items=new Map();
  let previous;
  for(const [index,x]of source.events.entries()){
    const ticket=next(x,previous);
    // Advancing replaces the image. Censor all such teacher outcomes.
    if(ticket&&!x.credit)items.set(index,ticket);
    previous=x.credit||typeof x.d!=='number'?undefined:x;
  }
  return items;
}
export function verify(m,source,result){
  assert.equal(result.hash,m.hash);
  assert.equal(digest(result.rows),result.proof);
  assert.equal(result.end,m.steps.at(-1).after);
  const scheduled=requests(source);
  assert.deepEqual(result.rows.map(t=>t.index),[...scheduled.keys()]);
  for(const r of result.rows){
    const from=r.index?source.events[r.index-1].ref:m.opening;
    assert.equal(from,r.from);assert.equal(from,r.restored);
    assert.deepEqual(scheduled.get(r.index),r.ticket);
    if(!r.credit){
      const x=source.events[r.index];
      const level=m.steps[r.index].level;
      assert.equal(r.after,digest({frame:decode(r.frame,x.w),level,levelsCompleted:level-1,
        state:r.state,availableActionIds:r.menu}));
    }
  }
  assert.equal(result.undo+result.reset+result.rebuild,result.rows.length);
  assert.equal(result.paid,m.steps.length+result.rows.length+result.attempted+result.repeated);
  return result;
}
export function independent(folder,m){
  return verify(m,recordAt(folder,m),read(file(folder,m)));
}
export async function probe(folder,m,make=dispatcher){
  const path=file(folder,m);
  if(existsSync(path))return independent(folder,m);
  const source=recordAt(folder,m),items=requests(source);
  const host=make(m.seed),{prefix,call,expected,restore,advance,costs}=bench(host,m);
  try{
    const rows=[];
    let start=0,s=await prefix(0);
    for(const [index,x] of source.events.entries()){
      const from=expected(index),ticket=items.get(index);
      assert.equal(signature(s),from);
      assert.equal(pixels(s),x.frame);
      if(ticket){
        const alt=await call(ticket.action),after=signature(alt);
        const credit=alt.levelsCompleted>s.levelsCompleted;
        const {state,restoration}=await restore(index,alt,credit,index===start);
        s=state;
        assert.equal(signature(s),from);
        rows.push({index,ticket,from,credit,after,restoration,restored:signature(s),
          state:alt.state,menu:alt.availableActionIds,...!credit&&{frame:pixels(alt)}});
      }
      s=await advance(index);
      if(x.credit)start=index+1;
    }
    const result=verify(m,source,{hash:m.hash,proof:digest(rows),rows,...costs,end:signature(s)});
    save(path,result);
    return result;
  }finally{host.close()}
}
export function audit(folder){
  const out=mentors.map(m=>{
    const {proof,rows,attempted,paid,reset,repeated,rebuild,undo}=independent(folder,m);
    return {code:m.code,proof,n:rows.length,attempted,paid,reset,repeated,rebuild,undo};
  });
  const totals={};
  for(const k of ['n','attempted','paid','reset','repeated','rebuild','undo'])totals[k]=out.reduce((n,t)=>n+t[k],0);
  return {records:out,hash:digest(out),totals};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,id=0,size=1]=process.argv.slice(2);
  if(id==='audit'){
    const report=audit(folder);
    if(process.argv[4])save(process.argv[4],report);
    console.log(report.hash,report.totals);
  }else for(const [j,m]of mentors.entries())if(j%Number(size)===Number(id)){
    try{
      const x=await probe(folder,m);
      console.log(m.code,x.rows.length,x.paid,x.rebuild);
    }catch(error){console.error(m.code,error);process.exitCode=1}
  }
}
