import assert from 'node:assert/strict';
import {TimingStudy,envelope} from '../../src/gsa/factors/checkpoints.mjs';
import {ordersOf} from '../../src/gsa/factors/reassignments.mjs';
import {admissible} from '../../src/gsa/factors/tides.mjs';
import {horizon} from '../../src/gsa/factors/horizon.mjs';

// Mixed signs, unequal capacities, changing number of quantities,
// partial failures and complete cancellations. Enumerate every order
// independently of the extremal bound used by the running pilot.
export function timingTrials(){
  let samples=0,permutations=0,recoveries=0,robust=0,bad=0,late=0;
  const records=Object.fromEntries(['close','immediate','final'].map(t=>[t,new TimingStudy()]));
  for(const width of [1,2,5])for(const size of [2,3,4,5])for(let k=0;k<23;k++){
    const start=Array.from({length:width},(_,i)=>(i+2*k)%4);
    const limits=start.map((x,i)=>[-1-(i%2),4+(i%3)]);
    const accept=x=>admissible(x,limits);
    const effects=Array.from({length:size},(_,i)=>start.map((_,j)=>((i+1)*(k+3)+j*3)%9-4));
    const q=envelope(start,effects,accept);
    const {orders}=ordersOf(size);
    let safe=true;
    for(const word of orders){
      let value=start;
      const events=word.map((id,at)=>{
        value=value.map((v,j)=>v+effects[id][j]);
        return {at,holds:accept(value)};
      });
      const all=events.every(t=>t.holds),close=events.at(-1).holds;
      const end=k%2===1;
      if(!all)safe=false;
      assert.equal(close,q.close);assert.deepEqual(value,q.end);
      if(!all&&close)recoveries++;
      if(!end&&!close)late++;
      for(const [law,trial]of Object.entries(records)){
        const observed=law==='immediate'?all:law==='close'||end?close:true;
        const verdict=trial.observe(events,{end,observed});
        assert(!verdict.refutes.includes(law));
      }
      permutations++;
    }
    assert.equal(q.all,safe);
    if(q.all)robust++;
    if(!q.close)bad++;
    samples++;
  }
  for(const [law,record]of Object.entries(records)){
    // Keep discriminatory examples in the current context.
    for(const holds of [[false,true],[true,false],[true,true]]){
      const events=holds.map((holds,at)=>({holds,at}));
      record.observe(events,{end:false,observed:law==='immediate'?holds.every(Boolean):
        law==='close'?holds.at(-1):true});
    }
    assert.equal(record.assessment().supported,law);
  }
  // A rule successful on the last horizon may still force a refused turn.
  const begin={values:[0],limits:[[-1,1]]};
  const series=[[{impulse:[2]}],[{impulse:[-2]}]];
  assert(!horizon(begin,series));
  assert(horizon(begin,series,{finalOnly:true}));
  return {samples,permutations,recoveries,robust,bad,late,laws:Object.keys(records).length};
}
