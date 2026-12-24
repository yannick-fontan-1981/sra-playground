// Price movement of the supports and of the principal actor jointly.
// The union of reachable support sites supplies a relaxed estimate only.
// At a search node each support occupies exactly one cell.
import {bestFirst} from './best-first.ts';
import {relayAxes as axes} from '../sic/observed-relay-plan.ts';
import {pushDistances} from '../sic/push-assignment.ts';
import {minimumAssignment} from '../sic/minimum-assignment.ts';

const routes=(floor,at,items)=>{
  const paths=new Map([[at,[]]]);
  for(const [p,path]of paths)for(const d of axes){
    const t=p+d;
    if(floor.has(t)&&!paths.has(t)&&!items.includes(t))paths.set(t,path.concat(d));
  }
  return paths;
};
const key=t=>String.fromCharCode(t.at,t.who,...t.c,...t.items);

export function movableSupports(base,start,items,targets,roster,domains,owner,who,budget,weight,limit=130000){
  const positions=[...domains.keys()];
  const flex=new Set([...base,...[...domains.values()].flat()]);
  const beds=targets.map(p=>pushDistances(flex,p));
  const estimated=new Map();
  const lower=s=>{
    const k=String.fromCharCode(...s.items);
    if(!estimated.has(k))estimated.set(k,minimumAssignment(s.items,beds));
    return estimated.get(k);
  };
  const transitions=positions.map(u=>{
    const cells=new Set(domains.get(u));
    cells.add(roster[u]);
    return new Map([...cells].map(p=>[p,routes(cells,p,[])]));
  });
  const focus=(i,j)=>Array((j-i+roster.length)%roster.length).fill(0);
  let expanded=0;
  const expand=s=>{
    expanded++;
    const moves=[];
    const floor=new Set([...base,...s.c]);
    const access=routes(floor,s.at,s.items);
    const due=focus(s.who,owner);
    for(const [j,p] of s.items.entries())for(const d of axes){
      const q=p+d,rear=access.get(p-d);
      if(!rear||!floor.has(q)||s.items.includes(q))continue;
      const items=s.items.slice();
      items[j]=q;
      items.sort((a,b)=>a-b);
      const pose={...s,at:p,who:owner,items};
      if(!Number.isFinite(lower(pose)))continue;
      const step=due.concat(rear,d);
      moves.push({pose,step,price:step.length});
    }
    for(const [j,u]of positions.entries()){
      const here=s.c[j];
      if((u===s.who&&s!==initial)||s.items.includes(here))continue;
      // The rider has to dismount before the carrier can change site.
      const prep=s.at===here?[...access].filter(([,path])=>path.length===1):[[s.at,[]]];
      for(const [at,m] of prep){
        const pre=m.length?due.concat(m,focus(owner,u)):focus(s.who,u);
        for(const [to,walk] of transitions[j].get(here)){
          if(!walk.length||s.c.includes(to)||s.items.includes(to)||to===at)continue;
          const c=s.c.slice();
          c[j]=to;
          const step=pre.concat(walk);
          moves.push({pose:{at,c,items:s.items,who:u},step,price:step.length});
        }
      }
    }
    return moves;
  };
  const initial={at:start,c:positions.map(j=>roster[j]),who,items};
  const bound=lower(initial);
  if(!Number.isFinite(bound)||bound>budget)return {expanded,bound};
  const path=bestFirst(initial,key,s=>weight*lower(s),s=>!lower(s),expand,budget,limit)?.flat();
  return {expanded,bound,path};
}
