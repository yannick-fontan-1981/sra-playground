// A rule fitted on a discrepancy can explain that discrepancy perfectly.
// To replace a still viable suffix, require a prediction on a different
// transition. Competing explanations stay in memory after the decision.
import {validateArchive} from './signal-archive.mjs';
import {preservesFirst} from './plan-prefix.mjs';
import {encoded} from './collections.mjs';
import {configure,transition,wins} from './processes.mjs';
import {equal} from './disclosures.mjs';

export const validationCounts=()=>({predicted:0,distinct:0,passed:0,failed:0,
  challenged:0,proven:0,compared:0,retained:0,both:0,neither:0});
const endpoints=history=>encoded(history.slice(-2).map(x=>encoded(x)).sort());

export function prospective(item,row,forecast,parent,stats){
  if(!item.binding||!item.hasEvidence||forecast==null||parent==null||forecast===parent||
     row.changed==null)return;
  stats.predicted++;
  const key=endpoints(row.history);
  // A reversed edge alone repeats the same contrast for a state rule.
  if(item.record.rows.some(t=>t!==row&&endpoints(t.history)===key))return;
  stats.distinct++;
  if(forecast!==row.changed){stats.failed++;return}
  stats.passed++;
  item.proof={binding:encoded(item.binding),op:encoded(item.scope.children[0].bindings.op)};
}

export function heldBack(g,study,base,amended,stats){
  if(!amended.conditions?.length)return amended;
  let withheld=false;
  const conditions=amended.conditions.map((value,i)=>{
    if(!value||encoded(value)===encoded(base.conditions?.[i]))return value;
    const item=study.memo.get(g.conditions[i]);
    if(!item)return value;
    stats.challenged++;
    if(item.binding&&item.proof?.binding===encoded(item.binding)&&item.proof.op===encoded(base.op)){
      stats.proven++;
      return value;
    }
    withheld=true;
    return base.conditions?.[i];
  });
  if(!withheld)return amended;
  return conditions.some(Boolean)?{...base,conditions}:base;
}
// A projected win is revisable every frame. Keep using the proposed
// route only after checking the full remainder from the observed state.
export function projects(g,next,relation,tail,model){
  const previous=g.relation;
  try{
    configure(g,next,relation);
    let s=next;
    for(const {command}of tail){
      const watch={};
      s=transition(g,s,command,model,watch);
      if(!s||watch.risk)return false;
      if(wins(g,s))return true;
    }
    return false;
  }finally{configure(g,next,previous)}
}
export function preserveSuffix(g,next,base,amended,study,path,test,stats,prefix,memory){
  if(!path?.length||path.length<2||!test?.model||test.proof?.phase!=='projection'||
    !test.future||!equal(test.future,next)||!wins(g,path.at(-1).edge.state))return amended;
  const fallback=heldBack(g,study,base,amended,stats);
  if(fallback===amended)return amended;
  const tail=path.slice(1);
  stats.compared++;
  if(!projects(g,next,fallback,tail,test.model)){
    if(!projects(g,next,amended,tail,test.model)){
      stats.neither++;
      if(prefix&&preservesFirst(g,next,fallback,amended,tail,test.model,prefix))return fallback;
      if(memory&&validateArchive(g,next,path,test.model,memory))return fallback;
    }
    return amended;
  }
  if(projects(g,next,amended,tail,test.model)){stats.both++;return amended}
  stats.retained++;
  return fallback;
}
