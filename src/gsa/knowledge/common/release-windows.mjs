// A hold is evidence about a payment, not about every pending action.
// Group by observed incidence. Fall back to an exact setting if two
// outcomes within that group disagree. A lower bound permits trying
// a continuation, but never certifies that a deadline will be met.
import {canonical} from './knowledge.mjs';
const bounds=times=>[Math.min(...times),Math.max(...times)];
const modes=['global','lower','inherited','measured','combined','withheld'];

export function validTiming(mode){
  if(!modes.includes(mode))throw Error('Unknown temporal policy');
  return mode;
}
export function releaseWindows(x,ids,inherited,mode,cost){
  validTiming(mode);
  if(mode==='global')return null;
  const n=ids.length,m=x.observed.length;
  if(!cost.assess(0,2+n*(4+2*m)))return {cut:true};
  const policy=mode==='withheld'?'combined':mode;
  const recorded=x.observed.filter(t=>t.duration!=null);
  const profiles=Map.groupBy(recorded,t=>x.jobs[t.index].domain);
  const windows={},duration=Array(x.jobs.length).fill(1);
  for(const i of ids){
    const job=x.jobs[i],value=inherited[i];
    const witnesses=profiles.get(job.domain)??[];
    let source='lower-bound',lower=1,upper=null;
    const evidence=witnesses.map(t=>t.duration);
    if(value!=null&&policy!=='measured'&&policy!=='lower'){
      source='inherited';lower=value;upper=null;
    }
    if(evidence.length&&(policy==='combined'||policy==='measured')){
      [lower,upper]=bounds(evidence);source='incidence';
      if(lower!==upper){
        const relation=canonical(job.facts);
        const near=witnesses.filter(t=>canonical(x.jobs[t.index].facts)===relation);
        if(near.length){
          [lower,upper]=bounds(near.map(t=>t.duration));source='setting';
        }
        if(lower!==upper)source='conflict';
      }
    }
    windows[i]={source,lower,upper,witnesses:evidence.length};
    duration[i]=lower;
  }
  return {windows,duration,applied:mode!=='withheld'};
}
