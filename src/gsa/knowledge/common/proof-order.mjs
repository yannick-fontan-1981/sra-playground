// Compile a proof of prerequisites, not a list of gestures. The generic
// backwards table permits every shortest first operation. Concrete moves
// are still searched in the unmodified physical transition system.
import {canonical} from './knowledge.mjs';
import {repetition} from './repeated-service.mjs';
import {supports} from './site-affordances.mjs';
import {range} from './material-roles.mjs';

function guide(f,g,x){
  const {role,sites}=f;
  const nearest=(ps,i)=>{
    let d=g.count;
    for(const p of ps)d=Math.min(d,range(g,p,i));
    return d;
  };
  if(role==='carrier'){
    const eligible=x.laws.flatMap((v,i)=>v.some(t=>t.translation&&!t.area&&t.from[0]>0)?[i]:[]);
    return s=>{
      const p=s.mirrors[f.id];
      const hands=eligible.length?eligible.map(i=>s.agents[i]):s.agents;
      return 2*range(g,p,sites[0])+nearest(hands,p);
    };
  }
  if(role==='surface')return s=>{
    let missing=0,d=0;
    for(const p of sites)if(!s.bridges.includes(p)){
      missing++;
      d+=g.w+g.h+nearest(s.crates,p);
    }
    return missing>s.crates.length?g.count:d+nearest(s.crates,s.agents[s.turn]);
  };
  return s=>{
    let price=0;
    const free=s.agents.filter(i=>!sites.includes(i));
    for(const p of sites)if(!s.agents.includes(p))price+=nearest(free.length?free:s.agents,p);
    return price;
  };
}

export function realizeGraph(goal,parts,g,x,ctx,ledger,record,settings){
  const root=canonical(goal);
  const key=f=>settings.matchTypesOnly?f.type:canonical(f);
  const identities=new Map(),table=new Map();
  for(const t of parts)for(const f of t.requires){
    identities.set(canonical(f),key(f));
    if(!table.has(key(f)))table.set(key(f),[]);
    table.get(key(f)).push(f);
  }
  if(!table.size||table.size>6||parts.length>12){record.suspend='abstract-domain';return}
  const keys=[...table.keys()].sort();
  const alternatives=keys.map(k=>table.get(k));
  const properties=alternatives.map(t=>t[0]),codes=properties.map((_,i)=>String(i));
  const name=f=>String(keys.indexOf(key(f)));
  const operations=parts.map(({effect,requires,loss},i)=>{
    const delivers=canonical(effect)===root;
    // Explicit withdrawals leave the physical operations available.
    const need=requires.filter(t=>!settings.detachLink||t.role!=='surface').map(name);
    return {name:i,need,delivers,gain:delivers?[]:[name(effect)],
      lose:loss.map(k=>String(keys.indexOf(identities.get(k))))};
  });
  if(!ledger.pay(operations.length*(1+properties.length)))return;
  // Control supplied by the experimenter after grounding. The free arm
  // cannot see the preference and considers all minimal continuations.
  if(settings.givenOrder){
    const rank=i=>({surface:0,carrier:1,participant:2})[parts[i].effect.role];
    operations.sort((a,b)=>rank(a.name)-rank(b.name)||Number(a.delivers)-Number(b.delivers));
  }
  const count=goal.sites.length;
  const model=repetition(codes,operations,count,ledger);
  if(!model)return;
  const rule=parts.map(t=>guide(t.effect,g,x));
  const missing=s=>goal.sites.reduce((n,p)=>n+Number(!s.agents.includes(p)),0);
  const facts=s=>alternatives.flatMap((ts,i)=>ts.some(t=>supports(t,s))?[codes[i]]:[]);
  const first=facts(x.state),owed=missing(x.state);
  const entry=model.query(owed,first);
  Object.assign(record,{properties,...settings.matchTypesOnly&&{alternatives},operations,entry:{first,owed,...entry},states:model.size,links:model.links});
  if(!entry||entry.depth<0||!entry.available.length){record.suspend='no-proof';return}
  const base=g.count+ctx.remaining;
  const snapshot=ledger.stats.prices={consulted:0,evaluated:0};
  // Price shared facts once per state. One debit per evaluated estimate
  // in addition to the physical projection that supplied the state.
  return s=>{
    if(!ledger.pay(1))return Infinity;
    snapshot.consulted++;
    const remaining=missing(s);
    if(!remaining)return 0;
    const {depth,available}=model.query(remaining,facts(s));
    if(depth<0||!available.length)return g.count*(count+4);
    const n=settings.givenOrder?1:available.length;
    if(!ledger.pay(n))return Infinity;
    snapshot.evaluated+=n;
    let best=Infinity;
    for(let j=0;j<n;j++)best=Math.min(best,rule[available[j]](s));
    return (remaining+depth)*base+best;
  };
}
