// Minimal reproduction of the adjacent-order control. Intended for an
// independent check without rerunning the full grid of insertion points.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,evidence,save,read,game} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {admitted} from './observed-repertoire.mjs';
import {schedules,delayed} from './prepare-later.mjs';

export function project(d){
  return {code:d.code,source:d.source,parent:d.parent,cases:d.cases
    .filter(t=>t.trials[0]?.at===1).map(t=>({...t,trials:t.trials.slice(0,1)}))};
}
async function replay(row,parent){
  const h=dispatcher(row.seed),b=bench(h,row);
  const cases=[];
  try{
    let s=await b.prefix(0);
    for(const {level,first,last,branches}of parent.chunks){
      const limit=game.get(row.code).budgets[level-1];
      for(let i=first;i<=last;i++){
        const t=branches.find(t=>t.i===i&&!t.omitted);
        if(t){
          const [original,trial]=schedules(row.steps,i,t.plan);
          if(trial?.at===1){
            const start=Date.now();
            console.log('start',i,b.costs.paid);
            const r=await delayed(b,row,s,t,trial,level,first,limit);
            s=r.state;
            cases.push({i,level,base:b.expected(i),original,trials:[r.trial]});
            console.log('end',i,b.costs.paid,Date.now()-start);
          }
        }
        assert.equal(signature(s),b.expected(i));s=await b.advance(i);
      }
    }
    assert.equal(s.state,'WIN');
    return {code:row.code,source:row.hash,parent:digest(parent),cases,costs:b.costs};
  }finally{h.close()}
}
if(import.meta.main){
  const [input,out,index]=process.argv.slice(2);
  const {rows}=admitted(input);
  const source=read(evidence+'U451b-prerequisites.json.gz');
  assert.equal(digest(source.all),source.summary.proof);
  const row=rows[Number(index)];assert(row);
  const parent=source.all.find(t=>t.code===row.code);assert.equal(row.hash,parent.source);
  const result=await replay(row,parent);
  save(join(out,row.code+'.json.gz'),result);
  console.log(index,result.cases.length,result.costs);
}
