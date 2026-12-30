// Use exactly the original number of gestures unless the public level
// ends early. Exchange one preparation with each prefix of the delayed
// movement. The timing question is selected by the examiner alone.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,evidence,sum,digest} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench} from './interventions.mjs';
import {compare} from './extra-repetition.mjs';

export function slots(witness,control){
  const {at,first}=witness;
  assert.equal(at,control.at);assert(!control.recovery);
  assert(first>1&&first<=control.end-at);
  assert(['terminal','complete'].includes(control.reason));
  assert(control.history.length>=first);
  return Array.from({length:first},(_,j)=>({
    slot:j+1,first:control.first,last:control.last,at,
    sequence:control.sequence.toSpliced(j+1,0,at),recovery:false,added:false
  }));
}
async function execute(row,tasks,identity){
  const h=dispatcher(row.seed),b=bench(h,row),experiments=[];
  try{
    let state=await b.prefix(0);
    for(const [i]of row.steps.entries()){
      const group=tasks.get(i);
      if(group){
        const results=[];
        for(const task of group){
          const output=await compare(state,b,row,i,task);
          results.push(output.result);state=output.state;
        }
        experiments.push({at:i,results});
      }
      state=await b.advance(i);
    }
    assert.equal(state.state,'WIN');
    const costs=b.costs;
    assert.equal(costs.paid,row.steps.length+costs.repeated+costs.attempted+
      sum(experiments,w=>sum(w.results,t=>t.history.length)));
    return {code:row.code,identity,costs,experiments};
  }finally{h.close()}
}
export function describe(results){
  assert(results.length>=2);
  const values=[true,...results.map(v=>v.won)];
  const before=values.at(-2),after=values.at(-1);
  const changes=values.slice(1).filter((v,i)=>v!==values[i]).length;
  return {before,after,changes,earlier:values.slice(0,-1).includes(false),
    exact:changes===1&&before&&!after,initial:values.indexOf(false),restored:values.some((v,i)=>i&&v&&!values[i-1]),
    pair:before?(after?'both':'deadline'):(after?'late':'neither')};
}
// A permuted action k may no longer occupy reference index k. The raw
// comparator marks the same command in the original demonstration. For a
// timing study compare at equal cost instead, after A has caught up.
export function align(t,row){
  const history=t.history.map((h,j)=>({...h,same:h.after===row.steps[t.at+j].after}));
  const joined=history.findIndex((h,j)=>j>=t.slot&&!h.credit&&h.same);
  const diverged=joined>=0&&history.some((h,j)=>j>joined&&!h.same);
  return {...t,history,joined,diverged};
}
export function verify(probe,control,orders,row){
  const {results,at}=probe;
  assert.equal(results.length,orders.length);
  let common=0,rejoined=0,premature=0;
  for(const [k,t]of results.entries()){
    const trial=orders[k];
    assert.equal(t.at,at);assert.equal(t.slot,k+1);
    assert.deepEqual(t.sequence,trial.sequence);
    assert.equal(t.sequence.length,1+control.sequence.length);
    assert.equal(t.won,t.history.at(-1)?.credit);
    for(const [j,h]of t.history.entries()){
      assert.equal(h.k,t.sequence[j]);
      if(j<t.slot){assert.deepEqual(h,control.history[j]);common++}
    }
    if(t.won&&t.history.length<=t.slot)premature++;
    if(t.history[t.slot]?.after===row.steps[at+t.slot].after)rejoined++;
    if(t.reason==='complete')assert.equal(t.history.length,t.sequence.length);
  }
  return {common,rejoined,premature,...describe(results)};
}
const groups=(a,f)=>Object.fromEntries([...Map.groupBy(a,f)].map(([k,v])=>[k,v.length]));
function summaryOf(samples){
  const a=samples.flatMap(t=>t.experiments);
  const b=a.flatMap(t=>t.results);
  return {questions:a.length,worlds:samples.filter(t=>t.experiments.length).length,positions:b.length,
    outcomes:groups(b,t=>t.reason),adjacent:groups(a,t=>t.pair),moves:sum(b,t=>t.history.length),
    lengths:groups(a,t=>t.results.length),firstLoss:groups(a,t=>t.initial),control:sum(a,t=>t.common),rejoined:sum(a,t=>t.rejoined),
    afterReorder:b.filter(t=>t.joined>=0).length,rediffer:b.filter(t=>t.diverged).length,
    wonAfterReorder:b.filter(t=>t.joined>=0&&t.won).length,premature:sum(a,t=>t.premature),exact:a.filter(t=>t.exact).length,earlier:a.filter(t=>t.earlier).length,
    recovered:a.filter(t=>t.restored).length,identical:a.filter(t=>!t.changes).length};
}
export async function main(dir,path,shard,n){
  const {rows}=admitted(dir),protocol=digest(read(evidence+'U562a-protocol.json'));
  const prior=read(evidence+'U560b-delays.json.gz'),observed=read(evidence+'U560c-delayed-motion.json.gz');
  assert.equal(prior.summary.proof,digest(prior.records));assert.equal(observed.summary.parent,prior.summary.proof);
  assert.equal(observed.summary.proof,digest(observed.records));
  const records=[];
  for(const [j,w]of observed.records.entries()){
    if(shard>=0&&j%n!==shard)continue;
    const tasks=new Map(),control=prior.records.find(t=>t.code===w.code);
    for(const t of w.items.filter(t=>t.first>1))tasks.set(t.at,slots(t,control.items.find(r=>r.at===t.at)));
    if(!tasks.size)continue;
    const row=rows.find(t=>t.code===w.code);
    assert.equal(row.hash,control.reference);
    const file=join(path,w.code+'.json.gz');
    const identity=digest({protocol,opening:row.opening,reference:row.hash,source:observed.summary.proof,tasks:[...tasks]});
    if(!existsSync(file)){assert(shard>=0);save(file,await execute(row,tasks,identity))}
    const data=read(file);assert.equal(data.identity,identity);
    assert.deepEqual(data.experiments.map(t=>t.at),[...tasks.keys()]);
    for(const t of data.experiments){
      const r=w.items.find(v=>v.at===t.at);
      t.noCue=r.subjects.filter(s=>s.j===r.first).every(s=>s.immediate==='same');
      Object.assign(t,verify(t,control.items.find(r=>r.at===t.at),tasks.get(t.at),row));
      t.results=t.results.map(u=>align(u,row));
    }
    records.push(data);
    console.log(j,tasks.size,data.costs.paid);
  }
  if(shard<0){
    const all=summaryOf(records);
    const noCue=summaryOf(records.map(w=>({...w,experiments:w.experiments.filter(t=>t.noCue)})));
    assert.equal(all.questions,observed.summary.delayed.n);assert.equal(noCue.questions,observed.summary.allEqual.n);
    const summary={protocol,parent:observed.summary.proof,proof:digest(records),all,noCue,
      costs:Object.fromEntries(Object.keys(records[0].costs).map(k=>[k,sum(records,t=>t.costs[k])]))};
    save(evidence+'U562b-deadline.json',summary);save(evidence+'U562b-deadline.json.gz',{summary,records});
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [dir,path,shard,n]=process.argv.slice(2);
  await main(dir,path,Number(shard),Number(n));
}
