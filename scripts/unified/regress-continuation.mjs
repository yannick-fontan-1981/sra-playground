// Teacher experiment, never an autonomous policy. A tested continuation
// becomes the effect for which to look for a previous preparation.
// Each control removes one earlier action from the same public prefix.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {admitted} from './observed-repertoire.mjs';
import {bench,signature} from './interventions.mjs';
import {digest,evidence,read,save,sum,game} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';

const ordinary=s=>Number.isInteger(s.action)&&s.action>0&&s.action<=6;
const same=(a,b)=>a.action===b.action&&a.point?.x===b.point?.x&&a.point?.y===b.point?.y;
const boundary=s=>s.state!=='NOT_FINISHED';
const credit=(state,level)=>state.levelsCompleted>=level;
const condense=s=>({state:s.state,after:signature(s),film:digest(s.frames),image:digest(s.frame)});
const common=(a,b)=>{
  let i=0;
  while(a[i]&&b[i]&&a[i].after===b[i].after)i++;
  return i;
};

export function windows(row,width){
  assert(Number.isSafeInteger(width)&&width>0);
  const {steps}=row;
  const tasks=[];
  let first=0;
  for(let last=0;last<steps.length;last++){
    const level=steps[last].level;
    if(steps[last+1]?.level===level)continue;
    assert(ordinary(steps[last]));
    let start=last;
    while(start>first&&last-start<width&&ordinary(steps[start-1]))start--;
    tasks.push({level,first,start,last});first=last+1;
  }
  return tasks;
}
async function resume(b,index,state,past,opening){
  // Climb back through the actual attempt, including a possible no-op.
  // A credit or a single unmatched return invalidates the whole shortcut.
  if(credit(state,opening.level))return b.prefix(index);
  for(const q of past.slice().reverse()){
    if(!state.canUndo)return b.prefix(index);
    b.costs.attempted++;state=await b.call({action:'undo'});
    if(signature(state)!==q.before)return b.prefix(index);
    b.costs.undo++;
  }
  if(index===opening.at)return state;
  assert.equal(index,opening.at-1);
  const r=await b.restore(index,state,false,index===opening.first);
  return r.state;
}
async function omit(b,row,state,plan,level){
  const history=[];
  let blocked=false;
  for(const j of plan){
    const cmd=row.steps[j];
    if(boundary(state)||!state.availableActionIds.includes(cmd.action)){blocked=true;break}
    const before=signature(state),image=digest(state.frame);
    state=await b.call(cmd);
    const shown=condense(state);
    history.push({at:j,before,...shown,changed:shown.image!==image});
    if(credit(state,level))break;
  }
  const won=credit(state,level);
  return {state,history,won,blocked};
}
export function update(plan,kept,i,trial){
  assert(plan.length===kept.length&&plan[0]>i);
  const {won,blocked,history}=trial;
  assert(!won||!blocked&&history.length);
  assert(history.length<=plan.length&&history.every((t,j)=>t.at===plan[j]));
  const next=won?plan.slice(0,history.length):[i,...plan];
  const previous=won?history:[trial.step,...kept];
  return {next,previous,comparison:{i,plan:plan.slice(),omitted:won,blocked,
    prefix:common(history,kept),kept:kept.map(t=>t.after),history}};
}
export async function regression(row,width,make=dispatcher){
  const host=make(row.seed);
  const b=bench(host,row);
  const chunks=[],retained=[];
  try{
    let s=await b.prefix(0),at=0;
    for(const {level,first,start,last}of windows(row,width)){
      assert.equal(first,at);
      const snapshots=[];
      for(let i=first;i<=last;i++){
        assert.equal(signature(s),b.expected(i));
        if(i>=start)snapshots.push(condense(s));
        if(i<last)s=await b.advance(i);
      }
      let plan=[last],kept=[{after:row.steps[last].after}];
      const branches=[];
      if(last>start)s=(await b.restore(last-1,s,false,last-1===first)).state;
      for(let i=last-1;i>=start;i--){
        assert.equal(signature(s),b.expected(i));
        const trial=await omit(b,row,s,plan,level);
        trial.step=snapshots[i+1-start];
        const answer=update(plan,kept,i,trial);
        const comparison=answer.comparison;
        comparison.repeated=same(row.steps[i],row.steps[plan[0]]);
        comparison.visible=snapshots[i-start].image!==trial.step.image;
        branches.push(comparison);
        plan=answer.next;kept=answer.previous;
        const index=Math.max(start,i-1);
        s=await resume(b,index,trial.state,trial.history,{first,level,at:i});
        assert.equal(signature(s),b.expected(index));
      }
      for(let i=first;i<start;i++)retained.push(i);
      retained.push(...plan);
      chunks.push({level,start,first,last,plan,branches});
      // Check the source path again immediately after every restoration.
      for(let i=start;i<=last;i++){s=await b.advance(i);if(i<last)b.costs.repeated++}
      assert(credit(s,level));at=last+1;
    }
    assert.equal(s.state,'WIN');assert.equal(at,row.steps.length);
  }finally{await host.close()}
  const h=make(row.seed),r=bench(h,row);
  const compact=[];
  try{
    let s=await r.prefix(0);
    for(const j of retained){
      const t=row.steps[j];
      if(s.levelsCompleted!==t.level-1||boundary(s)||ordinary(t)&&!s.availableActionIds.includes(t.action))break;
      s=await r.call(t);
      compact.push({j,...condense(s),completed:s.levelsCompleted});
      if(credit(s,t.level)){
        const expected=chunks.find(a=>a.level===t.level);
        if(j!==expected.plan.at(-1))break;
      }
    }
    const verified=s.state==='WIN'&&s.levelsCompleted===row.levels&&compact.length===retained.length;
    return {code:row.code,source:row.hash,original:row.steps.length,chunks,retained,costs:b.costs,
      compact,verified};
  }finally{await h.close()}
}
export function summarize(list){
  const chunks=list.flatMap(t=>t.chunks);
  const branches=chunks.flatMap(t=>t.branches);
  const required=branches.filter(t=>!t.omitted);
  const costs=Object.fromEntries(['paid','repeated','undo','reset','rebuild','attempted'].map(k=>[k,sum(list,t=>t.costs[k])]));
  const tally=rows=>({tested:rows.length,required:rows.filter(t=>!t.omitted).length,
    different:rows.filter(t=>!t.omitted&&!t.repeated).length,blocked:rows.filter(t=>!t.omitted&&t.blocked).length,
    active:rows.filter(t=>!t.omitted&&t.history[0]?.changed).length,
    acted:rows.filter(t=>!t.omitted&&t.history.length===t.plan.length).length,
    silent:rows.filter(t=>!t.omitted&&!t.visible).length});
  const lengths=Object.keys(Object.groupBy(branches,t=>t.plan.length)).map(Number).sort((a,b)=>a-b);
  return {universes:list.length,levels:chunks.length,verified:list.filter(t=>t.verified).length,
    gestures:sum(list,t=>t.original),compacted:sum(list,t=>t.retained.length),
    replayed:sum(list,t=>t.compact.length),costs,all:tally(branches),
    complete:chunks.filter(t=>t.first===t.start).length,withRemoval:chunks.filter(t=>t.plan.length<=t.last-t.start).length,
    mechanisms:required.filter(t=>!t.repeated&&t.plan.length>1&&t.history[0]?.changed).length,
    byLength:Object.fromEntries(lengths.map(n=>[n,tally(branches.filter(t=>t.plan.length===n))]))};
}
export async function experiment(input,out,part,count){
  const config=read(evidence+'U451a-protocol.json');
  assert(Number.isInteger(part)&&Number.isInteger(count)&&count>0&&part<count);
  const protocol=digest(config),all=[],{rows}=admitted(input);
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const path=join(out,row.code+'.json.gz');
    if(!existsSync(path)){
      assert(part>=0);
      for(const q of windows(row,config.window))
        assert(q.last-q.first+1<=game.get(row.code).budgets[q.level-1]);
      const result=await regression(row,config.window);
      save(path,{protocol,...result});
    }
    const data=read(path);
    assert.equal(data.protocol,protocol);assert.equal(data.source,row.hash);
    assert.equal(data.code,row.code);assert.equal(data.chunks.length,row.levels);
    all.push(data);console.log(i,data.chunks.length,data.costs.paid,data.verified);
  }
  if(part<0){
    const summary={protocol,proof:digest(all),...summarize(all)};
    save(evidence+'U451b-prerequisites.json.gz',{all,summary});
    save(evidence+'U451b-prerequisites.json',summary);
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,out,i,n]=process.argv.slice(2);
  await experiment(input,out,Number(i),Number(n));
}
