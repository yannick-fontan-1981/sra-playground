// Apply independent predicates to a domain. Identical restrictions do
// not count as votes. At a tied strength all conditions are simultaneous.
import {directAccount} from '../atlas/direct.mjs';

// The atlas accepts at most 512 alternatives by 512 conditions per
// question. Intersect every column block and reunite disjoint row
// blocks. Reserve the whole round before seeing any survivor.
const width=512;
function intersection(live,tests,cost){
  const pages=Math.ceil(live.length/width)*Math.ceil(tests.length/width);
  if(!cost.assess(pages,live.length*tests.length))return {cut:'restriction-budget'};
  const q=cost.q??directAccount({limit:pages}),next=[];
  for(let i=0;i<live.length;i+=width){
    const block=live.slice(i,i+width);
    let matches;
    for(let j=0;j<tests.length;j+=width){
      const group=tests.slice(j,j+width);
      const roles=block.map(k=>group.map(t=>Number(t.accepts[k])));
      const accepted=q.ask('binding.compatible',{'binding.roles':roles,
        'binding.signs':group.map(()=>1),'binding.unknown':-1},'intersection-of-conditions').value;
      if(!accepted)return {cut:'missing-restriction'};
      if(matches){
        const also=new Set(accepted);
        matches=matches.filter(n=>also.has(n));
      }else matches=accepted;
    }
    for(const k of matches)next.push(block[k]);
  }
  return {next};
}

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
    const {next,cut}=intersection(live,tests,cost);
    if(cut)return {rounds,cut,live:[]};
    rounds.push({weight,from:live.length,kept:next.slice(),terms:tests.map(t=>t.basis)});
    if(!next.length)return {rounds,conflict:true,live:[]};
    live=next;
    if(live.length===1||options.oneRule)break;
  }
  return {live,rounds};
}