// Search over edits. Deletion and appending do not commute, but a
// deletion of an appended suffix is dominated by omitting it. Test
// repetitions of the resulting word without a new edit until an
// earlier world recurs, time runs out or a terminal effect is reached.
import {achieved,signature,interpreter} from './reciprocal-steps.mjs';

function* alternatives(original,alphabet,capacity,left,run,stats){
  const seen=new Set();
  function* append(word,letters,edits){
    if(!run.open())return;
    if(!letters){
      const k=word.join(',');
      if(!word.length||seen.has(k))return;
      seen.add(k);
      stats.candidates++;
      yield {word,edits};
      return;
    }
    for(const color of alphabet){
      if(!run.pay())return;
      yield* append([...word,color],letters-1,[...edits,{add:color}]);
      if(run.stats.cut)return;
    }
  }
  function* shorten(word,toRemove,below,extra,edits){
    if(!toRemove){yield* append(word,extra,edits);return}
    if(!run.open())return;
    for(let i=below-1;i>=toRemove-1;i--){
      if(!run.pay())return;
      yield* shorten(word.toSpliced(i,1),toRemove-1,i,extra,[...edits,{remove:i}]);
      if(run.stats.cut)return;
    }
  }
  for(let n=0;n<left&&n<=original.length+capacity;n++){
    for(let k=0;k<=Math.min(n,original.length);k++){
      if(n+original.length-2*k>capacity)continue;
      yield* shorten(original,k,original.length,n-k,[]);
      if(run.stats.cut)return;
    }
  }
}

export function synthesize(x,laws,left,cost,options={}){
  if(!left||!cost.budget.walks||!laws.length)return;
  cost.budget.walks--;
  const reserve=Math.min(6000,Math.floor(cost.budget.edges/8));
  const run=interpreter(x,cost);
  const stats=Object.assign(run.stats,{candidates:0,revisited:0,disputed:0,proposals:0});
  const alphabet=x.cards.map(t=>t.color);
  if(options.reverseKeys)alphabet.reverse();
  // The same task can require fewer edits, yet many more appeals.
  // Preserve the first robust witness while refining it within the
  // original budget. Reserve evidence and continuation costs.
  let best;
  const floor=cost.budget.edges/2;
  for(const candidate of alternatives(x.state.word,alphabet,x.capacity,left,run,stats)){
    const {edits,word}=candidate;
    if(best&&(edits.length+1>=best.price||cost.budget.edges<floor))break;
    const horizon=Math.min(options.onceOnlySequence?1:Infinity,(best?best.price-1:left)-edits.length);
    if(!horizon)continue;
    const start={sites:x.state.sites,sizes:[word.length,...x.state.sizes.slice(1)],word};
    for(const {roles,penalty} of laws){
      if(cost.budget.edges<reserve||!run.pay()){
        stats.cut=true;
        return {stats,answer:best};
      }
      if(!x.danger.size&&!word.some(c=>roles.get(c)==='erode'))continue;
      const explored=new Set();
      let s=start;
      for(let ticks=1;ticks<=horizon;ticks++){
        if(!run.pay())return {stats,answer:best};
        const id=signature(s);
        if(explored.has(id)){stats.revisited++;break}
        explored.add(id);
        s=run.cycle(s,roles);
        if(!s)return {stats,answer:best};
        if(s.sites[0]<0)break;
        if(achieved(s)){
          stats.proposals++;
          const states=run.verify(start,roles,ticks);
          if(!states){stats.disputed++;break}
          const price=edits.length+ticks;
          if(!best||best.price>price)best={...candidate,states,ticks,roles,penalty,price};
          if(options.firstSequence)return {stats,answer:best};
          break;
        }
      }
    }
  }
  return {stats,answer:best};
}
