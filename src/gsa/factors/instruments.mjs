// Define where an intervention might operate. A point may be addressed
// directly or by the predicted landing of a group of moving bodies.
import {key,contains,move,taxicab,by,unit,at} from './scene.mjs';
import {encode} from './induction.mjs';
import {atSite} from './carrier.mjs';
import {figures} from './figures.mjs';
import {counterparts,changes,sameSlot} from './orbits.mjs';
export const predicates=['outer','exterior','central','further','unique','scaled','smaller',
  'richer','distinct','aligned','sameHue','sameGeometry','changed','symmetry','simple',
  'shift','point','near','touch','other','otherTouch','outlying','addressable','direct',
  'symbol','carried','structured','broad','differs','detached'];

export function candidates(s,broader=true){
  const pairs=counterparts(s,{broader});
  const result=[];
  for(const t of pairs){
    result.push(t);
    result.push({...t,display:t.target,target:t.display,ops:changes(t.target,t.display)});
  }
  return result;
}
export function places(s,command,groups){
  if(command.p)return [{p:command.p,point:true,scale:s.label(command.p)?.scale??1}];
  if(!move(command.d))return [];
  const step=unit[command.d];
  return groups.map(group=>{
    const p=at(group.center,step,group.rate*group.sign[+!!step[1]]);
    return {p,group,site:atSite(s,group,p),scale:group.rate};
  });
}
const edge=(s,t)=>Math.min(t.bbox[0],t.bbox[1],s.w-1-t.bbox[2],s.h-1-t.bbox[3]);
export function cues(s,v,c,sites){
  const {display:a,target:b,unique,ops}=v;
  const margin=edge(s,a),span=t=>Math.max(t.a,t.b)*t.scale,extent=Math.min(s.w,s.h);
  const near=t=>sites.some(x=>taxicab(x.p,t.p)<=(span(t)+x.scale)/2);
  const touch=t=>sites.some(x=>contains(t.bbox,x.p));
  const area=t=>t.a*t.b;
  const connected=t=>t.members.some(i=>s.all[i].container);
  return encode({
    outer:margin<extent/6,exterior:margin===0,central:margin>=extent/4,further:margin<edge(s,b),
    unique,scaled:a.scale!==b.scale,smaller:a.scale<b.scale,richer:a.palette.includes(','),
    distinct:a.members.length>1,aligned:a.p[0]===b.p[0]||a.p[1]===b.p[1],
    sameHue:a.palette===b.palette,sameGeometry:ops.some(x=>!x.d),changed:a.identity!==b.identity,
    symmetry:ops.length>1,simple:area(a)<10,shift:move(c.d),point:!!c.p,near:near(a),touch:touch(a),
    other:near(b),otherTouch:touch(b),outlying:taxicab(a.p,b.p)>extent/2,
    addressable:sites.length>0,direct:sites.some(x=>x.point&&contains(a.bbox,x.p)),
    symbol:sites.some(x=>x.site),carried:sites.some(x=>x.group?.parts.length>1),
    structured:connected(a),broad:span(a)>extent/8,differs:connected(a)!==connected(b),
    detached:sites.length&&!near(a)&&!near(b)
  },predicates);
}
// Inspect the candidate by its own observable slot. If two figures
// superpose, do not count an edit while the initial figure is still there.
export function inspect(n,visible=figures(n),conserve=false){
  const seen=by(visible,t=>key(t.p));
  return ({display:a,target:b})=>{
    const alternatives=seen.get(key(a.p))?.filter(t=>sameSlot(t,a));
    // Compare complete observations of the same support first. A
    // disconnected fragment can mimic the previous geometric operation.
    const whole=alternatives?.filter(t=>t.measured&&t.a===a.a&&t.b===a.b&&t.scale===a.scale);
    const slot=whole?.length?whole:alternatives;
    const stable=seen.get(key(b.p))?.some(t=>t.identity===b.identity&&sameSlot(t,b));
    if(!stable||!slot?.length||slot.some(t=>t.identity===a.identity))return;
    const count=t=>t.palette.split(',').length;
    const retained=conserve?slot.filter(t=>count(a)===count(t)):[];
    const subjects=retained.length?retained:slot;
    const edited=slot.find(t=>t.identity===b.identity)??subjects.find(t=>changes(a,t).length)??subjects[0];
    return {after:edited,was:a,ops:changes(a,edited),acquired:edited.identity===b.identity};
  };
}
