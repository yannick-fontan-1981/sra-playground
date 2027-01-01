// Reserve the eventual holders first. Then ask whether the remaining
// resources can create *all* the supports needed to reach, manipulate
// and leave them. Rejecting a pairing never excludes a physical move.
import {pair,prerequisites,realization} from './approach-prerequisites.mjs';

const union=(a,b)=>Array.from(new Set([...a,...b]));

function matching(g,s,plates,graphs,width,ledger){
  // Beam of alternative simultaneous assignments. Count the cost of
  // a shared conversion only once. Refine only the best complete rows.
  let rows=[{taken:[],via:[],length:0}];
  for(const p of plates){
    const next=[];
    for(const row of rows)for(const site of s.crates){
      if(!ledger.pay(1))return;
      if(row.taken.includes(site))continue;
      const r=graphs.get(p).get(site);
      if(!r)continue;
      const via=union(row.via,r.via);
      if(via.length+plates.length>s.crates.length)continue;
      const length=row.length+r.length;
      next.push({taken:row.taken.concat(site),via,length,price:via.length*g.count+length});
    }
    next.sort((a,b)=>a.price-b.price);
    rows=next.slice(0,width);
  }
  return rows;
}

export function jointApproach(g,x,required,ends,sign,opts,budget,ledger,proof){
  if(required.length!==1||!sign||ends.length!==1||x.state.agents.length!==1)return;
  const {plates,sites}=required[0],s=x.state,n=s.crates.length;
  if(n>12||plates.length>n||plates.length<2)return;
  if(!ledger.pay(g.count))return;
  if(!g.water.some(Boolean)){
    if(opts.noDryAssignment)return;
    // The same construction when there is no terrain to convert.
    // A later mark may be crossed before its final holder is in place.
    const graphs=new Map();
    for(const p of plates){
      const graph=prerequisites(g,s,p,sites,sign,opts,ledger);
      if(!graph)return;
      graphs.set(p,graph);
    }
    proof.placementOnly=true;
    return realization(g,plates,[],graphs,opts,ledger,proof);
  }
  const width=Math.min(12,budget.available-6);
  if(width<1)return;
  const never=g.count*(g.count+1);
  const graphs=new Map();
  function add(p){
    if(graphs.has(p))return true;
    const denied=opts.sharedMarks?sites:sites.concat(plates.filter(t=>p!==t));
    const graph=prerequisites(g,s,p,denied,sign,opts,ledger);
    if(!graph)return false;
    graphs.set(p,graph);
    return true;
  }
  for(const p of plates)if(!add(p))return;
  const candidates=matching(g,s,plates,graphs,width,ledger);
  if(!candidates)return;
  proof.size=candidates.length;
  proof.trials=[];
  for(const {taken,via}of candidates){
    if(ledger.stats.cut||budget.available<=6||opts.firstMatch&&proof.trials.length)break;
    if(!budget.open())return;
    const row={taken,via};
    proof.trials.push(row);
    const stock=opts.lendHolders?s.crates:s.crates.filter(p=>!taken.includes(p));
    let needed=via.slice();
    function walk(p,denied){
      if(p==null)return true;
      const relaxed={...s,bridges:union(s.bridges,needed)};
      const route=prerequisites(g,relaxed,p,denied,0,opts,ledger)?.get(s.agents[0]);
      if(route)needed=union(needed,route.via);
      return !!route;
    }
    // To deliver its first contact, an operator cannot already have
    // walked through that load. Other loads could be moved beforehand.
    const accessible=opts.omitEntry||taken.every((t,i)=>{
      const side=graphs.get(plates[i]).get(t).side;
      return walk(side,sites.concat(t));
    });
    if(!accessible||!walk(ends[0],opts.sharedMarks?[]:plates)){
      if(ledger.stats.cut){row.refused='unmeasured';return}
      row.refused='unreached';continue;
    }
    row.approach=needed;
    for(;;){
      if(needed.length>stock.length){
        row.refused='shortfall';row.missing=needed.length-stock.length;break;
      }
      for(const p of needed)if(!add(p))return;
      const price=(q,p)=>{
        const r=graphs.get(p).get(q);
        return r?r.length+g.count*r.via.filter(i=>!needed.includes(i)).length:never;
      };
      const claims=pair({crates:stock},needed,price,opts,ledger);
      if(!claims)return;
      if(claims.some(t=>t.cost===never)){row.refused='unbound';break}
      const sources=claims.map(({goal,cargo})=>({goal,cargo,via:graphs.get(goal).get(cargo).via}));
      (row.rounds??=[]).push(sources);
      const more=union(needed,sources.flatMap(t=>t.via));
      if(more.length===needed.length){
        if(!needed.length)return;
        return realization(g,plates.concat(needed),needed,graphs,opts,ledger,proof);
      }
      needed=more;
    }
  }
}
