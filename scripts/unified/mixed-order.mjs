// Cost-preserving swaps on the admitted public demonstrations. The
// questions and outcomes belong to the examiner, outside the pilot.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {admitted} from './observed-repertoire.mjs';
import {read,digest,evidence,save,sum} from './harness.mjs';
import {compareTasks} from './extra-repetition.mjs';
import {eventId} from './sample-motion-contrasts.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';
const command=t=>Number.isInteger(t.action)&&t.action>=1&&t.action<=6;

export function questions(examples){
  const pairs=[];
  for(const [i,a]of examples.entries()){
    const b=examples[i+1];
    if(!b||a.credit||!command(a)||!command(b)||move(a.action)===move(b.action))continue;
    if(a.menu.includes(b.action))pairs.push(i);
  }
  return pairs;
}
export function orders(steps,opportunities){
  const tasks=new Map();
  for(const at of opportunities){
    const a=steps[at],b=steps[at+1],level=a.level;
    assert.equal(b.level,level);
    assert(command(a)&&command(b)&&move(a.action)!==move(b.action));
    let first=at,last=at+1;
    while(steps[first-1]?.level===level)first--;
    while(steps[last+1]?.level===level)last++;
    const sequence=[at+1,at,...Array.from({length:last-at-1},(_,i)=>at+2+i)];
    const recovery=sequence.some(k=>!command(steps[k]));
    const task={at,first,last,recovery,added:false,sequence};
    tasks.set(at,task);
  }
  assert.equal(tasks.size,opportunities.length);
  return tasks;
}
const spec=t=>[t.before,t.after,t.film??null];
export function review(t,task,row,answers,earlier){
  const at=task.at,h=t.history,level=row.steps[at].level;
  assert.equal(t.at,at);assert.deepEqual(t.sequence,task.sequence);
  assert.equal(level,t.level);
  let first=false,duplicate=false;
  for(const [j,item]of h.entries()){
    assert.equal(item.k,task.sequence[j]);
    assert.equal(item.before,j?h[j-1].after:at?row.steps[at-1].after:row.opening);
    if(j<2){
      assert.equal(digest(item.observation),item.after);
      assert.equal(item.observation.levelsCompleted>=level,item.credit);
    }
    if(j===0){
      const entry=answers.get(eventId(at,row.steps[item.k].action));
      if(entry){assert.deepEqual(spec(entry),spec(item));first=true}
    }
  }
  if(t.reason==='complete')assert.equal(h.length,task.sequence.length);
  if(t.reason==='credit')assert(h.at(-1)?.credit);
  assert.equal(t.won,t.reason==='credit');
  if(earlier){
    assert.equal(t.reason,earlier.reason);
    assert.deepEqual(h.map(spec),earlier.history.map(spec));
    duplicate=true;
  }
  const premature=t.won&&h.length<2;
  const matched=h.length>=2&&!h[1].credit&&h[1].after===row.steps[at+1].after;
  const diverged=matched&&h.some((e,i)=>i>=2&&e.after!==row.steps[at+i].after);
  return {at,level,moveFirst:move(row.steps[at].action),offeredAtNext:!!h[1],
    reason:t.reason,both:t.won,premature,matched,diverged,first,duplicate,
    count:h.length,hash:digest(h.map(spec))};
}
export function summarize(records){
  const rows=records.flatMap(w=>w.items);
  const n=f=>rows.filter(f).length;
  const groups=f=>Object.fromEntries([...Map.groupBy(rows,f)].map(([k,v])=>[k,v.length]));
  return {n:rows.length,worlds:records.length,ends:groups(t=>t.reason),
    first:n(t=>t.first),duplicate:n(t=>t.duplicate),both:n(t=>t.both),early:n(t=>t.premature),
    afterTwo:n(t=>t.offeredAtNext),moveFirst:n(t=>t.moveFirst),bothMove:n(t=>t.both&&t.moveFirst),
    matched:n(t=>t.matched),matchedLoss:n(t=>t.matched&&!t.both),diverged:n(t=>t.diverged),
    moves:sum(rows,t=>t.count),costs:Object.fromEntries(Object.keys(records[0].costs).map(k=>[k,sum(records,r=>r.costs[k])]))};
}
export async function main(input,dir,part,n){
  const p=digest(read(evidence+'U565a-protocol.json'));
  const {rows}=admitted(input);
  const prev=read(evidence+'U562b-deadline.json.gz');
  assert.equal(prev.summary.proof,digest(prev.records));
  const motions=read(evidence+'U554b-motions.json');
  assert.equal(motions.summary.proof,digest(motions.records));
  const records=[];
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%n!==part)continue;
    const name=row.code+'.json.gz',f=read(join(dir,'U435-events',name));
    assert.equal(row.hash,f.hash);assert.equal(f.digest,digest(f.examples));
    const tasks=orders(row.steps,questions(f.examples));
    if(!tasks.size)continue;
    const file=join(dir,'U565-pairs',name);
    const settings={p,inputs:f.digest,tasks:[...tasks]};
    if(!existsSync(file)){
      assert(part>=0);
      save(file,await compareTasks(row,settings,tasks,(t,k)=>k<=t.at+1));
    }
    const data=read(file);assert.equal(data.reference,row.hash);assert.equal(data.questions,digest(settings));
    assert.deepEqual(data.items.map(t=>t.at),[...tasks.keys()]);
    const source=motions.records.find(r=>r.code===row.code);
    const entries=source?read(join(dir,'U554-probes',name)).entries:[];
    if(source)assert.equal(digest(entries),source.hash);
    const lookup=new Map(entries.map(t=>[eventId(t.i,t.d),t]));
    const local=prev.records.find(r=>r.code===row.code)?.experiments??[];
    const items=data.items.map(t=>review(t,tasks.get(t.at),row,lookup,local.find(w=>t.at===w.at)?.results[0]));
    records.push({code:row.code,reference:row.hash,proof:digest(data),costs:data.costs,items});
    console.log(j,tasks.size,data.costs.paid);
  }
  if(part<0){
    const summary={protocol:p,proof:digest(records),...summarize(records)};
    assert.equal(summary.duplicate,prev.summary.all.questions);
    save(evidence+'U565b-swaps.json',summary);save(evidence+'U565b-swaps.json.gz',{summary,records});
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [source,root,part,n]=process.argv.slice(2);
  await main(source,root,Number(part),Number(n));
}
