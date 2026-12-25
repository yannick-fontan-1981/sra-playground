// Shared second audit only. The primary physical replays in replay.mjs
// are still performed for every policy. No data survives the process.
import assert from 'node:assert/strict';
import {check,digest} from './harness.mjs';
import {replay} from './replay.mjs';

export function audits(limit=256*1024*1024){
  const memory=new Map();
  const counts={executions:0,executed:0,reused:0,rechecked:0,bytes:0};
  async function visit(row,observer){
    check(row);
    const key=digest([row.code,row.seed,row.view,row.opening,row.hash,row.won,row.state]);
    const known=memory.get(key);
    if(known){
      const {states,receipt}=known;
      assert.equal(states.length,row.steps.length+1);
      let before=JSON.parse(states[0]);
      assert.equal(digest(before),row.opening);
      for(const [i,step] of row.steps.entries()){
        const after=JSON.parse(states[i+1]);
        assert.equal(digest(after),step.after);
        await observer(before,after,i,step);
        before=after;
      }
      counts.reused++;counts.rechecked+=row.steps.length;
      return structuredClone(receipt);
    }
    const states=[];
    const receipt=await replay(row,async (before,after,i,step)=>{
      if(!i)states.push(Buffer.from(JSON.stringify(before)));
      states.push(Buffer.from(JSON.stringify(after)));
      await observer(before,after,i,step);
    });
    counts.executions++;counts.executed+=row.steps.length;
    const size=states.reduce((a,t)=>a+t.length,0);
    if(size&&counts.bytes+size<=limit){
      memory.set(key,{states,receipt:structuredClone(receipt)});
      counts.bytes+=size;
    }
    return receipt;
  }
  return {visit,counts};
}
