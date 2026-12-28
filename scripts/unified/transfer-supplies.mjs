// Independent synthetic tasks. Identifiers are permuted, receptacles
// may overlap the initial stock, and demand may form an occupied cycle.
import assert from 'node:assert/strict';
import {Stock,restoreLayout,simplify} from '../../src/gsa/factors/residual-stock.mjs';
export function exercise(seed=39119,nTrials=2400){
  const draw=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(n*(seed/4294967296))};
  const shuffle=a=>{
    a=a.slice();
    for(let i=a.length-1;i>0;i--){const j=draw(i+1);[a[i],a[j]]=[a[j],a[i]]}
    return a;
  };
  const ids=n=>Array.from({length:n},(_,i)=>i);
  const report={trials:nTrials,correct:0,cycles:0,unsafe:0,cyclesRefused:0,wrongOrigin:0,
    rebuilt:0,naive:0,fungible:0,alien:0};
  for(let k=0;k<nTrials;k++){
    const n=3+draw(16),spare=k%3===0?0:k%3===1?n:draw(n)+1;
    const all=ids(n+spare);
    const initial=shuffle(ids(n).concat(Array(spare).fill(null))),goals=shuffle(all).slice(0,n);
    const points=shuffle(all).map(t=>[7*t+5,3*t+11].join(','));
    const kinds=ids(n).map(i=>'k'+(k%2?i:i%3));
    if(new Set(kinds).size<n)report.fungible++;
    const h=new Stock({initial,goals,points,kinds,empty:'free'});
    const image=v=>({objects:v.map((i,j)=>({p:points[j].split(',').map(Number),kind:i==null?'free':kinds[i]}))});
    let physical=initial.slice();
    const move=({from,to})=>{
      assert.notEqual(physical[from],null);
      [physical[from],physical[to]]=[physical[to],physical[from]];
      const s=image(physical);
      s.objects[draw(physical.length)].kind='alien';
      if(!h.record(from,to,s))report.alien++;
      assert(h.record(from,to,image(physical)));
      assert.deepEqual(h.state,physical);
    };
    const m=1+draw(n);
    for(let j=0;j<m;j++){
      const from=physical.indexOf(draw(n));
      const to=(from+1+draw(physical.length-1))%physical.length;
      move({from,to});
    }
    const plan=restoreLayout(physical,goals,true);
    const free=restoreLayout(physical,goals,false);
    if(!free)report.cycles++;
    if(!free&&!h.swaps){
      if(h.residual())report.unsafe++;
      else report.cyclesRefused++;
    }
    for(const t of plan.moves){
      assert.equal(physical[t.from],t.item);
      assert.equal(physical[t.to],t.displaced);
      move(t);
    }
    if(goals.every((t,i)=>physical[t]===i))report.correct++;
    const proof=simplify(initial,h.events,goals,true);
    if(proof.stale.length)report.wrongOrigin++;
    if(proof.erasureWorks)report.naive++;
    const fresh=initial.slice();
    for(const t of proof.rebuilt){
      assert.equal(fresh[t.from],t.item);
      [fresh[t.from],fresh[t.to]]=[fresh[t.to],fresh[t.from]];
    }
    if(goals.every((t,i)=>fresh[t]===i))report.rebuilt++;
  }
  return report;
}
if(import.meta.main)console.log(exercise());
