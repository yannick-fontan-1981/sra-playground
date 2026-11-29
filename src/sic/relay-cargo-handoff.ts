import { findRelayPlan, relaySingleSteps } from './observed-relay-plan.ts';
import type { RelayModel, RelayState } from './observed-relay-plan.ts';

export function floorComponent(floor:ReadonlySet<number>,start:number) {
  const room=new Set([start]);
  for(const cell of room)for(const axis of [-64,64,-1,1])if(floor.has(cell+axis))room.add(cell+axis);
  return room;
}
const distance=(a:number,b:number)=>Math.abs((a&63)-(b&63))+Math.abs((a>>6)-(b>>6));

/** Project a measured exchange to discover a cargo landing that frees a peer
 * without sending its helper back into the isolated component. */
export async function planCargoHandoff(model:RelayModel, start:RelayState, limit:number, execution:{yieldControl:()=>Promise<void>;signal?:AbortSignal}) {
  const peer=model.exchanges?.findIndex(role=>role?.cargo);
  if(peer===undefined||peer<0||start.actors.length!==2||!start.loads.length||!model.trigger)return;
  const helper=1-peer,room=floorComponent(model.floor,start.actors[peer]!);
  if(room.has(start.actors[helper]!)||model.goals.some(g=>room.has(g))||!model.capacity[helper])return;
  const helperRoom=floorComponent(model.floor,start.actors[helper]!);
  if(room.size>=helperRoom.size||!start.loads.some(load=>helperRoom.has(load)))return;
  const escaped=(s:RelayState)=>!room.has(s.actors[peer]!)&&!room.has(s.actors[helper]!);
  const immediate=relaySingleSteps(model,start).find(step=>step.actor===peer&&escaped(step.after)
    &&start.loads.includes(step.after.actors[peer]!));
  if(immediate)return [immediate];
  if(limit<1)return;
  const ports:{stance:number;landing:number}[]=[];
  for(const stance of room)for(const landing of helperRoom){
    if(start.reflectors.includes(stance)||start.reflectors.includes(landing)||landing===start.actors[helper])continue;
    const actors=start.actors.slice();actors[peer]=stance;
    const trial={...start,actors,loads:[landing]};
    // The actual plan below starts from all observed loads, including obstructions.
    if(relaySingleSteps(model,trial).some(step=>step.actor===peer&&step.after.actors[peer]===landing&&step.after.loads.includes(stance)))
      ports.push({stance,landing});
  }
  if(!ports.length)return;
  const steps=await findRelayPlan({...model,observedTargets:[...new Set(ports.map(p=>p.stance))]},start,{
    ...execution,maxNodes:limit,objective:{
      accept:state=>!room.has(state.actors[peer]!)&&!room.has(state.actors[helper]!),
      rank:state=>8*Math.min(...ports.map(p=>Math.min(...state.loads.map(c=>distance(c,p.landing)))+distance(p.stance,state.actors[peer]!)*0.2)),
    }});
  if(steps?.length)return steps;
}
