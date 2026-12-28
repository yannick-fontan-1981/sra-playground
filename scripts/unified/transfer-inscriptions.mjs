// Acyclic networks with consumable caches and an optional preparation.
// Compare the common planner with enumeration of every legal path.
import assert from 'node:assert/strict';
import {fundRoute} from '../../src/gsa/factors/route-finance.mjs';
import {costGoal} from '../../src/gsa/factors/search.mjs';
export function alternateFunding(trials=2048,seed=781){
  const draw=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
  const totals={trials,geometric:0,financed:0,noRoute:0,cheaperFirst:0,conditional:0,preparation:0};
  for(let k=0;k<trials;k++){
    const n=5+draw(7),capacity=3+draw(20),available=1+draw(capacity);
    const arcs=[],cache=[];
    for(let i=0;i<n;i++){
      for(let j=i+1;j<=Math.min(i+3,n);j++)if(j===i+1||draw(3))
        arcs.push({from:i,to:j,cost:1+draw(6),prepare:!draw(4)});
      if(i&&draw(2))cache.push({i,value:1+draw(capacity),requires:!draw(2)});
    }
    const all=[];
    function walk(i,balance,opened,cost,ok,steps){
      if(i===n){all.push({cost,steps,ok});return}
      for(const a of arcs)if(a.from===i){
        const ready=opened||a.prepare;
        const found=cache.find(t=>t.i===a.to&&(!t.requires||ready));
        const next=Math.min(capacity,balance-a.cost+(found?.value??0));
        walk(a.to,next,ready,cost+a.cost,ok&&balance>=a.cost,steps.concat({command:a,
          edge:{state:{i:a.to,opened:ready},cost:a.cost}}));
      }
    }
    walk(0,available,false,0,true,[]);
    all.sort((a,b)=>a.cost-b.cost);
    const complete=s=>s.i===n;
    const model={start:{i:0,opened:false},identify:s=>[s.i,s.opened].join(),
      remaining:n*6,complete,goals:[costGoal(complete)],
      operators:arcs.map(a=>({command:a,project:s=>s.i===a.from?
        {state:{i:a.to,opened:s.opened||a.prepare},cost:a.cost}:undefined}))};
    const budget={available,capacity,offers:cache,rate:1,
      touch:(t,s)=>s.i===t.i&&(!t.requires||s.opened)};
    const result=fundRoute(model,budget,all[0].steps);
    const best=all.find(t=>t.ok);
    const chosen=all.find(t=>t.steps.length===result.path.length&&t.steps.every((p,i)=>p.command===result.path[i].command));
    assert(chosen);
    assert.equal(chosen.ok,!!best);
    if(!best){totals.noRoute++;continue}
    assert.equal(chosen.cost,best.cost);totals.financed++;
    if(all[0].ok)totals.geometric++;
    if(best.cost>all[0].cost)totals.cheaperFirst++;
    const balance=result.proof.preferred??result.proof.first;
    if(balance.without<0)totals.conditional++;
    if(balance.receipts.some(t=>t.items.some(o=>cache[o.i].requires)))totals.preparation++;
  }
  return totals;
}
if(import.meta.main)console.log(alternateFunding());
