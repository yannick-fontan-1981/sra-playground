import { pushStep } from './push-step.ts';
import { planPushes } from './push-portfolio.ts';
// Keep the arrangement of loads separate from the route taken to
// reach a stance. Price the actual route, including walking around a load.
import { bestFirst } from './best-first.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { pushDistances } from '../sic/push-assignment.ts';
import { relayAxes as axes } from '../sic/observed-relay-plan.ts';

const key=({at,items})=>at+'/'+items.join();
function walks(floor,at,occupied) {
  const paths=new Map([[at,[]]]);
  for(const [p,path]of paths)for(const d of axes){
    const q=p+d;
    if(floor.has(q)&&!occupied.includes(q)&&!paths.has(q))paths.set(q,path.concat(d));
  }
  return paths;
}
export function transport(floor,at,items,targets,budget,limit=28000,weight=3,options={}){
  const maps=targets.map(t=>pushDistances(floor,t));
  const costs=new Map();
  const least=({items})=>{
    const k=items.join();
    if(!costs.has(k))costs.set(k,minimumAssignment(items,maps));
    return costs.get(k);
  };
  const start={at,items:items.slice().sort((a,b)=>a-b)};
  const bound=least(start);
  let expanded=0;
  if(!Number.isFinite(bound)||bound>budget)return {bound,expanded};
  if(options.portfolio && items.length===targets.length){
    const result=planPushes({
      floor,goals:targets,directions:axes,
      solved:s=>s.boxes.every(x=>targets.includes(x)),
      step:pushStep(floor,axes)
    },{player:at,boxes:start.items},limit);
    const path=result.status==='solved' && result.moves.length<=budget
      ? result.moves.map(id=>axes[id-1]) : undefined;
    return {bound,expanded:result.expanded,path};
  }
  const expand=s=>{
    expanded++;
    const paths=walks(floor,s.at,s.items),moves=[];
    for(const [i,p]of s.items.entries())for(const d of axes){
      const rear=paths.get(p-d),q=p+d;
      if(!rear||!floor.has(q)||s.items.includes(q))continue;
      const items=s.items.slice();
      items[i]=q;
      items.sort((a,b)=>a-b);
      const pose={at:p,items};
      if(!Number.isFinite(least(pose)))continue;
      moves.push({pose,step:rear.concat(d),price:rear.length+1});
    }
    return moves;
  };
  const path=bestFirst(start,key,t=>weight*least(t),t=>!least(t),expand,budget,limit)?.flat();
  return {bound,expanded,path};
}
