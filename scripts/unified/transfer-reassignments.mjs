// Remote technicians with distinct qualifications, battery reserves,
// and initial set-up prices. Independent of any display, engine
// observation or recorded puzzle. The reference is feasible by design.
import assert from 'node:assert/strict';
import {substitutes,ordersOf} from '../../src/gsa/factors/reassignments.mjs';
import {indices,sorted,sameEncoding as same} from '../../src/gsa/factors/collections.mjs';

export function deployments(nTrials=960,seed=7391){
  const pick=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
  const r={trials:nTrials,immediate:0,once:0,continued:0,cheaper:0,invalid:0,blocked:0,
    delayed:0,saved:0,capacity:0};
  for(let k=0;k<nTrials;k++){
    const n=2+k%4,depth=2+pick(7),roster=indices(n),roles=2+pick(4);
    const base=roster.map(i=>i<2?0:pick(n)),position=base.slice();
    const schedule=indices(depth).map((_,step)=>roster.map(i=>{
      const from=position[i],to=pick(n);position[i]=to;
      return {job:step*n+i,from,to,power:1+pick(4),skill:pick(roles)};
    }));
    const prices=roster.map(i=>roster.map(j=>i===j?5:pick(7)));
    const credentials=roster.map(i=>new Set(schedule.map(t=>t[i].skill).concat(indices(roles).filter(()=>pick(2)))));
    const energy=roster.map(i=>schedule.reduce((s,a)=>s+a[i].power,0)+pick(4));
    const opening={at:base,left:energy,done:0};
    const cost=a=>a.reduce((s,t,i)=>s+prices[i][t.job],0);
    function simulate(start,path){
      const at=start.at.slice(),left=start.left.slice(),out=[];
      for(const stage of path){
        for(const [i,t]of stage.entries()){
          if(at[i]!==t.from||!credentials[i].has(t.skill)||left[i]<t.power)return;
          at[i]=t.to;left[i]-=t.power;
        }
        out.push({at:at.slice(),left:left.slice(),done:out.length+1});
      }
      return out;
    }
    const q=substitutes(schedule,{opening,cost,simulate,complete:s=>s.done===depth,
      equivalent:(a,b)=>same(sorted(a.at),sorted(b.at))});
    // Independent validation by tracing each worker's sequence of sites,
    // qualifications and total charge. No planner state or simulator.
    function valid(path){
      for(const i of roster){
        const tasks=path.map(t=>t[i]);
        if(!tasks.every((t,j)=>credentials[i].has(t.skill)&&t.from===(j?tasks[j-1].to:base[i])))return false;
        if(tasks.reduce((s,t)=>s+t.power,0)>energy[i])return false;
      }
      return true;
    }
    const choices=ordersOf(n).orders.map(seq=>{
      const tree=schedule.map(a=>seq.map(i=>a[i]));
      const direct=[tree[0],...schedule.slice(1)];
      return {tree,direct,now:valid([tree[0]]),later:valid(tree),kept:valid(direct),price:cost(tree[0])};
    }).filter(t=>t.now).sort((a,b)=>a.price-b.price);
    const best=choices[0];
    r.immediate++;r.once+=Number(best.kept);r.continued+=Number(best.later);
    if(choices.some(t=>t.later&&!t.kept))r.delayed++;
    if(choices.some(t=>!t.later&&!t.kept))r.blocked++;
    if(!valid(q.path))r.invalid++;
    const exact=choices.find(t=>t.kept||t.later);
    assert.equal(q.proof.price,exact.price);assert.equal(cost(q.path[0]),exact.price);
    if(exact.price<cost(schedule[0]))r.cheaper++;
    r.saved+=cost(schedule[0])-exact.price;
    r.capacity+=cost(schedule[0]);
  }
  return r;
}
if(import.meta.main)console.log(deployments());
