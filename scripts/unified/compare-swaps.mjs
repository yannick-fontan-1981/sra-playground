// Replication of two-step interventions on declared public development
// runs. Each restoration is verified outside the pilot and charged.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {interaction} from './interference.mjs';

const receipt=s=>({after:signature(s),film:digest(s.frames)});
const open=(s,t)=>s.levelsCompleted<t.level&&s.state==='NOT_FINISHED';
export async function run(row,record,observe){
  const h=dispatcher(row.seed),b=bench(h,row),items=[];
  const times=new Set(record.items.filter(t=>t.j===t.i+1).map(t=>t.i));
  try{
    let s=await b.prefix(0),prior;
    for(const [i,t]of row.steps.entries()){
      let current;
      assert.equal(signature(s),b.expected(i));
      if(times.has(i)){
        const x=s.frame;
        const other=row.steps[i+1];
        assert(t.level===other.level&&s.availableActionIds.includes(other.action));
        const start=await b.call(other),trail=[receipt(start)];
        let second;
        if(open(start,t)&&start.availableActionIds.includes(t.action)){
          second=await b.call(t);trail.push(receipt(second));
        }
        let state=second??start,isolated=!second;
        if(second&&open(second,t)&&state.canUndo){
          b.costs.attempted++;
          state=await b.call({action:'undo'});
          isolated=signature(state)===trail[0].after;
          if(isolated)b.costs.undo++;
        }
        const reset=await b.restore(i,state,!isolated||!open(state,t),!i||row.steps[i-1].level!==t.level);
        s=reset.state;assert.equal(signature(s),b.expected(i));
        current={i,x,start,second,trail,method:reset.restoration};
      }
      s=await b.advance(i);
      if(prior){
        const {i:j,x,start,second,trail,method,first}=prior;
        assert.equal(i,j+1);
        const usable=second&&[start,first,second,s].every(v=>open(v,t));
        const contrast=usable?interaction(x,first.frame,start.frame,s.frame,second.frame):undefined;
        if(contrast&&observe)observe(j,x,first.frame,start.frame,s.frame,second.frame);
        const reason=contrast?'readable':!open(start,t)?'first stop':!second?'unavailable':
          !open(second,t)?'other end':!open(s,t)?'reference end':'different format';
        items.push({i:j,trail,method,reason,contrast});
      }
      prior=current&&{...current,first:s};
    }
    assert(!prior&&s.state==='WIN');
    assert.equal(items.length,times.size);
    assert.equal(b.costs.paid,b.costs.attempted+b.costs.repeated+row.steps.length+sum(items,t=>t.trail.length));
    return {code:row.code,hash:row.hash,items,costs:b.costs};
  }finally{h.close()}
}
export async function main(input,out,part,count){
  const p=read(evidence+'U509a-protocol.json'),a=read(evidence+'U496b-readings.json.gz');
  assert.equal(digest(a.records),a.summary.proof);
  const {rows}=admitted(input),data=[],protocol=digest(p);
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const file=join(out,row.code+'.json.gz');
    const r=a.records.find(t=>t.code===row.code);
    assert.equal(r.source,row.hash);
    if(!existsSync(file)){
      assert(part>=0);
      const result=await run(row,r);
      save(file,{...result,protocol,parent:digest(r)});
    }
    const result=read(file);
    assert.equal(result.protocol,protocol);assert.equal(result.hash,row.hash);
    assert.equal(result.parent,digest(r));data.push(result);
    console.log(i,result.items.length,result.costs.paid);
  }
  if(part<0){
    const orders=read(evidence+'U493c-adjacent.json.gz'),measure=read(evidence+'U499b-material.json.gz');
    assert.equal(digest(orders.all),orders.summary.proof);assert.equal(digest(measure.data),measure.summary.proof);
    for(const w of data){
      const source=orders.all.find(t=>t.code===w.code),checker=measure.data.find(t=>t.code===w.code);
      for(const t of w.items){
        const trial=source.cases.find(q=>q.i===t.i).trials[0];
        const item=checker.items.find(x=>x.i===t.i);
        assert.equal(t.trail[0].after,item.ref);assert.equal(t.trail[0].film,item.film);
        assert.deepEqual(t.trail,trial.history.slice(0,2).map(({after,film})=>({after,film})));
      }
    }
    const items=data.flatMap(w=>w.items);
    const costs=Object.fromEntries(Object.keys(data[0].costs).map(k=>[k,sum(data,w=>w.costs[k])]));
    const summary={protocol,proof:digest(data),parents:[a.summary.proof,orders.summary.proof,measure.summary.proof],
      n:items.length,results:Object.fromEntries([...Map.groupBy(items,t=>t.reason)].map(([k,v])=>[k,v.length])),costs};
    save(evidence+'U509b-effects.json.gz',{summary,data});console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,out,i,n]=process.argv.slice(2);
  await main(input,out,Number(i),Number(n));
}
