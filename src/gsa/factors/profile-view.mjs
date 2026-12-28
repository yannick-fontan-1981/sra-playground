import {changedMaterial,centered} from './marked-cores.mjs';
import {pressure} from './layers.mjs';
import {applies} from './cohorts.mjs';

// Compare the predicted response of an unobstructed receiver with its
// defining surface. A change of viewpoint can repaint the interior alone.
export function linksInSight(g,start,s){
  const visible=t=>!start.p.includes(t.i)&&!s.p.includes(t.i)&&start.v[t.i]===s.v[t.i];
  const unlocked=(t,x)=>applies(g.op,pressure(g,x,t.group.pads),t.group.pads.length);
  return g.conditions.flatMap(t=>t&&visible(t)?[{at:t.i,ink:t.gate,
    shift:unlocked(t,start)!==unlocked(t,s)}]:[]);
}
export function compareLinks(m,before,after,links){
  return links.map(t=>{
    const p=changedMaterial(m,before,after,t.at,t.ink);
    return {at:t.at,visible:p.changed>0,shift:!!(p.lost||p.gained),want:t.shift};
  });
}
// Test both sites of a transfer. This also applies when the origin is behind
// the moving actor and the landing is the site just vacated.
export function projectTransfer(g,s,future,d){
  if(!future||s.v===future.v||d<1||d>4)return;
  const {b:ink,push}=g.roles[s.turn],at=s.p[s.turn];
  const source=g.step[push?d:d%2?d+1:d-1][at];
  const dest=push?g.step[d][source]:at;
  return {source,dest:g.portals[dest]??dest,ink};
}
export function checkTransfer(m,before,after,{source,dest,ink}){
  const loss=changedMaterial(m,before,after,source,ink);
  const gain=changedMaterial(m,before,after,dest,ink);
  return {loss,gain,matched:loss.lost>0&&gain.gained>0};
}
export function expectProfile(g,s,future,command){
  const from=s.p[s.turn];
  return {at:future.p[future.turn],ink:g.roles[future.turn].a,from,selected:s.turn!==future.turn,
    transfer:projectTransfer(g,s,future,command.d),links:linksInSight(g,s,future)};
}
export function checkProfile(g,before,after,expected){
  const {m,k}=g;
  const core=centered(m,after,k.mark,expected.ink);
  return {core,confirmed:core==null?undefined:core===expected.at,
    transfer:expected.transfer&&checkTransfer(m,before,after,expected.transfer),
    links:compareLinks(m,before,after,expected.links)};
}
