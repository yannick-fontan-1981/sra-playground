// A visible mark can be the consequence of another participant.
// Reconsider membership before identifying the first contact, never
// by fitting a future observation or a proposed movement.
import {skeleton} from '../../factors/grounds.mjs';
import {terrain} from '../../factors/terrain.mjs';
import {RoleDynamics} from '../../factors/role-dynamics.mjs';
import {images,indexWorld} from '../../factors/processes.mjs';
import {describe} from './reachable.mjs';

export function accountedFor(left,agents,pairs){
  return left.length>0&&left.every(t=>!agents.includes(t)&&
    pairs.some(w=>w.to===t&&agents.includes(w.from)));
}

export function reconcile(x,menu,cost,opts={}){
  if(!x?.m||x.m.version)return;
  const {g}=x.m;
  if(!opts.passive&&!opts.unlinked&&!opts.noAlignment&&g.reflectors.length>1)
    x.align=(...args)=>align(...args,opts);
  if(g.tones.length<2||opts.noRecount)return;
  if(!g.alternatives?.length||!g.conditions.length||!g.frame)return;
  const names=g.conditions.filter(c=>c.linked.length).map(c=>c.hue);
  if(names.length!==g.tones.length||!names.includes(g.tones[0])||
    new Set(names).size!==g.tones.length||g.tones.every(c=>names.includes(c)))return;
  if(!cost.assess(1,12*g.count+g.reflectors.length*4*Math.max(g.w,g.h)))return;
  const a=skeleton(g.frame.view,undefined,menu,{tones:names});
  if(!a||names.some(t=>!a.tones.includes(t)))return;
  const v=new RoleDynamics(indexWorld(terrain(a)),{separate:true,calibrate:true});
  const report=describe(v);
  const pairs=images(v.g,v.state,true);
  const left=g.base.agents.filter(t=>!v.state.agents.includes(t));
  const trial={names,old:g.tones,proposed:v.g.tones,left,pairs};
  const accounts=accountedFor(left,v.state.agents,pairs);
  trial.accounts=accounts;
  if(!report||opts.passive||opts.unlinked||(!opts.huesAlone&&!accounts)||
    opts.omitImages||!left.length||g.sites.length!==v.g.sites.length||
    v.g.sites.some(t=>!g.sites.includes(t)))return trial;
  trial.applied=true;
  v.surface=x.m.surface;
  x.m=v;x.report=report;
  return trial;
}
// Two equal-looking instruments may trade places in the enumeration.
// A single displaced position in a functionally interchangeable class
// gives a minimal continuation. No forecast is needed to obtain it.
export function align(g,before,reply,cost,opts={}){
  const prior=before.mirrors,now=reply.state.mirrors;
  const n=prior.length;
  if(n<2||now.length!==n||reply.faces?.length!==n||g.reflectors.length!==n||
    !cost.assess(0,8*n+3*n*n))return;
  if(reply.faces.some((t,i)=>t!==g.reflectors[i]))return;
  const out=prior.filter(p=>!now.includes(p)),added=now.filter(p=>!prior.includes(p));
  if(out.length>1||added.length!==out.length||(!out.length&&opts.movingOnly))return;
  const proposal=prior.map(p=>p===out[0]?added[0]:p);
  const identity=q=>JSON.stringify([q.incline,q.directions,g.cells[q.i].center]);
  const next=now.map((p,i)=>proposal.indexOf(p));
  if(next.every((n,i)=>n===i)||new Set(next).size!==n||next.includes(-1))return;
  for(const [i,j]of next.entries())if(identity(g.reflectors[i])!==identity(g.reflectors[j]))return;
  reply.state.mirrors=proposal;
  return {next,...out.length?{from:out[0],to:added[0]}:{stationary:true}};
}