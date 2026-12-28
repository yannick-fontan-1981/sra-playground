// Independent forward checks on finite stocks and controller histories.
// No trajectory, observation, palette or action from the evaluation panel.
import assert from 'node:assert/strict';
import {Intervals,interval} from '../../src/gsa/factors/decision-intervals.mjs';
import {WitnessPaths} from '../../src/gsa/factors/witness-paths.mjs';

export function gaps(){
  // Stasis, passive time, debit, simultaneous drain, supply and long batch.
  const kinds=[[0,0],[1,0],[0,2],[1,1],[0,-2],[3,1]];
  let trials=0,naive=0,early=0,accepted=0,guarantees=0,unresolved=0;
  function run(series){
    if(series.length){
      const events=series.map(([progress,spent],i)=>({progress,spent,at:3*i+2}));
      const ledger=new Intervals();
      ledger.observe('whole',events,1);
      ledger.observe('cut',events,1,{cut:true});
      for(const n of [1,2,4,8])for(const budget of [1,2,3,6]){
        let time=0,stock=budget;
        const prefix=series.map(([gain,amount])=>[time+=gain,stock-=amount]);
        const safe=prefix.every(([_,v])=>v>0);
        const complete=safe&&time>=n;
        const q=ledger.project('whole',n,budget);
        const u=ledger.project('cut',n,budget);
        assert.equal(q.supported,safe);
        assert.equal(q.completes,complete);
        if(safe&&time<n){assert(!u.supported&&!u.unsafe);unresolved++}
        if(u.supported){assert(complete);guarantees++}
        // A policy whose horizon really stops immediately requires a distinct answer.
        const paid=prefix.findIndex(([x])=>x>=n);
        const instant=paid>=0&&prefix.slice(0,paid+1).every(([_,v])=>v>0);
        assert.equal(interval(n,budget,events,{untilReturn:false}).complete,instant);
        early+=Number(instant!==complete);
        naive+=Number((stock>0&&time>=n)!==complete);
        accepted+=Number(complete);trials++;
      }
    }
    if(series.length<4)for(const pair of kinds)run([...series,pair]);
  }
  run([]);
  return {trials,naive,early,accepted,guarantees,unresolved};
}
export function paths(){
  let trials=0,shorter=0,conflicts=0,blocked=0;
  // Emulate a chain of machines. An optional tool may jump forward
  // across stations. The operator can restore a stack or start over.
  for(let n=3;n<=11;n++)for(let span=2;span<n;span++)for(let mask=0;mask<16;mask++){
    const g=new WitnessPaths(),cost=Array(n).fill(Infinity),world=i=>({station:i,unit:n});
    cost[0]=0;
    const link=(i,c,j,host=false)=>g.note(world(i),c,world(j),{host});
    const steps=q=>q.indexes.map(i=>{
      const r=g.events[i];
      return {before:world(r.from),action:r.action,after:world(r.to)};
    });
    const move={id:'carry',span},next={id:'shift'};
    for(let i=0;i<n-1;i++)link(i,next,i+1);
    link(n-1,'restore',0,true);link(0,'undo',n-1,true);
    assert.equal(g.route(g.identify(world(n-1))).commands.length,n-1);
    for(let i=0;i<n-1;i++){
      cost[i+1]=Math.min(cost[i]+1,cost[i+1]);
      if(i+span>=n||!(mask&(1<<(i%4))))continue;
      link(i,move,i+span);
      const obsolete=g.route(g.identify(world(i+span)));
      if((i+span+mask)%3===0){
        link(i,move,i+1);
        assert(!g.anticipate(world(i),move));
        if(obsolete.commands.some(t=>t.id==='carry')&&
          obsolete.indexes.some(ix=>g.events[ix].conflict)){
          assert(!g.check(obsolete,steps(obsolete)));blocked++;
        }
        conflicts++;
      }else cost[i+span]=Math.min(cost[i+span],cost[i]+1);
    }
    const q=g.route(g.identify(world(n-1)));
    assert(g.check(q,steps(q)));assert.equal(q.commands.length,cost.at(-1));
    assert(q.commands.every(t=>typeof t==='object'));
    if(cost.at(-1)<n-1)shorter++;
    trials++;
  }
  return {trials,shorter,conflicts,blocked};
}
