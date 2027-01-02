// Participants on a finite set of sites. A contact, a requested point
// and a final position are separate variables. Removal precedes testing
// capacity at the final site. A participant can therefore come back to
// its origin or use a site that has just been released.
import {key,at} from '../../factors/scene.mjs';
import {applyChange} from './contact-transitions.mjs';
import {difference} from './external-registers.mjs';

export function paths(x,basis,g){
  const dirs=basis.flatMap(v=>[v,v.map(q=>-q)]);
  if(!g.spend('constraints',x.sites.length*dirs.length))return;
  const routes=[];
  for(const here of x.sites){
    const rays=[];
    for(const dir of dirs){
      const line=[];
      for(let j=1;j<=x.sites.length;j++){
        if(!g.spend('links'))return;
        const k=x.lookup.get(key(at(here,dir,j)));
        if(k==null)break;
        line.push(k);
      }
      if(line.length>1)rays.push(line);
    }
    routes.push(rays);
  }
  return routes;
}

export const discrepancy=(goal,s)=>difference(goal,s.units.map(v=>v.color));
export function outcome(x,condition){
  const transports=new Map(),materials=new Map();
  if(condition.substitute)for(const [i,j]of x.pairs){
    transports.set(i,j);
    transports.set(j,i);
  }
  if(condition.acquire)for(const t of x.sources)materials.set(t.site,t.c);
  return {...condition,transports,materials};
}

export function interactions(routes,s,rules,pay){
  const {units}=s,bySite=new Map(units.map(t=>[t.site,t]));
  const choices=[];
  if(!pay(units.length))return;
  for(const item of units){
    const from=item.site;
    const long=rules.reach==='all'||item.distinct!=null&&rules.reach==='vary';
    for(const line of routes[from]){
      let touched;
      for(const spot of line){
        if(!pay(1))return;
        if(bySite.has(spot)){
          if(touched!=null)break;
          touched=spot;
          continue;
        }
        if(touched!=null){
          const end=rules.transports.get(spot)??spot;
          const recipient=bySite.get(touched);
          const consumed=applyChange(touched,recipient.capacity??1,
            rules.keep?'preserve':'erode');
          const room=k=>k!==from&&(k===touched?consumed.site===k:bySite.has(k));
          const moved=applyChange(from,item.capacity??1,
            rules.stationary?'preserve':'displace',end,room);
          if(moved.site!==end&&!rules.stationary){
            if(!long)break;
            continue;
          }
          const arrival=moved.site;
          const color=rules.materials.get(arrival)??item.color;
          choices.push({from,spot,touched,arrival,color,focus:s.active===from,long,
            remainingCapacity:consumed.site>=0?consumed.size:0});
        }
        if(!long)break;
      }
    }
  }
  return choices;
}

export function advance(s,edge){
  const {from,touched,arrival,color}=edge;
  const units=s.units.filter(v=>v.site!==touched||edge.remainingCapacity>0)
    .map(v=>v.site===from?{...v,site:arrival,color}:
      v.site===touched?{...v,capacity:edge.remainingCapacity}:v);
  return {active:arrival,units};
}

// Evaluate an opportunity by the public alternatives it would explain,
// not by a ranking of colors. Mismatched highlights are evidence against
// a rule, not proof that a site is permanently forbidden.
export function propose(x,g,policies={}){
  const routes=paths(x,policies.physical?x.physical:x.basis,g);
  if(!routes)return [];
  const participants=x.bodies.some(t=>t.distinct!=null);
  const scopes=policies.all?['all']:policies.near?['local']:
    participants?['vary','local','all']:['local','all'];
  const visible=new Set(x.hints.map(t=>t.site));
  const groups=[],defined=policies.ignoreHints?0:visible.size;
  const pay=n=>g.spend('comparisons',n);
  for(const reach of scopes){
    // A second sampling of the same transitions gives no new contrast.
    const rules=outcome(x,{reach,substitute:!policies.stay,acquire:!policies.static,
      keep:policies.keep,stationary:policies.stationary});
    if(!g.spend('formed',1+x.pairs.length*2+x.sources.length,1))return [];
    const edges=interactions(routes,x.state,rules,pay);
    if(!edges)return [];
    if(!edges.length||!pay(visible.size+edges.length*2))continue;
    const seen=new Set(edges.map(t=>t.from));
    const absent=[...visible].filter(k=>!seen.has(k)).length;
    const extra=[...seen].filter(k=>!visible.has(k)).length;
    groups.push({rules,routes,edges,absent,extra,penalty:defined?absent+extra:0});
  }
  return groups.sort((a,b)=>a.penalty-b.penalty);
}
