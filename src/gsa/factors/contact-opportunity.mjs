// Prefer an accessible source of disagreement. Reachability and
// observation are different claims: the last step is an experiment,
// not a promise that the candidate will accept the participant.
import {at,unit,key,move} from './scene.mjs';
import {inferSideEffect} from './contact-history.mjs';

export const discoveryBounds=Object.freeze({probes:12,reachable:400,alternatives:32});

export function chooseProbe(menu,seen,last,prior){
  const allowed=menu.filter(move);
  const direction=d=>Number(seen.has(d))*100+(prior.get(d)??0)-
    Number(!!last&&unit[last][0]*unit[d][0]+unit[last][1]*unit[d][1]===0)*.5;
  const d=allowed.sort((a,b)=>direction(a)-direction(b))[0];
  return d&&{command:{d},proof:{need:'establish control',observations:seen.size}};
}
const situation=(p,d)=>key(p)+'/'+d;
export const trialKey=(a,d)=>situation(a.p,d);
export function opportunities(m,actor,menu,left,world){
  const {grounds,denied,unavailable,knownAt,tested}=world;
  const dirs=menu.filter(move);
  const open=[{cell:actor,path:[]}],seen=new Set([actor]);
  const queries=[];
  const reachable=t=>t&&!denied.has(t.code)&&(grounds.has(t.code)||knownAt.has(key(t.p)));
  const subject=t=>t.fragments.length>1||t.copies**2<=m.cells.length;
  for(let j=0;j<open.length&&j<discoveryBounds.reachable;j++){
    const {cell,path}=open[j];
    if(path.length>=left)continue;
    for(const d of dirs){
      const u=unit[d],dest=m.at(at(cell.p,u));
      if(!dest||unavailable.has(situation(cell.p,d)))continue;
      const route=path.concat(d);
      if(reachable(dest)){
        if(!seen.has(dest)){seen.add(dest);open.push({cell:dest,path:route})}
        continue;
      }
      if(tested.has(key(dest.p))||denied.has(dest.code))continue;
      const after=m.at(at(dest.p,u));
      const breadth=dirs.reduce((n,k)=>n+Number(reachable(m.at(at(dest.p,unit[k])))),0);
      const unusual=subject(dest);
      const mobile=!!after&&reachable(after);
      const affordance=Number(unusual)+Number(dest.fragments.length>1)+
        Number(unusual&&mobile)+Number(breadth>1)*.25;
      const rarity=1/Math.max(1,dest.copies);
      const score=affordance+rarity-Math.log2(route.length)*.45;
      queries.push({route,target:dest.p,source:cell.p,score,unusual,mobile,code:dest.code});
    }
    if(queries.length>=discoveryBounds.alternatives)break;
  }
  return {queries:queries.slice(0,discoveryBounds.alternatives),expanded:seen.size};
}

export function chooseExperiment(m,actor,marks,menu,left,world){
  const {history,options,accounts}=world;
  const t=opportunities(m,actor,menu,left,world);
  if(!t.queries.length)return;
  const predictions=new Map();
  const predict=!options.noInference&&inferSideEffect(history.records,'beyond',['local','context','time']);
  for(const candidate of t.queries){
    const d=candidate.route[0];
    if(!predictions.has(d)){
      const x=history.anticipate(m,marks,d);
      const groups=accounts.anticipate(m,x?.trial);
      const contrast=groups.some(g=>g.votes==null);
      const consequence=predict&&x?predict.answer(x.view):undefined;
      predictions.set(d,{contrast,consequence});
    }
    const {contrast,consequence}=predictions.get(d);
    candidate.value=candidate.score+Number(contrast&&!options.noContrast)*.75+
      Number(consequence===true&&candidate.route.length===1)-Number(consequence===false&&candidate.mobile)*.25;
  }
  const independent=t.queries.slice().sort((a,b)=>b.score-a.score)[0];
  const selected=t.queries.sort((a,b)=>b.value-a.value)[0];
  const d=selected.route[0];
  const proof={need:'effect of an accessible change',site:selected.target,length:selected.route.length,
    examined:t.queries.length,reached:t.expanded,unassisted:independent.route[0],...predictions.get(d)};
  return {command:{d},proof};
}
