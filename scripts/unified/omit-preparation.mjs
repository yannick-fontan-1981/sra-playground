// Omit a public preparation but preserve the subsequent plans. Capture
// only the views needed to test the initial run of movements.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {read,evidence,save,digest,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {compareTasks} from './extra-repetition.mjs';
import {eventId} from './sample-motion-contrasts.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';

export function opportunities(steps,questions){
  const tasks=new Map();
  for(const {i,a,menu}of questions){
    assert([5,6].includes(a)&&steps[i].action===a);
    const b=steps[i+1];
    if(!b||!move(b.action)||!menu.includes(b.action))continue;
    const level=steps[i].level;
    assert.equal(level,b.level);
    let first=i,last=i+1;
    while(first>0&&steps[first-1].level===level)first--;
    while(last+1<steps.length&&steps[last+1].level===level)last++;
    const sequence=Array.from({length:last-i},(_,k)=>i+k+1);
    const recovery=sequence.some(k=>!Number.isInteger(steps[k].action));
    let end=i+1;
    while(end<last&&move(steps[end+1].action))end++;
    assert(!tasks.has(i));tasks.set(i,{first,last,at:i,end,sequence,recovery,added:false});
  }
  return tasks;
}
export function validate(t,row,task,index){
  assert.equal(t.at,t.i+1);
  for(const k of Object.keys(task))assert.deepEqual(t[k],task[k]);
  if(task.recovery){
    assert.equal(t.reason,'recovery');assert.equal(t.history.length,0);return;
  }
  const {at}=task,d=row.steps[at+1].action;
  const before=index.get(eventId(at,d)),after=index.get(eventId(at+1,d));
  assert.equal(t.history[0].after,before.after);assert.equal(t.history[0].film,before.film);
  assert.equal(after.after,row.steps[at+1].after);
  assert.equal(t.history[0].before,at?row.steps[at-1].after:row.opening);
  assert.equal(t.won,t.history.at(-1).credit);
  for(const [j,h]of t.history.entries()){
    assert.equal(task.sequence[j],h.k);
    if(j)assert.equal(h.before,t.history[j-1].after);
    if(h.k<=task.end)assert.equal(h.after,digest(h.observation));
    else assert.equal(h.observation,undefined);
  }
  if(t.reason==='complete')assert.equal(t.history.length,t.sequence.length);
}
export async function main(dir,root,part,n){
  const {rows}=admitted(dir),p=read(evidence+'U560a-protocol.json');
  const control=read(evidence+'U554b-motions.json');
  const study=read(evidence+'U557c-participants.json.gz');
  assert.equal(study.summary.proof,digest({rows:study.rows,names:study.names}));
  assert.equal(control.summary.proof,digest(control.records));
  const records=[];
  for(const [j,w]of study.rows.entries()){
    if(part>=0&&j%n!==part)continue;
    const row=rows.find(t=>t.code===w.code),tasks=opportunities(row.steps,w.questions);
    if(!tasks.size)continue;
    const parent=control.records.find(t=>t.code===w.code);
    const earlier=read(join(root,'U554-probes',w.code+'.json.gz'));
    assert.equal(row.hash,earlier.reference);assert.equal(parent.hash,digest(earlier.entries));
    const index=new Map(earlier.entries.map(t=>[eventId(t.i,t.d),t]));
    const file=join(root,'U560-no-preparation',w.code+'.json.gz');
    const settings={protocol:digest(p),source:study.summary.proof,earlier:parent.hash,tasks:[...tasks]};
    if(!existsSync(file)){
      assert(part>=0);
      save(file,await compareTasks(row,settings,tasks,(t,k)=>k<=t.end));
    }
    const data=read(file);
    assert.equal(data.reference,row.hash);assert.equal(data.questions,digest(settings));
    assert.deepEqual(data.items.map(t=>t.at),[...tasks.keys()]);
    for(const t of data.items)validate(t,row,tasks.get(t.at),index);
    const items=data.items.map(t=>({...t,history:t.history.map(({observation,...h})=>h)}));
    records.push({...data,hash:digest(data.items),items});
    console.log(j,items.length,data.costs.paid);
  }
  if(part<0){
    const all=records.flatMap(t=>t.items);
    const by=items=>Object.fromEntries([...Map.groupBy(items,t=>t.reason)].map(([k,v])=>[k,v.length]));
    const summary={protocol:digest(p),source:study.summary.proof,parent:control.summary.proof,proof:digest(records),
      worlds:records.length,cases:all.length,attempts:sum(all,t=>t.history.length),outcomes:by(all),
      checked:all.filter(t=>!t.recovery).length,
      costs:Object.fromEntries(Object.keys(records[0].costs).map(k=>[k,sum(records,t=>t.costs[k])]))};
    save(evidence+'U560b-delays.json',summary);save(evidence+'U560b-delays.json.gz',{summary,records});
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [dir,root,part,n]=process.argv.slice(2);
  await main(dir,root,Number(part),Number(n));
}
