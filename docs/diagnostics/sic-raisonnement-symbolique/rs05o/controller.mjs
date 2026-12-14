import {boundary,tiles,learner} from './observe.mjs';
import {route} from './route.mjs';
import {relayGateClosed} from '../../../../src/sic/observed-relay-plan.ts';
import {terrain,cellule} from '../rs05/terrain.mjs';

function check(view,memory,gateMark,expected,active,rows){
 const {shape,cargo}=memory,map=tiles(rows,shape);
 const seen=[...map.values()].filter(t=>t.actor>=0);
 if(seen.length!==expected.actors.length||seen.filter(t=>t.mark!==null).length!==1)return 'actor-count';
 if(!expected.actors.every((n,i)=>map.get(n)?.actor===i&&(map.get(n).mark!==null)===(i===active)))return 'actor';
 const center=(shape.pitch**2-1)/2;
 const held=t=>t.center===cargo[center]&&shape.mask.every(i=>t.cells[i]===cargo[i]);
 const loads=[...map].filter(([,t])=>held(t)).map(([n])=>n);
 if(loads.length!==expected.loads.length||!loads.every(x=>expected.loads.includes(x)))return 'cargo';
 for(const gate of view.model.gates){
  if(expected.actors.includes(gate.cell)||loads.includes(gate.cell))continue;
  const result=gateMark(map.get(gate.cell).cells,shape.pitch,shape.floor);
  if(!result||result.open===relayGateClosed(gate,expected,null))return 'gate';
 }
 return 'match';
}
export function controller(policy){
 const log={policy,episodes:[]};
 let memory,canTry=false,current,gateMark,seed;
 function seedRoles(scene,shape,o){
  if(memory||!scene)return;
  const m=terrain(scene,shape,o);
  if(!m)return;
  seed=o.observation_ref;
  memory=learner(structuredClone(shape),m.motif);
 }
 function record(b,a,action,first,second,step){
  if(!memory)return;
  const credit=a.levels_completed>b.levels_completed;
  if(!credit)memory.record(first,second,action.action_ref,b.observation_ref,a.observation_ref);
  if(step?.common){
    const result=credit?'credit':check(current.view,memory,gateMark,step.next,step.index,second);
    current.trace.executed.push({before:b.observation_ref,after:a.observation_ref,action,result,index:step.ordinal});
    current.cursor++;
    if(result!=='match'){current.trace.stop=result;current=undefined;}
  }
  if(credit){canTry=true;current=undefined;}
 }
 function open(o,rows,remaining,mark,occupied){
   if(!canTry||!memory)return;
   canTry=false;gateMark=mark;
   const view=boundary(rows,memory,mark,occupied);
   if(!view)return;
   const {model,start,initial}=view;
   const trace={seed,at:o.observation_ref,roles:model.evidence,gates:model.gates,initial,goals:model.goals,executed:[]};
   log.episodes.push(trace);
   const best=route(model,start,initial.active,remaining);
   trace.search={expanded:best.expanded,cost:best.cost};
   if(!best.line)return;
   const steps=[];
   let active=initial.active;
   for(const t of best.line){
     const a=t.actor,from=cellule(t.before.actors[a]);
     const common={common:true,actor:memory.shape.inks[a],from,index:a,prior:t.before};
     if(active!==a){
       steps.push({...common,ordinal:steps.length,active,select:6,next:t.before});
       active=a;
     }
     steps.push({...common,ordinal:steps.length,active,next:t.after,action:{action_ref:t.action,data:{}},to:cellule(t.after.actors[a])});
   }
   current={view,cursor:0,steps,trace};
 }
 function propose(o,rows,remaining,mark,occupied){
   if(!current)open(o,rows,remaining,mark,occupied);
   if(!current)return;
   const {cursor,view,trace}=current;
   const next=current.steps[cursor];
   if(!next||!allowed(next,rows)||current.steps.length-cursor>remaining){
     trace.stop='unbound';current=undefined;return;
   }
   const steps=[];
   for(const step of current.steps.slice(cursor,cursor+Math.min(16,remaining))){
     if(step.index!==next.index)break;
     steps.push({...step});
     if(step.select)break;
   }
   const {shape}=memory,actors=next.prior.actors.map((n,i)=>({ink:shape.inks[i],cell:cellule(n)}));
   const scene={actors,active:actors[next.active],goals:view.model.goals.map(cellule),plates:view.model.gates.map(g=>cellule(g.control)),tiles:new Map(next.prior.loads.map(n=>[cellule(n),{object:true}]))};
   const refs=[...new Set([o.observation_ref,trace.at,trace.seed,...trace.roles.flatMap(e=>[e.before,e.after]),...trace.executed.slice(-1).map(t=>t.after)])];
   return {steps,scene,shape,refs};
 }
 function allowed(step,rows){
  return current&&step.ordinal>=current.cursor&&check(current.view,memory,gateMark,step.prior,step.active,rows)==='match';
 }
 function after(step,second,b,a){
  const credit=a.levels_completed>b.levels_completed;
  const ok=credit||!!current&&check(current.view,memory,gateMark,step.next,step.index,second)==='match';
  return {matched:ok,seal_prefix:!ok||credit||!!step.select,reason:credit?'official_boundary':ok?'measured_actor_and_cargo_pose':'changed_actor_or_cargo_pose'};
 }
 return {seedRoles,propose,allowed,after,record,log};
}
