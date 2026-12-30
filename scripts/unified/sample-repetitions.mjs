// Sample by opportunity BEFORE examining consequences, demonstrations
// or disagreement. The evaluator alone has the demonstration suffix.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,digest,evidence,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {alternative,compareTasks} from './extra-repetition.mjs';

export function draw(items,{phase,sample}){
  if(!Number.isSafeInteger(sample)||sample<1)throw Error('Unknown sample size');
  const eligible=items.filter(t=>t.kind==='move').map(t=>t.i);
  if(eligible.length!==new Set(eligible).size)throw Error('Duplicate request');
  return eligible.map(i=>({i,key:digest([phase,i])}))
    .sort((a,b)=>a.key.localeCompare(b.key)||a.i-b.i).slice(0,sample)
    .map(t=>t.i).sort((a,b)=>a-b);
}
export function audit(row,t,definition){
  for(const [k,v]of Object.entries(definition))assert.deepEqual(t[k],v);
  assert.equal(t.won,t.history.at(-1)?.credit??false);
  assert.equal(t.reason==='credit',t.won);
  assert(t.history.length<=t.allowance);
  let before=row.steps[t.i].after;
  for(const [j,k]of t.history.entries()){
    assert.equal(before,k.before);before=k.after;
    assert.equal(k.k,t.sequence[j]);assert.equal(k.same,k.after===row.steps[k.k].after);
  }
}
function stats(records){
  const entries=records.flatMap(t=>t.items),eligible=entries.filter(t=>['terminal','complete','credit'].includes(t.reason));
  function outcomes(a){
    return {n:a.length,both:a.filter(t=>t.won).length,required:a.filter(t=>!t.won&&!t.added).length,
      incompatible:a.filter(t=>!t.won&&t.added).length};
  }
  return {worlds:records.length,n:entries.length,reused:entries.filter(t=>t.reused).length,
    outcomes:Object.fromEntries([...Map.groupBy(entries,t=>t.reason)].map(([k,v])=>[k,v.length])),
    strict:outcomes(eligible),newStrict:outcomes(eligible.filter(t=>!t.reused)),
    charged:outcomes(entries.filter(t=>t.reason!=='recovery')),
    costs:Object.fromEntries(Object.keys(records[0].costs).map(k=>[k,sum(records,t=>t.costs[k])])),
    motions:sum(entries.filter(t=>!t.reused),t=>t.history.length)};
}
export async function main(dir,path,shard,shards){
  const {rows}=admitted(dir),p=read(evidence+'U550a-protocol.json'),protocol=digest(p);
  const s=read(evidence+'U518b-anticipation.json.gz');
  assert.equal(digest(s.records),s.summary.proof);
  const tasks=s.records.map(({code,items})=>({code,items,chosen:draw(items,p)})).filter(t=>t.chosen.length);
  const selection=digest(tasks.map(t=>[t.code,t.chosen]));
  const earlier=read(evidence+'U519b-repetitions.json.gz');
  assert.equal(digest(earlier.records),earlier.summary.proof);
  const records=[];
  for(const [j,{code,items,chosen}]of tasks.entries()){
    if(shard>=0&&j%shards!==shard)continue;
    const row=rows.find(t=>t.code===code),file=join(path,code+'.json.gz');
    const old=earlier.records.find(t=>t.code===code);
    if(old)assert.equal(old.reference,row.hash);
    const definitions=new Map(chosen.map(i=>[i+1,alternative(row.steps,items.find(t=>t.i===i))]));
    const known=new Map(old?.items.filter(t=>definitions.has(t.i+1)).map(t=>[t.i,t]));
    const fresh=new Map([...definitions].filter(([k])=>!known.has(k-1)));
    const q={protocol,selection,chosen};
    if(!existsSync(file)){
      assert(shard>=0);assert(fresh.size);
      const paid=await compareTasks(row,q,fresh);
      save(file,paid);
    }
    const d=read(file);
    assert.equal(d.reference,row.hash);assert.equal(d.code,code);assert.equal(d.questions,digest(q));
    assert.equal(d.items.length,fresh.size);
    const results=chosen.map(i=>{
      const reused=known.has(i);
      const result=reused?known.get(i):d.items.find(t=>t.i===i);
      assert.equal(i,result.i);audit(row,result,definitions.get(i+1));
      const {predictsReference:unused,...rest}=result;
      return {...rest,reused};
    });
    records.push({...d,items:results});
    console.log(j,chosen.length,fresh.size,d.costs.paid);
  }
  if(shard<0){
    const summary={protocol,selection,parent:s.summary.proof,reusedSource:earlier.summary.proof,
      proof:digest(records),...stats(records)};
    assert.equal(summary.worlds,tasks.length);
    assert.equal(summary.n,sum(tasks,t=>t.chosen.length));
    save(evidence+'U550b-alternatives.json',summary);
    save(evidence+'U550b-alternatives.json.gz',{summary,records});
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [dir,path,s,n]=process.argv.slice(2);
  await main(dir,path,Number(s),Number(n));
}
