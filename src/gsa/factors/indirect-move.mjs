// A move of one participant can require another at a particular place.
// Compose the cost of establishing that condition with the charge of
// using the instrument. Stay at the same contact if the next use permits it.
import {at,contains,key} from './scene.mjs';
import {costGoal,alternatives,uniform} from './search.mjs';
import {retreat} from './instrument-conditions.mjs';

export function situatedRoute({start,actor,directions,prepare,allowed,achieved,left,limit=2048}){
  const goal=s=>achieved(s.position,s.location);
  const initial={position:start,location:actor};
  if(goal(initial))return {expanded:0,steps:[]};
  const choices=[...directions].map(([input,d])=>({command:input,project:s=>{
    const position=at(s.position,d);
    if(!allowed(s.position,position,input))return;
    const entry=prepare(s.location,input);
    if(!entry)return;
    return {state:{position,location:entry.end},cost:entry.actions.length+1,entry};
  }}));
  const {paths,expanded,cut}=alternatives(initial,choices,[costGoal(goal)],{
    identify:s=>JSON.stringify([s.position,s.location]),estimate:uniform,complete:goal,remaining:left,limit});
  if(!paths.length)return {expanded,cut};
  const steps=[];
  let body=start;
  for(const {command,edge} of paths[0].path){
    for(const action of edge.entry.actions)steps.push({...action,body});
    body=edge.state.position;
    steps.push({input:command,body,location:edge.state.location});
  }
  return {steps,expanded,cut};
}

export function prepareContact(lesson,menu){
  const {sites,hub}=lesson;
  return (location,input)=>{
    const site=sites.find(t=>t.input===input);
    if(!site)return;
    const actions=[];
    if(location!==site.id){
      if(location!==hub){
        const current=sites.find(t=>t.id===location);
        const back=current&&retreat(current,menu);
        if(!back)return;
        actions.push({input:back,location:hub});
      }
      if(!menu.includes(site.heading))return;
      actions.push({input:site.heading,location:site.id});
    }
    return {end:site.id,actions};
  };
}

// A route may cross another component made of the same material.
// Inspect the expected translated mask instead of requiring a separate
// connected component at every intermediate site.
export function matchesFootprint(scene,object,p,occluded=()=>false){
  let visible=0;
  for(const [x,y]of object.mask){
    const i=x+object.x+p[0]-object.p[0],j=y+object.y+p[1]-object.p[1];
    if(occluded(i,j))continue;
    if(scene.rows[j]?.[i]!==object.color)return false;
    visible++;
  }
  return visible?true:undefined;
}
export const movedFootprint=(t,p)=>({...t,p,x:t.x+p[0]-t.p[0],y:t.y+p[1]-t.p[1],
  r:t.r+p[0]-t.p[0],s:t.s+p[1]-t.p[1],bbox:t.bbox.map((v,i)=>v+p[i%2]-t.p[i%2])});

export function reachAnother(scene,binding,field,lesson,menu,interest,remaining,refused=new Set()){
  const {body,moves,locations}=lesson;
  const allowed=(from,p,input)=>{
    if(refused.has(JSON.stringify([from,input])))return false;
    if(locations.has(key(p)))return true;
    if(!contains(binding.field.bbox,p))return false;
    const t=scene.label(p);
    return !!t&&t.color!==binding.field.color;
  };
  return situatedRoute({start:body.p,actor:field.start,directions:moves,prepare:prepareContact(lesson,menu),
    achieved:p=>key(p)===key(interest.p),allowed,left:remaining});
}
