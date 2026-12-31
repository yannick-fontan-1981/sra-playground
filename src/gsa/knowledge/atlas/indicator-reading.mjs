// Reading a candidate requirement is independent of explaining how it
// is reached. The same question can be asked of remote controls.
import {contains} from '../../factors/scene.mjs';
import {exploreSpace,ring} from './address-space.mjs';
import {begin} from './address-intent.mjs';
import {discover} from './address-conditions.mjs';
import {conditions,visibleClaim} from './episode-conditions.mjs';

function inventory(scene,[a,b,x,y]){
  const counts=new Map();
  for(let j=b;j<=y;j++)for(let i=a;i<=x;i++){
    const c=scene.rows[j][i];
    counts.set(c,1+(counts.get(c)??0));
  }
  return counts;
}

function controls(scene,cost){
  const views=[];
  for(const frame of scene.objects){
    if(!ring(frame)||!frame.margin)continue;
    if(!cost.test(scene.objects.length))return;
    const base=scene.label(frame.p)?.color;
    if(base===frame.color)continue;
    const tones=[...inventory(scene,frame.bbox).keys()].filter(x=>x!==frame.color&&x!==base);
    if(tones.length<2)continue;
    const keys=scene.objects.filter(t=>tones.includes(t.color)&&!contains(frame.bbox,t.p)&&
      t.area>1&&!contains(t.bbox,frame.p));
    if(new Set(keys.map(t=>t.color)).size<2||keys.length>24)continue;
    const points=keys.map(t=>({p:t.p,bbox:t.bbox,tones:[t.color]}));
    const receiver=points.length;
    points.push({p:frame.p,bbox:frame.bbox,tones});
    const rivals=conditions({receiver,roles:points.map(t=>t.tones)},cost).map(visibleClaim);
    if(rivals.length<2||!cost.assess(1,points.length**2))continue;
    // This source vertex is a hypothesis about action space. No
    // observation, matching attribute or goal is assigned to it.
    const start=points.length;
    const edges=Array.from({length:start+1},(_,i)=>points.flatMap((t,j)=>i===j?[]:[{to:j}]));
    const state=begin({law:'direct',start,points,edges,goals:[receiver],tracks:[]});
    views.push({...state,rivals,remote:true});
  }
  if(views.length===1)return views[0];
}

export function subjects(scene,cost,options={}){
  const reading=exploreSpace(scene,cost,options);
  let state;
  if(reading.field){
    state=begin(reading.field);
    discover(state,scene,cost,options);
  }else if(!options.noRemote)state=controls(scene,cost);
  if(!state)return {lack:reading.lack??'no-referent'};
  if(state.rivals?.length!==2)return {lack:'no-binary-contrast'};
  const [a,b]=state.rivals;
  if(a.parts.some(i=>b.parts.includes(i)))return {lack:'overlapping-causes'};
  if(state.rivals.some(t=>t.parts.length>8))return {lack:'combination-limit'};
  if(!cost.assess(1,state.field.points.length))return {lack:'binding-cost'};
  state.used=new Set();
  state.bySite=new Map(state.rivals.flatMap((r,k)=>r.parts.map(i=>[i,k])));
  return {state};
}

export function quantities(scene,state){
  const table=inventory(scene,state.field.points[state.field.goals[0]].bbox);
  return state.rivals.map(t=>table.get(t.token)??0);
}

export function consumed(scene,state,target,k){
  return !inventory(scene,state.field.points[target].bbox).has(state.rivals[k].token);
}

// A sign is admissible only for a differential observation. Common
// drift in both quantities would be a different question.
export function contrast(prior,next,index,options={}){
  const delta=next.map((x,i)=>x-prior[i]);
  const x=delta[index],y=delta[1-index];
  if(options.total)return Math.sign(x+y);
  if(options.absolute)return Math.sign(delta[0]);
  return x*y<0?Math.sign(x):0;
}
