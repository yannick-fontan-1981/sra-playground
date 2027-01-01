// Apply independent predicates to a domain. Identical restrictions do
// not count as votes. At a tied strength all conditions are simultaneous.
import {directAccount} from '../atlas/direct.mjs';
export function restrict(size,proofs,cost,options={}){
  const all=Array.from({length:size},(_,i)=>i);
  const bins=new Map();
  for(const p of proofs){
    if(!Number.isFinite(p.weight)||p.accepts.length!==size)throw Error('Invalid evidence');
    if(!p.accepts.some(Boolean)||p.accepts.every(Boolean))continue;
    const id=p.accepts.map(Number).join('');
    const old=bins.get(id);
    if(!old||old.weight<p.weight)bins.set(id,p);
  }
  const levels=Map.groupBy(bins.values(),t=>options.flatEvidence?0:t.weight);
  const rounds=[];
  let live=all;
  for(const weight of [...levels.keys()].sort((a,b)=>b-a)){
    const tests=options.oneRule?levels.get(weight).slice(0,1):levels.get(weight);
    if(!cost.assess(1,tests.length*live.length))return {rounds,cut:'restriction-budget',live:[]};
    const roles=live.map(i=>tests.map(t=>Number(t.accepts[i])));
    const q=cost.q??directAccount({limit:1});
    const accepted=q.ask('binding.compatible',{'binding.roles':roles,
      'binding.signs':tests.map(()=>1),'binding.unknown':-1},'intersection-of-conditions').value;
    if(!accepted)return {rounds,cut:'missing-restriction',live:[]};
    const next=accepted.map(i=>live[i]);
    rounds.push({weight,from:live.length,kept:next.slice(),terms:tests.map(t=>t.basis)});
    if(!next.length)return {rounds,conflict:true,live:[]};
    live=next;
    if(live.length===1||options.oneRule)break;
  }
  return {live,rounds};
}