// Re-open only one assumption at a time. This is a hypothetical
// explanation of a disagreement, never a licence to replace a local law.
import {codeOf} from './role-dynamics.mjs';
import {checkCourse,translateSequence,ceiling} from './course-sufficiency.mjs';

export function translateGoal(m,t){
  const goal=t?.goal;
  if(!goal||!Array.isArray(m.state[goal.role])||!goal.sites?.length)return;
  const sites=[];
  for(const k of goal.sites){
    const p=t.centers[k];
    if(!p)return;
    const hits=m.g.cells.flatMap((cell,i)=>cell?.source?.[0]===p[0]&&cell.source[1]===p[1]?[i]:[]);
    if(hits.length!==1||sites.includes(hits[0]))return;
    sites.push(hits[0]);
  }
  return {participants:[goal.role],conditions:[{sources:sites,op:'all'}]};
}
export function contrasts(m,proposal,menu,remaining,limit=ceiling.transitions){
  if(!Number.isSafeInteger(limit)||limit<0||limit>ceiling.transitions)throw Error('Invalid allowance');
  const ops=translateSequence(proposal,m);
  if(!ops)return {status:'unmapped',cost:0};
  const other=translateGoal(m,proposal);
  const verdict={cost:0,status:'measured',shared:other&&other.conditions[0].sources.every(i=>m.g.sites.includes(i))
    &&m.g.sites.length===other.conditions[0].sources.length,proposed:proposal.goal.role,
    live:m.live.map(l=>l.length),seen:m.candidates.map(l=>l.length),tests:[]};
  const test=(live,goal)=>{
    const g=goal?{...m.g,outcomes:[goal]}:m.g;
    const r=checkCourse({g,state:m.state,live},ops,menu,remaining,limit-verdict.cost);
    verdict.cost+=r.meter.transitions;
    return {status:r.status,first:r.first,last:r.last,split:r.split,transitions:r.meter.transitions};
  };
  verdict.original=test(m.live);
  if(verdict.original.status!=='miss')return verdict;
  if(other)verdict.goal=test(m.live,other);
  for(const [actor,laws]of m.candidates.entries()){
    const old=m.live[actor].map(codeOf);
    for(const rule of laws){
      const law=codeOf(rule);
      if(old.includes(law))continue;
      if(verdict.cost>=limit){verdict.status='limited';return verdict}
      const revised=m.live.slice();revised[actor]=[rule];
      const movement=test(revised);
      const joint=other&&test(revised,other);
      if(movement.status==='limited'||joint?.status==='limited')verdict.status='limited';
      verdict.tests.push({actor,law,movement,joint});
    }
  }
  return verdict;
}
