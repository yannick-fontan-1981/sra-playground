// Preserve a lesson across a paid discontinuity only after a public
// check. Restoring a position does not replenish the cognitive budget.
import {choose} from './address-intent.mjs';

function lesson(state,prior,options){
  const c=state.dependency,p=prior.dependency;
  if(!options.noDenial&&state.impeded&&c&&!c.invalid&&!c.released&&
      p&&p.receiver===c.receiver&&p.token===c.token&&
      p.observed.size===c.observed.size&&[...p.observed].every(t=>c.observed.has(t))){
    return {kind:'entry-refused',receiver:c.receiver,contributors:c.parts,token:c.token};
  }
  if(!options.noTrail&&state.scope==='trail'&&prior.scope!=='trail'&&state.signature?.length)
    return {kind:'persistent-mark',signature:state.signature};
}

function apply(state,knowledge){
  // Neither the contacts nor the visited places of the abandoned
  // continuation are imported into the restored state.
  if(knowledge.kind==='entry-refused')state.impeded=true;
  if(knowledge.kind==='persistent-mark'){
    state.scope='trail';state.signature=knowledge.signature.slice();
  }
  state.tail=undefined;
  state.exclusion=undefined;
}

function equalFrame(a,b){
  return a.length===b.length&&a.every((row,j)=>row.length===b[j].length&&
    row.every((x,i)=>x===b[j][i]));
}
function sameMenu(a,b){
  return a.length===b.length&&a.every((d,i)=>b[i]===d);
}

export function recoveryMemory(options={}){
  let opening,previous,offered,pending,used=false;
  function snapshot(state,scene,menu,step,chosen){
    const saved={state:structuredClone(state),frame:scene.rows,menu:menu.slice(),at:step,chosen};
    opening??=saved;
    previous=saved;
  }
  function request(state,remaining,cost,report){
    if(used||remaining<2||!previous||!cost.budget.walks)return;
    const actions=options.resetOnly?['reset']:options.undoOnly?['undo']:['undo','reset'];
    const inspections=report.inspections=[];
    for(const host of actions){
      const target=host==='undo'?previous:opening;
      const earlier=target.state;
      const knowledge=lesson(state,earlier,options);
      if(!knowledge)continue;
      const trial={host,at:target.at,where:earlier.where,knowledge,remaining:remaining-1};
      inspections.push(trial);
      if(earlier.where===state.where&&earlier.visited.size===state.visited.size){
        trial.lack='same-obstruction';continue;
      }
      if(!cost.open()){trial.lack='budget';return}
      const predicted=structuredClone(earlier);
      apply(predicted,knowledge);
      const suggestion=choose(predicted,{rows:target.frame},remaining-1,cost,options);
      trial.forecast=suggestion.trace;
      if(!suggestion.plan?.length||suggestion.plan.length>=remaining||
         !(knowledge.kind==='entry-refused'?suggestion.binding:suggestion.cover)){
        trial.lack=suggestion.lack??'missing-preservation';continue;
      }
      trial.plan=suggestion.plan;
      offered={host,knowledge,target,remaining:remaining-1,plan:suggestion.plan.slice()};
      return {host,knowledge,ancestor:target.at,plan:suggestion.plan,price:1};
    }
  }
  function boundary(change){
    pending=offered&&change?.host===offered.host?offered:undefined;
    if(change?.host)used=true;
    else used=false;
    opening=previous=offered=undefined;
  }
  function restored(frame,menu,remaining,cost){
    if(!pending)return;
    const item=pending;
    pending=undefined;
    const {target,host,knowledge}=item;
    if(!cost.assess(1))return {lack:'unknown-restoration'};
    const exact=equalFrame(frame,target.frame)&&sameMenu(menu,target.menu);
    const match=remaining===item.remaining;
    const record={host,ancestor:target.at,exact,match,remaining};
    if(!exact||!match)return {record,lack:'unverified-restoration'};
    // Controls agree up to and including restoration. None can read
    // the kind of lesson or the proposed project after that point.
    const retry=options.retry;
    if(options.forget)return {record:{...record,discarded:true}};
    if(retry){
      const recordOnly={...record,discarded:true,retry};
      if(['precaution','decorations'].includes(retry))return {record:recordOnly,retry};
      const state=structuredClone(target.state);
      if(retry==='avoid'&&target.chosen>=0){
        const from=state.where;
        if(!state.forbidden.has(from))state.forbidden.set(from,new Set());
        state.forbidden.get(from).add(target.chosen);
        recordOnly.excluded=target.chosen;
      }else if(!['same','avoid'].includes(retry))throw Error('Unknown retry');
      return {record:recordOnly,state};
    }
    const state=structuredClone(target.state);
    apply(state,knowledge);
    return {record:{...record,knowledge,expected:item.plan},state};
  }
  return {snapshot,request,boundary,restored,clear(){offered=undefined}};
}
