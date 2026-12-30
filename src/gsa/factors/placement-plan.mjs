// Regress the intended result through every candidate placement.
// Compare with leaving the participant where it was. A useful
// transformation needs a complete forecast, including preparation and
// the cost of restoring control over the main actor.
import {key} from './scene.mjs';
import {problemOf} from './intervention-field.mjs';
import {carrierPositions} from './projected-support.mjs';
import {symmetryOf} from './movable-conditions.mjs';
import {prepareContact,situatedRoute} from './indirect-move.mjs';
import {retreat} from './instrument-conditions.mjs';
import {conditioned} from './observed-channels.mjs';
import {relationTable,bindUses} from './variable-participants.mjs';
import {guardedRelations} from './controlled-relations.mjs';
import {asCompletion} from './completion-binding.mjs';

function movement(lesson,chart,start,menu,index,left){
  const positions=new Map(chart.positions.map((p,i)=>[key(p),i]));
  const permit=(from,to,input)=>chart.moves.some(t=>t.input===input&&t.from===positions.get(key(from))&&t.to===positions.get(key(to)));
  const answer=situatedRoute({start:lesson.body.p,actor:start,directions:lesson.moves,
    prepare:prepareContact(lesson,menu),allowed:permit,achieved:p=>positions.get(key(p))===index,left});
  if(answer.steps){
    const end=answer.steps.at(-1)?.location??start;
    if(end!==lesson.hub){
      const contact=lesson.sites.find(t=>t.id===end),back=contact&&retreat(contact,menu);
      if(!back)return {expanded:answer.expanded};
      answer.steps.push({input:back,location:lesson.hub,body:chart.positions[index]});
    }
  }
  return answer;
}

function place({field,menu,links,blocked,channels,background,barred,local,lesson},table,chart,law,i,limit,horizon){
  const items=new Map(field.items),roles=new Set(table.edges.flatMap(t=>[t.from,t.to]));
  const varied=new Set(channels.flatMap(c=>c.ids));
  const [base,alternate]=law.configurations.map(t=>t.coverage[i]);
  const direction=Symbol('orientation');
  for(const [id,t]of items){
    const useful=t.open&&!t.samples.every(x=>x===chart.surface)&&!law.initial.has(id)&&!barred.has(t.samples.join('.'));
    const open=useful||id===lesson.hub||id===field.target||roles.has(id)||varied.has(id)||base.has(id)||alternate.has(id);
    items.set(id,{...t,open});
  }
  const remaining=new Map(links);remaining.delete(law.input);
  const world=problemOf({...field,items,start:lesson.hub},menu,remaining,blocked);
  if(!world)return {expanded:0};
  for(const t of world.sites){
    if(base.has(t.id)===alternate.has(t.id))continue;
    const k=base.has(t.id)?'avoid':'need';
    (t[k]??=[]).push(direction);
  }
  world.inputs.push({input:law.input,flip:[direction]});
  const register=new Map(),admit=v=>!barred.has(v)&&!v.split('.').every(s=>Number(s)===background);
  const composed=conditioned(world,channels,admit,(v,t)=>!local.has(JSON.stringify([t.from,t.to,v])),register);
  const problem=composed&&guardedRelations(composed,table.edges,register);
  if(!problem)return {expanded:0};
  const projected=asCompletion(problem,{limit,horizon,guarded:true,directed:true});
  if(!projected.steps?.length)return projected;
  return bindUses(projected,lesson.hub,channels,table.edges)??{expanded:projected.expanded};
}
export function placementPlan(options){
  const {scene,binding,field,menu,links,lesson,left,limit=32768,forbidden=new Set(),positions=true,cover=true}=options;
  const result={expanded:0,candidates:0,simulated:0};
  const chart=carrierPositions(scene,binding,{...lesson,sites:lesson.locations});
  if(!chart)return result;
  chart.moves=chart.moves.filter(t=>!forbidden.has(JSON.stringify([chart.positions[t.from],t.input])));
  const law=symmetryOf(field,binding.actor,lesson,chart,links,{cover});
  if(!law)return result;
  result.evidence=law.evidence;
  // Some domains have no controlled correspondences. Empty evidence
  // permits ordinary motion with the same movable support.
  const table=relationTable(options)??{edges:[]};
  const indices=[chart.index,...chart.positions.flatMap((_,i)=>positions&&i!==chart.index?[i]:[])];
  result.candidates=indices.length;
  for(const i of indices){
    const horizon=Math.min(left,result.best?result.best.steps.length-1:left);
    if(result.expanded>=limit){result.cut=true;break}
    const last=place(options,table,chart,law,i,limit-result.expanded,horizon);
    result.simulated++;result.expanded+=last.expanded;
    if(!last.steps?.length)continue;
    const route=movement(lesson,chart,field.start,menu,i,horizon-last.steps.length);
    result.expanded+=route.expanded;
    if(!route.steps||route.steps.length+last.steps.length>horizon)continue;
    const before=route.steps.length;
    const steps=[...route.steps.map(t=>t.input),...last.steps];
    const arrivals=[...route.steps.map(t=>t.location),...last.arrivals];
    const center=chart.positions[i];
    let rotated=false;
    const uses=last.uses.map(t=>({...t,index:t.index+before}));
    const poses=steps.map((input,j)=>{
      if(input===law.input)rotated=!rotated;
      return {center:j<before?route.steps[j].body:center,rotated};
    });
    result.best={steps,arrivals,uses,poses,center,before,turn:law.input,original:law.p,displaced:i!==chart.index};
  }
  return result;
}
