// Learn about the role of a visible site before assigning a route.
// A site may be defined by a recurring support or by bounded objects.
// The features do not depend on the action vocabulary or absolute palette.
import {by,at,key,move,unit,displacements} from './scene.mjs';
import {frameByDeparture,materialize} from './tiling.mjs';
import {checkTree,encode,predict} from './induction.mjs';
export const purposes=['visit','finish','activate'];
export const attributes=[
  'distinct','pair','numerous','oneShape','oneColour','novelColour','sharedColour','differentGround',
  'plain','multicolour','enclosed','centred','partial','frame','opposite','mirror','rotates',
  'unusualCentre','repeatedCentre','spans','uniformInterior','smallMark','largeMark',
  'besideGround','sheltered','corridor','separated','fork','island','peripheral'
];
const flat=x=>x.flat().join('.');
const relabel=arr=>{
  const keys=new Map();
  return arr.map(v=>{if(!keys.has(v))keys.set(v,keys.size);return keys.get(v)}).join('.');
};
function measure(x,s){
  const box=x.bbox??x.t.bbox;
  const [u,v,r,b]=box,w=r-u+1,h=b-v+1;
  const lines=x.lines??s.rows.slice(v,b+1).map(a=>a.slice(u,r+1));
  const values=lines.flat(),inks=[...new Set(values)];
  const outer=[],inside=[],central=[];
  let opposite=true,mirror=true,vertical=true,rotates=w===h;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const colour=lines[j][i];
    if(!i||!j||i===w-1||j===h-1)outer.push(colour);
    else inside.push(colour);
    if(Math.abs(i*2+1-w)<=1&&Math.abs(j*2+1-h)<=1)central.push(colour);
    opposite&&=colour===lines[h-1-j][w-1-i];
    mirror&&=colour===lines[j][w-1-i];
    vertical&&=colour===lines[h-1-j][i];
    rotates&&=colour===lines[i][h-1-j];
  }
  const frame=outer.every(q=>q===outer[0]);
  const mode=[...by(values,v=>v)].sort((a,b)=>b[1].length-a[1].length)[0];
  const mass=values.length-mode[1].length;
  const margin=Math.min(u,v,s.w-1-r,s.h-1-b);
  return {x,code:flat(lines),shape:relabel(values),inks,
    centre:central.slice().sort((a,b)=>a-b).join(),facts:{
      plain:inks.length===1,multicolour:inks.length>2,
      enclosed:inside.some(t=>!outer.includes(t)),centred:central.some(t=>!outer.includes(t)),
      partial:outer.some(t=>t!==outer[0])&&outer.includes(x.base),frame,
      opposite,mirror:mirror||vertical,rotates,spans:outer.some(t=>t!==x.base)&&inside.includes(x.base),
      uniformInterior:inside.length&&inside.every(t=>t===inside[0]),
      smallMark:mass&&mass*4<=values.length,largeMark:mass*3>=values.length,
      peripheral:margin<Math.max(w,h)
    }};
}
// Contrast roles among places in a single image. Empty places remain
// negative examples, including in demonstrations of a point action.
export function describePlaces(area,s){
  const all=area.cells.map(t=>measure(t,s));
  const counts=by(all,t=>t.code),shapes=by(all,t=>t.shape),centres=by(all,t=>t.centre);
  const presence=by(all.flatMap(t=>t.inks),v=>v);
  const typical=[...counts].sort((a,b)=>b[1].length-a[1].length)[0]?.[0];
  const terrain=new Set(all.filter(({x,code})=>x.plain??(code===typical)).map(t=>t.x));
  const palette=new Set(all.filter(({x})=>terrain.has(x)).flatMap(t=>t.inks));
  const total=all.length;
  const result=new Map();
  for(const {x,code,shape,inks,centre,facts} of all){
    const copies=counts.get(code).length,common=centres.get(centre).length;
    const changed=inks.filter(v=>!palette.has(v));
    const sides=unit.slice(1).map(d=>area.get(at(x.p,d)));
    const open=sides.filter(q=>terrain.has(q)).length;
    const possible=sides.filter(Boolean);
    const settled=possible.filter(t=>terrain.has(t)||!t.plain&&!t.occupied&&
      t.peers.length<=Math.sqrt(total)).length;
    const traits={...facts,distinct:copies===1,pair:copies===2,numerous:copies>Math.sqrt(total),
      oneShape:shapes.get(shape).length===1,oneColour:inks.some(v=>presence.get(v).length===1),
      novelColour:changed.length>0,sharedColour:changed.some(v=>presence.get(v).length>1),
      differentGround:x.base!==area.base,unusualCentre:common===1,repeatedCentre:common>2,
      besideGround:open>0,sheltered:open===1,corridor:settled===2,separated:possible.length<4,
      fork:settled>2,island:!open};
    result.set(x,{mask:encode(traits,attributes),traits,terrain:terrain.has(x),copies});
  }
  return result;
}
export function groundAfter(scene,previous,d){
  if(!move(d))return;
  const dir=unit[d],tested=new Set();
  let best;
  for(const {old,now,d:[dx,dy]} of displacements(previous,scene).pairs){
    const n=dx*dir[0]+dy*dir[1];
    if(n<3||n*dir[0]!==dx||n*dir[1]!==dy||old.scale>n)continue;
    const id=key(old.p)+'/'+n;
    if(tested.has(id))continue;
    tested.add(id);
    const f=frameByDeparture(scene,n,old.p,now.p);
    if(!f||f.copies<=(best?.frame.copies??0))continue;
    const world=expand(f,scene,now);
    if(world)best={...world,frame:f,actor:now,step:n};
  }
  return best;
}
export function expand(frame,scene,actor){
  const {map,board}=frame;
  const seen=new Set(board.cells);
  // One step beyond the envelope can be a terminal contact. Admit it
  // only next to observed substrate. A texture repeated over a large
  // area remains ambiguous rather than one distinguished destination.
  for(const x of board.floor)for(const d of unit.slice(1)){
    const n=map.at(at(x.p,d));
    if(n&&n.copies<board.floor.length)seen.add(n);
  }
  const graph={...board,cells:[...seen]};
  const grid=materialize(scene,map,graph,actor);
  if(!grid)return;
  return {...grid,graph};
}
export function assess(models,mask){
  const result={};
  for(const k of purposes){
    const proof=[];
    result[k]={value:predict(models?.[k],mask,proof,attributes),proof};
  }
  return result;
}
export function checkPurposes(models){
  if(!models||Object.keys(models).length!==purposes.length||attributes.length>30)
    throw Error('Unexpected purpose vocabulary');
  for(const k of purposes)checkTree(models[k],attributes);
  return models;
}
// The contact rank is an argument, never a decision. Repeated outcomes
// at a place and independently established roles remain available.
export function counsel(area,scene,models){
  const proposals=new Map();
  for(const [x,{mask,terrain}] of describePlaces(area,scene)){
    if(x.occupied)continue;
    const ranks=assess(models,mask);
    proposals.set(x,{site:x.p,terrain,...ranks});
  }
  return p=>proposals.get(area.hit(p));
}
export function weight(reason,visits=0,unbounded=false){
  if(!reason)return 0;
  const prior=.5*reason.visit.value+.5*reason.finish.value;
  const paired=reason.visit.value>.5&&reason.finish.value>.5;
  const answer=(prior-.5)/(1+visits);
  if(unbounded)return answer;
  // Two noisy judgements may only separate nearly tied proposals.
  return paired?Math.min(.02,answer):0;
}
