// A return is an intervention with its own cost. It is requested
// only when a plan exists from an earlier public image and the
// current image did not yield a plan using the same hypotheses.
import {key} from './scene.mjs';
import {roleMap,coherentBearer} from './role-bearer.mjs';

export const restoreBounds=Object.freeze({perEpisode:3});
function sameImage(a,b){
  return a?.w===b?.w&&a?.h===b?.h&&a.rows.every((row,i)=>row.every((v,j)=>b.rows[i][j]===v));
}
export function requestRestoration(world,now,menu,left,groups){
  const {aims,marks,opening,previous,options}=world;
  if(!options.restore||!aims.meter?.rivals||left<=1||!aims.remaining||
     world.returns>=restoreBounds.perEpisode||!marks)return;
  const tests=[];
  if(previous&&options.restore!=='reset')tests.push(['undo',previous]);
  if(opening&&options.restore!=='undo'&&!tests.some(([,s])=>sameImage(s,opening)))tests.push(['reset',opening]);
  for(const [host,scene]of tests){
    if(sameImage(scene,now))continue;
    const m=roleMap(scene,marks);
    const body=coherentBearer(m,marks);
    const actor=body&&m.at(body.p);
    if(!actor)continue;
    const stamp=world.currentKey(m,actor);
    const tried=world.taken.get(stamp);
    const plan=aims.consider(m,actor,groups,world.grounds,world.denied,menu,left-1,tried);
    if(!plan)continue;
    const id=host+'/'+stamp+'/'+plan.contract.id;
    if(world.restored.has(id))continue;
    world.ticket={host,scene,plan,id};
    return {host,proof:{need:'recover a viable configuration',object:plan.contract.group.id,
      destination:plan.contract.target,start:key(actor.p),steps:plan.route.length,first:plan.route[0].command,
      actionsLeft:left-1,charged:1,meter:plan.meter}};
  }
}

// Keep only the hypotheses justified in the restored context. No
// synthetic image, credit or post-restoration action is injected.
export function keepTicket(world,host){
  const prior=world.ticket;
  if(!prior||prior.host!==host)return;
  world.restored.add(prior.id);
  world.aims.active=undefined;
  return {prior,marks:world.marks,accounts:world.accounts,aims:world.aims,
    grounds:world.grounds,opening:world.opening,returns:world.returns+1,
    taken:world.taken,restored:world.restored};
}
export function reinstate(world,scene){
  const pending=world.resume;
  world.resume=undefined;
  if(!pending)return;
  const {prior,marks,accounts,aims,grounds,opening,returns,taken,restored}=pending;
  world.returns=returns;
  if(world.options.erase){world.restored=restored;return {match:false,erased:true}}
  if(!sameImage(prior.scene,scene))return {match:false};
  const m=roleMap(scene,marks);
  const actor=coherentBearer(m,marks);
  if(!actor)return {match:false};
  Object.assign(world,{opening,marks,accounts,aims,grounds,taken,restored});
  world.history.known=grounds;
  world.history.previous=actor.p;
  if(!world.options.rebuild)aims.active={...prior.plan,continued:true};
  return {match:true,host:prior.host};
}
