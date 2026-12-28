// A command addresses a relation of participants, not necessarily one
// body. Changing that relation is an ordinary action. The transition
// depends on present occupancy, including participants outside the goal.
import {applies} from './cohorts.mjs';
import {distinct} from './collections.mjs';

export function countHolders(places,condition){
  const {sources,participants}=condition;
  let n=0;
  for(const x of sources)if(participants?participants.some(i=>places[i]===x):places.includes(x))n++;
  return n;
}
export function satisfied(places,condition){
  const {op,sources}=condition;
  return applies(op,countHolders(places,condition),sources.length);
}
// Each clause is one candidate outcome. Within it, equality, access,
// separations and preserved requirements may all be needed together.
export function meets(state,clause){
  const {places,mode}=state;
  if(clause.mode!=null&&mode!==clause.mode)return false;
  if(clause.common?.some(row=>row.some(i=>places[i]!==places[row[0]])))return false;
  if(clause.distinct?.some(row=>distinct(row.map(i=>places[i])).length!==row.length))return false;
  if(clause.assignments?.some(([i,sites])=>!sites.includes(places[i])))return false;
  if(clause.conditions?.some(t=>satisfied(places,t)!==(t.expected??true)))return false;
  return true;
}

export function gatesFor(count,rules){
  const guards=Array.from({length:count},()=>[]);
  for(const rule of rules)for(const target of rule.targets){
    if(!guards[target.site])throw Error('Invalid target');
    guards[target.site].push({rule,when:target.when??true});
  }
  return guards;
}
export function occupiedByOther(places,site,actor,members,meet){
  for(let i=0;i<places.length;i++){
    if(i===actor||places[i]!==site)continue;
    if(!members.includes(i)||!meet(actor,i))return true;
  }
  return false;
}
export function buildMotion({count,groups,actions,steps,goals,rules=[],selectable=[],merge=[],switches,risks}){
  if(!Number.isSafeInteger(count)||count<1||!goals.length||!actions.length)throw Error('Missing domain');
  if(!groups.length||!groups.every(row=>row.length&&row.every(i=>i>=0&&i<steps.length))||
     groups.some(g=>distinct(g).length!==g.length))throw Error('Unknown participant');
  const gates=gatesFor(count,rules);
  const linked=merge.map(group=>new Set(group));
  const meet=(a,b)=>linked.some(s=>s.has(a)&&s.has(b));
  const permits=(places,site)=>site>=0&&site<count&&
    gates[site].every(t=>satisfied(places,t.rule)===t.when);
  const operators=groups.map((members,i)=>[
    ...actions.map(input=>({input})),
    ...selectable.filter(j=>i!==j&&(!switches||switches[i]?.includes(j))).map(select=>({select}))
  ]);
  const accepts=state=>goals.some(c=>meets(state,c));
  function shift(state,command){
    const {places,mode}=state;
    if(command.select!=null){
      const j=command.select;
      if(!operators[mode].some(t=>t.select===j))return;
      return {mode:j,places};
    }
    const {input}=command,members=groups[mode];
    let next;
    for(const i of members){
      if(risks?.[i]?.[input]?.[places[i]])return;
      const v=steps[i][input]?.[places[i]];
      if(v==null||v===places[i]||!permits(places,v)||occupiedByOther(places,v,i,members,meet))continue;
      (next??=places.slice())[i]=v;
    }
    if(!next)return;
    // An unresolved race cancels just the conflicting motions.
    // Decide races on one snapshot. Eagerly cancelling the first pair
    // would let the last participant in an odd-sized race pass through.
    let cancelled;
    for(let a=0;a<members.length;a++)for(let b=a+1;b<members.length;b++){
      const i=members[a],j=members[b];
      if(next[i]===next[j]&&!meet(i,j))(cancelled??=new Set()).add(i).add(j);
    }
    if(cancelled)for(const i of cancelled)next[i]=places[i];
    if(members.every(i=>next[i]===places[i]))return;
    return {places:next,mode};
  }
  return {count,groups,actions,steps,goals,rules,operators,accepts,shift,permits,meet};
}
