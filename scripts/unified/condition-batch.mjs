// Keep the precommitted predictions of the full trajectory fixed. A
// shortened prefix is an examiner diagnostic, never a new pilot input.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {read,digest,save} from './harness.mjs';
import {signature,bench} from './interventions.mjs';
import {cases,summarize} from './effect-suffix.mjs';
import {admitted} from './observed-repertoire.mjs';

export async function batch(folder,source){
  const a=read(source),{rows}=admitted(folder);
  assert.deepEqual(a.summary,summarize(a.out));
  const queries=cases(rows);
  assert.equal(a.input,digest(queries));
  const log=[];
  for(const [code,items] of Map.groupBy(queries.filter(x=>!x.predicted),x=>x.code)){
    const r=rows.find(x=>x.code===code);
    const h=dispatcher(r.seed),b=bench(h,r);
    const skip=new Set(items.map(r=>r.index)),checks=[];
    try{
      let state=await b.prefix(0),end=state.levelsCompleted;
      for(const [i,k]of r.steps.entries()){
        if(skip.has(i)){
          const before=signature(state);
          checks.push({index:i,identical:before===k.after,prefix:before===b.expected(i)});
          continue;
        }
        if(typeof k.action!=='number'||!state.availableActionIds.includes(k.action))break;
        state=await b.call(k);
        if(state.state==='GAME_OVER')break;
      }
      const won=state.state==='WIN',spent=b.costs.paid;
      const altered=signature(state),gain=state.levelsCompleted-end;
      const control=await b.prefix(r.steps.length);
      assert.equal(control.state,'WIN');
      log.push({code,indices:[...skip],checks,spent,won,gain,
        control:r.steps.length,hash:r.hash,altered,same:altered===signature(control),paid:b.costs.paid});
    }finally{h.close()}
  }
  return {anchor:a.input,log};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,source,target]=process.argv.slice(2);
  const v=await batch(folder,source);
  if(target)save(target,v);
  console.log(JSON.stringify(v.log.map(({checks,indices,spent,gain,control,won,same,paid})=>
    ({omitted:indices.length,identical:checks.every(t=>t.identical&&t.prefix),spent,gain,control,won,same,paid}))));
}
