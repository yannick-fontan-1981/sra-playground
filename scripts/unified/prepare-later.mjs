// Development experiment. Only public actions from solved trajectories.
// Never pass a prior decision, its credit or the command order to a pilot.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {admitted} from './observed-repertoire.mjs';
import {bench,signature} from './interventions.mjs';
import {digest,evidence,read,save,sum,game} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';

export function schedules(steps,i,plan){
  assert(plan.length&&plan.every((k,j)=>k>(plan[j-1]??i)));
  const groups=new Map();
  for(let at=0;at<=plan.length;at++){
    const sequence=plan.toSpliced(at,0,i);
    const key=JSON.stringify(sequence.map(j=>{
      const t=steps[j];
      assert(t.level===steps[i].level&&Number.isInteger(t.action)&&t.action>=1&&t.action<=6);
      return [t.action,t.point?.x,t.point?.y];
    }));
    if(!groups.has(key))groups.set(key,{sequence,at,slots:[]});
    groups.get(key).slots.push(at);
  }
  return [...groups.values()];
}
export function analyseTrial(t,expected){
  const {at,history}=t;
  const finish=history.at(-1)?.credit??false;
  const join=history.findIndex((s,k)=>k>=at&&s.after===expected[k]);
  const same=join===at;
  const diverged=join>=0&&history.some((s,k)=>k>join&&s.after!==expected[k]);
  return {won:finish&&at<history.length,creditedBefore:finish&&at>=history.length,
    inserted:history.length>at,same,join,diverged};
}
export async function delayed(b,row,s,entry,indices,level,first,limit){
  const {sequence,at}=indices,i=entry.i;
  assert(at>0&&sequence[at]===i&&signature(s)===b.expected(i));
  const history=[];
  let blocked;
  for(const [j,k]of sequence.entries()){
    const cmd=row.steps[k];
    if(i-first+j>=limit){blocked='budget';break}
    if(s.state!=='NOT_FINISHED'){blocked='terminal';break}
    if(!s.availableActionIds.includes(cmd.action)){blocked='action';break}
    const before=signature(s),image=digest(s.frame);
    s=await b.call(cmd);
    const credit=s.levelsCompleted>=level;
    const after=signature(s),visible=image!==digest(s.frame);
    history.push({before,after,at:k,visible,credit,film:digest(s.frames)});
    if(credit)break;
  }
  // Complete intermediate checks even if a public restoration happens
  // to look like a much earlier prefix.
  let depth=history.length;
  if(!history.at(-1)?.credit)while(depth>1&&s.canUndo){
    b.costs.attempted++;s=await b.call({action:'undo'});
    if(signature(s)!==history[depth-1].before)break;
    b.costs.undo++;depth--;
  }
  if(depth){
    const reset=await b.restore(i,s,depth!==1||!!history.at(-1)?.credit,i===first);
    s=reset.state;
  }
  assert.equal(signature(s),b.expected(i));
  const t={...indices,history,blocked};
  const expected=[row.steps[i].after,...entry.kept];
  assert.equal(expected.length,sequence.length);
  return {state:s,trial:{...t,...analyseTrial(t,expected)}};
}
export async function run(row,parent,make=dispatcher){
  const h=make(row.seed),b=bench(h,row),cases=[];
  try{
    let s=await b.prefix(0),pos=0;
    for(const {level,first,last,branches}of parent.chunks){
      const limit=game.get(row.code).budgets[level-1];
      assert(pos===first&&last-first<limit);
      const chosen=new Map(branches.filter(t=>!t.omitted).map(t=>[t.i,t]));
      for(;pos<=last;pos++){
        assert.equal(signature(s),b.expected(pos));
        const entry=chosen.get(pos);
        if(entry){
          const [original,...changes]=schedules(row.steps,pos,entry.plan);
          const trials=[];
          for(const q of changes){
            const r=await delayed(b,row,s,entry,q,level,first,limit);
            s=r.state;trials.push(r.trial);
          }
          const use={i:pos,level,base:b.expected(pos),original,trials};
          cases.push(use);
        }
        s=await b.advance(pos);
      }
    }
    assert.equal(pos,row.steps.length);
    assert.equal(s.state,'WIN');
    return {source:row.hash,parent:digest(parent),code:row.code,costs:b.costs,cases};
  }finally{h.close()}
}
export function pattern(trials){
  const passed=trials.map(t=>t.won);
  return {n:trials.length,any:passed.some(Boolean),every:!!passed.length&&passed.every(Boolean),
    first:!!passed[0],last:!!passed.at(-1),middle:passed.slice(1,-1).some(Boolean),
    returns:passed.some((t,i)=>t&&passed.slice(0,i).includes(false)),
    recovered:trials.some((t,i)=>t.won&&trials.slice(0,i).some(q=>!q.won&&!q.creditedBefore&&!q.blocked)),
    interiorOnly:passed.slice(1,-1).some(Boolean)&&!passed[0]&&!passed.at(-1),
    allCompared:trials.every(t=>!t.blocked&&!t.creditedBefore)};
}
export function summaryOf(all){
  const rows=all.flatMap(d=>d.cases),entries=rows.map(t=>pattern(t.trials)),trials=rows.flatMap(t=>t.trials);
  const pick=(group,key)=>group.filter(t=>t[key]).length;
  const tally=group=>Object.fromEntries(Object.keys(entries[0]).slice(1).map(k=>[k,pick(group,k)]));
  const complete=entries.filter(t=>t.allCompared);
  const costs=Object.fromEntries(Object.keys(all[0].costs).map(k=>[k,sum(all,d=>d.costs[k])]));
  return {games:all.length,costs,required:rows.length,movable:entries.filter(t=>t.n).length,
    slots:sum(rows,t=>t.original.slots.length-1+sum(t.trials,r=>r.slots.length)),
    all:tally(entries),complete:tally(complete),
    worlds:Object.fromEntries(['any','every','first','last','returns','recovered','interiorOnly'].map(k=>[k,
      all.filter(d=>d.cases.some(t=>pattern(t.trials)[k])).length])),
    trials:trials.length,paid:sum(trials,t=>t.history.length),
    ...Object.fromEntries(['blocked','won','inserted','same','diverged','creditedBefore'].map(k=>[k,pick(trials,k)])),
    late:trials.filter(t=>t.join>t.at).length,
    preserved:trials.filter(t=>t.same&&t.won).length,changedWin:trials.filter(t=>!t.same&&t.won).length,
    changedLoss:trials.filter(t=>!t.same&&!t.won&&!t.blocked&&!t.creditedBefore).length,
    byDelay:Object.fromEntries(Array.from({length:8},(_,j)=>{
      const a=trials.filter(t=>t.at===j+1);
      return [j+1,{n:a.length,won:pick(a,'won'),same:pick(a,'same'),blocked:pick(a,'blocked')}];
    }))};
}
export function reconcileTrials(all,rows,source){
  const data=[];
  for(const group of all){
    const row=rows.find(t=>t.code===group.code);
    const parent=source.find(t=>t.code===group.code);
    const entries=new Map(parent.chunks.flatMap(t=>t.branches).map(t=>[t.i,t]));
    for(const q of group.cases){
      const t=entries.get(q.i);
      assert(t&&!t.omitted);
      const [original,...changed]=schedules(row.steps,t.i,t.plan);
      assert.deepEqual(original,q.original);
      assert.equal(q.trials.length,changed.length);
      const expected=[row.steps[t.i].after,...t.kept];
      for(const [i,trial]of q.trials.entries()){
        const {at,sequence,slots}=trial;
        assert.deepEqual(changed[i],{at,sequence,slots});
        assert.equal(q.base,t.i?row.steps[t.i-1].after:row.opening);
        let before=q.base;
        for(const [k,s]of trial.history.entries()){
          assert.equal(s.at,sequence[k]);assert.equal(s.before,before);before=s.after;
          if(s.credit)assert.equal(k,trial.history.length-1);
        }
        for(const [k,v]of Object.entries(analyseTrial(trial,expected)))assert.equal(v,trial[k]);
        data.push(trial);
      }
    }
  }
  const open=data.filter(t=>t.inserted&&!t.history[t.at].credit);
  const tally=xs=>({n:xs.length,won:xs.filter(t=>t.won).length,blocked:xs.filter(t=>t.blocked).length,
    returnedLater:xs.filter(t=>t.join>t.at&&!t.history[t.join].credit).length,
    diverged:xs.filter(t=>t.diverged).length});
  const complete=open.filter(t=>!t.blocked);
  return {tested:data.length,terminalOrNotInserted:data.length-open.length,nonterminal:tally(open),
    same:tally(complete.filter(t=>t.same)),different:tally(complete.filter(t=>!t.same)),
    terminal:data.filter(t=>t.blocked==='terminal').length,unavailable:data.filter(t=>t.blocked==='action').length,
    budget:data.filter(t=>t.blocked==='budget').length,worlds:all.filter(g=>g.cases.some(t=>t.trials.length)).length};
}
export async function main(input,out,part,count){
  const p=read(evidence+'U493a-protocol.json'),source=read(evidence+'U451b-prerequisites.json.gz');
  assert.equal(digest(source.all),source.summary.proof);
  assert(Number.isSafeInteger(part)&&Number.isSafeInteger(count)&&part>=-1&&part<count&&count>=1);
  const {rows}=admitted(input),all=[],protocol=digest(p);
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const path=join(out,row.code+'.json.gz');
    const parent=source.all.find(t=>t.code===row.code);
    assert(parent.verified);assert.equal(parent.source,row.hash);
    if(!existsSync(path)){
      assert(part>=0);
      save(path,{protocol,...await run(row,parent)});
    }
    const d=read(path);
    assert.equal(d.protocol,protocol);assert.equal(d.source,row.hash);
    assert.equal(d.code,row.code);assert.equal(d.parent,digest(parent));
    assert.equal(d.cases.length,parent.chunks.flatMap(t=>t.branches).filter(t=>!t.omitted).length);
    all.push(d);console.log(i,d.cases.length,d.costs.paid);
  }
  if(part<0){
    const summary={protocol,parent:source.summary.proof,proof:digest(all),...summaryOf(all),audit:reconcileTrials(all,rows,source.all)};
    assert.equal(summary.costs.paid,summary.costs.repeated+summary.costs.attempted+summary.paid+sum(rows,r=>r.steps.length));
    save(evidence+'U493b-schedules.json.gz',{all,summary});save(evidence+'U493b-schedules.json',summary);
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,out,i,n]=process.argv.slice(2);
  await main(input,out,Number(i),Number(n));
}
