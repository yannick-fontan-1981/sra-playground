// Physically execute forecasts that differed from the route ultimately
// selected. The teacher never gets to observe the branch during its run.
import assert from 'node:assert/strict';
import {digest,save,read,game} from './harness.mjs';
import {archive,reference} from './teaching-sources.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {horizons} from './teaching-claims.mjs';

const command=step=>typeof step==='number'?{action:step}:
  Array.isArray(step)?{action:6,point:{x:step[0],y:step[1]}}:step;
export async function continuations(r,events){
  const rows=horizons(events);
  const h=dispatcher(r.seed);
  const b=bench(h,r);
  const trials=[];
  try{
    for(const t of rows.filter(t=>!t.equal)){
      const i=t.index-1,level=r.steps[i].level;
      const {before,trajectory}=events[i].proposal;
      const remaining=game.get(r.code).budgets[level-1]-i+r.steps.findIndex(z=>z.level===level);
      assert(remaining>=trajectory.length);
      let w=await b.prefix(i);
      assert.equal(signature(w),before);
      const observations=[];
      for(const step of trajectory){
        const k=command(step);
        if(w.state!=='NOT_FINISHED'||!w.availableActionIds.includes(k.action))break;
        w=await b.call(k);
        observations.push({after:signature(w),film:digest(w.frames),credit:w.levelsCompleted>=level});
        if(w.levelsCompleted>=level)break;
      }
      const win=w.levelsCompleted>=level;
      trials.push({index:t.index,before,level,remaining,trajectory,observations,win,
        exact:win&&observations.length===trajectory.length});
    }
  }finally{h.close()}
  return {source:r.hash,rows,trials};
}
if(import.meta.main){
  const [op='--replay',code='CAVA']=process.argv.slice(2);
  const {source:r}=reference(code);
  const {events}=read(archive+'decisions/'+code+'.json.gz');
  const result=await continuations(r,events);
  assert(result.rows.length);
  const file=archive+'plans/'+code+'.json.gz';
  if(op==='--write')save(file,result);
  else{assert.equal(op,'--replay');assert.deepEqual(result,read(file))}
  console.log({forecasts:result.rows.length,identical:result.rows.filter(t=>t.equal).length,
    switched:result.trials.length,exact:result.trials.filter(t=>t.exact).length});
}
