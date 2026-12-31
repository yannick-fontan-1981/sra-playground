// Compile names in a single local model, with no symbol table or plan
// retained from earlier observations. These names never select an action
// in the environment. The physical projection still has to establish it.
import {form} from './pledges.mjs';

export function composeObligations(q,initial,operators,goal,{acceptUnreviewed=false}={}){
  const names=[];
  const facts=xs=>[...new Set(xs)].map(x=>{
    if(!names.includes(x))names.push(x);
    return names.indexOf(x)
  }).sort((a,b)=>a-b);
  const inputs={
    initial:facts(initial),preconditions:operators.map(t=>facts(t.needs)),
    additions:operators.map(t=>facts(t.gives)),removals:operators.map(t=>facts(t.takes)),
    goal:facts(goal)
  };
  if(names.length>12||operators.length>18)return;
  const steps=form(q,'reasoning.planning.strips',inputs,'project-effects');
  if(!steps?.length)return;
  // Track unconsumed needs backwards. A temporary withdrawal matters
  // only if its effect is required later. A renewal in the future still
  // needs a way to re-establish the fact.
  const future=new Set(inputs.goal),requested=[];
  for(let k=steps.length-1;k>=0;k--){
    requested[k]=[...future];
    for(const x of inputs.preconditions[steps[k]])future.add(x)
  }
  const lost=form(q,'mobilization.continuity.obligations',{
    active:steps.map((v,i)=>i?inputs.additions[v]:[...new Set(inputs.initial.concat(inputs.additions[v]))]),
    requested,revoked:steps.map(v=>inputs.removals[v])
  },'suspended-requirements');
  // C2 callers require a reviewed proof. A planner that will verify
  // the whole route physically may also try an unreviewed ordering.
  if(!lost&&!acceptUnreviewed)return;
  // The atlas reports revocations of active facts. Keep the ones
  // specifically needed in the remainder of this candidate.
  const schedule=steps.map((v,i)=>({index:v,name:operators[v].name,
    restore:(lost?.[i]??[]).filter(t=>requested[i].includes(t)).map(t=>names[t])}));
  return {initial,operators,goal,schedule,reviewed:!!lost};
}

// Only persistent facts can discharge every occurrence in a backward
// pass. Charge a consumable fact to its earliest actual use. A second
// consumer must obtain a new supply. This is an estimate, never a proof
// of reachability or permission to skip the physical projection.
export function remainingEffects(facts,spec,outline) {
  const steps=outline.schedule.map(x=>spec.operators[x.index]);
  const consumable=new Set(steps.flatMap(op=>op.takes));
  const need=new Set(spec.goal), candidates=[];
  for(let i=steps.length-1;i>=0;i--){
    const op=steps[i];
    const useful=op.gives.filter(x=>need.has(x));
    if(!useful.length)continue;
    for(const x of op.gives)need.delete(x);
    if(useful.every(x=>facts.has(x)&&!consumable.has(x)))continue;
    candidates.push(op);
    for(const x of op.needs)need.add(x);
  }
  const stock=new Set(facts);
  const pending=[];
  for(let i=candidates.length-1;i>=0;i--){
    const op=candidates[i];
    if(op.gives.every(x=>stock.has(x)))continue;
    pending.push(op);
    for(const x of op.takes)stock.delete(x);
    for(const x of op.gives)stock.add(x);
  }
  const ready=pending.filter(op=>op.needs.every(x=>facts.has(x))&&
    !op.gives.every(x=>facts.has(x)));
  return {facts,pending,ready};
}
