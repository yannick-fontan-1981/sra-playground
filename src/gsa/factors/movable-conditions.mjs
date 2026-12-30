// A permission change originally localised in display coordinates can
// instead be an effect of a reconfigurable, movable participant. Compare
// both frames on the same old evidence before projecting a new location.
import {key} from './scene.mjs';
import {projectedSupport} from './projected-support.mjs';
import {movedFootprint} from './indirect-move.mjs';

export function together(body,partner){
  if(key(body.p)!==key(partner.p))return;
  const x=Math.min(body.x,partner.x),y=Math.min(body.y,partner.y);
  const r=Math.max(body.r,partner.r),s=Math.max(body.s,partner.s);
  const mask=[body,partner].flatMap(g=>g.mask.map(([i,j])=>[i+g.x-x,j+g.y-y]));
  return {x,y,r,s,bbox:[x,y,r,s],a:r-x+1,b:s-y+1,p:partner.p,mask};
}
export function turn(g){
  const {p}=g,a=g.b,b=g.a;
  const x=p[0]-Math.floor((a-1)/2),y=p[1]-Math.floor((b-1)/2),r=x+a-1,s=y+b-1;
  return {...g,x,y,a,b,r,s,bbox:[x,y,r,s],mask:g.mask.map(([u,v])=>[g.b-1-v,u])};
}
const mask=g=>g.mask.map(key).sort().join('/');
export function symmetryOf(field,actor,lesson,chart,links,{cover=true}={}){
  const template=cover?together(lesson.body,lesson.partner):lesson.partner;
  if(!template||mask(template)!==mask(turn(turn(template))))return;
  const configurations=[template,turn(template)].map(partner=>projectedSupport(field,actor,{...lesson,partner},chart));
  if(!configurations.every(Boolean))return;
  const [a,b]=configurations,matches=[];
  for(const [input,changes]of links){
    if(!changes.length)continue;
    for(const [i,p]of chart.positions.entries()){
      if(!lesson.locations.has(key(p)))continue;
      const fits=changes.every(id=>a.coverage[i].has(id)!==b.coverage[i].has(id));
      if(fits&&changes.some(id=>a.coverage[i].has(id))&&changes.some(id=>b.coverage[i].has(id)))
        matches.push({input,prior:i,p,evidence:changes.length});
    }
  }
  if(matches.length!==1)return;
  return {...matches[0],configurations,initial:a.coverage[chart.index]};
}
export function atPose(lesson,position,rotated){
  const located=t=>movedFootprint(rotated?turn(t):t,position);
  return {body:located(lesson.body),partner:located(lesson.partner)};
}
