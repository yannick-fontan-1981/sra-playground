// Did a predicted local effect matter to the objective of the plan?
// Development examiner only. Outcomes are never fed to the pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {admitted} from './observed-repertoire.mjs';
import {signature,bench} from './interventions.mjs';
import {read,save,digest} from './harness.mjs';
import {aggregate,subset} from './condition-admissions.mjs';

const path='docs/unified/evidence/';
const op=t=>[t.action,t.point?.x??null,t.point?.y??null].join('/');
export function comparator(steps,i){
  const now=steps[i];
  for(let j=i-1;j>=0&&steps[j].level===now.level;j--){
    const t=steps[j];
    if(typeof t.action!=='number')break;
    if(op(now)!==op(t)&&!!now.point===!!t.point)return j;
  }
}
export function cases(rows){
  const output=[],seen=new Set();
  for(const tag of ['U597b','U597c']){
    const v=read(path+tag+'-conditions.json.gz');
    assert.deepEqual(aggregate(v.data),v.summary);
    assert.deepEqual(v.data.map(t=>t.code),subset(v.part));
    for(const t of v.data){
      const r=rows.find(x=>x.code===t.code);
      assert(r&&r.hash===t.hash&&!seen.has(t.code));seen.add(t.code);
      for(const [i,x]of t.results.entries()){
        if(!x.request||typeof x.answers.single.value!=='boolean')continue;
        const end=r.steps.findIndex((s,j)=>j>i&&s.level!==r.steps[i].level);
        const stop=end<0?r.steps.length:end;
        output.push({code:t.code,index:i,level:r.steps[i].level,stop,ref:comparator(r.steps,i),
          effect:x.name,predicted:x.answers.single.value,actual:x.actual,
          host:r.steps.slice(i,stop).some(c=>typeof c.action!=='number')});
      }
    }
  }
  assert.equal(rows.length,seen.size);
  return output;
}

// Branches deliberately keep the entire recorded suffix fixed. Even
// exact public equality after one gesture does not justify a shortcut.
export async function suffix(b,r,t,kind){
  const before=await b.prefix(t.index);
  const proof=signature(before);
  assert.equal(proof,b.expected(t.index));
  let state=before,count=0,first,aligned,span=[];
  for(let i=t.index;i<t.stop;i++){
    let action=r.steps[i];
    if(i===t.index){
      if(kind==='omit')continue;
      if(kind==='repeat')action=r.steps[t.ref];
    }
    if(typeof action.action!=='number'||!state.availableActionIds.includes(action.action))
      return {proof,count,reason:'unlicensed',first,aligned,sequence:digest(span)};
    state=kind==='original'?await b.advance(i):await b.call(action);
    count++;
    const stamp=signature(state);
    span.push(stamp);
    if(i===t.index)first={changed:stamp!==proof,after:stamp};
    if(stamp===r.steps[i].after&&aligned==null)aligned=i-t.index;
    if(state.levelsCompleted>before.levelsCompleted||state.state==='GAME_OVER')break;
  }
  const reason=state.levelsCompleted>before.levelsCompleted?'credit':state.state==='GAME_OVER'?'stopped':'open';
  return {proof,count,reason,first,aligned,sequence:digest(span)};
}

export function summarize(items){
  const summary={};
  for(const t of items){
    const m=summary[String(t.predicted)]??={selected:0,skipped:0,missing:0,judged:0,
      correct:0,changed:0,omit:0,omitWon:0,repeat:0,repeatWon:0,equalWon:0,earlyReturn:0,
      samePictureLost:0,shorter:0,original:0};
    m.selected++;
    if(!t.original){m.skipped++;continue}
    m.original++;
    assert.equal(t.original.reason,'credit');assert.equal(t.original.count,t.stop-t.index);
    if(t.actual==null)m.missing++;
    else{m.judged++;m.correct+=+(t.predicted===t.actual)}
    m.changed+=+t.original.first.changed;
    for(const k of ['omit','repeat']){
      const alt=t[k];
      if(!alt)continue;
      assert.equal(t.original.proof,alt.proof);
      if(alt.reason==='unlicensed')continue;
      assert(alt.count<=t.original.count-(k==='omit'?1:0));
      m[k]++;
      if(alt.reason==='credit'){
        m[k+'Won']++;
        if(k==='repeat')m.equalWon++;
        if(k==='omit')m.shorter+=t.original.count-alt.count;
      }
    }
    m.earlyReturn+=+(t.omit.aligned!=null&&t.omit.aligned<t.original.count-1);
    if(!t.original.first.changed&&['open','stopped'].includes(t.omit.reason))m.samePictureLost++;
  }
  return summary;
}
export async function run(folder){
  const {rows}=admitted(folder);
  const requests=cases(rows),input=digest(requests),out=[],proof=[],costs={};
  for(const [code,group] of Map.groupBy(requests,r=>r.code)){
    const row=rows.find(r=>r.code===code);
    const h=dispatcher(row.seed),b=bench(h,row);
    try{
      for(const t of group){
        if(t.host){out.push(t);continue}
        const original=await suffix(b,row,t,'original');
        const omit=await suffix(b,row,t,'omit');
        const repeat=t.ref!=null?await suffix(b,row,t,'repeat'):undefined;
        out.push({...t,original,omit,repeat});
      }
      const last=await b.prefix(row.steps.length);
      assert.equal(last.state,'WIN');
      proof.push({code,hash:row.hash,steps:row.steps.length});
      for(const [k,v]of Object.entries(b.costs))costs[k]=(costs[k]??0)+v;
    }finally{h.close()}
  }
  assert.equal(out.length,requests.length);
  return {input,summary:summarize(out),proof,costs,out};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,name]=process.argv.slice(2);
  const result=await run(folder);
  if(name)save(name,result);
  console.log(JSON.stringify(result.summary),result.proof.length,result.costs);
}
