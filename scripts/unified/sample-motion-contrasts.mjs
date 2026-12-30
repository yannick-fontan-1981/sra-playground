// Training only. Public one-step interventions at the two ends of a
// transition. Save identical requests once. Rebuild after a credit or
// an unverifiable return. No planner or model sees any counterfactual.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature,visible} from './interventions.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';

export function otherActions(examples){
  const items=[];
  for(const [i,t]of examples.entries()){
    const next=examples[i+1];
    if(!t.credit&&[5,6].includes(t.action)&&next&&t.menu.some(d=>move(d)&&next.menu.includes(d)))items.push({i});
  }
  return items;
}
export function requests(examples,items,other=false){
  const queue=new Map(),pairs=[];
  for(const {i}of items){
    const a=examples[i],b=examples[i+1];
    assert((other?[5,6].includes(a.action):move(a.action))&&!a.credit&&b);
    for(const d of a.menu)if(move(d)&&b.menu.includes(d)){
      for(const j of [i,i+1]){
        if(!queue.has(j))queue.set(j,new Set());
        queue.get(j).add(d);
      }
      pairs.push({i,d});
    }
  }
  return {pairs,inputs:[...queue].sort(([x],[y])=>x-y).map(([i,s])=>[i,[...s].sort((a,b)=>a-b)])};
}
export const eventId=(i,d)=>i+'/'+d;
export function verify(row,tasks,sample,data){
  const {pairs,inputs}=tasks;
  assert.equal(data.reference,row.hash);
  assert.equal(data.request,digest(tasks));assert.equal(data.hash,digest(data.entries));
  assert.equal(data.code,row.code);
  const refs=new Map(inputs.flatMap(([i,menu])=>menu.map(d=>[eventId(i,d),false])));
  const lookup=new Map();
  for(const t of data.entries){
    const key=eventId(t.i,t.d);
    assert.equal(refs.get(key),false);
    refs.set(key,true);lookup.set(key,t);
    assert.equal(t.before,t.i?row.steps[t.i-1].after:row.opening);
    assert.equal(t.after,digest(t.seen));
    if(t.d===row.steps[t.i].action){
      assert.equal(t.after,row.steps[t.i].after);assert.equal(t.returnBy,'reference');
    }else assert(['prefix','undo'].includes(t.returnBy));
  }
  assert([...refs.values()].every(Boolean));
  let overlaps=0;
  for(const t of sample.items){
    if(!t.added||!t.history.length)continue;
    const h=t.history[0];
    const r=lookup.get(eventId(t.i+1,row.steps[t.i].action));
    assert.equal(h.k,t.i);
    assert.equal(h.before,r.before);assert.equal(h.after,r.after);assert.equal(h.film,r.film);
    overlaps++;
  }
  const summary={code:row.code,reference:row.hash,request:data.request,hash:data.hash,costs:data.costs,
    pairs:pairs.length,requests:refs.size,references:data.entries.filter(t=>t.returnBy==='reference').length,
    overlaps,credit:data.entries.filter(t=>t.seen.levelsCompleted>=row.steps[t.i].level).length,
    terminal:data.entries.filter(t=>t.seen.state!=='NOT_FINISHED'&&t.seen.levelsCompleted<row.steps[t.i].level).length};
  assert.equal(data.costs.paid,row.steps.length+data.costs.repeated+data.costs.attempted+refs.size-summary.references);
  return summary;
}
export async function measure(row,tasks){
  const h=dispatcher(row.seed),b=bench(h,row),entries=[],queue=new Map(tasks.inputs);
  try{
    let state=await b.prefix(0);
    for(const [i,step]of row.steps.entries()){
      const menu=queue.get(i)??[],before=b.expected(i);
      const fact=(d,after)=>({i,d,before,after:signature(after),seen:visible(after),film:digest(after.frames)});
      for(const d of menu){
        if(d===step.action)continue;
        assert.equal(signature(state),before);assert(state.availableActionIds.includes(d));
        const after=await b.call({action:d});
        const entry=fact(d,after);
        const r=await b.restore(i,after,after.levelsCompleted>=step.level,false);
        assert.equal(signature(r.state),before);
        state=r.state;
        entries.push({...entry,returnBy:r.restoration});
      }
      state=await b.advance(i);
      if(menu.includes(step.action))entries.push({...fact(step.action,state),returnBy:'reference'});
    }
    assert.equal(state.state,'WIN');
    return {code:row.code,reference:row.hash,request:digest(tasks),hash:digest(entries),entries,costs:b.costs};
  }finally{h.close()}
}
export async function main(source,cache,path,part,n,other=false){
  const phase=other?'U554':'U553';
  const {rows}=admitted(source),p=read(evidence+phase+'a-protocol.json');
  const sample=read(evidence+(other?'U518b-anticipation.json.gz':'U550b-alternatives.json.gz'));
  assert.equal(sample.summary.proof,digest(sample.records));
  const records=[];
  for(const [j,world]of sample.records.entries()){
    if(part>=0&&j%n!==part)continue;
    const row=rows.find(t=>t.code===world.code),file=join(path,world.code+'.json.gz');
    if(!other)assert.equal(row.hash,world.reference);
    const examples=read(join(cache,world.code+'.json.gz'));
    assert.equal(examples.digest,digest(examples.examples));assert.equal(examples.hash,row.hash);
    const items=other?otherActions(examples.examples):world.items;
    if(!items.length)continue;
    const tasks=requests(examples.examples,items,other);
    if(!existsSync(file)){
      assert(part>=0);save(file,await measure(row,tasks));
    }
    const entry=verify(row,tasks,{items},read(file));
    records.push(entry);
    console.log(j,entry.pairs,entry.requests,entry.overlaps,entry.costs.paid);
  }
  if(part<0){
    if(!other)assert.equal(records.length,sample.records.length);
    const fields=['pairs','requests','references','credit','terminal','overlaps'];
    const summary={protocol:digest(p),parent:sample.summary.proof,proof:digest(records),worlds:records.length,
      ...Object.fromEntries(fields.map(k=>[k,sum(records,t=>t[k])])),
      costs:Object.fromEntries(Object.keys(records[0].costs).map(k=>[k,sum(records,t=>t.costs[k])]))};
    save(evidence+phase+'b-motions.json',{summary,records});
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [source,cache,path,part,n]=process.argv.slice(2);
  await main(source,cache,path,Number(part),Number(n),process.argv.includes('--other'));
}
